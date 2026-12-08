import { WebSocket } from "ws";

export function send(ws, msg) {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(msg));
}

export function broadcast(room, msg, { except = null, author = null} = {}) {
  for (const member of room.members) {
    if (member === except) continue;
    send(member, author ? {...msg, self: member === author }: msg);
  }
}