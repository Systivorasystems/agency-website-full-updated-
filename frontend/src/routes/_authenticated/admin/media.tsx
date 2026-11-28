import { createFileRoute } from "@tanstack/react-router";
import { adminHead } from "@/hooks/use-admin";
import { Page } from "@/components/admin/shared";

export const Route = createFileRoute("/_authenticated/admin/media")({
  head: () => adminHead("Media"),
  component: () => (
    <Page
      title="Media"
      description="Images are uploaded from each editor and stored on Cloudinary. A browsable media library is not connected yet."
    >
      {null}
    </Page>
  ),
});
