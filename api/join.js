// POST /api/join: the "join the free Discord" popup. Saves name + email to the list, hands back the invite.
const { rpc, send, readJson } = require("./_lib.js");
const INVITE = "https://discord.gg/tacticalcapital";
module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  res.setHeader("Cache-Control", "no-store");
  let b; try { b = await readJson(req); } catch { return send(res, 413, { error: "Too big." }); }
  if (b.website) return send(res, 200, { ok: true, invite: INVITE }); // a bot filled the hidden field
  const email = String(b.email || "").trim().slice(0, 200), name = String(b.name || "").trim().slice(0, 80);
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return send(res, 400, { error: "That email doesn't look right." });
  try {
    const out = await rpc("tac_lead_add", { p_name: name, p_email: email, p_source: String(b.source || "popup").slice(0, 40) });
    if (!out.ok) return send(res, 400, { error: out.error });
    return send(res, 200, { ok: true, invite: INVITE });
  } catch {
    return send(res, 200, { ok: true, invite: INVITE, saved: false }); // never block someone from joining
  }
};
