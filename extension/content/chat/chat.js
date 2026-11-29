// Chat do Streaming Duo: barra lateral ao lado do player da Netflix.
//
// Roda no mesmo mundo isolado do content.js e conversa com ele pela ponte `duoBridge`
// (eventos do servidor, ações locais, status e envio de "chat"). Monta dentro de um
// Shadow DOM para o CSS da Netflix não vazar, e só existe enquanto há uma sala.

(() => {
  if (typeof duoBridge === "undefined") return;

  const STORAGE_OPEN = "chatOpen";
  const SYNC_TOLERANCE = 1500;  // ms, igual ao page.js
  const SEEK_JUMP = 3000;       // ms fora do esperado = alguém pulou
  const GROUP_MS = 2 * 60 * 1000;
  const COALESCE_MS = 4000;     // várias ações seguidas da mesma pessoa viram uma linha
  const NEAR_BOTTOM = 80;
  const MAX_ITEMS = 300;
  const MIN_SIDE_WIDTH = 720;   // abaixo disso o painel flutua por cima

  const NS = "http://www.w3.org/2000/svg";
  const KEY_EVENTS = ["keydown", "keyup", "keypress"];

  // ícones de traço (24×24), montados com createElementNS: nada de innerHTML
  const ICONS = {
    copy: [["rect", { x: 9, y: 9, width: 11, height: 11, rx: 2.5 }], ["path", { d: "M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" }]],
    check: [["path", { d: "M5 12.5l4.5 4.5L19 7.5" }]],
    collapse: [["path", { d: "M6 7l5 5-5 5" }], ["path", { d: "M13 7l5 5-5 5" }]],
    send: [["path", { d: "M20.5 3.5L10 14" }], ["path", { d: "M20.5 3.5l-6.2 17-3.3-6.5-6.5-3.3z" }]],
    play: [["path", { d: "M8 5.5v13l10.5-6.5z" }]],
    pause: [["path", { d: "M9 5.5v13" }], ["path", { d: "M15 5.5v13" }]],
    seek: [["path", { d: "M4 12h11" }], ["path", { d: "M11 7l5 5-5 5" }], ["path", { d: "M20 6v12" }]],
    join: [["circle", { cx: 10, cy: 8, r: 3.5 }], ["path", { d: "M3.5 19.5c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5" }], ["path", { d: "M19 8v6" }], ["path", { d: "M16 11h6" }]],
    leave: [["circle", { cx: 10, cy: 8, r: 3.5 }], ["path", { d: "M3.5 19.5c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5" }], ["path", { d: "M16 11h6" }]],
    crown: [["path", { d: "M4.5 19h15" }], ["path", { d: "M4.6 15.5L3.5 7.5l5 3.5L12 5l3.5 6 5-3.5-1.1 8z" }]],
    wait: [["path", { d: "M7 3.5h10M7 20.5h10" }], ["path", { d: "M8.5 3.5v3a3.5 3.5 0 0 0 1.4 2.8L12 11l2.1-1.7a3.5 3.5 0 0 0 1.4-2.8v-3" }], ["path", { d: "M8.5 20.5v-3a3.5 3.5 0 0 1 1.4-2.8L12 13l2.1 1.7a3.5 3.5 0 0 1 1.4 2.8v3" }]],
    down: [["path", { d: "M12 5v14" }], ["path", { d: "M6 13l6 6 6-6" }]],
  };

  const SYNC_WORDS = {
    play: "deu play em",
    pause: "pausou em",
    seek: "pulou para",
  };

  let host = null;     // <streaming-duo-chat>
  let root = null;     // shadow root
  let ui = null;       // referências dos elementos
  let open = true;     // preferência (aberto/recolhido), salva no chrome.storage
  let unread = 0;
  let joinedOnce = false;
  let roomState = null; // { playing, time, at }: último estado conhecido da sala
  let lastItem = null;  // { kind, who, name, at, el }
  let copyTimer = null;
  let sheetsPromise = null;
  let layoutFrame = 0;

  chrome.storage.local.get(STORAGE_OPEN).then((v) => {
    if (typeof v[STORAGE_OPEN] === "boolean") open = v[STORAGE_OPEN];
  });

  // ---------- utilidades de DOM ----------

  function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === false || v === null || v === undefined) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    el.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
    return el;
  }

  function s(tag, attrs = {}, ...children) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.append(...children);
    return el;
  }

  function icon(name, cls = "icon") {
    return s(
      "svg",
      { viewBox: "0 0 24 24", class: cls, "aria-hidden": "true", focusable: "false" },
      ...ICONS[name].map(([tag, attrs]) => s(tag, attrs))
    );
  }

  function mark(cls) {
    return s(
      "svg",
      { viewBox: "24 16 208 224", class: cls, "aria-hidden": "true", focusable: "false" },
      s("path", { class: "mark-me", d: "M40 16H88V69.86A16 16 0 0 0 72 85.86V170.14A16 16 0 0 0 88 186.14V240H40A16 16 0 0 1 24 224V32A16 16 0 0 1 40 16Z" }),
      s("path", { class: "mark-you", d: "M96 16H120A112 112 0 0 1 120 240H96V184L168.99 141.86A16 16 0 0 0 168.99 114.14L96 72Z" }),
      s("path", { class: "mark-play", d: "M92 78.93L164.99 121.07A8 8 0 0 1 164.99 134.93L92 177.07A8 8 0 0 1 80 170.14L80 85.86A8 8 0 0 1 92 78.93Z" })
    );
  }

  // medidor de sobreposição: os círculos se encaixam quando vocês estão no mesmo ponto
  function meter() {
    return s(
      "svg",
      { viewBox: "0 0 56 28", class: "meter", "aria-hidden": "true", focusable: "false" },
      s("defs", {}, s("clipPath", { id: "duo-meter-clip" }, s("circle", { class: "meter-me", cx: 23, cy: 14, r: 10 }))),
      s("circle", { class: "meter-me", cx: 23, cy: 14, r: 10 }),
      s("circle", { class: "meter-you", cx: 33, cy: 14, r: 10 }),
      s("circle", { class: "meter-you meter-lens", cx: 33, cy: 14, r: 10, "clip-path": "url(#duo-meter-clip)" }),
      s("path", { class: "meter-play", d: "M25.9 11.2L30.7 14L25.9 16.8Z" })
    );
  }

  // ---------- formatação ----------

  function formatTime(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const hh = Math.floor(total / 3600);
    const mm = Math.floor((total % 3600) / 60);
    const ss = String(total % 60).padStart(2, "0");
    return hh ? `${hh}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
  }

  function formatSeconds(ms) {
    const value = (Math.abs(ms) / 1000).toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${value} s`;
  }

  function formatClock(at) {
    return new Date(at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  // ---------- estilos e fonte ----------

  // Lê os CSS da extensão e registra a fonte a partir dos bytes. Tudo via fetch do
  // content script, então não depende da CSP da Netflix para estilos e fontes.
  function loadSheets() {
    sheetsPromise ??= (async () => {
      const base = chrome.runtime.getURL("styles/");
      const [tokensCss, chatCss] = await Promise.all(
        ["styles/tokens.css", "content/chat/chat.css"].map((p) =>
          fetch(chrome.runtime.getURL(p)).then((r) => r.text())
        )
      );
      const tokens = new CSSStyleSheet({ baseURL: base });
      tokens.replaceSync(tokensCss);
      const chat = new CSSStyleSheet();
      chat.replaceSync(chatCss);
      registerFonts(tokens, base); // o Shadow DOM ignora @font-face: a fonte vai para o documento
      return { sheets: [tokens, chat], text: tokensCss + "\n" + chatCss };
    })();
    return sheetsPromise;
  }

  async function registerFonts(sheet, base) {
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const src = rule.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      if (!src) continue;
      try {
        const data = await fetch(new URL(src, base)).then((r) => r.arrayBuffer());
        const face = new FontFace(rule.style.getPropertyValue("font-family").replace(/["']/g, ""), data, {
          weight: rule.style.getPropertyValue("font-weight") || "400",
          style: "normal",
          unicodeRange: rule.style.getPropertyValue("unicode-range") || "U+0-10FFFF",
          display: "swap",
        });
        document.fonts.add(face);
      } catch (err) {
        console.warn("[streaming-duo] fonte não carregou:", err);
      }
    }
  }

  async function applySheets() {
    const { sheets, text } = await loadSheets();
    try {
      root.adoptedStyleSheets = sheets;
    } catch {
      root.prepend(h("style", { text })); // navegador sem adoptedStyleSheets
    }
  }

  // ---------- montagem ----------

  function build() {
    host = document.createElement("streaming-duo-chat");
    host.style.setProperty("display", "none", "important"); // até o CSS chegar
    root = host.attachShadow({ mode: "open" });

    // nenhuma tecla digitada no chat chega à página: espaço não pausa, F não abre tela cheia
    for (const type of KEY_EVENTS) host.addEventListener(type, (e) => e.stopPropagation());

    const room = h("span", { class: "room" });
    const status = h("p", { class: "status", id: "duo-status" });
    const meterEl = meter();

    const copyBtn = h("button", {
      class: "icon-btn",
      type: "button",
      "aria-label": "Copiar link do convite",
      title: "Copiar link do convite",
      onclick: copyInvite,
    }, icon("copy"));

    const collapseBtn = h("button", {
      class: "icon-btn",
      type: "button",
      "aria-label": "Recolher chat",
      title: "Recolher chat",
      "aria-expanded": "true",
      "aria-controls": "duo-panel",
      onclick: () => setOpen(false, true),
    }, icon("collapse"));

    // grade: medidor nas duas linhas | título + ações | status em linha única (altura fixa)
    const head = h("header", { class: "head" },
      meterEl,
      h("p", { class: "title" }, "Sala ", room),
      h("div", { class: "head-actions" }, copyBtn, collapseBtn),
      status
    );

    const log = h("ol", { class: "log", role: "log", "aria-label": "Conversa e eventos da sala" },
      h("li", { class: "intro", text: "As mensagens ficam só nesta aba e somem quando ela fecha." })
    );
    log.addEventListener("scroll", () => {
      if (isNearBottom()) ui.jump.hidden = true;
    });

    const jump = h("button", { class: "jump", type: "button", hidden: true, onclick: () => scrollToEnd(true) },
      icon("down", "icon icon-sm"), "Novas mensagens");

    const hold = h("p", { class: "hold", hidden: true },
      icon("wait"), h("span", { text: "Esperando alguém carregar… o vídeo volta sozinho" }));

    const input = h("input", {
      class: "input",
      type: "text",
      maxlength: "500",
      autocomplete: "off",
      enterkeyhint: "send",
      placeholder: "Escreva para a sala",
      "aria-label": "Mensagem para a sala",
      "aria-describedby": "duo-keys",
    });
    for (const type of KEY_EVENTS) input.addEventListener(type, (e) => e.stopPropagation());
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") input.blur(); // devolve o teclado para o vídeo
    });
    input.addEventListener("input", syncSendButton);

    const send = h("button", { class: "send", type: "submit", "aria-label": "Enviar mensagem", disabled: true }, icon("send"));

    const composer = h("form", { class: "composer", onsubmit: onSend },
      h("div", { class: "composer-tools", hidden: true }), // reações rápidas (futuro)
      h("p", { class: "typing", hidden: true }),            // "está digitando" (futuro)
      h("div", { class: "composer-row" }, input, send),
      h("p", { class: "keys-hint", id: "duo-keys" }, h("kbd", { text: "Esc" }), " devolve o teclado para o vídeo")
    );

    const panel = h("aside", { class: "panel", id: "duo-panel", "aria-label": "Chat do Streaming Duo" },
      head, log, h("div", { class: "dock" }, jump, hold), composer);

    const fabBadge = h("span", { class: "fab-badge", hidden: true, "aria-hidden": "true" });
    const fab = h("button", {
      class: "fab",
      type: "button",
      hidden: true,
      "aria-label": "Abrir chat",
      title: "Abrir chat",
      "aria-expanded": "false",
      "aria-controls": "duo-panel",
      onclick: () => setOpen(true, true),
    }, mark("fab-mark"), fabBadge);

    const reactions = h("div", { class: "reactions", "aria-hidden": "true" }); // reações (futuro), por cima do vídeo
    const live = h("p", { class: "sr-only", "aria-live": "polite" });

    root.append(reactions, panel, fab, live);
    ui = { panel, room, status, meter: meterEl, copyBtn, collapseBtn, log, jump, hold, input, send, fab, fabBadge, live };
  }

  async function mount() {
    if (host) return;
    build();
    placeHost();
    const mine = host;
    try {
      await applySheets();
    } catch (err) {
      console.warn("[streaming-duo] CSS do chat não carregou:", err);
    }
    if (host !== mine) return; // saiu da sala enquanto carregava
    host.style.removeProperty("display");
    setOpen(open, false);
    renderStatus();
  }

  function unmount() {
    if (!host) return;
    releaseLayout();
    host.remove();
    host = root = ui = null;
    joinedOnce = false;
    roomState = null;
    lastItem = null;
    unread = 0;
  }

  // em tela cheia o chat precisa estar dentro do elemento em tela cheia para aparecer
  function placeHost() {
    const fs = document.fullscreenElement;
    const parent = fs && !(fs instanceof HTMLVideoElement) ? fs : document.documentElement;
    if (host.parentNode !== parent) parent.append(host);
  }

  // ---------- aberto / recolhido ----------

  function setOpen(value, byUser) {
    open = value;
    if (byUser) chrome.storage.local.set({ [STORAGE_OPEN]: value });
    if (!ui) return;

    host.dataset.open = String(open);
    ui.fab.hidden = open;
    ui.collapseBtn.setAttribute("aria-expanded", String(open));
    ui.fab.setAttribute("aria-expanded", String(open));

    if (open) {
      unread = 0;
      renderUnread();
      scrollToEnd();
      if (byUser) ui.input.focus({ preventScroll: true });
    } else if (byUser) {
      ui.fab.focus({ preventScroll: true });
    }
    layout();
  }

  function renderUnread() {
    ui.fabBadge.hidden = unread === 0;
    ui.fabBadge.textContent = unread > 9 ? "9+" : String(unread);
    ui.fab.dataset.unread = String(unread > 0);
    ui.fab.setAttribute("aria-label", unread ? `Abrir chat, ${unread} ${unread === 1 ? "mensagem nova" : "mensagens novas"}` : "Abrir chat");
  }

  // ---------- player ao lado do chat ----------
  //
  // Com o chat aberto na página do episódio, o <body> encolhe pela largura do painel e vira
  // o bloco de contenção dos elementos fixos (contain: layout), então o player da Netflix,
  // mesmo sendo position: fixed, passa a ocupar só o espaço que sobra. Ancestrais do vídeo
  // que ainda vazarem (100vw, larguras fixas) recebem max-width: 100%. Em tela cheia de um
  // elemento, quem encolhe são os filhos do elemento em tela cheia.

  const touched = new Map(); // elemento -> { propriedade: [valor original, prioridade] }
  const capped = new Set();  // ancestrais do vídeo que receberam max-width

  function setStyles(desired) {
    for (const [el, saved] of touched) {
      const want = desired.get(el) ?? {};
      for (const prop of Object.keys(saved)) {
        if (prop in want) continue;
        const [value, priority] = saved[prop];
        if (value) el.style.setProperty(prop, value, priority);
        else el.style.removeProperty(prop);
        delete saved[prop];
      }
      if (!Object.keys(saved).length) touched.delete(el);
    }
    for (const [el, props] of desired) {
      if (!touched.has(el)) touched.set(el, {});
      const saved = touched.get(el);
      for (const [prop, value] of Object.entries(props)) {
        if (!(prop in saved)) saved[prop] = [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)];
        if (el.style.getPropertyValue(prop) !== value || el.style.getPropertyPriority(prop) !== "important") {
          el.style.setProperty(prop, value, "important");
        }
      }
    }
  }

  function releaseLayout() {
    capped.clear();
    setStyles(new Map());
  }

  function mainVideo() {
    let best = null;
    let bestArea = 0;
    for (const v of document.querySelectorAll("video")) {
      const r = v.getBoundingClientRect();
      const area = r.width * r.height;
      if (area > bestArea) {
        best = v;
        bestArea = area;
      }
    }
    return best;
  }

  function layout() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(doLayout);
  }

  function doLayout() {
    if (!host || !ui) return;
    placeHost();

    const fs = document.fullscreenElement;
    const fsElement = fs && fs !== document.documentElement && fs !== document.body ? fs : null;
    const side =
      open &&
      location.pathname.startsWith("/watch") &&
      window.innerWidth >= MIN_SIDE_WIDTH &&
      !(fs instanceof HTMLVideoElement);

    host.dataset.mode = side ? "side" : "overlay";
    if (!side) {
      releaseLayout();
      return;
    }

    const width = ui.panel.offsetWidth;
    host.style.setProperty("--panel-w", `${width}px`);
    const rest = `calc(100% - ${width}px)`;
    const desired = new Map();

    if (fsElement) {
      for (const child of fsElement.children) {
        if (child !== host) desired.set(child, { "max-width": rest });
      }
    } else {
      desired.set(document.body, {
        width: rest,
        height: "100vh",
        margin: "0",
        overflow: "hidden",
        contain: "layout",
      });
    }

    // ancestrais do vídeo que ainda passam da área livre
    const container = fsElement ?? document.body;
    const limit = (fsElement ? fsElement.getBoundingClientRect().right : window.innerWidth) - width + 1;
    const video = mainVideo();
    for (const el of capped) {
      if (!el.isConnected || !video || !el.contains(video)) capped.delete(el);
    }
    for (let el = video?.parentElement; el && el !== container && el !== document.documentElement; el = el.parentElement) {
      if (!desired.has(el) && el.getBoundingClientRect().right > limit) capped.add(el);
    }
    for (const el of capped) {
      if (!desired.has(el)) desired.set(el, { "max-width": "100%" });
    }

    setStyles(desired);
  }

  window.addEventListener("resize", layout);
  document.addEventListener("fullscreenchange", layout);

  // ---------- conversa ----------

  function isNearBottom() {
    const log = ui.log;
    return log.scrollHeight - log.scrollTop - log.clientHeight < NEAR_BOTTOM;
  }

  function scrollToEnd(smooth = false) {
    if (!ui) return;
    ui.log.scrollTo({ top: ui.log.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    ui.jump.hidden = true;
  }

  function append(li, meta) {
    const stick = isNearBottom() || meta.who === "me";
    ui.log.append(li);
    lastItem = { ...meta, el: li };

    while (ui.log.children.length > MAX_ITEMS) ui.log.children[1].remove(); // mantém o aviso do topo

    if (stick) scrollToEnd();
    else ui.jump.hidden = false;

    if (!open && meta.kind === "msg" && meta.who === "them") {
      unread += 1;
      renderUnread();
    }
  }

  function addMessage({ who, name, text, at }) {
    const cont =
      lastItem?.kind === "msg" && lastItem.who === who && lastItem.name === name && at - lastItem.at < GROUP_MS;
    const shownName = who === "me" ? "Você" : name;

    const li = h("li", { class: cont ? "msg msg-cont" : "msg", "data-who": who },
      cont ? null : h("p", { class: "msg-meta" },
        h("span", { class: "msg-name", text: shownName }),
        h("time", { class: "msg-time", datetime: new Date(at).toISOString(), text: formatClock(at) })
      ),
      h("p", { class: "msg-bubble" },
        cont ? h("span", { class: "sr-only", text: `${shownName}: ` }) : null,
        text
      )
    );
    append(li, { kind: "msg", who, name, at });
  }

  function addEvent({ iconName, who, name, rest, at, sync = false }) {
    const li = h("li", { class: "event", "data-who": who },
      h("span", { class: "event-text" },
        icon(iconName, "icon icon-xs"),
        h("span", {}, name ? h("strong", { class: "who", text: name }) : null, rest)
      )
    );

    // pausar e despausar várias vezes seguidas vira uma linha só
    const coalesce =
      sync && lastItem?.kind === "sync" && lastItem.who === who && lastItem.name === name && at - lastItem.at < COALESCE_MS;
    if (coalesce) {
      lastItem.el.replaceWith(li);
      lastItem = { kind: "sync", who, name, at, el: li };
      return;
    }
    append(li, { kind: sync ? "sync" : "event", who, name, at });
  }

  function describeChange(prev, next, now) {
    if (!prev || prev.playing !== next.playing) return next.playing ? "play" : "pause";
    const expected = prev.playing ? prev.time + (now - prev.at) : prev.time;
    return Math.abs(next.time - expected) > SEEK_JUMP ? "seek" : null; // senão é só o heartbeat do host
  }

  function addSync(kind, who, name, time, at) {
    addEvent({ iconName: kind, who, name, rest: ` ${SYNC_WORDS[kind]} ${formatTime(time)}`, at, sync: true });
  }

  function showHold(value) {
    if (!ui || ui.hold.hidden === !value) return;
    ui.hold.hidden = !value;
    if (value) ui.live.textContent = "Esperando alguém carregar. O vídeo volta sozinho.";
  }

  // ---------- status no cabeçalho ----------

  function syncInfo(st) {
    if (!st.connected) return { state: "offline", label: "reconectando…" };
    if (st.held) return { state: "held", label: "esperando" }; // o aviso amarelo traz a frase inteira
    if (st.isHost) return { state: "synced", label: "em sincronia" };
    const drift = st.playback.drift;
    if (drift === null) return { state: "waiting", label: "aguardando o host" };
    if (Math.abs(drift) < SYNC_TOLERANCE) return { state: "synced", label: "em sincronia" };
    return { state: "drift", label: `${formatSeconds(drift)} de diferença`, drift };
  }

  function renderStatus() {
    if (!ui) return;
    const st = duoBridge.status();
    if (!st.roomId) return;

    ui.room.textContent = st.roomId;
    const info = syncInfo(st);
    const n = st.members.length;

    ui.meter.dataset.state = info.state;
    if (info.state === "drift") {
      // distância entre centros: 22 (vão de 2px) em 1,5 s até 26 (vão de 6px) em 10 s ou mais
      const k = Math.min(1, (Math.abs(info.drift) - SYNC_TOLERANCE) / 8500);
      const d = 22 + k * 4;
      ui.meter.style.setProperty("--meter-me-x", `${28 - d / 2}px`);
      ui.meter.style.setProperty("--meter-you-x", `${28 + d / 2}px`);
    }

    if (ui.status.dataset.state !== "copied") {
      ui.status.dataset.state = info.state;
      ui.status.textContent = st.connected
        ? `${n} ${n === 1 ? "conectado" : "conectados"} · ${info.label}`
        : "Reconectando…";
    }

    ui.input.placeholder = st.connected ? "Escreva para a sala" : "Reconectando… a mensagem espera";
    syncSendButton();
  }

  function syncSendButton() {
    if (!ui) return;
    ui.send.disabled = !ui.input.value.trim() || !duoBridge.status().connected;
  }

  // ---------- ações ----------

  function onSend(e) {
    e.preventDefault();
    const text = ui.input.value.trim().slice(0, 500);
    const st = duoBridge.status();
    if (!text || !st.connected) return;

    duoBridge.sendChat(text);
    // o servidor não devolve a própria mensagem: mostra aqui mesmo
    addMessage({ who: "me", name: st.name, text, at: Date.now() });
    ui.input.value = "";
    syncSendButton();
  }

  function fallbackCopy(text) {
    const area = h("textarea", { class: "sr-only", readonly: true, "aria-hidden": "true" });
    area.value = text;
    root.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }

  async function copyInvite() {
    const link = duoBridge.status().link;
    if (!link || !ui) return;

    let ok = true;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      ok = fallbackCopy(link);
      ui.copyBtn.focus({ preventScroll: true });
    }

    ui.status.dataset.state = "copied";
    ui.status.textContent = ok ? "Link do convite copiado!" : "Não deu para copiar. Use o popup do Duo.";
    ui.live.textContent = ok ? "Link do convite copiado." : "Não deu para copiar o link.";
    if (ok) {
      ui.copyBtn.dataset.copied = "true";
      ui.copyBtn.replaceChildren(icon("check"));
      ui.copyBtn.setAttribute("aria-label", "Link copiado");
    }

    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      if (!ui) return;
      ui.copyBtn.dataset.copied = "false";
      ui.copyBtn.replaceChildren(icon("copy"));
      ui.copyBtn.setAttribute("aria-label", "Copiar link do convite");
      ui.status.dataset.state = "";
      renderStatus();
    }, 2000);
  }

  // ---------- eventos vindos do content.js ----------

  function onServer(msg) {
    const now = Date.now();

    if (msg.type === "joined") {
      mount();
      const st = duoBridge.status();
      const rest = joinedOnce
        ? " voltou para a sala"
        : st.isHost && msg.members.length === 1 ? " criou a sala" : " entrou na sala";
      addEvent({ iconName: "join", who: "me", name: "Você", rest, at: now });
      joinedOnce = true;
      if (msg.state) roomState = { playing: msg.state.playing, time: msg.state.time, at: now };
      showHold(false);
      renderStatus();
      return;
    }

    if (!ui) return;

    switch (msg.type) {
      case "member": {
        const joined = msg.action === "joined";
        addEvent({ iconName: joined ? "join" : "leave", who: "them", name: msg.name, rest: joined ? " entrou na sala" : " saiu da sala", at: now });
        break;
      }
      case "host": {
        const me = msg.name === duoBridge.status().name;
        addEvent({ iconName: "crown", who: me ? "me" : "them", name: me ? "Você" : msg.name, rest: " agora é o host", at: now });
        break;
      }
      case "hold":
        showHold(true);
        break;
      case "state": {
        showHold(false);
        const next = { playing: msg.playing, time: msg.time, at: now };
        if (msg.from !== "sync") {
          const kind = describeChange(roomState, next, now);
          if (kind) addSync(kind, "them", msg.from, msg.time, now);
        }
        roomState = next;
        break;
      }
      case "chat":
        addMessage({ who: "them", name: msg.from, text: msg.text, at: msg.at ?? now });
        break;
    }
    renderStatus();
  }

  function onLocal({ playing, time }) {
    const now = Date.now();
    const next = { playing, time, at: now };
    const kind = describeChange(roomState, next, now);
    if (kind && ui) addSync(kind, "me", "Você", time, now);
    roomState = next;
  }

  duoBridge.on("server", onServer);
  duoBridge.on("local", onLocal);
  duoBridge.on("left", unmount);

  setInterval(() => {
    if (!host) return;
    renderStatus();
    layout();
  }, 1000);
})();
