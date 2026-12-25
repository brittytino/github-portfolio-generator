"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth, getGitHubToken } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getGitHubProfile, getGitHubRepos, GitHubError, type GitHubRepo } from "@/lib/github";
import { getChecklist } from "@/lib/portfolio-view";
import { refreshPublicPages } from "@/lib/public-pages";
import { getProjectsByUserId, getUserByGithubId } from "@/lib/repositories";
import { LINK_KEYS } from "@/lib/socials";
import {
  appearanceSchema,
  backgroundSchema,
  backupSchema,
  firstIssue,
  isHttpUrl,
  normalizeUrl,
  profileSchema,
  projectSchema,
  settingsSchema
} from "@/lib/validation";

export type ActionResult = { ok: boolean; message: string };

const MAX_PROJECTS = 100;

const ok = (message: string): ActionResult => ({ ok: true, message });
const fail = (message: string): ActionResult => ({ ok: false, message });

type AuthedUser = NonNullable<Awaited<ReturnType<typeof getUserByGithubId>>>;

/** Auth, error handling and page refreshes shared by every mutation. */
async function mutate(
  run: (user: AuthedUser) => Promise<ActionResult>,
  { isPublic = true } = {}
): Promise<ActionResult> {
  try {
    const session = await auth();
    const user = session?.user?.githubId ? await getUserByGithubId(session.user.githubId) : null;
    if (!user) {
      return fail("Your session expired. Sign in again.");
    }

    const result = await run(user);
    if (result.ok) {
      if (isPublic) refreshPublicPages(user.username);
      revalidatePath("/dashboard", "layout");
    }
    return result;
  } catch (error) {
    if (error instanceof GitHubError) {
      return fail(error.message);
    }
    console.error("[actions] Mutation failed", error);
    return fail("Something went wrong. Your changes were not saved.");
  }
}

