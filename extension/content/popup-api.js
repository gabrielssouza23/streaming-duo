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