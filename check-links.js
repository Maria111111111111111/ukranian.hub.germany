#!/usr/bin/env node
/* Перевірка зовнішніх посилань (потрібна мережа; без залежностей, Node ≥ 18).
 *
 *   node tools/check-links.js            перевірити всі зовнішні адреси
 *   node tools/check-links.js --list     лише показати, що буде перевірено (мережа не потрібна)
 *   node tools/check-links.js --strict   падати і на попередженнях (блокування ботів, редиректи тощо)
 *
 * Код виходу 1 лише для «битих» адрес: HTTP 404/410 або домен не існує.
 * Усе інше (403/429, 5xx, таймаут, редирект) — попередження: державні сайти часто блокують ботів.
 * ВАЖЛИВО: скрипт НЕ підтверджує актуальність тексту. Він не змінює `lastVerified`:
 * дату ставить лише людина після того, як сама відкрила сторінку (див. PROGRESS.md).
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SKIP = [/your-domain\.example/, /^https?:\/\/(www\.)?(w3|schema)\.org/, /localhost|127\.0\.0\.1/, /[{}$]/];
const SOURCES = () => [...fs.readdirSync(ROOT).filter(f => f.endsWith(".html")), "js/resources.js"];

function extractUrls(text) {
  return [...text.matchAll(/https?:\/\/[^\s"'<>)\]\\`]+/g)]
    .map(m => m[0].replace(/&amp;/g, "&").replace(/[.,;:]+$/, ""))
    .filter(u => !SKIP.some(re => re.test(u)));
}

function collect(root = ROOT) {
  const map = new Map(); // url -> Set(файли)
  for (const f of SOURCES()) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) continue;
    for (const u of extractUrls(fs.readFileSync(p, "utf8"))) {
      if (!map.has(u)) map.set(u, new Set());
      map.get(u).add(f);
    }
  }
  return map;
}

// "ok" | "broken" | "warn"
function classify(status, errCode) {
  if (errCode) return errCode === "ENOTFOUND" ? "broken" : "warn";
  if (status >= 200 && status < 300) return "ok";
  if (status === 404 || status === 410) return "broken";
  return "warn";
}

const UA = "Mozilla/5.0 (compatible; ua-hub-link-check/1.0; +manual-review)";
async function probe(url, method, timeout) {
  return fetch(url, { method, redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,*/*" }, signal: AbortSignal.timeout(timeout) });
}

async function check(url, timeout) {
  let res, errCode = null, note = "";
  try { res = await probe(url, "HEAD", timeout); } catch (e) { errCode = (e.cause && e.cause.code) || e.name; }
  // багато сайтів відхиляють HEAD: повторюємо через GET
  if (errCode !== "ENOTFOUND" && (!res || res.status >= 400)) {
    try { res = await probe(url, "GET", timeout); errCode = null; } catch (e) { errCode = (e.cause && e.cause.code) || e.name; }
  }
  const status = res ? res.status : 0;
  let kind = classify(status, errCode);
  if (kind === "ok" && res.url && res.url.replace(/\/$/, "") !== url.replace(/\/$/, "")) { kind = "warn"; note = "редирект → " + res.url; }
  if (kind !== "ok" && !note) note = errCode ? "помилка: " + errCode : "HTTP " + status;
  return { url, kind, note };
}

async function main() {
  const args = process.argv.slice(2);
  const urls = collect();
  if (args.includes("--list")) {
    for (const [u, files] of urls) console.log(u + "  ← " + [...files].join(", "));
    console.log(`\nУсього адрес: ${urls.size}`);
    return 0;
  }
  const timeout = Number((args.find(a => a.startsWith("--timeout=")) || "").split("=")[1]) || 20000;
  const queue = [...urls.keys()], results = [];
  await Promise.all(Array.from({ length: 6 }, async () => { // 6 паралельних запитів
    while (queue.length) results.push(await check(queue.shift(), timeout));
  }));
  const by = k => results.filter(r => r.kind === k).sort((a, b) => a.url.localeCompare(b.url));
  const line = r => `${r.url} — ${r.note} (${[...urls.get(r.url)].join(", ")})`;
  const broken = by("broken"), warn = by("warn");
  console.log(`Перевірено: ${results.length}. OK: ${by("ok").length}. Побиті: ${broken.length}. Попередження: ${warn.length}.`);
  broken.forEach(r => console.log("✗ " + line(r)));
  warn.forEach(r => console.log("! " + line(r)));
  if (process.env.GITHUB_STEP_SUMMARY) {
    const md = [`## Перевірка посилань`, `Перевірено ${results.length}; побиті: **${broken.length}**; попередження: ${warn.length}.`,
      broken.length ? "### Побиті\n" + broken.map(r => "- " + line(r)).join("\n") : "",
      warn.length ? "### Попередження (403/429 = сайт блокує ботів; відкрийте вручну)\n" + warn.map(r => "- " + line(r)).join("\n") : ""].join("\n\n");
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n");
  }
  return broken.length || (args.includes("--strict") && warn.length) ? 1 : 0;
}

module.exports = { extractUrls, collect, classify, check };
if (require.main === module) main().then(c => process.exit(c), e => { console.error(e); process.exit(2); });
