import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  deleteService,
  listServiceRows,
  reorderServiceRows,
  saveService,
  setServiceFlags,
  type ServiceRow,
} from "@/lib/admin-api";
import { adminHead, useAdminMutation } from "@/hooks/use-admin";
import { Page, Loading, Failure, Field, Choice, Confirm } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ToneIcon, type Tone } from "@/components/site/motion";
import { SERVICE_GROUPS, serviceIcons, toService } from "@/lib/site-data";
import { TONES } from "@/lib/content";
import { serviceFormSchema, type ServiceForm } from "@/lib/service-schema";

export const Route = createFileRoute("/_authenticated/admin/services")({
  head: () => adminHead("Services"),
  component: Services,
});

type Row = ServiceRow;
type Draft = ServiceForm & {
  id?: string;
  description?: string;
  image_url?: string;
  features?: string[];
};
const LIST_KEYS = [
  ["for_who", "Who it's for"],
  ["deliverables", "What you get"],
  ["included", "Included"],
  ["not_included", "Not included"],
] as const;
const groupLabel: Record<string, string> = {
  development: "Development",
  design: "Design & Creative",
  growth: "Growth & Support",
};
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const blank = (sort: number): Draft => ({
  title: "",
  slug: "",
  short: "",
  intro: "",
  icon: "code",
  tone: "violet",
  service_group: "development",
  for_who: [],
  deliverables: [],
  included: [],
  not_included: [],
  tools: [],
  seo_title: "",
  seo_description: "",
  published: false,
  show_on_home: true,
  sort_order: sort,
  description: "",
  image_url: "",
  features: [],
});
const toDraft = (r: Row): Draft => ({
  id: r.id,
  title: r.title,
  slug: r.slug,
  short: r.short,
  intro: r.intro,
  icon: r.icon,
  tone: r.tone,
  service_group: r.service_group,
  for_who: r.for_who,
  deliverables: r.deliverables,
  included: r.included,
  not_included: r.not_included,
  tools: r.tools,
  seo_title: r.seo_title ?? "",
  seo_description: r.seo_description ?? "",
  published: r.published,
  show_on_home: r.show_on_home,
  sort_order: r.sort_order,
  description: r.description,
  image_url: r.image_url,
  features: r.features,
});
const toRow = (d: Draft): ServiceRow => ({
  id: d.id ?? "",
  title: d.title,
  slug: d.slug,
  short: d.short,
  intro: d.intro,
  description: d.description ?? "",
  icon: d.icon,
  image_url: d.image_url ?? "",
  tone: d.tone,
  service_group: d.service_group,
  for_who: d.for_who,
  deliverables: d.deliverables,
  included: d.included,
  not_included: d.not_included,
  tools: d.tools,
  features: d.features ?? [],
  seo_title: d.seo_title,
  seo_description: d.seo_description,
  published: d.published,
  show_on_home: d.show_on_home,
  sort_order: d.sort_order,
});

