import { HOLD_TIMEOUT, BUFFERING_COOLDOWN } from "./config.js";
import { broadcast } from "./protocol.js";
import { estimateState } from "./rooms.js";

export function holdRoom(room) {
  if (room.lastState) {
    const estimated = estimateState(room);
    room.lastState = { ...estimated, updatedAt: Date.now() };
  }
  room.held = true;
  broadcast(room, { type: "hold" });

  room.holdTimer = setTimeout(() => {
    // esperou demais: quem ainda está carregando fica de castigo por um tempo
    const until = Date.now() + BUFFERING_COOLDOWN;
    for (const ws of room.buffering) room.bufferingCooldown.set(ws, until);

    room.buffering.clear();
    releaseRoom(room);
  }, HOLD_TIMEOUT);
}

export function releaseRoom(room) {
  clearTimeout(room.holdTimer); // primeira coisa, antes de qualquer return
  room.holdTimer = null;
  room.held = false;
  if (!room.lastState) return;
  room.lastState.updatedAt = Date.now();
  const { playing, time } = room.lastState;
  broadcast(room, { type: "state", playing, time, from: "sync" });
}
