// roomId -> { members: Set<ws>, host: ws, lastState: { playing, time, updatedAt } }
export const rooms = new Map();

// ws -> { roomId, name }
export const clients = new Map();

export function createRoom(roomId, hostWs) {
  return {
    members: new Set([hostWs]),
    host: hostWs,
    lastState: null,
    buffering: new Set(), // quem está carregando agora
    held: false,
    holdTimer: null,
    bufferingCooldown: new Map(), // ws -> até quando ignorar os buffering dele          // a sala está segurada esperando alguém?
  }
}

export function registerClient(ws, roomId, name, clientId) {
  clients.set(ws, { roomId, name, clientId })
}

export function findByClientId(room, clientId) {
  if (!clientId) return null;
  for (const member of room.members) {
    if (clients.get(member)?.clientId === clientId) return member;
  }
  return null;
}

export function disconnectClient(ws) {
  clients.delete(ws);
}

export function estimateState(room) {
  const s = room.lastState;
  if (!s) return null;
  if (room.held) return { playing: false, time: s.time }
  if (!s.playing) return s;

  const elapsed = Date.now() - s.updatedAt;
  return { playing: true, time: s.time + elapsed };
}