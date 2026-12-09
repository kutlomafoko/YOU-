
const CACHE_NAME = "astra-lumen-v1";

const APP_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json"
];

// INSTALL
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// FETCH
self.addEventListener("fetch", event => {

  const request = event.request;
  const url = new URL(request.url);

  // Only handle requests from this app's own origin.
  if (url.origin !== self.location.origin) return;

  // Only cache normal GET requests.
  if (request.method !== "GET") return;

  event.respondWith(
    caches.match(request).then(cached => {

      if (cached) return cached;

      return fetch(request).then(response => {

        if (response.ok && response.type === "basic") {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });
        }

        return response;
      }).catch(() => {

        if (request.mode === "navigate") {
          return caches.match("./index.html");
        }

        throw new Error("Resource unavailable offline");
      });

    })
  );
});

// RECEIVE PUSH NOTIFICATIONS
self.addEventListener("push", event => {

  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "You have an update." };
  }

  const title = data.title || "Astra Lumen ✧";

  const options = {
    body: data.body || "Something happened in your universe.",
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    tag: data.tag || "astra-notification",
    data: {
      url: data.url || "./index.html"
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// OPEN APP WHEN NOTIFICATION IS TAPPED
self.addEventListener("notificationclick", event => {

  event.notification.close();

  const target = new URL(
    event.notification.data.url || "./index.html",
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windowClients => {

      for (const client of windowClients) {
        if (client.url === target && "focus" in client) {
          return client.focus();
        }
      }

      return clients.openWindow(target);
    })
  );
});
