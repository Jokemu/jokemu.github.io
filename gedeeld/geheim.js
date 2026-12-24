// Twee dagen per jaar is de site anders dan anders. Op alle andere dagen doet dit bestand niets.
//
// Net als thema.js wordt dit als gewoon script bovenin elke pagina geladen.
// Wat er dan gebeurt staat in de map geheim/. Wil je verrast worden: niet kijken.

(function () {
  var DAGEN = { "1-19": "jochem", "6-23": "emma" };
  var basis = document.currentScript.src.replace(/gedeeld\/geheim\.js.*$/, "");
  var begonnen = false;

  function kijk() {
    var nu = new Date();
    var wie = DAGEN[nu.getMonth() + 1 + "-" + nu.getDate()];
    if (!wie || begonnen) return;
    begonnen = true;
    import(basis + "geheim/feest.js?v=1").then(function (m) {
      m.begin({ wie: wie, jaar: nu.getFullYear(), basis: basis });
    });
  }

  kijk();
  // Stond de site al open toen het twaalf uur werd? Dan begint het vanzelf.
  var morgen = new Date();
  morgen.setHours(24, 0, 1, 0);
  if (DAGEN[morgen.getMonth() + 1 + "-" + morgen.getDate()]) setTimeout(kijk, morgen - Date.now());
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) kijk();
  });
})();
