console.log("[watch-party] content carregado");

const SERVER_URL = "wss://streaming-duo.onrender.com/";
const clientId = crypto.randomUUID(); // um por aba, sobrevive às reconexões

let ws = null;
let roomId = null;
let myName = null;
let isHost = false;
let ignoreReportsUntil = 0
// estado da sala só para exibir no popup e no chat (não participa da sincronização)
let members = [];         // nomes na ordem do servidor; o primeiro é o host
let hostName = null;
let held = false;         // sala segurada esperando alguém carregar
let joinedSocket = null;  // conexão que recebeu o "joined"
let localPlayback = null; // { playing, time, at }: último estado do player desta aba
let roomPlayback = null;  // { playing, time, at }: último estado combinado da sala

// ---------- comunicação com o page.js ----------

function toPage(action, data = {}) {
  window.postMessage({ source: "watch-party-content", action, ...data }, location.origin);
}

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const msg = event.data;
  if (msg?.source !== "watch-party-page") return;

  trackLocal(msg);

  if (msg.action === "state") {
    if (Date.now() < ignoreReportsUntil) return; // ainda na janela de entrada
    toServer({ type: "state", playing: msg.playing, time: msg.time });
    noteLocalSent(msg);
  }

  if (msg.action === "heartbeat" && isHost && !held) {
    toServer({ type: "state", playing: msg.playing, time: msg.time });
  }
  
  if (msg.action === "buffering") {
    toServer({ type: "buffering", value: msg.value });
  }
});

// ---------- comunicação com o servidor ----------

function toServer(msg) {
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  } else {
    console.warn("[watch-party] não enviado, ws:", ws?.readyState, msg.type);
  }
}

function handleServerMessage(event) {
  const msg = JSON.parse(event.data);
  console.log("[watch-party] servidor:", msg);
  trackRoom(msg, event.target);

  if (msg.type === "joined") {
    isHost = msg.isHost;
    if (!isHost) {
      ignoreReportsUntil = Date.now() + 5000; // ignora o autoplay de quem acabou de entrar
      if (msg.state) {
        toPage("apply", { playing: msg.state.playing, time: msg.state.time });
      }
    }
  }

  if (msg.type === "promoted") {
    isHost = true;
  }

  if (msg.type === "hold") {
    toPage("hold");
  }

  if (msg.type === "state") {
    toPage("apply", { playing: msg.playing, time: msg.time });
  }

  if (msg.type === "error" && roomId) {
    if (msg.code === "ROOM_NOT_FOUND") {
      toServer({ type: "create", roomId, name: myName, clientId }); // servidor reiniciou: recria com o mesmo ID
    }
    if (msg.code === "ROOM_EXISTS") {
      toServer({ type: "join", roomId, name: myName, clientId });   // alguém recriou primeiro: entra
    }
  }

  emit("server", msg); // avisa o chat depois que o estado já foi atualizado
}

let reconnectDelay = 1000;

function connect(onOpen) {
  ws = new WebSocket(SERVER_URL);
  ws.addEventListener("open", () => {
    console.log("[watch-party] conectado ao servidor");
    reconnectDelay = 1000;
    onOpen();
  });
  ws.addEventListener("message", handleServerMessage);
  ws.addEventListener("close", () => {
    console.log("[watch-party] desconectado");
    ws = null;
    isHost = false;
    if (roomId) scheduleReconnect(); // estava numa sala: tenta voltar
  });
}

function scheduleReconnect() {
  setTimeout(() => {
    connect(() => toServer({ type: "join", roomId, name: myName, clientId }));
    if (reconnectDelay < 10000) reconnectDelay = Math.min(reconnectDelay * 2, 10000);
  }, reconnectDelay)
}

// ---------- estado para o popup e o chat (só leitura; não afeta a sincronização) ----------

function trackLocal(msg) {
  if (msg.action === "state" || msg.action === "heartbeat") {
    localPlayback = { playing: msg.playing, time: msg.time, at: Date.now() };
  }
}

// uma ação minha que foi para a sala vira a nova referência da sala
function noteLocalSent(msg) {
  roomPlayback = { playing: msg.playing, time: msg.time, at: Date.now() };
  emit("local", { playing: msg.playing, time: msg.time });
}

