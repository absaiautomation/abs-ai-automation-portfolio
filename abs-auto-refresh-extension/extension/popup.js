// ABS Auto Refresh - popup logic
let currentTab = null;

const tabTitleEl = document.getElementById("tabTitle");
const tabUrlEl = document.getElementById("tabUrl");
const intervalEl = document.getElementById("interval");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const stopAllBtn = document.getElementById("stopAllBtn");
const statusEl = document.getElementById("status");
const tabListEl = document.getElementById("tabList");

function sendMessage(message) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response) => resolve(response || {}));
  });
}

async function getStatus() {
  const res = await sendMessage({ type: "STATUS" });
  return res.refreshTabs || {};
}

async function render() {
  const refreshTabs = await getStatus();
  const current = currentTab ? refreshTabs[currentTab.id] : null;

  if (current) {
    statusEl.textContent = "Refresh ON hai: har " + current.intervalSeconds + " seconds baad ye tab refresh hoga.";
    statusEl.classList.add("on");
    startBtn.textContent = "Interval Update Karo";
    stopBtn.disabled = false;
    intervalEl.value = current.intervalSeconds;
  } else {
    statusEl.textContent = "Is tab par refresh band hai.";
    statusEl.classList.remove("on");
    startBtn.textContent = "Start Refresh";
    stopBtn.disabled = true;
  }

  const ids = Object.keys(refreshTabs);
  stopAllBtn.disabled = ids.length === 0;
  tabListEl.innerHTML = "";

  if (ids.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Abhi koi tab refresh nahi ho raha.";
    tabListEl.appendChild(li);
    return;
  }

  for (const id of ids) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.className = "name";
    const every = document.createElement("span");
    every.className = "every";
    every.textContent = refreshTabs[id].intervalSeconds + "s";
    const remove = document.createElement("button");
    remove.className = "remove";
    remove.textContent = "×";
    remove.title = "Is tab ka refresh band karo";
    remove.addEventListener("click", async () => {
      await sendMessage({ type: "STOP", tabId: parseInt(id, 10) });
      render();
    });

    try {
      const tab = await chrome.tabs.get(parseInt(id, 10));
      name.textContent = tab.title || tab.url || ("Tab " + id);
      name.title = tab.url || "";
    } catch (e) {
      name.textContent = "Tab " + id + " (band ho gaya)";
    }

    li.appendChild(name);
    li.appendChild(every);
    li.appendChild(remove);
    tabListEl.appendChild(li);
  }
}

startBtn.addEventListener("click", async () => {
  if (!currentTab) return;
  let seconds = parseInt(intervalEl.value, 10);
  if (isNaN(seconds) || seconds < 5) seconds = 5;
  if (seconds > 3600) seconds = 3600;
  intervalEl.value = seconds;
  await sendMessage({ type: "START", tabId: currentTab.id, intervalSeconds: seconds });
  render();
});

stopBtn.addEventListener("click", async () => {
  if (!currentTab) return;
  await sendMessage({ type: "STOP", tabId: currentTab.id });
  render();
});

stopAllBtn.addEventListener("click", async () => {
  await sendMessage({ type: "STOP_ALL" });
  render();
});

document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    intervalEl.value = btn.dataset.seconds;
  });
});

(async function init() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tabs[0] || null;
  if (currentTab) {
    tabTitleEl.textContent = currentTab.title || "Current Tab";
    tabUrlEl.textContent = currentTab.url || "";
  } else {
    tabTitleEl.textContent = "Koi tab nahi mila";
  }
  render();
})();
