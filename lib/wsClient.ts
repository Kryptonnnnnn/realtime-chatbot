let socket: WebSocket | null = null;

export function getWebSocket(url: string): WebSocket {
  // Reuse existing open socket
  if (socket && socket.readyState === WebSocket.OPEN) {
    return socket;
  }

  socket = new WebSocket(url);
  return socket;
}
