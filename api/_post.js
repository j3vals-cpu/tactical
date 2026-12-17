// The Discord post for the schedule: written for Discord (headings, emojis, quotes) with every time as a Discord
// timestamp, so each member sees it in their own time zone, plus a live countdown to the next stream.
const SITE = "https://www.tacticalcapital.io";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SHORT = { Sunday: "Sun", Monday: "Mon", Tuesday: "Tue", Wednesday: "Wed", Thursday: "Thu", Friday: "Fri", Saturday: "Sat" };

// "9–11 AM", "7-9 PM", "8:30–11 AM", "11 AM–1 PM" -> [startMinutes, endMinutes] in New York time.
function range(t) {
  const m = String(t || "").replace(/\s+/g, "").toUpperCase().match(/^(\d{1,2})(?::(\d{2}))?(AM|PM)?[–\-—TO]+(\d{1,2})(?::(\d{2}))?(AM|PM)$/);
  if (!m) return null;
  const h = (hh, mm, ap) => ((Number(hh) % 12) + (ap === "PM" ? 12 : 0)) * 60 + Number(mm || 0);
  const end = h(m[4], m[5], m[6]); const ap = m[3] || m[6];
  let start = h(m[1], m[2], ap);
  if (!m[3] && start > end) start = h(m[1], m[2], ap === "PM" ? "AM" : "PM");
  return [start, end > start ? end : end + 1440];
}

// New York wall clock -> unix seconds (handles daylight saving).
function nyParts(ms) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hour12: false, weekday: "long" }).formatToParts(new Date(ms));
  const g = (k) => p.find((x) => x.type === k).value;
  return { y: +g("year"), mo: +g("month"), d: +g("day"), h: +g("hour") % 24, mi: +g("minute"), wd: g("weekday") };
}
function nyToUnix(y, mo, d, minutes) {
  let guess = Date.UTC(y, mo - 1, d, 0, minutes) + 5 * 3600e3;
  for (let i = 0; i < 2; i++) {
    const p = nyParts(guess);
    const diff = (Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) - Date.UTC(y, mo - 1, d, 0, minutes));
    guess -= diff;
  }
  return Math.round(guess / 1000);
}

// This week's date for a weekday name: today or the next one.
function dateFor(day, now) {
  const t = nyParts(now); const ahead = (DAYS.indexOf(day) - DAYS.indexOf(t.wd) + 7) % 7;
  const base = Date.UTC(t.y, t.mo - 1, t.d) + ahead * 864e5; const b = new Date(base);
  return { y: b.getUTCFullYear(), mo: b.getUTCMonth() + 1, d: b.getUTCDate() };
}

const icon = (n) => /nyam|new\s*york|ny\b/i.test(n) ? "🗽" : /asia|tokyo|sydney/i.test(n) ? "🌏" : /outlook|weekly|review/i.test(n) ? "🔭" : /london|europe/i.test(n) ? "💂" : "🎙️";

function scheduleContent(d, now = Date.now()) {
  const nowS = Math.floor(now / 1000);
  const days = (d.days || []).filter((x) => x.s && x.s.length);
  let next = null, live = [];
  const lineFor = (s, day) => {
    if (s.off) return `> ~~${s.n}~~ · *${s.note || "No stream"}*`;
    const r = range(s.t); const who = (s.who || []).join(", ");
    if (!r) return `> ${icon(s.n)} **${s.n}** · ${s.t}${who ? ` · ${who}` : ""}`;
    // grouped days show the time of day only; a single day gets its own countdown
    const dt = dateFor(day, now), a = nyToUnix(dt.y, dt.mo, dt.d, r[0]), b = nyToUnix(dt.y, dt.mo, dt.d, r[1]);
    if (nowS >= a && nowS < b) live.push(s.n);
    if (a > nowS && (!next || a < next.a)) next = { a, n: s.n };
    return `> ${icon(s.n)} **${s.n}** · <t:${a}:t> – <t:${b}:t>${who ? ` · ${who}` : ""}${nowS >= a && nowS < b ? "  🔴 **LIVE NOW**" : ""}`;
  };
  // Group days in a row that have the same streams (Mon – Thu), so the post stays short.
  const key = (x) => JSON.stringify(x.s);
  const groups = [];
  for (const x of days) {
    const g = groups[groups.length - 1];
    if (g && key(g.items[0]) === key(x) && DAYS.indexOf(x.d) === DAYS.indexOf(g.items[g.items.length - 1].d) + 1) g.items.push(x);
    else groups.push({ items: [x] });
  }
  const out = [`# 📡 THIS WEEK ON TAC${d.week ? ` · ${d.week}` : ""}`];
  out.push(`-# Times show in **your** time zone`);
  for (const g of groups) {
    const first = g.items[0].d, last = g.items[g.items.length - 1].d;
    out.push(`### ${g.items.length > 1 ? `${SHORT[first]} – ${SHORT[last]}` : first}`);
    // countdowns for the first day of the group; every day in it runs the same streams
    for (const s of g.items[0].s) out.push(lineFor(s, first));
    for (const x of g.items.slice(1)) for (const s of x.s) lineFor(s, x.d); // still find the next stream / live one
  }
  const head = [];
  if (live.length) head.push(`## 🔴 LIVE NOW: ${live.join(" & ")}`);
  else if (next) head.push(`## ⏭️ Next up: ${next.n} <t:${next.a}:R>`);
  out.splice(1, 0, ...head);
  out.push("", `### 💸 Deals · code \`${d.code || "TAC"}\``);
  for (const x of d.deals || []) out.push(`> **${x.n}** · **${x.o}% off**${x.u ? ` · [claim](<${x.u}>)` : ""}`);
  out.push(`> **Tradovex** · 7 days free · [try it](<https://www.tradovex.app/r/tac>)`);
  out.push(`-# [tacticalcapital.io](<${SITE}>) · schedule may change`);
  let text = out.join("\n");
  if (text.length > 1990) text = text.replace(/ · \[claim\]\(<[^>]+>\)/g, "").slice(0, 1990);
  return text;
}

