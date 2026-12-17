// Run: node tests/search.test.js
const R = require("../js/resources.js");
const S = require("../js/search.js");
S.registerLocations(R.LOCATIONS);
const extra = () => "";
const index = S.buildIndex(R, R.CATEGORY_TERMS, extra);
const run = (query, f = {}) => S.applyFilters(index, R, Object.assign({ query }, f)).map(r => r.id);

let fail = 0;
function expect(label, query, mustInclude, mustExclude = [], f = {}, exact = null) {
  const ids = run(query, f);
  const okIn = mustInclude.every(i => ids.includes(i));
  const okOut = mustExclude.every(i => !ids.includes(i));
  const okExact = exact === null || (ids.length === exact.length && exact.every(i => ids.includes(i)));
  const ok = okIn && okOut && okExact && (mustInclude.length === 0 || ids.length > 0);
  if (!ok) fail++;
  console.log((ok ? "PASS " : "FAIL ") + label.padEnd(46) + " → [" + ids.join(", ") + "]");
}

const DE = ["bamf", "bamf-navi", "vhs-duesseldorf", "goethe-duesseldorf"];
const JOB = ["arbeitsagentur", "germany4ukraine", "ihk-fosa"];
const VOL = ["machmit-diakonie", "drk-duesseldorf", "awo-ehrenamt"];
const NOT_DE = [...JOB, ...VOL, "vitsche"];

console.log("— Russian");
expect("ru: немецкий язык", "немецкий язык", DE, NOT_DE);
expect("ru: работа", "работа", JOB, [...DE, ...VOL, "kursnet"]);
expect("ru: бесплатные курсы", "бесплатные курсы", ["bamf", "bamf-navi"], [...JOB, ...VOL, "goethe-duesseldorf"]);
expect("ru: волонтерство", "волонтерство", VOL, [...DE, ...JOB]);
expect("ru: волонтёрство (ё)", "волонтёрство", VOL);
expect("ru: языковая школа", "языковая школа", ["vhs-duesseldorf", "goethe-duesseldorf"], [...JOB, ...VOL, "bamf", "bamf-navi"]);
expect("ru: работа в Германии", "работа в Германии", JOB, [...DE, ...VOL]);
expect("ru: курсы немецкого", "курсы немецкого", DE, NOT_DE);
expect("ru: украинцы в Берлине (Vitsche — берлинская)", "украинцы в Берлине", ["vitsche"], [...VOL, "vhs-duesseldorf", "hhu-duesseldorf"]);

console.log("— Ukrainian");
expect("uk: німецька мова", "німецька мова", DE, NOT_DE);
expect("uk: робота", "робота", JOB, [...DE, ...VOL]);
expect("uk: безкоштовні курси", "безкоштовні курси", ["bamf", "bamf-navi"], [...JOB, ...VOL, "goethe-duesseldorf"]);
expect("uk: волонтерство", "волонтерство", VOL, [...DE, ...JOB]);
expect("uk: мовна школа", "мовна школа", ["vhs-duesseldorf", "goethe-duesseldorf"], [...JOB, ...VOL]);
expect("uk: українці в Берліні", "українці в Берліні", ["vitsche"], VOL);

console.log("— German");
expect("de: Deutsch lernen", "Deutsch lernen", DE, NOT_DE);
expect("de: Arbeit", "Arbeit", JOB, [...DE, ...VOL, "kursnet"]);
expect("de: kostenlose Kurse", "kostenlose Kurse", ["bamf", "bamf-navi"], [...JOB, ...VOL, "goethe-duesseldorf"]);
expect("de: Ehrenamt", "Ehrenamt", VOL, [...DE, ...JOB]);
expect("de: Sprachschule", "Sprachschule", ["vhs-duesseldorf", "goethe-duesseldorf"], [...JOB, ...VOL, "bamf", "bamf-navi"]);
expect("de: ukrainische Community", "ukrainische Community", ["vitsche"], VOL);

console.log("— English");
expect("en: German courses", "German courses", DE, [...NOT_DE, "daad"]);
expect("en: jobs", "jobs", JOB, [...DE, ...VOL]);
expect("en: free courses", "free courses", ["bamf", "bamf-navi"], [...JOB, ...VOL, "goethe-duesseldorf"]);
expect("en: volunteering", "volunteering", VOL, [...DE, ...JOB]);
expect("en: language school", "language school", ["vhs-duesseldorf", "goethe-duesseldorf"], [...JOB, ...VOL]);
expect("en: Ukrainian community", "Ukrainian community", ["vitsche"], VOL);

