// GET /api/next: the stream that's live now, or the next one on the schedule, as a ready Discord reply.
// Brodie's bot calls this when someone asks when the next stream is, so the wording lives here and he never has to redeploy for it.
const { rpc, send, SITE } = require("./_lib.js");
const { range, nyParts, nyToUnix, icon } = require("./_post.js");

const STAGE_URL = "https://discord.com/channels/1572730908337905765/1572821278363226242";
const PINGS_URL = "https://discord.com/channels/1572730908337905765/1582776550846365857/1583155530296332459";
const names = (w) => (w.length > 1 ? `${w.slice(0, -1).join(", ")} & ${w[w.length - 1]}` : w[0] || "");

// Every stream from yesterday to a week ahead (New York dates), in start order.
function upcoming(d, now = Date.now()) {
  const out = [];
  for (let off = -1; off <= 7; off++) {
    const t = nyParts(now + off * 864e5);
    for (const x of d.days || []) {
      if (x.d !== t.wd) continue;
      for (const s of x.s || []) {
        if (s.off) continue;
        const r = range(s.t); if (!r) continue;
        out.push({ n: s.n, who: s.who || [], a: nyToUnix(t.y, t.mo, t.d, r[0]), b: nyToUnix(t.y, t.mo, t.d, r[1]) });
      }
    }
  }
  return out.sort((p, q) => p.a - q.a);
}

function reply(d, now = Date.now()) {
  const nowS = Math.floor(now / 1000), list = upcoming(d, now);
  const live = list.find((e) => e.a <= nowS && nowS < e.b);
  const next = list.find((e) => e.a > nowS);
  const line = (e) => `${icon(e.n)} **${e.n}**${e.who.length ? ` with ${names(e.who)}` : ""}`;
  const lines = [];
  if (live) lines.push(`🔴 ${line(live)} is live right now, until <t:${live.b}:t>. Jump in: ${STAGE_URL}`);
  if (next) lines.push(`${live ? "After that" : "📅 Next stream"}: ${line(next)}, <t:${next.a}:F> (<t:${next.a}:R>)`);
  if (!lines.length) lines.push(`No streams on the schedule this week yet. Keep an eye on ${SITE}/#schedule`);
  lines.push(`-# Full schedule: <${SITE}/#schedule> · Get pinged when we go live: ${PINGS_URL}`);
  return { content: lines.join("\n"), live: live || null, next: next || null };
}

module.exports = async (req, res) => {
  try {
    const site = await rpc("tac_site_get");
    const d = (site && (site.data || site)) || {};
    // a minute of caching keeps a busy chat from hammering the database
    send(res, 200, reply(d), { "Cache-Control": "public, s-maxage=60" });
  } catch (e) {
    send(res, 500, { error: "schedule unavailable" });
  }
};
module.exports.reply = reply;
