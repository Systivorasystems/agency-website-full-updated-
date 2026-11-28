import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { adminHead, errorMessage } from "@/hooks/use-admin";
import { apiPost } from "@backend/api";

export const Route = createFileRoute("/newsletter/unsubscribe")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search["token"] === "string" ? search["token"] : "",
  }),
  head: () => adminHead("Unsubscribe"),
  component: Unsubscribe,
});

function Unsubscribe() {
  const { token } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await apiPost<null>("/newsletter/unsubscribe", { token });
      setComplete(true);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background p-5">
      <div className="glass w-full max-w-md space-y-6 rounded-2xl border border-border p-7">
        <Logo onLight />
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Newsletter preferences</h1>
          <p className="text-sm text-muted-foreground">
            {complete
              ? "You have been unsubscribed from Systivora Systems updates."
              : token
                ? "Confirm that you want to stop receiving newsletter emails."
                : "This unsubscribe link is incomplete or invalid."}
          </p>
        </div>
        {token && !complete && (
          <Button className="w-full" variant="hero" disabled={busy} onClick={() => void submit()}>
            {busy ? "Please wait…" : "Unsubscribe"}
          </Button>
        )}
        <Link to="/" className="block text-center text-sm text-cyan hover:underline">
          Back to the website
        </Link>
      </div>
    </main>
  );
}
