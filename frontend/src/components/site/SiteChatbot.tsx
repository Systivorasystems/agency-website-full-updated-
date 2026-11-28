import { useEffect, useRef, useState, type FormEvent } from "react";
import { RobotButton } from "./RobotButton";
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { sendChatMessages, type ChatMessage } from "@/lib/chat-client";

const welcomeMessage: ChatMessage = {
  role: "assistant",
  content: "Hi! Iâ€™m Systivoraâ€™s AI assistant. Ask me about our services or how to get started.",
};

export function SiteChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending, open]);

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || pending) return;

    const nextMessages = [...messages, { role: "user" as const, content }].slice(-12);
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setPending(true);
    try {
      const result = await sendChatMessages(nextMessages);
      const assistantReply: ChatMessage = { role: "assistant", content: result.reply };
      setMessages((current) => [...current, assistantReply].slice(-13));
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The assistant couldn't reply. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {open && (
        <section
          aria-labelledby="site-chatbot-title"
          aria-modal="false"
          className="theme-dark fixed bottom-20 left-3 right-3 z-[80] flex w-auto max-w-[26rem] flex-col overflow-hidden rounded-2xl border border-primary/25 bg-background text-foreground shadow-[0_24px_70px_-20px_rgb(0_0_0/70%)] sm:left-auto sm:right-6"
          role="dialog"
          style={{ height: "min(40rem, 72dvh)" }}
        >
          <header className="flex shrink-0 items-center justify-between border-b border-border bg-card/90 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/15 text-primary">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="site-chatbot-title" className="text-sm font-bold">
                  Systivora Assistant
                </h2>
                <p className="text-xs text-muted-foreground">AI-powered · Ask us anything</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground"
              aria-label="Close chat"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </header>

          <div
            ref={threadRef}
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-background/80 p-4"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <p
                  className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-bl-md border border-border bg-card text-card-foreground"
                  }`}
                >
                  {message.content}
                </p>
              </div>
            ))}
            {pending && (
              <div className="flex justify-start" aria-label="Assistant is replying">
                <span className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  Thinkingâ€¦
                </span>
              </div>
            )}
            {error && (
              <p
                className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-foreground"
                role="alert"
              >
                {error}{" "}
                <a className="font-semibold text-primary underline" href="/contact">
                  Contact us
                </a>
              </p>
            )}
          </div>

          <form onSubmit={submitMessage} className="shrink-0 border-t border-border bg-card/90 p-3">
            <div className="flex items-center gap-2 rounded-full border border-input bg-background px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring/50">
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={1200}
                placeholder="Type your messageâ€¦"
                aria-label="Message the AI assistant"
                className="min-w-0 flex-1 bg-transparent px-2 py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                disabled={pending}
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={pending || !draft.trim()}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="px-2 pt-2 text-[0.65rem] leading-relaxed text-muted-foreground">
              AI replies may be inaccurate. Messages are sent to Google Gemini; donâ€™t share
              passwords or sensitive information.
            </p>
          </form>
        </section>
      )}

      <RobotButton open={open} onClick={() => setOpen((current) => !current)} />
    </>
  );
}