console.log("— Other scenarios");
expect("typing: нем", "нем", DE, VOL);
expect("typing: волонтер", "волонтер", VOL);
expect("typo: волонтерсво", "волонтерсво", VOL);
expect("typo: Ehrenamnt", "Ehrenamnt", VOL);
expect("spelling: Duesseldorf", "Duesseldorf Deutsch", ["vhs-duesseldorf", "bamf"], [...VOL]);
expect("literal name: bamf", "bamf", ["bamf", "bamf-navi"]);
expect("literal: daad", "daad", ["daad"], [], {}, ["daad"]);
expect("extra spaces / caps: '  НЕМЕЦКИЙ   Язык '", "  НЕМЕЦКИЙ   Язык ", DE, NOT_DE);
expect("empty query returns all", "", R.map(r => r.id));
expect("whitespace-only query returns all", "   ", R.map(r => r.id));
expect("diploma: признание диплома", "признание диплома", ["ihk-fosa"], DE);
expect("exam: экзамены по немецкому", "экзамены по немецкому", ["goethe-duesseldorf"], JOB);
expect("scholarship: стипендия", "стипендия", ["daad"], DE);
expect("online keyword: онлайн работа", "онлайн работа", JOB, [...VOL]);

console.log("— Search + filters");
const F1 = { city: "Düsseldorf", official: true };
expect("немецкий язык + Düsseldorf + official", "немецкий язык", ["bamf", "bamf-navi", "vhs-duesseldorf"], [...NOT_DE, "goethe-duesseldorf"], F1);
expect("немецкий язык + Köln (no local)", "немецкий язык", ["bamf", "bamf-navi"], ["vhs-duesseldorf", "goethe-duesseldorf"], { city: "Köln" });
expect("немецкий язык + NRW", "немецкий язык", DE, [], { state: "NRW" });
expect("немецкий язык + Bielefeld (no local)", "немецкий язык", ["bamf", "bamf-navi"], ["vhs-duesseldorf"], { city: "Bielefeld" });
expect("немецкий язык + online only", "немецкий язык", ["bamf", "bamf-navi"], ["vhs-duesseldorf", "goethe-duesseldorf"], { online: true });
expect("работа + Düsseldorf + category arbeit", "работа", JOB, VOL, { city: "Düsseldorf", category: "arbeit" });
expect("работа + category deutsch → empty", "работа", [], [], { category: "deutsch" }, []);
expect("Ehrenamt + lang uk → empty", "Ehrenamt", [], [], { lang: "uk" }, []);
expect("Ehrenamt + Köln → only the Germany-wide NGO (no local Düsseldorf ones)", "Ehrenamt", ["vitsche"], VOL, { city: "Köln" });
expect("работа + lang uk (no auto lang filter)", "работа", ["germany4ukraine"], ["arbeitsagentur"], { lang: "uk" });
expect("query clear restores filters only", "", DE, [], { category: "deutsch", city: "Düsseldorf" }, DE);
expect("job in Köln (query text location)", "курсы немецкого Köln", ["bamf", "bamf-navi"], ["vhs-duesseldorf"]);
expect("query text 'Дюссельдорф' narrows", "немецкий язык Дюссельдорф", DE);
expect("query text 'NRW' ", "волонтерство NRW", VOL);
expect("unknown place word (non-NRW) → nothing", "волонтерство Бавария", [], VOL);

console.log("— covers() by scope");
const chk = (label, cond) => { if (!cond) fail++; console.log((cond ? "PASS " : "FAIL ") + label); };
chk("scope de → everywhere", S.covers({ scope: "de" }, { city: "Köln" }) && S.covers({ scope: "de" }, { state: "BY" }));
chk("scope nrw → NRW city, not other state", S.covers({ scope: "nrw" }, { city: "Köln" }) && !S.covers({ scope: "nrw" }, { state: "BY" }));
chk("scope city → only its city", S.covers({ scope: "city", cities: ["Köln"] }, { city: "Köln" }) && !S.covers({ scope: "city", cities: ["Köln"] }, { city: "Essen" }));
chk("online → everywhere", S.covers({ scope: "city", cities: ["Köln"], online: true }, { city: "Essen" }));
chk("no place selected → covers", S.covers({ scope: "city", cities: ["Köln"] }, {}));
chk("LOCATIONS only NRW", Object.keys(R.LOCATIONS.states).join() === "NRW" && Object.values(R.LOCATIONS.cities).every(c => c.state === "NRW"));
chk("migrated: no legacy fields in data", R.every(r => r.official === undefined && r.nationwide === undefined && r.states === undefined));

