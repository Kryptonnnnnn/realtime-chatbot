# Real-Time Groq Chatbot with Streaming

A simple real-time AI chat application with streaming responses over WebSockets, built with Next.js, React, TypeScript, Tailwind CSS, and Groq.

## Tech Stack

- **Framework**: Next.js 14 (App Router), React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Real-Time**: WebSocket (`ws`), standalone Node server (`server.ts`)
- **GenAI**: Groq Chat Completions API (streaming)

## Features

- [x] Chat message list with user and AI messages
- [x] Auto-scroll to latest message
- [x] Visual distinction between user and AI messages
- [x] Timestamps per message
- [x] Text input with send button
- [x] Enter key to send, Shift+Enter for newline
- [x] Input disabled while AI is responding
- [x] Character limit indicator
- [x] Connection status indicator
- [x] Basic reconnection logic
- [x] Streaming AI responses (token-by-token from Groq)
- [x] Typing indicator animation
- [x] Error handling (WS + LLM)

### Bonus Features

- [ ] Message persistence (localStorage)
- [ ] Clear chat functionality
- [ ] Copy message to clipboard
- [ ] Markdown rendering in AI responses
- [ ] Dark/light theme toggle

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/kryptonnnnnn/realtime-chatbot.git
cd realtime chatbot
```

### 2. Install dependencies

```bash
npm install
# or
yarn
# or
pnpm install
```

### 3. Environment variables

Create `.env.local`:

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_WS_URL=ws://localhost:3001
GROQ_API_KEY=your_groq_api_key_here
```

> Make sure **not** to commit real keys.

### 4. Run the Groq WebSocket server

This starts `server.ts` on `ws://localhost:3001`:

```bash
npm run dev:ws
```

### 5. Run the Next.js app

In a second terminal:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Commands

```json
{
  "dev": "next dev",
  "dev:ws": "ts-node server.ts",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

---

## Architecture Overview

- **Frontend (Next.js)**  
  - React chat UI connects to `NEXT_PUBLIC_WS_URL` via WebSocket.
  - Sends user messages as JSON: `{ type: "user_message", content: "..." }`.
  - Receives streamed chunks as `{ type: "ai_token", content: "..." }` and concatenates them.
  - Shows connection status, disables input while waiting, auto-scrolls to bottom.

- **Backend (server.ts)**  
  - Standalone Node WebSocket server using `ws`.
  - On `user_message`, invokes Groq Chat Completions with `stream: true`.
  - Forwards each token to the client as `ai_token`.
  - Sends `ai_message_complete` when streaming is done.
  - Handles and reports errors.

---

## Time Spent

- Planning and setup: ~X hours
- Implementing WebSocket + Groq integration: ~Y hours
- Frontend chat UI and state management: ~Z hours
- Testing, polishing, and recording video: ~W hours

---

## Demo Video

- [Demo video link](https://...)
