import { WebSocket } from "ws";

export function connectClient(port) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://localhost:${port}`);
    const inbox = [];
    const waiters = [];

    ws.on("message", (data) => {
      const msg = JSON.parse(data.toString());
      const i = waiters.findIndex((w) => w.type === msg.type);
      if (i !== -1) waiters.splice(i, 1)[0].resolve(msg);
      else inbox.push(msg);
    });

    const client = {
      send: (msg) => ws.send(JSON.stringify(msg)),
      close: () => ws.close(),
      terminate: () => ws.terminate(),
      next(type, timeout = 1000) {
        const i = inbox.findIndex((m) => m.type === type);
        if (i !== -1) return Promise.resolve(inbox.splice(i, 1)[0]);
        return new Promise((res, rej) => {
          const timer = setTimeout(() => rej(new Error(`não chegou "${type}" em ${timeout}ms`)), timeout);
          waiters.push({ type, resolve: (m) => { clearTimeout(timer); res(m); } });
        });
      },
    };

    ws.on("open", () => resolve(client));
    ws.on("error", reject);
  });
}