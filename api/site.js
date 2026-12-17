// GET /api/site: the live schedule and deals for the homepage.
const { rpc, send } = require("./_lib.js");
module.exports = async (req, res) => {
  try {
    const out = await rpc("tac_site_get");
    send(res, 200, out || {}, { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=300" });
  } catch {
    send(res, 503, { error: "unavailable" }, { "Cache-Control": "no-store" });
  }
};
