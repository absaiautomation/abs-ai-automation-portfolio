// ABS Auto Refresh - background service worker
// Selected tabs ko diye gaye interval par automatically refresh karta hai.

const ALARM_PREFIX = "abs-refresh-";

// Tab ke liye alarm lagao (interval seconds mein, kam se kam 5 second)
async function startRefreshing(tabId, intervalSeconds) {
  const seconds = Math.max(5, parseInt(intervalSeconds, 10) || 30);
  const data = await chrome.storage.local.get("refreshTabs");
  const refreshTabs = data.refreshTabs || {};
  refreshTabs[tabId] = { intervalSeconds: seconds, startedAt: Date.now() };
  await chrome.storage.local.set({ refreshTabs });

  await chrome.alarms.clear(ALARM_PREFIX + tabId);
  chrome.alarms.create(ALARM_PREFIX + tabId, {
    delayInMinutes: seconds / 60,
    periodInMinutes: seconds / 60
  });
  await updateBadge(tabId, true);
}

// Tab ka refresh roko
async function stopRefreshing(tabId) {
  const data = await chrome.storage.local.get("refreshTabs");
  const refreshTabs = data.refreshTabs || {};
  delete refreshTabs[tabId];
  await chrome.storage.local.set({ refreshTabs });
  await chrome.alarms.clear(ALARM_PREFIX + tabId);
  await updateBadge(tabId, false);
}

// Badge par ON dikhao jab refresh chal raha ho
async function updateBadge(tabId, isOn) {
  try {
    await chrome.action.setBadgeText({ tabId, text: isOn ? "ON" : "" });
    if (isOn) {
      await chrome.action.setBadgeBackgroundColor({ tabId, color: "#C9A227" });
    }
  } catch (e) {
    // Tab band ho chuka ho to ignore karo
  }
}

// Alarm bajne par tab refresh karo
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith(ALARM_PREFIX)) return;
  const tabId = parseInt(alarm.name.slice(ALARM_PREFIX.length), 10);
  try {
    await chrome.tabs.reload(tabId);
  } catch (e) {
    // Tab band ho gaya hai, us ka record saaf kar do
    await stopRefreshing(tabId);
  }
});

// Tab band ho jaye to us ka alarm bhi band kar do
chrome.tabs.onRemoved.addListener(async (tabId) => {
  const data = await chrome.storage.local.get("refreshTabs");
  const refreshTabs = data.refreshTabs || {};
  if (refreshTabs[tabId]) {
    delete refreshTabs[tabId];
    await chrome.storage.local.set({ refreshTabs });
    await chrome.alarms.clear(ALARM_PREFIX + tabId);
  }
});

// Popup se messages suno
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    if (message.type === "START") {
      await startRefreshing(message.tabId, message.intervalSeconds);
      sendResponse({ ok: true });
    } else if (message.type === "STOP") {
      await stopRefreshing(message.tabId);
      sendResponse({ ok: true });
    } else if (message.type === "STOP_ALL") {
      const data = await chrome.storage.local.get("refreshTabs");
      const ids = Object.keys(data.refreshTabs || {});
      for (const id of ids) {
        await stopRefreshing(parseInt(id, 10));
      }
      sendResponse({ ok: true, stopped: ids.length });
    } else if (message.type === "STATUS") {
      const data = await chrome.storage.local.get("refreshTabs");
      sendResponse({ ok: true, refreshTabs: data.refreshTabs || {} });
    }
  })();
  return true; // async response ke liye
});
