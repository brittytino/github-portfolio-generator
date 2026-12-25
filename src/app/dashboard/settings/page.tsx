import { DataControls } from "@/components/dashboard/data-controls";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { requireUser } from "@/lib/dashboard";
import { getPortfolioByUserId } from "@/lib/repositories";
import { parseSettings } from "@/lib/validation";

export default async function SettingsPage() {
  const user = await requireUser();
  const portfolio = await getPortfolioByUserId(user.id);

  return (
    <div className="space-y-6">
      <SettingsForm settings={parseSettings(portfolio?.settings)} />
      <DataControls username={user.username} />
    </div>
  );
}
