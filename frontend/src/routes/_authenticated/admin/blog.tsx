import { createFileRoute } from "@tanstack/react-router";
import { ContentManager } from "@/components/admin/content-manager";
import { adminHead } from "@/hooks/use-admin";
export const Route = createFileRoute("/_authenticated/admin/blog")({
  head: () => adminHead("Blog"),
  component: () => <ContentManager kind="blog_posts" />,
});
