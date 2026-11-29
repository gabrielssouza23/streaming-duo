chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if(!msg.type) return

  switch(msg.type){
    case "get=status":
      sendResponse(getStatus());
      break;
    case "leave-room":
      leaveRoom();
      sendResponse(getStatus());
      break;
    case "create-room":
      createRoom(msg, sendResponse)
  }
})



function createRoom(msg, sendResponse) {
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
};