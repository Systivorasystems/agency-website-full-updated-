import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useCallback, useState } from "react";
import { z } from "zod";
import { getToken, login, me } from "@/lib/backend";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/admin/shared";
import { adminHead, errorMessage } from "@/hooks/use-admin";
import { toast } from "sonner";

const target = (v: unknown) =>
  typeof v === "string" && /^\/admin(?:\/|\?|$)/.test(v) && !v.includes("\\") ? v : "/admin";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { redirect?: string } =>
    s["redirect"] ? { redirect: target(s["redirect"]) } : {},
  head: () => adminHead("Sign in"),
  component: Auth,
});

function Auth() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isSignIn = pathname === "/auth";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const go = useCallback(() => {
    const url = target(search.redirect || sessionStorage.getItem("admin-return"));
    sessionStorage.removeItem("admin-return");
    void navigate({ to: url, replace: true });
  }, [navigate, search.redirect]);
  useEffect(() => {
    if (!isSignIn || !getToken()) return;
    void me()
      .then(go)
      .catch(() => {});
  }, [go, isSignIn]);
  async function submit() {
    const parsed = z
      .object({
        email: z.string().email("Enter a valid email address."),
        password: z.string().min(1, "Enter your password."),
      })
      .safeParse({ email, password });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await login(email.trim(), password);
      go();
    } catch (e) {
      const fields =
        typeof e === "object" && e && "fields" in e
          ? (e as { fields?: Record<string, string> }).fields
          : undefined;
      if (fields && Object.keys(fields).length) setErrors(fields);
      else toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (!isSignIn) return <Outlet />;
  return (
    <main className="grid min-h-screen place-items-center bg-background p-5">
      <div className="glass w-full max-w-md space-y-6 rounded-2xl border border-border p-7">
        <Logo onLight />
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in to manage Systivora Systems.</p>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Field label="Email">
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors["email"]}
            />
            {errors["email"] && <span className="text-destructive">{errors["email"]}</span>}
          </Field>
          <Field label="Password">
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors["password"]}
            />
            {errors["password"] && <span className="text-destructive">{errors["password"]}</span>}
          </Field>
          <Button className="w-full" variant="hero" disabled={busy}>
            {busy ? "Please wait…" : "Sign in"}
          </Button>
        </form>
        <Link
          to="/auth/forgot-password"
          className="block text-center text-sm text-cyan hover:underline"
        >
          Forgot password?
        </Link>
        <p className="text-xs text-muted-foreground">
          Admin accounts are created by the site owner. Ask them if you need access.
        </p>
      </div>
    </main>
  );
}
