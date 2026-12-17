// /api/duck: the TAC Duck Race.
//   GET                               -> the race, every duck's number and name, and the finish order once it has started
//   POST {name, email}                -> get a duck (one per email; the same email gets its duck back)
const { rpc, send, readJson } = require("./_lib.js");
module.exports = async (req, res) => {
  try {
    if (req.method === "GET") {
      res.setHeader("Cache-Control", "public, max-age=2, s-maxage=2");
      return send(res, 200, await rpc("tac_duck_state", {}));
    }
    if (req.method !== "POST") return send(res, 405, { error: "Use GET or POST." });
    res.setHeader("Cache-Control", "no-store");
    let b; try { b = await readJson(req); } catch { return send(res, 413, { error: "Too big." }); }
    if (b.website) return send(res, 200, { ok: true, num: 0 });
    const args = { p_name: String(b.name || "").slice(0, 40), p_email: String(b.email || "").slice(0, 200), p_color: /^#[0-9a-f]{6}$/i.test(b.color || "") ? b.color : null };
    let out;
    try { out = await rpc("tac_duck_add", { ...args, p_marketing: b.marketing === true }); }
    catch { out = await rpc("tac_duck_add", args); } // database not updated for consent yet

    return send(res, out.ok ? 200 : 400, out);
  } catch { return send(res, 502, { error: "Something went wrong. Try again." }); }
};
