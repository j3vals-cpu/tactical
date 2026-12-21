// TAC giveaway games: the duck race and the wheel. Every viewer sees the same thing:
// the server draws the order when the host presses Start, and the animation is worked out from it.
(() => {
const $ = (i) => document.getElementById(i);
const Q = new URLSearchParams(location.search), STREAM = Q.has("stream"), PREVIEW = Q.has("preview");
if (STREAM) document.body.classList.add("stream");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const ordn = (n) => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || "th");
const clamp = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
const rnd = (x) => { const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

// ---------- settings ----------
const NOUN = { duck: "duck", dragon: "dragon", penguin: "penguin", frog: "frog", custom: "racer" };
const BASE = { duck: "#ffd23f", dragon: "#3fbf8f", penguin: "#d7262f", frog: "#5bd15b", custom: "#ffffff" };
const RAINBOW = ["#ff4a54", "#ff8a1f", "#ffd23f", "#5bd15b", "#2ec4d6", "#4a7dff", "#9b5cff", "#ff5fb0", "#f2f2f0", "#8b5a2b"];
const PICK = ["#ffd23f", "#ff4a54", "#ff8a1f", "#5bd15b", "#2ec4d6", "#4a7dff", "#9b5cff", "#ff5fb0", "#f2f2f0", "#222222"];
let S = null;
function cfg() {
  const s = Object.assign({}, (S && S.settings) || {});
  if (PREVIEW) for (const k of ["game", "theme", "racer", "colors", "img", "len", "spread", "chaos", "comeback"]) if (Q.has(k)) s[k] = Q.get(k);
  const racer = NOUN[s.racer] ? s.racer : "duck";
  return {
    game: (g => ["race", "wheel", "rumble", "pack"].includes(g) ? g : "race")(PREVIEW ? s.game : ((S && S.game) || s.game)),
    theme: THEMES[s.theme] ? s.theme : "night", racer, colors: ["classic", "rainbow", "player"].includes(s.colors) ? s.colors : "classic",
    img: /^https:\/\//.test(s.img || "") ? s.img : "",
    len: clamp(s.len, 10, 120, 30), spread: clamp(s.spread, 0, 100, 40), chaos: clamp(s.chaos, 0, 100, 50), comeback: clamp(s.comeback, 0, 100, 30),
  };
}
const SPIN = 9;
const tail = () => 2 + cfg().spread / 100 * 24;
const FINAL = 7;
// rumble length: about one knockout every 1.4s (never shorter than the length set in admin, never longer than 3 minutes)
const rumbleD = (c) => Math.max(c.len, Math.min(180, ((finish || ducks).length - 2) * 1.4));
const PACK = (n) => Math.min(n || ducks.length, 6) + 2, CARD = 2.3, TEAMD = 4.8;
const packLastStart = () => 1.6 + (Math.min(ducks.length, 6) - 1) * CARD + 2 * TEAMD;
const endT = () => { const c = cfg(); return c.game === "wheel" ? SPIN + 2 : c.game === "pack" ? packLastStart() + 6 : c.game === "rumble" ? rumbleD(c) + FINAL + 3 : c.len + tail(); };
const revealT = () => { const c = cfg(); return c.game === "wheel" ? SPIN + .4 : c.game === "pack" ? packLastStart() + 3.2 : c.game === "rumble" ? rumbleD(c) + FINAL + .8 : c.len + 1.5; };

// ---------- state ----------
let off = 0, ducks = [], byNum = new Map(), finish = null, rank = new Map(), startMs = null, replayAt = null, me = null, lastLoad = 0;
async function load() {
  if (PREVIEW) return;
  try {
    const t0 = Date.now(); const j = await fetch("/api/duck", { cache: "no-store" }).then((r) => r.json()); if (!j.ok) throw 0;
    off = new Date(j.now).getTime() - (t0 + Date.now()) / 2; apply(j);
  } catch (e) { if (!S) $("state").querySelector("span").textContent = "Can't load the race"; }
}
function apply(j) {
  S = j;
  ducks = j.ducks.map(([n, name, color]) => ({ n, name, color, lane: rnd(n * 7.13 + j.round), ph: rnd(n * 3.7) * 6.28, w1: .6 + rnd(n * 1.3) * .9, w2: 1.1 + rnd(n * 2.9) * 1.4, a: rnd(n * 5.1), form: rnd(n * 9.7 + j.run) * 2 - 1 }));
  byNum = new Map(ducks.map((d) => [d.n, d]));
  finish = j.finish || null; rank = new Map((finish || []).map((n, i) => [n, i]));
  startMs = j.started_at ? new Date(j.started_at).getTime() : null;
  try { me = JSON.parse(ls.get("tacDuck") || "null"); if (me && me.round !== j.round) me = null; } catch (e) { me = null; }
  const c = cfg(), pack = c.game === "pack", wheel = c.game === "wheel" || pack, rum = c.game === "rumble", noun = rum ? "wrestler" : NOUN[c.racer];
  $("title").textContent = j.title || "TAC Giveaway"; document.title = (j.title || "TAC Giveaway") + " · Tactical Capital";
  $("prize").innerHTML = j.prize ? `Prize: <b>${esc(j.prize)}</b>` : "";
  $("count").textContent = `${j.ducks.length.toLocaleString()} / ${j.max.toLocaleString()} ${wheel ? "entries" : noun + "s"}`;
  $("gH").textContent = pack ? "Get your card" : rum ? "Enter the rumble" : `Get your ${wheel ? "spot" : noun}`; $("fH").textContent = pack ? "Find your card" : rum ? "Find your wrestler" : `Find your ${wheel ? "spot" : noun}`; $("q").placeholder = "Search names or numbers";
  $("gS").textContent = pack ? "Free. One entry per email, up to 1,000. Your name goes on a card in the pack." : wheel ? "Free. One entry per email, up to 1,000. Your name goes on the wheel." : rum ? "Free. One wrestler per email, up to 1,000. Last one standing wins." : `Free. One ${noun} per email, up to 1,000. Name it something you'll spot on stream.`;
  $("nmL").textContent = pack ? "Name for your card" : wheel ? "Your name" : rum ? "Wrestler name" : `${noun[0].toUpperCase() + noun.slice(1)} name`;
  $("go").textContent = pack ? "Put me in the pack 🃏" : wheel ? "Put me on the wheel 🎡" : rum ? "Enter the rumble 🤼" : `Get my ${noun} ${{ duck: "🦆", dragon: "🐉", penguin: "🐧", frog: "🐸", custom: "🏁" }[c.racer]}`;
  $("waitH").textContent = pack ? "The pack is sealed" : wheel ? "The wheel is ready" : rum ? "The ring is ready" : `${noun[0].toUpperCase() + noun.slice(1)}s at the start`;
  $("swW").hidden = c.colors !== "player";
  const now = Date.now() + off;
  const phase = !startMs ? (j.open ? "open" : "closed") : (now < startMs ? "soon" : now < startMs + endT() * 1000 ? "racing" : "done");
  const st = $("state");
  st.className = "chip " + ({ open: "", closed: "closed", soon: "racing", racing: "racing", done: "closed" }[phase]);
  st.querySelector("span").textContent = { open: "Entries open", closed: "Entries closed", soon: "Starting now", racing: pack ? "Opening now" : wheel ? "Spinning now" : rum ? "Rumble on" : "Racing now", done: wheel ? "Spun" : rum ? "Rumble over" : "Race finished" }[phase];
  $("go").disabled = phase !== "open";
  $("waitTxt").textContent = j.open ? `It runs live on stream. Grab your free ${wheel ? "spot" : noun} below.` : "Entries are closed. It starts soon.";
  $("ttl").hidden = !STREAM;
  $("ttl").innerHTML = `${esc(j.title)}<small>${j.prize ? "Prize: " + esc(j.prize) + " · " : ""}${j.ducks.length.toLocaleString()} ${wheel ? "entries" : noun + "s"}${!startMs ? " · enter at tacticalcapital.io/giveaway" : ""}</small>`;
  showMine(); renderList();
}
setInterval(() => {
  if (PREVIEW) return;
  const now = Date.now() + off, need = startMs && !finish && now > startMs - 3000;
  if ((!startMs || now < startMs + endT() * 1000) && (need || Date.now() - lastLoad > 4000)) { lastLoad = Date.now(); load(); }
}, 500);

// ---------- race maths ----------
function prog(d, t) {
  const c = cfg(), r = rank.has(d.n) ? rank.get(d.n) : ducks.length, N = Math.max(1, ducks.length - 1), T = c.len + tail() * (r / N);
  if (t <= 0) return -.004 * d.a;
  const u = t / T;
  if (u >= 1) return 1 + Math.min(.12, (t - T) * .012);
  const A = .01 + c.chaos / 100 * .09;
  const wob = A * Math.sin(Math.PI * u) * (Math.sin(t * d.w1 * 30 / c.len + d.ph) * .65 + Math.sin(t * d.w2 * 30 / c.len + d.ph * 1.7) * .35);
  // comebacks: the eventual front runners start slow and surge late, others fade
  const top = r < Math.max(3, N * .04), form = top ? -Math.abs(d.form) * .9 - .1 : d.form;
  const cb = c.comeback / 100 * .22 * form * Math.sin(Math.PI * u) * (1 - u) * 1.6;
  const ease = u < .08 ? u * u / .16 : u - .04;
  return Math.min(.9995, Math.max(0, ease / .96 + wob + cb));
}

// ---------- looks ----------
const THEMES = {
  night: { sky: ["#05080d", "#0d1a12"], bank: "#0e2416", tree: ["#123221", "#0f2a1c"], water: ["#0a3554", "#062238"], wave: "rgba(170,215,240,.13)", fx: "snow", lane: "rgba(255,255,255,.12)", ink: "#cfe3ee" },
  day: { sky: ["#6fb9ef", "#c8e9ff"], bank: "#3f8f3a", tree: ["#2f6e2c", "#285f26"], water: ["#3aa7e0", "#1d6fa8"], wave: "rgba(255,255,255,.3)", fx: null, lane: "rgba(255,255,255,.3)", ink: "#0b2a40" },
  lava: { sky: ["#120303", "#2a0905"], bank: "#2b1410", rock: true, water: ["#ff6a14", "#8a1404"], wave: "rgba(255,230,140,.35)", fx: "ember", lane: "rgba(255,240,200,.25)", ink: "#ffd9a8" },
  ice: { sky: ["#0b1622", "#1d3346"], bank: "#e8f2f8", tree: ["#1d4a3a", "#173d30"], water: ["#a9dcf2", "#5aa3cc"], wave: "rgba(255,255,255,.55)", fx: "snow", lane: "rgba(10,40,70,.2)", ink: "#e8f2f8" },
  space: { sky: ["#03020a", "#0d0624"], bank: "#140c2e", rock: true, water: ["#22104a", "#08041a"], wave: "rgba(170,130,255,.28)", fx: "star", lane: "rgba(200,180,255,.18)", ink: "#d8ccff" },
};
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (x) => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; };
const sprites = new Map(); let customImg = null, customSrc = "";
function sprite(kind, col) {
  const key = kind + col; if (sprites.has(key)) return sprites.get(key);
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.scale(4, 4);
  const dark = shade(col, -.25), P = (f) => { g.beginPath(); f(); g.fill(); };
  g.fillStyle = "rgba(0,0,0,.25)"; P(() => g.ellipse(32, 53, 24, 5, 0, 0, 7));
  if (kind === "duck") {
    g.fillStyle = col; P(() => g.ellipse(30, 40, 22, 13, 0, 0, 7)); P(() => { g.moveTo(8, 36); g.quadraticCurveTo(2, 26, 10, 28); g.lineTo(14, 36); }); P(() => g.arc(44, 22, 11, 0, 7));
    g.fillStyle = dark; P(() => g.ellipse(26, 40, 12, 7, -.25, 0, 7));
    g.fillStyle = "#ff8a1f"; P(() => { g.moveTo(53, 20); g.quadraticCurveTo(64, 22, 62, 26); g.quadraticCurveTo(56, 28, 52, 26); });
    g.fillStyle = "#111"; P(() => g.arc(47, 19, 2.3, 0, 7));
  } else if (kind === "dragon") {
    g.fillStyle = dark; P(() => { g.moveTo(22, 30); g.lineTo(12, 8); g.lineTo(30, 22); g.lineTo(34, 30); }); // wing
    g.fillStyle = col; P(() => g.ellipse(28, 40, 18, 12, 0, 0, 7)); P(() => { g.moveTo(12, 40); g.quadraticCurveTo(0, 44, 2, 34); g.lineTo(14, 36); });
    P(() => g.ellipse(46, 26, 11, 9, -.2, 0, 7));
    g.fillStyle = "#f2e6c8"; P(() => { g.moveTo(42, 18); g.lineTo(40, 9); g.lineTo(46, 17); }); P(() => { g.moveTo(48, 17); g.lineTo(50, 8); g.lineTo(52, 18); });
    g.fillStyle = dark; for (const x of [18, 24, 30]) P(() => { g.moveTo(x - 3, 30); g.lineTo(x, 24); g.lineTo(x + 3, 30); });
    g.fillStyle = "#111"; P(() => g.arc(50, 24, 2.2, 0, 7)); g.fillStyle = dark; P(() => g.arc(56, 29, 1.2, 0, 7));
  } else if (kind === "penguin") {
    g.fillStyle = "#1b1d22"; P(() => g.ellipse(32, 36, 16, 20, 0, 0, 7));
    g.fillStyle = "#f4f4f2"; P(() => g.ellipse(35, 40, 10, 14, 0, 0, 7)); P(() => g.arc(38, 22, 6, 0, 7));
    g.fillStyle = col; P(() => { g.rect(21, 27, 23, 5); }); P(() => { g.rect(22, 30, 5, 10); });
    g.fillStyle = "#ff8a1f"; P(() => { g.moveTo(44, 22); g.lineTo(52, 24); g.lineTo(44, 26); });
    g.fillStyle = "#111"; P(() => g.arc(40, 20, 1.8, 0, 7));
  } else if (kind === "frog") {
    g.fillStyle = col; P(() => g.ellipse(32, 40, 22, 13, 0, 0, 7)); P(() => g.arc(24, 25, 7, 0, 7)); P(() => g.arc(40, 25, 7, 0, 7));
    g.fillStyle = "#fff"; P(() => g.arc(24, 24, 4.5, 0, 7)); P(() => g.arc(40, 24, 4.5, 0, 7));
    g.fillStyle = "#111"; P(() => g.arc(25, 24, 2.2, 0, 7)); P(() => g.arc(41, 24, 2.2, 0, 7));
    g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.arc(32, 38, 9, .3, Math.PI - .3); g.stroke();
  }
  sprites.set(key, c); return c;
}
function colorOf(d, c) {
  if (c.colors === "rainbow") return RAINBOW[d.n % RAINBOW.length];
  if (c.colors === "player" && /^#[0-9a-f]{6}$/i.test(d.color || "")) return d.color;
  return BASE[c.racer];
}
function drawRacer(c, d, x, y, s) {
  if (c.racer === "custom") {
    if (c.img !== customSrc) { customSrc = c.img; customImg = new Image(); customImg.crossOrigin = "anonymous"; customImg.src = c.img; }
    if (customImg && customImg.complete && customImg.naturalWidth) { cx.drawImage(customImg, x - s * .85, y - s * .9, s * 1.1, s * 1.1); return; }
    cx.drawImage(sprite("duck", BASE.duck), x - s * .85, y - s * .9, s * 1.1, s * 1.1); return;
  }
  cx.drawImage(sprite(c.racer, colorOf(d, c)), x - s * .85, y - s * .9, s * 1.1, s * 1.1);
}

// ---------- canvas ----------
const cv = $("cv"); let cx = cv.getContext("2d"); let W = 0, H = 0, dpr = 1;
function size() { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
new ResizeObserver(size).observe($("stage")); size();
const parts = Array.from({ length: 80 }, (_, i) => ({ x: rnd(i * 9.1), y: rnd(i * 4.3), s: .5 + rnd(i * 2.2) * 1.6, v: .02 + rnd(i * 7.7) * .04 }));
let cam = -.05;

function backdrop(th, top, bot, X, camv, V, tt) {
  const rh = bot - top;
  const sky = cx.createLinearGradient(0, 0, 0, top); sky.addColorStop(0, th.sky[0]); sky.addColorStop(1, th.sky[1]); cx.fillStyle = sky; cx.fillRect(0, 0, W, top);
  cx.fillStyle = th.bank; cx.fillRect(0, top - H * .05, W, H * .05);
  for (let k = Math.floor(camv * 60) - 1; k < Math.floor((camv + V) * 60) + 2; k++) {
    const x = X(k / 60 + rnd(k) * .008), h = H * (.06 + rnd(k * 3.3) * .07), b = top - H * .05;
    if (th.rock) { cx.fillStyle = k % 2 ? shade(th.bank, .12) : shade(th.bank, .05); cx.beginPath(); cx.moveTo(x - h * .7, b); cx.lineTo(x - h * .2, b - h * .6); cx.lineTo(x + h * .3, b - h * .45); cx.lineTo(x + h * .7, b); cx.fill(); }
    else { cx.fillStyle = th.tree[k % 3 ? 0 : 1]; cx.beginPath(); cx.moveTo(x, b - h); cx.lineTo(x - h * .42, b); cx.lineTo(x + h * .42, b); cx.fill(); }
  }
  const wat = cx.createLinearGradient(0, top, 0, bot); wat.addColorStop(0, th.water[0]); wat.addColorStop(1, th.water[1]); cx.fillStyle = wat; cx.fillRect(0, top, W, H - top);
  cx.strokeStyle = th.wave; cx.lineWidth = 1.5;
  for (let r = 0; r < 14; r++) { const y = top + rh * (r + .5) / 14; cx.beginPath(); for (let x = -20; x < W + 20; x += 24) { const wx = x + (camv * W / V) % 48; cx.lineTo(x, y + Math.sin(wx * .05 + r + tt * 1.6) * 3); } cx.stroke(); }
}
function particles(th, camv, V) {
  if (!th.fx) return;
  for (const f of parts) {
    if (th.fx === "snow") { f.y += f.v / 60; if (f.y > 1) f.y = 0; cx.fillStyle = "rgba(255,255,255,.75)"; }
    else if (th.fx === "ember") { f.y -= f.v / 50; if (f.y < 0) f.y = 1; cx.fillStyle = `rgba(255,${150 + (f.s * 50 | 0)},60,.85)`; }
    else { cx.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(performance.now() / 700 + f.x * 20))})`; }
    const x = ((f.x * W - (camv * W / V) * .3) % W + W) % W, y = th.fx === "star" ? f.y * H * .55 : f.y * H;
    cx.beginPath(); cx.arc(x, y, f.s, 0, 7); cx.fill();
  }
}

function frame() {
  requestAnimationFrame(frame);
  if (shown() !== wasShown) { wasShown = shown(); showMine(); renderList(); }
  if (!W) return;
  const c = cfg(), th = THEMES[c.theme], now = Date.now() + off, tt = performance.now() / 1000;
  let t = -1; if (replayAt !== null) t = (Date.now() - replayAt) / 1000; else if (startMs) t = (now - startMs) / 1000;
  const live = t >= 0 && !!finish;
  if (c.game === "wheel") drawWheel(c, th, t, live, tt); else if (c.game === "pack") drawPack(c, th, t, live, tt); else if (c.game === "rumble") drawRumble(c, th, t, live, tt); else drawRace(c, th, t, live, tt);
  // overlays
  $("ovWait").hidden = !!startMs || replayAt !== null;
  const cd = $("ovCd");
  if (t < 0 && t > -11 && (startMs || replayAt !== null)) { cd.hidden = false; $("cdN").textContent = Math.ceil(-t); $("cdN").className = "cd"; }
  else if (t >= 0 && t < 1.2 && c.game !== "wheel" && c.game !== "pack") { cd.hidden = false; $("cdN").textContent = c.game === "rumble" ? "FIGHT!" : "GO!"; $("cdN").className = "cd go"; }
  else cd.hidden = true;
  if (live && t > revealT()) showPod(c); else $("ovPod").hidden = true;
}

function drawRace(c, th, t, live, tt) {
  $("wn").hidden = true;
  const top = H * .2, bot = H * .95, rh = bot - top, V = .2;
  let lead = 0; const P = new Array(ducks.length);
  for (let i = 0; i < ducks.length; i++) { const p = live ? prog(ducks[i], t) : -.004 * ducks[i].a; P[i] = p; if (p > lead) lead = p; }
  const target = live ? Math.min(1.06 - V, Math.max(-.05, lead - V * .72)) : -.05; cam += (target - cam) * .08;
  const X = (p) => (p - cam) / V * W;
  backdrop(th, top, bot, X, cam, V, tt);
  cx.font = "800 13px Barlow,Arial"; cx.textAlign = "center";
  for (const m of [.25, .5, .75]) { const x = X(m); if (x > -50 && x < W + 50) { cx.fillStyle = th.lane; cx.fillRect(x - 1, top, 2, rh); cx.fillStyle = th.ink; cx.fillText(Math.round(m * 100) + "%", x, top - H * .065); } }
  const sx = X(0); if (sx > -20 && sx < W + 20) { cx.fillStyle = "rgba(255,255,255,.6)"; cx.fillRect(sx - 2, top, 4, rh); cx.fillStyle = th.ink; cx.fillText("START", sx, top - H * .065); }
  const fx = X(1);
  if (fx > -40 && fx < W + 40) {
    const q = Math.max(6, rh / 28); for (let i = 0; i * q < rh; i++) for (let j = 0; j < 3; j++) { cx.fillStyle = (i + j) % 2 ? "#fff" : "#111"; cx.fillRect(fx + j * q - q * 1.5, top + i * q, q, q); }
    cx.fillStyle = "#d7262f"; cx.fillRect(fx - 56, top - H * .11, 112, H * .05); cx.fillStyle = "#fff"; cx.font = "900 italic 16px Archivo,Arial"; cx.fillText("FINISH", fx, top - H * .075);
  }
  const base = Math.max(14, Math.min(46, H * .06)), ord = ducks.map((d, i) => i).sort((a, b) => ducks[a].lane - ducks[b].lane);
  const lr = live ? ducks.map((d, i) => i).sort((a, b) => P[b] - P[a]) : []; const lab = new Set(lr.slice(0, 5));
  let myI = -1; const yOf = (d, s) => top + rh * (.06 + d.lane * .86) + Math.sin(tt * 3 + d.ph) * s * .06;
  for (const i of ord) {
    const d = ducks[i], x = X(P[i]); if (me && me.num === d.n) myI = i; if (x < -60 || x > W + 60) continue;
    const s = base * (.75 + d.lane * .5), y = yOf(d, s);
    if (me && me.num === d.n) { cx.strokeStyle = "#fff"; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(x - s * .3, y - s * .35, s * .62, s * .5, 0, 0, 7); cx.stroke(); }
    drawRacer(c, d, x, y, s);
    if (s > 22 && c.racer !== "custom") { cx.fillStyle = "rgba(0,0,0,.65)"; cx.font = `800 ${Math.round(s * .28)}px Barlow,Arial`; cx.fillText(d.n, x - s * .34, y - s * .1); }
  }
  const tag = (i, col, fg) => { const d = ducks[i], x = X(P[i]); if (x < -60 || x > W + 60) return; const s = base * (.75 + d.lane * .5), y = yOf(d, s) - s * .95;
    cx.font = "800 13px Barlow,Arial"; const txt = `#${d.n} ${d.name}`, w = cx.measureText(txt).width + 14; cx.fillStyle = col; cx.fillRect(x - s * .3 - w / 2, y - 20, w, 20); cx.fillStyle = fg; cx.fillText(txt, x - s * .3, y - 6); };
  for (const i of lab) tag(i, "#ffd23f", "#111"); if (myI >= 0) tag(myI, "#d7262f", "#fff");
  particles(th, cam, V);
  const lb = $("lb");
  if (live && t < c.len + 3) {
    lb.hidden = false;
    let h = "<b>LEADING</b>" + lr.slice(0, 5).map((i, k) => `<div class="${me && me.num === ducks[i].n ? "me" : ""}"><span>${k + 1}</span><span>#${ducks[i].n} ${esc(ducks[i].name)}</span></div>`).join("");
    if (myI >= 0) { const pos = lr.indexOf(myI) + 1; if (pos > 5) h += `<div class="you">You: ${ordn(pos)}</div>`; }
    lb.innerHTML = h;
  } else lb.hidden = true;
}

// ---------- the wheel ----------
const ease = (u) => 1 - Math.pow(1 - u, 4);
function wheelAngle(t, N, wi, jit) {
  if (t < 0 || wi < 0) return t * .25;
  const seg = Math.PI * 2 / N; let fin = -Math.PI / 2 - (wi + .5 + jit) * seg; while (fin < Math.PI * 16) fin += Math.PI * 2;
  return fin * ease(Math.min(1, t / SPIN));
}
function drawWheel(c, th, t, live, tt) {
  $("lb").hidden = true;
  const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, th.sky[0]); sky.addColorStop(1, th.water[1]); cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
  particles(th, 0, 1);
  const list = ducks.slice().sort((a, b) => a.n - b.n), N = Math.max(1, list.length);
  const wi = live && finish ? list.findIndex((d) => d.n === finish[0]) : -1, jit = finish ? (rnd(finish[0] * 3.1) - .5) * .7 : 0;
  const ang = wheelAngle(t, N, wi, jit), R = Math.min(W, H) * .4, cxw = W / 2, cyw = H * .54, seg = Math.PI * 2 / N;
  cx.save(); cx.translate(cxw, cyw);
  cx.fillStyle = "rgba(0,0,0,.4)"; cx.beginPath(); cx.arc(6, 10, R + 8, 0, 7); cx.fill();
  for (let i = 0; i < N; i++) {
    const a0 = ang + i * seg, d = list[i];
    cx.fillStyle = d ? (c.colors === "player" && d.color ? d.color : RAINBOW[i % RAINBOW.length]) : "#333";
    if (d && me && me.num === d.n) cx.fillStyle = "#ffffff";
    cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, R, a0, a0 + seg + .002); cx.closePath(); cx.fill();
    if (N <= 60 && d) { cx.save(); cx.rotate(a0 + seg / 2); cx.fillStyle = "#111"; cx.font = `800 ${Math.max(10, Math.min(18, seg * R * .55))}px Barlow,Arial`; cx.textAlign = "right"; cx.fillText(d.name.slice(0, 16), R - 12, 5); cx.restore(); }
  }
  cx.lineWidth = 6; cx.strokeStyle = "#f2f2f0"; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.stroke();
  cx.fillStyle = "#0b0b0c"; cx.beginPath(); cx.arc(0, 0, R * .16, 0, 7); cx.fill(); cx.strokeStyle = "#d7262f"; cx.lineWidth = 4; cx.stroke();
  cx.fillStyle = "#fff"; cx.font = `900 italic ${Math.round(R * .09)}px Archivo,Arial`; cx.textAlign = "center"; cx.fillText("TAC", 0, R * .03);
  cx.restore();
  cx.fillStyle = "#d7262f"; cx.beginPath(); cx.moveTo(cxw - 16, cyw - R - 22); cx.lineTo(cxw + 16, cyw - R - 22); cx.lineTo(cxw, cyw - R + 8); cx.closePath(); cx.fill(); cx.strokeStyle = "#fff"; cx.lineWidth = 2; cx.stroke();
  // who's under the pointer
  const wn = $("wn");
  if (N > 1 && (live || replayAt !== null) && t >= 0) {
    let a = (-Math.PI / 2 - ang) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; const d = list[Math.floor(a / seg) % N];
    wn.hidden = false; wn.textContent = d ? `#${d.n} ${d.name}` : "";
  } else wn.hidden = true;
}

