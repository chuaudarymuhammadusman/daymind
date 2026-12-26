// The export script injects the cache version and same-origin asset paths.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        paths.map((path) => new Request(path, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith("daymind-") && k !== version)
          .map((k) => caches.delete(k)),
      );
    })(),
  );
});

async function openApp(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(request, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (response.ok) return response;
  } catch {
    // Offline and slow launches use the last fully installed bundle.
  } finally {
    clearTimeout(timeout);
  }
  const cache = await caches.open(version);
  return (await cache.match("/index.html")) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (
    request.mode === "navigate" &&
    ["/", "/index.html", "/launch.html"].includes(url.pathname)
  ) {
    event.respondWith(openApp(request));
  } else if (paths.includes(url.pathname)) {
    event.respondWith(
      caches
        .open(version)
        .then(
          async (cache) =>
            (await cache.match(request, { ignoreSearch: true })) ||
            fetch(request),
        ),
    );
  }
});
