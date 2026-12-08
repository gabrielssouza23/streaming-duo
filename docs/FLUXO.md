# Mapa do fluxo — Streaming Duo

Guia de estudo: quem fala com quem, por qual canal, e o caminho de cada ação.
Os diagramas são Mermaid (o VS Code mostra com a extensão "Markdown Preview Mermaid Support").

---

## 1. As peças

São **5 lugares** onde o código roda. Cada um é isolado e só conversa com os vizinhos por um canal específico.

```mermaid
flowchart LR
  subgraph Navegador
    POP["POPUP<br/>popup/popup.js"]
    subgraph Aba da Netflix
      PAGE["PAGE (mundo MAIN)<br/>content/page.js<br/>mexe no player"]
      CS["CONTENT SCRIPT (mundo isolado)<br/>state · connection · page-bridge<br/>room-tracking · chat-bridge<br/>popup-api · main"]
      CHAT["CHAT (mesmo mundo do content)<br/>content/chat/chat.js"]
    end
  end
  SRV["SERVIDOR<br/>server/src (Node + ws)"]

  POP <-- "chrome.tabs.sendMessage<br/>get-status / create-room / leave-room" --> CS
  PAGE <-- "window.postMessage<br/>watch-party-page / watch-party-content" --> CS
  CS <-- "duoBridge (EventTarget)<br/>server / local / left" --> CHAT
  CS <-- "WebSocket (JSON)" --> SRV
```

| Canal | De → Para | Função de envio | Quem escuta |
|---|---|---|---|
| `chrome.tabs.sendMessage` | popup → content | `chrome.tabs.sendMessage(tab.id, {type})` | [popup-api.js](../extension/content/popup-api.js) |
| `window.postMessage` | content → page | `toPage(action)` em [page-bridge.js](../extension/content/page-bridge.js) | listener em [page.js](../extension/content/page.js) |
| `window.postMessage` | page → content | `toContent(action)` em [page.js](../extension/content/page.js) | listener em [page-bridge.js](../extension/content/page-bridge.js) |
| WebSocket | content → servidor | `toServer(msg)` em [connection.js](../extension/content/connection.js) | `ws.on("message")` em [app.js](../server/src/app.js) → `handlers[msg.type]` |
| WebSocket | servidor → content | `send` / `broadcast` em [protocol.js](../server/src/protocol.js) | `handleServerMessage` em [connection.js](../extension/content/connection.js) |
| `duoBridge` | content → chat | `emit(type, detail)` em [chat-bridge.js](../extension/content/chat-bridge.js) | `duoBridge.on(...)` no fim de [chat.js](../extension/content/chat/chat.js) |
| `duoBridge` | chat → content | `duoBridge.sendChat` / `duoBridge.status()` | — (chamada direta de função) |

**Por que existem dois mundos na aba?**
- `page.js` roda no mundo **MAIN** (o mesmo JS da Netflix), porque só lá existe `window.netflix...videoPlayer`. Mas lá não tem `chrome.*`.
- O content script roda no mundo **isolado**: tem `chrome.*` e WebSocket, mas não enxerga o player.
- Por isso eles conversam por `postMessage`, marcando `source` para se reconhecerem.

---

## 2. Content script por dentro

Os arquivos são carregados **nesta ordem** (manifest) e compartilham variáveis globais. A ordem importa: quem é carregado depois pode usar o que veio antes.

```mermaid
flowchart TB
  S["state.js<br/>variáveis globais:<br/>ws, roomId, myName, isHost,<br/>members, held, localPlayback, roomPlayback…"]
  C["connection.js<br/>connect · toServer<br/>handleServerMessage · scheduleReconnect"]
  PB["page-bridge.js<br/>toPage · ouve a page"]
  RT["room-tracking.js<br/>trackRoom · trackLocal · noteLocalSent<br/>getStatus · leaveRoom · inviteLink"]
  CB["chat-bridge.js<br/>emit · duoBridge"]
  PA["popup-api.js<br/>ouve o popup"]
  CH["chat/chat.js<br/>UI do chat (Shadow DOM)"]
  M["main.js<br/>se a URL tem ?wp= entra na sala"]
  S --> C --> PB --> RT --> CB --> PA --> CH --> M
```

