// Phone alerts for streams (tacticalcapital.io/live).
// GET  /api/push            what's live or next, plus the public key a browser needs to turn alerts on
// POST /api/push { sub, on } turn alerts on or off for one phone
// Sending is not done here: alerts are queued in the database and the sender picks them up (see nudge()).
const { rpc, send, readJson } = require("./_lib.js");
const { range, nyParts, nyToUnix } = require("./_post.js");

// Tells the sender there's something waiting, so it goes out now instead of at the next minute.
const nudge = () => fetch("https://www.tradovex.app/api/tac?tick=1", { signal: AbortSignal.timeout(8000) }).catch(() => null);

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
  const nowS = Math.floor(now / 1000);
  return out.filter((e) => e.b > nowS).sort((p, q) => p.a - q.a).slice(0, 4);
}

module.exports = async (req, res) => {
  try {
    if (req.method === "POST") {
      res.setHeader("Cache-Control", "no-store");
      const b = await readJson(req), s = b.sub || {};
      const out = await rpc("tac_push_sub", { p_endpoint: String(s.endpoint || ""), p_p256dh: String((s.keys && s.keys.p256dh) || ""), p_auth: String((s.keys && s.keys.auth) || ""), p_on: b.on !== false });
      if (!out || !out.ok) return send(res, 400, { ok: false });
      if (b.on !== false) await nudge();
      return send(res, 200, { ok: true });
    }
    const [site, key] = await Promise.all([rpc("tac_site_get"), rpc("tac_push_pub")]);
    const d = (site && (site.data || site)) || {};
    return send(res, 200, { ok: true, streams: upcoming(d), key: key || "", now: Date.now() }, { "Cache-Control": "public, s-maxage=20" });
  } catch {
    return send(res, 503, { ok: false });
  }
};
module.exports.nudge = nudge;
