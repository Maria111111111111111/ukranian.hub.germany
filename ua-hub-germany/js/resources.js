/**
 * UA Hub Germany — resource database
 * ------------------------------------------------------------
 * How to add a new resource: copy one object below, fill in the fields,
 * then run  node tools/validate-data.js  (must show no errors).
 *
 * CURRENT FIELDS (used by the site today)
 *   id         unique, kebab-case, Latin: "vhs-duesseldorf"
 *   name, description   plain text, description 1–2 sentences (≤ 300 chars)
 *   category   "deutsch" | "arbeit" | "volunteering" | "communities" | "courses"
 *   languages  languages of the resource itself: "uk" | "de" | "en"
 *   online     true if the service can be used remotely (shown regardless of the selected city)
 *   keywords   search-only terms (never shown). Synonyms in uk / ru / de / en.
 *   url        the MOST SPECIFIC verified page (not the home page) for what the card promises
 *   links      optional deep links: [{ label: { uk, de?, en? }, url }]   (label.uk is required)
 *   cityUrl    optional URL template with {city}
 *
 * SCHEMA FIELDS (required for every resource; see RESOURCE_SCHEMA below)
 *   scope         "de"   — works everywhere in Germany, also in NRW
 *                 "nrw"  — for the whole of North Rhine-Westphalia
 *                 "city" — one or more NRW cities; list them in `cities`
 *                 `cities` is allowed ONLY with scope "city".
 *   cost          "free" | "paid" | "mixed"
 *   sourceType    "official"   — Behörde / state or municipal body / state university
 *                 "ngo"        — non-profit, Wohlfahrtsverband, registered association
 *                 "community"  — grassroots / volunteer initiative
 *                 "commercial" — company or paid service
 *   lastVerified  "YYYY-MM-DD": the day the page was opened and the description checked, by a person
 *                 or by Claude via web fetch (record who and how in docs/MANUAL-CHECKS.md).
 *                 `null` = not yet verified (allowed, but the validator warns).
 *   homepageOk    optional true: the home page is deliberately the right entry (no deeper page exists)
 *   firstStep     ONE concrete action for the visitor, ≤ 200 chars ("Запишіться на тест рівня онлайн")
 *   documents     optional array: what to bring / prepare (["Aufenthaltstitel", "Anmeldebescheinigung"])
 *
 * Only add resources you can personally verify are real.
 * ------------------------------------------------------------
 */

/** Allowed values; shared by the site and by tools/validate-data.js. */
const RESOURCE_SCHEMA = {
  scope: ["de", "nrw", "city"],
  cost: ["free", "paid", "mixed"],
  sourceType: ["official", "ngo", "community", "commercial"],
  languages: ["uk", "de", "en"],
  requiredNew: ["scope", "cost", "sourceType", "lastVerified", "firstStep"],
  maxVerifiedAgeDays: 365,
  maxDescription: 300,
  maxFirstStep: 200
};

