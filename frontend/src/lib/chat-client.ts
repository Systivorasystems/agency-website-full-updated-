export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Browser helper: posts to this site's own /api/chat route (Gemini key stays on the server). */
export async function sendChatMessages(messages: ChatMessage[]): Promise<{ reply: string }> {
  let res: Response;
  try {
    res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ messages }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("We couldn't reach the server. Please try again.");
  }
  const body = (await res.json().catch(() => null)) as { reply?: string; message?: string } | null;
  if (!res.ok || !body?.reply) {
    throw new Error(body?.message ?? `Request failed (${res.status})`);
  }
  return { reply: body.reply };
}
