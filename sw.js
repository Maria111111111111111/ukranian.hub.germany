/* Service worker UA Hub Germany (сесія 12).
 * Мета: сайт відкривається без мережі (гайди, чекліст, словник), але актуальність важливіша за швидкість:
 *   • сторінки й файли: СПЕРШУ мережа (таймаут 4 с), кеш лише як запасний варіант;
 *   • усе потрібне для офлайну кладеться в кеш при встановленні (PRECACHE);
 *   • нова версія замінює стару одразу, старі кеші видаляються.
 * Блок між маркерами build-sw генерує `python3 tools/build-sw.py`: не редагуйте вручну.
 * Працює лише через HTTPS або localhost (не через file://). */
"use strict";

// <build-sw:begin>
const VERSION = "7d10eb154f";
const PRECACHE = [
  "./",
  "about.html",
  "arbeit.html",
  "communities.html",
  "contact.html",
  "datenschutz.html",
  "deutsch.html",
  "feedback.html",
  "free-courses.html",
  "guide-anerkennung.html",
  "guide-anmeldung.html",
  "guide-bank.html",
  "guide-housing.html",
  "guide-insurance.html",
  "guide-integrationskurs.html",
  "guide-jobcenter.html",
  "guide-jobsuche.html",
  "guide-kita-school.html",
  "guide-status.html",
  "guides.html",
  "impressum.html",
  "index.html",
  "offline.html",
  "plan.html",
  "scam.html",
  "volunteering.html",
  "woerterbuch.html",
  "css/style.css",
  "js/feedback.js",
  "js/main.js",
  "js/phrases.js",
  "js/plan.js",
  "js/resources.js",
  "js/search.js",
  "js/site.js",
  "favicon.svg",
  "manifest.webmanifest",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];
// <build-sw:end>

const CACHE_PREFIX = "ua-hub-";
const CACHE = CACHE_PREFIX + VERSION;
const NETWORK_TIMEOUT_MS = 4000;
const OFFLINE_PAGE = "offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // cache:"reload" обходить HTTP-кеш браузера, щоб у кеш потрапила свіжа копія
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/** Ключ кешу без ?query і #hash: feedback.html?page=x і feedback.html — одна сторінка. */
function cacheKey(url) {
  const u = new URL(url);
  u.search = ""; u.hash = "";
  return u.href;
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then((v) => { clearTimeout(timer); resolve(v); }, (e) => { clearTimeout(timer); reject(e); });
  });
}

async function networkFirst(event) {
  const request = event.request;
  const cache = await caches.open(CACHE);
  try {
    const response = await withTimeout(fetch(request), NETWORK_TIMEOUT_MS);
    if (response && response.ok && response.type === "basic") {
      // зберігаємо копію для офлайну; помилка квоти не повинна ламати відповідь
      event.waitUntil(cache.put(cacheKey(request.url), response.clone()).catch(() => {}));
    }
    return response;
  } catch (err) {
    const hit = await cache.match(cacheKey(request.url));
    if (hit) return hit;
    if (request.mode === "navigate") {
      const offline = await cache.match(OFFLINE_PAGE);
      if (offline) return offline;
    }
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return; // зовнішні адреси не чіпаємо
  event.respondWith(networkFirst(event));
});
