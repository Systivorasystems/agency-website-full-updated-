import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Menu, LogOut, ExternalLink } from "lucide-react";
import { logout as logoutRequest, me } from "@/lib/backend";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Loading, Failure } from "@/components/admin/shared";
import { adminHead, errorMessage } from "@/hooks/use-admin";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => adminHead("Dashboard"),
  component: Layout,
});

const items = [
  ["Overview", "/admin"],
  ["Enquiries", "/admin/enquiries"],
  ["Subscribers", "/admin/subscribers"],
  ["Activity", "/admin/activity"],
  ["Services", "/admin/services"],
  ["Projects", "/admin/projects"],
  ["Blog", "/admin/blog"],
  ["Testimonials", "/admin/testimonials"],
  ["Settings", "/admin/settings"],
] as const;

function Layout() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  const navigate = useNavigate();
  const profile = useQuery({ queryKey: ["admin", "me"], queryFn: me });
  async function signout() {
    setBusy(true);
    try {
      await client.cancelQueries();
      client.clear();
      await logoutRequest();
      await navigate({ to: "/auth", replace: true });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (profile.isPending)
    return (
      <div className="p-8">
        <Loading />
      </div>
    );
  if (profile.isError) return <Failure retry={() => void profile.refetch()} />;
  const nav = (
    <div className="flex h-full flex-col gap-7 p-5">
      <Logo onLight />
      <nav className="grid gap-1">
        {items.map(([name, to]) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true }}
            onClick={() => setOpen(false)}
            className="rounded-lg px-4 py-2.5 text-sm text-muted-foreground hover:bg-primary/10 hover:text-foreground"
            activeProps={{ className: "bg-primary/10 text-cyan font-semibold" }}
          >
            {name}
          </Link>
        ))}
      </nav>
      <div className="mt-auto space-y-4 border-t border-border pt-5">
        <p className="break-all text-xs text-muted-foreground">{profile.data.email}</p>
        <Link to="/" className="flex items-center gap-2 text-sm">
          <ExternalLink className="size-4" />
          View site
        </Link>
        <Button variant="ghost" disabled={busy} onClick={() => void signout()}>
          <LogOut className="size-4" />
          Sign out
        </Button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-card lg:block">
        {nav}
      </aside>
      <header className="flex items-center gap-3 border-b border-border p-4 lg:hidden">
        <Button
          variant="outline"
          size="icon"
          aria-label="Open navigation"
          onClick={() => setOpen(true)}
        >
          <Menu />
        </Button>
        <span className="font-semibold">Systivora Admin</span>
      </header>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="p-0">
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          <SheetDescription className="sr-only">Manage site content and enquiries</SheetDescription>
          {nav}
        </SheetContent>
      </Sheet>
      <main className="mx-auto max-w-screen-2xl p-5 md:p-9 lg:ml-64">
        <Outlet />
      </main>
    </div>
  );
}
