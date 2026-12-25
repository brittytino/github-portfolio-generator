import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { toBackup, toJsonResume, toReadme, toStaticHtml } from "@/lib/exporters";
import { buildPortfolioView } from "@/lib/portfolio-view";
import { getPortfolioByUserId, getProjectsByUserId, getUserByGithubId } from "@/lib/repositories";

/** Downloads of the signed-in user's own data. */
export async function GET(_: Request, { params }: { params: Promise<{ format: string }> }) {
  const session = await auth();
  const user = session?.user?.githubId ? await getUserByGithubId(session.user.githubId) : null;
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [portfolio, projects] = await Promise.all([
    getPortfolioByUserId(user.id),
    getProjectsByUserId(user.id)
  ]);
  const view = buildPortfolioView({ user, portfolio, projects });

  const files: Record<string, () => { name: string; type: string; body: string }> = {
    backup: () => ({ name: "playfolio-backup.json", type: "application/json", body: JSON.stringify(toBackup(user, portfolio, projects), null, 2) }),
    resume: () => ({ name: "resume.json", type: "application/json", body: JSON.stringify(toJsonResume(view), null, 2) }),
    readme: () => ({ name: "README.md", type: "text/markdown", body: toReadme(view) }),
    html: () => ({ name: "index.html", type: "text/html", body: toStaticHtml(view) })
  };

  const { format } = await params;
  if (!Object.hasOwn(files, format)) {
    return NextResponse.json({ error: "Unknown format" }, { status: 404 });
  }

  const file = files[format]();
  return new NextResponse(file.body, {
    headers: {
      "Content-Type": `${file.type}; charset=utf-8`,
      "Content-Disposition": `attachment; filename="${file.name}"`,
      "Cache-Control": "private, no-store"
    }
  });
}
