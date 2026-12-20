// Licht of donker, voor elke pagina.
// Standaard volgt de site je telefoon of computer. Op de startpagina kun je zelf
// "Licht" of "Donker" kiezen; die keuze geldt dan voor alle pagina's.
//
// Dit bestand wordt als gewoon script (geen module) bovenin elke pagina geladen,
// zodat de juiste kleuren er meteen staan en er niets wit opflitst.

(function () {
  var KEUZE = "safespace-thema"; // "licht", "donker" of leeg (= automatisch)
  var donkerSysteem = window.matchMedia("(prefers-color-scheme: dark)");

  function leesKeuze() {
    try {
      return localStorage.getItem(KEUZE) || "auto";
    } catch (e) {
      return "auto";
    }
  }

  function pasToe() {
    var keuze = leesKeuze();
    var root = document.documentElement;
    if (keuze === "licht") root.setAttribute("data-theme", "light");
    else if (keuze === "donker") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");

    // De kleur van de balk bovenin je telefoon meenemen
    var donker = keuze === "donker" || (keuze === "auto" && donkerSysteem.matches);
    var metas = document.querySelectorAll('meta[name="theme-color"][data-licht]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].setAttribute(
        "content",
        metas[i].getAttribute(donker ? "data-donker" : "data-licht"),
      );
    }
  }

  function kies(keuze) {
    try {
      if (keuze === "auto") localStorage.removeItem(KEUZE);
      else localStorage.setItem(KEUZE, keuze);
    } catch (e) {}
    pasToe();
  }

  pasToe();
  document.addEventListener("DOMContentLoaded", pasToe);
  donkerSysteem.addEventListener("change", pasToe);
  // Gekozen in een ander tabblad? Dan hier ook meteen omzetten.
  window.addEventListener("storage", function (e) {
    if (e.key === KEUZE) pasToe();
  });

  window.safespaceThema = { kies: kies, keuze: leesKeuze };
})();
