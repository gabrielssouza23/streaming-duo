import { WebSocket } from "ws";

export function send(ws, msg) {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(msg));
}

export function broadcast(room, msg, exceptWs) {
  for (const member of room.members) {
    if (member === exceptWs) continue;
    send(member, msg);
  }
}