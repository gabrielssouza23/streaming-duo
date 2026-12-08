import { send, broadcast } from "../protocol.js";
import { rooms, clients } from "../rooms.js";

export function handleChat(ws, msg) {
  const client = clients.get(ws);
  if (!client) {
    return send(ws, { type: "error", reason: "você não está em uma sala" });
  }

  const text = msg.text?.trim();
  if (!text || text.length > 500) {
    return send(ws, { type: "error", reason: "mensagem vazia ou longa demais" });
  }

  const room = rooms.get(client.roomId);
  if (!room) return;

  broadcast(room, { type: "chat", text, from: client.name, at: Date.now() }, { excepct: ws });
}
