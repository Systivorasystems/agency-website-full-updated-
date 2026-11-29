import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  deleteBlog,
  deleteProject,
  deleteTestimonial,
  getBlogDraft,
  listBlogDrafts,
  listProjectDrafts,
  listServiceRows,
  listTestimonialDrafts,
  reorderProjects,
  saveBlog,
  saveProject,
  saveTestimonial,
  setBlogStatus,
  type BlogDraft,
  type ProjectDraft,
  type TestimonialDraft,
} from "@/lib/admin-api";
import {
  projectIcons,
  TONES,
  CATEGORIES_BY_SERVICE,
  PROJECT_CATEGORIES,
  safeUrl,
  readingMinutes,
  toParagraphs,
} from "@/lib/content";
import { defaultServiceRecords } from "@/lib/site-data";
import { useAdminMutation } from "@/hooks/use-admin";
import { Page, Loading, Failure, Field, Choice, Confirm, Upload, VideoUpload } from "./shared";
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
import { toast } from "sonner";
type Kind = "projects" | "blog_posts" | "testimonials";
type Draft = Record<string, string | number | boolean | string[] | null>;
const split = (s: string) =>
  s
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const defaults: Record<Kind, Draft> = {
  projects: {
    title: "",
    slug: "",
    subtitle: "",
    category: "Web Apps",
    status: "completed",
    work_type: null,
    icon: "globe",
    tone: "violet",
    tags: [],
    image_url: "",
    image_alt: "",
    service_slug: "",
    video_url: "",
    gallery: [],
    live_url: "",
    repo_url: "",
    summary: "",
    challenge: "",
    solution: "",
    features: [],
    role: "",
    outcome: "",
    published: false,
    sort_order: 0,
  },
  blog_posts: {
    title: "",
    slug: "",
    excerpt: "",
    category: "Insights",
    tags: [],
    author_name: "Systivora Systems",
    cover_url: "",
    cover_alt: "",
    content: "",
    status: "draft",
    published_at: null,
    reading_minutes: 1,
  },
  testimonials: {
    client_name: "",
    company: "",
    role: "",
    photo_url: "",
    message: "",
    rating: 5,
    status: "pending",
    sort_order: 0,
  },
};
/* ---------- Unsaved-draft autosave (browser only, per project/post/testimonial) ---------- */
const draftKey = (kind: string, id: unknown) => `admin-draft:${kind}:${id ? String(id) : "new"}`;
const readSavedDraft = (key: string): Record<string, unknown> | null => {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};
const writeSavedDraft = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: autosave is best-effort */
  }
};
const clearSavedDraft = (key: string) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
};

