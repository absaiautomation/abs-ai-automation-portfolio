// ABS Online Bot - popup
const els = {
  currentTab: document.getElementById("currentTab"),
  fiverrToggle: document.getElementById("fiverrToggle"),
  upworkToggle: document.getElementById("upworkToggle"),
  fiverrStatus: document.getElementById("fiverrStatus"),
  upworkStatus: document.getElementById("upworkStatus"),
  intervals: document.getElementById("intervals"),
  stopAll: document.getElementById("stopAll")
};

function intervalLabel(sec) {
  if (sec < 60) return sec + " second";
  if (sec === 60) return "60 second";
  return (sec / 60) + " minute";
}

function render(state, counts) {
  counts = counts || {};
  els.fiverrToggle.checked = !!state.sites.fiverr;
  els.upworkToggle.checked = !!state.sites.upwork;

  for (const site of ["fiverr", "upwork"]) {
    const el = site === "fiverr" ? els.fiverrStatus : els.upworkStatus;
    const name = site === "fiverr" ? "Fiverr" : "Upwork";
    if (state.sites[site]) {
      const n = counts[site];
      el.textContent = "ON hai - har " + intervalLabel(state.intervalSec) +
        (typeof n === "number" ? " (" + n + " tab khula hai)" : "");
      el.classList.add("on");
    } else {
      el.textContent = name + " band hai";
      el.classList.remove("on");
    }
  }

  els.intervals.querySelectorAll("button").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.sec) === state.intervalSec);
  });
}

async function send(msg) {
  return chrome.runtime.sendMessage(msg);
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  els.currentTab.textContent = tab && tab.title ? tab.title : "Koi tab nahi mila";

  const res = await send({ type: "getState" });
  if (res && res.state) render(res.state, res.counts);
}

els.fiverrToggle.addEventListener("change", async () => {
  const res = await send({ type: "setSite", site: "fiverr", enabled: els.fiverrToggle.checked });
  const full = await send({ type: "getState" });
  render(full.state, full.counts);
  return res;
});

els.upworkToggle.addEventListener("change", async () => {
  const res = await send({ type: "setSite", site: "upwork", enabled: els.upworkToggle.checked });
  const full = await send({ type: "getState" });
  render(full.state, full.counts);
  return res;
});

els.intervals.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-sec]");
  if (!btn) return;
  await send({ type: "setInterval", intervalSec: Number(btn.dataset.sec) });
  const full = await send({ type: "getState" });
  render(full.state, full.counts);
});

els.stopAll.addEventListener("click", async () => {
  await send({ type: "stopAll" });
  const full = await send({ type: "getState" });
  render(full.state, full.counts);
});

init();