// ---------- the rumble ----------
// Elimination order is the finish order backwards. Up to CAP fight at once; one comes in as one goes out.
// The final two fight a 1v1 showdown and the runner-up is thrown out last.
let plan = null, planKey = "";
function rumblePlan(c) {
  const key = (finish || []).join(",") + "|" + rumbleD(c) + "|" + (W < 700); if (planKey === key) return plan; planKey = key;
  if (!finish || finish.length < 2) return plan = null;
  const N = finish.length, D = rumbleD(c), L = finish.slice().reverse(), CAP = Math.min(N, W < 700 ? 12 : 20), m = new Map();
  L.forEach((n, j) => {
    const out = j < N - 2 ? D * (j + 1) / (N - 1) : j === N - 2 ? D + FINAL - .6 : Infinity;
    let inn = j < CAP ? 0 : D * (j - CAP + 1) / (N - 1) + .15;
    if (j >= N - 2 && N > CAP) inn = rnd(n * 4.4) * D * .3; // the final two came in early and survived
    m.set(n, { n, inn, out, j });
  });
  return plan = { N, D, m, order: L };
}
const SKIN = ["#f1d3b8", "#e0b48e", "#c68b5f", "#9a6440", "#6b4128"];
function wrestler(col, skin, s, pose, flip) {
  // an original little wrestler: head, singlet, arms, boots
  cx.save(); cx.scale(flip ? -1 : 1, 1);
  cx.fillStyle = "rgba(0,0,0,.3)"; cx.beginPath(); cx.ellipse(0, s * .52, s * .38, s * .1, 0, 0, 7); cx.fill();
  cx.strokeStyle = skin; cx.lineCap = "round"; cx.lineWidth = s * .13;
  const up = pose === "win" ? -1 : pose === "punch" ? .2 : .55;
  cx.beginPath(); cx.moveTo(-s * .2, -s * .05); cx.lineTo(-s * .36, s * (up < 0 ? -.45 : .12)); cx.moveTo(s * .2, -s * .05); cx.lineTo(pose === "punch" ? s * .55 : s * .36, s * (up < 0 ? -.45 : pose === "punch" ? -.05 : .12)); cx.stroke();
  cx.fillStyle = col; cx.beginPath(); cx.roundRect(-s * .22, -s * .15, s * .44, s * .5, s * .12); cx.fill();
  cx.fillStyle = "#111"; cx.fillRect(-s * .2, s * .38, s * .16, s * .12); cx.fillRect(s * .04, s * .38, s * .16, s * .12);
  cx.fillStyle = skin; cx.beginPath(); cx.arc(0, -s * .32, s * .17, 0, 7); cx.fill();
  cx.fillStyle = "#111"; cx.fillRect(-s * .17, -s * .36, s * .34, s * .05);
  cx.restore();
}
function drawRumble(c, th, t, live, tt) {
  const P = live ? rumblePlan(c) : null, mob = W < 700;
  const bg = cx.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, Math.max(W, H) * .7); bg.addColorStop(0, shade(th.water[1], .05)); bg.addColorStop(1, th.sky[0]); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
  // crowd
  for (let i = 0; i < 260; i++) { const a = rnd(i * 1.7) * Math.PI * 2, r = .43 + rnd(i * 2.3) * .1, x = W / 2 + Math.cos(a) * W * r * 1.05, y = H * .55 + Math.sin(a) * H * r * .95;
    cx.fillStyle = (rnd(i + Math.floor(tt * 2)) > .985) ? "#fff" : `hsla(${rnd(i) * 360},20%,${25 + rnd(i * 3) * 20}%,.9)`; cx.beginPath(); cx.arc(x, y, 3 + rnd(i * 5) * 2, 0, 7); cx.fill(); }
  const side = Math.min(W * (mob ? .86 : .6), H * .74), x0 = W / 2 - side / 2, y0 = H * .58 - side * .4, sy = .8;
  const RX = (x) => x0 + x * side, RY = (y) => y0 + y * side * sy;
  cx.fillStyle = "#1a1c20"; cx.fillRect(x0 - 18, y0 - 18, side + 36, side * sy + 36);
  cx.fillStyle = shade(th.water[0], -.35); cx.fillRect(x0, y0, side, side * sy);
  cx.strokeStyle = "rgba(255,255,255,.08)"; cx.lineWidth = 2; cx.strokeRect(x0 + side * .06, y0 + side * .06 * sy, side * .88, side * .88 * sy);
  cx.fillStyle = "rgba(255,255,255,.12)"; cx.font = `900 italic ${Math.round(side * .16)}px Archivo,Arial`; cx.textAlign = "center"; cx.fillText("TAC", W / 2, y0 + side * sy * .58);
  for (const [k, col] of [[4, "#d7262f"], [9, "#f2f2f0"], [14, "#d7262f"]]) { cx.strokeStyle = col; cx.lineWidth = 2.5; cx.strokeRect(x0 - k, y0 - k, side + 2 * k, side * sy + 2 * k); }
  for (const [px, py] of [[x0 - 14, y0 - 14], [x0 + side + 14, y0 - 14], [x0 - 14, y0 + side * sy + 14], [x0 + side + 14, y0 + side * sy + 14]]) { cx.fillStyle = "#c7cbd0"; cx.beginPath(); cx.arc(px, py, 7, 0, 7); cx.fill(); }
  const s = Math.max(18, Math.min(52, side / (mob ? 9 : 9.5)));
  const lb = $("lb"), wn = $("wn");
  if (!P || t < 0) { lb.hidden = true; wn.hidden = true;
    const n = Math.min(ducks.length, mob ? 12 : 20);
    for (let i = 0; i < n; i++) { const d = ducks[i], x = RX(.12 + (i % 5) * .19), y = RY(.15 + Math.floor(i / 5) * .22) + Math.sin(tt * 2 + i) * 2; cx.save(); cx.translate(x, y); wrestler(c.colors === "player" && d.color ? d.color : RAINBOW[d.n % 10], SKIN[d.n % 5], s, "", i % 2); cx.restore(); }
    return; }
  const finalOn = t >= P.D, inRing = [];
  for (const d of ducks) { const f = P.m.get(d.n); if (!f) continue; if (t >= f.inn && t < f.out + 1.3) inRing.push([d, f]); }
  const colOf = (d) => c.colors === "player" && d.color ? d.color : c.colors === "classic" ? (d.n % 2 ? "#d7262f" : "#c7cbd0") : RAINBOW[d.n % 10];
  const posOf = (d, f, t) => {
    if (finalOn && f.j >= P.N - 2) { const a = f.j === P.N - 1 ? -1 : 1, k = t - P.D, near = .5 + a * (.17 - .1 * Math.max(0, Math.sin(k * 4)));
      return [near, .5 + Math.sin(k * 2 + a) * .05]; }
    return [.5 + .36 * Math.sin(t * .55 * (d.w1 + .3) + d.ph), .5 + .34 * Math.sin(t * .45 * (d.w2 + .2) + d.ph * 1.3)];
  };
  // pair them up to brawl. Each pair gets its own patch of the ring, partners last a while,
  // and everything eases with real time so nothing snaps.
  const now = performance.now() / 1000, dt = Math.min(.05, Math.max(.001, now - (window.__rlt || now))); window.__rlt = now;
  const ease = 1 - Math.exp(-dt * 3.2);
  const active = inRing.filter(([d, f]) => t < f.out), epoch = Math.floor(t / 6);
  const keyed = active.map(([d, f]) => [rnd(d.n * 1.37 + epoch * 7.1), d, f]).sort((p, q) => p[0] - q[0]);
  const pairs = Math.ceil(keyed.length / 2), cols = Math.max(1, Math.ceil(Math.sqrt(pairs * 1.4))), rows = Math.max(1, Math.ceil(pairs / cols));
  const want = new Map(), hits = [];
  for (let k = 0, slot = 0; k < keyed.length; k += 2, slot++) {
    const A = keyed[k], B = keyed[k + 1], cxs = .14 + .72 * ((slot % cols) + .5) / cols, cys = .16 + .68 * (Math.floor(slot / cols) + .5) / rows;
    const seed = rnd((A[1].n + (B ? B[1].n : 0)) * 3.3 + epoch);
    let mx = cxs + Math.sin(t * .35 + seed * 6.2) * .04, my = cys + Math.cos(t * .3 + seed * 5.1) * .035;
    if (!B) { want.set(A[1].n, { x: mx, y: my, lunge: 0 }); continue; }
    const [, da, fa] = A, [, db, fb] = B;
    if (finalOn) { mx = .5; my = .52; }
    const ph = t * (finalOn ? 2.4 : 1.9) + seed * 6.28;
    // smooth punches: each fighter's fist goes out and back on a curve, alternating
    let la = Math.pow(Math.max(0, Math.sin(ph)), 3), lb2 = Math.pow(Math.max(0, Math.sin(ph + Math.PI)), 3);
    const aOut = fa.out - t, bOut = fb.out - t;
    if (bOut > 0 && bOut < .6) { la = Math.max(la, 1 - bOut / .6); lb2 = 0; }
    if (aOut > 0 && aOut < .6) { lb2 = Math.max(lb2, 1 - aOut / .6); la = 0; }
    const gap = finalOn ? .13 : .052;
    want.set(da.n, { x: mx - gap + la * .014 - lb2 * .01, y: my, lunge: la, face: 1 });
    want.set(db.n, { x: mx + gap - lb2 * .014 + la * .01, y: my, lunge: lb2, face: -1 });
    const peak = Math.max(la, lb2); if (peak > .75) hits.push({ x: mx + (la > lb2 ? .02 : -.02), y: my, a: (peak - .75) / .25, big: finalOn || (aOut > 0 && aOut < .6) || (bOut > 0 && bOut < .6) });
  }
  window.__rpos = window.__rpos || new Map(); const RP = window.__rpos; if (t < .05) RP.clear();
  const drawList = [];
  for (const [d, f] of inRing) {
    const w = want.get(d.n); let cur = RP.get(d.n);
    if (!cur) { cur = { x: w ? w.x : .5, y: 1.15, face: 1, lunge: 0 }; RP.set(d.n, cur); }
    if (w && t < f.out) {
      const k = t < f.inn + 1.4 ? ease * .6 : ease; let mvx = (w.x - cur.x) * k, mvy = (w.y - cur.y) * k;
      const cap = (finalOn ? .35 : .24) * dt * (t < f.inn + 1.4 ? 2.2 : 1), len = Math.hypot(mvx, mvy); if (len > cap) { mvx *= cap / len; mvy *= cap / len; } // walking speed, never a zip
      cur.x += mvx; cur.y += mvy;
      cur.lunge += (w.lunge - cur.lunge) * Math.min(1, dt * 14); if (w.face) cur.face = w.face;
    }
    let x = cur.x, y = cur.y, z = 0, rot = 0, a = 1;
    if (t >= f.out) {
      if (cur.fx === undefined) { const dx = x - .5, dy = y - .5, l = Math.hypot(dx, dy) || 1; cur.fx = dx / l; cur.fy = dy / l; cur.ox = x; cur.oy = y; }
      const u = Math.min(1, (t - f.out) / 1.2), e = 1 - Math.pow(1 - u, 2); x = cur.ox + cur.fx * e * .8; y = cur.oy + cur.fy * e * .8; z = Math.sin(Math.PI * u) * .28; rot = e * 6 * (cur.face || 1); a = Math.max(0, 1 - u);
    }
    drawList.push({ d, f, x, y, z, rot, a, face: cur.face, pose: t < f.out && cur.lunge > .45 ? "punch" : "", bob: Math.sin(t * 5 + d.ph) * .004 });
  }
  drawList.sort((p, q) => p.y - q.y);
  const big = finalOn ? 1.9 : 1;
  for (const o of drawList) {
    const X = RX(o.x), Y = RY(o.y + (o.bob || 0)) - o.z * side, isMe = me && me.num === o.d.n, sz = s * big;
    cx.save(); cx.globalAlpha = o.a; cx.translate(X, Y); cx.rotate(o.rot);
    if (isMe) { cx.strokeStyle = "#fff"; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(0, sz * .5, sz * .45, sz * .14, 0, 0, 7); cx.stroke(); }
    const winPose = finalOn && t > P.D + FINAL - .2 && o.f.j === P.N - 1;
    wrestler(colOf(o.d), SKIN[o.d.n % 5], sz, winPose ? "win" : o.pose, o.face < 0);
    cx.restore();
    if ((inRing.length <= 14 || finalOn || isMe) && o.a > .5) { cx.font = `800 ${finalOn ? 16 : 11}px Barlow,Arial`; cx.textAlign = "center"; const txt = `#${o.d.n} ${o.d.name}`, w = cx.measureText(txt).width + 10;
      cx.fillStyle = isMe ? "#d7262f" : "rgba(8,10,12,.75)"; cx.fillRect(X - w / 2, Y + sz * .58, w, finalOn ? 20 : 15); cx.fillStyle = "#fff"; cx.fillText(txt, X, Y + sz * .58 + (finalOn ? 15 : 11)); }
  }
  // hit sparks
  for (const h of hits) { const X = RX(h.x), Y = RY(h.y) - s * big * .25, r = (h.big ? 1.6 : 1) * s * big * .32 * (.7 + .3 * h.a);
    cx.save(); cx.globalAlpha = Math.min(1, h.a * 1.4); cx.fillStyle = h.big ? "#ffd23f" : "rgba(255,230,120,.9)"; cx.beginPath();
    for (let k = 0; k < 16; k++) { const ang = k / 16 * Math.PI * 2, rr = k % 2 ? r * .45 : r; cx.lineTo(X + Math.cos(ang) * rr, Y + Math.sin(ang) * rr); } cx.closePath(); cx.fill();
    if (h.big || inRing.length <= 10) { cx.fillStyle = "#d7262f"; cx.font = `900 italic ${Math.round(r * .55)}px Archivo,Arial`; cx.textAlign = "center"; cx.fillText(["POW!", "BAM!", "WHAM!", "BOOM!"][Math.floor(h.x * 97 + h.y * 31) % 4], X, Y + r * .2); } cx.restore(); }
  // banner and feed
  if (finalOn || t > P.D - 1.2) { const a = byNum.get(finish[0]), b = byNum.get(finish[1]); wn.hidden = false; wn.textContent = a && b ? `FINAL SHOWDOWN · ${b.name} vs ${a.name}` : "FINAL SHOWDOWN"; } else wn.hidden = true;
  if (t < P.D + FINAL + .5) {
    const gone = P.order.filter((n) => P.m.get(n).out <= t), left = P.N - gone.length;
    let h = `<b>${finalOn ? "FINAL TWO" : `IN THE RING ${drawList.filter((o) => t < o.f.out).length} · LEFT ${left.toLocaleString()}`}</b>`;
    h += gone.slice(-5).reverse().map((n) => { const d = byNum.get(n); return d ? `<div class="${me && me.num === n ? "me" : ""}"><span>❌</span><span>#${d.n} ${esc(d.name)}</span></div>` : ""; }).join("");
    if (me && P.m.has(me.num)) { const f = P.m.get(me.num); if (f.out <= t && f.j < P.N - 1) h += `<div class="you">You're out: ${ordn(P.N - f.j)}</div>`; else if (t >= f.inn) h += `<div class="you">You're still in!</div>`; else h += `<div class="you">Waiting to come in…</div>`; }
    lb.hidden = false; lb.innerHTML = h;
  } else lb.hidden = true;
}

