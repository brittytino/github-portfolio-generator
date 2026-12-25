import { syncGitHubProfileAction, updateProfileAction } from "@/app/actions";
import { ActionButton } from "@/components/dashboard/action-button";
import { ActionForm } from "@/components/dashboard/action-form";
import { SkillsSelector } from "@/components/dashboard/skills-selector";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/dashboard";
import { SOCIALS } from "@/lib/socials";

export default async function ProfilePage() {
  const user = await requireUser();
  const links = user.links ?? {};
  // Remounts the uncontrolled fields after a GitHub sync changes the stored values.
  const formKey = JSON.stringify([user.bio, user.location, links]);

  return (
    <Card className="hover:translate-y-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Profile</h2>
          <p className="mt-1 text-sm text-muted">Your introduction, skills and links.</p>
        </div>
        <ActionButton action={syncGitHubProfileAction} variant="secondary" size="sm">
          Fill empty fields from GitHub
        </ActionButton>
      </div>

      <ActionForm key={formKey} action={updateProfileAction} submitLabel="Save profile" className="mt-6 grid gap-5">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={user.name} minLength={2} maxLength={80} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="headline">Headline</Label>
            <Input id="headline" name="headline" defaultValue={user.headline ?? ""} maxLength={120} placeholder="Full-stack developer who cares about accessibility" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Public email</Label>
            <Input id="email" name="email" type="email" defaultValue={user.email ?? ""} placeholder="name@domain.com" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" defaultValue={user.location ?? ""} maxLength={80} />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" name="bio" defaultValue={user.bio ?? ""} maxLength={1000} rows={6} />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="skills">Skills</Label>
          <SkillsSelector id="skills" initialSkills={user.skills ?? []} />
        </div>

        <fieldset className="grid gap-5 md:grid-cols-2">
          <legend className="mb-3 font-semibold">Links</legend>
          {SOCIALS.map((social) => (
            <div key={social.key} className="grid gap-2">
              <Label htmlFor={social.key}>{social.label}</Label>
              <Input
                id={social.key}
                name={social.key}
                inputMode="url"
                defaultValue={links[social.key] ?? (social.key === "github" ? `https://github.com/${user.username}` : "")}
                placeholder={social.placeholder}
              />
            </div>
          ))}
          <div className="grid gap-2">
            <Label htmlFor="resume">Resume file</Label>
            <Input id="resume" name="resume" inputMode="url" defaultValue={links.resume ?? ""} placeholder="https://drive.google.com/…" />
          </div>
        </fieldset>
      </ActionForm>
    </Card>
  );
}
