// GET /api/schedule-image: the schedule graphic for what's saved now (the admin page shows it as a preview).
const { rpc } = require("./_lib.js");
const { schedulePng } = require("./_card.js");
module.exports = async (req, res) => {
  try {
    const out = await rpc("tac_site_get");
    const png = Buffer.from(await schedulePng((out && out.data) || {}, Number(req.query && req.query.w) === 1280 ? 1280 : 2560));
    res.statusCode = 200;
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
    res.end(png);
  } catch {
    res.statusCode = 503; res.end("unavailable");
  }
};
