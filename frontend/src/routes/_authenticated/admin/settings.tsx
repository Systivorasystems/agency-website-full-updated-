import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { getSettingsValues, saveCompanyStats, saveSettingsImages } from "@/lib/admin-api";
import { changePassword } from "@/lib/backend";
import { adminHead, useAdminMutation } from "@/hooks/use-admin";
import { Page, Loading, Failure, Field, Upload } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SettingsForm, type FieldSpec } from "@/components/admin/settings-forms";
import {
  contactSettingsSchema,
  homeSettingsSchema,
  seoSettingsSchema,
  socialSettingsSchema,
} from "@/lib/settings-schema";

const contactFields: FieldSpec[] = [
  { key: "phone", label: "Phone number", placeholder: "+92 300 1234567" },
  {
    key: "whatsapp",
    label: "WhatsApp number",
    hint: "With country code, e.g. 923001234567. Used for every WhatsApp button.",
  },
  { key: "email", label: "Email address" },
  { key: "businessHours", label: "Business hours", placeholder: "Mon – Sat, 9:00 AM – 6:00 PM" },
  { key: "reach", label: "Where you work", hint: "Shown in the footer and on the Contact page." },
  { key: "reachNote", label: "Short note under it" },
];
const socialFields: FieldSpec[] = ["linkedin", "github", "instagram", "facebook"].map((k) => ({
  key: k,
  label:
    k === "linkedin" ? "LinkedIn" : k === "github" ? "GitHub" : k[0]!.toUpperCase() + k.slice(1),
  placeholder: "https://…",
  hint: "Leave empty to hide this icon.",
}));
const homeFields: FieldSpec[] = [
  { key: "tagline", label: "Small label above the headline", max: 40 },
  { key: "intro", label: "Introduction under the headline", long: true, max: 240 },
];
const seoFields: FieldSpec[] = [
  { key: "title", label: "Google title", max: 70, long: true },
  { key: "description", label: "Google description", max: 160, long: true },
];
export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => adminHead("Settings"),
  component: Settings,
});
const keys = ["projects", "clients", "years", "technologies", "support", "replyTime"] as const;
function Settings() {
  const [stats, setStats] = useState<Record<string, string>>({});
  const [images, setImages] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const site = useQuery({ queryKey: ["admin", "site-settings"], queryFn: getSettingsValues });
  const initial = site.data ?? null;
  useEffect(() => {
    if (site.data) {
      setStats(site.data.stats);
      setImages(site.data.images);
    }
  }, [site.data]);
  const save = useAdminMutation(async () => {
    await saveCompanyStats(stats);
  });
  const saveImages = useAdminMutation(async () => {
    await saveSettingsImages(images);
  });
  const change = useAdminMutation(async () => {
    await changePassword(current, password);
    setCurrent("");
    setPassword("");
    setConfirm("");
  });
  return (
    <Page
      title="Settings"
      description="Contact details, social links, Home page wording, Google text and company numbers."
    >
      {site.isPending ? (
        <Loading />
      ) : site.isError || !initial ? (
        <Failure retry={() => void site.refetch()} />
      ) : (
        <>
          <SettingsForm
            settingKey="contact"
            title="Contact details"
            description="Shown in the footer, Contact page, demo form and every call or WhatsApp button."
            schema={contactSettingsSchema}
            fields={contactFields}
            initial={initial.contact}
          />
          <SettingsForm
            settingKey="social"
            title="Social links"
            description="Icons in the footer and on the Contact page. Only full https:// links are shown."
            schema={socialSettingsSchema}
            fields={socialFields}
            initial={initial.social}
          />
          <SettingsForm
            settingKey="home"
            title="Home page wording"
            description="The small label and introduction at the top of the Home page."
            schema={homeSettingsSchema}
            fields={homeFields}
            initial={initial.home}
          />
          <SettingsForm
            settingKey="seo"
            title="Google text"
            description="The title and description Google shows for your Home page, and the default for pages without their own."
            schema={seoSettingsSchema}
            fields={seoFields}
            initial={initial.seo}
          />
        </>
      )}
      {initial && (
        <form
          className="space-y-5 rounded-xl border border-border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault();
            saveImages.mutate(undefined);
          }}
        >
          <div>
            <h2 className="text-xl font-semibold">Website images</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pictures for the Home and About pages. Leave one empty to keep the built-in picture.
              JPEG, PNG, WebP or AVIF, up to 4 MB.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <Upload
              folder="site"
              label="Home page: About section picture"
              value={images.home ?? ""}
              onChange={(url) => setImages((prev) => ({ ...prev, home: url }))}
            />
            <Upload
              folder="site"
              label="About page: large team picture"
              value={images.about ?? ""}
              onChange={(url) => setImages((prev) => ({ ...prev, about: url }))}
            />
          </div>
          <Button disabled={saveImages.isPending}>
            {saveImages.isPending ? "Saving..." : "Save website images"}
          </Button>
        </form>
      )}
      {initial && (
        <form
          className="space-y-5 rounded-xl border border-border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(undefined);
          }}
        >
          <h2 className="text-xl font-semibold">Company numbers</h2>
          <p className="text-sm text-muted-foreground">
            Shown on the Home, About, Services, Portfolio and Contact pages. Only enter numbers you
            can verify.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {keys.map((k) => (
              <Field
                key={k}
                label={k === "replyTime" ? "Reply time" : k.charAt(0).toUpperCase() + k.slice(1)}
              >
                <Input
                  required
                  value={stats[k] || ""}
                  placeholder={k === "support" ? "24/7" : k === "replyTime" ? "24h" : "16+"}
                  onChange={(e) => setStats({ ...stats, [k]: e.target.value })}
                />
              </Field>
            ))}
          </div>
          <Button disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save company numbers"}
          </Button>
        </form>
      )}
      <form
        className="max-w-xl space-y-5 rounded-xl border border-border bg-card p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const result = z
            .object({
              current: z.string().min(1, "Enter your current password."),
              password: z.string().min(8, "Use at least 8 characters."),
              confirm: z.string(),
            })
            .refine((v) => v.password === v.confirm, {
              path: ["confirm"],
              message: "Passwords do not match.",
            })
            .safeParse({ current, password, confirm });
          if (!result.success) {
            setErrors(
              Object.fromEntries(result.error.issues.map((i) => [String(i.path[0]), i.message])),
            );
            return;
          }
          setErrors({});
          change.mutate(undefined);
        }}
      >
        <h2 className="text-xl font-semibold">Change password</h2>
        {[
          ["current", "Current password", current, setCurrent],
          ["password", "New password", password, setPassword],
          ["confirm", "Confirm new password", confirm, setConfirm],
        ].map(([key, label, value, setter]) => (
          <Field key={String(key)} label={String(label)}>
            <Input
              type="password"
              autoComplete={key === "current" ? "current-password" : "new-password"}
              value={String(value)}
              onChange={(e) => (setter as (v: string) => void)(e.target.value)}
              aria-invalid={!!errors[String(key)]}
            />
            <span className="text-sm text-destructive">{errors[String(key)]}</span>
          </Field>
        ))}
        <Button disabled={change.isPending}>
          {change.isPending ? "Updating…" : "Update password"}
        </Button>
      </form>
    </Page>
  );
}
