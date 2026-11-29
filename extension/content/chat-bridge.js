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