const RESOURCES = [
  // ───────────── Німецька мова ─────────────
  {
    id: "bamf",
    name: "BAMF — Bundesamt für Migration und Flüchtlinge",
    description: "Умови участі в інтеграційних курсах, рівні німецької мови (A1–B1) та подача заяви. Увага: добровільний допуск обмежений; українців із § 24 допускають у межах вільних місць (правила станом на серпень 2026).",
    category: "deutsch",
    languages: ["de", "en"],
    scope: "de", online: true,
    cost: "mixed", sourceType: "official",
    lastVerified: "2026-11-21",   // сторінку відкрито через веб-запит (Claude, не людина); деталі в docs/MANUAL-CHECKS.md
    firstStep: "Перевірте умови допуску на сторінці BAMF (для українців із § 24 — у межах вільних місць) і подайте заяву онлайн; Jobcenter також може скерувати на курс.",
    keywords: [
      "Integrationskurs", "Deutsch lernen", "Deutschkurs", "Jobcenter",
      "німецька мова", "курси німецької", "інтеграційні курси", "безкоштовні курси", "біженці",
      "немецкий язык", "курсы немецкого", "интеграционные курсы", "бесплатные курсы", "беженцы",
      "German courses", "integration course", "language courses", "free courses", "refugees", "kostenlose Kurse"
    ],
    url: "https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Integrationskurse/integrationskurse-node.html",
    links: [
      { label: { uk: "Участь і вартість курсу", de: "Teilnahme und Kosten", en: "Participation and costs" }, url: "https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Integrationskurse/TeilnahmeKosten/teilnahmekosten-node.html" }
    ]
  },
  {
    id: "bamf-navi",
    name: "BAMF‑NAvI",
    description: "Пошук інтеграційних курсів за містом, мовою навчання та типом курсу.",
    category: "deutsch",
    languages: ["de", "en"],
    scope: "de", online: true,
    cost: "free", sourceType: "official",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Введіть своє місто та оберіть тип курсу, щоб знайти школу поруч.",
    keywords: [
      "Integrationskurs", "Kurssuche", "Deutsch lernen", "Deutschkurs", "kostenlose Kurse",
      "німецька мова", "пошук курсів", "курси німецької", "інтеграційні курси", "мовні курси", "безкоштовні курси",
      "немецкий язык", "поиск курсов", "курсы немецкого", "интеграционные курсы", "языковые курсы", "бесплатные курсы",
      "German courses", "find courses", "integration course", "language courses", "free courses"
    ],
    url: "https://bamf-navi.bamf.de/de/Themen/Integrationskurse/"
  },
  {
    id: "vhs-duesseldorf",
    name: "VHS Düsseldorf (Volkshochschule)",
    description: "Курси німецької від A1 до C2 у Дюссельдорфі: інтеграційні курси BAMF (безкоштовні для допущених, 229 € за модуль без звільнення від внеску), платні курси для самоплатників та іспити telc.",
    category: "deutsch",
    languages: ["de"],
    scope: "city", cities: ["Düsseldorf"], online: false,
    cost: "mixed", sourceType: "official",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Оберіть курс у розділі «Deutsch und Integration»; для інтеграційного курсу надішліть дійсне Berechtigung (допуск) у VHS електронною поштою.",
    keywords: [
      "Volkshochschule", "VHS", "Deutschkurs", "Deutsch lernen", "Sprachkurse", "Sprachschule", "Integrationskurs",
      "Prüfungsvorbereitung",
      "німецька мова", "курси німецької", "мовна школа", "мовні курси", "підготовка до іспитів",
      "немецкий язык", "курсы немецкого", "языковая школа", "языковые курсы", "подготовка к экзаменам",
      "German courses", "language school", "language courses", "adult education", "exam preparation"
    ],
    url: "https://vhs.duesseldorf.de/programm/deutsch-und-integration",
    links: [
      { label: { uk: "Інтеграційні курси", de: "Integrationskurse", en: "Integration courses" }, url: "https://vhs.duesseldorf.de/programm/deutsch-und-integration/allgemeine-integrationskurse/kategorie/Deutsch+als+Fremdsprache+-+Integrationskurse/208" }
    ]
  },
  {
    id: "goethe-duesseldorf",
    name: "Goethe-Institut Düsseldorf",
    description: "Платні курси німецької (очні та онлайн) і міжнародні іспити Goethe-Zertifikat A1–C2 та TestDaF у Дюссельдорфі.",
    category: "deutsch",
    languages: ["de", "en"],
    scope: "city", cities: ["Düsseldorf"], online: false,
    cost: "paid", sourceType: "ngo",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Оберіть курс або іспит (Goethe-Zertifikat, TestDaF) на сторінці Düsseldorf і перевірте вартість перед записом.",
    keywords: [
      "Goethe-Institut", "Deutsch lernen", "Deutschkurs", "Sprachschule", "Sprachkurse", "Sprachinstitut",
      "Goethe-Zertifikat", "TestDaF", "DSH", "kostenpflichtige Kurse",
      "німецька мова", "курси німецької", "мовна школа", "мовні курси", "сертифікат з німецької", "іспити з німецької", "платні курси",
      "немецкий язык", "курсы немецкого", "языковая школа", "языковые курсы", "сертификат по немецкому", "экзамены по немецкому", "платные курсы",
      "German courses", "language school", "language courses", "German certificate", "German exam", "paid courses"
    ],
    url: "https://www.goethe.de/ins/de/de/ort/due.html"
  },

  {
    id: "koeln-integrationskurs",
    name: "Stadt Köln — Integrationskurs: допуск і консультація",
    description: "Міська служба Кельна перевіряє право на інтеграційний курс (Berechtigung), допомагає знайти курс і подати заяву на звільнення від внеску; сама перевірка безкоштовна. Сторінка станом на листопад 2025: актуальні правила допуску 2026 дивіться в гайді.",
    category: "deutsch",
    languages: ["de"],
    scope: "city", cities: ["Köln"], online: false,
    cost: "mixed", sourceType: "official",
    lastVerified: "2026-12-07",   // сторінку відкрито повністю через веб-запит (Claude, сесія 13); дата змін сторінки 10.11.2025; див. docs/MANUAL-CHECKS.md
    firstStep: "Зателефонуйте 0221 / 221-29926 (пн–пт 8–12) або напишіть e-mail: служба приймає лише за записом.",
    documents: ["Сертифікати про німецьку мову, якщо вже є"],
    keywords: [
      "Integrationskurs", "Berechtigung", "Verpflichtung", "Deutsch lernen", "Deutschkurs", "VHS Köln", "Kostenbefreiung",
      "німецька мова", "інтеграційні курси", "допуск до курсу", "звільнення від внеску", "курси німецької",
      "немецкий язык", "интеграционные курсы", "допуск на курс", "освобождение от взноса", "курсы немецкого",
      "German courses", "integration course", "course eligibility", "Cologne"
    ],
    url: "https://www.stadt-koeln.de/service/produkte/00948/index.html",
    links: [
      { label: { uk: "Портал in.koeln: пошук інтеграційних курсів", de: "in.koeln: Integrationskurse finden" }, url: "https://so-in.stadt-koeln.de/bamf_integrationskurse_koeln" },   // з тексту сторінки, окремо не відкривалось
      { label: { uk: "Kölner VHS: інтеграційні курси", de: "Kölner VHS: Integrationskurse" }, url: "https://www.koelner-vhs.de/kurse/sprachen/integrationskurse" }   // з тексту сторінки, окремо не відкривалось
    ]
  },

  // ───────────── Робота ─────────────
  {
    id: "arbeitsagentur",
    name: "Bundesagentur für Arbeit — Jobsuche",
    description: "Офіційна платформа Федерального агентства з праці: пошук вакансій і місць для навчання за професією та містом, ідеї зміни професії.",
    category: "arbeit",
    languages: ["de", "en"],
    scope: "de", online: true,
    cost: "free", sourceType: "official",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Введіть професію та місто в пошуку вакансій; допомогу для українців описано на окремій сторінці Bundesagentur.",
    keywords: [
      "Arbeit", "Arbeitssuche", "Jobbörse", "Jobsuche", "Stellenangebote", "Job-Turbo", "Berufsberatung",
      "робота", "пошук роботи", "вакансії", "профорієнтація",
      "работа", "поиск работы", "вакансии", "профориентация",
      "jobs", "job search", "vacancies", "career guidance", "employment agency"
    ],
    url: "https://www.arbeitsagentur.de/jobsuche/",
    cityUrl: "https://www.arbeitsagentur.de/suche?suchbereich=jobs&wo={city}&umkreis=25",
    links: [
      { label: { uk: "Інформація для українців", de: "Informationen für Ukrainer", en: "Information for Ukrainians" }, url: "https://www.arbeitsagentur.de/ukraine" },
      { label: { uk: "Допомога українцям у NRW (Regionaldirektion NRW)", de: "Hilfe für Geflüchtete aus der Ukraine in NRW", en: "Help for Ukrainians in NRW" }, url: "https://www.arbeitsagentur.de/vor-ort/rd-nrw/themen-in-nrw/ukraine" }
    ]
  },
  {
    id: "germany4ukraine",
    name: "Germany4Ukraine",
    description: "Державний портал з практичною інформацією про працевлаштування, легалізацію перебування та соціальну підтримку.",
    category: "arbeit",
    languages: ["uk", "de", "en"],
    scope: "de", online: true,
    cost: "free", sourceType: "official",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Відкрийте розділ «Arbeit und Soziales» і знайдіть інформацію про працевлаштування та соціальну підтримку.",
    keywords: [
      "Arbeit", "Jobs", "Aufenthalt", "Sozialleistungen", "Ukrainer in Deutschland",
      "робота", "працевлаштування", "легалізація перебування", "соціальна підтримка", "українці в Німеччині",
      "работа", "трудоустройство", "легализация пребывания", "социальная поддержка", "украинцы в Германии",
      "employment", "residence status", "social support", "Ukrainians in Germany"
    ],
    url: "https://www.germany4ukraine.de/DE/arbeit-und-soziales/seite_node.html",
    links: [
      { label: { uk: "Цей розділ українською", de: "Dieser Bereich auf Ukrainisch", en: "This section in Ukrainian" }, url: "https://www.germany4ukraine.de/UA/arbeit-und-soziales/seite_node.html" }
    ]
  },
  {
    id: "ihk-fosa",
    name: "IHK FOSA — визнання іноземних кваліфікацій",
    description: "Визнання іноземних дипломів у професіях сфери IHK (промисловість, торгівля, послуги). Централізовано для всієї Німеччини, заявка онлайн; процедура платна, можлива фінансова підтримка. Регульовані професії (лікарі, вчителі) розглядають інші органи.",
    category: "arbeit",
    languages: ["uk", "de", "en"],
    scope: "de", online: true,
    cost: "paid", sourceType: "official",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "У «Anerkennungsfinder» оберіть свою професію, переконайтеся, що її розглядає IHK FOSA, і подайте заявку онлайн.",
    documents: ["Диплом і додатки до нього", "Переклади німецькою, якщо їх вимагає орган"],
    keywords: [
      "Anerkennung", "Berufsanerkennung", "Qualifikation", "Diplom", "Ausbildung",
      "визнання диплома", "визнання кваліфікацій", "диплом", "кваліфікація",
      "признание диплома", "признание квалификации", "квалификация",
      "diploma recognition", "qualification recognition", "foreign qualifications"
    ],
    url: "https://www.ihk-fosa.de",
    homepageOk: true,   // головна сторінка свідомо є правильним входом
    links: [
      { label: { uk: "Подати заявку онлайн", de: "Antrag online stellen", en: "Apply online" }, url: "https://www.anerkennung-in-deutschland.de/de/interest/finder/profession" }
    ]
  },

  // ───────────── Волонтерство ─────────────
  {
    id: "machmit-diakonie",
    name: "MachMit — Freiwilligenzentrale der Diakonie Düsseldorf",
    description: "Підбір волонтерської діяльності в Дюссельдорфі за інтересами та вільним часом — для будь-якого рівня німецької.",
    category: "volunteering",
    languages: ["de"],
    scope: "city", cities: ["Düsseldorf"], online: false,
    cost: "free", sourceType: "ngo",
    lastVerified: null,   // дата ручної перевірки YYYY-MM-DD; null = ще не перевірено людиною
    firstStep: "Перегляньте можливості на сайті MachMit або зателефонуйте до центру для консультації.",
    keywords: [
      "Ehrenamt", "Freiwilligenarbeit", "Freiwilligenzentrale", "Diakonie",
      "волонтерство", "волонтерська діяльність",
      "добровольчество",
      "volunteering", "volunteers"
    ],
    url: "https://www.freiwilligenzentrale.info",
    homepageOk: true,   // головна сторінка свідомо є правильним входом
  },
  {
    id: "drk-duesseldorf",
    name: "DRK Düsseldorf (Deutsches Rotes Kreuz)",
    description: "Волонтерські можливості Червоного Хреста: допомога біженцям, підтримка медичних і соціальних проєктів у Дюссельдорфі.",
    category: "volunteering",
    languages: ["de"],
    scope: "city", cities: ["Düsseldorf"], online: false,
    cost: "free", sourceType: "ngo",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Відкрийте сторінку про Ehrenamt DRK Düsseldorf і оберіть напрям діяльності.",
    keywords: [
      "Ehrenamt", "Freiwilligenarbeit", "Rotes Kreuz", "Flüchtlingshilfe",
      "волонтерство", "Червоний Хрест", "допомога біженцям",
      "Красный Крест", "помощь беженцам",
      "volunteering", "Red Cross", "refugee aid"
    ],
    url: "https://www.drk-duesseldorf.de/mitgliedspenden/ehrenamt/ehrenamt-3-1.html"
  },
  {
    id: "awo-ehrenamt",
    name: "AWO Initiative Ehrenamt Düsseldorf",
    description: "Волонтерство в AWO Düsseldorf: підтримка родин, дітей, людей похилого віку, людей з інвалідністю та мігрантів; є біржа волонтерських пропозицій.",
    category: "volunteering",
    languages: ["de"],
    scope: "city", cities: ["Düsseldorf"], online: false,
    cost: "free", sourceType: "ngo",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Перегляньте «Ehrenamtsbörse» на сайті AWO або запишіться на консультацію в Initiative Ehrenamt.",
    keywords: [
      "Ehrenamt", "Freiwilligenarbeit", "AWO",
      "волонтерство", "допомога родинам", "допомога дітям", "догляд за літніми",
      "помощь семьям", "помощь детям", "уход за пожилыми",
      "volunteering", "family support", "child support", "senior care"
    ],
    url: "https://www.awo-duesseldorf.de/ueber-uns/aktiv-werden/ehrenamt/",
    links: [
      { label: { uk: "Ehrenamtsbörse (біржа волонтерських пропозицій)", de: "Ehrenamtsbörse", en: "Volunteer exchange" }, url: "https://www.awo-duesseldorf.de/ehrenamtsboerse/" }
    ]
  },

  // ───────────── Спільноти та соціальні контакти ─────────────
  {
    id: "vitsche",
    name: "Vitsche e.V.",
    description: "Берлінська українська громадська організація (e.V.): кампанії та політичний діалог, культурні й освітні події про Україну; можна долучитися волонтером. Діє в Німеччині та Європі, а не лише в NRW.",
    category: "communities",
    languages: ["en", "de"],
    scope: "de", online: false,
    cost: "free", sourceType: "ngo",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Перегляньте проєкти й події на сайті або заповніть форму волонтера.",
    keywords: [
      "Community", "Gemeinschaft", "ukrainische Community", "Ukrainer in Deutschland", "Veranstaltungen",
      "українська спільнота", "українці в Німеччині", "культурні події", "освітні події",
      "украинское сообщество", "украинцы в Германии", "культурные события", "образовательные события",
      "Ukrainian community", "Ukrainians in Germany", "cultural events"
    ],
    url: "https://vitsche.org",
    homepageOk: true,   // головна сторінка свідомо є правильним входом
  },

  {
    id: "koeln-beratung-ukraine",
    name: "Stadt Köln — консультації українською та російською",
    description: "Список інтеркультурних центрів Кельна, де консультують українською та/або російською: допомога в установах, мовні курси, зустрічі, житло, речі першої потреби. Є окремі контакти для ЛГБТІК* та для людей з інвалідністю.",
    category: "communities",
    languages: ["de"],
    scope: "city", cities: ["Köln"], online: false,
    cost: "free", sourceType: "official",   // cost: на сторінці прямо не сказано; перевірити
    lastVerified: "2026-12-07",   // сторінку відкрито повністю через веб-запит (Claude, сесія 13); дата змін сторінки 14.09.2026; див. docs/MANUAL-CHECKS.md
    firstStep: "Оберіть центр зі списку (наприклад, Begegnungszentrum Chorweiler або Porz: українська й російська) і зателефонуйте чи напишіть e-mail.",
    keywords: [
      "Interkulturelles Zentrum", "Beratung", "Ukrainisch", "Russisch", "Geflüchtete", "Begegnungszentrum", "Integrationshaus", "LGBTIQ",
      "консультація українською", "інтеркультурний центр", "допомога біженцям", "консультація", "біженці",
      "консультация на украинском", "консультация на русском", "помощь беженцам", "беженцы",
      "counselling in Ukrainian", "advice for refugees", "intercultural centre", "Cologne"
    ],
    url: "https://www.stadt-koeln.de/artikel/71822/index.html",
    links: [
      { label: { uk: "Інформація для біженців з України (Stadt Köln)", de: "Informationen für Geflüchtete aus der Ukraine" }, url: "https://www.stadt-koeln.de/leben-in-koeln/soziales/flucht-einwanderung/informationen-fuer-gefluechtete-menschen-aus-der-ukraine" }   // з пошуку, окремо не відкривалось
    ]
  },
  {
    id: "dortmund-migrationsberatung",
    name: "Stadt Dortmund — Migrationsberatung і Jugendmigrationsdienste",
    description: "Перелік служб Dortmund для новоприбулих (зазвичай у перші три роки): німецька, школа й робота, засоби до життя, житло, здоров'я. Для молоді 12–27 років є Jugendmigrationsdienste. Адреси AWO, Caritas, DRK, Diakonie та інших.",
    category: "communities",
    languages: ["de"],
    scope: "city", cities: ["Dortmund"], online: false,
    cost: "free", sourceType: "official",   // cost: на сторінці прямо не сказано; перевірити. Сторінка без дати
    lastVerified: "2026-12-07",   // сторінку відкрито повністю через веб-запит (Claude, сесія 13); див. docs/MANUAL-CHECKS.md
    firstStep: "Оберіть службу зі списку (AWO, Caritas, DRK, Diakonie, Stadtteilschule) і запишіться; для віку 12–27 років: Jugendmigrationsdienst (AWO або IN VIA).",
    keywords: [
      "Migrationsberatung", "MBE", "Jugendmigrationsdienst", "Beratung", "Integration", "Geflüchtete", "AWO", "Caritas", "DRK", "Diakonie",
      "міграційна консультація", "консультація для мігрантів", "допомога біженцям", "інтеграція", "біженці",
      "миграционная консультация", "консультация для мигрантов", "помощь беженцам", "интеграция", "беженцы",
      "migration counselling", "advice for newcomers", "youth migration service"
    ],
    url: "https://www.dortmund.de/themen/integration/migrationsberatung-und-jugendmigrationsdienste/"
  },
  {
    id: "familienportal-nrw-ukraine",
    name: "Familienportal.NRW — інформація для біженців з України",
    description: "Офіційний портал міністерства землі NRW: консультації (Helpline Ukraine, mbeon), в'їзд і проживання, інформація для жінок, молоді, ЛГБТІК*, людей з інвалідністю й психологічна допомога. Є версія українською (автоматичний переклад). Текст оновлено 04.07.2024.",
    category: "communities",
    languages: ["de", "en", "uk"],
    scope: "nrw", online: true,
    cost: "free", sourceType: "official",
    lastVerified: "2026-12-07",   // англійську версію відкрито повністю через веб-запит (Claude, сесія 13); дата тексту на сторінці 04.07.2024; див. docs/MANUAL-CHECKS.md
    firstStep: "Відкрийте розділ «Counseling services»: Helpline Ukraine 0800 500 225 0 (пн–пт 14–17, українською й російською) та онлайн-консультація mbeon.",
    keywords: [
      "Familienportal NRW", "Ukraine", "Helpline Ukraine", "Beratung", "Geflüchtete", "MKJFGFI", "Aufenthalt",
      "біженці з України", "гаряча лінія", "консультація", "перебування в Німеччині", "психологічна допомога",
      "беженцы из Украины", "горячая линия", "консультация", "пребывание в Германии", "психологическая помощь",
      "refugees from Ukraine", "helpline", "counselling", "NRW ministry"
    ],
    url: "https://www.familienportal.nrw/en/family-international/refugees-ukraine",
    links: [
      { label: { uk: "Версія сторінки українською", de: "Ukrainische Version", en: "Ukrainian version" }, url: "https://www.familienportal.nrw/uk/family-international/bizhentsi-z-ukrayiny" }   // з перемикача мов, окремо не відкривалось
    ]
  },
  {
    id: "icmpd-ucc-duesseldorf",
    name: "Ukrainian Consultation Centre Düsseldorf (ICMPD)",
    description: "Український консультаційний центр у Дюссельдорфі: очні, онлайн- і телефонні консультації про тимчасовий захист, перебування, освіту, медицину й роботу. Працює разом з консульством України; фінансується BAMF і програмою AMIF. Відкрито 2025.",
    category: "communities",
    languages: ["en"],
    scope: "nrw", online: true,
    cost: "free", sourceType: "ngo",   // cost: на сторінці прямо не сказано; sourceType: міжнародна організація (ICMPD), найближче значення ngo; перевірити
    lastVerified: "2026-12-07",   // новину про центр відкрито повністю через веб-запит (Claude, сесія 13); це не власна сторінка центру; див. docs/MANUAL-CHECKS.md
    firstStep: "Зателефонуйте +49 152 56157021 (Bertha-von-Suttner-Platz 1, Düsseldorf) або напишіть у Facebook/Instagram центру й уточніть години прийому.",
    keywords: [
      "Ukrainian Consultation Centre", "UCC", "ICMPD", "Düsseldorf", "temporary protection", "Konsulat", "CORE-UA",
      "український консультаційний центр", "тимчасовий захист", "консульство України", "консультація",
      "украинский консультационный центр", "временная защита", "консульство Украины", "консультация",
      "Ukrainian consulate", "residence advice", "return information"
    ],
    url: "https://www.icmpd.org/news/icmpd-opens-a-ukrainian-consultation-centre-in-duesseldorf",
    links: [
      { label: { uk: "Проєкт UCC на сайті ICMPD", en: "UCC project page (ICMPD)" }, url: "https://www.icmpd.org/our-work/projects/ukrainian-consultation-centres-uccs" }   // з пошуку, окремо не відкривалось
    ]
  },
  {
    id: "mbeon",
    name: "mbeon — онлайн-консультація з міграції (MBE)",
    description: "Безкоштовна анонімна консультація в чаті (застосунок mbeon) для дорослих мігрантів: робота, німецька, здоров'я, житло. Консультанти говорять понад 20 мовами, відповідь протягом 48 годин. За Goethe-Institut — від 28 років; для молоді є jmd4you.",
    category: "communities",
    languages: ["de", "en"],
    scope: "de", online: true,
    cost: "free", sourceType: "ngo",
    lastVerified: null,   // сайт mbeon.de автоматично не відкрився; відомості зі сторінок Goethe-Institut (фрагмент) і Familienportal.NRW (відкрито повністю); відкрити вручну
    firstStep: "Завантажте застосунок mbeon і оберіть консультанта за мовою та містом; відповідь приходить у приватний чат протягом 48 годин.",
    keywords: [
      "mbeon", "Migrationsberatung", "MBE", "Onlineberatung", "Beratung per Chat", "App", "anonym",
      "онлайн-консультація", "міграційна консультація", "консультація в чаті", "застосунок",
      "онлайн-консультация", "миграционная консультация", "консультация в чате", "приложение",
      "online counselling", "migration advice app", "chat advice"
    ],
    url: "https://www.mbeon.de/home/",
    homepageOk: true   // головна сторінка свідомо є правильним входом
  },

  {
    id: "bonn-informationen-ukraine",
    name: "Stadt Bonn — інформація для біженців з України",
    description: "Сторінка міста Бонн українською (машинний переклад DeepL): перший пункт прийому, реєстрація, Ausländeramt, Jobcenter, харчування, школа, гарячі лінії. Дозволи за § 24, чинні на 01.02.2026, автоматично продовжено до 04.03.2027.",
    category: "communities",
    languages: ["de", "uk", "en"],
    scope: "city", cities: ["Bonn"], online: false,
    cost: "free", sourceType: "official",   // cost: на сторінці прямо не сказано; перевірити
    lastVerified: "2026-12-07",   // українську версію відкрито повністю через веб-запит (Claude, сесія 13); сторінка свіжа (copyright 2026), без дати змін; див. docs/MANUAL-CHECKS.md
    firstStep: "Запишіться на реєстрацію (Dienstleistungszentrum, Berliner Platz 2): 0228 776677. Потім: контакт-центр для українців при Ausländeramt, 0228 776052 або 776053.",
    documents: ["Паспорт або посвідчення особи", "Підтвердження від орендодавця (Wohnungsgeberbestätigung)"],
    keywords: [
      "Bonn", "Ukraine", "Geflüchtete", "Anmeldung", "Ausländeramt", "Erstanlaufstelle", "Jobcenter", "Aufenthaltserlaubnis § 24", "Verlängerung",
      "Бонн", "біженці з України", "реєстрація", "відомство у справах іноземців", "перший пункт прийому", "продовження дозволу",
      "беженцы из Украины", "регистрация", "ведомство по делам иностранцев", "продление разрешения",
      "refugees from Ukraine", "registration", "residence permit extension", "city information"
    ],
    url: "https://www.bonn.de/themen-entdecken/integration-migration/informationen-fuer-gefluechtete?loc=uk",
    links: [
      { label: { uk: "Консультаційні центри Бонна (integration-in-bonn.de)", de: "Beratungsstellen in Bonn" }, url: "https://www.integration-in-bonn.de/" },   // з тексту сторінки, окремо не відкривалось
      { label: { uk: "VHS Bonn: курси німецької (BAMF)", de: "VHS Bonn" }, url: "https://www.vhs-bonn.de/" }   // з тексту сторінки, окремо не відкривалось
    ]
  },
  {
    id: "muenster-ukraine",
    name: "Stadt Münster — Ukraine: перші кроки в Münster",
    description: "Сторінка міста Münster (є версія українською): Aufenthaltsrecht, Jobcenter, шкільна Bildungsberatung, медичний путівник українською та російською, безкоштовне vhs-Lernportal для німецької. Інфо-лінія 0251 / 492-5560. Сторінка без дати, частина тексту застаріла.",
    category: "communities",
    languages: ["de", "uk"],
    scope: "city", cities: ["Münster"], online: false,
    cost: "free", sourceType: "official",   // cost: на сторінці прямо не сказано; перевірити
    lastVerified: "2026-12-07",   // німецьку версію відкрито повністю через веб-запит (Claude, сесія 13); сторінка без дати, є згадки про Corona; див. docs/MANUAL-CHECKS.md
    firstStep: "Зателефонуйте на інфо-лінію «Hilfe für die Ukraine»: 0251 / 492-5560 (пн–чт 8–18, пт 8–13:30).",
    keywords: [
      "Münster", "Ukraine", "Geflüchtete", "Münster hilft", "Aufenthaltsrecht", "Bildungsberatung", "Gesundheitswegweiser", "vhs-Lernportal",
      "Мюнстер", "біженці з України", "гаряча лінія", "медичний путівник", "шкільна консультація", "дозвіл на проживання",
      "беженцы из Украины", "горячая линия", "медицинский путеводитель", "разрешение на проживание",
      "refugees from Ukraine", "hotline", "health guide", "city information"
    ],
    url: "https://www.stadt-muenster.de/ukraine",
    links: [
      { label: { uk: "Версія сторінки українською", de: "Ukrainische Version" }, url: "https://www.stadt-muenster.de/uk/ukraine" },   // з перемикача мов, окремо не відкривалось
      { label: { uk: "Медичний путівник для біженців (PDF)", de: "Gesundheitswegweiser (PDF, Ukrainisch)" }, url: "https://www.stadt-muenster.de/fileadmin/user_upload/stadt-muenster/53_gesundheit/pdf/Gesundheitswegweiser-barrierefrei-deutsch-ukrainisch.pdf" }   // з тексту сторінки, окремо не відкривалось
    ]
  },

  // ───────────── Безкоштовні курси та можливості ─────────────
  {
    id: "daad",
    name: "DAAD — Deutscher Akademischer Austauschdienst",
    description: "Сторінка DAAD про війну в Україні та академічний обмін. Для українців є окремий портал DAAD Ukraine: проживання, навчання, дослідження та підтримка.",
    category: "courses",
    languages: ["de", "en"],
    scope: "de", online: true,
    cost: "free", sourceType: "ngo",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Відкрийте портал DAAD Ukraine і перегляньте розділи про навчання («Studieren in Deutschland») та підтримку.",
    keywords: [
      "Stipendium", "Studium", "Austauschprogramm", "Universität",
      "стипендії", "студенти", "вступ до університету", "академічний обмін",
      "стипендии", "студенты", "поступление в университет", "академический обмен",
      "scholarship", "study in Germany", "university admission", "academic exchange"
    ],
    url: "https://www.daad.de/de/der-daad/ukraine/",
    links: [
      { label: { uk: "Навчання в Німеччині (портал DAAD Ukraine)", de: "Studieren in Deutschland (DAAD Ukraine)", en: "Studying in Germany (DAAD Ukraine)" }, url: "https://www.daad-ukraine.org/de/studieren-in-deutschland/" },
      { label: { uk: "Пропозиції підтримки (портал DAAD Ukraine)", de: "Unterstützungsangebote (DAAD Ukraine)", en: "Support offers (DAAD Ukraine)" }, url: "https://www.daad-ukraine.org/de/unterstuetzungsangebote/" }
    ]
  },
  {
    id: "kursnet",
    name: "KURSNET — пошук курсів Bundesagentur für Arbeit",
    description: "Пошук курсів підвищення кваліфікації, перекваліфікації та освіти для дорослих по всій Німеччині.",
    category: "courses",
    languages: ["de"],
    scope: "de", online: true,
    cost: "mixed", sourceType: "official",
    lastVerified: null,   // дата ручної перевірки YYYY-MM-DD; null = ще не перевірено людиною
    firstStep: "Оберіть тему та місто в KURSNET і порівняйте курси; про фінансування запитайте в Jobcenter або Arbeitsagentur.",
    keywords: [
      "KURSNET", "Kurssuche", "Weiterbildung", "Umschulung", "Fortbildung", "Erwachsenenbildung",
      "курси підвищення кваліфікації", "перекваліфікація", "освіта для дорослих", "пошук курсів",
      "курсы повышения квалификации", "переквалификация", "образование для взрослых", "поиск курсов",
      "courses", "course search", "further training", "retraining", "adult education"
    ],
    url: "https://kursnet-finden.arbeitsagentur.de",
    homepageOk: true,   // головна сторінка свідомо є правильним входом
  },
  {
    id: "hhu-duesseldorf",
    name: "Heinrich-Heine-Universität Düsseldorf",
    description: "Консультації для біженців при вступі до університету Дюссельдорфа: умови вступу, стипендії NRWege, інтенсивні підготовчі курси німецької, мовні «баді».",
    category: "courses",
    languages: ["de", "en"],
    scope: "city", cities: ["Düsseldorf"], online: false,
    cost: "free", sourceType: "official",
    lastVerified: "2026-11-22",   // сторінку відкрито через веб-запит (Claude); див. docs/MANUAL-CHECKS.md
    firstStep: "Перегляньте розділ HHU для біженців: умови вступу, стипендії NRWege та підготовчі курси німецької.",
    keywords: [
      "HHU", "Universität", "Studium", "Zulassung", "internationale Studierende",
      "університет", "вступ", "іноземні студенти", "підготовчі програми",
      "университет", "поступление", "иностранные студенты", "подготовительные программы",
      "university", "admission", "international students", "degree programs"
    ],
    url: "https://www.hhu.de/en/studies/study-counselling/prospective-students/student-advisory-service-for-prospective-students-from-abroad/advisory-services-for-refugees/studying-at-the-hhu",
    links: [
      { label: { uk: "Допомога Україні (HHU, українською)", de: "Hilfe für die Ukraine (HHU, auf Ukrainisch)", en: "Ukraine Aid (HHU, in Ukrainian)" }, url: "https://www.hhu.de/en/ukraine/uk" },
      { label: { uk: "Консультації для біженців (HHU)", de: "Beratung für Geflüchtete (HHU)", en: "Advisory services for refugees (HHU)" }, url: "https://www.hhu.de/en/studies/study-counselling/prospective-students/student-advisory-service-for-prospective-students-from-abroad/advisory-services-for-refugees" }
    ]
  }
];