Divisão de responsabilidades:
- **Sincronização** (o que faz o vídeo andar junto): `connection.js` + `page-bridge.js` + `page.js`.
- **Exibição** (só para mostrar no popup e no chat): `room-tracking.js` guarda `members`, `hostName`, `held`, `localPlayback`, `roomPlayback`. Nada disso decide o player.

---

## 3. Servidor por dentro

```mermaid
flowchart TB
  IDX["index.js<br/>server.listen(PORT)"] --> APP["app.js<br/>HTTP /health + WebSocketServer"]
  APP -- "message" --> H["handlers/index.js<br/>tabela type → função"]
  APP -- "close" --> L["handleLeave"]
  APP --> HB["heartbeat.js<br/>ping a cada 30s, mata quem não responde"]
  H --> R["handlers/room.js<br/>create · join · leave"]
  H --> P["handlers/playback.js<br/>state · buffering"]
  H --> CT["handlers/chat.js<br/>chat"]
  R & P & CT --> RM["rooms.js<br/>rooms: Map roomId→sala<br/>clients: Map ws→{roomId,name,clientId}"]
  P --> B["barrier.js<br/>holdRoom · releaseRoom"]
  R & P & CT & B --> PR["protocol.js<br/>send · broadcast"]
```

Uma sala na memória do servidor:

```js
{
  members: Set<ws>,          // conexões na sala
  host: ws,                  // quem manda (heartbeat dele mantém todos alinhados)
  lastState: { playing, time, updatedAt },
  buffering: Set<ws>,        // quem está carregando agora
  held: false,               // sala pausada esperando alguém carregar?
  holdTimer,                 // limite de 10s para o hold
  bufferingCooldown: Map<ws, até quando>  // quem travou demais fica ignorado por 30s
}
```

---

## 4. Mensagens (o "protocolo")

### page ↔ content (`postMessage`)
| Direção | `action` | Dados | Quando |
|---|---|---|---|
| page → content | `state` | `playing, time` | evento `play` / `pause` / `seeked` que **não** é eco |
| page → content | `heartbeat` | `playing, time` | a cada 5s |
| page → content | `buffering` | `value` | `waiting` (true) / `canplay`,`playing` (false), só quando muda |
| content → page | `apply` | `playing, time` | chegou um estado da sala |
| content → page | `hold` | — | sala segurada: pausa |

### content ↔ servidor (WebSocket)
| Direção | `type` | Dados |
|---|---|---|
| → servidor | `create` | `roomId, name, clientId` |
| → servidor | `join` | `roomId, name, clientId` |
| → servidor | `state` | `playing, time` |
| → servidor | `buffering` | `value` |
| → servidor | `chat` | `text` |
| ← servidor | `joined` | `roomId, members, state, isHost, host` |
| ← servidor | `member` | `name, action: "joined" \| "left"` |
| ← servidor | `host` | `name` (novo host, para todos) |
| ← servidor | `promoted` | — (só para o novo host) |
| ← servidor | `state` | `playing, time, from` (`from: "sync"` = veio do release) |
| ← servidor | `hold` | — |
| ← servidor | `chat` | `text, from, at` |
| ← servidor | `error` | `reason`, às vezes `code: ROOM_EXISTS \| ROOM_NOT_FOUND` |

### content → chat (`duoBridge`)
| Evento | Quando |
|---|---|
| `server` | toda mensagem do servidor, **depois** de atualizar o estado |
| `local` | uma ação minha (play/pause/seek) foi enviada à sala |
| `left` | saí da sala (o chat se desmonta) |

---

## 5. Caminho das ações

### 5.1 Abrir o popup (e o refresh a cada 1s)

```mermaid
sequenceDiagram
  participant P as popup.js
  participant CS as popup-api.js
  participant RT as room-tracking.js
  P->>P: lê nome do storage + aba ativa
  loop a cada 1s
    P->>CS: sendMessage {type:"get-status"}
    CS->>RT: getStatus()
    RT-->>P: {connected, roomId, members, playback{drift}...}
    P->>P: decideView → off / reload / browse / start / active
    P->>P: renderActive (membros, medidor de sincronia)
  end
```

