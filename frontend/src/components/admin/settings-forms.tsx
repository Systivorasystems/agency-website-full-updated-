import { useEffect, useState } from "react";
import type { z } from "zod";
import { saveSettingsKey } from "@/lib/admin-api";
import { useAdminMutation } from "@/hooks/use-admin";
import { Field } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type FieldSpec = {
  key: string;
  label: string;
  hint?: string;
  long?: boolean;
  max?: number;
  placeholder?: string;
};

/** One Settings card: edits a single site_settings row and checks it with the same rules the public site uses. */
export function SettingsForm<S extends z.ZodTypeAny>({
  settingKey,
  title,
  description,
  schema,
  fields,
  initial,
}: {
  settingKey: string;
  title: string;
  description: string;
  schema: S;
  fields: FieldSpec[];
  initial: Record<string, string>;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => setValues(initial), [initial]);
  const save = useAdminMutation(async (value: Record<string, unknown>) => {
    await saveSettingsKey(settingKey as "contact" | "social" | "home" | "seo", value);
  });
  return (
    <form
      noValidate
      className="space-y-5 rounded-xl border border-border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const result = schema.safeParse(values);
        if (!result.success) {
          setErrors(
            Object.fromEntries(result.error.issues.map((i) => [String(i.path[0]), i.message])),
          );
          return;
        }
        setErrors({});
        save.mutate(result.data as Record<string, unknown>);
      }}
    >
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={f.long ? "sm:col-span-2" : undefined}>
            <Field
              label={f.max ? `${f.label} · ${(values[f.key] ?? "").length}/${f.max}` : f.label}
            >
              {f.long ? (
                <Textarea
                  rows={3}
                  value={values[f.key] ?? ""}
                  placeholder={f.placeholder}
                  aria-invalid={!!errors[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                />
              ) : (
                <Input
                  value={values[f.key] ?? ""}
                  placeholder={f.placeholder}
                  aria-invalid={!!errors[f.key]}
                  onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
                />
              )}
              {f.hint && (
                <span className="text-xs font-normal text-muted-foreground">{f.hint}</span>
              )}
              {errors[f.key] && (
                <span className="text-sm font-normal text-destructive">{errors[f.key]}</span>
              )}
            </Field>
          </div>
        ))}
      </div>
      <Button disabled={save.isPending}>
        {save.isPending ? "Saving…" : `Save ${title.toLowerCase()}`}
      </Button>
    </form>
  );
}
