import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/admin/shared";
import { adminHead, errorMessage } from "@/hooks/use-admin";
import { requestPasswordReset } from "@/lib/backend";

export const Route = createFileRoute("/auth/forgot-password")({
  head: () => adminHead("Forgot password"),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = z.string().email("Enter a valid email address.").safeParse(email.trim());
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const result = await requestPasswordReset(parsed.data);
      setMessage(result.message);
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
          <h1 className="text-2xl font-semibold">Reset your password</h1>
          <p className="text-sm text-muted-foreground">
            Enter your admin email and we’ll send a reset link if the account is active.
          </p>
        </div>
        {message ? (
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
        ) : (
          <form className="space-y-4" onSubmit={(event) => void submit(event)}>
            <Field label="Email">
              <Input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={!!error}
              />
              {error && <span className="text-destructive">{error}</span>}
            </Field>
            <Button className="w-full" variant="hero" disabled={busy}>
              {busy ? "Please wait…" : "Send reset link"}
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
