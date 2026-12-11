(function () {
  var root = document.currentScript.src.replace(/js\/pwa\.js.*$/, "");
  if ("serviceWorker" in navigator) navigator.serviceWorker.register(root + "sw.js");

  // "Download app" button in the nav bar, just before the language button
  var lang = document.querySelector("nav [data-lang-toggle]") || document.querySelector("[data-lang-toggle]");
  if (!lang || matchMedia("(display-mode: standalone)").matches || navigator.standalone) return;
  var prompt = null, b = document.createElement("button");
  b.type = "button";
  b.className = "ks-install";
  b.setAttribute("data-no-translate", "");
  lang.parentNode.insertBefore(b, lang);
  function ne() { return document.documentElement.lang === "ne"; }
  function label() { b.textContent = ne() ? "एप डाउनलोड" : "Download app"; }
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  label();
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); prompt = e; });
  window.addEventListener("appinstalled", function () { b.remove(); });
  b.onclick = function () {
    if (prompt) { prompt.prompt(); prompt = null; return; }
    alert(ne()
      ? "ब्राउजरको मेनु खोलेर “Add to Home screen” वा “Install app” छान्नुहोस्। iPhone मा Share थिचेर “Add to Home Screen” छान्नुहोस्।"
      : "Open your browser menu and choose “Install app” or “Add to Home screen”. On iPhone, tap Share, then “Add to Home Screen”.");
  };
})();
