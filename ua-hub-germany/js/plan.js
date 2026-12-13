/* «Мій план»: чекліст із гайдів за відповідями (місто, етап, цілі, німецька).
 * Працює локально: відповіді й відмітки лише в localStorage цього браузера, нічого не надсилається.
 * УВАГА: тексти нижче дублюють факти з guide-*.html (строки, суми, дати). Змінили гайд: перевірте тут.
 * Факти: Anmeldung (2 тижні, безкоштовно), Jobcenter (дата в'їзду 01.04.2025, Rechtskreiswechsel не підтверджено),
 * курс (з 01.08.2026 часткове відновлення, 2,29 €/урок), грант (до 600 €, до 30.06.2027), мінімальна оплата 13,90/14,60 €. */
(function (root) {
  "use strict";
  var CITIES = ["Düsseldorf", "Köln", "Dortmund", "Essen", "Duisburg", "Bochum", "Wuppertal", "Bielefeld", "Bonn", "Münster", "Інше місто NRW"];
  var STAGES = ["just", "settling", "settled"];
  var LEVELS = ["none", "a2", "b1", "b2"];
  var GOALS = ["base", "work", "recognition", "german"];
  var KEY = "uahub-plan-v1";
  var GROUPS = [{ p: 1, title: "Зробіть першими" }, { p: 2, title: "Далі" }, { p: 3, title: "Коли буде час" }];

  function has(a, g) { return a.goals.indexOf(g) !== -1; }
  function valid(a) {
    return !!a && CITIES.indexOf(a.city) !== -1 && STAGES.indexOf(a.stage) !== -1 && LEVELS.indexOf(a.level) !== -1 &&
      Array.isArray(a.goals) && a.goals.length > 0 && a.goals.every(function (g) { return GOALS.indexOf(g) !== -1; });
  }

  function buildPlan(a) {
    var items = [], city = a.city, low = a.level === "none" || a.level === "a2";
    var dus = city === "Düsseldorf";
    if (a.stage !== "settled") {
      items.push({ id: "anmeldung", p: a.stage === "just" ? 1 : 2, title: "Зареєструйте адресу (Anmeldung)",
        why: "Строк: 2 тижні після заселення, безкоштовно. Потрібні документ із фото й Wohnungsgeberbestätigung (договір оренди її не замінює). " +
          (dus ? "У Düsseldorf запис робиться в одному з Bürgerbüro." : "Знайдіть сторінку Anmeldung вашого міста й запис на прийом."),
        links: [{ href: "guide-anmeldung.html#steps", label: "Гайд: Anmeldung" }] });
    } else {
      items.push({ id: "anmeldung-check", p: 3, title: "Переконайтеся, що адресу зареєстровано",
        why: "Багато наступних кроків (виплати, курси, банк) вимагають зареєстрованої адреси.",
        links: [{ href: "guide-anmeldung.html#documents", label: "Гайд: Anmeldung" }] });
    }
    if (has(a, "base") || has(a, "work")) {
      items.push({ id: "jobcenter", p: a.stage === "just" ? 1 : 2, title: "З'ясуйте, куди звертатися по допомогу, і подайте заяву в Jobcenter",
        why: "Спершу дата в'їзду: до чи після 01.04.2025. Статус закону про Rechtskreiswechsel ми не змогли підтвердити: уточніть у Jobcenter. Не ігноруйте листи й запрошення.",
        links: [{ href: "guide-jobcenter.html#status", label: "Гайд: Jobcenter і виплати" }] });
    }
    if (low) {
      items.push({ id: "integrationskurs", p: has(a, "german") ? 1 : 2, title: "Подайте заяву на інтеграційний курс",
        why: "З 01.08.2026 BAMF частково знову приймає заяви (пріоритет у людей з § 24, лише в межах місць). Внесок 2,29 € за урок, є звільнення за заявою. Доки чекаєте, шукайте безкоштовні курси.",
        links: [{ href: "guide-integrationskurs.html#steps", label: "Гайд: Інтеграційний курс" }, { href: "deutsch.html", label: "Безкоштовні курси й ресурси" }] });
    } else if (has(a, "german")) {
      items.push({ id: "german", p: 2, title: "Підтягніть німецьку до потрібного рівня",
        why: "Інтеграційний курс веде до B1, тож з вашим рівнем краще шукати курси вищого рівня й практику.",
        links: [{ href: "deutsch.html", label: "Німецька мова: ресурси" }] });
    }
    if (has(a, "recognition")) {
      items.push({ id: "anerkennung", p: 2, title: "Почніть визнання диплома: консультація, потім грант, потім заява",
        why: "Спершу безкоштовна консультація IQ NRW, потім заява на Anerkennungszuschuss (до 600 €, заяви до 30.06.2027) і лише потім заява на визнання: витрати до заяви на грант не покриваються. " +
          (city === "Wuppertal" || city === "Münster" ? "У листівці IQ вашого міста не названо: подавайте запит через платформу anerkennungsberatung-iq.de." : ""),
        links: [{ href: "guide-anerkennung.html#steps", label: "Гайд: Визнання диплома" }] });
    } else if (has(a, "work")) {
      items.push({ id: "profession", p: 3, title: "Перевірте, чи ваша професія регульована",
        why: "Для регульованих професій (лікар, учитель, інженер, догляд, виховання) визнання обов'язкове.",
        links: [{ href: "guide-anerkennung.html#status", label: "Гайд: Визнання диплома" }] });
    }
    if (has(a, "work")) {
      items.push({ id: "jobsuche", p: 2, title: "Підготуйте резюме й почніть шукати роботу",
        why: "Мінімальна оплата 13,90 € за годину брутто у 2026 (14,60 € з 01.01.2027). Якщо отримуєте виплати, повідомте Jobcenter про роботу й дохід." +
          (low ? " З початковою німецькою плануйте курс паралельно." : ""),
        links: [{ href: "guide-jobsuche.html#steps", label: "Гайд: Пошук роботи" }] });
    }
    return GROUPS.map(function (g) {
      return { p: g.p, title: g.title, items: items.filter(function (i) { return i.p === g.p; }) };
    }).filter(function (g) { return g.items.length; });
  }

  var api = { CITIES: CITIES, buildPlan: buildPlan, valid: valid, KEY: KEY };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;

  function store(fn) { try { return fn(root.localStorage); } catch (e) { return null; } }
  function load() { var r = store(function (s) { return JSON.parse(s.getItem(KEY)); }); return r && typeof r === "object" ? r : {}; }
  function save(st) { store(function (s) { s.setItem(KEY, JSON.stringify(st)); }); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  function render(a, st) {
    var out = document.getElementById("plan-result");
    out.textContent = "";
    var h = el("h2", "", "План для: " + a.city); h.id = "plan-title"; h.tabIndex = -1; out.appendChild(h);
    out.appendChild(el("p", "text-small", "План зібрано з гайдів: перевіряйте дати й суми там. Це не юридична консультація."));
    buildPlan(a).forEach(function (g) {
      var sec = el("section", "plan-group"); sec.appendChild(el("h3", "", g.title));
      var ul = el("ul", "plan-list");
      g.items.forEach(function (it) {
        var li = el("li", "plan-item"), lab = el("label"), cb = el("input");
        cb.type = "checkbox"; cb.checked = !!(st.done && st.done[it.id]);
        cb.addEventListener("change", function () { st.done = st.done || {}; st.done[it.id] = cb.checked; save(st); });
        lab.appendChild(cb); lab.appendChild(el("strong", "", " " + it.title)); li.appendChild(lab);
        li.appendChild(el("p", "text-small", it.why));
        var p = el("p", "text-small");
        it.links.forEach(function (l, i) { var x = el("a", "", l.label); x.href = l.href; if (i) p.appendChild(document.createTextNode(" · ")); p.appendChild(x); });
        li.appendChild(p); ul.appendChild(li);
      });
      sec.appendChild(ul); out.appendChild(sec);
    });
    var bar = el("p", "plan-actions"), pr = el("button", "btn btn-outline", "Роздрукувати"), rs = el("button", "btn btn-outline", "Почати заново");
    pr.type = rs.type = "button";
    pr.addEventListener("click", function () { root.print(); });
    rs.addEventListener("click", function () { store(function (s) { s.removeItem(KEY); }); root.location.reload(); });
    bar.appendChild(pr); bar.appendChild(rs); out.appendChild(bar);
    out.appendChild(el("p", "text-small plan-hint", "Щоб зберегти чекліст як PDF, у вікні друку оберіть «Зберегти як PDF». Посилання на зовнішні сайти надрукуються повною адресою."));
    out.hidden = false; h.focus();
  }

  function read(form) {
    var g = []; form.querySelectorAll('input[name="goal"]:checked').forEach(function (c) { g.push(c.value); });
    var v = function (n) { var c = form.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : ""; };
    return { city: form.elements.city.value, stage: v("stage"), level: v("level"), goals: g };
  }

  function init() {
    var form = document.getElementById("plan-form"); if (!form) return;
    var err = document.getElementById("plan-error"), st = load();
    function apply(a) {
      form.elements.city.value = a.city;
      form.querySelectorAll("input").forEach(function (i) {
        i.checked = i.name === "goal" ? a.goals.indexOf(i.value) !== -1 : a[i.name] === i.value;
      });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var a = read(form);
      if (!valid(a)) { err.textContent = "Оберіть місто, етап, рівень німецької і хоча б одну ціль."; return; }
      err.textContent = ""; st.answers = a; save(st); render(a, st);
    });
    if (valid(st.answers)) { apply(st.answers); render(st.answers, st); }
  }
  document.addEventListener("DOMContentLoaded", init);
})(typeof window !== "undefined" ? window : this);