// ---------- the card pack ----------
// Up to 8 entrants' cards come out of a sealed pack one by one. The last one is the secret rare: the winner.
const MOVES = ["Diamond Hands", "Rug Pull", "Touch Grass", "Revenge Trade", "Buy The Top", "Sell The Bottom", "Ratio", "No Cap", "Main Character Energy", "Liquidity Grab", "FOMO Slam", "Paper Hands Slap", "Stop Hunt", "Delulu Long", "Skill Issue", "It's Giving Breakout", "Lowkey Scalp", "Cope", "Hopium Overdose", "Margin Call", "Doom Scroll", "Rizz Bounce", "Send It", "Big Back Bid", "Fumble The Bag", "Aura Farm"];
const FX = ["Flip a coin. If heads, your opponent blows their account.", "Does 10 more damage for each red candle this week.", "Your opponent has to touch grass for 1 turn.", "Does nothing, but you feel amazing.", "Discard your stop loss. Trust the process.", "Double damage during the NYAM open.", "Your opponent is now down bad.", "Heal 30. Go outside.", "Both players lose 50. Nobody learns anything.", "Your opponent's chart is now giving bearish.", "Your opponent must post their PnL.", "Lose 20 aura. Worth it."];
const FLAVOR = ["Has never once followed their trading plan.", "Calls every pump after it happens.", "Thinks support is a personality trait.", "Was \u201cjust watching\u201d and took 14 trades.", "Says \u201cwe're so back\u201d every 20 minutes.", "Risk management? Never heard of her.", "Their stop loss is in another time zone.", "Professional chart stalker. Unpaid.", "Main character of the Discord.", "Deeply unserious. Weirdly profitable.", "Screenshots wins, deletes losses.", "Bought the dip. It kept dipping."];
const TYPES = [["⚡", "#ffd23f"], ["🔥", "#ff6a3d"], ["💧", "#3aa7e0"], ["🍃", "#5bd15b"], ["🌑", "#9b5cff"], ["💎", "#2ec4d6"], ["🔮", "#b06cff"]];
function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect(x, y, w, h, r); }
function wrapText(text, x, y, maxW, lh) { const words = text.split(" "); let line = ""; for (const w of words) { const t2 = line ? line + " " + w : w; if (cx.measureText(t2).width > maxW && line) { cx.fillText(line, x, y); line = w; y += lh; } else line = t2; } cx.fillText(line, x, y); }
function drawCard(d, x, y, w, holo, c, tt, back) {
  const h = w * 1.4, r = w * .05, sd = d.n * 7.7;
  cx.save(); cx.shadowColor = "rgba(0,0,0,.55)"; cx.shadowBlur = w * .08; cx.shadowOffsetY = w * .03;
  if (back) { rr(x, y, w, h, r); cx.fillStyle = "#14161a"; cx.fill(); cx.shadowColor = "transparent"; cx.lineWidth = w * .04;
    if (d.legend) { const gg = cx.createConicGradient(tt * 2, x + w / 2, y + h / 2); ["#ff4a54", "#ffd23f", "#5bd15b", "#2ec4d6", "#b06cff", "#ff4a54"].forEach((c3, i, a) => gg.addColorStop(i / (a.length - 1), c3)); cx.strokeStyle = gg; cx.lineWidth = w * .06; cx.shadowColor = `hsl(${(tt * 200) % 360},100%,60%)`; cx.shadowBlur = w * .35; }
    else if (d.team) { const gg = cx.createLinearGradient(x, y, x + w, y + h); ["#8a6a1c", "#f7e08a", "#b8892a", "#fff2b8", "#8a6a1c"].forEach((c3, i) => gg.addColorStop((i / 4 + tt * .3) % 1, c3)); cx.strokeStyle = gg; cx.shadowColor = "#ffd23f"; cx.shadowBlur = w * .25; } else cx.strokeStyle = "#c7cbd0"; cx.stroke(); cx.shadowColor = "transparent";
    cx.drawImage(SPRITE_LOGO(), x + w * .2, y + h / 2 - w * .3, w * .6, w * .6); cx.restore(); return; }
  const [ti, tc] = d.type ? TYPES.find((x) => x[0] === d.type) || TYPES[0] : TYPES[Math.floor(rnd(sd) * TYPES.length)];
  const T = !!d.team, INK = T ? "#ffffff" : "#111", SUB = T ? "#e9d9a0" : "#333";
  const LG = !!d.legend;
  rr(x, y, w, h, r); if (LG) { const gg = cx.createConicGradient(tt * .8, x + w / 2, y + h / 2); ["#ff4a54", "#ffd23f", "#5bd15b", "#2ec4d6", "#4a7dff", "#b06cff", "#ff5fb0", "#ff4a54"].forEach((c3, i, a) => gg.addColorStop(i / (a.length - 1), c3)); cx.fillStyle = gg; }
  else if (T) { const gg = cx.createLinearGradient(x, y, x + w, y + h); ["#8a6a1c", "#f7e08a", "#b8892a", "#fff2b8", "#8a6a1c"].forEach((c3, i) => gg.addColorStop(i / 4, c3)); cx.fillStyle = gg; } else cx.fillStyle = holo ? "#f3d36a" : "#e8e2c8"; cx.fill(); cx.shadowColor = "transparent";
  rr(x + w * .04, y + w * .04, w * .92, h - w * .08, r * .7); const g = cx.createLinearGradient(x, y, x + w * .3, y + h);
  if (LG) { g.addColorStop(0, "#120a24"); g.addColorStop(.5, "#05060c"); g.addColorStop(1, "#1a0612"); } else if (T) { g.addColorStop(0, "#1b1d24"); g.addColorStop(1, "#0b0c10"); } else { g.addColorStop(0, shade(tc, .55)); g.addColorStop(1, shade(tc, .2)); } cx.fillStyle = g; cx.fill();
  if (LG) { cx.save(); rr(x + w * .04, y + w * .04, w * .92, h - w * .08, r * .7); cx.clip(); for (let k = 0; k < 40; k++) { const a = .12 + .35 * Math.abs(Math.sin(tt * 1.7 + k)); cx.fillStyle = `rgba(255,255,255,${a})`; cx.beginPath(); cx.arc(x + rnd(k * 7.3 + 1) * w, y + rnd(k * 3.9 + 2) * h, w * (.002 + rnd(k) * .004), 0, 7); cx.fill(); } cx.restore(); }
  // name and HP
  cx.fillStyle = INK; cx.textAlign = "left"; if (LG) cx.fillStyle = "#ffd23f"; let nf = w * .075; cx.font = `800 ${nf}px Barlow,Arial`; const nm = d.name.slice(0, 20);
  while (cx.measureText(nm).width > w * .42 && nf > w * .04) { nf -= .5; cx.font = `800 ${nf}px Barlow,Arial`; } cx.fillText(nm, x + w * .08, y + w * .14);
  cx.fillStyle = INK; cx.textAlign = "right"; cx.font = `900 ${w * .07}px Barlow,Arial`; cx.fillText(`HP ${d.hp || 60 + Math.floor(rnd(sd * 2) * 15) * 10} ${ti}`, x + w * .92, y + w * .14);
  // art window
  const ax = x + w * .08, ay = y + w * .19, aw = w * .84, ah = w * .56;
  rr(ax, ay, aw, ah, 4); const ag = cx.createRadialGradient(ax + aw / 2, ay + ah / 2, 2, ax + aw / 2, ay + ah / 2, aw * .7); ag.addColorStop(0, "#fff"); ag.addColorStop(1, shade(tc, -.1)); cx.fillStyle = ag; cx.fill();
  cx.lineWidth = w * (T ? .022 : .015); if (LG) { const bg2 = cx.createLinearGradient(ax, ay, ax + aw, ay + ah); ["#ff4a54", "#ffd23f", "#2ec4d6", "#b06cff"].forEach((c3, i) => bg2.addColorStop(i / 3, c3)); cx.strokeStyle = bg2; } else cx.strokeStyle = T ? "#f3d36a" : "#b8a25a"; cx.stroke();
  const kind = d.art || ["duck", "dragon", "penguin", "frog"][Math.floor(rnd(sd * 3) * 4)], acol = d.artColor || colorOf(d, Object.assign({}, c, { racer: "duck", colors: c.colors === "classic" ? "rainbow" : c.colors }));
  const art = window.TAC_ART && ((d.team && window.TAC_ART.team(d.name)) || window.TAC_ART.species(kind, acol));
  cx.save(); rr(ax, ay, aw, ah, 4); cx.clip();
  if (art && art.complete && art.naturalWidth) cx.drawImage(art, ax + (aw - ah * 1.02) / 2, ay - ah * .02, ah * 1.02, ah * 1.02);
  else cx.drawImage(sprite(kind, acol), ax + aw * .2, ay + ah * .02, ah * .95, ah * .95);
  cx.restore();
  cx.fillStyle = SUB; cx.textAlign = "center"; cx.font = `italic 700 ${w * .038}px Barlow,Arial`; cx.fillText(`${LG ? "TAC Legend" : d.team ? "TAC Team" : "No. " + String(d.n).padStart(3, "0")}  ·  Certified ${d.title || ["Degen", "Scalper", "Swing Lord", "Bagholder", "Chart Goblin", "Liquidity Provider"][Math.floor(rnd(sd * 4) * 6)]}`, x + w / 2, ay + ah + w * .055);
  // two moves
  const m1 = MOVES[Math.floor(rnd(sd * 5) * MOVES.length)], m2 = MOVES[Math.floor(rnd(sd * 6 + 1) * MOVES.length)], fx = FX[Math.floor(rnd(sd * 7) * FX.length)];
  let my = ay + ah + w * .14; cx.textAlign = "left";
  for (const [m, dmg, txt] of d.moves || [[m1, (1 + Math.floor(rnd(sd * 8) * 6)) * 10, ""], [m2 === m1 ? "Panic Sell" : m2, (5 + Math.floor(rnd(sd * 9) * 10)) * 10, fx]]) {
    cx.fillStyle = INK; let fs = w * .068; cx.font = `800 ${fs}px Barlow,Arial`; const label = ti.repeat(txt ? 2 : 1) + " " + m;
    while (cx.measureText(label).width > w * .66 && fs > w * .045) { fs -= .5; cx.font = `800 ${fs}px Barlow,Arial`; }
    cx.fillText(label, x + w * .08, my); cx.font = `800 ${w * .068}px Barlow,Arial`;
    cx.textAlign = "right"; cx.fillText(dmg + (txt ? "+" : ""), x + w * .92, my); cx.textAlign = "left";
    if (txt) { cx.font = `500 ${w * .042}px Barlow,Arial`; cx.fillStyle = T ? "#d8dbe0" : "#222"; wrapText(txt, x + w * .08, my + w * .06, w * .84, w * .05); my += w * .1; }
    my += w * .11;
  }
  cx.fillStyle = T ? "#bfb28a" : "#444"; cx.font = `italic 500 ${w * .038}px Barlow,Arial`; wrapText(d.flavor || FLAVOR[Math.floor(rnd(sd * 10) * FLAVOR.length)], x + w * .08, y + h - w * .16, w * .84, w * .045);
  cx.textAlign = "right"; cx.font = `700 ${w * .034}px Barlow,Arial`; cx.fillStyle = T ? "#f3d36a" : "#555"; cx.fillText(LG ? "★★★ LEGENDARY · TAC 2026" : d.team ? "★ TEAM HOLO · TAC 2026" : holo ? "★ SECRET RARE · TAC 2026" : ["●", "◆", "★"][Math.floor(rnd(sd * 11) * 3)] + " TAC 2026", x + w * .92, y + h - w * .06);
  if (holo) { // rainbow foil that moves
    cx.save(); cx.beginPath(); cx.roundRect(x, y, w, h, r); cx.rect(ax + aw, ay, -aw, ah); cx.clip("evenodd"); cx.globalCompositeOperation = "overlay"; // foil everywhere except the art
    const sh = (tt * .35) % 2 - .5, hg = cx.createLinearGradient(x + w * sh - w, y, x + w * sh + w, y + h);
    ["#ff4a54", "#ffd23f", "#5bd15b", "#2ec4d6", "#9b5cff", "#ff5fb0", "#ff4a54"].forEach((col, i, a) => hg.addColorStop(i / (a.length - 1), col)); cx.fillStyle = hg; cx.globalAlpha = .55; cx.fillRect(x, y, w, h);
    cx.globalCompositeOperation = "lighter"; cx.globalAlpha = 1; for (let k = 0; k < 14; k++) { const px = x + rnd(k * 3.1) * w, py = y + w * .2 + rnd(k * 5.3) * w * .55, a = Math.max(0, Math.sin(tt * 3 + k)); cx.fillStyle = `rgba(255,255,255,${a * .9})`; cx.beginPath(); cx.arc(px, py, w * .012 * (1 + a), 0, 7); cx.fill(); }
    cx.restore();
  }
  cx.restore();
}
window.TAC_card = (d, w, holo) => { const pad = w * .12, c2 = document.createElement("canvas"); c2.width = (w + pad * 2) * 2; c2.height = (w * 1.4 + pad * 2) * 2;
  const old = cx; cx = c2.getContext("2d"); cx.scale(2, 2); drawCard(d, pad, pad, w, holo, cfg(), performance.now() / 1000, false); cx = old; return c2.toDataURL("image/png"); };
