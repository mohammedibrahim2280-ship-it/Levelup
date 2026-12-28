const CACHE = "levelup-v2";
const SHELL = ["/", "/manifest.json", "/icon.svg"];
const SYNC_DB = "levelup-sync";
const SYNC_STORE = "mutations";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(async () => (await caches.match(event.request)) || caches.match("/"))
  );
});

function openSyncDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(SYNC_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(SYNC_STORE)) {
        request.result.createObjectStore(SYNC_STORE, { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function queuedMutations() {
  const db = await openSyncDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(SYNC_STORE, "readonly");
    const request = transaction.objectStore(SYNC_STORE).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

self.addEventListener("sync", (event) => {
  if (event.tag === "levelup-sync") {
    event.waitUntil((async () => {
      const db = await openSyncDb();
      const mutations = await queuedMutations();
      for (const mutation of mutations) {
        const response = await fetch(mutation.url, {
          method: mutation.method,
          headers: mutation.headers,
          body: mutation.body,
        });
        if (response.ok) {
          await new Promise((resolve, reject) => {
            const transaction = db.transaction(SYNC_STORE, "readwrite");
            transaction.objectStore(SYNC_STORE).delete(mutation.id);
            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(transaction.error);
          });
        }
      }
    })());
  }
});
