// POST /api/admin: used by /admin. Every call carries the admin password, checked in the database.
//   { pass, action: "people", op: "list"|"create"|"remove", name, newPass } -> personal passwords (the team one still works)
//   { pass, action: "login" }                                  -> which Discord channels are set up
//   { pass, action: "save", data, post: { schedule, deals, everyone }, who } -> saves the site, posts to Discord
//   { pass, action: "push", op: "info"|"send", title, body }    -> phone alerts: how many phones, send one to all
//   { pass, action: "hooks", hooks: { schedule, deals } }       -> sets the Discord webhook links ("" removes)
const { rpc, send, readJson, clean, SITE } = require("./_lib.js");
const { schedulePng } = require("./_card.js");
const { scheduleEmbed } = require("./_post.js");

// How the posts appear in Discord: as "Tactical Capital" with the TAC logo, whatever the webhook was named.
const BOT = { username: "Tactical Capital", avatar_url: "https://tactical-eight.vercel.app/assets/logo.png" };

const lineFor = (s) => s.off
  ? `~~${s.t} · ${s.n}~~  *${s.note || "No stream"}*`
  : `**${s.t}** · ${s.n}${s.who && s.who.length ? ` · ${s.who.join(", ")}` : ""}`;

// The schedule post: written for Discord (see _post.js), with the schedule graphic attached under it.
function scheduleMsg(d, everyone) {
  return {
    ...BOT,
    content: everyone ? "@everyone" : "",
    allowed_mentions: { parse: everyone ? ["everyone"] : [] },
    embeds: [scheduleEmbed(d)],
  };
}

function dealsMsg(d, everyone) {
  const lines = d.deals.map((x) => `**${x.n}**  ${x.o}% off${x.w ? ` · ${x.w}` : ""}${x.u ? `\n[Claim](${x.u})` : ""}`);
  return {
    ...BOT,
    content: everyone ? "@everyone" : "",
    allowed_mentions: { parse: everyone ? ["everyone"] : [] },
    embeds: [{
      title: `💸 Prop firm deals · code ${d.code}`,
      url: `${SITE}/#deals`,
      description: lines.join("\n\n").slice(0, 4000),
      color: 0xc7cbd0,
      footer: { text: `Use code ${d.code} at checkout · tacticalcapital.io` },
    }],
  };
}

async function post(hook, body, png) {
  let init;
  if (png) {
    const form = new FormData();
    form.append("payload_json", JSON.stringify({ ...body, attachments: [{ id: 0, filename: "schedule.png" }] }));
    form.append("files[0]", new Blob([png], { type: "image/png" }), "schedule.png");
    init = { method: "POST", body: form };
  } else init = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
  const r = await fetch(`${hook}?wait=true`, init);
  if (!r.ok) throw new Error(r.status === 404 ? "That Discord webhook was deleted. Paste a new one in Settings." : `Discord said ${r.status}`);
}

