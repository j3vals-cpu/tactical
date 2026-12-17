// Draws the "Live stream schedule" graphic from the saved schedule and deals, as a PNG.
// Same layout as the hand-made version: brand, title and deals on the left, the week on the right.
const fs = require("fs");
const path = require("path");

const font = (f) => fs.readFileSync(path.join(__dirname, "..", "fonts", f));
let FONTS = null, LOGO = null;
function assets() {
  if (!FONTS) {
    FONTS = [
      { name: "AB", data: font("ArchivoBlack-Regular.ttf"), weight: 400, style: "normal" },
      { name: "Inter", data: font("Inter-Medium.ttf"), weight: 500, style: "normal" },
      { name: "Inter", data: font("Inter-SemiBold.ttf"), weight: 600, style: "normal" },
      { name: "Inter", data: font("Inter-ExtraBold.ttf"), weight: 800, style: "normal" },
    ];
    LOGO = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", "assets", "logo.png")).toString("base64");
  }
}

// A tiny element builder for satori: h("div", style, ...children)
const h = (type, style, ...children) => {
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false && c !== "");
  return { type, props: { style: { display: "flex", ...style }, children: kids.length === 1 ? kids[0] : kids } };
};
const txt = (style, s) => ({ type: "span", props: { style, children: String(s) } });

const W = 1920, H = 1080;
const INK = "#F4F5F6", MUT = "#A9AFB6", DIM = "#5c636b", LINE = "#2c3036";
const SILVER = "linear-gradient(180deg,#F4F5F6 0%,#A6ACB3 55%,#D9DCE0 100%)";
const skew = (deg) => ({ transform: `skewX(${deg}deg)` });