const TEAM_CARDS = [
  { legend: true, name: "J3", hp: 250, type: "⚡", art: "dragon", artColor: "#2ec4d6", title: "Chart Goblin",
    hits: [["Ship It At 2AM", 60], ["Break-Even Button", 40], ["One More Feature", 30]],
    specials: [["Aura Farm", 150, "Your opponent has to download Tradovex. Gain 100 aura."], ["Payout Flex", 130, "Show your $500K+ in payouts. Opponent loses 30 aura."], ["Stop Before Entry", 120, "Set your stop and target before you click. Opponent is confused by discipline."]],
    flavor: ["Built a whole website at 2am instead of taking a trade.", "Has more payout certificates than hobbies.", "Says \u201cone quick fix\u201d and ships 40 updates."] },
  { legend: true, name: "Char", hp: 70, type: "🔥", art: "frog", artColor: "#ff6a3d", title: "Bagholder",
    hits: [["Aura Loss", 10], ["Revenge Trade", 30], ["Big Char Energy", 50]],
    specials: [["Sell The Bottom", 90, "Lose 50 aura. Price reverses the second you click. Worth it."], ["YouTube Recap", 80, "Explain the loss like it was the plan all along."], ["Double Down", 110, "Flip a coin. If tails, flip it again. Keep going."]],
    flavor: ["Bought the dip. It kept dipping.", "Trades live on Discord. Chat trades against him.", "Every red day is \u201cdata\u201d."] },
  { legend: true, name: "TG", hp: 180, type: "💎", art: "penguin", artColor: "#4a7dff", title: "Swing Lord",
    hits: [["Swingers Club", 70], ["Power Hour", 60], ["Sunday Outlook", 40]],
    specials: [["Hold Too Long", 130, "Turn a +3R winner into a break-even. Refuse to take profit. Call it conviction."], ["Called It", 120, "Predict the whole week. Be right on Monday only."], ["Diamond Flippers", 140, "Your opponent can't close their position this turn. Neither can you."]],
    flavor: ["His take profit is set for next quarter.", "Has a cap for every market condition.", "Calls it a swing trade when it goes red."] },
  { legend: true, name: "Brodie", hp: 90, type: "🌑", art: "dragon", artColor: "#9b5cff", title: "Card Collector",
    hits: [["Rip One More Pack", 20], ["Asia Open Grind", 50], ["Night Shift", 40]],
    specials: [["Chase The Pull", 110, "Spend your whole payout on Pokémon cards. Flip a coin. If tails, it's a common."], ["Graded 10", 130, "Heal 40. Your opponent has to admire the slab."], ["Sleep Through London", 90, "Skip your opponent's next session. And yours."]],
    flavor: ["Has more in graded cards than in his trading account.", "Trades Asia, sleeps never.", "Opened 12 packs during one trade."] },
  { legend: true, name: "ItalianStallion", hp: 150, type: "🔮", art: "frog", artColor: "#b06cff", title: "Psychic Translator",
    hits: [["Mamma Mia", 40], ["Mind Read", 50], ["Telekinetic Espresso", 30]],
    specials: [["Switch To Italian", 120, "Explain the whole setup in Italian. Chat understands nothing. The trade still hits."], ["Sees The Future", 130, "Predict the move in Italian. Nobody believes you. It happens anyway."], ["Big Gains Club", 90, "Call it a big gain. It was 4 ticks."], ["Hand Gestures", 100, "Your opponent can't hear you, but they get the point."]],
    flavor: ["Half the stream needs subtitles.", "Every candle is \u201cbellissimo\u201d.", "Speaks with his hands, trades with his heart."] },
  { name: "Don", hp: 120, type: "🌑", art: "penguin", artColor: "#2ec4d6", title: "Night Owl",
    hits: [["Asia Range Scalp", 40], ["Night Shift", 30], ["3AM Entry", 50]],
    specials: [["Lava Mode", 110, "Turn the river into lava. Everyone's ducks melt except yours."], ["Late Night Long", 100, "Go long at 3am. Wake up to a different account."], ["Range Bound", 90, "Your opponent can't break out this turn. Neither can price."]],
    flavor: ["Suggested lava instead of water. Respect.", "Trades while the rest of us sleep.", "Admin by day, Asia host by night."] },
  { name: "Sasha The Coach", hp: 140, type: "💎", art: "frog", artColor: "#ff5fb0", title: "Mindset Coach",
    hits: [["Pep Talk", 30], ["Journal It", 40], ["Deep Breath", 20]],
    specials: [["Breathwork", 100, "Heal 50. Your opponent revenge trades out of spite."], ["Accountability Check", 120, "Your opponent must explain their last trade out loud."], ["Process Over Outcome", 90, "Lose the trade. Win the lesson. Feel weirdly fine."]],
    flavor: ["Has a quote for every drawdown.", "Will ask how that trade made you feel.", "Turns tilt into a teachable moment."] },
  { name: "TikiTokenTaka", hp: 110, type: "🔥", art: "dragon", artColor: "#ff8a1f", title: "Token Degen",
    hits: [["Tiki Taka Scalp", 30], ["Ape In", 50], ["One Touch Pass", 40]],
    specials: [["Memecoin Season", 120, "Flip three coins. Each heads is a 10x. Each tails is a rug."], ["Pass And Move", 90, "Swap positions with your opponent. Nobody knows who's long."], ["Airdrop Farm", 100, "Claim 400 tokens worth $0.03. Celebrate anyway."]],
    flavor: ["Tiki-taka passing between 14 open positions.", "Holds tokens nobody can pronounce.", "Admin. Possibly a football tactic."] },
  { name: "thepipanalyst", hp: 100, type: "🍃", art: "penguin", artColor: "#5bd15b", title: "Pip Counter",
    hits: [["Count The Pips", 30], ["Fib Everything", 50], ["Mod Hammer", 40]],
    specials: [["Analysis Paralysis", 110, "Draw 47 lines. Miss the move."], ["Pip Inspection", 100, "Your opponent's entry is off by 2 pips. It matters."], ["Timeout", 90, "Your opponent can't type in chat for one turn."]],
    flavor: ["Has a fib on his fib.", "Mods the chat. Analyses the chat's trades.", "Measures everything in pips. Even time."] },
  { name: "Zenith \u03A6 Futures", hp: 130, type: "⚡", art: "dragon", artColor: "#9b5cff", title: "Journal Merchant",
    hits: [["Ascend", 40], ["Golden Ratio", 60], ["Peak Form", 50]],
    specials: [["Journal Plug", 100, "Your opponent must log this trade. Then log the feeling."], ["Peak Performance", 130, "Hit the zenith. Then explain the drawdown."], ["1.618", 120, "Does exactly 1.618x more damage. It's science."]],
    flavor: ["Will mention the trading journal. Again.", "Φ in the name. Fibonacci in the soul.", "Mod by role, journaler by religion."] },
];
function teamCardsFor(seed) {
  const L = TEAM_CARDS.filter((c) => c.legend), R = TEAM_CARDS.filter((c) => !c.legend), used = new Set(), out = [];
  for (let i = 0; i < 2; i++) {
    const pool = ((PREVIEW && Q.has("legend") && i === 0) || rnd(seed * 13.7 + i * 5.9) < .18 ? L : R).filter((c) => !used.has(c.name)), list = pool.length ? pool : TEAM_CARDS.filter((c) => !used.has(c.name));
    const c = list[Math.floor(rnd(seed * 3.7 + i * 11.3) * list.length)]; used.add(c.name);
    const r = (k) => rnd(seed * 5.1 + i * 17 + k * 2.3), h = c.hits[Math.floor(r(1) * c.hits.length)], sp = c.specials[Math.floor(r(2) * c.specials.length)];
    out.push({ n: 9000 + i, name: c.name, hp: c.hp, type: c.type, art: c.art, artColor: c.artColor, title: c.title, team: true, legend: !!c.legend,
      moves: [[h[0], h[1], ""], [sp[0], sp[1], sp[2]]], flavor: c.flavor[Math.floor(r(3) * c.flavor.length)] });
  }
  return out;
}
let logoSprite = null;
function SPRITE_LOGO() { if (logoSprite) return logoSprite; const c2 = document.createElement("canvas"); c2.width = c2.height = 128; const g = c2.getContext("2d");
  g.fillStyle = "#000"; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.stroke();
  g.fillStyle = "#fff"; g.font = "900 italic 38px Archivo,Arial"; g.textAlign = "center"; g.fillText("TAC", 64, 78); return logoSprite = c2; }
