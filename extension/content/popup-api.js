chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg.type) return

  switch (msg.type) {
    case "get-status":
      sendResponse(getStatus());
      break;
    case "leave-room":
      leaveRoom();
      sendResponse(getStatus());
      break;
    case "create-room":
      handleCreateRoom(msg, sendResponse);
      break;
  }
})



function handleCreateRoom(msg, sendResponse) {
  if (!location.pathname.startsWith("/watch")) {
    sendResponse({ error: "Abra um episódio primeiro." });
    return;
  }

  if (!roomId) {
    roomId = crypto.randomUUID().slice(0, 8);
    myName = msg.name;
    connect(() => toServer({ type: "create", roomId, name: myName, clientId }));
  }

  sendResponse({ link: inviteLink() });
}