/**
 * Federal states and cities used by the location filters.
 * `aliases` are extra spellings (incl. Russian) used only for search.
 * Add a city here before using its id in a resource's `cities`.
 */
const LOCATIONS = {
  // Only North Rhine-Westphalia. Add a city here before using it in a resource's `cities`.
  states: {
    NRW: { uk: "Північний Рейн-Вестфалія", de: "Nordrhein-Westfalen", en: "North Rhine-Westphalia",
           aliases: ["NRW", "Северный Рейн-Вестфалия", "Північна Рейн-Вестфалія", "Рейн-Вестфалия", "Рейн-Вестфалія"] }
  },
  cities: {
    "Köln":              { state: "NRW", uk: "Кельн", de: "Köln", en: "Cologne", aliases: ["Koeln", "Кёльн"] },
    "Düsseldorf":        { state: "NRW", uk: "Дюссельдорф", de: "Düsseldorf", en: "Düsseldorf", aliases: ["Duesseldorf", "Dusseldorf"] },
    "Dortmund":          { state: "NRW", uk: "Дортмунд", de: "Dortmund", en: "Dortmund", aliases: [] },
    "Essen":             { state: "NRW", uk: "Ессен", de: "Essen", en: "Essen", aliases: ["Эссен"] },
    "Duisburg":          { state: "NRW", uk: "Дуйсбург", de: "Duisburg", en: "Duisburg", aliases: [] },
    "Bochum":            { state: "NRW", uk: "Бохум", de: "Bochum", en: "Bochum", aliases: [] },
    "Wuppertal":         { state: "NRW", uk: "Вупперталь", de: "Wuppertal", en: "Wuppertal", aliases: [] },
    "Bielefeld":         { state: "NRW", uk: "Білефельд", de: "Bielefeld", en: "Bielefeld", aliases: ["Билефельд"] },
    "Bonn":              { state: "NRW", uk: "Бонн", de: "Bonn", en: "Bonn", aliases: [] },
    "Münster":           { state: "NRW", uk: "Мюнстер", de: "Münster", en: "Münster", aliases: ["Muenster"] }
  }
};

/**
 * Search-only terms of each category (all four languages). They are matched
 * against the query but never shown. A resource inherits its category's terms.
 */
const CATEGORY_TERMS = {
  deutsch: ["Німецька мова", "вивчення німецької", "Немецкий язык", "изучение немецкого", "Deutsch lernen", "Deutschkurse", "German language", "learn German", "German courses"],
  arbeit: ["Робота", "пошук роботи", "Работа", "поиск работы", "Arbeit", "Jobs", "job search"],
  volunteering: ["Волонтерство", "Волонтерство", "Ehrenamt", "Freiwilligenarbeit", "Volunteering"],
  communities: ["Спільноти", "Сообщества", "Gemeinschaften", "Community", "Communities"],
  courses: ["Курси та можливості", "Безкоштовні курси", "Курсы и возможности", "Бесплатные курсы", "Kurse und Chancen", "kostenlose Kurse", "Free courses", "courses and opportunities"]
};

if (typeof module !== "undefined") { module.exports = RESOURCES; module.exports.LOCATIONS = LOCATIONS; module.exports.CATEGORY_TERMS = CATEGORY_TERMS; module.exports.RESOURCE_SCHEMA = RESOURCE_SCHEMA; }