console.log("— Cost / source type filters");
const FREE = R.filter(r => r.cost === "free").map(r => r.id);
const PAID = R.filter(r => r.cost === "paid").map(r => r.id);
const OFFICIAL = R.filter(r => r.sourceType === "official").map(r => r.id);
const NGO = R.filter(r => r.sourceType === "ngo").map(r => r.id);
expect("cost=free: exactly the free ones", "", FREE, PAID, { cost: "free" }, FREE);
expect("cost=paid: exactly the paid ones", "", PAID, FREE, { cost: "paid" }, PAID);
expect("sourceType=official = legacy official flag", "", OFFICIAL, NGO, { sourceType: "official" }, OFFICIAL);
expect("sourceType=ngo", "", NGO, OFFICIAL, { sourceType: "ngo" }, NGO);
expect("sourceType=community (none yet) → empty", "", [], [], { sourceType: "community" }, R.filter(r => r.sourceType === "community").map(r => r.id));
expect("filters combine: free + official + deutsch", "", ["bamf-navi"], [...PAID, ...NGO], { cost: "free", sourceType: "official", category: "deutsch" });
expect("free + query + city", "немецкий язык", [], PAID, { cost: "free", city: "Köln" });
expect("filters reset → all", "", R.map(r => r.id), [], { cost: "", sourceType: "" }, R.map(r => r.id));

console.log("— verificationStatus");
const NOW = new Date(Date.UTC(2026, 10, 25));
chk("null date → unverified (no invented date)", S.verificationStatus({ lastVerified: null }, NOW).state === "unverified" && S.verificationStatus({ lastVerified: null }, NOW).date === null);
chk("missing field → unverified", S.verificationStatus({}, NOW).state === "unverified");
chk("malformed date → unverified", S.verificationStatus({ lastVerified: "22.11.2026" }, NOW).state === "unverified");
chk("4 days old → fresh", S.verificationStatus({ lastVerified: "2026-11-21" }, NOW).state === "fresh");
chk("365 days → still fresh", S.verificationStatus({ lastVerified: "2025-11-25" }, NOW, 365).state === "fresh");
chk("366 days → stale", S.verificationStatus({ lastVerified: "2025-11-24" }, NOW, 365).state === "stale");
chk("future date → fresh", S.verificationStatus({ lastVerified: "2026-12-01" }, NOW).state === "fresh");
chk("ageDays computed", S.verificationStatus({ lastVerified: "2026-11-15" }, NOW).ageDays === 10);

console.log("— Places outside NRW");
chk("uk: Бавария → Баварія", S.detectOutsideNrw("волонтерство Бавария") === "Баварія");
chk("uk inflected: у Берліні", S.detectOutsideNrw("робота у Берліні") === "Берлін");
chk("ru inflected: в Берлине", S.detectOutsideNrw("украинцы в Берлине") === "Берлін");
chk("de: München / Muenchen", S.detectOutsideNrw("Deutschkurs München") === "Мюнхен" && S.detectOutsideNrw("Deutschkurs Muenchen") === "Мюнхен");
chk("multi-word: Baden-Württemberg", S.detectOutsideNrw("Jobs Baden-Württemberg") === "Баден-Вюртемберг");
chk("Sachsen-Anhalt beats Sachsen", S.detectOutsideNrw("Sachsen-Anhalt") === "Саксонія-Ангальт");
chk("NRW cities are NOT outside", ["Köln", "Düsseldorf", "Essen", "Bonn", "Münster", "Дюссельдорф", "Кельн"].every(c => S.detectOutsideNrw("курсы " + c) === null));
chk("plain queries → null", S.detectOutsideNrw("немецкий язык") === null && S.detectOutsideNrw("") === null);
chk("detect does not change matching (Берлин still finds Vitsche)", run("украинцы в Берлине").includes("vitsche"));

console.log("— No results");
expect("gibberish → empty", "qwxzvbn", [], [], {}, []);
expect("irrelevant: космос", "космос", [], [], {}, []);

console.log(fail ? `\n${fail} test(s) FAILED` : "\nAll tests passed");
process.exit(fail ? 1 : 0);
