import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newsletterSchema } from "@backend/enquiry-schema";
import { subscribeNewsletter } from "@backend/enquiries.functions";
import { cn } from "@/lib/utils";

export function NewsletterForm({
  className,
  stacked = false,
}: {
  className?: string | undefined;
  stacked?: boolean | undefined;
}) {
  const subscribe = useServerFn(subscribeNewsletter);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const parsed = newsletterSchema.safeParse({ email, website: honeypot });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please enter a valid email address.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await subscribe({ data: parsed.data });
      toast.success("Thanks! You're on the list. You can unsubscribe any time.");
      setEmail("");
    } catch {
      toast.error("We couldn't add you right now. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={onSubmit} noValidate className={cn("flex flex-col gap-1.5", className)}>
      <div className={cn("flex gap-2", stacked ? "flex-col" : "flex-col sm:flex-row")}>
        {/* Honeypot: hidden from people, bots fill it in. */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          aria-invalid={!!error}
          className="h-12 rounded-full border-border bg-white/5 px-5 text-foreground placeholder:text-muted-foreground"
        />
        <Button type="submit" variant="hero" size="xl" disabled={busy}>
          {busy ? "Subscribing..." : "Subscribe"} <Send />
        </Button>
      </div>
      {error && (
        <p role="alert" className="px-4 text-xs text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
