/* ==========================================================
   UA Hub Germany — search.js
   Multilingual (uk / ru / de / en) client-side search.
   No dependencies. Works in the browser (window.UAHubSearch)
   and in Node (module.exports) so it can be tested.

   How it works
   1. normalize(): lower-case, ё/й/і/ї/ы/є/э/ґ unified, ь/' removed,
      ß→ss, umlauts stripped, ae/oe/ue folded. Cyrillic is kept.
   2. stem(): light suffix stripping for Cyrillic and Latin words,
      so "курсы / курсів / курсов" or "Kurs / Kurse / Kursen" meet.
   3. CONCEPTS: a synonym dictionary. Every word of every language
      is mapped to a language-independent concept id (e.g. "job").
   4. Each resource is indexed as a set of concepts (from keywords,
      category terms, name and description). A query is split into
      units; every unit must match (AND).
   5. Evidence tiers: concepts found in keywords/category terms are
      "strong"; concepts found only in name/description are "medium".
      If strong matches exist, medium-only matches are dropped.
   ========================================================== */
(function (root) {
  "use strict";

  /* ---------------- Normalization ---------------- */
  function normalize(input) {
    let s = String(input == null ? "" : input).toLowerCase();
    s = s
      .replace(/ё/g, "е").replace(/й/g, "и").replace(/ї/g, "и").replace(/і/g, "и")
      .replace(/ы/g, "и").replace(/є/g, "е").replace(/э/g, "е").replace(/ґ/g, "г")
      .replace(/[ъь'’ʼ`]/g, "")
      .replace(/ß/g, "ss");
    s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");   // ä→a, ö→o, ü→u …
    s = s.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u"); // duesseldorf = düsseldorf
    s = s.replace(/[^a-z0-9\u0400-\u04ff]+/g, " ").trim();    // keeps Cyrillic
    return s;
  }
  function tokenize(s) { const n = normalize(s); return n ? n.split(" ") : []; }

  /* ---------------- Light stemmer ---------------- */
  const CYR_SUFFIXES = ["ами", "ями", "ого", "ему", "ому", "ими", "ов", "ев", "ив", "ей", "ах", "ях", "ам", "ям",
    "ом", "ем", "их", "ии", "ои", "ая", "яя", "ое", "ее", "ие", "ую", "юю", "ою", "ию", "ия", "а", "я", "у", "ю", "е", "и", "о"]
    .sort((a, b) => b.length - a.length);
  const LAT_SUFFIXES = ["ungen", "ung", "ing", "en", "es", "e", "n"];
  const isCyr = (w) => /[\u0400-\u04ff]/.test(w);

  function stemOnce(w) {
    if (isCyr(w)) {
      for (const suf of CYR_SUFFIXES) {
        if (w.length - suf.length >= 3 && w.endsWith(suf)) return w.slice(0, -suf.length);
      }
      return w;
    }
    let x = w;
    if (x.length >= 5 && x.endsWith("s") && !/(ss|us|is)$/.test(x)) x = x.slice(0, -1);
    for (const suf of LAT_SUFFIXES) {
      if (x.length - suf.length >= 4 && x.endsWith(suf)) return x.slice(0, -suf.length);
    }
    return x;
  }
  function stem(w) {
    if (/^\d+$/.test(w)) return w;
    const a = stemOnce(w);
    return isCyr(a) && a !== w ? stemOnce(a) : a; // second pass only for Cyrillic
  }

  /* ---------------- Stop words ---------------- */
  const STOP = new Set([
    // ru
    "в", "на", "по", "для", "и", "или", "с", "со", "у", "из", "от", "к", "как", "где", "что", "мне", "нужен", "нужна",
    "нужно", "хочу", "найти", "ищу", "искать", "про", "о", "об", "за",
    // uk
    "в", "у", "на", "по", "для", "і", "та", "й", "або", "з", "із", "від", "до", "як", "де", "що", "мені", "потрібен",
    "потрібна", "потрібно", "хочу", "знайти", "шукаю", "про", "за",
    // de
    "in", "im", "am", "für", "und", "oder", "mit", "bei", "von", "zu", "zum", "zur", "der", "die", "das", "ein", "eine",
    "ich", "suche", "finden", "nach", "auf", "aus",
    // en
    "for", "and", "or", "with", "at", "of", "to", "the", "a", "an", "i", "need", "find", "looking", "on"
  ].map(normalize));

  /* ---------------- Synonym dictionary ----------------
     concept id → words in uk / ru / de / en (any inflection works,
     all entries are normalized + stemmed the same way as queries). */
  const CONCEPTS = {
    german: ["немецкий", "немецкого", "немецкому", "немецким", "немецком", "немецкая", "немецкие", "немецких", "немецки",
      "німецька", "німецької", "німецьку", "німецький", "німецького", "німецькою", "німецькі", "німецьких", "німецьки",
      "deutsch", "deutsche", "deutschen", "german", "deutschkurs"],
    language: ["язык", "языка", "языки", "языке", "языком", "языковой", "языковая", "языковые", "языковых",
      "мова", "мови", "мову", "мовний", "мовна", "мовні", "мовних", "мовою",
      "language", "languages", "sprache", "sprachen", "sprachlich"],
    learn: ["учить", "учиться", "изучать", "изучение", "изучить", "обучение", "обучаться", "вивчати", "вивчення",
      "вчити", "вчитися", "навчання", "навчатися", "lernen", "lern", "lernt", "learn", "learning"],
    course: ["курс", "курсы", "курсов", "курсах", "курси", "курсів", "курсах", "kurs", "kurse", "kursen", "course", "courses",
      "class", "classes", "занятия", "заняття", "unterricht"],
    free: ["бесплатный", "бесплатные", "бесплатно", "бесплатных", "безкоштовний", "безкоштовні", "безкоштовно", "безкоштовних",
      "безплатний", "безплатні", "безплатно", "kostenlos", "kostenlose", "kostenlosen", "kostenfrei", "gratis", "free"],
    paid: ["платный", "платные", "платно", "платные", "платні", "платний", "kostenpflichtig", "kostenpflichtige", "paid"],
    job: ["работа", "работу", "работы", "работе", "работой", "работать", "робота", "роботу", "роботи", "роботі", "роботою",
      "працювати", "працевлаштування", "трудоустройство", "вакансия", "вакансии", "вакансию", "вакансія", "вакансії", "вакансій",
      "job", "jobs", "jobsuche", "arbeit", "arbeiten", "arbeitssuche", "arbeitsplatz", "stellenangebote", "stellensuche",
      "work", "employment", "vacancy", "vacancies", "career"],
    volunteer: ["волонтерство", "волонтер", "волонтеры", "волонтерский", "волонтерская", "волонтерська", "волонтерські",
      "волонтерством", "волонтерить", "добровольчество", "добровольцы",
      "ehrenamt", "ehrenamtlich", "freiwillig", "freiwillige", "freiwilliger", "freiwilligenarbeit",
      "volunteer", "volunteers", "volunteering"],
    community: ["сообщество", "сообщества", "сообществ", "спільнота", "спільноти", "спільнот", "комьюнити", "комюніті",
      "gemeinschaft", "gemeinschaften", "community", "communities", "verein"],
    ukrainian: ["украинцы", "украинец", "украинцев", "украинский", "украинская", "украинские", "украинцам", "украина", "украине",
      "україна", "україні", "українці", "українців", "український", "українська", "українські",
      "ukrainian", "ukrainians", "ukraine", "ukrainer", "ukrainisch", "ukrainische", "ukrainischen"],
    integration: ["интеграция", "интеграционный", "интеграционные", "інтеграція", "інтеграційний", "інтеграційні",
      "integration", "integrationskurs", "integrationskurse"],
    recognition: ["признание", "признать", "визнання", "визнати", "anerkennung", "recognition"],
    qualification: ["квалификация", "квалификации", "кваліфікація", "кваліфікації", "qualifikation", "qualification",
      "qualifications", "диплом", "дипломы", "диплома", "дипломів", "diplom", "diploma"],
    training: ["ausbildung", "weiterbildung", "umschulung", "fortbildung", "vocational", "переквалификация", "перекваліфікація",
      "повышение квалификации", "підвищення кваліфікації", "профессиональное обучение", "професійне навчання",
      "retraining", "further training"],
    study: ["студент", "студенты", "студенти", "студентів", "студентов", "student", "students", "studenten", "studium",
      "studieren", "study", "учеба", "учёба", "study"],
    university: ["университет", "университеты", "університет", "університети", "universitat", "universitaten", "university",
      "universities", "hochschule"],
    scholarship: ["стипендия", "стипендии", "стипендії", "stipendium", "stipendien", "scholarship", "scholarships"],
    school: ["школа", "школы", "школу", "школи", "schule", "schulen", "school", "schools", "институт", "інститут", "institut",
      "institute"],
    exam: ["экзамен", "экзамены", "экзамена", "іспит", "іспити", "іспиту", "prufung", "prufungen", "exam", "exams", "test"],
    certificate: ["сертификат", "сертифікат", "zertifikat", "certificate", "certification"],
    refugee: ["беженцы", "беженец", "беженцев", "біженці", "біженець", "біженців", "fluchtling", "fluchtlinge", "geflüchtete",
      "refugee", "refugees"],
    migration: ["миграция", "міграція", "migration"],
    event: ["события", "событие", "події", "подія", "event", "events", "veranstaltung", "veranstaltungen"],
    culture: ["культура", "культурные", "культурні", "культурний", "kultur", "culture", "cultural"],
    online: ["онлайн", "дистанционно", "дистанційно", "дистанционный", "дистанційний", "online", "remote"],
    official: ["официальный", "официальные", "официальных", "офіційний", "офіційні", "офіційних", "offiziell", "offizielle", "official"],
    germany: ["германия", "германии", "германию", "німеччина", "німеччині", "німеччину", "deutschland", "germany", "bundesrepublik"]
  };

  /* Concepts that carry no filtering power (every resource is "in Germany"). */
  const NEUTRAL = new Set(["germany"]);

  /* ---------------- Dictionary build ---------------- */
  const KEY = new Map();            // stem key (single word or "w1 w2 w3") → Set(concept)
  const SINGLE_KEYS = [];           // single-word stem keys (for prefix / fuzzy / compound)
  let KEY_DIRTY = true;
  let COMPOUND_KEYS = [];

  function termKey(term) {
    const toks = tokenize(term).map(stem);
    return toks.length ? toks.join(" ") : "";
  }
  function addTerm(concept, term) {
    const key = termKey(term);
    if (!key) return;
    if (!KEY.has(key)) KEY.set(key, new Set());
    KEY.get(key).add(concept);
    KEY_DIRTY = true;
  }
  Object.keys(CONCEPTS).forEach((c) => CONCEPTS[c].forEach((t) => addTerm(c, t)));

  function refreshKeys() {
    if (!KEY_DIRTY) return;
    SINGLE_KEYS.length = 0;
    KEY.forEach((_, k) => { if (k.indexOf(" ") < 0) SINGLE_KEYS.push(k); });
    // German-style compounds ("Integrationskurs", "Freiwilligenzentrale"):
    // only Latin keys of ≥5 chars (plus "kurs") may be found inside longer words.
    COMPOUND_KEYS = SINGLE_KEYS.filter((k) => !isCyr(k) && (k.length >= 5 || k === "kurs"));
    KEY_DIRTY = false;
  }

  /* ---------------- Locations ---------------- */
  let LOCS = { states: {}, cities: {} };
  function registerLocations(locations) {
    LOCS = locations;
    Object.keys(locations.states).forEach((id) => {
      const st = locations.states[id];
      (st.aliases || []).concat([st.uk, st.de, st.en]).forEach((a) => addTerm("loc:state:" + id, a));
    });
    Object.keys(locations.cities).forEach((id) => {
      const c = locations.cities[id];
      (c.aliases || []).concat([c.uk, c.de, c.en, id]).forEach((a) => addTerm("loc:city:" + id, a));
    });
  }

  /** Does the resource cover the selected place?
   *  scope "de" and online resources match everywhere; scope "nrw" matches any NRW place;
   *  scope "city" matches only its own cities. */
  function covers(r, loc) {
    if (!loc || (!loc.state && !loc.city)) return true;
    if (r.online || r.scope === "de") return true;
    const c = loc.city ? LOCS.cities[loc.city] : null;
    const locState = loc.state || (c && c.state);
    if (r.scope === "nrw") return locState === "NRW";
    const cities = r.cities || [];
    if (loc.city) return cities.indexOf(loc.city) >= 0;
    return cities.some((id) => LOCS.cities[id] && LOCS.cities[id].state === loc.state);
  }

  /* ---------------- Concept extraction ---------------- */
  function levenshtein1(a, b) { // true if Damerau–Levenshtein distance ≤ 1
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0;
    while (i < la && i < lb && a[i] === b[i]) i++;
    if (la === lb) {
      if (a.slice(i + 1) === b.slice(i + 1)) return true;                                       // substitution
      return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);       // transposition
    }
    return la > lb ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);             // insert / delete
  }

  function exactConcepts(tok) { // tok already normalized
    const set = new Set();
    const k = stem(tok);
    if (KEY.has(k)) KEY.get(k).forEach((c) => set.add(c));
    return set;
  }
  /** Components of a German-style compound word, one concept set per component. */
  function compoundParts(tok) {
    if (isCyr(tok) || tok.length < 8) return [];
    const hits = COMPOUND_KEYS.filter((k) => tok.indexOf(k) >= 0);
    return hits.filter((k) => !hits.some((o) => o !== k && o.indexOf(k) >= 0))   // keep the longest ("deutschland" over "deutsch")
      .map((k) => new Set(KEY.get(k)));
  }
  function compoundConcepts(tok) {
    const set = new Set();
    compoundParts(tok).forEach((p) => p.forEach((c) => set.add(c)));
    return set;
  }

  /** Concepts of free text (resource name / description / keywords). */
  function conceptsOfText(text) {
    refreshKeys();
    const toks = tokenize(text), stems = toks.map(stem), out = new Set();
    let i = 0;
    while (i < toks.length) {
      let used = 1, done = false;
      for (let n = Math.min(3, toks.length - i); n >= 2 && !done; n--) {
        const key = stems.slice(i, i + n).join(" ");
        if (KEY.has(key)) { KEY.get(key).forEach((c) => out.add(c)); used = n; done = true; }
      }
      if (!done) {
        const ex = exactConcepts(toks[i]);
        (ex.size ? ex : compoundConcepts(toks[i])).forEach((c) => out.add(c));
      }
      i += used;
    }
    return out;
  }

  /* ---------------- Indexing ---------------- */
  /** categoryTerms: { categoryId: [search terms in all languages] }
   *  extraText(r): optional extra searchable text (e.g. translated description). */
  function buildIndex(resources, categoryTerms, extraText) {
    refreshKeys();
    const items = resources.map((r) => {
      const strongText = (r.keywords || []).concat((categoryTerms && categoryTerms[r.category]) || []).join(" ; ");
      const strongSet = new Set();
      (r.keywords || []).concat((categoryTerms && categoryTerms[r.category]) || [])
        .forEach((term) => conceptsOfText(term).forEach((c) => strongSet.add(c)));
      const extra = extraText ? extraText(r) : "";
      const medium = conceptsOfText(r.name + " ; " + r.description + " ; " + extra);
      const kwTokens = tokenize(strongText).map(stem);
      const nameTokens = tokenize(r.name).map(stem);
      const descTokens = tokenize(r.description + " " + extra).map(stem);
      return { r, strong: strongSet, medium, kwTokens, nameTokens, descTokens };
    });
    return { items };
  }

  /* ---------------- Query parsing ---------------- */
  function makeUnits(tok) {
    const st = stem(tok);
    let concepts = exactConcepts(tok);
    if (!concepts.size) {
      const parts = compoundParts(tok);                          // "Sprachschule" = language AND school
      if (parts.length) return parts.map((p) => ({ raw: tok, stem: st, concepts: Array.from(p), compound: true }));
    }
    if (!concepts.size && st.length >= 3) {                      // partial word while typing
      SINGLE_KEYS.forEach((k) => { if (k.startsWith(st)) KEY.get(k).forEach((c) => concepts.add(c)); });
    }
    if (!concepts.size && st.length >= 5) {                       // typos
      SINGLE_KEYS.forEach((k) => { if (k.length >= 5 && levenshtein1(st, k)) KEY.get(k).forEach((c) => concepts.add(c)); });
    }
    return [{ raw: tok, stem: st, concepts: Array.from(concepts) }];
  }

  function parseQuery(q) {
    refreshKeys();
    const toks = tokenize(q), stems = toks.map(stem), units = [];
    let i = 0;
    while (i < toks.length) {
      let done = false;
      for (let n = Math.min(3, toks.length - i); n >= 2 && !done; n--) {
        const key = stems.slice(i, i + n).join(" ");
        if (KEY.has(key)) {
          units.push({ raw: toks.slice(i, i + n).join(" "), stem: key, concepts: Array.from(KEY.get(key)) });
          i += n; done = true;
        }
      }
      if (done) continue;
      const tok = toks[i++];
      if (STOP.has(tok) || tok.length < 2) continue;
      makeUnits(tok).forEach((u) => units.push(u));
    }
    return units;
  }

  /* ---------------- Matching ---------------- */
  function unitLevel(unit, it) {
    const r = it.r;
    let lvl = 0;
    for (const c of unit.concepts) {
      if (NEUTRAL.has(c)) return 2;
      if (c.indexOf("loc:state:") === 0) { if (covers(r, { state: c.slice(10) })) return 2; continue; }
      if (c.indexOf("loc:city:") === 0) { if (covers(r, { city: c.slice(9) })) return 2; continue; }
      if (c === "online") { if (r.online) return 2; continue; }
      if (c === "official") { if (r.sourceType === "official") return 2; continue; }
      if (it.strong.has(c)) return 2;
      if (it.medium.has(c)) lvl = 1;
    }
    // literal (stem-prefix) fallback: proper names such as "bamf", "daad", "vhs".
    // Unknown words found in keywords or the name are strong evidence; for words that
    // already have a concept, literal hits only count as medium evidence.
    const startsWith = (arr) => arr.some((t) => t.startsWith(unit.stem));
    if (unit.stem.length >= 2 && !unit.compound) {
      const known = unit.concepts.length > 0;
      if (!known && (startsWith(it.kwTokens) || startsWith(it.nameTokens))) return 2;
      if (startsWith(it.kwTokens) || startsWith(it.nameTokens) || startsWith(it.descTokens)) lvl = Math.max(lvl, 1);
    }
    return lvl;
  }

  /** Returns the resources (subset of `resources`) matching `query`, best first.
   *  `index` comes from buildIndex(). Empty query → input order, unchanged. */
  function searchResources(index, resources, query) {
    const units = parseQuery(query);
    if (!units.length) return resources.slice();
    const allowed = new Set(resources);
    const scored = [];
    index.items.forEach((it, pos) => {
      if (!allowed.has(it.r)) return;
      let min = 2, sum = 0;
      for (const u of units) {
        const l = unitLevel(u, it);
        if (!l) { min = 0; break; }
        min = Math.min(min, l); sum += l;
      }
      if (min) scored.push({ r: it.r, min, sum, pos });
    });
    const hasStrong = scored.some((s) => s.min === 2);
    return scored
      .filter((s) => !hasStrong || s.min === 2)
      .sort((a, b) => b.sum - a.sum || a.pos - b.pos)
      .map((s) => s.r);
  }

  /** Full pipeline used by the UI: structured filters first, then text search. */
  function applyFilters(index, resources, f) {
    const base = resources.filter((r) => {
      if (f.category && r.category !== f.category) return false;
      if (f.lang && r.languages.indexOf(f.lang) < 0) return false;
      if (f.official && r.sourceType !== "official") return false;
      if (f.sourceType && r.sourceType !== f.sourceType) return false;
      if (f.cost && r.cost !== f.cost) return false;
      if (f.online && !r.online) return false;
      if (!covers(r, { state: f.state, city: f.city })) return false;
      return true;
    });
    return searchResources(index, base, f.query || "");
  }

  /* ---------------- Trust helpers ---------------- */
  /** How fresh is the resource's lastVerified date?
   *  → { state: "unverified" | "fresh" | "stale", date: "YYYY-MM-DD" | null, ageDays: number | null }
   *  `null` / malformed date = "unverified" (never an invented date). */
  function verificationStatus(r, now, maxDays) {
    const limit = maxDays || 365;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((r && r.lastVerified) || "");
    if (!m) return { state: "unverified", date: null, ageDays: null };
    const then = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    const t = (now instanceof Date ? now : new Date(now == null ? Date.now() : now)).getTime();
    const ageDays = Math.floor((t - then) / 86400000);
    return { state: ageDays > limit ? "stale" : "fresh", date: m[0], ageDays };
  }

  /* Places outside NRW. The site covers NRW only; a query naming one of these
     gets an explanatory hint (it does NOT change the matching). Longer names first. */
  const OUTSIDE_NRW = [
    ["Саксонія-Ангальт", "Sachsen-Anhalt", "Саксония-Анхальт", "Саксонія-Ангальт"],
    ["Нижня Саксонія", "Niedersachsen", "Lower Saxony", "Нижняя Саксония", "Нижня Саксонія"],
    ["Баден-Вюртемберг", "Baden-Württemberg", "Баден-Вюртемберг"],
    ["Рейнланд-Пфальц", "Rheinland-Pfalz", "Rhineland-Palatinate", "Рейнланд-Пфальц"],
    ["Шлезвіг-Гольштейн", "Schleswig-Holstein", "Шлезвиг-Гольштейн", "Шлезвіг-Гольштейн"],
    ["Мекленбург", "Mecklenburg-Vorpommern", "Mecklenburg", "Мекленбург"],
    ["Берлін", "Berlin", "Берлин", "Берлін"],
    ["Баварія", "Bayern", "Bavaria", "Бавария", "Баварія"],
    ["Мюнхен", "München", "Munich", "Мюнхен"],
    ["Нюрнберг", "Nürnberg", "Nuremberg", "Нюрнберг"],
    ["Гамбург", "Hamburg", "Гамбург"],
    ["Бремен", "Bremen", "Бремен"],
    ["Гессен", "Hessen", "Hesse", "Гессен"],
    ["Франкфурт", "Frankfurt", "Франкфурт"],
    ["Штутгарт", "Stuttgart", "Штутгарт"],
    ["Ганновер", "Hannover", "Hanover", "Ганновер"],
    ["Саксонія", "Sachsen", "Saxony", "Саксония", "Саксонія"],
    ["Дрезден", "Dresden", "Дрезден"],
    ["Лейпциг", "Leipzig", "Лейпциг"],
    ["Тюрингія", "Thüringen", "Thuringia", "Тюрингия", "Тюрингія"],
    ["Бранденбург", "Brandenburg", "Бранденбург"],
    ["Майнц", "Mainz", "Майнц"],
    ["Саарланд", "Saarland", "Саарланд"]
  ].map((e) => ({ label: e[0], seqs: e.slice(1).map((a) => tokenize(a).map(stem)).filter((s) => s.length) }));

  /** Returns the Ukrainian name of the first non-NRW place named in the query, or null. */
  function detectOutsideNrw(query) {
    const q = tokenize(query).map(stem);
    if (!q.length) return null;
    for (const e of OUTSIDE_NRW) {
      for (const seq of e.seqs) {
        for (let i = 0; i + seq.length <= q.length; i++) {
          if (seq.every((w, j) => q[i + j] === w)) return e.label;
        }
      }
    }
    return null;
  }

  const api = { normalize, tokenize, stem, parseQuery, buildIndex, searchResources, applyFilters, covers, registerLocations, conceptsOfText, verificationStatus, detectOutsideNrw };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.UAHubSearch = api;
})(typeof window !== "undefined" ? window : globalThis);
