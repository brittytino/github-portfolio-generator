import { ProjectManager } from "@/components/dashboard/project-manager";
import { RepoImporter } from "@/components/dashboard/repo-importer";
import { requireUser } from "@/lib/dashboard";
import { getProjectsByUserId } from "@/lib/repositories";

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await getProjectsByUserId(user.id);

  return (
    <div className="space-y-6">
      <ProjectManager projects={projects} />
      <RepoImporter importedGithubUrls={projects.flatMap((project) => project.github_url ?? [])} />
    </div>
  );
}
