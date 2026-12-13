// Run: node tests/pages10.test.js
const fs = require("fs");
let fail = 0; const ok = (l, c) => { if (!c) fail++; console.log((c ? "PASS " : "FAIL ") + l); };
for (const f of ["woerterbuch.html", "scam.html"]) {
  const t = fs.readFileSync(f, "utf8");
  const lis = [...t.matchAll(/<li><span class="de">(.*?)<\/span><span class="uk">(.*?)<\/span><\/li>/g)];
  ok(f + ": фрази мають німецьку й українську частини", lis.length > 5 && lis.every(m => m[1].trim() && m[2].trim()));
  ok(f + ": є js/phrases.js, без інлайн-скриптів", t.includes('src="js/phrases.js"') && !/<script(?![^>]*(src=|ld\+json))/.test(t));
  const toc = [...t.matchAll(/href="#([a-z-]+)"/g)].map(m => m[1]).filter(i => !/^h-/.test(i));
  ok(f + ": усі пункти змісту мають секцію " + toc.join(","), toc.every(i => t.includes('id="' + i + '"')));
}
const s = fs.readFileSync("scam.html", "utf8");
ok("scam: 110, 112 і 116 016 присутні", ["110", "112", "116 016"].every(n => s.includes(n)));
ok("scam: нема обіцянок «гарантовано поверне»", !/гарантовано (поверн|поверт)/i.test(s));
const w = fs.readFileSync("woerterbuch.html", "utf8");
ok("словник: фрази з усіх 5 гайдів", ["anmeldung", "jobcenter", "integrationskurs", "anerkennung", "jobsuche"].every(g => w.includes("guide-" + g + ".html#phrases")));
process.exit(fail ? 1 : 0);
