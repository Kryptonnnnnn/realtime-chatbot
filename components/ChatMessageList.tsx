"use client";

import { useEffect, useRef } from "react";
import { ChatMessage } from "@/lib/types";

interface Props {
  messages: ChatMessage[];
  isStreaming: boolean;
}

export default function ChatMessageList({
  messages,
  isStreaming
}: Props) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages.length, isStreaming]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-thin">
      {messages.length === 0 && (
        <div className="mt-10 flex flex-col items-center text-center text-sm text-slate-400">
          <div className="mb-3 rounded-full border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.20em] text-sky-200">
            Ready to chat
          </div>
          <p className="max-w-md text-xs text-slate-400">
            Ask anything about React, TypeScript, WebSockets, or
            real-time systems. The assistant will respond with
            streaming tokens in real time.
          </p>
        </div>
      )}

      {messages.map((m) => {
        const isUser = m.role === "user";
        return (
          <div
            key={m.id}
            className={`flex w-full ${
              isUser ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`flex max-w-[80%] items-start gap-2 ${
                isUser ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {/* Avatar */}
              <div
                className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold ${
                  isUser
                    ? "border-sky-400/40 bg-sky-500/20 text-sky-100"
                    : "border-slate-600/60 bg-slate-800 text-slate-200"
                }`}
              >
                {isUser ? "You" : "AI"}
              </div>

              {/* Bubble */}
              <div
                className={`rounded-2xl px-3 py-2 text-sm shadow-lg border ${
                  isUser
                    ? "bg-sky-500/90 border-sky-400/80 text-slate-50 rounded-tr-sm"
                    : "bg-slate-900/90 border-slate-700/80 text-slate-100 rounded-tl-sm"
                }`}
              >
                <div className="whitespace-pre-wrap break-words leading-relaxed">
                  {m.content}
                </div>
                <div className="mt-1 flex justify-end text-[10px] text-slate-300/70">
                  {new Date(m.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {isStreaming && (
        <div className="flex justify-start">
          <div className="flex max-w-[80%] items-center gap-2">
            <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-slate-600/60 bg-slate-900 text-[10px] font-semibold text-slate-200">
              AI
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-300 shadow-lg">
              <span className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                AI is typing
              </span>
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
              </span>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}