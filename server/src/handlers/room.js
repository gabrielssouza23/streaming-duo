import { send, broadcast } from "../protocol.js";
import { rooms, clients, createRoom, registerClient, disconnectClient, findByClientId, estimateState } from "../rooms.js";
import { releaseRoom } from "../barrier.js";

export function handleCreate(ws, msg) {
  const { roomId, name, clientId } = msg;

  if (!roomId || !name) {
    return send(ws, { type: "error", reason: "roomId e name são obrigatórios" });
  }

  if (rooms.has(roomId)) {
    return send(ws, { type: "error", code: "ROOM_EXISTS", reason: "sala já existe" });
  }

  const room = createRoom(roomId, ws)
  rooms.set(roomId, room)

  registerClient(ws, roomId, name, clientId)

  send(ws, {
    type: "joined",
    roomId,
    members: [name],
    state: room.lastState,
    isHost: true,
    host: clients.get(room.host)?.name
  })

  console.log("salas:", rooms.size);
}

export function handleJoin(ws, msg) {
  const { roomId, name, clientId } = msg;

  if (!roomId || !name) {
    return send(ws, { type: "error", reason: "roomId e name são obrigatórios" });
  }

  const room = rooms.get(roomId);
  if (!room) {
    return send(ws, { type: "error", code: "ROOM_NOT_FOUND", reason: "Sala não existe" });
  }

  // é a mesma aba voltando? troca a conexão fantasma pela nova
  const ghost = findByClientId(room, clientId);
  if (ghost) {
    room.members.delete(ghost);
    room.buffering.delete(ghost);
    room.bufferingCooldown.delete(ghost);
    if (room.host === ghost) room.host = ws; // herda o posto de host
    disconnectClient(ghost);                 // ANTES do terminate (explico abaixo)
    ghost.terminate();
    if (room.held && room.buffering.size === 0) releaseRoom(room);
  }

  room.members.add(ws);
  registerClient(ws, roomId, name, clientId);

  const names = [...room.members].map((member) => clients.get(member).name);

  send(ws, {
    type: "joined",
    roomId,
    members: names,
    state: estimateState(room),
    isHost: room.host === ws, // não é mais false fixo
    host: clients.get(room.host)?.name,
  });

  if (!ghost) {
    broadcast(room, { type: "member", name, action: "joined" }, { except: ws }); // reconexão não é "entrou"
  }
}

export function handleLeave(ws) {
  const client = clients.get(ws);
  if (!client) return; // conectou mas nunca entrou numa sala, nada a limpar

  disconnectClient(ws);

  const room = rooms.get(client.roomId);
  if (!room) return;

  room.members.delete(ws);
  room.buffering.delete(ws);
  room.bufferingCooldown.delete(ws); // junto com o room.buffering.delete(ws)
  if (room.held && room.buffering.size === 0) releaseRoom(room);

  // sala vazia -> apaga e acabou
  if (room.members.size === 0) {
    rooms.delete(client.roomId);
    console.log("sala apagada:", client.roomId, "| salas:", rooms.size);
    clearTimeout(room.holdTimer);
    return;
  }

  broadcast(room, { type: "member", name: client.name, action: "left" });

  // se quem saiu era o host, passa o bastão
  if (room.host === ws) {
    const [newHost] = room.members;
    room.host = newHost;
    broadcast(room, { type: "host", name: clients.get(newHost).name });
    send(newHost, { type: "promoted" });
  }
}