import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { clearToken, getToken, me } from "@/lib/backend";
import { adminHead } from "@/hooks/use-admin";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  head: () => adminHead("Admin"),
  beforeLoad: async ({ location }) => {
    if (!getToken()) throw redirect({ to: "/auth", search: { redirect: location.href } });
    try {
      await me();
    } catch {
      clearToken();
      throw redirect({ to: "/auth", search: { redirect: location.href } });
    }
  },
  component: Outlet,
});
