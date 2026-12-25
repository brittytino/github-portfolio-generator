import { BackgroundEditor } from "@/components/dashboard/background-editor";
import { requireUser } from "@/lib/dashboard";

export default async function BackgroundPage() {
  const user = await requireUser();
  return (
    <BackgroundEditor
      initial={{
        experience: user.experience ?? [],
        education: user.education ?? [],
        certifications: user.certifications ?? [],
        testimonials: user.testimonials ?? []
      }}
    />
  );
}
