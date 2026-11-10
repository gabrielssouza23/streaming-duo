// Popup do Streaming Duo: abas Sala e Sugestões.
// O estado real vem do content.js da aba ativa ("get-status"), consultado a cada segundo.

const $ = (id) => document.getElementById(id);

const NETFLIX = /^https:\/\/www\.netflix\.com\//;
const SYNC_TOLERANCE = 1500; // ms: mesma tolerância de drift do page.js

let tab = null;
let currentView = "loading";
let lastMembersKey = "";
let copyTimer = null;

// ---------- abas ----------

const tabs = [$("tab-room"), $("tab-ideas")];

function selectTab(next, focus = false) {
  for (const t of tabs) {
    const selected = t === next;
    t.setAttribute("aria-selected", String(selected));
    t.tabIndex = selected ? 0 : -1;
    $(t.getAttribute("aria-controls")).hidden = !selected;
  }
  if (focus) next.focus();
}

for (const t of tabs) {
  t.addEventListener("click", () => selectTab(t));
  t.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(t);
    const moves = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in moves)) return;
    e.preventDefault();
    selectTab(tabs[(moves[e.key] + tabs.length) % tabs.length], true);
  });
}

// ---------- views da aba Sala ----------

function showView(name) {
  if (name === currentView) return;
  currentView = name;
  for (const el of document.querySelectorAll("[data-view]")) {
    el.hidden = el.dataset.view !== name;
  }
}

function decideView(status) {
  if (status) {
    if (status.roomId) return "active";
    return status.onWatch ? "start" : "browse";
  }
  // sem resposta do content.js: ou não é Netflix, ou a aba abriu antes da extensão
  return tab?.url && NETFLIX.test(tab.url) ? "reload" : "off";
}

// ---------- formatação ----------

function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