function Services() {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [slugTouched, setSlugTouched] = useState(false);
  const rows = useQuery({ queryKey: ["admin", "services"], queryFn: listServiceRows });

  const save = useAdminMutation(async (d: Draft) => {
    const parsed = serviceFormSchema.parse(d);
    await saveService({
      ...toRow(d),
      ...parsed,
      id: d.id ?? "",
      description: d.description ?? "",
      image_url: d.image_url ?? "",
      features: d.features ?? [],
    });
  });
  const toggle = useAdminMutation(
    async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Pick<Row, "published" | "show_on_home">>;
    }) => {
      await setServiceFlags(id, patch);
    },
  );
  const remove = useAdminMutation(async (id: string) => {
    await deleteService(id);
  });
  const move = useAdminMutation(
    async ({ list, from, to }: { list: Row[]; from: number; to: number }) => {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item!);
      await reorderServiceRows(next);
    },
  );
  const busy = save.isPending || toggle.isPending || remove.isPending || move.isPending;

  const open = (d: Draft) => {
    setDraft(d);
    setErrors({});
    setSlugTouched(!!d.id);
  };
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) =>
      d
        ? {
            ...d,
            [key]: value,
            ...(key === "title" && !slugTouched ? { slug: slugify(String(value)) } : {}),
          }
        : d,
    );
  const err = (k: string) =>
    errors[k] && <span className="text-sm font-normal text-destructive">{errors[k]}</span>;

  return (
    <Page
      title="Services"
      description="The services shown in the menu, footer, Services page, contact form and Home page."
      actions={
        <Button variant="hero" onClick={() => open(blank((rows.data?.length ?? 0) + 1))}>
          Add service
        </Button>
      }
    >
      {rows.isPending ? (
        <Loading />
      ) : rows.isError ? (
        <Failure retry={() => void rows.refetch()} />
      ) : (
        <div className="space-y-3">
          {!rows.data.length && (
            <p className="rounded-xl border border-border p-8 text-muted-foreground">
              No services yet. While this list is empty the website shows its built-in services.
            </p>
          )}
          {rows.data.map((row, i) => {
            const s = toService(row);
            return (
              <article
                key={row.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                <ToneIcon icon={s.icon} tone={s.tone} />
                <div className="min-w-48 flex-1">
                  <h2 className="font-semibold">{row.title}</h2>
                  <p className="text-sm text-muted-foreground">/services/{row.slug}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <Badge variant="secondary">{groupLabel[row.service_group]}</Badge>
                    {!row.published && <Badge variant="outline">Hidden</Badge>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={row.published}
                      disabled={busy}
                      onCheckedChange={(v) =>
                        toggle.mutate({ id: row.id, patch: { published: v } })
                      }
                    />
                    Visible
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={row.show_on_home}
                      disabled={busy}
                      onCheckedChange={(v) =>
                        toggle.mutate({ id: row.id, patch: { show_on_home: v } })
                      }
                    />
                    On Home page
                  </label>
                  <Button
                    aria-label={`Move ${row.title} up`}
                    variant="outline"
                    disabled={busy || i === 0}
                    onClick={() => move.mutate({ list: rows.data, from: i, to: i - 1 })}
                  >
                    ↑
                  </Button>
                  <Button
                    aria-label={`Move ${row.title} down`}
                    variant="outline"
                    disabled={busy || i === rows.data.length - 1}
                    onClick={() => move.mutate({ list: rows.data, from: i, to: i + 1 })}
                  >
                    ↓
                  </Button>
                  <Button variant="outline" onClick={() => open(toDraft(row))}>
                    Edit
                  </Button>
                  <Confirm
                    disabled={busy}
                    description={`“${row.title}” will be removed from the website and its page will stop working. To keep it but hide it, switch off Visible instead.`}
                    onConfirm={() => remove.mutateAsync(row.id)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Sheet
        open={!!draft}
        onOpenChange={(o) => {
          if (!o && !busy) setDraft(null);
        }}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          <SheetHeader>
            <SheetTitle>{draft?.id ? "Edit service" : "Add service"}</SheetTitle>
            <SheetDescription>Changes appear on the website as soon as you save.</SheetDescription>
          </SheetHeader>
          {draft && (
            <form
              noValidate
              className="mt-6 space-y-5 pb-8"
              onSubmit={async (e) => {
                e.preventDefault();
                const result = serviceFormSchema.safeParse(draft);
                if (!result.success) {
                  setErrors(
                    Object.fromEntries(
                      result.error.issues.map((i) => [String(i.path[0]), i.message]),
                    ),
                  );
                  return;
                }
                setErrors({});
                try {
                  await save.mutateAsync(draft);
                  setDraft(null);
                } catch {
                  /* useAdminMutation already surfaces the error toast */
                }
              }}
            >
              <Field label="Service name">
                <Input
                  value={draft.title}
                  onChange={(e) => set("title", e.target.value)}
                  aria-invalid={!!errors["title"]}
                />
                {err("title")}
              </Field>
              <Field label="Web address (after /services/)">
                <Input
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug", e.target.value);
                  }}
                  aria-invalid={!!errors["slug"]}
                />
                {draft.id && (
                  <span className="text-xs font-normal text-muted-foreground">
                    Changing this breaks links people may have saved.
                  </span>
                )}
                {err("slug")}
              </Field>
              <Field label="One-line summary (cards and menus)">
                <Input
                  value={draft.short}
                  onChange={(e) => set("short", e.target.value)}
                  aria-invalid={!!errors["short"]}
                />
                {err("short")}
              </Field>
              <Field label="Introduction (top of the service page)">
                <Textarea
                  rows={4}
                  value={draft.intro}
                  onChange={(e) => set("intro", e.target.value)}
                  aria-invalid={!!errors["intro"]}
                />
                {err("intro")}
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Choice
                  label="Section"
                  value={draft.service_group}
                  options={SERVICE_GROUPS}
                  onChange={(v) => set("service_group", v as Draft["service_group"])}
                />
                <Choice
                  label="Icon"
                  value={draft.icon}
                  options={Object.keys(serviceIcons)}
                  onChange={(v) => set("icon", v)}
                />
                <Choice
                  label="Colour"
                  value={draft.tone}
                  options={TONES}
                  onChange={(v) => set("tone", v)}
                />
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">
                <ToneIcon
                  icon={serviceIcons[draft.icon] ?? serviceIcons["code"]!}
                  tone={(TONES as string[]).includes(draft.tone) ? (draft.tone as Tone) : "violet"}
                />
                Icon preview
              </div>
              {LIST_KEYS.map(([key, label]) => (
                <Field key={key} label={`${label} (one per line)`}>
                  <Textarea
                    rows={4}
                    value={draft[key].join("\n")}
                    onChange={(e) => set(key, e.target.value.split("\n"))}
                    aria-invalid={!!errors[key]}
                  />
                  {err(key)}
                </Field>
              ))}
              <Field label="Tools (comma separated)">
                <Input
                  value={draft.tools.join(", ")}
                  onChange={(e) => set("tools", e.target.value.split(","))}
                  aria-invalid={!!errors["tools"]}
                />
                {err("tools")}
              </Field>
              <fieldset className="space-y-4 rounded-lg border border-border p-4">
                <legend className="px-1 text-sm font-semibold">
                  Google search text (optional)
                </legend>
                <Field label={`Page title · ${(draft.seo_title ?? "").length}/70`}>
                  <Input
                    value={draft.seo_title ?? ""}
                    placeholder={`${draft.title || "Service"} Services — Systivora Systems`}
                    onChange={(e) => set("seo_title", e.target.value)}
                    aria-invalid={!!errors["seo_title"]}
                  />
                  {err("seo_title")}
                </Field>
                <Field label={`Description · ${(draft.seo_description ?? "").length}/160`}>
                  <Textarea
                    rows={3}
                    value={draft.seo_description ?? ""}
                    placeholder="Leave empty to use the summary and introduction"
                    onChange={(e) => set("seo_description", e.target.value)}
                    aria-invalid={!!errors["seo_description"]}
                  />
                  {err("seo_description")}
                </Field>
              </fieldset>
              <label className="flex items-center gap-3">
                <Switch checked={draft.published} onCheckedChange={(v) => set("published", v)} />
                Visible on the website
              </label>
              <label className="flex items-center gap-3">
                <Switch
                  checked={draft.show_on_home}
                  onCheckedChange={(v) => set("show_on_home", v)}
                />
                Show on the Home page
              </label>
              <Button disabled={busy} type="submit" className="w-full">
                {busy ? "Saving…" : "Save service"}
              </Button>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </Page>
  );
}
