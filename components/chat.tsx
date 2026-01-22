"use client";

import { useEffect, useRef, useState } from "react";
import { ChatMessage } from "@/lib/types";
import ChatMessageList from "./ChatMessageList";
import ChatInput from "./ChatInput";
import ConnectionStatus from "./ConnectionStatus";

type OutboundClientMessage = {
  type: "user_message";
  content: string;
};

type InboundServerMessage =
  | { type: "ai_token"; content: string }
  | { type: "ai_message_complete"; id: string }
  | { type: "error"; message: string };

// Hardcode to proven-working URL
const WS_URL = "ws://localhost:3001";

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<
    "connecting" | "open" | "closed" | "error"
  >("connecting");
  const [isSending, setIsSending] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Track the current AI message we’re streaming into
  const currentAiMessageIdRef = useRef<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  // Establish WebSocket connection once
  useEffect(() => {
    let isUnmounted = false;

    const connect = () => {
      console.log("[CLIENT] Opening WS:", WS_URL);
      setConnectionStatus("connecting");
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (isUnmounted) return;
        console.log("[CLIENT] WS open");
        setConnectionStatus("open");
        setError(null);
      };

      ws.onmessage = (event) => {
        if (isUnmounted) return;

        console.log("[CLIENT] WS raw data:", event.data);

        try {
          const data = JSON.parse(
            event.data
          ) as InboundServerMessage;

          console.log("[CLIENT] Parsed message:", data);

          if (data.type === "ai_token") {
            setIsStreaming(true);

            setMessages((prev) => {
              // If we already have an AI message, append to it
              if (currentAiMessageIdRef.current) {
                return prev.map((m) =>
                  m.id === currentAiMessageIdRef.current
                    ? {
                        ...m,
                        content: m.content + data.content,
                      }
                    : m
                );
              }

              // First token -> create one assistant message
              const id = `assistant-${Date.now()}`;
              currentAiMessageIdRef.current = id;

              return [
                ...prev,
                {
                  id,
                  role: "assistant",
                  content: data.content,
                  createdAt: new Date().toISOString(),
                },
              ];
            });
          } else if (data.type === "ai_message_complete") {
            console.log("[CLIENT] Stream complete");
            setIsStreaming(false);
            setIsSending(false);
            currentAiMessageIdRef.current = null;
          } else if (data.type === "error") {
            console.log("[CLIENT] Error message:", data.message);
            setError(data.message);
            setIsStreaming(false);
            setIsSending(false);
            currentAiMessageIdRef.current = null;
          }
        } catch (err) {
          console.error("[CLIENT] Failed to parse WS message:", err);
          setError("Received invalid data from server.");
          setIsStreaming(false);
          setIsSending(false);
          currentAiMessageIdRef.current = null;
        }
      };

      ws.onerror = (e) => {
        if (isUnmounted) return;
        console.error("[CLIENT] WS error:", e);
        setConnectionStatus("error");
        setError("WebSocket error");
      };

      ws.onclose = () => {
        if (isUnmounted) return;
        console.log("[CLIENT] WS closed");
        setConnectionStatus("closed");
        setIsStreaming(false);
        currentAiMessageIdRef.current = null;

        // auto‑reconnect
        if (!reconnectTimeoutRef.current) {
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectTimeoutRef.current = null;
            connect();
          }, 2000);
        }
      };
    };

    connect();

    return () => {
      isUnmounted = true;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      wsRef.current?.close();
    };
  }, []);

  const handleSendMessage = (content: string) => {
    if (
      !wsRef.current ||
      wsRef.current.readyState !== WebSocket.OPEN
    ) {
      setError("Not connected to server.");
      return;
    }

    setError(null);
    setIsSending(true);
    setIsStreaming(false);
    currentAiMessageIdRef.current = null;

    const newMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);

    const payload: OutboundClientMessage = {
      type: "user_message",
      content,
    };
    console.log("[CLIENT] Sending payload:", payload);
    wsRef.current.send(JSON.stringify(payload));
  };

  const isInputDisabled =
    connectionStatus !== "open" || isSending || isStreaming;

  return (
    <section className="flex flex-col h-[70vh] sm:h-[72vh] rounded-3xl border border-slate-800/70 bg-slate-900/75 shadow-[0_0_45px_rgba(15,23,42,0.9)] backdrop-blur-xl overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/70 bg-slate-900/70">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-3 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
            Groq · Live Session
          </span>
        </div>
        <ConnectionStatus status={connectionStatus} />
      </div>

      <ChatMessageList
        messages={messages}
        isStreaming={isStreaming}
      />

      {error && (
        <div className="px-4 py-2 text-xs text-red-300 border-t border-slate-800/70 bg-gradient-to-r from-slate-900/90 via-red-900/30 to-slate-900/90">
          {error}
        </div>
      )}

      <ChatInput
        onSend={handleSendMessage}
        disabled={isInputDisabled}
        isSending={isSending || isStreaming}
        maxLength={500}
      />
    </section>
  );
}