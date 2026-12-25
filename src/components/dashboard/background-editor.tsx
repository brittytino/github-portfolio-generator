"use client";

import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { updateBackgroundAction } from "@/app/actions";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { moveItem } from "@/lib/utils";

type Item = Record<string, string>;
type Field = { key: string; label: string; placeholder?: string; long?: boolean; required?: boolean };
type GroupKey = "experience" | "education" | "certifications" | "testimonials";

const groups: Array<{ key: GroupKey; title: string; hint: string; add: string; max: number; fields: Field[] }> = [
  {
    key: "experience",
    title: "Experience",
    hint: "Newest first. Jobs, internships and freelance work all count.",
    add: "Add role",
    max: 20,
    fields: [
      { key: "role", label: "Role", placeholder: "Frontend Engineer", required: true },
      { key: "company", label: "Company", placeholder: "Acme", required: true },
      { key: "start", label: "Start", placeholder: "2023-04" },
      { key: "end", label: "End", placeholder: "Present" },
      { key: "location", label: "Location", placeholder: "Remote" },
      { key: "url", label: "Company website", placeholder: "https://…" },
      { key: "summary", label: "What you did", long: true }
    ]
  },
  {
    key: "education",
    title: "Education",
    hint: "Degrees, bootcamps and longer courses.",
    add: "Add school",
    max: 10,
    fields: [
      { key: "school", label: "School", required: true },
      { key: "degree", label: "Degree or course" },
      { key: "start", label: "Start", placeholder: "2019" },
      { key: "end", label: "End", placeholder: "2023" },
      { key: "summary", label: "Details", long: true }
    ]
  },
  {
    key: "certifications",
    title: "Certifications and awards",
    hint: "Link to the credential if it can be verified online.",
    add: "Add certification",
    max: 30,
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "issuer", label: "Issuer" },
      { key: "date", label: "Date", placeholder: "2024-06" },
      { key: "url", label: "Credential link", placeholder: "https://…" }
    ]
  },
  {
    key: "testimonials",
    title: "Testimonials",
    hint: "Only quote people who agreed to be quoted.",
    add: "Add testimonial",
    max: 12,
    fields: [
      { key: "author", label: "Person", required: true },
      { key: "title", label: "Their role" },
      { key: "quote", label: "Quote", long: true, required: true }
    ]
  }
];

export function BackgroundEditor({ initial }: { initial: Record<GroupKey, Item[]> }) {
  const [data, setData] = useState(initial);
  const { pending, run } = useAction();

  const setGroup = (key: GroupKey, items: Item[]) => setData((current) => ({ ...current, [key]: items }));

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => updateBackgroundAction(data));
      }}
    >
      {groups.map((group) => {
        const items = data[group.key];
        return (
          <Card key={group.key} className="hover:translate-y-0">
            <h3 className="text-lg font-semibold">{group.title}</h3>
            <p className="mt-1 text-sm text-muted">{group.hint}</p>

            <div className="mt-5 space-y-5">
              {items.map((item, index) => (
                <fieldset key={index} className="rounded-2xl border border-border p-4">
                  <legend className="sr-only">{`${group.title} ${index + 1}`}</legend>
                  <div className="mb-3 flex justify-end gap-1">
                    <Button type="button" variant="ghost" size="sm" aria-label="Move up" disabled={index === 0} onClick={() => setGroup(group.key, moveItem(items, index, -1))}>
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" aria-label="Move down" disabled={index === items.length - 1} onClick={() => setGroup(group.key, moveItem(items, index, 1))}>
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" aria-label="Remove" onClick={() => setGroup(group.key, items.filter((_, i) => i !== index))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {group.fields.map((field) => {
                      const id = `${group.key}-${index}-${field.key}`;
                      const props = {
                        id,
                        value: item[field.key] ?? "",
                        placeholder: field.placeholder,
                        required: field.required,
                        onChange: (event: { target: { value: string } }) =>
                          setGroup(
                            group.key,
                            items.map((entry, i) => (i === index ? { ...entry, [field.key]: event.target.value } : entry))
                          )
                      };
                      return (
                        <div key={field.key} className={field.long ? "grid gap-2 md:col-span-2" : "grid gap-2"}>
                          <Label htmlFor={id}>{field.label}</Label>
                          {field.long ? <Textarea {...props} /> : <Input {...props} />}
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-4"
              disabled={items.length >= group.max}
              onClick={() => setGroup(group.key, [...items, {}])}
            >
              <Plus className="mr-2 h-4 w-4" />
              {group.add}
            </Button>
          </Card>
        );
      })}

      <div className="sticky bottom-4 z-10 w-fit">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Save background
        </Button>
      </div>
    </form>
  );
}
