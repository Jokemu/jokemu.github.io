// Het dorp in het klein, voor het raam op de startpagina. Zelfde dorp, zelfde weer, zelfde licht.

import { maakBeeld } from "./beeld.js?v=30";
import { bouwWereld } from "./wereld.js?v=30";
import { feestVan } from "./feestdagen.js?v=7";
import { koeiendag } from "./koeien.js?v=1";
import { haalWeer, weerZin } from "./lucht.js?v=4";

const rustig = matchMedia("(prefers-reduced-motion: reduce)");

/** Geeft { zet(naam, rijen) }: geef door wat er in een collectie zit, dan bouwt de tegel het dorp. */
export function maakDorpTegel(doek, { naamVan, weerRegel }) {
  const beeld = maakBeeld(doek, { tegel: true });
  const gegevens = {};
  let zichtbaar = true;
  let laatste = 0;
  let timer;

  // Er kunnen er meer tegelijk binnenkomen (net verborgen, nu zichtbaar): alleen de laatste telt
  new IntersectionObserver((stand) => (zichtbaar = stand.at(-1).isIntersecting)).observe(doek);
  document.fonts?.load("700 12px Overpass").then(() => beeld.vergeetVellen());

  /** "di 22 dec", of de naam van de feestdag. */
  const dag = () => {
    const nu = beeld.klok();
    return feestVan(nu) || (koeiendag(nu) && "Koeiendag") || nu.toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "short" });
  };
  const werkWeerBij = () =>
    haalWeer().then(
      (weer) => {
        beeld.weer = weer;
        weerRegel.textContent = `${dag()}, ${weerZin(weer)}`;
      },
      () => (weerRegel.textContent = dag()),
    );
  werkWeerBij();
  setInterval(werkWeerBij, 20 * 60 * 1000);

  function beeldje(t) {
    requestAnimationFrame(beeldje);
    // Rustig aan: 20 beeldjes per seconde is genoeg voor een tegel, en niks als hij uit beeld is
    if (!zichtbaar || document.hidden || !beeld.wereld || t - laatste < (rustig.matches ? 5000 : 50)) return;
    laatste = t;
    const { start, lengte } = beeld.wereld;
    // Heel langzaam heen en weer langs de kade
    // Op koeiendag blijft hij bij de koeien staan
    const koeien = koeiendag(beeld.klok());
    const zwerf = rustig.matches ? 0 : Math.sin(t / 26000) * (koeien ? 36 : Math.min(620, lengte / 4));
    beeld.camX = start + (koeien ? 0 : 60) + zwerf;
    beeld.teken(t);
  }
  requestAnimationFrame(beeldje);

  return {
    beeld,
    zet(naam, rijen) {
      gegevens[naam] = naam === "weken" ? Object.fromEntries(rijen.map((r) => [r.id, r])) : rijen;
      clearTimeout(timer);
      timer = setTimeout(() => (beeld.wereld = bouwWereld(gegevens, { nu: beeld.klok(), naamVan })), 120);
    },
  };
}
