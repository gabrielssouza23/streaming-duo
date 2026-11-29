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