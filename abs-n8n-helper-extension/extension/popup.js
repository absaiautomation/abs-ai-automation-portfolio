const $ = id => document.getElementById(id);
const DEFAULT_WEBHOOK = 'http://localhost:5678/webhook-test/abs-helper';

async function checkN8n() {
  try {
    await fetch('http://localhost:5678/', { method: 'GET' });
    $('dot').style.background = '#35d46a';
    $('statusText').textContent = 'n8n chal raha hai (localhost:5678)';
  } catch (e) {
    $('dot').style.background = '#e5484d';
    $('statusText').textContent = 'n8n band hai. Pehle CMD mein npx n8n chalao.';
  }
}

chrome.storage.local.get(['webhook'], r => {
  $('webhook').value = r.webhook || DEFAULT_WEBHOOK;
});
checkN8n();

$('openBtn').onclick = () => chrome.tabs.create({ url: 'http://localhost:5678' });

$('saveBtn').onclick = () => {
  chrome.storage.local.set({ webhook: $('webhook').value.trim() }, () => {
    $('msg').textContent = 'Webhook URL save ho gaya.';
  });
};

$('copyBtn').onclick = async () => {
  await navigator.clipboard.writeText($('webhook').value.trim());
  $('msg').textContent = 'Webhook URL copy ho gaya.';
};

$('sendBtn').onclick = async () => {
  $('msg').textContent = 'Bhej raha hai...';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    let selectedText = '';
    try {
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => window.getSelection().toString()
      });
      selectedText = (res && res[0] && res[0].result) || '';
    } catch (e) { /* kuch pages par selected text nahi milta */ }
    const payload = {
      source: 'ABS n8n Helper Chrome Extension',
      title: tab.title || '',
      url: tab.url || '',
      selectedText: selectedText,
      sentAt: new Date().toISOString()
    };
    const resp = await fetch($('webhook').value.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    $('msg').textContent = resp.ok
      ? 'Ho gaya. Page n8n workflow ko bhej diya.'
      : 'n8n ne jawab diya: ' + resp.status + '. Workflow mein Execute dabao, phir dobara bhejo.';
  } catch (e) {
    $('msg').textContent = 'Nahi gaya. Check karo n8n chal raha hai aur workflow mein Execute daba hua hai.';
  }
};