`decideView`: sem resposta + URL da Netflix → `reload` (a aba abriu antes da extensão); sem resposta e outro site → `off`; com `roomId` → `active`; em `/watch` → `start`; senão → `browse`.

### 5.2 Criar sala (host)

```mermaid
sequenceDiagram
  participant P as popup.js
  participant CS as content (popup-api / connection)
  participant S as servidor
  participant CH as chat.js
  P->>P: submit do form: valida nome, salva no storage
  P->>CS: sendMessage {type:"create-room", name}
  CS->>CS: handleCreateRoom: está em /watch?
  CS->>CS: roomId = uuid(8), myName = name
  CS->>S: connect() → ao abrir: {type:"create", roomId, name, clientId}
  CS-->>P: {link: inviteLink()}  (responde já, sem esperar o servidor)
  S->>S: handleCreate: rooms.set, registerClient
  S-->>CS: {type:"joined", isHost:true, members:[name]}
  CS->>CS: trackRoom (members, hostName) · isHost = true
  CS->>CH: emit("server", joined) → mount() → "Você criou a sala"
```

### 5.3 Entrar pelo convite (convidado)

```mermaid
sequenceDiagram
  participant M as main.js
  participant CS as connection.js
  participant S as servidor
  participant PG as page.js
  M->>M: URL tem ?wp=ID
  M->>M: lê nome do storage, roomId = ID
  M->>S: connect() → {type:"join", roomId, name, clientId}
  S->>S: handleJoin: sala existe? é a mesma aba voltando (clientId)?
  S-->>CS: {type:"joined", isHost:false, state: estimateState(sala)}
  S-->>S: broadcast {type:"member", action:"joined"} para os outros
  CS->>CS: ignoreReportsUntil = agora + 5s (ignora o autoplay)
  CS->>PG: toPage("apply", state)
  PG->>PG: seek se diferença > 1,5s · play/pause
```

`estimateState`: se a sala estava tocando, soma o tempo passado desde o último estado (`time + (agora - updatedAt)`).

### 5.4 Alguém dá play / pause / seek

```mermaid
sequenceDiagram
  participant PA as page.js (quem clicou)
  participant CA as content A
  participant S as servidor
  participant CB as content B
  participant PB as page.js (B)
  PA->>PA: evento play/pause/seeked → reportState
  PA->>PA: isEcho? (fui eu que apliquei isso?) → se sim, para aqui
  PA->>CA: toContent("state", {playing, time})
  CA->>CA: dentro da janela de 5s? ignora
  CA->>S: {type:"state", playing, time}
  CA->>CA: noteLocalSent → emit("local") → chat mostra "Você pausou"
  S->>S: handleState: lastState = ...; sala segurada? → devolve "hold"
  S-->>CA: broadcast state (self: true)
  S-->>CB: broadcast state (self: false, from: "A")
  CB->>PB: toPage("apply")
  PB->>PB: expected = estado aplicado · seek/play/pause
  PB->>PB: play/seeked disparam → isEcho = true → NÃO reenvia
```

**O anti-eco (`isEcho` em page.js)** é o que impede o loop infinito: depois de um `apply`, eventos que batem com o `expected` (mesmo `playing` e tempo dentro de ±1,5s) são considerados consequência do apply, não ação do usuário.

### 5.5 Heartbeat do host (correção de deriva)

```mermaid
sequenceDiagram
  participant PH as page.js (host)
  participant CH as content host
  participant S as servidor
  participant CG as content convidado
  loop a cada 5s
    PH->>CH: toContent("heartbeat", state)
    CH->>CH: sou host e a sala não está segurada?
    CH->>S: {type:"state", ...}
    S-->>CG: broadcast state
    CG->>CG: toPage("apply") → só faz seek se a diferença > 1,5s
  end
```

Convidados também mandam heartbeat para o content, mas lá ele só alimenta `localPlayback` (usado no medidor de drift do popup).

### 5.6 Alguém trava para carregar (hold / barreira)