function formatSeconds(ms) {
  const value = (Math.abs(ms) / 1000).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${value} s`;
}

function initial(name) {
  return Array.from(name.trim())[0] ?? "?";
}

// ---------- sincronia: o que dizer e como desenhar o medidor ----------

function syncInfo(s) {
  if (!s.connected) return { state: "offline", title: "Conectando…", detail: "a sala abre em instantes" };
  if (s.held) return { state: "held", title: "Esperando carregar…", detail: "o vídeo volta sozinho" };
  if (s.isHost) return { state: "lead", title: "Você dá o ritmo", detail: "quem entrar segue você" };

  const drift = s.playback.drift;
  if (drift === null) return { state: "waiting", title: "Aguardando o host", detail: "sincroniza no próximo sinal" };
  if (Math.abs(drift) < SYNC_TOLERANCE) {
    return { state: "synced", title: "Em sincronia", detail: `diferença de ${formatSeconds(drift)}` };
  }
  return {
    state: "drift",
    title: `${formatSeconds(drift)} ${drift > 0 ? "à frente" : "atrás"}`,
    detail: "ajusta no próximo sinal",
    drift,
  };
}

function renderMeter(info) {
  const meter = $("meter");
  meter.dataset.state = info.state;
  if (info.state === "drift") {
    // distância entre centros: 22 (vão de 2px) em 1,5 s até 26 (vão de 6px) em 10 s ou mais
    const k = Math.min(1, (Math.abs(info.drift) - SYNC_TOLERANCE) / 8500);
    const d = 22 + k * 4;
    meter.style.setProperty("--meter-me-x", `${28 - d / 2}px`);
    meter.style.setProperty("--meter-you-x", `${28 + d / 2}px`);
  }
}

// ---------- sala ativa ----------

function renderMembers(s) {
  const list = s.members.length ? s.members : [{ name: s.name || "Você", isMe: true, isHost: s.isHost }];
  const key = JSON.stringify(list);
  if (key === lastMembersKey) return;
  lastMembersKey = key;

  $("members-count").textContent = s.members.length ? String(s.members.length) : "";
  $("member-list").replaceChildren(
    ...list.map((m) => {
      const li = document.createElement("li");
      li.className = "member";
      li.dataset.me = String(m.isMe);

      const avatar = document.createElement("span");
      avatar.className = "avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = initial(m.name);

      const name = document.createElement("span");
      name.className = "member-name";
      name.textContent = m.name;

      li.append(avatar, name);

      if (m.isMe) {
        const you = document.createElement("span");
        you.className = "member-you";
        you.textContent = "você";
        li.append(you);
      }
      if (m.isHost) {
        const badge = document.createElement("span");
        badge.className = "badge badge-host";
        badge.textContent = "Host";
        li.append(badge);
      }
      return li;
    })
  );
}

function renderActive(s) {
  const conn = $("conn");
  conn.dataset.state = s.connected ? "connected" : "connecting";
  $("conn-text").textContent = s.connected ? "Conectado" : "Conectando…";
  $("room-code").textContent = s.roomId;

  // mostra o link sem "https://www." para caber; o Copiar usa o link completo
  const link = $("invite-link");
  if (link.dataset.href !== s.link) {
    link.dataset.href = s.link;
    link.textContent = s.link.replace(/^https?:\/\/(www\.)?/, "");
  }

  renderMembers(s);

  const info = syncInfo(s);
  const sync = document.querySelector(".sync");
  if (sync.dataset.state && sync.dataset.state !== info.state && (info.state === "held" || sync.dataset.state === "held")) {
    $("announcer").textContent = info.state === "held" ? "Esperando alguém carregar. O vídeo volta sozinho." : "Todo mundo carregou.";
  }
  sync.dataset.state = info.state;
  $("sync-state").textContent = info.title;
  $("sync-detail").textContent = info.detail;
  renderMeter(info);

  $("episode-time").textContent = s.playback.time === null ? "--:--" : formatTime(s.playback.time);
}

// ---------- comunicação com a aba ----------

async function requestStatus() {
  if (!tab?.id) return null;
  try {
    return (await chrome.tabs.sendMessage(tab.id, { type: "get-status" })) ?? null;
  } catch {
    return null; // não há content script nesta aba
  }
}

async function refresh() {
  const status = await requestStatus();
  const view = decideView(status);
  showView(view);
  if (view === "active") renderActive(status);
}

// ---------- ações ----------

const nameInput = $("name");
const nameError = $("name-error");
const createBtn = $("create");

function showNameError(text) {
  nameError.querySelector("span").textContent = text;
  nameError.hidden = false;
  nameInput.setAttribute("aria-invalid", "true");
  nameInput.focus();
}

function clearNameError() {
  nameError.hidden = true;
  nameInput.removeAttribute("aria-invalid");
}

nameInput.addEventListener("input", () => {
  clearNameError();
  chrome.storage.local.set({ name: nameInput.value.trim() });
});

$("start-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    showNameError("Digite seu nome para criar a sala.");
    return;
  }

  await chrome.storage.local.set({ name });
  createBtn.disabled = true;
  createBtn.setAttribute("aria-busy", "true");
  createBtn.textContent = "Criando sala…";

  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: "create-room", name });
    if (res?.error) {
      showNameError(res.error);
    } else {
      $("announcer").textContent = "Sala criada. Copie o link do convite.";
    }
  } catch (err) {
    console.error("[popup]", err);
    showNameError("Não deu para falar com a aba da Netflix. Recarregue a página e tente de novo.");
  } finally {
    createBtn.disabled = false;
    createBtn.removeAttribute("aria-busy");
    createBtn.textContent = "Criar sala";
  }
  refresh();
});

const copyBtn = $("copy");

copyBtn.addEventListener("click", async () => {
  const label = copyBtn.querySelector(".copy-label");
  const icon = copyBtn.querySelector("use");
  try {
    await navigator.clipboard.writeText($("invite-link").dataset.href);
    copyBtn.dataset.copied = "true";
    label.textContent = "Copiado!";
    icon.setAttribute("href", "#i-check");
    $("announcer").textContent = "Link copiado.";
  } catch {
    getSelection().selectAllChildren($("invite-link"));
    $("announcer").textContent = "Não deu para copiar. O link está selecionado: use Ctrl+C.";
    return;
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyBtn.dataset.copied = "false";
    label.textContent = "Copiar";
    icon.setAttribute("href", "#i-copy");
  }, 2000);
});

$("leave").addEventListener("click", async () => {
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "leave-room" });
    $("announcer").textContent = "Você saiu da sala.";
  } catch (err) {
    console.error("[popup]", err);
  }
  lastMembersKey = "";
  refresh();
});

$("open-netflix").addEventListener("click", () => {
  chrome.tabs.create({ url: "https://www.netflix.com/browse" });
});

$("reload-tab").addEventListener("click", () => {
  chrome.tabs.reload(tab.id);
  window.close();
});

// ---------- início ----------

(async () => {
  const [{ name }, [activeTab]] = await Promise.all([
    chrome.storage.local.get("name"),
    chrome.tabs.query({ active: true, currentWindow: true }),
  ]);
  if (name) nameInput.value = name;
  tab = activeTab ?? null;

  await refresh();
  setInterval(refresh, 1000);
})();
