import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadImage, uploadVideoFile } from "@/lib/backend";
import { toast } from "sonner";
export const adminHead = (title: string) => ({
  meta: [
    { title: `${title} — Systivora Admin` },
    { name: "robots", content: "noindex, nofollow" },
    { name: "description", content: "Private Systivora Systems account management." },
    { property: "og:title", content: `${title} — Systivora Admin` },
    { property: "og:description", content: "Private Systivora Systems account management." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
export const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : typeof error === "object" && error && "message" in error
      ? String(error.message)
      : "Something went wrong. Please try again.";
export function useAdminMutation<T>(fn: (value: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await Promise.all(
        [
          "admin",
          "projects",
          "project",
          "posts",
          "post",
          "testimonials",
          "site-stats",
          "services",
          "site-settings",
        ].map((key) => client.invalidateQueries({ queryKey: [key] })),
      );
      toast.success("Changes saved");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}
export async function uploadMedia(file: File, folder: string) {
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type))
    throw new Error("Please choose a JPEG, PNG, WebP or AVIF image.");
  if (file.size > 4 * 1024 * 1024) throw new Error("Images must be 4 MB or smaller.");
  return uploadImage(file, folder);
}
export async function uploadVideoMedia(file: File, folder: string) {
  if (!["video/mp4", "video/webm", "video/quicktime"].includes(file.type))
    throw new Error("Please choose an MP4, WebM or MOV video.");
  if (file.size > 100 * 1024 * 1024) throw new Error("Videos must be 100 MB or smaller.");
  return uploadVideoFile(file, folder);
}
export function exportCSV(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) {
    toast.info("No rows to export");
    return;
  }
  const keys = Object.keys(rows[0]!);
  const escape = (v: unknown) => {
    const s = String(v ?? "");
    return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  const blob = new Blob(
    [
      "\ufeff" +
        [
          keys.map(escape).join(","),
          ...rows.map((row) => keys.map((k) => escape(row[k])).join(",")),
        ].join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