// The same week as one Discord embed: a grid of day cards, the deals, and the graphic, all inside the box.
const LOGO = "https://tactical-eight.vercel.app/assets/logo.png";
function scheduleEmbed(d, now = Date.now()) {
  const nowS = Math.floor(now / 1000);
  const days = (d.days || []).filter((x) => x.s && x.s.length);
  let next = null; const live = [];
  const times = (s, day) => {
    const r = range(s.t); if (!r) return null;
    const dt = dateFor(day, now); const a = nyToUnix(dt.y, dt.mo, dt.d, r[0]), b = nyToUnix(dt.y, dt.mo, dt.d, r[1]);
    if (nowS >= a && nowS < b) live.push(s.n);
    if (a > nowS && (!next || a < next.a)) next = { a, n: s.n };
    return [a, b];
  };
  const key = (x) => JSON.stringify(x.s);
  const groups = [];
  for (const x of days) {
    const g = groups[groups.length - 1];
    if (g && key(g.items[0]) === key(x) && DAYS.indexOf(x.d) === DAYS.indexOf(g.items[g.items.length - 1].d) + 1) g.items.push(x);
    else groups.push({ items: [x] });
  }
  const fields = groups.map((g) => {
    const first = g.items[0].d, last = g.items[g.items.length - 1].d;
    for (const x of g.items.slice(1)) for (const s of x.s) if (!s.off) times(s, x.d);
    const value = g.items[0].s.map((s) => {
      if (s.off) return `~~${s.n}~~\n*${s.note || "No stream"}*`;
      const t = times(s, first);
      const when = t ? `<t:${t[0]}:t> – <t:${t[1]}:t>` : s.t;
      const isLive = t && nowS >= t[0] && nowS < t[1];
      return `${icon(s.n)} **${s.n}**${isLive ? " 🔴" : ""}\n${when}${s.who && s.who.length ? `\n*${s.who.join(" · ")}*` : ""}`;
    }).join("\n\n");
    return { name: g.items.length > 1 ? `${SHORT[first]} – ${SHORT[last]}` : first, value: value.slice(0, 1024), inline: true };
  });
  // keep the grid even: three cards a row
  while (fields.length % 3) fields.push({ name: "\u200b", value: "\u200b", inline: true });
  const deals = (d.deals || []).map((x) => `**${x.n}** \`${x.o}% off\`${x.u ? ` · [Claim](${x.u})` : ""}`);
  deals.push(`**Tradovex** \`7 days free\` · [Try it](https://www.tradovex.app/r/tac)`);
  fields.push({ name: `💸 Deals · use code ${d.code || "TAC"}`, value: deals.join("\n").slice(0, 1024), inline: false });
  const top = live.length ? `🔴 **LIVE NOW: ${live.join(" & ")}** · [watch](${SITE}/#schedule)` : next ? `⏭️ Next up: **${next.n}** <t:${next.a}:R>` : "";
  return {
    author: { name: "TACTICAL CAPITAL", icon_url: LOGO, url: SITE },
    title: `📡 This week's live streams${d.week ? ` · ${d.week}` : ""}`,
    url: `${SITE}/#schedule`,
    description: [top, "*Times show in your own time zone.*"].filter(Boolean).join("\n"),
    color: 0xe0303a,
    fields,
    image: { url: "attachment://schedule.png" },
    footer: { text: "tacticalcapital.io · schedule may change", icon_url: LOGO },
    timestamp: new Date(now).toISOString(),
  };
}

module.exports = { scheduleContent, scheduleEmbed };
