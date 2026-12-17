/* ==========================================================
   UA Hub Germany — main.js
   Header/footer injection, i18n toggle, mobile nav,
   the search/filter engine, and the hero quick-search.
   ========================================================== */

const CATEGORY_META = {
  deutsch:      { icon: "🇩🇪", uk: "Німецька мова",        de: "Deutsch lernen",      en: "German language",        page: "deutsch.html" },
  arbeit:       { icon: "💼", uk: "Робота",                  de: "Arbeit",              en: "Jobs",                   page: "arbeit.html" },
  volunteering: { icon: "🤝", uk: "Волонтерство",            de: "Ehrenamt",            en: "Volunteering",           page: "volunteering.html" },
  communities:  { icon: "👥", uk: "Спільноти",               de: "Gemeinschaften",      en: "Communities",            page: "communities.html" },
  courses:      { icon: "📚", uk: "Курси та можливості",     de: "Kurse & Chancen",     en: "Courses & opportunities", page: "free-courses.html" }
};

const LANG_META = { uk: "Українська", de: "Deutsch", en: "English" };
const UI_LANGS = ["uk"]; // інтерфейс лише українською; старі переклади в _archive/i18n-old/

const UI_STRINGS = {
  uk: {
    brandAria: "UA Hub Germany — на головну",
    navMain: "Головна навігація",
    navMobile: "Мобільна навігація",
    langGroup: "Мова інтерфейсу",
    openMenu: "Відкрити меню",
    footCategories: "Категорії",
    footAbout: "Про нас",
    footLanguage: "Мова",
    footDisclaimer: "UA Hub Germany — незалежний інформаційний ресурс. Не є державною установою.",
    findResource: "Знайти ресурс",
    onlineOnly: "Доступно онлайн",
    searchLabel: "Пошук ресурсів",
    searchPlaceholder: "Наприклад: німецька мова, робота, Ehrenamt…",
    heroSearchPlaceholder: "Що ви шукаєте? Наприклад: робота, Deutsch…",
    category: "Категорія",
    language: "Мова",
    city: "Місто",
    allCategories: "Усі категорії",
    allLanguages: "Усі мови",
    allCities: "Усі міста",
    goToResource: "Перейти до ресурсу",
    goToResourceCity: "Шукати: {city}",
    newTab: "(відкриється в новій вкладці)",
    alsoLinks: "Також",
    onlineBadge: "Онлайн",
    sourceFilter: "Тип джерела",
    allSources: "Усі типи",
    src_official: "Офіційне джерело",
    src_ngo: "Некомерційна організація",
    src_community: "Спільнота",
    src_commercial: "Комерційний сервіс",
    costFilter: "Вартість",
    allCosts: "Будь-яка",
    cost_free: "Безкоштовно",
    cost_mixed: "Частково платно",
    cost_paid: "Платно",
    firstStep: "Перший крок:",
    docsSummary: "Що підготувати",
    verifiedOn: "Перевірено: {date}",
    verifiedStale: "Перевірялось давно ({date}): уточніть на сайті",
    verifiedNone: "Дату перевірки ще не підтверджено",
    reportError: "Повідомити про помилку",
    reportSubject: "Помилка в ресурсі: {id}",
    reportBody: "Ресурс: {name}\nПосилання: {url}\n\nЩо не так (опишіть коротко):\n",
    outsideNrw: "Сайт охоплює лише Північний Рейн-Вестфалію (NRW). «{place}» поза його межами. Спробуйте запит без назви місця: загальнонімецькі ресурси діють і в NRW.",
    noResults: "Нічого не знайдено. Спробуйте інший запит або змініть фільтри.",
    resultsOne: "ресурс знайдено",
    resultsFew: "ресурси знайдено",
    resultsMany: "ресурсів знайдено",
    clearSearch: "Очистити пошук",
    clearFilters: "Скинути фільтри",
    removeFilter: "Прибрати фільтр",
    activeCategory: "Категорія",
    activeLang: "Мова",
    activeCity: "Місто",
    activeOnline: "Онлайн",
    activeSource: "Тип",
    activeCost: "Вартість"
  }
};

const ICONS = {
  search: `<svg class="icon-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.2"/><path d="M14.8 9.2l-1.6 4.5-4.5 1.6 1.6-4.5z" fill="#EFA23A" stroke="#EFA23A"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>`
};