function trackRoom(msg, socket) {
  switch (msg.type) {
    case "joined":
      joinedSocket = socket;
      members = [...msg.members];
      hostName = msg.host ?? msg.members[0] ?? null;
      held = false;
      if (msg.state) roomPlayback = { playing: msg.state.playing, time: msg.state.time, at: Date.now() };
      break;
    case "member":
      if (msg.action === "joined") members.push(msg.name);
      if (msg.action === "left") {
        const i = members.lastIndexOf(msg.name);
        if (i !== -1) members.splice(i, 1);
      }
      break;
    case "host":
      hostName = msg.name;
      break;
    case "promoted":
      hostName = myName;
      break;
    case "hold":
      held = true;
      break;
    case "state":
      held = false;
      roomPlayback = { playing: msg.playing, time: msg.time, at: Date.now() };
      break;
  }
}

function inviteLink() {
  return `${location.origin}${location.pathname}?wp=${roomId}`;
}

function memberList() {
  let hostMarked = false;
  let meMarked = false;
  return members.map((name) => {
    const host = !hostMarked && name === hostName;
    if (host) hostMarked = true;
    const me = !meMarked && name === myName && host === isHost; // nomes repetidos: o host é quem tem a flag
    if (me) meMarked = true;
    return { name, isHost: host, isMe: me };
  });
}

function playbackAt(p, now) {
  return p.playing ? p.time + (now - p.at) : p.time;
}

function getStatus() {
  const now = Date.now();
  const local = localPlayback ? playbackAt(localPlayback, now) : null;
  const room = roomPlayback ? playbackAt(roomPlayback, now) : null;
  return {
    connected: ws !== null && ws === joinedSocket && ws.readyState === WebSocket.OPEN,
    roomId,
    link: roomId ? inviteLink() : null,
    isHost,
    members: roomId ? memberList() : [],
    held,
    name: myName,
    onWatch: location.pathname.startsWith("/watch"),
    playback: {
      time: local,                                   // ms, onde o meu player está agora
      playing: localPlayback?.playing ?? null,
      drift: local !== null && room !== null ? local - room : null, // ms; positivo = à frente
    },
  };
}

function leaveRoom() {
  roomId = null; // sem sala: o close não agenda reconexão
  members = [];
  hostName = null;
  held = false;
  joinedSocket = null;
  roomPlayback = null;
  ws?.close();

  // quem entrou pelo convite não volta para a sala ao recarregar
  const url = new URL(location.href);
  if (url.searchParams.has("wp")) {
    url.searchParams.delete("wp");
    history.replaceState(history.state, "", url);
  }

  emit("left");
}

// ---------- ponte para o chat (chat.js roda neste mesmo mundo isolado) ----------

const duoEvents = new EventTarget();

function emit(type, detail) {
  duoEvents.dispatchEvent(new CustomEvent(type, { detail }));
}

const duoBridge = {
  on(type, fn) {
    duoEvents.addEventListener(type, (event) => fn(event.detail));
  },
  status: getStatus,
  sendChat(text) {
    toServer({ type: "chat", text });
  },
};

// ---------- pedidos do popup ----------

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "get-status") {
    sendResponse(getStatus());
  }
  if (msg.type === "leave-room") {
    leaveRoom();
    sendResponse(getStatus());
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== "create-room") return;

  if (!location.pathname.startsWith("/watch")) {
    sendResponse({ error: "Abra um episódio primeiro." });
    return;
  }

  if (!roomId) {
    roomId = crypto.randomUUID().slice(0, 8);
    myName = msg.name;
    connect(() => toServer({ type: "create", roomId, name: myName, clientId }));
  }

  const link = `${location.origin}${location.pathname}?wp=${roomId}`;
  sendResponse({ link });
});

// ---------- entrar pelo link de convite ----------

const inviteRoom = new URLSearchParams(location.search).get("wp");

if (inviteRoom) {
  chrome.storage.local.get("name").then(({ name }) => {
    roomId = inviteRoom;
    myName = name || "Convidado";
    connect(() => toServer({ type: "join", roomId, name: myName, clientId }));
  });
}