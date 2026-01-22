"use client";

interface Props {
  status: "connecting" | "open" | "closed" | "error";
}

export default function ConnectionStatus({ status }: Props) {
  const label =
    status === "open"
      ? "Connected"
      : status === "connecting"
      ? "Connecting..."
      : status === "closed"
      ? "Disconnected"
      : "Error";

  const colorClass =
    status === "open"
      ? "bg-emerald-400"
      : status === "connecting"
      ? "bg-amber-400"
      : status === "closed"
      ? "bg-slate-500"
      : "bg-red-500";

  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-200">
      <span
        className={`inline-block h-1.5 w-1.5 rounded-full ${colorClass} ${
          status === "open" ? "animate-pulse" : ""
        }`}
      />
      <span className="uppercase tracking-[0.16em]">
        {label}
      </span>
    </div>
  );
}