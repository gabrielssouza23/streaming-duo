import { send, broadcast } from "../protocol.js";
import { rooms, clients } from "../rooms.js";
import { holdRoom, releaseRoom } from "../barrier.js";

export function handleState(ws, msg) {
  const client = clients.get(ws);
  if (!client) {
    return send(ws, { type: "error", reason: "você não está em uma sala" });
  }

  const { playing, time } = msg;
  if (typeof playing !== "boolean" || typeof time !== "number" || time < 0) {
    return send(ws, { type: "error", reason: "state inválido" });
  }

  const room = rooms.get(client.roomId);
  if (!room) return;

  room.lastState = { playing, time, updatedAt: Date.now() };

  if (room.held) {
    send(ws, { type: "hold" }); // sala segurada: guarda a intenção, mas ninguém anda ainda
    return;
  }

  broadcast(room, { type: "state", playing, time, from: client.name }, { author: ws });
}


export function handleBuffering(ws, msg) {
  const client = clients.get(ws);
  if (!client) return;
  const room = rooms.get(client.roomId);
  if (!room) return;
  
  const cooldownUntil = room.bufferingCooldown.get(ws) ?? 0;
  if (msg.value && Date.now() < cooldownUntil) return; // ainda de castigo: não segura a sala

  if (msg.value) room.buffering.add(ws);
  else room.buffering.delete(ws);

  // transição: ninguém carregava → alguém começou
  if (!room.held && room.buffering.size > 0) holdRoom(room);

  // transição: alguém carregava → ninguém mais
  if (room.held && room.buffering.size === 0) releaseRoom(room);
}