function getLang(){ return "uk"; }
function t(key){ const lang = getLang(); return (UI_STRINGS[lang] && UI_STRINGS[lang][key]) || UI_STRINGS.uk[key] || key; }
function locName(entry){ return entry[getLang()] || entry.uk; }
function esc(v){ return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function escAttr(v){ return String(v).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

function applyI18nNode(el){
  const key = el.getAttribute("data-i18n");
  if (UI_STRINGS.uk[key]) el.textContent = t(key);
}
function applyI18nAll(){
  document.querySelectorAll("[data-i18n]").forEach(applyI18nNode);
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
  });
}

/* ---------------- Header / Footer ---------------- */
/* Header and footer are static HTML (generated by tools/build-shared.py),
   so navigation works without JS. JS only adds behaviour. */
function initHeader(){
  const toggle = document.getElementById("mobile-menu-toggle");
  const nav = document.getElementById("mobile-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

function initFooter(){
  const y = document.getElementById("footer-year");
  if (y) y.textContent = new Date().getFullYear();
}

/* ---------------- Resource explorer ---------------- */
function resourceText(r, field){ return r[field] || ""; }
function pluralUk(n, one, few, many){
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return few;
  return many;
}

function resultsWord(n){
  if (getLang() === "uk") return pluralUk(n, t("resultsOne"), t("resultsFew"), t("resultsMany"));
  return n === 1 ? t("resultsOne") : t("resultsMany");
}

let __searchIndex = null;
/** German/English card texts are searchable too (name + description). */
function extraResourceText(r){
  return "";
}
function getSearchIndex(){
  if (!__searchIndex){
    UAHubSearch.registerLocations(LOCATIONS);
    __searchIndex = UAHubSearch.buildIndex(RESOURCES, CATEGORY_TERMS, extraResourceText);
  }
  return __searchIndex;
}

/** Operator e-mail for «Повідомити про помилку» (replaced together with the other tokens, see DEPLOY.md). */
const REPORT_EMAIL = "ukrainians.in.nrw.help@gmail.com";

function fmtDate(iso){
  const p = iso.split("-").map(Number);
  try {
    return new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(p[0], p[1] - 1, p[2])));
  } catch (e) { return iso; }
}

