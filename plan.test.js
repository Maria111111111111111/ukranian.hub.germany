// Run: node tests/plan.test.js
const fs = require("fs"), P = require("../js/plan.js");
let fail = 0;
const ok = (label, c) => { if (!c) fail++; console.log((c ? "PASS " : "FAIL ") + label); };
const ids = a => P.buildPlan(a).flatMap(g => g.items.map(i => i.id));
const base = { city: "Köln", stage: "just", level: "none", goals: ["base"] };

const html = fs.readFileSync("plan.html", "utf8");
const opts = [...html.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
ok("select у plan.html збігається з CITIES", JSON.stringify(opts) === JSON.stringify(P.CITIES));
ok("valid: порожні цілі відхиляються", !P.valid({ ...base, goals: [] }));
ok("valid: чужий етап відхиляється", !P.valid({ ...base, stage: "x" }));
ok("щойно приїхав: Anmeldung у 1 групі", P.buildPlan(base)[0].items.some(i => i.id === "anmeldung"));
ok("понад 6 міс: немає Anmeldung, є перевірка", ids({ ...base, stage: "settled" }).includes("anmeldung-check") && !ids({ ...base, stage: "settled" }).includes("anmeldung"));
ok("base: Jobcenter, без роботи/визнання", ids(base).includes("jobcenter") && !ids(base).includes("jobsuche") && !ids(base).includes("anerkennung"));
ok("низька німецька: курс; B2: курсу немає", ids(base).includes("integrationskurs") && !ids({ ...base, level: "b2" }).includes("integrationskurs"));
ok("B1 + german: пропозиція замість курсу", ids({ ...base, level: "b1", goals: ["german"] }).includes("german"));
ok("recognition: грант згадано перед заявою", /Anerkennungszuschuss[\s\S]*лише потім/.test(P.buildPlan({ ...base, goals: ["recognition"] }).flatMap(g => g.items).find(i => i.id === "anerkennung").why));
ok("Wuppertal отримує примітку IQ", /anerkennungsberatung-iq/.test(JSON.stringify(P.buildPlan({ ...base, city: "Wuppertal", goals: ["recognition"] }))));
ok("work без recognition: перевірка професії", ids({ ...base, goals: ["work"] }).includes("profession"));
const all = P.buildPlan({ ...base, goals: ["base", "work", "recognition", "german"] }).flatMap(g => g.items);
const missing = all.flatMap(i => i.links).map(l => l.href).filter(h => {
  const [f, a] = h.split("#"); if (!fs.existsSync(f)) return true;
  return a && !new RegExp('id="' + a + '"').test(fs.readFileSync(f, "utf8"));
});
ok("усі посилання й якорі існують " + missing.join(","), missing.length === 0);
process.exit(fail ? 1 : 0);
