/* Pleyi service worker — it is what lets the site be installed as an app
   (an icon on the phone's home screen, opening without the browser bars).

   It doesn't cache the site: every page and file still comes from the
   network, and the ?v=N on each link keeps them fresh as before. Only when
   there is no connection does a page request get the small offline page. */

const CACHE = "pleyi-offline-v1";
const OFFLINE_URL = "/offline.html";

// Where the browser can't keep files (blocked storage, some private modes)
// the worker installs anyway — the app still installs, just with no
// offline page.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      // Lets the page request start while the worker is still waking up.
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })()
  );
});

/* The daily reminder (lib/daily-reminder.js sends it): a notification, and
   a tap on it opens the student's page — the open tab if there is one. */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const en = data.lang === "en";
  event.waitUntil(
    self.registration.showNotification(data.title || "Pleyi", {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/badge-96.png",
      tag: data.tag || "pleyi-daily",
      lang: en ? "en" : "he",
      dir: en ? "ltr" : "rtl",
      data: { url: data.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const same = open.find((c) => c.url === url) || open.find((c) => new URL(c.url).origin === self.location.origin);
      if (same) {
        if (same.url !== url && "navigate" in same) await same.navigate(url).catch(() => {});
        return same.focus();
      }
      return self.clients.openWindow(url);
    })()
  );
});

// The browser renewed the push address: tell the server the new one.
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const old = event.oldSubscription;
      const options = (old && old.options) || {};
      if (!options.applicationServerKey) return;
      const sub = event.newSubscription || (await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: options.applicationServerKey }));
      await fetch("/api/reminder/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ old: old && old.endpoint, subscription: sub.toJSON() }),
      });
    })().catch(() => {})
  );
});

// On the computer (localhost) a failed page means the local server is off,
// not that the internet is down — let the browser show its own error.
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(self.location.hostname);

// Pages only — files, API calls and the game rooms' socket go straight to
// the network without the worker.
self.addEventListener("fetch", (event) => {
  if (IS_LOCAL || event.request.mode !== "navigate") return;
  event.respondWith(
    (async () => {
      try {
        return (await event.preloadResponse) || (await fetch(event.request));
      } catch {
        return (await caches.match(OFFLINE_URL)) || Response.error();
      }
    })()
  );
});
