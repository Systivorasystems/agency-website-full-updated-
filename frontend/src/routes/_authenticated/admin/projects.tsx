import { createFileRoute } from "@tanstack/react-router";
import { ContentManager } from "@/components/admin/content-manager";
import { adminHead } from "@/hooks/use-admin";
export const Route = createFileRoute("/_authenticated/admin/projects")({
  head: () => adminHead("Projects"),
  component: () => <ContentManager kind="projects" />,
});
