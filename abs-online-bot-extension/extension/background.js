// ABS Online Bot - background service worker
// Sirf fiverr.com aur upwork.com tabs ko refresh karta hai.

const SITES = {
  fiverr: { label: "Fiverr", pattern: "*://*.fiverr.com/*", hostPart: "fiverr.com" },
  upwork: { label: "Upwork", pattern: "*://*.upwork.com/*", hostPart: "upwork.com" }
};

const DEFAULT_STATE = {
  intervalSec: 60,
  sites: { fiverr: false, upwork: false },
  tabIds: { fiverr: [], upwork: [] }
};

async function getState() {
  const data = await chrome.storage.local.get("absOnlineBot");
  const s = data.absOnlineBot || {};
  return {
    intervalSec: s.intervalSec || DEFAULT_STATE.intervalSec,
    sites: Object.assign({}, DEFAULT_STATE.sites, s.sites || {}),
    tabIds: Object.assign({ fiverr: [], upwork: [] }, s.tabIds || {})
  };
}

async function saveState(state) {
  await chrome.storage.local.set({ absOnlineBot: state });
  await updateBadge(state);
}

async function updateBadge(state) {
  const anyOn = state.sites.fiverr || state.sites.upwork;
  await chrome.action.setBadgeText({ text: anyOn ? "ON" : "" });
  if (anyOn) {
    await chrome.action.setBadgeBackgroundColor({ color: "#d4a017" });
    if (chrome.action.setBadgeTextColor) {
      await chrome.action.setBadgeTextColor({ color: "#0a1633" });
    }
  }
}

// Interval mein +-10 second ka random farq, taake bilkul fixed na lage.
// Kam se kam 30 second rakha jata hai.
function variedDelaySec(intervalSec) {
  const variation = Math.floor(Math.random() * 21) - 10;
  return Math.max(30, intervalSec + variation);
}

async function scheduleSite(siteKey, state) {
  const delaySec = variedDelaySec(state.intervalSec);
  await chrome.alarms.create("abs-online-" + siteKey, {
    delayInMinutes: delaySec / 60
  });
}

async function refreshSiteTabs(siteKey, state) {
  const tabs = await chrome.tabs.query({ url: SITES[siteKey].pattern });
  state.tabIds[siteKey] = tabs.map((t) => t.id);
  for (const tab of tabs) {
    try {
      await chrome.tabs.reload(tab.id);
    } catch (e) {
      // Tab band ho gaya ho to ignore karo
    }
  }
  return tabs.length;
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  const siteKey = alarm.name.replace("abs-online-", "");
  if (!SITES[siteKey]) return;
  const state = await getState();
  if (!state.sites[siteKey]) return;
  const count = await refreshSiteTabs(siteKey, state);
  if (count === 0) {
    // Koi tab nahi raha, is site ko band kar do
    state.sites[siteKey] = false;
    state.tabIds[siteKey] = [];
    await saveState(state);
    return;
  }
  await saveState(state);
  await scheduleSite(siteKey, state);
});

// Tab band ho jaye to check karo: us site ka koi tab bacha hai ya nahi
chrome.tabs.onRemoved.addListener(async (tabId) => {
  const state = await getState();
  let changed = false;
  for (const siteKey of Object.keys(SITES)) {
    if (state.tabIds[siteKey].includes(tabId)) {
      state.tabIds[siteKey] = state.tabIds[siteKey].filter((id) => id !== tabId);
      changed = true;
      if (state.sites[siteKey]) {
        const tabs = await chrome.tabs.query({ url: SITES[siteKey].pattern });
        state.tabIds[siteKey] = tabs.map((t) => t.id);
        if (tabs.length === 0) {
          state.sites[siteKey] = false;
          await chrome.alarms.clear("abs-online-" + siteKey);
        }
      }
    }
  }
  if (changed) await saveState(state);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    const state = await getState();

    if (msg.type === "getState") {
      const counts = {};
      for (const siteKey of Object.keys(SITES)) {
        const tabs = await chrome.tabs.query({ url: SITES[siteKey].pattern });
        counts[siteKey] = tabs.length;
        state.tabIds[siteKey] = tabs.map((t) => t.id);
      }
      await saveState(state);
      sendResponse({ state, counts });
      return;
    }

    if (msg.type === "setSite") {
      const siteKey = msg.site;
      if (!SITES[siteKey]) { sendResponse({ state }); return; }
      state.sites[siteKey] = !!msg.enabled;
      if (state.sites[siteKey]) {
        const tabs = await chrome.tabs.query({ url: SITES[siteKey].pattern });
        state.tabIds[siteKey] = tabs.map((t) => t.id);
        await scheduleSite(siteKey, state);
      } else {
        await chrome.alarms.clear("abs-online-" + siteKey);
      }
      await saveState(state);
      sendResponse({ state });
      return;
    }

    if (msg.type === "setInterval") {
      const allowed = [30, 60, 120, 300];
      if (allowed.includes(msg.intervalSec)) {
        state.intervalSec = msg.intervalSec;
        await saveState(state);
        for (const siteKey of Object.keys(SITES)) {
          if (state.sites[siteKey]) await scheduleSite(siteKey, state);
        }
      }
      sendResponse({ state });
      return;
    }

    if (msg.type === "stopAll") {
      state.sites.fiverr = false;
      state.sites.upwork = false;
      await chrome.alarms.clear("abs-online-fiverr");
      await chrome.alarms.clear("abs-online-upwork");
      await saveState(state);
      sendResponse({ state });
      return;
    }

    sendResponse({ state });
  })();
  return true; // async response
});

// Browser dobara khulay to ON sites ka schedule phir se lagao
chrome.runtime.onStartup.addListener(async () => {
  const state = await getState();
  await updateBadge(state);
  for (const siteKey of Object.keys(SITES)) {
    if (state.sites[siteKey]) await scheduleSite(siteKey, state);
  }
});
