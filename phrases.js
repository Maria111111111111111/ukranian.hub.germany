/* Кнопка «Копіювати» біля німецьких фраз (.guide-phrases li). Без залежностей; нічого не надсилає. */
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? ok() : fail(); } catch (e) { fail(e); } finally { document.body.removeChild(ta); }
    });
  }
  function init() {
    var items = document.querySelectorAll(".guide-phrases li");
    if (!items.length) return;
    var live = document.createElement("div");
    live.className = "visually-hidden"; live.setAttribute("aria-live", "polite"); document.body.appendChild(live);
    items.forEach(function (li) {
      var de = li.querySelector(".de"); if (!de || li.querySelector(".copy-btn")) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "copy-btn"; b.textContent = "Копіювати";
      b.setAttribute("aria-label", "Копіювати фразу: " + de.textContent);
      b.addEventListener("click", function () {
        copy(de.textContent.trim()).then(function () { b.textContent = "Скопійовано"; live.textContent = "Скопійовано"; },
          function () { b.textContent = "Не вдалося"; live.textContent = "Не вдалося скопіювати"; });
        setTimeout(function () { b.textContent = "Копіювати"; }, 1800);
      });
      li.appendChild(b);
    });
  }
  document.addEventListener("DOMContentLoaded", init);
})();