function splitList(value: FormDataEntryValue | null) {
  return [
    ...new Set(
      String(value ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  ];
}

export async function updateProfileAction(formData: FormData) {
  return mutate(async (user) => {
    const parsed = profileSchema.safeParse({
      name: formData.get("name") ?? "",
      headline: formData.get("headline") ?? "",
      email: String(formData.get("email") ?? "").trim(),
      bio: formData.get("bio") ?? "",
      location: formData.get("location") ?? "",
      skills: splitList(formData.get("skills")),
      links: Object.fromEntries(LINK_KEYS.map((key) => [key, formData.get(key) ?? ""]))
    });
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const data = parsed.data;
    await sql`
      update users
      set name = ${data.name},
          headline = ${data.headline || null},
          email = ${data.email || null},
          bio = ${data.bio || null},
          location = ${data.location || null},
          skills = ${JSON.stringify(data.skills)}::jsonb,
          links = ${JSON.stringify(data.links)}::jsonb
      where id = ${user.id}
    `;
    return ok("Profile saved");
  });
}

export async function syncGitHubProfileAction() {
  return mutate(async (user) => {
    const token = await getGitHubToken();
    if (!token) return fail("Sign out and back in to reconnect GitHub.");

    const profile = await getGitHubProfile(token);
    const links = { ...user.links };
    const blog = normalizeUrl(profile.blog);
    if (!links.website && isHttpUrl(blog)) links.website = blog;
    if (!links.twitter && profile.twitter_username) {
      links.twitter = `https://x.com/${profile.twitter_username}`;
    }
    links.github ||= `https://github.com/${user.username}`;

    await sql`
      update users
      set bio = coalesce(nullif(bio, ''), ${profile.bio?.slice(0, 1000) || null}),
          location = coalesce(nullif(location, ''), ${profile.location?.slice(0, 80) || null}),
          links = ${JSON.stringify(links)}::jsonb
      where id = ${user.id}
    `;
    return ok("Empty fields filled in from GitHub");
  });
}

export async function updateBackgroundAction(input: unknown) {
  return mutate(async (user) => {
    const parsed = backgroundSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const data = parsed.data;
    await sql`
      update users
      set experience = ${JSON.stringify(data.experience)}::jsonb,
          education = ${JSON.stringify(data.education)}::jsonb,
          certifications = ${JSON.stringify(data.certifications)}::jsonb,
          testimonials = ${JSON.stringify(data.testimonials)}::jsonb
      where id = ${user.id}
    `;
    return ok("Background saved");
  });
}

export async function upsertProjectAction(formData: FormData) {
  return mutate(async (user) => {
    const parsed = projectSchema.safeParse({
      id: formData.get("id") || undefined,
      title: formData.get("title") ?? "",
      description: formData.get("description") ?? "",
      github_url: formData.get("github_url") ?? "",
      live_url: formData.get("live_url") ?? "",
      image_url: formData.get("image_url") ?? "",
      tech_stack: splitList(formData.get("tech_stack")),
      is_featured: formData.get("is_featured") === "on",
      is_hidden: formData.get("is_hidden") === "on"
    });
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const data = parsed.data;
    const projects = await getProjectsByUserId(user.id);

    // Matches the unique index on (user_id, github_url).
    if (data.github_url && projects.some((p) => p.github_url === data.github_url && p.id !== data.id)) {
      return fail("Another project already uses that GitHub URL");
    }

    if (data.id) {
      if (!projects.some((project) => project.id === data.id)) return fail("Project not found");
      await sql`
        update projects
        set title = ${data.title},
            description = ${data.description || null},
            github_url = ${data.github_url || null},
            live_url = ${data.live_url || null},
            image_url = ${data.image_url || null},
            tech_stack = ${JSON.stringify(data.tech_stack)}::jsonb,
            is_featured = ${data.is_featured},
            is_hidden = ${data.is_hidden},
            updated_at = now()
        where id = ${data.id} and user_id = ${user.id}
      `;
    } else {
      if (projects.length >= MAX_PROJECTS) return fail(`You can add up to ${MAX_PROJECTS} projects`);
      await sql`
        insert into projects
          (user_id, title, description, github_url, live_url, image_url, tech_stack, is_featured, is_hidden)
        values (${user.id}, ${data.title}, ${data.description || null}, ${data.github_url || null},
          ${data.live_url || null}, ${data.image_url || null}, ${JSON.stringify(data.tech_stack)}::jsonb,
          ${data.is_featured}, ${data.is_hidden})
      `;
    }
    return ok("Project saved");
  });
}

export async function deleteProjectAction(projectId: string) {
  return mutate(async (user) => {
    if (!z.uuid().safeParse(projectId).success) return fail("Project not found");
    await sql`delete from projects where id = ${projectId} and user_id = ${user.id}`;
    return ok("Project deleted");
  });
}

export async function reorderProjectsAction(projectIds: string[]) {
  return mutate(async (user) => {
    const parsed = z.array(z.uuid()).max(MAX_PROJECTS).safeParse(projectIds);
    if (!parsed.success) return fail("Could not save that order");

    await sql`
      update projects
      set sort_order = ordered.position::int
      from jsonb_array_elements_text(${JSON.stringify(parsed.data)}::jsonb)
        with ordinality as ordered(id, position)
      where projects.id = ordered.id::uuid and projects.user_id = ${user.id}
    `;
    return ok("Order saved");
  });
}

function repoTech(repo: GitHubRepo) {
  const tech = [repo.language, ...repo.topics].filter((item): item is string => Boolean(item));
  const seen = new Set<string>();
  return tech
    .filter((item) => {
      const key = item.toLowerCase();
      return item.length <= 30 && !seen.has(key) && seen.add(key);
    })
    .slice(0, 8);
}

export async function importGitHubReposAction(repoIds: number[]) {
  return mutate(async (user) => {
    const parsed = z.array(z.number().int().positive()).min(1).max(50).safeParse(repoIds);
    if (!parsed.success) return fail("Choose between 1 and 50 repositories");

    const token = await getGitHubToken();
    if (!token) return fail("Sign out and back in to reconnect GitHub.");

    const wanted = new Set(parsed.data);
    const repos = (await getGitHubRepos(token)).filter((repo) => wanted.has(repo.id));
    const existing = await getProjectsByUserId(user.id);
    if (existing.length + repos.length > MAX_PROJECTS) {
      return fail(`You can add up to ${MAX_PROJECTS} projects`);
    }

    let imported = 0;
    for (const repo of repos) {
      const homepage = normalizeUrl(repo.homepage);
      const rows = await sql`
        insert into projects (user_id, title, description, github_url, live_url, tech_stack, stars)
        values (${user.id}, ${repo.name.slice(0, 100)}, ${repo.description?.slice(0, 1000) ?? null},
          ${repo.html_url}, ${isHttpUrl(homepage) ? homepage : null},
          ${JSON.stringify(repoTech(repo))}::jsonb, ${repo.stargazers_count})
        on conflict do nothing
        returning id
      `;
      imported += rows.length;
    }

    if (imported === 0) return ok("Already imported");
    return ok(`Imported ${imported} ${imported === 1 ? "repository" : "repositories"}`);
  });
}

export async function syncStarsAction() {
  return mutate(async (user) => {
    const token = await getGitHubToken();
    if (!token) return fail("Sign out and back in to reconnect GitHub.");

    const repos = await getGitHubRepos(token, { fresh: true });
    const stars = Object.fromEntries(repos.map((repo) => [repo.html_url, repo.stargazers_count]));
    const rows = await sql`
      update projects
      set stars = (${JSON.stringify(stars)}::jsonb ->> github_url)::int
      where user_id = ${user.id} and ${JSON.stringify(stars)}::jsonb ->> github_url is not null
      returning id
    `;
    return ok(`Star counts refreshed for ${rows.length} ${rows.length === 1 ? "project" : "projects"}`);
  });
}

export async function publishPortfolioAction() {
  return mutate(async (user) => {
    const missing = getChecklist(user, await getProjectsByUserId(user.id)).filter(
      (item) => item.required && !item.done
    );
    if (missing.length > 0) {
      return fail(`Before publishing, add: ${missing.map((item) => item.label).join("; ")}`);
    }

    await sql`
      update portfolios set is_published = true, updated_at = now() where user_id = ${user.id}
    `;
    return ok("Your portfolio is live");
  });
}

export async function unpublishPortfolioAction() {
  return mutate(async (user) => {
    await sql`
      update portfolios set is_published = false, updated_at = now() where user_id = ${user.id}
    `;
    return ok("Portfolio moved back to draft");
  });
}

export async function setAppearanceAction(input: unknown) {
  return mutate(async (user) => {
    const parsed = appearanceSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const data = parsed.data;
    await sql`
      update portfolios
      set template = ${data.template}, theme = ${data.palette}, accent = ${data.accent || null},
          updated_at = now()
      where user_id = ${user.id}
    `;
    return ok("Design saved");
  });
}

/** Merges, so the appearance and settings pages can each save their own fields. */
export async function updateSettingsAction(input: unknown) {
  return mutate(async (user) => {
    const keys = Object.keys(settingsSchema.shape);
    const provided = Object.fromEntries(
      Object.entries((input ?? {}) as Record<string, unknown>).filter(([key]) => keys.includes(key))
    );
    const parsed = settingsSchema.safeParse(provided);
    if (!parsed.success) return fail(firstIssue(parsed.error));

    const changes = Object.fromEntries(
      Object.entries(parsed.data).filter(([key]) => key in provided)
    );
    await sql`
      update portfolios
      set settings = settings || ${JSON.stringify(changes)}::jsonb, updated_at = now()
      where user_id = ${user.id}
    `;
    return ok("Settings saved");
  });
}

export async function markMessageAction(messageId: string, isRead: boolean) {
  return mutate(async (user) => {
    if (!z.uuid().safeParse(messageId).success) return fail("Message not found");
    await sql`
      update messages set is_read = ${Boolean(isRead)}
      where id = ${messageId} and user_id = ${user.id}
    `;
    return ok(isRead ? "Marked as read" : "Marked as unread");
  }, { isPublic: false });
}

export async function deleteMessageAction(messageId: string) {
  return mutate(async (user) => {
    if (!z.uuid().safeParse(messageId).success) return fail("Message not found");
    await sql`delete from messages where id = ${messageId} and user_id = ${user.id}`;
    return ok("Message deleted");
  }, { isPublic: false });
}

export async function restoreBackupAction(json: string) {
  return mutate(async (user) => {
    let raw: unknown;
    try {
      raw = JSON.parse(json);
    } catch {
      return fail("That file is not valid JSON");
    }

    const parsed = backupSchema.safeParse(raw);
    if (!parsed.success) return fail(`Not a valid backup: ${firstIssue(parsed.error)}`);

    const { profile, background, projects, appearance, settings } = parsed.data;
    const urls = projects.map((project) => project.github_url).filter(Boolean);
    if (new Set(urls).size !== urls.length) {
      return fail("Not a valid backup: two projects share a GitHub URL");
    }

    const payload = JSON.stringify(
      projects.map((project, index) => ({
        ...project,
        github_url: project.github_url || null,
        live_url: project.live_url || null,
        image_url: project.image_url || null,
        sort_order: index + 1
      }))
    );

    // One statement, so a failure part-way cannot leave a half-restored account.
    // Projects already present (same GitHub URL) are updated in place, because deleting and
    // inserting the same unique key cannot share a statement.
    await sql`
      with incoming as (
        select * from jsonb_to_recordset(${payload}::jsonb) as item(
          title text, description text, github_url text, live_url text, image_url text,
          tech_stack jsonb, is_featured boolean, is_hidden boolean, sort_order integer)
      ),
      updated_user as (
        update users
        set name = ${profile.name}, headline = ${profile.headline || null},
            email = ${profile.email || null}, bio = ${profile.bio || null},
            location = ${profile.location || null},
            skills = ${JSON.stringify(profile.skills)}::jsonb,
            links = ${JSON.stringify(profile.links)}::jsonb,
            experience = ${JSON.stringify(background.experience)}::jsonb,
            education = ${JSON.stringify(background.education)}::jsonb,
            certifications = ${JSON.stringify(background.certifications)}::jsonb,
            testimonials = ${JSON.stringify(background.testimonials)}::jsonb
        where id = ${user.id}
      ),
      updated_portfolio as (
        update portfolios
        set template = ${appearance.template}, theme = ${appearance.palette},
            accent = ${appearance.accent || null}, settings = ${JSON.stringify(settings)}::jsonb,
            updated_at = now()
        where user_id = ${user.id}
      ),
      removed as (
        delete from projects p
        where p.user_id = ${user.id}
          and (p.github_url is null
            or not exists (select 1 from incoming i where i.github_url = p.github_url))
      )
      insert into projects (user_id, title, description, github_url, live_url, image_url,
        tech_stack, is_featured, is_hidden, sort_order)
      select ${user.id}::uuid, title, description, github_url, live_url, image_url,
        tech_stack, is_featured, is_hidden, sort_order
      from incoming
      on conflict (user_id, github_url) where github_url is not null do update set
        title = excluded.title, description = excluded.description, live_url = excluded.live_url,
        image_url = excluded.image_url, tech_stack = excluded.tech_stack,
        is_featured = excluded.is_featured, is_hidden = excluded.is_hidden,
        sort_order = excluded.sort_order, updated_at = now()
    `;
    return ok(`Backup restored with ${projects.length} projects`);
  });
}

export async function deleteAccountAction(confirmation: string) {
  return mutate(async (user) => {
    if (confirmation.trim().toLowerCase() !== user.username.toLowerCase()) {
      return fail("Type your username exactly to confirm");
    }
    // Portfolio, projects, views and messages go with it (on delete cascade).
    await sql`delete from users where id = ${user.id}`;
    return ok("Account deleted");
  });
}
