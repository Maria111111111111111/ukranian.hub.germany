// Run: node tests/validate.test.js
const { validate, isRealDate } = require("../tools/validate-data.js");
const R = require("../js/resources.js");
const base = { LOCATIONS: R.LOCATIONS, CATEGORY_TERMS: R.CATEGORY_TERMS, RESOURCE_SCHEMA: R.RESOURCE_SCHEMA };
const TODAY = "2026-11-22";

const good = () => ({
  id: "test-res", name: "Тест", description: "Короткий опис.", category: "deutsch", languages: ["de"],
  keywords: ["Deutsch", "німецька", "немецкий"], url: "https://www.bamf.de/page/one",
  scope: "city", cities: ["Düsseldorf"], cost: "free", sourceType: "official",
  lastVerified: "2026-10-01", firstStep: "Запишіться на тест рівня.", documents: ["Паспорт"]
});

let fail = 0;
function codes(list, opts = {}) { return validate(Object.assign({ RESOURCES: list }, opts.data || base), Object.assign({ today: TODAY }, opts)); }
const withBerlin = Object.assign({}, base, { LOCATIONS: { states: Object.assign({ BE: {} }, R.LOCATIONS.states), cities: Object.assign({ Berlin: { state: "BE" } }, R.LOCATIONS.cities) } });
function check(label, list, opts, expect) {
  const { errors, warnings } = codes(list, opts);
  const all = [...errors.map(e => "E:" + e.code), ...warnings.map(w => "W:" + w.code)];
  const ok = expect.every(c => all.includes(c)) && (expect.length > 0 || all.length === 0);
  if (!ok) fail++;
  console.log((ok ? "PASS " : "FAIL ") + label.padEnd(44) + " → [" + all.join(", ") + "]");
}
const mod = (patch) => Object.assign(good(), patch);

check("валідний ресурс без зауважень", [good()], {}, []);
check("дубль id", [good(), good()], {}, ["E:id-duplicate"]);
check("id не kebab-case", [mod({ id: "Test_Res" })], {}, ["E:id-format"]);
check("порожнє name", [mod({ name: " " })], {}, ["E:name-missing"]);
check("невідома категорія", [mod({ category: "foo" })], {}, ["E:category-unknown"]);
check("порожні languages", [mod({ languages: [] })], {}, ["E:languages-missing"]);
check("невідома мова", [mod({ languages: ["fr"] })], {}, ["E:languages-unknown"]);
check("url не https", [mod({ url: "http://www.bamf.de/x" })], {}, ["E:url-not-https"]);
check("url-заглушка", [mod({ url: "https://your-domain.example/x" })], {}, ["E:url-placeholder"]);
check("url = головна сторінка", [mod({ url: "https://www.bamf.de" })], {}, ["W:url-homepage"]);
check("cityUrl без {city}", [mod({ cityUrl: "https://www.bamf.de/s?q=1" })], {}, ["E:cityurl-token"]);
check("links без label.uk", [mod({ links: [{ label: { de: "x" }, url: "https://www.bamf.de/a" }] })], {}, ["E:link-label"]);
check("невідоме місто", [mod({ cities: ["Gotham"] })], {}, ["E:city-unknown"]);
check("місто поза NRW: попередження", [mod({ cities: ["Berlin"] })], { data: withBerlin }, ["W:city-not-nrw"]);
check("місто поза NRW: strict = помилка", [mod({ cities: ["Berlin"] })], { strict: true, data: withBerlin }, ["E:city-not-nrw"]);
check("Berlin відсутній у LOCATIONS → невідоме місто", [mod({ cities: ["Berlin"] })], {}, ["E:city-unknown"]);
check("scope city без cities", [mod({ cities: [] })], {}, ["E:scope-city-empty"]);
check("cities зі scope nrw", [mod({ scope: "nrw" })], {}, ["E:scope-cities"]);
check("невалідний scope", [mod({ scope: "world", cities: [] })], {}, ["E:scope-invalid"]);
check("невалідний cost", [mod({ cost: "cheap" })], {}, ["E:cost-invalid"]);
check("невалідний sourceType", [mod({ sourceType: "gov" })], {}, ["E:sourcetype-invalid"]);
check("official ≠ sourceType (перехідний)", [mod({ official: false })], {}, ["W:official-mismatch", "W:legacy-field"]);
check("застаріле поле: strict = помилка", [mod({ official: true })], { strict: true }, ["E:legacy-field"]);
check("lastVerified: null → попередження", [mod({ lastVerified: null })], {}, ["W:date-unverified"]);
check("lastVerified: null у strict не помилка", [mod({ lastVerified: null })], { strict: true }, ["W:date-unverified"]);
check("головна сторінка + homepageOk → тихо", [mod({ url: "https://www.bamf.de", homepageOk: true })], {}, []);
check("homepageOk не boolean", [mod({ homepageOk: "yes" })], {}, ["E:homepageok-type"]);
check("нереальна дата (31 листопада)", [mod({ lastVerified: "2026-11-31" })], {}, ["E:date-invalid"]);
check("дата в майбутньому", [mod({ lastVerified: "2027-01-01" })], {}, ["E:date-future"]);
check("дата застаріла (>365 днів)", [mod({ lastVerified: "2025-01-01" })], {}, ["W:date-stale"]);
check("firstStep задовгий", [mod({ firstStep: "я".repeat(201) })], {}, ["E:firststep-long"]);
check("documents не масив рядків", [mod({ documents: [1] })], {}, ["E:documents-type"]);
{ const r = good(); delete r.scope; delete r.cities; delete r.cost; delete r.sourceType; delete r.lastVerified; delete r.firstStep; r.nationwide = true;
  check("старий формат: нові поля = попередження", [r], {}, ["W:new-fields-missing"]);
  check("старий формат у strict = помилка", [r], { strict: true }, ["E:new-fields-missing"]);
  delete r.nationwide; check("немає жодної географії", [r], {}, ["E:geo-missing"]); }

const realDates = [["2024-02-29", true], ["2023-02-29", false], ["2026-13-01", false], ["26-01-01", false]];
realDates.forEach(([d, exp]) => { const ok = isRealDate(d) === exp; if (!ok) fail++; console.log((ok ? "PASS " : "FAIL ") + ("isRealDate " + d).padEnd(44)); });

// Реальна база: у strict-режимі помилок бути не повинно. Береться справжня сьогоднішня дата
// (а не заморожена TODAY), інакше свіжі lastVerified вважались би «майбутніми».
const real = validate({ RESOURCES: R, ...base }, { today: new Date().toISOString().slice(0, 10), strict: true });
const okReal = real.errors.length === 0; if (!okReal) fail++;
console.log((okReal ? "PASS " : "FAIL ") + "поточна база без помилок (strict)".padEnd(44) + (okReal ? "" : " → " + real.errors.map(e => e.id + ":" + e.code).join(", ")));

console.log(fail ? `\n${fail} FAILED` : "\nAll tests passed");
process.exit(fail ? 1 : 0);
