function toPage(action, data = {}) {
  window.postMessage({ source: "watch-party-content", action, ...data }, location.origin);
}

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const msg = event.data;
  if (msg?.source !== "watch-party-page") return;

  trackLocal(msg);
  if (!roomId) return; // fora de uma sala: nada vai para o servidor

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