/* Форма «Повідомити про помилку» (сесія 12).
 * Бекенду немає: скрипт лише складає текст листа й відкриває поштову програму користувача
 * (mailto:) або дає скопіювати текст. Нічого не надсилається з сайту автоматично.
 * Адреса береться з data-email форми (токен оператора, див. DEPLOY.md).
 * Чисті функції тестуються: node tests/pwa.test.js */
(function (root) {
  "use strict";

  var TYPES = {
    outdated: "Застаріла або неточна інформація",
    link: "Посилання не відкривається",
    text: "Помилка в тексті",
    suggest: "Пропозиція ресурсу або теми",
    other: "Інше"
  };
  // Поштові програми обмежують довжину mailto: понад ~2000 символів частина обрізає лист.
  var MAX_HREF = 1900;

  function clean(s, n) {
    return String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, n);
  }

  function normalize(d) {
    d = d || {};
    return {
      type: TYPES[d.type] ? d.type : "other",
      page: clean(d.page, 200),
      message: clean(d.message, 1500),
      source: clean(d.source, 300),
      reply: clean(d.reply, 120)
    };
  }

  /** Повертає текст помилки українською або "" якщо все гаразд. */
  function validate(d) {
    d = normalize(d);
    if (d.message.length < 10) return "Опишіть, що не так, хоча б кількома словами (від 10 символів).";
    if (d.source && !/^https?:\/\/\S+$/i.test(d.source)) return "Посилання має починатися з https:// (або залиште поле порожнім).";
    if (d.reply && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.reply)) return "Перевірте e-mail (або залиште поле порожнім).";
    return "";
  }

  function buildMessage(d) {
    d = normalize(d);
    var subject = "[UA Hub] " + TYPES[d.type] + (d.page ? ": " + d.page : "");
    if (subject.length > 120) subject = subject.slice(0, 117) + "...";
    var lines = ["Тип: " + TYPES[d.type], "Сторінка або ресурс: " + (d.page || "не вказано"), "", "Що не так:", d.message];
    if (d.source) lines.push("", "Джерело: " + d.source);
    if (d.reply) lines.push("", "Мій e-mail для відповіді: " + d.reply);
    lines.push("", "—", "Лист підготовлено формою на сайті UA Hub Germany.");
    return { subject: subject, body: lines.join("\n") };
  }

  function validEmail(e) { return /^[^\s@{}]+@[^\s@{}]+\.[^\s@{}]+$/.test(String(e || "")); }

  /** href для mailto: і ознака, що лист задовгий (тоді користувачу пропонуємо копіювання). */
  function buildMailto(email, msg) {
    var href = "mailto:" + email + "?subject=" + encodeURIComponent(msg.subject) +
      "&body=" + encodeURIComponent(msg.body.replace(/\n/g, "\r\n"));
    return { href: href, tooLong: href.length > MAX_HREF };
  }

  /** Яку сторінку підставити в поле: ?page=… або сторінка, з якої прийшли (лише наш сайт). */
  function guessPage(search, referrer, origin) {
    var m = /[?&]page=([^&#]*)/.exec(search || "");
    if (m) { try { var v = clean(decodeURIComponent(m[1].replace(/\+/g, " ")), 200); if (v) return v; } catch (e) { /* ігноруємо */ } }
    if (referrer && origin && referrer.indexOf(origin + "/") === 0) {
      var f = /\/([\w-]+\.html)(?:[?#]|$)/.exec(referrer.slice(origin.length));
      if (f && f[1] !== "feedback.html") return f[1];
    }
    return "";
  }

  var api = { TYPES: TYPES, clean: clean, validate: validate, buildMessage: buildMessage, buildMailto: buildMailto, guessPage: guessPage, validEmail: validEmail };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;

  function read(form) {
    var t = form.querySelector('input[name="type"]:checked');
    return { type: t ? t.value : "other", page: form.elements.page.value, message: form.elements.message.value,
             source: form.elements.source.value, reply: form.elements.reply.value };
  }

  function copyText(text) {
    if (root.navigator && navigator.clipboard && root.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  function init() {
    var form = document.getElementById("feedback-form"); if (!form) return;
    var email = form.getAttribute("data-email") || "";
    var err = document.getElementById("feedback-error");
    var out = document.getElementById("feedback-result");
    var prev = document.getElementById("fb-preview"), link = document.getElementById("fb-mailto");
    var status = document.getElementById("fb-status"), copyBtn = document.getElementById("fb-copy");
    var fallback = document.getElementById("fb-fallback"), addr = document.getElementById("fb-address");
    var guessed = guessPage(root.location.search, document.referrer, root.location.origin);
    if (guessed && !form.elements.page.value) form.elements.page.value = guessed;
    var current = null;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = read(form), problem = validate(d);
      if (!validEmail(email)) problem = "Адресу для листів ще не налаштовано. Спробуйте пізніше.";
      if (problem) { err.textContent = problem; out.hidden = true; return; }
      err.textContent = ""; status.textContent = "";
      current = buildMessage(d);
      var mail = buildMailto(email, current);
      prev.value = "Кому: " + email + "\nТема: " + current.subject + "\n\n" + current.body;
      addr.textContent = email;
      link.href = mail.href;
      link.hidden = mail.tooLong;
      fallback.textContent = "";
      fallback.appendChild(document.createTextNode(mail.tooLong
        ? "Текст задовгий для автоматичного відкриття пошти. Натисніть «Копіювати текст» і надішліть його на "
        : "Якщо поштова програма не відкрилася (наприклад, ви користуєтеся поштою в браузері), натисніть «Копіювати текст» і надішліть його на "));
      var s = document.createElement("strong"); s.textContent = email; fallback.appendChild(s);
      fallback.appendChild(document.createTextNode("."));
      out.hidden = false;
      var h = document.getElementById("feedback-result-title"); if (h) h.focus();
    });

    copyBtn.addEventListener("click", function () {
      copyText(prev.value).then(
        function () { status.textContent = "Текст скопійовано."; },
        function () { prev.focus(); prev.select(); status.textContent = "Не вдалося скопіювати автоматично: текст виділено, скопіюйте його вручну."; }
      );
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})(typeof window !== "undefined" ? window : this);
