import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { uploadMedia, uploadVideoMedia, errorMessage } from "@/hooks/use-admin";
import { toast } from "sonner";
export function Page({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-cyan">Systivora workspace</p>
          <h1 className="mt-2 text-3xl font-semibold">{title}</h1>
          {description && <p className="mt-2 text-muted-foreground">{description}</p>}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}
export function Loading() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
export function Failure({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-border bg-card p-6">
      <p>We couldn't load this information.</p>
      <Button className="mt-3" variant="outline" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}
export function Choice({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  label: string;
}) {
  return (
    <Field label={label}>
      <select
        className="h-10 rounded-md border border-input bg-background px-3 text-foreground"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((v) => (
          <option key={v} value={v}>
            {v ? v.replaceAll("_", " ") : "Not labelled"}
          </option>
        ))}
      </select>
    </Field>
  );
}
export function Confirm({
  onConfirm,
  disabled = false,
  label = "Delete",
  description = "This action cannot be undone.",
}: {
  onConfirm: () => Promise<unknown>;
  disabled?: boolean;
  label?: string;
  description?: string;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Button variant="outline" disabled={disabled} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{label}?</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onConfirm();
                  setOpen(false);
                } catch {
                  /* caller reports the failure */
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Working…" : label}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
export function Upload({
  folder,
  value,
  onChange,
  label = "Image",
}: {
  folder: string;
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2">
      <Field label={label}>
        <Input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            try {
              onChange(await uploadMedia(file, folder));
              toast.success("Image uploaded");
            } catch (err) {
              toast.error(errorMessage(err));
            } finally {
              setBusy(false);
              e.target.value = "";
            }
          }}
        />
      </Field>
      {busy && <p role="status">Uploading…</p>}
      {value && (
        <>
          <img
            src={value}
            alt="Selected media preview"
            className="h-28 w-44 rounded-lg object-cover"
          />
          <Button type="button" variant="ghost" onClick={() => onChange("")}>
            Remove image
          </Button>
        </>
      )}
    </div>
  );
}
export function VideoUpload({
  folder,
  value,
  onChange,
  label = "Video",
}: {
  folder: string;
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2">
      <Field label={label}>
        <Input
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            try {
              onChange(await uploadVideoMedia(file, folder));
              toast.success("Video uploaded");
            } catch (err) {
              toast.error(errorMessage(err));
            } finally {
              setBusy(false);
              e.target.value = "";
            }
          }}
        />
      </Field>
      {busy && <p role="status">Uploading video…</p>}
      {value && (
        <>
          <video
            src={value}
            controls
            preload="metadata"
            playsInline
            className="max-h-72 w-full rounded-lg bg-black"
          />
          <Button type="button" variant="ghost" onClick={() => onChange("")}>
            Remove video
          </Button>
        </>
      )}
    </div>
  );
}
export function Pager({
  page,
  setPage,
  hasNext,
}: {
  page: number;
  setPage: (p: number) => void;
  hasNext: boolean;
}) {
  return (
    <div className="flex items-center justify-end gap-3">
      <Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">Page {page + 1}</span>
      <Button variant="outline" disabled={!hasNext} onClick={() => setPage(page + 1)}>
        Next
      </Button>
    </div>
  );
}
