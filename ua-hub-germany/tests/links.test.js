// Run: node tests/links.test.js  (мережа не потрібна: перевірка йде на локальному сервері)
const http = require("http");
const { extractUrls, collect, classify, check } = require("../tools/check-links.js");
let fail = 0; const ok = (l, c) => { if (!c) fail++; console.log((c ? "PASS " : "FAIL ") + l); };

ok("extractUrls: href, &amp; і хвостова крапка", JSON.stringify(extractUrls('<a href="https://a.de/x?y=1&amp;z=2">t</a> https://b.de/p.'))
  === JSON.stringify(["https://a.de/x?y=1&z=2", "https://b.de/p"]));
ok("extractUrls: пропускає плейсхолдер домену, w3.org, schema.org, шаблони {city}",
  extractUrls('https://your-domain.example/a http://www.w3.org/2000/svg https://schema.org/x https://c.de/?wo={city} https://d.de/${x}').length === 0);
ok("classify: 200 ok, 404/410 і ENOTFOUND broken, 403/429/500/таймаут warn",
  classify(200) === "ok" && classify(404) === "broken" && classify(410) === "broken" && classify(0, "ENOTFOUND") === "broken"
  && ["403", "429", "500"].every(s => classify(+s) === "warn") && classify(0, "TimeoutError") === "warn");

const urls = collect();
ok("collect: знайдено >50 зовнішніх адрес, жодної з плейсхолдером", urls.size > 50 && [...urls.keys()].every(u => !/your-domain|[{}$]/.test(u)));
ok("collect: адреси з js/resources.js включено", [...urls.values()].some(s => s.has("js/resources.js")));

const srv = http.createServer((q, r) => {
  if (q.url === "/ok") { r.end("hi"); }
  else if (q.url === "/gone") { r.statusCode = 404; r.end(); }
  else if (q.url === "/old") { r.statusCode = 301; r.setHeader("Location", "/ok"); r.end(); }
  else if (q.url === "/nohead") { if (q.method === "HEAD") { r.statusCode = 405; r.end(); } else r.end("hi"); }
  else { r.statusCode = 403; r.end(); }
}).listen(0, async () => {
  const b = "http://127.0.0.1:" + srv.address().port;
  const k = async p => (await check(b + p, 3000)).kind;
  ok("check: 200 → ok", await k("/ok") === "ok");
  ok("check: 404 → broken", await k("/gone") === "broken");
  ok("check: редирект → warn", await k("/old") === "warn");
  ok("check: HEAD 405, GET 200 → ok (запасний GET)", await k("/nohead") === "ok");
  ok("check: 403 → warn (бот заблокований)", await k("/blocked") === "warn");
  srv.close(); process.exit(fail ? 1 : 0);
});
