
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
  clearTimeout(reconnectTimer);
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