export function ContentManager({ kind }: { kind: Kind }) {
  const [filter, setFilter] = useState(kind === "testimonials" ? "pending" : "all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [preview, setPreview] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [restored, setRestored] = useState(false);
  const baseRef = useRef("");

  // Autosave every change so an accidental close never loses what was typed.
  useEffect(() => {
    if (!draft) return;
    const key = draftKey(kind, draft["id"]);
    if (JSON.stringify(draft) === baseRef.current) clearSavedDraft(key);
    else writeSavedDraft(key, draft);
  }, [draft, kind]);
  const title =
    kind === "blog_posts" ? "Blog" : kind === "projects" ? "Projects by service" : "Testimonials";
  const rows = useQuery({
    queryKey: ["admin", kind],
    queryFn: async (): Promise<Draft[]> => {
      if (kind === "projects") return (await listProjectDrafts()) as unknown as Draft[];
      if (kind === "blog_posts") return (await listBlogDrafts()) as unknown as Draft[];
      return (await listTestimonialDrafts()) as unknown as Draft[];
    },
  });
  const serviceRows = useQuery({
    queryKey: ["admin", "services"],
    queryFn: listServiceRows,
    enabled: kind === "projects",
  });
  const serviceModules = new Map<string, { slug: string; title: string }>();
  for (const service of defaultServiceRecords) {
    serviceModules.set(service.slug, { slug: service.slug, title: service.title });
  }
  for (const service of serviceRows.data ?? []) {
    serviceModules.set(service.slug, { slug: service.slug, title: service.title });
  }
  const modules = [...serviceModules.values()];
  const mutation = useAdminMutation(
    async ({
      row,
      remove = false,
      publish,
    }: {
      row: Draft;
      remove?: boolean;
      publish?: boolean;
    }) => {
      const id = String(row["id"] || "");
      if (remove) {
        if (kind === "projects") await deleteProject(id);
        else if (kind === "blog_posts") await deleteBlog(id);
        else await deleteTestimonial(id);
        return;
      }
      if (kind === "blog_posts" && publish !== undefined) {
        await setBlogStatus(id, publish);
        return;
      }
      if (kind === "projects") {
        for (const key of ["live_url", "repo_url"]) {
          if (row[key] && !safeUrl(String(row[key])))
            throw new Error("Website and repository links must start with http:// or https://.");
        }
      }
      if (kind !== "testimonials") {
        if (!String(row["title"] || "").trim()) throw new Error("A title is required.");
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(row["slug"])))
          throw new Error("Use lowercase letters, numbers and single hyphens for the slug.");
      }
      if (kind === "testimonials" && !String(row["client_name"] || "").trim())
        throw new Error("Client name is required.");
      if (kind === "projects") await saveProject(row as unknown as ProjectDraft);
      else if (kind === "blog_posts") await saveBlog(row as unknown as BlogDraft);
      else await saveTestimonial(row as unknown as TestimonialDraft);
    },
  );
  const reorder = useAdminMutation(async ({ a, b }: { a: Draft; b: Draft }) => {
    const order = Number(a["sort_order"]);
    const target = Number(b["sort_order"]);
    await reorderProjects(
      { ...(a as unknown as ProjectDraft), sort_order: target },
      { ...(b as unknown as ProjectDraft), sort_order: order === target ? order + 1 : order },
    );
  });
  const busy = mutation.isPending || reorder.isPending;
  const visibleRows =
    rows.data?.filter((row) => {
      if (kind === "projects") {
        const slug = String(row["service_slug"] ?? "");
        return (
          serviceFilter === "all" ||
          (serviceFilter === "unassigned" ? !slug : slug === serviceFilter)
        );
      }
      return filter === "all" || row["status"] === filter;
    }) ?? [];
  const selectedModuleTitle =
    modules.find((service) => service.slug === serviceFilter)?.title ??
    (serviceFilter === "unassigned" ? "Unassigned" : "All services");
  const edit = async (row: Draft) => {
    let next = { ...row };
    if (kind === "blog_posts" && row["id"]) {
      try {
        next = { ...(await getBlogDraft(String(row["id"]))) } as unknown as Draft;
      } catch {
        toast.error("Could not open this post.");
        return;
      }
    }
    baseRef.current = JSON.stringify(next);
    const saved = readSavedDraft(draftKey(kind, row["id"]));
    if (saved) {
      next = { ...next, ...saved } as Draft;
      setRestored(true);
    } else {
      setRestored(false);
    }
    setDraft(next);
    setSlugTouched(!!row["id"] || !!(saved && saved["slug"]));
    setPreview(false);
  };
  const update = (key: string, value: Draft[string]) =>
    setDraft((d) =>
      d
        ? {
            ...d,
            [key]: value,
            ...(key === "title" && !slugTouched ? { slug: slugify(String(value)) } : {}),
          }
        : d,
    );
  const text = (key: string, label: string, long = false) =>
    draft && (
      <Field key={key} label={label}>
        {long ? (
          <Textarea
            rows={5}
            value={String(draft[key] ?? "")}
            onChange={(e) => update(key, e.target.value)}
          />
        ) : (
          <Input
            value={String(draft[key] ?? "")}
            onChange={(e) => {
              if (key === "slug") setSlugTouched(true);
              update(key, e.target.value);
            }}
          />
        )}
      </Field>
    );
  const choose = (key: string, label: string, options: readonly string[]) =>
    draft && (
      <Choice
        key={key}
        label={label}
        value={String(draft[key] ?? "")}
        options={options}
        onChange={(v) => update(key, key === "work_type" && !v ? null : v)}
      />
    );
  const image = (key: string, label: string) =>
    draft && (
      <Upload
        key={key}
        folder={kind === "blog_posts" ? "blog" : kind}
        label={label}
        value={String(draft[key] ?? "")}
        onChange={(v) => update(key, v)}
      />
    );
  return (
    <Page
      title={title}
      description={
        kind === "projects"
          ? "Choose a service module to post and manage its project stories."
          : "Manage the content shown on your public website."
      }
      actions={
        <Button
          variant="hero"
          onClick={() =>
            edit({
              ...defaults[kind],
              sort_order: rows.data?.length || 0,
              ...(kind === "projects" && serviceFilter !== "all" && serviceFilter !== "unassigned"
                ? { service_slug: serviceFilter }
                : {}),
            })
          }
        >
          Add {kind === "blog_posts" ? "post" : kind === "projects" ? "project" : "testimonial"}
        </Button>
      }
    >
      {kind !== "projects" && (
        <Choice
          label="Status"
          value={filter}
          onChange={setFilter}
          options={
            kind === "blog_posts" ? ["all", "draft", "published"] : ["all", "pending", "approved"]
          }
        />
      )}
      {kind === "projects" && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Project service modules">
            <Button
              type="button"
              variant={serviceFilter === "all" ? "secondary" : "outline"}
              role="tab"
              aria-selected={serviceFilter === "all"}
              onClick={() => setServiceFilter("all")}
            >
              All services
            </Button>
            {modules.map((service) => (
              <Button
                key={service.slug}
                type="button"
                variant={serviceFilter === service.slug ? "secondary" : "outline"}
                role="tab"
                aria-selected={serviceFilter === service.slug}
                onClick={() => setServiceFilter(service.slug)}
              >
                {service.title}
              </Button>
            ))}
            <Button
              type="button"
              variant={serviceFilter === "unassigned" ? "secondary" : "outline"}
              role="tab"
              aria-selected={serviceFilter === "unassigned"}
              onClick={() => setServiceFilter("unassigned")}
            >
              Unassigned
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {visibleRows.length} project{visibleRows.length === 1 ? "" : "s"} in{" "}
            {selectedModuleTitle}
          </p>
          {serviceRows.isError && (
            <p role="alert" className="text-sm text-destructive">
              Custom service modules could not be loaded. Built-in service modules are still
              available.
            </p>
          )}
        </div>
      )}
      {rows.isPending ? (
        <Loading />
      ) : rows.isError ? (
        <Failure retry={() => void rows.refetch()} />
      ) : (
        <div className="space-y-3">
          {!visibleRows.length && (
            <p className="rounded-xl border border-border p-8 text-muted-foreground">
              {kind === "projects" && serviceFilter !== "all"
                ? "No projects in this module yet. Add one to get started."
                : "No content yet. Add your first item."}
            </p>
          )}
          {visibleRows.map((row, i) => {
            const photo = String(row["image_url"] || row["cover_url"] || row["photo_url"] || "");
            const serviceTitle =
              modules.find((service) => service.slug === String(row["service_slug"] ?? ""))
                ?.title ?? "Unassigned";
            return (
              <article
                key={String(row["id"])}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                {photo && (
                  <img
                    src={photo}
                    alt={String(row["image_alt"] || row["cover_alt"] || row["client_name"] || "")}
                    className="h-16 w-24 rounded object-cover"
                  />
                )}
                <div className="min-w-40 flex-1">
                  <h2 className="font-semibold">{String(row["title"] || row["client_name"])}</h2>
                  <Badge variant="secondary">{String(row["status"]).replaceAll("_", " ")}</Badge>
                  {kind === "projects" && <Badge variant="outline">{serviceTitle}</Badge>}
                  {kind === "projects" && row["video_url"] && (
                    <Badge variant="outline">Video attached</Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {kind === "projects" && (
                    <>
                      <label className="flex items-center gap-2 text-sm">
                        <Switch
                          checked={!!row["published"]}
                          disabled={busy}
                          onCheckedChange={(v) =>
                            mutation.mutate({ row: { ...row, published: v } })
                          }
                        />
                        Published
                      </label>
                      <Button
                        aria-label="Move project up"
                        variant="outline"
                        disabled={busy || i === 0}
                        onClick={() => {
                          const b = visibleRows[i - 1];
                          if (b) reorder.mutate({ a: row, b });
                        }}
                      >
                        ↑
                      </Button>
                      <Button
                        aria-label="Move project down"
                        variant="outline"
                        disabled={busy || i === visibleRows.length - 1}
                        onClick={() => {
                          const b = visibleRows[i + 1];
                          if (b) reorder.mutate({ a: row, b });
                        }}
                      >
                        ↓
                      </Button>
                    </>
                  )}
                  {kind === "blog_posts" && (
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        mutation.mutate({ row, publish: row["status"] !== "published" })
                      }
                    >
                      {row["status"] === "published" ? "Unpublish" : "Publish"}
                    </Button>
                  )}
                  {kind === "testimonials" && (
                    <>
                      <Button
                        disabled={busy}
                        onClick={() => mutation.mutate({ row: { ...row, status: "approved" } })}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => mutation.mutate({ row: { ...row, status: "pending" } })}
                      >
                        Unapprove
                      </Button>
                    </>
                  )}
                  <Button variant="outline" onClick={() => void edit(row)}>
                    Edit
                  </Button>
                  <Confirm
                    disabled={busy}
                    onConfirm={() => mutation.mutateAsync({ row, remove: true })}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
      <Sheet
        open={!!draft}
        onOpenChange={(open) => {
          if (!open && !busy) setDraft(null);
        }}
      >
        <SheetContent
          className="w-full overflow-y-auto sm:max-w-2xl"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <SheetHeader>
            <SheetTitle>
              {draft?.["id"] ? "Edit" : "Add"}{" "}
              {kind === "blog_posts" ? "post" : kind === "projects" ? "project" : "testimonial"}
            </SheetTitle>
            <SheetDescription>Save changes when you are ready.</SheetDescription>
          </SheetHeader>
          {draft && (
            <form
              className="mt-6 space-y-5 pb-8"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await mutation.mutateAsync({ row: draft });
                  clearSavedDraft(draftKey(kind, draft["id"]));
                  setRestored(false);
                  setDraft(null);
                } catch {
                  /* useAdminMutation already surfaces the error toast */
                }
              }}
            >
              {restored && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-input bg-muted/40 px-3 py-2 text-sm">
                  <span>Your unsaved draft was restored.</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      clearSavedDraft(draftKey(kind, draft["id"]));
                      setRestored(false);
                      setDraft(null);
                    }}
                  >
                    Discard draft
                  </Button>
                </div>
              )}
              {kind !== "testimonials" ? (
                <>
                  {text("title", "Title")}
                  {text("slug", "Slug")}
                  {kind === "projects" ? (
                    <>
                      {text("subtitle", "Subtitle")}
                      <Field label="Service module">
                        <select
                          className="h-10 rounded-md border border-input bg-background px-3 text-foreground"
                          value={String(draft["service_slug"] ?? "")}
                          onChange={(e) => update("service_slug", e.target.value)}
                        >
                          <option value="">Unassigned</option>
                          {modules.map((service) => (
                            <option key={service.slug} value={service.slug}>
                              {service.title}
                            </option>
                          ))}
                        </select>
                      </Field>
                      {choose("category", "Category", (() => { const list: readonly string[] = CATEGORIES_BY_SERVICE[String(draft["service_slug"] ?? "")] ?? PROJECT_CATEGORIES; const cur = String(draft["category"] ?? ""); return cur && !list.includes(cur) ? [cur, ...list] : list; })())}
                      {choose("status", "Status", [
                        "completed",
                        "in_progress",
                        "concept",
                        "internal",
                        "coming_soon",
                      ])}
                      {choose("work_type", "Work type", [
                        "",
                        "client",
                        "internal",
                        "concept",
                        "product",
                      ])}
                      {choose("icon", "Icon", Object.keys(projectIcons))}
                      {choose("tone", "Tone", TONES)}
                      {text("live_url", "Live URL")}
                      {text("repo_url", "Repository URL")}
                      {draft["service_slug"] === "video-editing" && (
                        <VideoUpload
                          folder="projects"
                          label="Video sample (MP4, WebM or MOV; max 100 MB)"
                          value={String(draft["video_url"] ?? "")}
                          onChange={(v) => update("video_url", v)}
                        />
                      )}
                      {image("image_url", "Cover image")}
                      {text("image_alt", "Cover alt text")}
                      <Upload
                        folder="projects"
                        label="Add gallery image"
                        value=""
                        onChange={(v) => update("gallery", [...(draft["gallery"] as string[]), v])}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        {(draft["gallery"] as string[]).map((url, i) => (
                          <div key={i}>
                            <img
                              src={url}
                              alt={`Gallery preview ${i + 1}`}
                              className="h-24 w-full object-cover"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() =>
                                update(
                                  "gallery",
                                  (draft["gallery"] as string[]).filter((_, n) => n !== i),
                                )
                              }
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                      {["summary", "challenge", "solution", "role", "outcome"].map((k) =>
                        text(k, k[0]!.toUpperCase() + k.slice(1), true),
                      )}
                      <Field label="Features (one per line)">
                        <Textarea
                          value={(draft["features"] as string[]).join("\n")}
                          onChange={(e) => update("features", e.target.value.split("\n"))}
                        />
                      </Field>
                      <Field label="Sort order">
                        <Input
                          type="number"
                          value={Number(draft["sort_order"])}
                          onChange={(e) => update("sort_order", Number(e.target.value))}
                        />
                      </Field>
                      <label className="flex items-center gap-3">
                        <Switch
                          checked={!!draft["published"]}
                          onCheckedChange={(v) => update("published", v)}
                        />
                        Published
                      </label>
                    </>
                  ) : (
                    <>
                      {text("excerpt", "Excerpt", true)}
                      {text("category", "Category")}
                      {image("cover_url", "Cover image")}
                      {text("cover_alt", "Cover alt text")}
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={!preview ? "secondary" : "ghost"}
                          onClick={() => setPreview(false)}
                        >
                          Write
                        </Button>
                        <Button
                          type="button"
                          variant={preview ? "secondary" : "ghost"}
                          onClick={() => setPreview(true)}
                        >
                          Live preview
                        </Button>
                      </div>
                      {preview ? (
                        <div className="space-y-4 rounded-lg border border-border p-4">
                          {toParagraphs(String(draft["content"])).map((p, i) => (
                            <p className="whitespace-pre-wrap" key={i}>
                              {p}
                            </p>
                          ))}
                        </div>
                      ) : (
                        text("content", "Article content", true)
                      )}
                      <p className="text-sm text-muted-foreground">
                        {readingMinutes(String(draft["content"]))} minute read (automatic)
                      </p>
                      {choose("status", "Status", ["draft", "published"])}
                      <p className="text-sm text-muted-foreground">
                        Published posts show the date they went live automatically.
                      </p>
                    </>
                  )}
                  <Field label="Tags (comma separated)">
                    <Input
                      value={(draft["tags"] as string[]).join(",")}
                      onChange={(e) => update("tags", e.target.value.split(","))}
                      onBlur={(e) => update("tags", split(e.target.value))}
                    />
                  </Field>
                </>
              ) : (
                <>
                  {text("client_name", "Client name")}
                  {text("company", "Company")}
                  {text("role", "Role")}
                  {image("photo_url", "Client photo")}
                  {text("message", "Testimonial", true)}
                  <Field label="Rating (1–5)">
                    <Input
                      type="number"
                      min={1}
                      max={5}
                      required
                      value={Number(draft["rating"])}
                      onChange={(e) => update("rating", Number(e.target.value))}
                    />
                  </Field>
                  <Field label="Sort order">
                    <Input
                      type="number"
                      value={Number(draft["sort_order"])}
                      onChange={(e) => update("sort_order", Number(e.target.value))}
                    />
                  </Field>
                  {choose("status", "Status", ["pending", "approved"])}
                </>
              )}
              <Button disabled={busy} type="submit" className="w-full">
                {busy ? "Saving…" : "Save changes"}
              </Button>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </Page>
  );
}
