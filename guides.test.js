// Run: node tests/guides.test.js — структурні вимоги до кожного guide-*.html (закриває пункт backlog із сесії 6)
const fs = require("fs");
let fail = 0; const ok = (l, c) => { if (!c) fail++; console.log((c ? "PASS " : "FAIL ") + l); };
const SECTIONS = ["summary", "status", "documents", "steps", "phrases", "problems", "glossary", "city", "next", "sources"];
const guides = fs.readdirSync(".").filter(f => /^guide-.+\.html$/.test(f)).sort();
const hub = fs.readFileSync("guides.html", "utf8"), sitemap = fs.readFileSync("sitemap.xml", "utf8");
const validDate = s => { const [d, m, y] = s.split(".").map(Number), x = new Date(y, m - 1, d); return x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d; };
ok("є гайди для перевірки (≥5)", guides.length >= 5);

for (const f of guides) {
  const t = fs.readFileSync(f, "utf8");
  const ids = [...t.matchAll(/<h2 id="h-([a-z]+)"/g)].map(m => m[1]);
  ok(f + ": 10 розділів у фіксованому порядку", JSON.stringify(ids) === JSON.stringify(SECTIONS));
  ok(f + ": кожен розділ має <section id>", SECTIONS.every(s => t.includes(`<section id="${s}"`)));

  const d = (t.match(/За джерелами станом на (\d{2}\.\d{2}\.\d{4})/) || [])[1];
  ok(f + ": дата «станом на» є й коректна" + (d ? " (" + d + ")" : ""), !!d && validDate(d));
  ok(f + ": чип «Дату перевірки ще не підтверджено» (лише людина його прибирає)", /Дату перевірки ще не підтверджено|Перевірено користувачем/.test(t));

  const src = ((t.split('id="h-sources"')[1] || "").match(/<ul class="guide-sources">([\s\S]*?)<\/ul>/) || [])[1] || "";
  const items = [...src.matchAll(/<li>(.*?)<\/li>/gs)].map(m => m[1]);
  ok(f + ": ≥2 джерела з зовнішнім посиланням", items.filter(i => /href="https?:\/\//.test(i)).length >= 2);
  ok(f + ": кожне джерело каже, відкрито повністю чи лише фрагмент",
    items.length > 0 && items.every(i => /src-note/.test(i) && /(Відкрито повністю|фрагмент|не відкрито|не вдалося)/i.test(i)));
  ok(f + ": є застереження (callout is-warn)", /guide-callout is-warn/.test(t));
  ok(f + ": «Повідомити про помилку» через токен e-mail або вже підставлений mailto", /mailto:(\{\{OPERATOR_EMAIL\}\}|[^"]+@)/.test(t));
  ok(f + ": без залишків шаблону ([[ ]] / TODO)", !/\[\[|\]\]|TODO|ЗАПОВНІТЬ/.test(t));
  ok(f + ": у хабі є готова картка", new RegExp(`<li class="guide-card is-ready">[\\s\\S]*?href="${f}"`).test(hub));
  ok(f + ": є в sitemap.xml", sitemap.includes("/" + f + "<"));
}
process.exit(fail ? 1 : 0);
