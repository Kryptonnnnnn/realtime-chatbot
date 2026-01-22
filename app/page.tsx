"use client";

import Chat from "@/components/chat";

export default function Page() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-4xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                Real-Time Groq Chatbot
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Streaming AI responses over WebSockets, built for live-coding
              interviews and real-time experimentation.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-sky-500/30 bg-slate-900/40 px-3 py-1 text-xs text-sky-200 shadow-[0_0_30px_rgba(56,189,248,0.35)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="uppercase tracking-[0.16em] text-[10px] text-slate-200">
              Live · Streaming
            </span>
          </div>
        </div>

        <Chat />
      </div>
    </main>
  );
}