// Run: node tests/pwa.test.js
// Сесія 12: PWA (манифест, іконки, service worker), форма «Повідомити про помилку», друк.
const fs = require("fs");
const vm = require("vm");
let fail = 0;
const ok = (l, c) => { if (!c) fail++; console.log((c ? "PASS " : "FAIL ") + l); };
const read = (f) => fs.readFileSync(f, "utf8");
const pages = fs.readdirSync(".").filter((f) => f.endsWith(".html"));

// ---------- маніфест й іконки ----------
const man = JSON.parse(read("manifest.webmanifest"));
ok("manifest: name, short_name, lang, display standalone", man.name && man.short_name && man.lang === "uk" && man.display === "standalone");
ok("manifest: start_url і scope відносні, start_url існує", !/^(https?:)?\//.test(man.start_url) && man.scope === "./" && fs.existsSync(man.start_url));
function pngSize(f) { const b = fs.readFileSync(f); return b.toString("ascii", 1, 4) === "PNG" ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; }
const need = { "192x192": false, "512x512": false };
let maskable = false, iconsOk = true;
for (const i of man.icons) {
  const s = fs.existsSync(i.src) ? pngSize(i.src) : null;
  if (!s || `${s[0]}x${s[1]}` !== i.sizes) iconsOk = false;
  if (i.purpose === "any" && i.sizes in need) need[i.sizes] = true;
  if (i.purpose === "maskable") maskable = true;
}
ok("manifest: іконки існують і розмір збігається із заявленим", iconsOk);
ok("manifest: є any 192 і 512 та maskable (потрібні для встановлення)", need["192x192"] && need["512x512"] && maskable);
ok("apple-touch-icon 180x180", (pngSize("icons/apple-touch-icon.png") || []).join("x") === "180x180");
ok("manifest: shortcuts вказують на наявні сторінки", (man.shortcuts || []).every((s) => fs.existsSync(s.url)));

// ---------- спільний <head> на всіх сторінках ----------
const badHead = pages.filter((p) => { const t = read(p);
  return !(t.includes('rel="manifest" href="manifest.webmanifest"') && t.includes('name="theme-color"') && t.includes('src="js/site.js"') && t.includes("apple-touch-icon")); });
ok("усі сторінки мають manifest, theme-color, apple-touch-icon, js/site.js" + (badHead.length ? " (немає: " + badHead.join(", ") + ")" : ""), badHead.length === 0);
const noFooterLink = pages.filter((p) => !read(p).includes('href="feedback.html">Повідомити про помилку</a>'));
ok("футер усіх сторінок веде на feedback.html" + (noFooterLink.length ? " (немає: " + noFooterLink.join(", ") + ")" : ""), noFooterLink.length === 0);

// ---------- sw.js: список ----------
const swSrc = read("sw.js");
const listed = [...swSrc.match(/const PRECACHE = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
ok("sw.js: усі адреси з PRECACHE існують", listed.every((u) => u === "./" || fs.existsSync(u)));
ok("sw.js: усі сторінки (крім 404) є в PRECACHE", pages.filter((p) => p !== "404.html").every((p) => listed.includes(p)));
ok("sw.js: 404.html, sw.js, *.md не кешуються при встановленні", !listed.some((u) => u === "404.html" || u === "sw.js" || u.endsWith(".md")));
ok("sw.js: є ./, offline.html, css, js, manifest, іконки", ["./", "offline.html", "css/style.css", "js/site.js", "js/feedback.js", "manifest.webmanifest", "icons/icon-192.png"].every((u) => listed.includes(u)));
ok("sw.js: немає зовнішніх адрес", !/https?:\/\/(?!your-domain)/.test(swSrc.replace(/\/\*[\s\S]*?\*\//g, "")));
const off = read("offline.html");
ok("offline.html: noindex, не в sitemap", /name="robots" content="noindex/.test(off) && !read("sitemap.xml").includes("offline.html"));
ok("sitemap: є feedback.html", read("sitemap.xml").includes("/feedback.html"));

// ---------- sw.js: поведінка (vm із моками) ----------
function makeEnv(fetchImpl) {
  const stores = new Map(); const handlers = {};
  const mkCache = (name) => { if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return { addAll: async (reqs) => { for (const r of reqs) m.set(new URL(r.url).href, "pre:" + r.url); },
      put: async (k, v) => { m.set(k, v); }, match: async (k) => m.get(new URL(k, "https://site.test/sw.js").href) }; }; // як у браузері: відносний ключ від адреси sw.js
  const caches = { open: async (n) => mkCache(n), keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) };
  const self = { location: { origin: "https://site.test" }, addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting() { self.skipped = true; }, clients: { claim() { self.claimed = true; } } };
  // у справжньому SW відносні адреси резолвляться від адреси sw.js; Node вимагає абсолютних
  class SwRequest extends Request { constructor(u, o) { super(typeof u === "string" ? new URL(u, "https://site.test/sw.js").href : u, o); } }
  const ctx = { self, caches, fetch: fetchImpl, Request: SwRequest, Response, URL, Promise, clearTimeout, setTimeout: (f) => setTimeout(f, 5) }; // таймаут стискаємо до 5 мс
  vm.createContext(ctx); vm.runInContext(swSrc, ctx);
  return { handlers, stores, self };
}
const basic = (body) => { const r = new Response(body); Object.defineProperty(r, "type", { value: "basic" }); return r; };
const ev = (req) => { const e = { request: req, waits: [], respondWith(p) { this.p = p; }, waitUntil(p) { this.waits.push(p); } }; return e; };
const text = async (r) => (r && r.text ? r.text() : r);

(async () => {
  // встановлення й активація
  let env = makeEnv(async () => basic("x"));
  const ie = ev(); await new Promise((res) => { ie.waitUntil = (p) => p.then(res); env.handlers.install(ie); });
  const cname = [...env.stores.keys()][0];
  ok("sw install: кеш називається ua-hub-<версія>, кладе всі PRECACHE-адреси", /^ua-hub-/.test(cname) && env.stores.get(cname).size === listed.length);
  ok("sw install: skipWaiting (нова версія діє одразу)", env.self.skipped === true);
  env.stores.set("ua-hub-old", new Map()); env.stores.set("other-app", new Map());
  const ae = ev(); await new Promise((res) => { ae.waitUntil = (p) => p.then(res); env.handlers.activate(ae); });
  ok("sw activate: старий ua-hub-* кеш видалено, чужий лишився, clients.claim", !env.stores.has("ua-hub-old") && env.stores.has("other-app") && env.stores.has(cname) && env.self.claimed === true);

  // онлайн: віддає мережу й зберігає копію без ?query
  env = makeEnv(async () => basic("NET"));
  await env.handlers.install(Object.assign(ev(), { waitUntil: (p) => p }));
  let e = ev(new Request("https://site.test/guides.html?a=1", { method: "GET" })); env.handlers.fetch(e);
  const r1 = await e.p; await Promise.all(e.waits);
  const store = [...env.stores.values()][0];
  ok("sw fetch online: віддає відповідь мережі", (await r1.text()) === "NET");
  ok("sw fetch online: копія зберігається під адресою без ?query", store.has("https://site.test/guides.html"));

  // мережа впала: з кешу
  const CNAME = "ua-hub-" + swSrc.match(/const VERSION = "([^"]+)"/)[1];
  env = makeEnv(async () => { throw new TypeError("offline"); });
  env.stores.set(CNAME, new Map([["https://site.test/plan.html", basic("CACHED-PLAN")], ["https://site.test/offline.html", basic("OFFLINE-PAGE")]]));
  e = ev(new Request("https://site.test/plan.html?x=1")); env.handlers.fetch(e);
  ok("sw fetch offline: сторінка з кешу (також із ?query)", (await text(await e.p)) === "CACHED-PLAN");
  e = ev(Object.assign(new Request("https://site.test/unknown.html"), {})); Object.defineProperty(e.request, "mode", { value: "navigate" }); env.handlers.fetch(e);
  ok("sw fetch offline: невідома сторінка (navigate) → offline.html", (await text(await e.p)) === "OFFLINE-PAGE");
  e = ev(new Request("https://site.test/js/unknown.js")); env.handlers.fetch(e);
  const miss = await e.p;
  ok("sw fetch offline: невідомий скрипт → помилка мережі, не offline.html", miss.type === "error");

  // мережа «висить»: після таймауту береться кеш
  env = makeEnv(() => new Promise(() => {}));
  env.stores.set(CNAME, new Map([["https://site.test/index.html", basic("CACHED-INDEX")]]));
  e = ev(new Request("https://site.test/index.html")); env.handlers.fetch(e);
  ok("sw fetch: мережа не відповідає → кеш після таймауту", (await text(await e.p)) === "CACHED-INDEX");

  // не чіпає POST і чужі домени; не кешує помилки
  env = makeEnv(async () => basic("x"));
  e = ev(new Request("https://site.test/feedback.html", { method: "POST", body: "a" })); env.handlers.fetch(e);
  ok("sw fetch: POST не перехоплюється", e.p === undefined);
  e = ev(new Request("https://other.test/a.js")); env.handlers.fetch(e);
  ok("sw fetch: чужий домен не перехоплюється", e.p === undefined);
  env = makeEnv(async () => { const r = new Response("nf", { status: 404 }); Object.defineProperty(r, "type", { value: "basic" }); return r; });
  e = ev(new Request("https://site.test/nope.html")); env.handlers.fetch(e); const nf = await e.p; await Promise.all(e.waits);
  ok("sw fetch: 404 віддається як є й не кешується", nf.status === 404 && ![...env.stores.values()].some((m) => m.has("https://site.test/nope.html")));

  // ---------- форма ----------
  const fb = require("../js/feedback.js");
  ok("форма: порожнє або коротке повідомлення відхиляється", fb.validate({ type: "link", message: "" }) !== "" && fb.validate({ message: "коротко" }) !== "");
  ok("форма: нормальне повідомлення проходить", fb.validate({ type: "outdated", message: "Сума в гайді застаріла, див. офіційну сторінку." }) === "");
  ok("форма: джерело без https:// і поганий e-mail відхиляються", fb.validate({ message: "Достатньо довге повідомлення", source: "ftp://x" }) !== "" && fb.validate({ message: "Достатньо довге повідомлення", reply: "не пошта" }) !== "");
  ok("форма: необов'язкові поля можна лишити порожніми", fb.validate({ message: "Достатньо довге повідомлення", source: "", reply: "" }) === "");
  const msg = fb.buildMessage({ type: "link", page: "guide-anmeldung.html", message: "Посилання на запис не відкривається.", source: "https://example.org/a", reply: "me@example.org" });
  ok("форма: тема містить тип і сторінку, тіло — текст, джерело, e-mail", msg.subject.includes("Посилання не відкривається") && msg.subject.includes("guide-anmeldung.html") && msg.body.includes("не відкривається") && msg.body.includes("https://example.org/a") && msg.body.includes("me@example.org"));
  ok("форма: невідомий тип → «Інше»; керівні символи прибираються", fb.buildMessage({ type: "<script>", message: "a\u0000bcdefghijk" }).body.includes("Тип: Інше") && !fb.buildMessage({ message: "a\u0000bcdefghijk" }).body.includes("\u0000"));
  const mt = fb.buildMailto("a@b.de", msg);
  ok("форма: mailto кодує тему й тіло, переноси рядків CRLF", mt.href.startsWith("mailto:a@b.de?subject=") && mt.href.includes("%0D%0A") && !mt.tooLong);
  const long = fb.buildMailto("a@b.de", fb.buildMessage({ message: "я".repeat(1500), page: "я".repeat(200), source: "https://example.org/" + "a".repeat(250) }));
  ok("форма: задовгий лист позначається (запасний шлях — копіювання)", long.tooLong === true);
  ok("форма: токен оператора не вважається адресою", !fb.validEmail("{{OPERATOR_EMAIL}}") && fb.validEmail("me@example.org"));
  ok("форма: сторінка з ?page= і з referrer (лише свій сайт)",
    fb.guessPage("?page=guide-jobcenter.html", "", "https://s.test") === "guide-jobcenter.html" &&
    fb.guessPage("", "https://s.test/plan.html#x", "https://s.test") === "plan.html" &&
    fb.guessPage("", "https://evil.test/plan.html", "https://s.test") === "" &&
    fb.guessPage("", "https://s.test/feedback.html", "https://s.test") === "");
  ok("форма: guessPage переживає зламане кодування", fb.guessPage("?page=%E0%A4%A", "", "") === "");
  const fh = read("feedback.html");
  ok("feedback.html: data-email (токен або вже підставлений e-mail), скрипт підключено, без інлайн-скриптів", /data-email="(\{\{OPERATOR_EMAIL\}\}|[^"\s@]+@[^"\s@]+\.[^"\s@]+)"/.test(fh) && fh.includes('src="js/feedback.js"') && !/<script(?![^>]*(src=|ld\+json))/.test(fh));
  const ids = [...fh.matchAll(/<(?:input|textarea)[^>]*\bid="([^"]+)"/g)].map((m) => m[1]);
  ok("feedback.html: кожне поле з id має <label for> (прев'ю листа: aria-label)", ids.length >= 4 && ids.filter((i) => i !== "fb-preview").every((i) => fh.includes('for="' + i + '"')) && /id="fb-preview"[^>]*aria-label=/.test(fh));
  ok("feedback.html: у js/feedback.js немає токена оператора (його замінює DEPLOY, а в js він ламав би перевірку)", !read("js/feedback.js").includes("{{OPERATOR_"));
  ok("feedback.html: попередження не писати паспортні дані й номери справ", /Паспортні дані/.test(fh) && /номери справ/.test(fh));

  // ---------- друк, політика конфіденційності ----------
  const css = read("css/style.css");
  const pr = css.slice(css.lastIndexOf("/* ---- Друк"));
  ok("друк: ховає шапку, футер, форми й кнопки; тримає блоки цілими", [".site-header", ".site-footer", ".plan-actions", ".guide-toc", "break-inside:avoid"].every((s) => pr.includes(s)));
  ok("друк: зовнішні посилання друкуються з адресою, внизу адреса й дата", pr.includes('a[href^="http"]::after') && pr.includes("data-print-url") && pr.includes("data-print-date"));
  const site = read("js/site.js");
  ok("site.js: реєстрація SW лише для https/localhost, розкриття <details> перед друком", /https:/.test(site) && /localhost/.test(site) && site.includes("beforeprint") && site.includes("afterprint") && site.includes("details:not([open])"));
  const ds = read("datenschutz.html");
  ok("Datenschutz описує кеш (service worker) і форму «Повідомити про помилку»", /service worker/.test(ds) && /Повідомити про помилку/.test(ds));
  ok("Datenschutz досі каже, що статистики немає (рішення про аналітику)", /не збирає статистику/.test(ds));
  const wf = read(".github/workflows/deploy.yml"), ci = read("tools/ci.sh");
  ok("Deploy оновлює версію кешу перед збіркою, CI перевіряє список", wf.indexOf("build-sw.py") > wf.indexOf("check-before-publish") && wf.indexOf("build-sw.py") < wf.indexOf("build-site.sh") && ci.includes("build-sw.py --check"));

  process.exit(fail ? 1 : 0);
})();