let packRects = [];
// tap a revealed card to open it big, then save or share it
function cardAt(e) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (cfg().game !== "pack") return null; for (let i = packRects.length - 1; i >= 0; i--) { const q = packRects[i]; if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) return q; } return null; }
cv.addEventListener("mousemove", (e) => { cv.style.cursor = cardAt(e) ? "pointer" : "default"; });
cv.addEventListener("click", (e) => { const q = cardAt(e); if (q) openCard(q.d, q.holo); });
let cmData = null;
function openCard(d, holo) {
  const url = window.TAC_card(d, 520, holo); cmData = { url, d };
  $("cmI").src = url; $("cmI").alt = `TAC card: ${d.name}`; $("cmM").textContent = "";
  const txt = d.team ? `Pulled a ${d.name} team holo in the TAC Giveaway pack 🃏✨` : me && me.num === d.n ? `My card in the TAC Giveaway pack 🃏` : `${d.name}'s card in the TAC Giveaway pack 🃏`;
  $("cmX").href = "https://x.com/intent/post?text=" + encodeURIComponent(txt) + "&url=" + encodeURIComponent("https://www.tacticalcapital.io/giveaway");
  $("cm").hidden = false;
}
$("cm").addEventListener("click", (e) => { if (e.target.id === "cm" || e.target.closest("[data-cx]")) $("cm").hidden = true; });
addEventListener("keydown", (e) => { if (e.key === "Escape") $("cm").hidden = true; });
const fileName = () => `TAC card - ${cmData.d.name.replace(/[^\w .-]/g, "")}.png`;
$("cmSave").onclick = () => { if (!cmData) return; const a = document.createElement("a"); a.href = cmData.url; a.download = fileName(); a.click(); $("cmM").textContent = "Saved."; };
$("cmShare").onclick = async () => {
  if (!cmData) return; const link = "https://www.tacticalcapital.io/giveaway";
  try { const blob = await (await fetch(cmData.url)).blob(), file = new File([blob], fileName(), { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "TAC card", text: `${cmData.d.name} · TAC Giveaway`, url: link }); return; }
    if (navigator.share) { await navigator.share({ title: "TAC card", text: `${cmData.d.name} · TAC Giveaway`, url: link }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(link); $("cmM").textContent = "Link copied. Save the image to post it."; } catch (e) { $("cmM").textContent = link; }
};
$("mineCard").onclick = () => { if (!me) return; const d = byNum.get(me.num) || { n: me.num, name: me.name }; openCard(d, !!(finish && finish[0] === me.num && shown())); };
function packStage(th, tt) {
  // a dark card table under a spotlight, tinted by the chosen look
  const tint = th.water[0];
  cx.fillStyle = "#07080b"; cx.fillRect(0, 0, W, H);
  const wall = cx.createLinearGradient(0, 0, 0, H * .72); wall.addColorStop(0, "#0b0d12"); wall.addColorStop(1, shade(tint, -.78)); cx.fillStyle = wall; cx.fillRect(0, 0, W, H * .72);
  const tab = cx.createLinearGradient(0, H * .72, 0, H); tab.addColorStop(0, shade(tint, -.6)); tab.addColorStop(1, "#050608"); cx.fillStyle = tab; cx.fillRect(0, H * .72, W, H * .28);
  cx.fillStyle = "rgba(255,255,255,.06)"; cx.fillRect(0, H * .72, W, 2);
  const spot = cx.createRadialGradient(W / 2, H * .42, 10, W / 2, H * .5, Math.max(W, H) * .55); spot.addColorStop(0, "rgba(255,244,214,.22)"); spot.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = spot; cx.fillRect(0, 0, W, H);
  cx.save(); cx.globalCompositeOperation = "lighter"; const beam = cx.createLinearGradient(W / 2, 0, W / 2, H * .8); beam.addColorStop(0, "rgba(255,240,200,.10)"); beam.addColorStop(1, "rgba(255,240,200,0)"); cx.fillStyle = beam;
  cx.beginPath(); cx.moveTo(W * .44, 0); cx.lineTo(W * .56, 0); cx.lineTo(W * .78, H * .8); cx.lineTo(W * .22, H * .8); cx.closePath(); cx.fill(); cx.restore();
  for (let i = 0; i < 50; i++) { const x = rnd(i * 4.1) * W, y = ((rnd(i * 2.7) * H - tt * 8 * (.3 + rnd(i))) % H + H) % H, a = .15 + .25 * Math.abs(Math.sin(tt + i)); cx.fillStyle = `rgba(255,240,200,${a})`; cx.beginPath(); cx.arc(x, y, .8 + rnd(i * 9) * 1.4, 0, 7); cx.fill(); }
  const vig = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(0,0,0,.7)"); cx.fillStyle = vig; cx.fillRect(0, 0, W, H);
}
function drawPack(c, th, t, live, tt) {
  $("lb").hidden = true; $("wn").hidden = true;
  packStage(th, tt);
  const K = Math.min(ducks.length, 6), cw = Math.min(W * .3, H * .58 / 1.4), px = W / 2, py = H * .5;
  const cards = live && finish ? finish.slice(0, K).reverse().map((n) => byNum.get(n)).filter(Boolean) : [];
  if (cards.length) { const seed = finish[0] + ((S && S.run) || 1) * 101; const tc = teamCardsFor(seed);
    tc.forEach((c2, i) => { const pos = 1 + Math.floor(rnd(seed * 7.7 + i * 3.1) * Math.max(1, cards.length - 1)); cards.splice(Math.min(pos + i, cards.length - 1), 0, c2); }); }
  // the pack: sealed, shaking during the countdown, torn open at the start
  const opened = live && t >= 0, tear = opened ? Math.min(1, t / .8) : 0, packA = opened ? Math.max(0, 1 - (t - .8) / .8) : 1;
  if (packA > 0) {
    const shake = !opened && startMs ? Math.sin(tt * 40) * Math.max(0, 1 - ((startMs - Date.now() - off) / 10000)) * 6 : Math.sin(tt * 1.5) * 3;
    const pw = cw * 1.05, ph = pw * 1.55, x = px - pw / 2 + shake, y = py - ph / 2 + (opened ? (t - .8) * 200 * (t > .8) : 0);
    cx.save(); cx.globalAlpha = packA;
    const g = cx.createLinearGradient(x, y, x + pw, y + ph); g.addColorStop(0, "#1b1d22"); g.addColorStop(.5, "#3a3d44"); g.addColorStop(1, "#111216"); rr(x, y + ph * .08, pw, ph * .92, 8); cx.fillStyle = g; cx.fill();
    cx.save(); rr(x, y + ph * .08, pw, ph * .92, 8); cx.clip(); cx.globalCompositeOperation = "overlay"; const hg = cx.createLinearGradient(x - pw + ((tt * .4) % 2) * pw * 1.5, y, x + pw + ((tt * .4) % 2) * pw * 1.5, y + ph); ["#ff4a54", "#ffd23f", "#2ec4d6", "#9b5cff", "#ff4a54"].forEach((col, i) => hg.addColorStop(i / 4, col)); cx.fillStyle = hg; cx.globalAlpha = .35 * packA; cx.fillRect(x, y, pw, ph); cx.restore();
    // top strip (flies off when torn)
    cx.save(); cx.translate(x + pw / 2 + tear * pw * .9, y + ph * .04 - tear * ph * .4); cx.rotate(tear * .9); rr(-pw / 2, -ph * .04, pw, ph * .08, 4); cx.fillStyle = "#c7cbd0"; cx.fill(); cx.restore();
    cx.drawImage(SPRITE_LOGO(), x + pw * .25, y + ph * .2, pw * .5, pw * .5);
    cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.font = `900 italic ${pw * .13}px Archivo,Arial`; cx.fillText("TAC CARDS", x + pw / 2, y + ph * .66);
    cx.font = `800 ${pw * .055}px Barlow,Arial`; cx.fillStyle = "#c7cbd0"; cx.fillText("DEGEN EDITION · 2026", x + pw / 2, y + ph * .73);
    cx.font = `700 ${pw * .05}px Barlow,Arial`; cx.fillText(`${K + 2} CARDS · 2 TEAM HOLOS · 1 SECRET RARE`, x + pw / 2, y + ph * .86);
    cx.restore();
  }
  if (!opened) return;
  // cards come out one by one; earlier ones slide into a row along the bottom
  const thumbW = Math.min(W / (cards.length + 1) * .8, H * .2 / 1.4); const Kc = cards.length;
  const legShake = (() => { let tt0 = 1.6; for (const d of cards) { const fa = d.legend ? 2.2 : 0; if (d.legend && t > tt0 + 1.2 && t < tt0 + fa + .6) return Math.min(1, (t - tt0 - 1.2) / 1) * 7; tt0 += d.team ? TEAMD : CARD; } return 0; })();
  if (legShake) { cx.save(); cx.translate(Math.sin(tt * 61) * legShake, Math.cos(tt * 53) * legShake); }
  packRects = []; let t0 = 1.6; const starts = cards.map((d) => { const v = t0; t0 += d.team ? TEAMD : CARD; return v; });
  let fxLayer = null;
  cards.forEach((d, k) => {
    const st = starts[k], dur = d.team ? TEAMD : CARD, last = k === cards.length - 1; if (t < st) return;
    const flipAt = d.legend ? 2.2 : d.team ? 1.4 : .35, u = Math.min(1, (t - st) / .5), flip = Math.min(1, Math.max(0, (t - st - flipAt) / .35)), leave = last ? 0 : Math.min(1, Math.max(0, (t - st - dur + .4) / .4));
    const big = last ? cw * 1.12 : d.legend ? cw * 1.28 : d.team ? cw * 1.2 : cw, tx = W / 2 - (Kc - 1) * thumbW * .55 + k * thumbW * 1.1, ty = H - thumbW * 1.4 - 10;
    let w = big + (thumbW - big) * leave, x = px - w / 2 + (tx - thumbW / 2 - (px - w / 2)) * leave, y = (py - w * .7) + (1 - u) * H * .35 + (ty - (py - w * .7)) * leave;
    // team pull build-up: the face-down card glows and shakes harder until it flips
    if (d.team && flip <= 0) { const q = Math.min(1, (t - st) / flipAt), k = d.legend ? 18 : 9; x += Math.sin(tt * 55) * q * q * k; y += Math.cos(tt * 47) * q * q * k * .7; }
    if (d.team && flip > 0 && !leave) fxLayer = { x: x + w / 2, y: y + w * .7, w, a: Math.min(1, flip * 2) * (1 - leave), since: t - st - flipAt, name: d.name, legend: !!d.legend };
    if (fxLayer && fxLayer.name === d.name) drawPullFx(fxLayer, tt);
    cx.save(); cx.globalAlpha = u; const sx = Math.abs(Math.cos(flip * Math.PI)) || .02; cx.translate(x + w / 2, 0); cx.scale(sx, 1); cx.translate(-(x + w / 2), 0);
    drawCard(d, x, y, w, (last || d.team) && flip > .5, c, tt, flip < .5); cx.restore();
    if (flip >= 1) packRects.push({ x, y, w, h: w * 1.4, d, holo: last || !!d.team });
    if ((last || d.team) && flip >= 1 && !leave && !(last && t > revealT())) { cx.fillStyle = last ? "#ffd23f" : "#ffe9a3"; cx.textAlign = "center"; cx.font = `900 italic ${Math.round(cw * (last ? .1 : .12))}px Archivo,Arial`;
      cx.shadowColor = "rgba(0,0,0,.8)"; cx.shadowBlur = 12; if (d.legend && !last) { const tg = cx.createLinearGradient(W / 2 - cw, 0, W / 2 + cw, 0); ["#ff4a54", "#ffd23f", "#5bd15b", "#2ec4d6", "#b06cff", "#ff5fb0"].forEach((c3, i, a) => tg.addColorStop(((i / (a.length - 1)) + tt * .4) % 1, c3)); cx.fillStyle = tg; cx.font = `900 italic ${Math.round(cw * .14)}px Archivo,Arial`; }
      cx.fillText(last ? "✨ SECRET RARE ✨" : d.legend ? `🌟 LEGENDARY: ${d.name.toUpperCase()} 🌟` : `✨ TEAM HOLO: ${d.name.toUpperCase()} ✨`, W / 2, y - cw * .06); cx.shadowBlur = 0; }
    if (me && me.num === d.n && flip >= 1 && !leave) { cx.fillStyle = "#d7262f"; cx.fillRect(x, y + w * 1.4 + 6, w, 24); cx.fillStyle = "#fff"; cx.font = "800 14px Barlow,Arial"; cx.textAlign = "center"; cx.fillText("THAT'S YOUR CARD!", x + w / 2, y + w * 1.4 + 23); }
    // white flash the moment a team card flips
    if (d.team) { const fl = t - st - flipAt - .35; if (fl > 0 && fl < .5) { cx.fillStyle = `rgba(255,255,255,${(1 - fl / .5) * .75})`; cx.fillRect(0, 0, W, H); }
      if (d.legend && fl > .5 && fl < .9) { cx.fillStyle = `hsla(${(tt * 300) % 360},100%,70%,${(1 - (fl - .5) / .4) * .45})`; cx.fillRect(0, 0, W, H); } }
  });
  if (legShake) cx.restore();
}
function drawPullFx(f, tt) {
  // spinning gold light rays and a sparkle burst behind a team pull
  cx.save(); cx.translate(f.x, f.y); cx.globalAlpha = f.a;
  const R = Math.max(W, H) * .75, n = 18; cx.rotate(tt * .35);
  for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, g = cx.createRadialGradient(0, 0, f.w * .3, 0, 0, R); g.addColorStop(0, f.legend ? `hsla(${(i * 40 + tt * 120) % 360},100%,65%,.6)` : i % 2 ? "rgba(255,222,120,.55)" : "rgba(127,227,255,.45)"); g.addColorStop(1, "rgba(255,222,120,0)");
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, R, a0, a0 + Math.PI / n * .8); cx.closePath(); cx.fill(); }
  cx.rotate(-tt * .35);
  const glow = cx.createRadialGradient(0, 0, 0, 0, 0, f.w * 1.3); glow.addColorStop(0, "rgba(255,240,180,.55)"); glow.addColorStop(1, "rgba(255,240,180,0)"); cx.fillStyle = glow; cx.beginPath(); cx.arc(0, 0, f.w * 1.3, 0, 7); cx.fill();
  for (let i = 0; i < 40; i++) { const ang = rnd(i * 3.3) * Math.PI * 2, sp = .5 + rnd(i * 7.1), d = Math.min(1.6, f.since * sp) * f.w * 1.4, a = Math.max(0, 1 - f.since * sp / 1.6);
    cx.fillStyle = `rgba(255,${210 + (i % 3) * 15},${120 + (i % 4) * 30},${a})`; cx.beginPath(); cx.arc(Math.cos(ang) * d, Math.sin(ang) * d, 2 + rnd(i) * 3, 0, 7); cx.fill(); }
  cx.restore();
}

