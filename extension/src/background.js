const DEFAULT_STATE = {
  enabled: true,
  idleState: "active",
  activeTabId: null,
  activeDomain: null,
  activeTitle: "",
  today: getTodayKey(),
  appUrl: "http://localhost:3000",
  syncToken: "",
  trackedDomains: [],
  usage: {}
};

let state = { ...DEFAULT_STATE };
let intervalId = null;

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(DEFAULT_STATE);
  state = { ...DEFAULT_STATE, ...stored };
  await chrome.storage.local.set(state);
  ensureTicker();
});

chrome.runtime.onStartup.addListener(async () => {
  const stored = await chrome.storage.local.get(DEFAULT_STATE);
  state = { ...DEFAULT_STATE, ...stored };
  await refreshTrackedDomains();
  ensureTicker();
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  await handleTabChange(tab);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (tab.active && changeInfo.status === "complete") {
    await handleTabChange(tab);
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    state.activeTabId = null;
    state.activeDomain = null;
    await persistState();
    return;
  }

  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  await handleTabChange(tab);
});

chrome.idle.onStateChanged.addListener(async (idleState) => {
  state.idleState = idleState;
  await persistState();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "toolflow-sync") {
    await syncUsage();
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "toolflow:update-config") {
    state = {
      ...state,
      enabled: Boolean(message.payload.enabled),
      appUrl: normalizeAppUrl(message.payload.appUrl),
      syncToken: message.payload.syncToken
    };

    persistState()
      .then(refreshTrackedDomains)
      .then(() => sendResponse({ ok: true }));
    return true;
  }

  if (message?.type === "toolflow:get-state") {
    sendResponse(state);
  }
});

async function handleTabChange(tab) {
  state.today = getTodayKey();

  if (!tab?.id || !tab.url || !/^https?:\/\//.test(tab.url)) {
    state.activeTabId = null;
    state.activeDomain = null;
    state.activeTitle = "";
    await persistState();
    return;
  }

  const url = new URL(tab.url);
  state.activeTabId = tab.id;
  state.activeDomain = url.hostname.replace(/^www\./, "");
  state.activeTitle = tab.title ?? "";
  await persistState();
}

function ensureTicker() {
  if (intervalId) {
    clearInterval(intervalId);
  }

  intervalId = setInterval(trackSecond, 1000);
  chrome.alarms.create("toolflow-sync", { periodInMinutes: 15 });
}

async function trackSecond() {
  if (
    !state.enabled ||
    state.idleState !== "active" ||
    !state.activeDomain ||
    !shouldTrackDomain(state.activeDomain)
  ) {
    return;
  }

  const today = getTodayKey();

  if (state.today !== today) {
    state.today = today;
  }

  const currentValue = state.usage?.[today]?.[state.activeDomain] ?? 0;
  const nextUsage = {
    ...(state.usage ?? {}),
    [today]: {
      ...(state.usage?.[today] ?? {}),
      [state.activeDomain]: currentValue + 1
    }
  };

  state.usage = nextUsage;
  await persistState();
}

async function syncUsage() {
  if (!state.enabled || !state.syncToken || !state.appUrl) {
    return;
  }

  await refreshTrackedDomains();

  const today = getTodayKey();
  const usageByDomain = state.usage?.[today] ?? {};
  const entries = Object.entries(usageByDomain);

  for (const [domain, seconds] of entries) {
    if (!seconds) {
      continue;
    }

    try {
      await fetch(`${state.appUrl}/api/extension/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          syncToken: state.syncToken,
          domain,
          date: today,
          seconds,
          pageTitle: state.activeDomain === domain ? state.activeTitle : undefined
        })
      });
    } catch (error) {
      console.error("ToolFlow sync failed", error);
    }
  }
}

async function persistState() {
  await chrome.storage.local.set(state);
}

async function refreshTrackedDomains() {
  if (!state.syncToken || !state.appUrl) {
    state.trackedDomains = [];
    await persistState();
    return;
  }

  try {
    const response = await fetch(
      `${state.appUrl}/api/extension/domains?syncToken=${encodeURIComponent(state.syncToken)}`
    );

    if (!response.ok) {
      return;
    }

    const payload = await response.json();
    state.trackedDomains = Array.isArray(payload.domains) ? payload.domains : [];
    await persistState();
  } catch (error) {
    console.error("ToolFlow domain refresh failed", error);
  }
}

function shouldTrackDomain(domain) {
  if (!Array.isArray(state.trackedDomains) || state.trackedDomains.length === 0) {
    return true;
  }

  return state.trackedDomains.some(
    (trackedDomain) => domain === trackedDomain || domain.endsWith(`.${trackedDomain}`)
  );
}

function normalizeAppUrl(value) {
  try {
    const url = new URL(value);
    return url.origin;
  } catch {
    return "http://localhost:3000";
  }
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}
