/* Спільні дрібниці для всіх сторінок (сесія 12): service worker, банер «немає з'єднання», підготовка до друку.
 * Без залежностей. Підключається блоком shared:head (tools/build-shared.py). */
(function (root) {
  "use strict";
  if (typeof document === "undefined") return;

  /* 1. Service worker: лише HTTPS або localhost (на file:// не працює, і це нормально). */
  function registerWorker() {
    if (!("serviceWorker" in navigator)) return;
    var h = root.location.hostname;
    if (!(root.location.protocol === "https:" || h === "localhost" || h === "127.0.0.1")) return;
    root.addEventListener("load", function () {
      navigator.serviceWorker.register(new URL("sw.js", document.baseURI).href).catch(function () { /* без офлайн-режиму сайт працює як раніше */ });
    });
  }

  /* 2. Банер: у збереженій копії дати й суми могли застаріти. */
  var banner = null;
  function showBanner() {
    if (banner) return;
    banner = document.createElement("div");
    banner.className = "offline-banner";
    banner.setAttribute("role", "status");
    banner.textContent = "Немає з’єднання з інтернетом. Показано збережену копію: дати, суми й правила могли змінитися.";
    document.body.insertBefore(banner, document.body.firstChild);
  }
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }

  /* 3. Друк: розкрити всі <details>, дописати адресу сторінки й дату (див. @media print у style.css). */
  var opened = [];
  function setPrintMeta() {
    var date = "";
    try { date = new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric" }).format(new Date()); } catch (e) { date = new Date().toISOString().slice(0, 10); }
    document.body.setAttribute("data-print-url", root.location.href.split("#")[0]);
    document.body.setAttribute("data-print-date", date);
  }
  function beforePrint() {
    document.querySelectorAll("details:not([open])").forEach(function (d) { d.open = true; opened.push(d); });
    setPrintMeta(); // повторно: дата друку може відрізнятися від дати відкриття сторінки
  }
  function afterPrint() {
    opened.forEach(function (d) { d.open = false; });
    opened = [];
  }

  registerWorker();
  root.addEventListener("offline", showBanner);
  root.addEventListener("online", hideBanner);
  root.addEventListener("beforeprint", beforePrint);
  root.addEventListener("afterprint", afterPrint);
  document.addEventListener("DOMContentLoaded", function () { setPrintMeta(); if (navigator.onLine === false) showBanner(); });
})(window);