// ---------- results ----------
const shown = () => !!(finish && startMs && Date.now() + off >= startMs + revealT() * 1000);
let wasShown = false, podFor = null;
function showPod(c) {
  const o = $("ovPod"); if (!o.hidden && podFor === finish) return; podFor = finish;
  const w = byNum.get(finish[0]); if (!w) return;
  $("pW").textContent = w.name; $("pN").textContent = "#" + w.n + (me && me.num === w.n && replayAt === null ? " · that's YOU!" : "");
  $("pL").innerHTML = c.game === "wheel" || c.game === "pack" ? "" : finish.slice(1, 5).map((n, i) => { const d = byNum.get(n); return d ? `<li><span>${["2nd", "3rd", "4th", "5th"][i]}</span><span>#${d.n} ${esc(d.name)}</span></li>` : ""; }).join("");
  $("pL").hidden = c.game === "wheel" || c.game === "pack";
  $("replay").textContent = c.game === "pack" ? "Open the pack again" : c.game === "wheel" ? "Watch the spin again" : c.game === "rumble" ? "Watch the rumble again" : "Watch the race again";
  $("replay").hidden = STREAM; o.classList.toggle("top", c.game === "pack"); o.querySelector(".pod").classList.toggle("mini", c.game === "pack"); o.hidden = false; if (!window.__conf) { window.__conf = 1; confetti(); }
}
$("replay").onclick = () => { replayAt = Date.now() + 3500; cam = -.05; $("ovPod").hidden = true; podFor = null; window.__conf = 0; };
function confetti() {
  const c = document.createElement("canvas"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; $("stage").appendChild(c);
  const g = c.getContext("2d"); c.width = W; c.height = H;
  const ps = Array.from({ length: 160 }, () => ({ x: W / 2, y: H * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 12 - 4, c: ["#ffd23f", "#d7262f", "#fff", "#5865F2", "#3fd07f"][Math.random() * 5 | 0], r: Math.random() * 6.28 }));
  let n = 0; (function f() { g.clearRect(0, 0, W, H); for (const p of ps) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2, 8, 4); g.restore(); } if (++n < 150) requestAnimationFrame(f); else c.remove(); })();
}
requestAnimationFrame(frame);

