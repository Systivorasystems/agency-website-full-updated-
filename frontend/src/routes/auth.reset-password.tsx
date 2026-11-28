import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/admin/shared";
import { adminHead, errorMessage } from "@/hooks/use-admin";
import { resetAdminPassword } from "@/lib/backend";

export const Route = createFileRoute("/auth/reset-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: typeof search["email"] === "string" ? search["email"] : "",
    token: typeof search["token"] === "string" ? search["token"] : "",
  }),
  head: () => adminHead("Choose a new password"),
  component: ResetPassword,
});

function ResetPassword() {
  const { email, token } = Route.useSearch();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const hasToken = Boolean(email && token);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(200)
      .regex(/[A-Z]/, "Include an uppercase letter.")
      .regex(/[a-z]/, "Include a lowercase letter.")
      .regex(/[0-9]/, "Include a number.")
      .safeParse(password);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Choose a stronger password.");
      return;
    }
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const result = await resetAdminPassword(email, token, password);
      toast.success(result.message);
      await navigate({ to: "/auth", replace: true });
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background p-5">
      <div className="glass w-full max-w-md space-y-6 rounded-2xl border border-border p-7">
        <Logo onLight />
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Choose a new password</h1>
          <p className="text-sm text-muted-foreground">
            Use at least 8 characters with uppercase, lowercase and a number.
          </p>
        </div>
        {!hasToken ? (
          <p role="alert" className="text-sm text-destructive">
            This reset link is incomplete. Request a new one to continue.
          </p>
        ) : (
          <form className="space-y-4" onSubmit={(event) => void submit(event)}>
            <Field label="New password">
              <Input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={!!error}
              />
            </Field>
            <Field label="Confirm new password">
              <Input
                type="password"
                autoComplete="new-password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                aria-invalid={!!error}
              />
              {error && <span className="text-destructive">{error}</span>}
            </Field>
            <Button className="w-full" variant="hero" disabled={busy}>
              {busy ? "Please wait…" : "Reset password"}
            </Button>
          </form>
        )}
        <Link to="/auth" className="block text-center text-sm text-cyan hover:underline">
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