function tree(d, logos = {}) {
  const days = (d.days || []).filter((x) => x.s && x.s.length);
  const many = days.length > 6;
  const deals = (d.deals || []).slice(0, 8);
  const code = (d.code || "TAC").toUpperCase();
  const foot = [d.week ? d.week.toUpperCase() : null, "PROVISIONAL", "SUBJECT TO CHANGE"].filter(Boolean).join("  ·  ");

  const slot = (s) => {
    const off = !!s.off;
    return h("div", { alignItems: "center", height: many ? 38 : 46 },
      txt({ width: 178, flexShrink: 0, fontFamily: "Inter", fontWeight: off ? 600 : 800, fontSize: 31, color: off ? DIM : INK }, s.t || ""),
      txt({ width: 248, flexShrink: 0, fontFamily: "Inter", fontWeight: 800, fontSize: 20, letterSpacing: 1.6, color: off ? DIM : MUT, textTransform: "uppercase" }, s.n || ""),
      off
        ? txt({ fontFamily: "Inter", fontWeight: 600, fontSize: 26, color: DIM, ...skew(-9) }, s.note || "No stream")
        : txt({ fontFamily: "Inter", fontWeight: 600, fontSize: 26, color: INK }, (s.who || []).join(", ")));
  };

  const left = h("div", { width: 640, flexShrink: 0, flexDirection: "column", height: "100%" },
    h("div", { alignItems: "center" },
      { type: "img", props: { src: LOGO, width: 84, height: 84, style: { borderRadius: 42 } } },
      h("div", { flexDirection: "column", marginLeft: 16, ...skew(-10) },
        txt({ fontFamily: "AB", fontSize: 25, lineHeight: 1, color: INK }, "TACTICAL"),
        txt({ fontFamily: "AB", fontSize: 25, lineHeight: 1, color: INK }, "CAPITAL")),
      h("div", { width: 9, height: 9, borderRadius: 5, background: "#E0303A", marginLeft: 18, boxShadow: "0 0 10px #E0303A" })),
    h("div", { flexDirection: "column", marginTop: 150, ...skew(-10) },
      txt({ fontFamily: "AB", fontSize: 108, lineHeight: 0.9, color: INK, marginLeft: 30 }, "LIVE"),
      txt({ fontFamily: "AB", fontSize: 108, lineHeight: 0.9, color: INK, marginLeft: 15 }, "STREAM"),
      txt({ fontFamily: "AB", fontSize: 108, lineHeight: 0.9, color: "transparent", backgroundImage: SILVER, backgroundClip: "text" }, "SCHEDULE")),
    txt({ fontFamily: "Inter", fontWeight: 800, fontSize: 15, letterSpacing: 3.2, color: "#8b9198", marginTop: 26 }, "ALL TIMES EST"),
    h("div", { flexDirection: "column", marginTop: "auto" },
      h("div", { alignItems: "center", marginBottom: 10 },
        txt({ fontFamily: "Inter", fontWeight: 800, fontSize: 15, letterSpacing: 3, color: MUT }, "PARTNER DEALS  ·  USE CODE"),
        txt({ fontFamily: "AB", fontSize: 26, color: "#0b0c0e", backgroundImage: "linear-gradient(180deg,#F4F5F6,#C3C8CE)", padding: "2px 16px", marginLeft: 14, letterSpacing: 2, ...skew(-10) }, code)),
      ...deals.map((x) => h("div", { justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${LINE}`, height: deals.length > 6 ? 40 : 49 },
        h("div", { alignItems: "center" },
          logos[x.n] ? { type: "img", props: { src: logos[x.n], width: 28, height: 28, style: { borderRadius: 6, marginRight: 12 } } } : null,
          txt({ fontFamily: "Inter", fontWeight: 600, fontSize: 23, color: INK }, x.n)),
        txt({ fontFamily: "Inter", fontWeight: 800, fontSize: 23, color: INK }, `${x.o}% off`)))));

  const right = h("div", { flexGrow: 1, flexShrink: 1, minWidth: 0, flexDirection: "column", height: "100%", overflow: "hidden" },
    h("div", { flexDirection: "column", flexGrow: 1, borderTop: `1px solid ${LINE}` },
      ...days.map((x) => h("div", { flexGrow: 1, alignItems: "center", borderBottom: `1px solid ${LINE}` },
        h("div", { width: 330, flexShrink: 0, ...skew(-10) },
          txt({ fontFamily: "AB", fontSize: many ? 38 : 44, color: x.d === "Sunday" ? "transparent" : INK, ...(x.d === "Sunday" ? { backgroundImage: "linear-gradient(180deg,#F4F5F6,#A6ACB3)", backgroundClip: "text" } : {}) }, x.d.toUpperCase())),
        h("div", { flexDirection: "column" }, ...x.s.map(slot))))),
    h("div", { justifyContent: "space-between", marginTop: 22 },
      txt({ fontFamily: "Inter", fontWeight: 800, fontSize: 14, letterSpacing: 2.8, color: "#6c737a" }, foot),
      txt({ fontFamily: "Inter", fontWeight: 800, fontSize: 14, letterSpacing: 2.8, color: INK }, "LINKS AT TACTICALCAPITAL.IO")));

  return h("div", { width: W, height: H, padding: "60px 36px 46px 70px", backgroundColor: "#08090a",
    backgroundImage: "radial-gradient(90% 55% at 85% 0%, #1b1e23 0%, #0b0c0e 60%, #08090a 100%)", gap: 75 }, left, right);
}

// Each firm's logo (from its website), fetched once per render; a slow or missing one is just left out.
function logoUrl(x) {
  let l = String(x.l || "").trim(), d = "";
  if (/^https:\/\/.+\.(png|jpe?g)(\?|$)/i.test(l)) return l;
  d = l.replace(/^https?:\/\//i, "").split("/")[0];
  if (!d && x.u) { try { d = new URL(x.u).hostname; } catch {} }
  d = d.replace(/^www\.|^next\.|^app\./i, "");
  return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(d) ? `https://www.google.com/s2/favicons?domain=${d}&sz=128` : "";
}
async function fetchLogos(deals) {
  const out = {};
  await Promise.all((deals || []).slice(0, 8).map(async (x) => {
    const u = logoUrl(x); if (!u) return;
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(2500) });
      const t = r.headers.get("content-type") || "";
      if (!r.ok || !/image\/(png|jpeg)/.test(t)) return;
      out[x.n] = `data:${t.split(";")[0]};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
    } catch {}
  }));
  return out;
}

async function schedulePng(data, width = 2560) {
  assets();
  const logos = await fetchLogos((data || {}).deals);
  const { default: satori } = await import("satori");
  const svg = await satori(tree(data || {}, logos), { width: W, height: H, fonts: FONTS });
  const { Resvg } = require("@resvg/resvg-js");
  return new Resvg(svg, { fitTo: { mode: "width", value: width }, font: { loadSystemFonts: false } }).render().asPng();
}

module.exports = { schedulePng };
