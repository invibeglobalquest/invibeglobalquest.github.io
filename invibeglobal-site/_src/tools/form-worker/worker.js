// InvibeGlobal contact form -> e-mail (Cloudflare Worker, Email Routing "send_email" binding).
// Binding: "Email Service", variable name SEND_EMAIL. Mail goes to i@invibeglobal.ru.

const TO = "i@invibeglobal.ru";
const FROM = "forms@invibeglobal.com"; // any address on a domain that has Email Routing enabled
const ORIGINS = ["https://www.invibeglobal.com", "https://invibeglobal.com"];

const cors = (origin) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
});

const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
const oneLine = (v, n) => clean(v, n).replace(/[\r\n]+/g, " ");

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ORIGINS.includes(origin);
    const headers = { ...(allowed ? cors(origin) : {}), "Content-Type": "application/json" };

    if (request.method === "OPTIONS") return new Response(null, { status: allowed ? 204 : 403, headers });
    if (request.method !== "POST" || !allowed) return new Response('{"ok":false}', { status: 403, headers });

    let d;
    try {
      if (Number(request.headers.get("Content-Length") || 0) > 20000) throw new Error("big");
      d = await request.json();
    } catch (e) {
      return new Response('{"ok":false}', { status: 400, headers });
    }

    // honeypot: bots fill the hidden field; pretend success
    if (clean(d.website, 50)) return new Response('{"ok":true}', { status: 200, headers });

    const name = oneLine(d.name, 120), phone = oneLine(d.phone, 80);
    if (!name || !phone) return new Response('{"ok":false}', { status: 400, headers });
    const email = oneLine(d.email, 160);
    
    const lines = [
      "InvibeGlobal web sitesi - yeni talep",
      "",
      "Ad Soyad: " + name,
      "Sirket: " + oneLine(d.company, 160),
      "Telefon / Telegram: " + phone,
      "E-posta: " + email,
      "Talep turu: " + oneLine(d.type, 80),
      "Sure: " + oneLine(d.duration, 80),
      "Sehir: " + oneLine(d.city, 80),
      "Katilimci: " + oneLine(d.guests, 20),
      "Tarih: " + oneLine(d.date, 80),
      "Dil: " + oneLine(d.lang, 8),
      "Sayfa: " + oneLine(d.page, 200),
      "",
      "Talep:",
      clean(d.message, 4000),
    ].join("\n");

    const subject = "InvibeGlobal talep: " + name;
    try {
      await env.SEND_EMAIL.send({ from: FROM, to: TO, subject, text: lines });
    } catch (e) {
      return new Response('{"ok":false}', { status: 502, headers });
    }
    return new Response('{"ok":true}', { status: 200, headers });
  },
};
