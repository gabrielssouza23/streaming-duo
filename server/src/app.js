import http from "node:http";
import { WebSocketServer } from "ws";
import { handlers } from "./handlers/index.js";
import { send } from "./protocol.js";
import { handleLeave } from "./handlers/room.js";
import { clients } from "./rooms.js";
import { startHeartbeat } from "./heartbeat.js";

function handleHttp(req, res) {
  const url = new URL(req.url, "http://localhost");

  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok" }));
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "rota não encontrada" }));
}

export function createApp() {
  const server = http.createServer(handleHttp);
  const wss = new WebSocketServer({ server });
  wss.on("connection", (ws) => {
    ws.on('error', console.error)
    ws.isAlive = true;
    ws.on("pong", () => { ws.isAlive = true; })

    ws.on("message", (data) => {
      let msg;

      try {
        msg = JSON.parse(data.toString())
      } catch {
        return send(ws, { type: "error", reason: "JSON inválido" })
      }

      const handler = handlers[msg.type]
      if (!handler) {
        return send(ws, { type: "error", reason: `tipo desconhecido: ${msg.type}` });
      }


      try {
        console.log("msg:", msg.type, "de", clients.get(ws)?.name);
        handler(ws, msg);
      } catch (err) {
        console.error(`erro no handler "${msg.type}":`, err);
        send(ws, { type: "error", reason: "erro interno" });
      }
    })

    ws.on("close", () => handleLeave(ws))

  });
  startHeartbeat(wss);
  return { server, wss };
}