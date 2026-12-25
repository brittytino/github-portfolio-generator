import { DesignStudio } from "@/components/dashboard/design-studio";
import { SectionsEditor } from "@/components/dashboard/sections-editor";
import { requireUser } from "@/lib/dashboard";
import { getPortfolioByUserId } from "@/lib/repositories";
import { getPalette, resolveTemplate } from "@/lib/templates";
import { parseSettings } from "@/lib/validation";

export default async function DesignPage() {
  const user = await requireUser();
  const portfolio = await getPortfolioByUserId(user.id);
  const { order, hidden, font } = parseSettings(portfolio?.settings);

  return (
    <div className="space-y-6">
      <DesignStudio
        username={user.username}
        initial={{
          template: resolveTemplate(portfolio?.template, portfolio?.theme),
          palette: getPalette(portfolio?.theme).id,
          accent: portfolio?.accent ?? ""
        }}
      />
      <SectionsEditor initial={{ order, hidden, font }} />
    </div>
  );
}
