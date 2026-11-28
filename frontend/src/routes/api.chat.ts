import { createFileRoute } from "@tanstack/react-router";
import { handleChatRequest } from "@/lib/chat.server";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: ({ request }) => handleChatRequest(request),
      GET: () =>
        new Response(JSON.stringify({ message: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json", Allow: "POST", "Cache-Control": "no-store" },
        }),
    },
  },
});
