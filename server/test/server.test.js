import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createApp } from "../src/app.js";
import { connectClient } from "./helpers.js";

let app, port;

before(async () => {
  app = createApp();
  await new Promise((r) => app.server.listen(0, r)); // porta 0 = o sistema escolhe uma livre
  port = app.server.address().port;
});

after(() => {
  app.wss.close();   // dispara o clearInterval do heartbeat
  app.server.close();
});

test("criar e entrar numa sala", async () => {
  const roomId = randomUUID();
  const a = await connectClient(port);
  const b = await connectClient(port);

  a.send({ type: "create", roomId, name: "A", clientId: "a" });
  const joinedA = await a.next("joined");
  assert.equal(joinedA.isHost, true);

  b.send({ type: "join", roomId, name: "B", clientId: "b" });
  const joinedB = await b.next("joined");
  assert.equal(joinedB.isHost, false);
  assert.deepEqual(joinedB.members, ["A", "B"]);

  const member = await a.next("member");
  assert.equal(member.name, "B");

  a.close();
  b.close();
});