module.exports = async (req, res) => {
  // SUSPENDED (non-payment) — admin locked. Delete this block to restore.
  return send(res, 404, { error: "Not found" });
  if (req.method !== "POST") return send(res, 405, { error: "Use POST." });
  res.setHeader("Cache-Control", "no-store");
  let b; try { b = await readJson(req); } catch { return send(res, 413, { error: "Too big." }); }
  const pass = String(b.pass || "");
  if (!pass) return send(res, 401, { error: "Enter the password." });
  try {
    if (b.action === "people") {
      // Personal passwords: create your own, see who has one, remove one. Any password that already works can do this.
      const op = ["create", "remove"].includes(b.op) ? b.op : "list";
      const out = await rpc("tac_admin_people", { p_pass: pass, p_op: op, p_name: String(b.name || "").slice(0, 60), p_new: op === "create" ? String(b.newPass || "") : null });
      if (!out.ok) return send(res, 400, { error: out.error });
      return send(res, 200, { ok: true, people: out.people || [] });
    }
    if (b.action === "hooks") {
      const h = b.hooks && typeof b.hooks === "object" ? b.hooks : {};
      const set = {};
      for (const k of ["schedule", "deals", "sponsor"]) if (k in h) set[k] = String(h[k] ?? "").trim(); // "" removes, missing keeps
      const out = await rpc("tac_site_save", { p_pass: pass, p_hooks: set });
      if (!out.ok) return send(res, 400, { error: out.error });
      return send(res, 200, { ok: true, hooks: { schedule: !!out.hooks.schedule, deals: !!out.hooks.deals, sponsor: !!out.hooks.sponsor } });
    }
    if (b.action === "push") {
      const sendNow = b.op === "send";
      const out = await rpc("tac_push_admin", { p_pass: pass, p_op: sendNow ? "send" : "info", p_title: String(b.title || "").slice(0, 60), p_body: String(b.body || "").slice(0, 160), p_who: String(b.who || "").slice(0, 40) || null });
      if (!out.ok) return send(res, out.error === "Wrong password." ? 401 : 400, { error: out.error });
      if (sendNow) await require("./push.js").nudge();
      return send(res, 200, { ok: true, phones: out.phones, log: out.log, sent: sendNow });
    }
    if (b.action === "sponsor-post") {
      // Posts the main sponsor's section in their own Discord channel: who they are, their podcasts, and link buttons.
      const out = await rpc("tac_site_save", { p_pass: pass });
      if (!out.ok) return send(res, 401, { error: out.error });
      if (!out.hooks.sponsor) return send(res, 400, { error: "No webhook set for the sponsor channel. Paste it above and save first." });
      const site = await rpc("tac_site_get"); const p = ((site && (site.data || site)) || {}).sponsor || {};
      if (!p.on || !p.n || !p.u) return send(res, 400, { error: "Set the main sponsor in Schedule & deals first." });
      const pods = (p.pods || []).filter((x) => x.t && x.u);
      const embeds = [{
        author: { name: "MAIN SPONSOR OF TACTICAL CAPITAL" },
        title: p.n, url: p.u, color: 0x00e65a,
        description: [p.w, p.o ? `**${p.o}**` : ""].filter(Boolean).join("\n\n"),
        image: { url: `${SITE}/assets/sponsors/tradeify-card.png` },
      }];
      if (pods.length) embeds.push({ title: "🎙️ Podcasts", color: 0x00e65a, description: pods.map((x) => `▸ [${x.t.replace(/[\[\]]/g, "")}](${x.u})`).join("\n\n") });
      const buttons = [p.u2 ? { type: 2, style: 5, label: `${p.n} ${p.n1 || ""}`.trim(), url: p.u } : { type: 2, style: 5, label: `Visit ${p.n}`, url: p.u }, p.u2 ? { type: 2, style: 5, label: `${p.n} ${p.n2 || ""}`.trim(), url: p.u2 } : null, p.yt ? { type: 2, style: 5, label: "YouTube", emoji: { name: "▶️" }, url: p.yt } : null].filter(Boolean);
      const body = { ...BOT, embeds, allowed_mentions: { parse: [] } };
      let r = await fetch(`${out.hooks.sponsor}?wait=true&with_components=true`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, components: [{ type: 1, components: buttons }] }) });
      let how = "buttons";
      if (!r.ok) { // a plain channel webhook that won't take buttons: the links go in the card instead
        embeds[0].description += `\n\n${[p.yt ? `[▶️ YouTube](${p.yt})` : "", `[Visit ${p.n}](${p.u})`].filter(Boolean).join("  ·  ")}`;
        r = await fetch(`${out.hooks.sponsor}?wait=true`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); how = "links";
      }
      if (!r.ok) return send(res, 502, { error: r.status === 404 ? "That Discord webhook was deleted. Paste a new one." : `Discord said ${r.status}` });
      return send(res, 200, { ok: true, how });
    }
    if (b.action === "duck-code") {
      // The prize code for the giveaway's winner: see it, set it, or clear it ("" clears).
      const out = await rpc("tac_duck_code", { p_pass: pass, p_op: b.op === "set" ? "set" : "get", p_code: b.op === "set" ? String(b.code || "").slice(0, 200) : null });
      if (!out.ok) return send(res, 400, { error: out.error });
      return send(res, 200, { ok: true, code: out.code || "", seen_at: out.seen_at || null, seen_num: out.seen_num || null, seen_name: out.seen_name || "", drawn: !!out.drawn });
    }
    if (b.action === "leads") {
      const out = await rpc("tac_leads", { p_pass: pass });
      if (!out.ok) return send(res, 401, { error: out.error });
      return send(res, 200, { ok: true, leads: out.leads });
    }
    if (b.action === "duck") {
      const out = await rpc("tac_duck_admin", { p_pass: pass, p_action: String(b.op || "list"), p_args: b.args && typeof b.args === "object" ? b.args : {} });
      if (!out.ok) return send(res, out.error === "Wrong password." ? 401 : 400, { error: out.error });
      return send(res, 200, out);
    }
    if (b.action === "wins") {
      const out = await rpc("tac_game_wins", { p_pass: pass, p_redeem: b.redeem ? String(b.redeem).slice(0, 20) : null });
      if (!out.ok) return send(res, 401, { error: out.error });
      return send(res, 200, { ok: true, wins: out.wins });
    }
    if (b.action === "save") {
      // an admin page left open from before a field existed doesn't know about it: keep what's saved rather than wipe it
      if (b.data && typeof b.data === "object" && b.data.sponsor === undefined) { try { const cur = await rpc("tac_site_get"); const d0 = (cur && (cur.data || cur)) || {}; if (d0.sponsor) b.data.sponsor = d0.sponsor; } catch { /* saves without it */ } }
      const data = clean(b.data);
      const out = await rpc("tac_site_save", { p_pass: pass, p_data: data, p_who: String(b.who || "").slice(0, 40) || null });
      if (!out.ok) return send(res, 400, { error: out.error });
      const p = b.post || {}, posted = [], errors = [];
      for (const [k, make] of [["schedule", scheduleMsg], ["deals", dealsMsg]]) {
        if (!p[k]) continue;
        if (!out.hooks[k]) { errors.push(`No Discord channel set for ${k}. Add it in Settings.`); continue; }
        try {
          const png = k === "schedule" ? Buffer.from(await schedulePng(data)) : null;
          await post(out.hooks[k], make(data, !!p.everyone), png); posted.push(k);
        } catch (e) { errors.push(`${k}: ${e.message}`); }
      }
      return send(res, 200, { ok: true, posted, errors });
    }
    const out = await rpc("tac_site_save", { p_pass: pass });
    if (!out.ok) return send(res, 401, { error: out.error });
    return send(res, 200, { ok: true, hooks: { schedule: !!out.hooks.schedule, deals: !!out.hooks.deals, sponsor: !!out.hooks.sponsor } });
  } catch {
    return send(res, 503, { error: "Couldn't reach the database. Try again." });
  }
};
