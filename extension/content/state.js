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

let reconnectDelay = 1000;
let reconnectTimer = null;