```mermaid
sequenceDiagram
  participant P as page.js (quem travou)
  participant C as content
  participant S as servidor
  participant T as todos
  P->>C: buffering {value:true} (evento waiting)
  C->>S: {type:"buffering", value:true}
  S->>S: de castigo (cooldown)? ignora
  S->>S: buffering.add · era 0 → holdRoom
  S->>S: congela lastState no tempo estimado · held = true
  S-->>T: {type:"hold"} → page pausa · chat mostra "esperando"
  alt carregou a tempo
    P->>C: buffering {value:false} (canplay/playing)
    C->>S: {type:"buffering", value:false}
    S->>S: buffering vazio → releaseRoom
  else passou 10s
    S->>S: holdTimer: quem ainda carrega ganha 30s de cooldown
    S->>S: releaseRoom
  end
  S-->>T: {type:"state", from:"sync"} → todos voltam juntos
```

Durante o hold: o content para de mandar heartbeat (`!held`), e um `state` que chegar no servidor só atualiza `lastState` (a intenção) e responde `hold`.

### 5.7 Chat

```mermaid
sequenceDiagram
  participant UI as chat.js (A)
  participant CS as content A
  participant S as servidor
  participant B as chat.js (B)
  UI->>UI: onSend: texto válido e conectado?
  UI->>CS: duoBridge.sendChat(text)
  UI->>UI: addMessage (mostra a própria mensagem na hora)
  CS->>S: {type:"chat", text}
  S->>S: handleChat: valida (1–500 chars)
  S-->>B: broadcast {type:"chat", text, from, at}
  B->>B: onServer → addMessage
```

### 5.8 Sair da sala

```mermaid
sequenceDiagram
  participant P as popup.js
  participant RT as room-tracking.js
  participant S as servidor
  participant CH as chat.js
  P->>RT: sendMessage {type:"leave-room"} → leaveRoom()
  RT->>RT: cancela reconexão · roomId = null · limpa estado
  RT->>S: ws.close()
  RT->>RT: tira ?wp= da URL (não volta ao recarregar)
  RT->>CH: emit("left") → unmount()
  RT-->>P: getStatus() → view "start"
  S->>S: close → handleLeave: tira da sala
  S->>S: sala vazia? apaga · era host? passa para o próximo
  S-->>S: broadcast member left · host · promoted
```

### 5.9 Queda de conexão e reconexão

```mermaid
flowchart TB
  A["ws fecha (rede, servidor dormiu…)"] --> B{"é a conexão atual?<br/>(ws === socket)"}
  B -- não --> X["ignora (conexão antiga)"]
  B -- sim --> C["ws = null · isHost = false"]
  C --> D{"roomId?"}
  D -- não --> Y["fim (saiu de propósito)"]
  D -- sim --> E["scheduleReconnect<br/>espera 1s, 2s, 4s… até 10s"]
  E --> F["connect → join com o mesmo clientId"]
  F --> G{"resposta"}
  G -- joined --> H["servidor achou o 'fantasma' pelo clientId:<br/>troca a conexão, herda o host,<br/>não avisa 'entrou' para os outros"]
  G -- "ROOM_NOT_FOUND<br/>(servidor reiniciou)" --> I["manda create com o mesmo roomId"]
  I -- "ROOM_EXISTS<br/>(outro recriou antes)" --> J["manda join"]
```

No servidor, o `heartbeat.js` faz o lado oposto: a cada 30s pinga todo mundo e derruba quem não respondeu ao ping anterior, disparando `handleLeave`.

---

## 6. Ideias para desenhar no papel

1. Siga **um valor** de ponta a ponta: o `time` desde `player.getCurrentTime()` no host até `player.seek()` no convidado. Anote cada função e cada canal que ele atravessa.
2. Desenhe a **linha do tempo do anti-eco**: apply → `expected` → eventos `play`/`seeked` → `isEcho` → descartado.
3. Desenhe o **estado do servidor** (`rooms`, `clients`) antes e depois de: create, join, queda do host, reconexão.
4. Marque, em cada arquivo do content, quais variáveis globais de `state.js` ele **lê** e quais ele **escreve**.
