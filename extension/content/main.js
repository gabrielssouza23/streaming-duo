console.log("[streaming-duo] content carregado");

const inviteRoom = new URLSearchParams(location.search).get("wp");

if (inviteRoom) {
  chrome.storage.local.get("name").then(({ name }) => {
    roomId = inviteRoom;
    myName = name || "Convidado";
    connect(() => toServer({ type: "join", roomId, name: myName, clientId }));
  });
}