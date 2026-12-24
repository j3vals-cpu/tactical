// POST /api/live (called every minute by the database's timer, with the shared key in x-tac-key):
// posts in the schedule channel 15 minutes before each stream and again when it goes live,
// pinging only the members who took the TacticalLive role. The database makes sure each post goes out once.
const { rpc, send, SITE } = require("./_lib.js");
const { range, nyParts, nyToUnix, icon } = require("./_post.js");

const BOT = { username: "Tactical Capital", avatar_url: "https://tactical-eight.vercel.app/assets/logo.png" };
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Where the claim button lives (Brodie's bot posts it with /livebutton and it's pinned there).
const PINGS_URL = "https://discord.com/channels/1572730908337905765/1582776550846365857/1583155530296332459";
const SOON = 15 * 60, LIVE_WINDOW = 10 * 60; // heads-up 15 min before; "live" up to 10 min after the start (if a run was missed)

// Streams starting around now: today's and tomorrow's dates in New York, so a late-evening stream is still found.
function due(d, now = Date.now()) {
  const nowS = Math.floor(now / 1000), out = [];
  for (const off of [-1, 0, 1]) {
    const t = nyParts(now + off * 864e5), day = t.wd, date = `${t.y}-${t.mo}-${t.d}`;
    for (const x of d.days || []) {
      if (x.d !== day) continue;
      for (const s of x.s || []) {
        if (s.off) continue;
        const r = range(s.t); if (!r) continue;
        const a = nyToUnix(t.y, t.mo, t.d, r[0]), b = nyToUnix(t.y, t.mo, t.d, r[1]);
        const base = { n: s.n, who: s.who || [], a, b, id: `${date}|${s.n}` };
        if (a - nowS > 0 && a - nowS <= SOON) out.push({ ...base, kind: "soon", k: base.id + "|soon" });
        else if (nowS >= a && nowS - a < LIVE_WINDOW) out.push({ ...base, kind: "live", k: base.id + "|live" });
      }
    }
  }
  return out;
}

const LOGO = "https://tactical-eight.vercel.app/assets/logo.png";
const STAGE_URL = "https://discord.com/channels/1572730908337905765/1572821278363226242"; // 💰│ Live Show stage
const names = (w) => (w.length > 1 ? `${w.slice(0, -1).join(", ")} & ${w[w.length - 1]}` : w[0] || "");

// The post is one card (Discord's Components V2 layout): the @TacticalLive ping sits inside it and still notifies.
function message(e, role) {
  const soon = e.kind === "soon", who = names(e.who || []);
  const text = [
    `-# TACTICAL CAPITAL · ${soon ? "STARTING SOON" : "🔴 LIVE NOW"}`,
    `### ${icon(e.n)} ${e.n}`,
    soon ? `## Starts <t:${e.a}:R>` : "## We're live, jump in",
    [who ? `🎙️ ${who}` : "", `🕐 <t:${e.a}:t> – <t:${e.b}:t>`].filter(Boolean).join("\n"),
    role ? `<@&${role}>` : "",
  ].filter(Boolean).join("\n");
  return {
    ...BOT,
    flags: 1 << 15, // IS_COMPONENTS_V2
    allowed_mentions: { parse: [], roles: role ? [role] : [] },
    components: [{
      type: 17, accent_color: soon ? 0xf5a524 : 0xe0303a, // container
      components: [
        { type: 9, components: [{ type: 10, content: text }], accessory: { type: 11, media: { url: LOGO } } }, // section + logo
        { type: 14, divider: true, spacing: 1 },
        { type: 1, components: [
          { type: 2, style: 5, label: soon ? "Open the stage" : "Join the stream", emoji: { name: "🎧" }, url: STAGE_URL },
          // Brodie's bot owns the #stream-schedule webhook, so this real button reaches his bot: tap to get or drop the role.
          { type: 2, style: 4, label: "Ping me when TAC goes live", emoji: { name: "🔔" }, custom_id: "tac:live-ping" },
          { type: 2, style: 5, label: "Full schedule", emoji: { name: "📅" }, url: `${SITE}/#schedule` },
        ] },
      ],
    }],
  };
}

// Phone alerts (tacticalcapital.io/live): 15 minutes before, 5 minutes before, and at the start. Only the latest one
// that's due is sent, and each replaces the one before it on the phone (same tag).
function pushes(d, now = Date.now()) {
  const nowS = Math.floor(now / 1000), out = [];
  for (const off of [-1, 0, 1]) {
    const t = nyParts(now + off * 864e5), date = `${t.y}-${t.mo}-${t.d}`;
    for (const x of d.days || []) {
      if (x.d !== t.wd) continue;
      for (const s of x.s || []) {
        if (s.off) continue;
        const r = range(s.t); if (!r) continue;
        const a = nyToUnix(t.y, t.mo, t.d, r[0]), left = a - nowS, id = `${date}|${s.n}`, who = names(s.who || []);
        const tag = `tac-${date}-${String(s.n).replace(/[^A-Za-z0-9]/g, "").slice(0, 16)}`;
        const stage = left > 300 && left <= 900 ? "p15" : left > 0 && left <= 300 ? "p5" : left <= 0 && -left < LIVE_WINDOW ? "plive" : "";
        if (!stage) continue;
        // earlier stages are marked done too (not sent), so a late run never sends an old one after a newer one
        for (const st of ["p15", "p5", "plive"]) {
          const send = st === stage;
          out.push({ k: `${id}|${st}`, send, tag,
            title: st === "p15" ? `${s.n} (15 min)` : st === "p5" ? `${s.n} (5 min)` : `${s.n} (live now) 🔴`,
            body: st === "p15" ? (who ? `With ${who}` : "Starting soon") : st === "p5" ? "Get your charts up" : "Tap to watch in Discord" });
          if (send) break;
        }
      }
    }
  }
  return out;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  // SUSPENDED (non-payment) — live pings paused. Delete this block to resume.
  return send(res, 200, { ok: true, paused: true });
  const key = String(req.headers["x-tac-key"] || "");
  if (!/^[0-9a-f]{48}$/.test(key)) return send(res, 401, { error: "no" });
  try {
    const site = await rpc("tac_site_get");
    const d = (site && (site.data || site)) || {};
    // phone alerts first, on their own: nothing here can stop the Discord posts below
    let queued = 0;
    try {
      const items = pushes(d);
      if (items.length) { const q = await rpc("tac_push_queue", { p_key: key, p_items: items }); queued = (q && q.queued) || 0; if (queued) await require("./push.js").nudge(); }
    } catch { /* the Discord posts still go */ }
    const list = due(d);
    if (!list.length) return send(res, 200, { ok: true, posted: [], queued });
    // a stream already live doesn't also get a late "starts soon"
    const keys = list.map((e) => e.k);
    const claim = await rpc("tac_live_claim", { p_key: key, p_keys: keys });
    if (!claim || !claim.ok) return send(res, 401, { error: "no" });
    const fresh = new Set(claim.fresh || []), posted = [];
    for (const e of list) {
      if (!fresh.has(e.k) || !claim.hook) continue;
      const r = await fetch(`${claim.hook}?wait=true&with_components=true`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(message(e, claim.role)) });
      if (r.ok) posted.push(e.k);
    }
    return send(res, 200, { ok: true, posted });
  } catch {
    return send(res, 503, { error: "unavailable" });
  }
};
module.exports.due = due;
module.exports.pushes = pushes;
module.exports.message = message;
