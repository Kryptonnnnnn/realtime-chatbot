import "dotenv/config";
import WebSocket, { WebSocketServer } from "ws";
import Groq from "groq-sdk";

const PORT = 3001;
const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
  console.error("❌ GROQ_API_KEY is not set");
  process.exit(1);
}

const groq = new Groq({ apiKey });

type InboundClientMessage = {
  type: "user_message";
  content: string;
};

type OutboundServerMessage =
  | { type: "ai_token"; content: string }
  | { type: "ai_message_complete"; id: string }
  | { type: "error"; message: string };

const wss = new WebSocketServer({ port: PORT });

wss.on("connection", (socket) => {
  console.log("✅ Client connected");

  socket.on("message", async (raw) => {
    const startTime = Date.now();

    try {
      const msg = JSON.parse(raw.toString()) as InboundClientMessage;
      if (msg.type !== "user_message") return;

      console.log(`[WS] User: ${msg.content}`);

      const replyId = `ai-${Date.now()}`;
      const controller = new AbortController();

      const timeout = setTimeout(() => {
        console.warn("⏱ Groq timeout");
        controller.abort();
      }, 30_000);

      const stream = await groq.chat.completions.create(
        {
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful AI assistant in a live coding interview. Be concise.",
            },
            { role: "user", content: msg.content },
          ],
          stream: true,
        },
        { signal: controller.signal }
      );

      let tokens = 0;

      try {
        for await (const chunk of stream) {
          if (socket.readyState !== WebSocket.OPEN) {
            console.warn("⚠ Client disconnected mid-stream");
            break;
          }

          const token = chunk.choices[0]?.delta?.content;
          if (!token) continue;

          tokens++;

          const out: OutboundServerMessage = {
            type: "ai_token",
            content: token,
          };

          socket.send(JSON.stringify(out));
        }
      } finally {
        clearTimeout(timeout);
      }

      console.log(
        `[WS] Stream done in ${Date.now() - startTime}ms | tokens=${tokens}`
      );

      if (socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "ai_message_complete",
            id: replyId,
          })
        );
      }
    } catch (err: any) {
      console.error("❌ WS error:", err);

      if (socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "error",
            message:
              err?.name === "AbortError"
                ? "Request timed out"
                : "Server error",
          })
        );
      }
    }
  });

  socket.on("close", () => {
    console.log("🔌 Client disconnected");
  });

  socket.on("error", (err) => {
    console.error("WebSocket error:", err);
  });
});

console.log(`🚀 WebSocket running on ws://localhost:${PORT}`);
