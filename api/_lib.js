// Shared helpers for the Tactical Capital site API.
// The schedule and deals live in Supabase (table tac_site). Reading is public; saving goes through
// tac_site_save, which checks the admin password inside the database. The keys below are the
// project's public (publishable) keys, safe to ship: they can only call those two functions.
const SB_URL = "https://tofnopnvwgezkylfzfec.supabase.co";
const SB_KEY = "sb_publishable_cjTOkYvupJSXCEo1Ra6l8g_PooztaLi";
const SITE = "https://www.tacticalcapital.io";

async function rpc(fn, args) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args || {}),
  });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r.json();
}

function send(res, code, body, headers = {}) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > 300000) throw new Error("too big"); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { return {}; }
}

const str = (v, max) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, max);
const url = (v) => { const s = str(v, 500); return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : ""; };
// "9-11am" -> "9–11 AM", "7 - 9 pm" -> "7–9 PM": the same look whoever typed it.
const tidyTime = (t) => str(t, 30).replace(/\s*[-–—]\s*/g, "–").replace(/\s*(am|pm)\b/gi, (m, ap) => " " + ap.toUpperCase());
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Keeps only the fields the site uses, trimmed to sane lengths.
function clean(d) {
  d = d && typeof d === "object" ? d : {};
  return {
    note: str(d.note, 200),
    week: str(d.week, 60),
    code: str(d.code, 20) || "TAC",
    // the main sponsor: shown under the hero buttons, in its own band above the deals, and first in the footer partners
    sponsor: (() => { const x = d.sponsor && typeof d.sponsor === "object" ? d.sponsor : {}; return { on: x.on === true && !!str(x.n, 40), n: str(x.n, 40), w: str(x.w, 160), u: url(x.u), l: str(x.l, 300).replace(/^http:/i, "https:"), o: str(x.o, 40), u2: url(x.u2), n1: str(x.n1, 20), n2: str(x.n2, 20), lw: str(x.lw, 300), lb: str(x.lb, 300), lb2: str(x.lb2, 300), yt: url(x.yt), pods: (Array.isArray(x.pods) ? x.pods : []).slice(0, 8).map((q) => ({ t: str(q && q.t, 120), u: url(q && q.u) })).filter((q) => q.t && q.u) }; })(),
    days: (Array.isArray(d.days) ? d.days : []).slice(0, 7).map((x) => ({
      d: DAYS.includes(x && x.d) ? x.d : "Monday",
      s: (Array.isArray(x && x.s) ? x.s : []).slice(0, 6).map((s) => s && s.off
        ? { t: tidyTime(s.t), n: str(s.n, 40), off: true, note: str(s.note, 80) }
        : { t: tidyTime(s && s.t), n: str(s && s.n, 40), who: (Array.isArray(s && s.who) ? s.who : String((s && s.who) || "").split(",")).map((w) => str(w, 30)).filter(Boolean).slice(0, 8) }),
    })),
    deals: (Array.isArray(d.deals) ? d.deals : []).slice(0, 20).map((x) => ({
      m: str(x && x.m, 20), n: str(x && x.n, 40), o: str(x && x.o, 6), w: str(x && x.w, 140), u: url(x && x.u), l: str(x && x.l, 300).replace(/^http:/i, "https:"),
    })).filter((x) => x.n),
    game: (() => { const g = d.game && typeof d.game === "object" ? d.game : {}; const n = (v, lo, hi, def) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : def; };
      return { on: g.on !== false, chance: n(g.chance, 0, 100, 10), max: Math.round(n(g.max, 0, 1000, 10)), prizes: (Array.isArray(g.prizes) ? g.prizes : String(g.prizes || "").split("\n")).map((p) => str(p, 120)).filter(Boolean).slice(0, 20) }; })(),
  };
}

module.exports = { rpc, send, readJson, clean, SITE };