// ---------- your entry ----------
function showMine() {
  const m = $("mine"); if (!me || PREVIEW) { m.hidden = true; return; }
  const c = cfg(), d = byNum.get(me.num) || { n: me.num, color: me.color };
  m.hidden = false; $("mineCard").hidden = c.game !== "pack"; const sp = sprite(c.racer === "custom" ? "duck" : c.racer, colorOf(d, c));
  $("mineSvg").outerHTML = `<img class="d" id="mineSvg" alt="" src="${sp.toDataURL()}">`;
  $("mineN").textContent = `#${me.num} ${me.name}`;
  const wheel = c.game === "wheel";
  $("mineT").textContent = shown() ? (finish[0] === me.num ? "🏆 You won!" : wheel ? "Not this time. Good luck next one!" : `Finished ${ordn(finish.indexOf(me.num) + 1)} of ${finish.length.toLocaleString()}`)
    : wheel ? "You're on the wheel." : c.game === "rumble" ? "You're in the rumble. Look for the white ring on stream." : "You're in. Look for the white ring on stream.";
}
// ---------- the winner's prize code ----------
// Once the result is on screen, the winner's own page asks for the code (entry number + the email it was entered with).
// It pops up for them alone; if the team hasn't sent one yet, the page keeps asking.
const WC = { key: "", open: false, closed: false, code: "", timer: 0 };
async function winnerCode(email) {
  const r = await fetch("/api/duck", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ claim: true, num: me.num, email }) });
  return r.json();
}
function wcPaint(state, msg) {
  $("wcAsk").hidden = state !== "ask"; $("wcCode").hidden = state !== "code"; $("wcWait").hidden = state !== "wait"; $("wcM").textContent = msg || "";
  $("wcP").textContent = S && S.prize ? S.prize : ""; $("wcP").hidden = !(S && S.prize);
  if (!WC.closed && !WC.open) { WC.open = true; $("wc").hidden = false; }
}
async function wcTry() {
  clearTimeout(WC.timer);
  if (!me || !me.email) return wcPaint("ask");
  let j; try { j = await winnerCode(me.email); } catch (e) { WC.timer = setTimeout(wcTry, 8000); return; }
  if (!j.ok) { delete me.email; ls.set("tacDuck", JSON.stringify(me)); return wcPaint("ask", /email/.test(j.error || "") ? "That isn't the email this entry was made with. Try again." : j.error || ""); }
  if (j.code) { const fresh = WC.code !== j.code; WC.code = j.code; $("wcC").textContent = j.code; if (fresh) { WC.closed = false; WC.open = false; } wcPaint("code"); WC.timer = setTimeout(wcTry, 20000); }
  else { wcPaint("wait"); WC.timer = setTimeout(wcTry, 6000); }
}
function winnerCheck() {
  if (STREAM || PREVIEW || !me || !S) return;
  const won = shown() && finish && finish[0] === me.num, key = won ? `${S.round}:${S.run}:${me.num}` : "";
  if (key === WC.key) return;
  WC.key = key; clearTimeout(WC.timer); WC.open = false; WC.closed = false; WC.code = ""; $("wc").hidden = true;
  if (won) wcTry();
}
setInterval(winnerCheck, 1000);
$("wcX").onclick = () => { WC.closed = true; WC.open = false; $("wc").hidden = true; };
$("wcGo").onclick = () => { const v = $("wcE").value.trim(); if (!v) return; me.email = v; ls.set("tacDuck", JSON.stringify(me)); $("wcM").textContent = "Checking…"; wcTry(); };
$("wcCopy").onclick = async () => { try { await navigator.clipboard.writeText(WC.code); $("wcM").textContent = "Copied."; } catch (e) { $("wcM").textContent = "Press and hold the code to copy it."; } };
let pick = "";
$("sw").innerHTML = PICK.map((c) => `<button type="button" style="background:${c}" data-c="${c}" aria-label="Colour ${c}" aria-pressed="false"></button>`).join("");
$("sw").onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; pick = b.dataset.c; $("sw").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); };
$("f").onsubmit = async (e) => {
  e.preventDefault(); const b = $("go"), m = $("msg"); b.disabled = true; m.textContent = "";
  try {
    const r = await fetch("/api/duck", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: $("nm").value, email: $("em").value, color: pick, marketing: $("mkt").checked, website: e.target.website.value }) });
    const j = await r.json(); if (!j.ok) throw new Error(j.error || "Try again.");
    me = { num: j.num, name: j.name, round: S.round, color: pick, email: $("em").value.trim() }; ls.set("tacDuck", JSON.stringify(me)); // the email is kept on this device only, to fetch your prize code if you win
    m.style.color = "#3fd07f"; m.textContent = j.again ? `That email is already in as #${j.num}.` : `You're #${j.num}! Good luck.`; $("f").reset(); load();
  } catch (err) { m.style.color = ""; m.textContent = err.message; }
  b.disabled = !!(S && !S.open);
};
function renderList() {
  const q = $("q").value.trim().toLowerCase(), all = ducks, wheel = cfg().game === "wheel";
  const l = q ? all.filter((d) => String(d.n) === q.replace("#", "") || d.name.toLowerCase().includes(q)) : all;
  $("findS").textContent = `${all.length.toLocaleString()} in this ${({ wheel: "giveaway", pack: "giveaway", rumble: "rumble" })[cfg().game] || "race"}.`;
  $("list").innerHTML = l.length ? l.slice(0, 200).map((d) => `<div class="${me && me.num === d.n ? "me" : ""}"><span>#${d.n}</span><span>${esc(d.name)}${shown() && rank.has(d.n) ? (rank.get(d.n) === 0 ? " · 🏆 Winner" : wheel ? "" : ` · ${ordn(rank.get(d.n) + 1)}`) : ""}</span></div>`).join("") + (l.length > 200 ? `<p>Showing 200 of ${l.length.toLocaleString()}. Search to narrow it down.</p>` : "")
    : `<p>${all.length ? "Nothing matches that." : "No one yet. Be the first."}</p>`;
}
$("q").oninput = renderList;

// a pretend race with the look chosen in admin (nothing is saved)
if (PREVIEW) {
  const N = clamp(Q.get("n"), 2, 1000, 120), names = ["Quackers", "Sir Waddles", "Bill", "Mallard Max", "Puddles", "Captain Quack", "Rubber Ron", "Feathers", "Waddle Dee", "Splash"];
  const fake = Array.from({ length: N }, (_, i) => [i + 1, names[i % 10] + (i > 9 ? " " + (i + 1) : ""), PICK[i % PICK.length]]);
  const order = fake.map((d) => d[0]).sort(() => Math.random() - .5);
  apply({ ok: true, now: new Date().toISOString(), round: 0, run: 1, title: "Preview", prize: "", open: false, max: 1000, settings: {}, ducks: fake, finish: order, started_at: null });
  finish = order; rank = new Map(order.map((n, i) => [n, i])); replayAt = Date.now() + 3500;
}

load();
})();
