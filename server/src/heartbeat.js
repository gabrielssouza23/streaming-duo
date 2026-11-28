import { PING_INTERVAL } from "./config.js";

export function startHeartbeat(wss) {
  const interval = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive) {
        ws.terminate(); // não respondeu ao último ping: dispara o close → handleLeave
        continue;
      }
      ws.isAlive = false;
      ws.ping();
    }
  }, PING_INTERVAL);

  wss.on("close", () => clearInterval(interval));
}