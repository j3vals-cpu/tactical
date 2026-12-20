// Tactical Capital stream alerts (tacticalcapital.io/live).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch { m = { title: "Tactical Capital", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(m.title || "Tactical Capital", {
    body: m.body || "", tag: m.tag || "tac", renotify: true, icon: "/icons/live-192.png", badge: "/icons/live-192.png",
    data: { url: m.url || "/live" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/live", self.location.origin).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) if (c.url.startsWith(self.location.origin + "/live") && "focus" in c) { if (url !== c.url && "navigate" in c && url.startsWith(self.location.origin)) await c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  })());
});
