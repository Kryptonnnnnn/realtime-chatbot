import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Real-Time Groq Chatbot",
  description: "Streaming AI chatbot using WebSockets and Groq"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-50 antialiased">
        {/* Futuristic radial gradient background */}
        <div className="fixed inset-0 -z-10 bg-slate-950">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_#38bdf833,_transparent_55%),radial-gradient(circle_at_bottom,_#6366f133,_transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#0f172a_0,_#020617_55%)] mix-blend-multiply" />
        </div>

        {children}
      </body>
    </html>
  );
}