const DEFAULT_API = "https://sanchay-api-nine.vercel.app";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const setupEl = $("setup");
const mainEl = $("main");
const disconnectBtn = $<HTMLButtonElement>("disconnect-btn");
const apiKeyInput = $<HTMLInputElement>("api-key-input");
const apiUrlInput = $<HTMLInputElement>("api-url-input");
const saveKeyBtn = $<HTMLButtonElement>("save-key-btn");
const setupStatus = $("setup-status");
const collectionSelect = $<HTMLSelectElement>("collection-select");
const tagsInput = $<HTMLInputElement>("tags-input");
const noteInput = $<HTMLTextAreaElement>("note-input");
const saveBtn = $<HTMLButtonElement>("save-btn");
const mainStatus = $("main-status");
const previewIcon = $<HTMLImageElement>("preview-icon");
const previewTitle = $("preview-title");
const previewHost = $("preview-host");

interface Settings {
  apiKey: string | null;
  apiUrl: string;
}

let settings: Settings = { apiKey: null, apiUrl: DEFAULT_API };
let currentUrl = "";

function getSettings(): Promise<Settings> {
  return new Promise((resolve) => {
    chrome.storage.local.get(["apiKey", "apiUrl"], (r) =>
      resolve({
        apiKey: (r["apiKey"] as string) ?? null,
        apiUrl: (r["apiUrl"] as string) ?? DEFAULT_API,
      }),
    );
  });
}

function api(path: string, init: RequestInit = {}) {
  return fetch(`${settings.apiUrl.replace(/\/$/, "")}/api/v1${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey}`,
      ...init.headers,
    },
  });
}

function setStatus(el: HTMLElement, msg: string, type: "error" | "success" | "" = "") {
  el.textContent = msg;
  el.className = `status${type ? ` ${type}` : ""}`;
}

function show(which: "setup" | "main") {
  setupEl.classList.toggle("hidden", which !== "setup");
  mainEl.classList.toggle("hidden", which !== "main");
  disconnectBtn.classList.toggle("hidden", which !== "main");
}

async function ensureHostPermission(apiUrl: string): Promise<boolean> {
  const origin = `${new URL(apiUrl).origin}/*`;
  const has = await chrome.permissions.contains({ origins: [origin] });
  return has || chrome.permissions.request({ origins: [origin] });
}

async function loadMain() {
  show("main");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentUrl = tab?.url ?? "";

  if (!/^https?:/.test(currentUrl)) {
    previewTitle.textContent = "This page can't be saved";
    previewHost.textContent = "Open a regular web page and try again";
    saveBtn.disabled = true;
    return;
  }

  // Show what the tab already knows right away, then upgrade with server metadata.
  previewTitle.textContent = tab?.title || new URL(currentUrl).hostname;
  previewHost.textContent = new URL(currentUrl).hostname.replace(/^www\./, "");
  if (tab?.favIconUrl) {
    previewIcon.src = tab.favIconUrl;
    previewIcon.classList.remove("hidden");
  }
  previewIcon.onerror = () => previewIcon.classList.add("hidden");

  const res = await api("/collections").catch(() => null);
  if (res?.status === 401) {
    setStatus(mainStatus, "Your key was revoked. Connect again", "error");
    saveBtn.disabled = true;
    return;
  }
  if (res?.ok) {
    const body = (await res.json()) as { data: { id: string; name: string }[] };
    for (const c of body.data) {
      if (c.name === "Unsorted") continue;
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name;
      collectionSelect.appendChild(opt);
    }
  } else {
    setStatus(mainStatus, "Can't reach Sanchay. Check the server", "error");
  }
}

async function init() {
  settings = await getSettings();
  apiUrlInput.value = settings.apiUrl;
  if (!settings.apiKey) return show("setup");
  await loadMain();
}

saveKeyBtn.addEventListener("click", async () => {
  const key = apiKeyInput.value.trim();
  const apiUrl = (apiUrlInput.value.trim() || DEFAULT_API).replace(/\/$/, "");
  if (!key.startsWith("sk_")) return setStatus(setupStatus, "Keys start with sk_", "error");
  try {
    new URL(apiUrl);
  } catch {
    return setStatus(setupStatus, "Enter a full server address", "error");
  }
  if (!(await ensureHostPermission(apiUrl))) {
    return setStatus(setupStatus, "Permission to reach that server was declined", "error");
  }

  setStatus(setupStatus, "Checking key…");
  settings = { apiKey: key, apiUrl };
  const res = await api("/collections").catch(() => null);
  if (!res) return setStatus(setupStatus, "Can't reach that server", "error");
  if (!res.ok) return setStatus(setupStatus, "That key didn't work", "error");

  await chrome.storage.local.set({ apiKey: key, apiUrl });
  apiKeyInput.value = "";
  setStatus(setupStatus, "");
  await loadMain();
});

disconnectBtn.addEventListener("click", async () => {
  await chrome.storage.local.remove("apiKey");
  settings.apiKey = null;
  show("setup");
});

saveBtn.addEventListener("click", async () => {
  if (!currentUrl || !settings.apiKey) return;
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";
  setStatus(mainStatus, "");

  const tags = tagsInput.value
    .split(",")
    .map((t: string) => t.trim())
    .filter(Boolean);
  const res = await api("/resources", {
    method: "POST",
    body: JSON.stringify({
      url: currentUrl,
      collectionId: collectionSelect.value || undefined,
      notes: noteInput.value.trim() || undefined,
      tags: tags.length ? tags : undefined,
    }),
  }).catch(() => null);

  if (!res?.ok) {
    setStatus(mainStatus, "Couldn't save. Try again", "error");
    saveBtn.disabled = false;
    saveBtn.textContent = "Save to Sanchay";
    return;
  }
  const body = (await res.json()) as { duplicate?: boolean };
  setStatus(mainStatus, body.duplicate ? "Already in your library" : "Saved", "success");
  saveBtn.textContent = body.duplicate ? "Already saved" : "Saved";
  setTimeout(() => window.close(), 900);
});

init().catch(console.error);
