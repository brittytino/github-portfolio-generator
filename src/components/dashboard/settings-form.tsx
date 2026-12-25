"use client";

import { updateSettingsAction } from "@/app/actions";
import { ActionForm } from "@/components/dashboard/action-form";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PortfolioSettings } from "@/lib/validation";

const toggles = [
  { name: "showEmail", label: "Show my email address publicly", hint: "The contact form works either way." },
  { name: "generatedResume", label: "Link to my generated resume", hint: "Used when your profile has no resume link of its own." },
  { name: "showBranding", label: "Show “Built with Playfolio” in the footer", hint: "Removing it is free too." }
] as const;

export function SettingsForm({ settings }: { settings: PortfolioSettings }) {
  return (
    <Card className="hover:translate-y-0">
      <h2 className="text-xl font-semibold">Settings</h2>
      <ActionForm
        className="mt-5 grid gap-5"
        submitLabel="Save settings"
        action={(formData) =>
          updateSettingsAction({
            availability: formData.get("availability"),
            seoTitle: formData.get("seoTitle"),
            seoDescription: formData.get("seoDescription"),
            ...Object.fromEntries(toggles.map(({ name }) => [name, formData.get(name) === "on"]))
          })
        }
      >
        <div className="grid gap-2">
          <Label htmlFor="availability">Availability</Label>
          <Input id="availability" name="availability" defaultValue={settings.availability} maxLength={60} placeholder="Open to new roles" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="seoTitle">Search result title</Label>
          <Input id="seoTitle" name="seoTitle" defaultValue={settings.seoTitle} maxLength={70} placeholder="Defaults to your name and headline" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="seoDescription">Search result description</Label>
          <Textarea id="seoDescription" name="seoDescription" defaultValue={settings.seoDescription} maxLength={180} placeholder="Defaults to your bio" />
        </div>
        {toggles.map((toggle) => (
          <label key={toggle.name} className="flex items-start gap-3 text-sm">
            <input type="checkbox" name={toggle.name} defaultChecked={settings[toggle.name]} className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]" />
            <span>
              <span className="font-medium">{toggle.label}</span>
              <span className="block text-muted">{toggle.hint}</span>
            </span>
          </label>
        ))}
      </ActionForm>
    </Card>
  );
}