function sourceTagHtml(r){
  const label = t("src_" + r.sourceType);
  const icon = r.sourceType === "official" ? ICONS.check : "";
  return `<span class="tag tag-src tag-src-${esc(r.sourceType)}">${icon}${label}</span>`;
}
function costTagHtml(r){
  return `<span class="tag tag-cost tag-cost-${esc(r.cost)}">${t("cost_" + r.cost)}</span>`;
}
function verifiedHtml(r){
  const maxDays = typeof RESOURCE_SCHEMA !== "undefined" ? RESOURCE_SCHEMA.maxVerifiedAgeDays : 365;
  const v = UAHubSearch.verificationStatus(r, new Date(), maxDays);
  if (v.state === "unverified") return `<span class="card-verified is-unverified">${t("verifiedNone")}</span>`;
  if (v.state === "stale") return `<span class="card-verified is-stale">${t("verifiedStale").replace("{date}", fmtDate(v.date))}</span>`;
  return `<span class="card-verified">${t("verifiedOn").replace("{date}", fmtDate(v.date))}</span>`;
}
function reportHref(r){
  const subject = t("reportSubject").replace("{id}", r.id);
  const body = t("reportBody").replace("{name}", r.name).replace("{url}", r.url);
  return `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function renderResourceCard(r, city){
  const lang = getLang();
  const langTags = r.languages.map(l => `<span class="tag">${LANG_META[l] || l}</span>`).join("");
  const catMeta = CATEGORY_META[r.category];
  const catLabel = (catMeta && catMeta[lang]) || r.category;
  // With a selected city, resources that support it open the search for that city directly.
  const cityData = city && LOCATIONS.cities[city];
  const useCity = !!(r.cityUrl && cityData);
  const href = useCity ? r.cityUrl.replace("{city}", encodeURIComponent(city)) : r.url;
  const cta = useCity ? t("goToResourceCity").replace("{city}", locName(cityData)) : t("goToResource");
  const extra = (r.links || []).length
    ? `<p class="card-links">${t("alsoLinks")}: ${r.links.map(l => `<a href="${escAttr(l.url)}" target="_blank" rel="noopener">${esc(l.label[lang] || l.label.uk)}<span class="visually-hidden"> ${t("newTab")}</span></a>`).join(" · ")}</p>`
    : "";
  const first = r.firstStep ? `<p class="card-first"><strong>${t("firstStep")}</strong> ${esc(r.firstStep)}</p>` : "";
  const docs = (r.documents || []).length
    ? `<details class="card-docs"><summary>${t("docsSummary")} (${r.documents.length})</summary><ul>${r.documents.map(d => `<li>${esc(d)}</li>`).join("")}</ul></details>`
    : "";
  return `
    <article class="resource-card">
      <div class="card-top">
        <span class="card-cat-chip">${catMeta ? catMeta.icon : ""} ${catLabel}</span>
      </div>
      <h3>${esc(resourceText(r, "name", lang))}</h3>
      <p class="card-desc">${esc(resourceText(r, "description", lang))}</p>
      <div class="tag-row">${sourceTagHtml(r)}${costTagHtml(r)}${langTags}</div>
      ${first}
      ${docs}
      ${extra}
      <a class="card-cta" href="${escAttr(href)}" target="_blank" rel="noopener">${cta}<span class="visually-hidden"> ${t("newTab")}</span> ${ICONS.arrow}</a>
      <div class="card-foot">
        ${verifiedHtml(r)}
        <a class="card-report" href="${escAttr(reportHref(r))}" aria-label="${escAttr(t("reportError") + ": " + r.name)}">${t("reportError")}</a>
      </div>
    </article>`;
}

/**
 * Initializes a search + filter UI inside the given container.
 * options.fixedCategory: lock the explorer to one category (category pages).
 * options.showCategoryFilter: whether to show the category <select> (home page).
 *
 * All filter values live in `S`, so switching the interface language or
 * typing never loses the active filters.
 */
function initResourceExplorer(containerId, options = {}){
  const root = document.getElementById(containerId);
  if (!root) return;
  const fixedCategory = options.fixedCategory || null;
  const S = { query: "", cat: "", lang: "", city: "", cost: "", source: "", online: false };

  const sortByName = (a, b) => a[1].localeCompare(b[1], getLang());
  function categoryOptions(){
    const opts = Object.entries(CATEGORY_META)
      .map(([key, c]) => `<option value="${key}"${S.cat === key ? " selected" : ""}>${locName(c)}</option>`).join("");
    return `<option value="">${t("allCategories")}</option>${opts}`;
  }
  function langOptions(){
    const opts = Object.entries(LANG_META).map(([key, label]) => `<option value="${key}"${S.lang === key ? " selected" : ""}>${label}</option>`).join("");
    return `<option value="">${t("allLanguages")}</option>${opts}`;
  }
  function costOptions(){
    const opts = ["free", "mixed", "paid"].map(k => `<option value="${k}"${S.cost === k ? " selected" : ""}>${t("cost_" + k)}</option>`).join("");
    return `<option value="">${t("allCosts")}</option>${opts}`;
  }
  function sourceOptions(){
    const opts = ["official", "ngo", "community", "commercial"].map(k => `<option value="${k}"${S.source === k ? " selected" : ""}>${t("src_" + k)}</option>`).join("");
    return `<option value="">${t("allSources")}</option>${opts}`;
  }
  function cityOptions(){
    const opts = Object.entries(LOCATIONS.cities)
            .map(([id, c]) => [id, locName(c)]).sort(sortByName)
      .map(([id, label]) => `<option value="${id}"${S.city === id ? " selected" : ""}>${label}</option>`).join("");
    return `<option value="">${t("allCities")}</option>${opts}`;
  }

  function paintShell(){
    root.innerHTML = `
      <div class="search-panel">
        <div class="search-row">
          ${ICONS.search}
          <label class="visually-hidden" for="res-search">${t("searchLabel")}</label>
          <input type="search" id="res-search" placeholder="${escAttr(t("searchPlaceholder"))}" autocomplete="off" spellcheck="false" value="${escAttr(S.query)}">
          <button type="button" class="clear-btn" id="res-clear" aria-label="${escAttr(t("clearSearch"))}">✕</button>
        </div>
        <div class="filters">
          ${options.showCategoryFilter ? `
          <div class="filter-group">
            <label for="res-category">${t("category")}</label>
            <div class="select-wrap"><select id="res-category">${categoryOptions()}</select></div>
          </div>` : ""}
          <div class="filter-group">
            <label for="res-lang">${t("language")}</label>
            <div class="select-wrap"><select id="res-lang">${langOptions()}</select></div>
          </div>
          <div class="filter-group">
            <label for="res-city">${t("city")}</label>
            <div class="select-wrap"><select id="res-city">${cityOptions()}</select></div>
          </div>
          <div class="filter-group">
            <label for="res-cost">${t("costFilter")}</label>
            <div class="select-wrap"><select id="res-cost">${costOptions()}</select></div>
          </div>
          <div class="filter-group">
            <label for="res-source">${t("sourceFilter")}</label>
            <div class="select-wrap"><select id="res-source">${sourceOptions()}</select></div>
          </div>
          <label class="toggle-field" for="res-online">
            <input type="checkbox" id="res-online"${S.online ? " checked" : ""}>
            <span class="toggle-track" aria-hidden="true"></span>
            <span class="toggle-label">${t("onlineOnly")}</span>
          </label>
        </div>
      </div>
      <p class="results-count" id="res-count" role="status" aria-live="polite"></p>
      <div class="results-bar" id="res-active-filters"></div>
      <p class="results-hint" id="res-hint" role="note" hidden></p>
      <div class="resource-grid" id="res-grid"></div>
    `;

    const searchInput = root.querySelector("#res-search");
    const clearBtn = root.querySelector("#res-clear");
    const catSelect = root.querySelector("#res-category");
    const langSelect = root.querySelector("#res-lang");
    const citySelect = root.querySelector("#res-city");
    const costSelect = root.querySelector("#res-cost");
    const sourceSelect = root.querySelector("#res-source");
    const onlineCheckbox = root.querySelector("#res-online");
    const hint = root.querySelector("#res-hint");
    const grid = root.querySelector("#res-grid");
    const count = root.querySelector("#res-count");
    const activeBar = root.querySelector("#res-active-filters");

    function hasActive(){
      return !!(S.query.trim() || (!fixedCategory && S.cat) || S.lang || S.city || S.cost || S.source || S.online);
    }

    function syncFormFromState(){
      searchInput.value = S.query;
      if (catSelect) catSelect.value = S.cat;
      langSelect.value = S.lang;
      citySelect.innerHTML = cityOptions();
      citySelect.value = S.city;
      costSelect.value = S.cost;
      sourceSelect.value = S.source;
      onlineCheckbox.checked = S.online;
    }

    function renderActiveFilters(){
      const chips = [];
      if (!fixedCategory && S.cat){
        const meta = CATEGORY_META[S.cat];
        chips.push({ key: "cat", label: `${t("activeCategory")}: ${meta ? locName(meta) : S.cat}` });
      }
      if (S.lang) chips.push({ key: "lang", label: `${t("activeLang")}: ${LANG_META[S.lang] || S.lang}` });
      if (S.city) chips.push({ key: "city", label: `${t("activeCity")}: ${locName(LOCATIONS.cities[S.city])}` });
      if (S.cost) chips.push({ key: "cost", label: `${t("activeCost")}: ${t("cost_" + S.cost)}` });
      if (S.source) chips.push({ key: "source", label: `${t("activeSource")}: ${t("src_" + S.source)}` });
      if (S.online) chips.push({ key: "online", label: t("activeOnline") });
      if (!chips.length){ activeBar.innerHTML = ""; return; }
      activeBar.innerHTML = `
        <div class="active-filters">
          ${chips.map(c => `<span class="filter-chip">${c.label}<button type="button" data-remove="${c.key}" aria-label="${escAttr(t("removeFilter"))}">✕</button></span>`).join("")}
        </div>
        <button type="button" class="clear-filters-btn" id="res-clear-all">${t("clearFilters")}</button>
      `;
      activeBar.querySelectorAll("[data-remove]").forEach(btn => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-remove");
          if (key === "cat") S.cat = "";
          if (key === "lang") S.lang = "";
          if (key === "city") S.city = "";
          if (key === "cost") S.cost = "";
          if (key === "source") S.source = "";
          if (key === "online") S.online = false;
          syncFormFromState();
          paint();
        });
      });
      const clearAll = activeBar.querySelector("#res-clear-all");
      if (clearAll) clearAll.addEventListener("click", resetAll);
    }

    function resetAll(){
      Object.assign(S, { query: "", cat: "", lang: "", city: "", cost: "", source: "", online: false });
      syncFormFromState();
      paint();
    }

    function paint(){
      clearBtn.classList.toggle("show", S.query.length > 0);
      const results = UAHubSearch.applyFilters(getSearchIndex(), RESOURCES, {
        query: S.query,
        category: fixedCategory || S.cat,
        lang: S.lang,
        city: S.city,
        cost: S.cost,
        sourceType: S.source,
        online: S.online
      });
      const outside = UAHubSearch.detectOutsideNrw(S.query);
      hint.hidden = !outside;
      hint.textContent = outside ? t("outsideNrw").replace("{place}", outside) : "";

      if (results.length){
        grid.innerHTML = results.map(r => renderResourceCard(r, S.city)).join("");
        count.textContent = `${results.length} ${resultsWord(results.length)}`;
      } else {
        grid.innerHTML = `<div class="no-results"><p>${t("noResults")}</p>${hasActive() ? `<button type="button" class="clear-filters-btn" id="res-empty-reset">${t("clearFilters")}</button>` : ""}</div>`;
        const btn = grid.querySelector("#res-empty-reset");
        if (btn) btn.addEventListener("click", resetAll);
        count.textContent = t("noResults");
      }
      renderActiveFilters();
      const hero = document.getElementById("hero-search-input");
      if (hero && document.activeElement !== hero && hero.value !== S.query) hero.value = S.query;
    }

    searchInput.addEventListener("input", () => { S.query = searchInput.value; paint(); });
    searchInput.addEventListener("keydown", e => { if (e.key === "Escape" && S.query){ S.query = ""; searchInput.value = ""; paint(); } });
    clearBtn.addEventListener("click", () => { S.query = ""; searchInput.value = ""; paint(); searchInput.focus(); });
    if (catSelect) catSelect.addEventListener("change", () => { S.cat = catSelect.value; paint(); });
    langSelect.addEventListener("change", () => { S.lang = langSelect.value; paint(); });
    citySelect.addEventListener("change", () => {
      S.city = citySelect.value;
      citySelect.innerHTML = cityOptions();
      citySelect.value = S.city;
      paint();
    });
    onlineCheckbox.addEventListener("change", () => { S.online = onlineCheckbox.checked; paint(); });
    costSelect.addEventListener("change", () => { S.cost = costSelect.value; paint(); });
    sourceSelect.addEventListener("change", () => { S.source = sourceSelect.value; paint(); });

    paint();
  }

  window.__uahubRefreshExplorer = paintShell;
  window.__uahubExplorer = {
    setQuery(q){
      S.query = q || "";
      const input = root.querySelector("#res-search");
      if (input){ input.value = S.query; input.dispatchEvent(new Event("input")); }
    }
  };
  paintShell();
}

/**
 * Wires up the large hero search field: results update while typing;
 * submitting also scrolls to the results.
 */
function initHeroSearch(formId, targetSectionId){
  const form = document.getElementById(formId);
  if (!form) return;
  const input = form.querySelector("input[type=search]");
  input.addEventListener("input", () => {
    if (window.__uahubExplorer) window.__uahubExplorer.setQuery(input.value);
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (window.__uahubExplorer) window.__uahubExplorer.setQuery(input.value);
    const target = document.getElementById(targetSectionId);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.setAttribute("lang", getLang());
  initHeader();
  initFooter();
  applyI18nAll();
  // Pages declare the explorer with data-category (category page) or no attribute (home).
  const app = document.getElementById("resource-app");
  if (app){
    const cat = app.getAttribute("data-category");
    initResourceExplorer("resource-app", cat ? { fixedCategory: cat, showCategoryFilter: false } : { showCategoryFilter: true });
  }
  if (document.getElementById("hero-search-form")) initHeroSearch("hero-search-form", "search");
});
