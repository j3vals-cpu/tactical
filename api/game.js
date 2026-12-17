// POST /api/game: the gift in the hero scope.
//   {action:"shoot", dev}                    -> {win:false} or {win:true,prize,code}
//   {action:"claim", code, email, discord}   -> saves who won, so the team can check it in Discord
// The database decides wins (one go a day per IP and per device, one win a week, a daily cap), so the browser can't fake one.
const crypto = require("crypto");
const { rpc, send, readJson } = require("./_lib.js");
const ipOf = (req) => String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
const hash = (ip) => crypto.createHash("sha256").update("tac-gift:" + ip).digest("hex").slice(0, 32);
module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  res.setHeader("Cache-Control", "no-store");
  let b; try { b = await readJson(req); } catch { return send(res, 413, { error: "Too big." }); }
  try {
    if (b.action === "shoot") {
      const ip = ipOf(req); if (!ip) return send(res, 400, { error: "Try again." });
      const dev = String(b.dev || "").replace(/[^a-z0-9-]/gi, "").slice(0, 64);
      if (dev.length < 8) return send(res, 400, { error: "Try again." });
      const out = await rpc("tac_game_shoot", { p_ip: hash(ip), p_dev: hash("dev:" + dev) });
      return send(res, out.ok ? 200 : 400, out);
    }
    if (b.action === "claim") {
      if (b.website) return send(res, 200, { ok: true });
      const out = await rpc("tac_game_claim", { p_code: String(b.code || "").slice(0, 20), p_email: String(b.email || "").slice(0, 200), p_discord: String(b.discord || "").slice(0, 40) });
      return send(res, out.ok ? 200 : 400, out);
    }
    return send(res, 400, { error: "Unknown action." });
  } catch { return send(res, 502, { error: "Something went wrong. Try again." }); }
};
