"use client";

import {
  FormEvent,
  KeyboardEvent,
  useState
} from "react";

interface Props {
  onSend: (content: string) => void;
  disabled?: boolean;
  isSending?: boolean;
  maxLength?: number;
}

export default function ChatInput({
  onSend,
  disabled = false,
  isSending = false,
  maxLength = 500
}: Props) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim() || disabled) return;
    onSend(value.trim());
    setValue("");
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!value.trim() || disabled) return;
      onSend(value.trim());
      setValue("");
    }
  };

  const remaining = maxLength - value.length;

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-slate-800/80 bg-slate-950/80 px-3 py-2"
    >
      <div className="flex items-end gap-2">
        <div className="flex-1 rounded-2xl border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 shadow-[0_0_20px_rgba(15,23,42,0.8)] focus-within:border-sky-400/80 focus-within:ring-1 focus-within:ring-sky-500/60 transition-all duration-150">
          <textarea
            rows={1}
            className="w-full max-h-32 resize-none bg-transparent text-sm text-slate-50 placeholder:text-slate-500 outline-none"
            placeholder={
              disabled
                ? "Waiting for response..."
                : "Ask a question about React, TypeScript, or WebSockets..."
            }
            value={value}
            onChange={(e) =>
              setValue(e.target.value.slice(0, maxLength))
            }
            onKeyDown={handleKeyDown}
            disabled={disabled}
          />
        </div>

        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.7)] transition-all duration-150 hover:shadow-[0_0_26px_rgba(56,189,248,0.9)] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
        >
          {isSending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
          ) : (
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M5 12L4.10642 4.95862C4.03472 4.38393 4.58508 3.94041 5.13247 4.11915L20 9L5.13247 13.8809C4.58508 14.0596 4.03472 13.6161 4.10642 13.0414L5 12ZM5 12H12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>

      <div className="mt-1 flex justify-between text-[10px] text-slate-500">
        <span>Enter = send • Shift+Enter = newline</span>
        <span
          className={
            remaining < 0
              ? "text-red-400"
              : remaining < 50
              ? "text-amber-300"
              : "text-slate-500"
          }
        >
          {remaining} chars left
        </span>
      </div>
    </form>
  );
}