// ABS Lead Capture - page se business maloomat nikaalne wala function
// Ye function popup se chrome.scripting ke zariye page ke andar chalaya jata hai.
function extractLeadFromPage() {
  const text = (document.body ? document.body.innerText : "") || "";
  const html = document.documentElement ? document.documentElement.innerHTML : "";

  const meta = (selector) => {
    const el = document.querySelector(selector);
    return el ? (el.getAttribute("content") || "").trim() : "";
  };

  // Business naam: og:site_name, phir schema.org, phir h1, phir title
  let businessName =
    meta('meta[property="og:site_name"]') ||
    meta('meta[name="application-name"]') ||
    "";
  let schemaAddress = "";
  let schemaPhone = "";
  try {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const s of scripts) {
      const data = JSON.parse(s.textContent || "{}");
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (!businessName && item && item.name) businessName = String(item.name).trim();
        if (item && item.telephone && !schemaPhone) schemaPhone = String(item.telephone).trim();
        if (item && item.address && !schemaAddress) {
          const a = item.address;
          schemaAddress =
            typeof a === "string"
              ? a
              : [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode, a.addressCountry]
                  .filter(Boolean)
                  .join(", ");
        }
      }
    }
  } catch (e) {
    // schema parse na ho to aage barho
  }
  if (!businessName) {
    const h1 = document.querySelector("h1");
    businessName = h1 ? h1.innerText.trim().split("\n")[0] : "";
  }
  if (!businessName) businessName = document.title.split(/[-|–]/)[0].trim();

  // Emails
  const emailSet = new Set();
  const emailRegex = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  (text.match(emailRegex) || []).forEach((e) => emailSet.add(e.toLowerCase()));
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    const e = a.getAttribute("href").replace("mailto:", "").split("?")[0].trim().toLowerCase();
    if (e) emailSet.add(e);
  });
  const emails = [...emailSet].filter(
    (e) => !e.endsWith(".png") && !e.endsWith(".jpg") && !e.includes("example.")
  ).slice(0, 10);

  // Phone numbers: tel links pehle, phir text se pattern
  const phoneSet = new Set();
  const cleanPhone = (p) => p.replace(/[^\d+]/g, "");
  document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
    const p = a.getAttribute("href").replace("tel:", "").trim();
    if (cleanPhone(p).replace("+", "").length >= 10) phoneSet.add(p);
  });
  if (schemaPhone) phoneSet.add(schemaPhone);
  const phoneRegex = /(\+?\d[\d\s\-()]{8,}\d)/g;
  (text.match(phoneRegex) || []).forEach((raw) => {
    const digits = cleanPhone(raw).replace("+", "");
    if (digits.length >= 10 && digits.length <= 15) phoneSet.add(raw.trim());
  });
  const phones = [...phoneSet].slice(0, 10);

  // Address: schema, address tag, phir aam pattern
  let address = schemaAddress;
  if (!address) {
    const addrEl = document.querySelector("address");
    if (addrEl) address = addrEl.innerText.trim().replace(/\s+/g, " ");
  }
  if (!address) {
    const m = text.match(
      /[A-Za-z0-9 ,.\-]{10,80}(Road|Street|Chowk|Town|Block|Sector|Mall|Plaza|Market|Bazaar|City|Pakistan)[A-Za-z0-9 ,.\-]*/i
    );
    if (m) address = m[0].trim().replace(/\s+/g, " ");
  }

  // Social links
  const socials = [];
  document.querySelectorAll("a[href]").forEach((a) => {
    const href = a.href || "";
    if (/facebook\.com|instagram\.com|linkedin\.com|wa\.me|whatsapp/i.test(href)) {
      if (!socials.includes(href)) socials.push(href);
    }
  });

  return {
    businessName: businessName || "",
    pageTitle: document.title || "",
    website: location.href,
    phones: phones,
    emails: emails,
    address: address || "",
    socials: socials.slice(0, 8),
    capturedAt: new Date().toISOString(),
    source: "ABS Lead Capture Extension"
  };
}
