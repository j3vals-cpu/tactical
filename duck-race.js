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
    game: PREVIEW ? (s.game || "race") : ((S && S.game) || s.game || "race"),
    theme: THEMES[s.theme] ? s.theme : "night", racer, colors: ["classic", "rainbow", "player"].includes(s.colors) ? s.colors : "classic",
    img: /^https:\/\//.test(s.img || "") ? s.img : "",
    len: clamp(s.len, 10, 120, 30), spread: clamp(s.spread, 0, 100, 40), chaos: clamp(s.chaos, 0, 100, 50), comeback: clamp(s.comeback, 0, 100, 30),
  };
}
const SPIN = 9;
const tail = () => 2 + cfg().spread / 100 * 24;
const endT = () => cfg().game === "wheel" ? SPIN + 2 : cfg().len + tail();
const revealT = () => cfg().game === "wheel" ? SPIN + .4 : cfg().len + 1.5;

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
  const c = cfg(), noun = NOUN[c.racer], wheel = c.game === "wheel";
  $("title").textContent = j.title || "TAC Duck Race"; document.title = (j.title || "TAC Duck Race") + " · Tactical Capital";
  $("prize").innerHTML = j.prize ? `Prize: <b>${esc(j.prize)}</b>` : "";
  $("count").textContent = `${j.ducks.length.toLocaleString()} / ${j.max.toLocaleString()} ${wheel ? "entries" : noun + "s"}`;
  $("gH").textContent = `Get your ${wheel ? "spot" : noun}`; $("fH").textContent = `Find your ${wheel ? "spot" : noun}`;
  $("gS").textContent = wheel ? "Free. One entry per email, up to 1,000. Your name goes on the wheel." : `Free. One ${noun} per email, up to 1,000. Name it something you'll spot on stream.`;
  $("nmL").textContent = wheel ? "Your name" : `${noun[0].toUpperCase() + noun.slice(1)} name`;
  $("go").textContent = wheel ? "Put me on the wheel 🎡" : `Get my ${noun} ${{ duck: "🦆", dragon: "🐉", penguin: "🐧", frog: "🐸", custom: "🏁" }[c.racer]}`;
  $("waitH").textContent = wheel ? "The wheel is ready" : `${noun[0].toUpperCase() + noun.slice(1)}s at the start`;
  $("swW").hidden = c.colors !== "player" || wheel;
  const now = Date.now() + off;
  const phase = !startMs ? (j.open ? "open" : "closed") : (now < startMs ? "soon" : now < startMs + endT() * 1000 ? "racing" : "done");
  const st = $("state");
  st.className = "chip " + ({ open: "", closed: "closed", soon: "racing", racing: "racing", done: "closed" }[phase]);
  st.querySelector("span").textContent = { open: "Entries open", closed: "Entries closed", soon: "Starting now", racing: wheel ? "Spinning now" : "Racing now", done: wheel ? "Spun" : "Race finished" }[phase];
  $("go").disabled = phase !== "open";
  $("waitTxt").textContent = j.open ? `It runs live on stream. Grab your free ${wheel ? "spot" : noun} below.` : "Entries are closed. It starts soon.";
  $("ttl").hidden = !STREAM;
  $("ttl").innerHTML = `${esc(j.title)}<small>${j.prize ? "Prize: " + esc(j.prize) + " · " : ""}${j.ducks.length.toLocaleString()} ${wheel ? "entries" : noun + "s"}${!startMs ? " · enter at tacticalcapital.io/duck-race" : ""}</small>`;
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
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.scale(2, 2);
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
const cv = $("cv"), cx = cv.getContext("2d"); let W = 0, H = 0, dpr = 1;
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
  if (c.game === "wheel") drawWheel(c, th, t, live, tt); else drawRace(c, th, t, live, tt);
  // overlays
  $("ovWait").hidden = !!startMs || replayAt !== null;
  const cd = $("ovCd");
  if (t < 0 && t > -11 && (startMs || replayAt !== null)) { cd.hidden = false; $("cdN").textContent = Math.ceil(-t); $("cdN").className = "cd"; }
  else if (t >= 0 && t < 1.2 && c.game !== "wheel") { cd.hidden = false; $("cdN").textContent = "GO!"; $("cdN").className = "cd go"; }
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

// ---------- results ----------
const shown = () => !!(finish && startMs && Date.now() + off >= startMs + revealT() * 1000);
let wasShown = false, podFor = null;
function showPod(c) {
  const o = $("ovPod"); if (!o.hidden && podFor === finish) return; podFor = finish;
  const w = byNum.get(finish[0]); if (!w) return;
  $("pW").textContent = w.name; $("pN").textContent = "#" + w.n + (me && me.num === w.n && replayAt === null ? " · that's YOU!" : "");
  $("pL").innerHTML = c.game === "wheel" ? "" : finish.slice(1, 5).map((n, i) => { const d = byNum.get(n); return d ? `<li><span>${["2nd", "3rd", "4th", "5th"][i]}</span><span>#${d.n} ${esc(d.name)}</span></li>` : ""; }).join("");
  $("pL").hidden = c.game === "wheel";
  $("replay").textContent = c.game === "wheel" ? "Watch the spin again" : "Watch the race again";
  $("replay").hidden = STREAM; o.hidden = false; if (!window.__conf) { window.__conf = 1; confetti(); }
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
  m.hidden = false; const sp = sprite(c.racer === "custom" ? "duck" : c.racer, colorOf(d, c));
  $("mineSvg").outerHTML = `<img class="d" id="mineSvg" alt="" src="${sp.toDataURL()}">`;
  $("mineN").textContent = `#${me.num} ${me.name}`;
  const wheel = c.game === "wheel";
  $("mineT").textContent = shown() ? (finish[0] === me.num ? "🏆 You won!" : wheel ? "Not this time. Good luck next one!" : `Finished ${ordn(finish.indexOf(me.num) + 1)} of ${finish.length.toLocaleString()}`)
    : wheel ? "You're on the wheel." : "You're in. Look for the white ring on stream.";
}
let pick = "";
$("sw").innerHTML = PICK.map((c) => `<button type="button" style="background:${c}" data-c="${c}" aria-label="Colour ${c}" aria-pressed="false"></button>`).join("");
$("sw").onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; pick = b.dataset.c; $("sw").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); };
$("f").onsubmit = async (e) => {
  e.preventDefault(); const b = $("go"), m = $("msg"); b.disabled = true; m.textContent = "";
  try {
    const r = await fetch("/api/duck", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: $("nm").value, email: $("em").value, color: pick, website: e.target.website.value }) });
    const j = await r.json(); if (!j.ok) throw new Error(j.error || "Try again.");
    me = { num: j.num, name: j.name, round: S.round, color: pick }; ls.set("tacDuck", JSON.stringify(me));
    m.style.color = "#3fd07f"; m.textContent = j.again ? `That email is already in as #${j.num}.` : `You're #${j.num}! Good luck.`; $("f").reset(); load();
  } catch (err) { m.style.color = ""; m.textContent = err.message; }
  b.disabled = !!(S && !S.open);
};
function renderList() {
  const q = $("q").value.trim().toLowerCase(), all = ducks, wheel = cfg().game === "wheel";
  const l = q ? all.filter((d) => String(d.n) === q.replace("#", "") || d.name.toLowerCase().includes(q)) : all;
  $("findS").textContent = `${all.length.toLocaleString()} in this ${wheel ? "giveaway" : "race"}.`;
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
