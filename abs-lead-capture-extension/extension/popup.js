// ABS Lead Capture - popup logic
const DEFAULT_WEBHOOK = "http://localhost:5678/webhook-test/abs-lead-capture";
let currentLead = null;

const $ = (id) => document.getElementById(id);
const statusEl = $("status");

function setStatus(msg, kind) {
  statusEl.textContent = msg;
  statusEl.className = "status" + (kind ? " " + kind : "");
}

// Saved webhook load karo
chrome.storage.local.get(["webhookUrl"], (res) => {
  $("webhookUrl").value = res.webhookUrl || DEFAULT_WEBHOOK;
});

$("saveWebhookBtn").addEventListener("click", () => {
  const url = $("webhookUrl").value.trim() || DEFAULT_WEBHOOK;
  chrome.storage.local.set({ webhookUrl: url }, () => {
    setStatus("Webhook URL save ho gaya.", "ok");
  });
});

$("captureBtn").addEventListener("click", async () => {
  setStatus("Page parh raha hoon...");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id || !/^https?:/.test(tab.url || "")) {
      setStatus("Pehle kisi website ka page kholo, phir try karo.", "err");
      return;
    }
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractLeadFromPage
    });
    const lead = results && results[0] ? results[0].result : null;
    if (!lead) {
      setStatus("Is page se maloomat nahi mili.", "err");
      return;
    }
    currentLead = lead;
    $("rName").textContent = lead.businessName || "-";
    $("rPhones").textContent = lead.phones.length ? lead.phones.join(", ") : "Nahi mila";
    $("rEmails").textContent = lead.emails.length ? lead.emails.join(", ") : "Nahi mila";
    $("rAddress").textContent = lead.address || "Nahi mila";
    $("rWebsite").textContent = lead.website;
    $("result").classList.remove("hidden");
    setStatus("Lead capture ho gaya. Copy, CSV ya n8n par bhejo.", "ok");
  } catch (e) {
    setStatus("Masla aaya: " + e.message, "err");
  }
});

function leadAsText(lead) {
  return [
    "Business: " + (lead.businessName || "-"),
    "Phone: " + (lead.phones.join(", ") || "-"),
    "Email: " + (lead.emails.join(", ") || "-"),
    "Address: " + (lead.address || "-"),
    "Website: " + lead.website,
    "Page Title: " + lead.pageTitle,
    "Captured: " + lead.capturedAt
  ].join("\n");
}

$("copyBtn").addEventListener("click", async () => {
  if (!currentLead) return;
  await navigator.clipboard.writeText(leadAsText(currentLead));
  setStatus("Lead copy ho gaya.", "ok");
});

$("csvBtn").addEventListener("click", () => {
  if (!currentLead) return;
  const esc = (v) => '"' + String(v || "").replace(/"/g, '""') + '"';
  const header = "Business Name,Phones,Emails,Address,Website,Page Title,Captured At";
  const row = [
    currentLead.businessName,
    currentLead.phones.join("; "),
    currentLead.emails.join("; "),
    currentLead.address,
    currentLead.website,
    currentLead.pageTitle,
    currentLead.capturedAt
  ].map(esc).join(",");
  const blob = new Blob([header + "\n" + row + "\n"], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "abs-lead-" + Date.now() + ".csv";
  a.click();
  URL.revokeObjectURL(a.href);
  setStatus("CSV download ho gaya.", "ok");
});

$("sendBtn").addEventListener("click", async () => {
  if (!currentLead) return;
  const url = $("webhookUrl").value.trim() || DEFAULT_WEBHOOK;
  setStatus("n8n par bhej raha hoon...");
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(currentLead)
    });
    if (res.ok) {
      setStatus("Lead n8n par bhej diya gaya.", "ok");
    } else {
      setStatus("n8n ne jawab diya: " + res.status + ". Workflow active hai ya nahi check karo.", "err");
    }
  } catch (e) {
    setStatus("n8n tak nahi pahuncha. n8n chal raha hai aur workflow test mode mein hai?", "err");
  }
});
