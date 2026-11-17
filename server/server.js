import { WebSocketServer, WebSocket } from "ws";

const PORT = process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });

wss.on("listening", () => console.log("rodando"))

wss.on("error", (err) => console.error("erro no servidor:", err.message));

// roomId -> { members: Set<ws>, host: ws, lastState: { playing, time, updatedAt } }
const rooms = new Map();

// ws -> { roomId, name }
const clients = new Map();

const HOLD_TIMEOUT = 10000; // máximo que a sala espera alguém carregar
const BUFFERING_COOLDOWN = 30000; // depois de um timeout, ignora quem travou por 30s

function formatMsg(msg) {
  return JSON.stringify(msg)
}

function createRoom(roomId, hostWs) {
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

function registerClient(ws, roomId, name, clientId) {
  clients.set(ws, { roomId, name, clientId })
}

function findByClientId(room, clientId) {
  if (!clientId) return null;
  for (const member of room.members) {
    if (clients.get(member)?.clientId === clientId) return member;
  }
  return null;
}

function disconnectClient(ws) {
  clients.delete(ws);
}

function send(ws, msg) {
  if (ws.readyState !== WebSocket.OPEN) return

  ws.send(formatMsg(msg))
}

function broadcast(room, msg, exceptWs) {
  for (const member of room.members) {
    if (member === exceptWs) continue

    send(member, msg)
  }
}

const handlers = {
  create: handleCreate,
  join: handleJoin,
  chat: handleChat,
  state: handleState,
  buffering: handleBuffering,
};

function estimateState(room) {
  const s = room.lastState;
  if (!s) return null;
  if (room.held) return { playing: false, time: s.time }
  if (!s.playing) return s;

  const elapsed = Date.now() - s.updatedAt;
  return { playing: true, time: s.time + elapsed };
}

function handleCreate(ws, msg) {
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

function handleJoin(ws, msg) {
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
    broadcast(room, { type: "member", name, action: "joined" }, ws); // reconexão não é "entrou"
  }
}

function handleChat(ws, msg) {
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

  broadcast(room, { type: "chat", text, from: client.name, at: Date.now() }, ws);
}

function handleState(ws, msg) {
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

  broadcast(room, { type: "state", playing, time, from: client.name }, ws);
}

function holdRoom(room) {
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

function releaseRoom(room) {
  clearTimeout(room.holdTimer); // primeira coisa, antes de qualquer return
  room.holdTimer = null;
  room.held = false;
  if (!room.lastState) return;
  room.lastState.updatedAt = Date.now();
  const { playing, time } = room.lastState;
  broadcast(room, { type: "state", playing, time, from: "sync" });
}

function handleBuffering(ws, msg) {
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

function handleLeave(ws) {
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

wss.on('connection', (ws) => {
  console.log("connected");
  ws.on('error', console.error);
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });

  ws.on("message", (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return send(ws, { type: "error", reason: "JSON inválido" });
    }

    const handler = handlers[msg.type];
    if (!handler) {
      return send(ws, { type: "error", reason: `tipo desconhecido: ${msg.type}` });
    }

    try {
      console.log("msg:", msg.type, "de", clients.get(ws)?.name);
      handler(ws, msg);
    } catch (err) {
      console.error(`erro no handler "${msg.type}":`, err);
      send(ws, { type: "error", reason: "erro interno" });
    }
  });


  ws.on("close", () => handleLeave(ws));
});

const pingInterval = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) {
      ws.terminate(); // não respondeu ao último ping: dispara o close → handleLeave
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);

wss.on("close", () => clearInterval(pingInterval));