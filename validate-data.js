#!/usr/bin/env node
/**
 * Валідатор бази ресурсів (js/resources.js). Без мережі.
 *
 *   node tools/validate-data.js            # нові поля відсутні = попередження (перехідний режим)
 *   node tools/validate-data.js --strict   # нові поля обов'язкові, застарілі поля й міста поза NRW = помилка
 *   node tools/validate-data.js --today=2026-11-20   # фіксована дата (для тестів)
 *
 * Код виходу 1, якщо є помилки. Попередження не ламають збірку, але їх варто розбирати.
 * Після міграції (сесія 4) у check-before-publish.sh перейти на --strict.
 */
"use strict";

const NEW_STR = (v) => typeof v === "string" && v.trim() !== "";
const ISO = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(s) {
  if (!ISO.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}
function daysBetween(a, b) { return Math.floor((b - a) / 86400000); }

/**
 * @param {{RESOURCES:any[], LOCATIONS:any, CATEGORY_TERMS:any, RESOURCE_SCHEMA:any}} data
 * @param {{strict?:boolean, today?:string}} opts
 * @returns {{errors:{id:string,code:string,msg:string}[], warnings:{id:string,code:string,msg:string}[]}}
 */
function validate(data, opts = {}) {
  const { RESOURCES, LOCATIONS, CATEGORY_TERMS, RESOURCE_SCHEMA: SC } = data;
  const strict = !!opts.strict;
  const today = new Date((opts.today || new Date().toISOString().slice(0, 10)) + "T00:00:00Z");
  const errors = [], warnings = [];
  const err = (id, code, msg) => errors.push({ id, code, msg });
  const warn = (id, code, msg) => warnings.push({ id, code, msg });
  // У суворому режимі "м'які" правила стають помилками.
  const soft = (id, code, msg) => (strict ? err : warn)(id, code, msg);

  if (!Array.isArray(RESOURCES)) { err("(база)", "not-array", "RESOURCES має бути масивом"); return { errors, warnings }; }

  const seenIds = new Map(), seenUrls = new Map();
  const cityIds = Object.keys(LOCATIONS.cities || {});
  const stateIds = Object.keys(LOCATIONS.states || {});
  const categories = Object.keys(CATEGORY_TERMS || {});

  RESOURCES.forEach((r, idx) => {
    const id = NEW_STR(r && r.id) ? r.id : `(#${idx + 1})`;

    // ---- id ----
    if (!NEW_STR(r.id)) err(id, "id-missing", "немає id");
    else {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id)) err(id, "id-format", "id має бути kebab-case латиницею (a-z, 0-9, дефіс)");
      if (seenIds.has(r.id)) err(id, "id-duplicate", `дубль id (вже є ресурс №${seenIds.get(r.id) + 1})`);
      else seenIds.set(r.id, idx);
    }

    // ---- текст ----
    if (!NEW_STR(r.name)) err(id, "name-missing", "порожнє name");
    else if (r.name.length > 100) warn(id, "name-long", `name довге (${r.name.length} символів, бажано ≤ 100)`);
    if (!NEW_STR(r.description)) err(id, "description-missing", "порожнє description");
    else if (r.description.length > SC.maxDescription) warn(id, "description-long", `description довге (${r.description.length} > ${SC.maxDescription})`);

    // ---- категорія, мови ----
    if (!categories.includes(r.category)) err(id, "category-unknown", `невідома category "${r.category}" (дозволені: ${categories.join(", ")})`);
    if (!Array.isArray(r.languages) || r.languages.length === 0) err(id, "languages-missing", "languages має бути непорожнім масивом");
    else r.languages.forEach((l) => { if (!SC.languages.includes(l)) err(id, "languages-unknown", `невідома мова "${l}"`); });

    // ---- url ----
    const checkUrl = (u, where) => {
      if (!NEW_STR(u)) { err(id, "url-missing", `${where}: порожній url`); return false; }
      if (!/^https:\/\//.test(u)) err(id, "url-not-https", `${where}: url має починатися з https:// (${u})`);
      if (/\s/.test(u)) err(id, "url-space", `${where}: пробіл в url`);
      if (/your-domain|example\.com|localhost/.test(u)) err(id, "url-placeholder", `${where}: схоже на заглушку (${u})`);
      try { new URL(u); } catch (e) { err(id, "url-invalid", `${where}: некоректний url (${u})`); return false; }
      return true;
    };
    if (checkUrl(r.url, "url")) {
      const u = new URL(r.url);
      if (r.homepageOk !== undefined && typeof r.homepageOk !== "boolean") err(id, "homepageok-type", "homepageOk має бути true/false");
      if ((u.pathname === "/" || u.pathname === "") && !u.search && r.homepageOk !== true) warn(id, "url-homepage", `url веде на головну сторінку (${r.url}); бажано найконкретнішу сторінку`);
      const key = r.url.replace(/\/$/, "");
      if (seenUrls.has(key)) warn(id, "url-duplicate", `той самий url, що й у "${seenUrls.get(key)}"`);
      else seenUrls.set(key, id);
    }
    if (r.cityUrl !== undefined) {
      if (checkUrl(String(r.cityUrl).replace("{city}", "x"), "cityUrl") && !String(r.cityUrl).includes("{city}"))
        err(id, "cityurl-token", "cityUrl має містити {city}");
    }
    if (r.links !== undefined) {
      if (!Array.isArray(r.links)) err(id, "links-type", "links має бути масивом");
      else r.links.forEach((l, i) => {
        if (!l || !l.label || !NEW_STR(l.label.uk)) err(id, "link-label", `links[${i}]: потрібен label.uk`);
        checkUrl(l && l.url, `links[${i}]`);
      });
    }

    // ---- keywords ----
    if (!Array.isArray(r.keywords) || r.keywords.length === 0) warn(id, "keywords-missing", "немає keywords (пошук знаходитиме гірше)");
    else {
      if (r.keywords.some((k) => !NEW_STR(k))) err(id, "keywords-type", "keywords мають бути непорожніми рядками");
      const low = r.keywords.filter(NEW_STR).map((k) => k.toLowerCase());
      const dups = low.filter((k, i) => low.indexOf(k) !== i);
      if (dups.length) warn(id, "keywords-dup", `дублі в keywords: ${[...new Set(dups)].join(", ")}`);
    }

    // ---- географія: старі поля ----
    const cities = Array.isArray(r.cities) ? r.cities : [];
    const states = Array.isArray(r.states) ? r.states : [];
    cities.forEach((c) => { if (!cityIds.includes(c)) err(id, "city-unknown", `місто "${c}" немає в LOCATIONS.cities`); });
    states.forEach((s) => { if (!stateIds.includes(s)) err(id, "state-unknown", `земля "${s}" немає в LOCATIONS.states`); });
    if (r.scope === undefined && !r.nationwide && !r.online && cities.length === 0 && states.length === 0)
      err(id, "geo-missing", "не вказано географію (nationwide / online / cities / states / scope)");
    cities.forEach((c) => {
      const loc = LOCATIONS.cities && LOCATIONS.cities[c];
      if (loc && loc.state !== "NRW") soft(id, "city-not-nrw", `місто "${c}" поза NRW`);
    });

    // ---- застарілі поля (замінені на scope / sourceType) ----
    const legacy = ["official", "nationwide", "states"].filter((f) => r[f] !== undefined);
    if (legacy.length) soft(id, "legacy-field", `застарілі поля: ${legacy.join(", ")} (замінено на scope / sourceType)`);

    // ---- нові поля ----
    const missing = SC.requiredNew.filter((f) => r[f] === undefined);
    if (missing.length) soft(id, "new-fields-missing", `немає нових полів: ${missing.join(", ")}`);

    if (r.scope !== undefined) {
      if (!SC.scope.includes(r.scope)) err(id, "scope-invalid", `scope "${r.scope}" (дозволені: ${SC.scope.join(", ")})`);
      else if (r.scope === "city") {
        if (cities.length === 0) err(id, "scope-city-empty", 'scope "city" вимагає непорожній cities');
      } else if (cities.length > 0) err(id, "scope-cities", `cities дозволено лише зі scope "city" (зараз "${r.scope}")`);
    }
    if (r.cost !== undefined && !SC.cost.includes(r.cost)) err(id, "cost-invalid", `cost "${r.cost}" (дозволені: ${SC.cost.join(", ")})`);
    if (r.sourceType !== undefined) {
      if (!SC.sourceType.includes(r.sourceType)) err(id, "sourcetype-invalid", `sourceType "${r.sourceType}" (дозволені: ${SC.sourceType.join(", ")})`);
      else if (typeof r.official === "boolean" && (r.official !== (r.sourceType === "official")))
        warn(id, "official-mismatch", `official=${r.official}, але sourceType="${r.sourceType}"`);
    }
    if (r.lastVerified === null) warn(id, "date-unverified", "lastVerified: null — ще не перевірено");
    else if (r.lastVerified !== undefined) {
      if (!isRealDate(r.lastVerified)) err(id, "date-invalid", `lastVerified "${r.lastVerified}" має бути реальною датою YYYY-MM-DD`);
      else {
        const d = new Date(r.lastVerified + "T00:00:00Z");
        if (d > today) err(id, "date-future", `lastVerified у майбутньому (${r.lastVerified})`);
        else if (daysBetween(d, today) > SC.maxVerifiedAgeDays) warn(id, "date-stale", `перевірено ${r.lastVerified}: більше ${SC.maxVerifiedAgeDays} днів тому`);
      }
    }
    if (r.firstStep !== undefined) {
      if (!NEW_STR(r.firstStep)) err(id, "firststep-empty", "firstStep порожній");
      else if (r.firstStep.length > SC.maxFirstStep) err(id, "firststep-long", `firstStep довгий (${r.firstStep.length} > ${SC.maxFirstStep})`);
    }
    if (r.documents !== undefined) {
      if (!Array.isArray(r.documents) || r.documents.some((x) => !NEW_STR(x))) err(id, "documents-type", "documents має бути масивом непорожніх рядків");
      else if (r.documents.length > 10) warn(id, "documents-long", `documents: ${r.documents.length} пунктів (бажано ≤ 10)`);
    }
  });

  return { errors, warnings };
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes("--strict");
  const todayArg = (args.find((a) => a.startsWith("--today=")) || "").slice(8) || undefined;
  const path = require("path");
  const R = require(path.join(__dirname, "..", "js", "resources.js"));
  const data = { RESOURCES: R, LOCATIONS: R.LOCATIONS, CATEGORY_TERMS: R.CATEGORY_TERMS, RESOURCE_SCHEMA: R.RESOURCE_SCHEMA };
  const { errors, warnings } = validate(data, { strict, today: todayArg });

  const show = (list, mark) => list.forEach((x) => console.log(`  ${mark} ${x.id}: ${x.msg}  [${x.code}]`));
  console.log(`Ресурсів: ${R.length}. Режим: ${strict ? "strict" : "перехідний"}.`);
  if (errors.length) { console.log(`\nПОМИЛКИ (${errors.length}):`); show(errors, "✗"); }
  if (warnings.length) { console.log(`\nПОПЕРЕДЖЕННЯ (${warnings.length}):`); show(warnings, "!"); }
  console.log(errors.length ? "\n✗ Валідація не пройдена" : `\n✓ Помилок немає${warnings.length ? ` (попереджень: ${warnings.length})` : ""}`);
  process.exit(errors.length ? 1 : 0);
}

if (require.main === module) main();
module.exports = { validate, isRealDate };
