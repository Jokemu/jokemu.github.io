// De terugknop: een rondje van helder glas linksboven, dat blijft staan als je scrolt.
//
// Op elke pagina staat gewoon <a class="terug" href="../">← Terug</a>. Die houdt zijn plek, en dit bestand legt er de
// glazen knop overheen. Zonder dit bestand werkt de gewone knop nog steeds.

import { maakGlas } from "./glas.js?v=1";
import "./zweven.js?v=1";

const gewoon = document.querySelector("a.terug");
if (gewoon) begin();

function begin() {
  const knop = document.createElement("a");
  knop.className = "terug-glas";
  knop.href = gewoon.getAttribute("href");
  knop.setAttribute("aria-label", "Terug naar het begin");
  knop.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.8 5.2 8 12l6.8 6.8" /></svg>`;
  document.body.append(knop);
  gewoon.style.visibility = "hidden"; // houdt de ruimte vrij
  maakGlas(knop, { rand: 17, kracht: 24, waas: 0.9 });

  /** Precies waar de gewone knop staat als je helemaal boven bent. */
  function zetNeer() {
    const plek = gewoon.getBoundingClientRect();
    if (!plek.width) return;
    knop.style.left = `${Math.max(12, plek.left - 2)}px`;
    knop.style.top = `${Math.max(10, plek.top + scrollY - 4)}px`;
  }

  // ---------- Donker pijltje op licht, wit pijltje op donker ----------

  let bezig = 0;
  function kijk() {
    if (bezig) return;
    bezig = requestAnimationFrame(() => {
      bezig = 0;
      zetNeer(); // de pagina kan intussen anders ingedeeld zijn
      const r = knop.getBoundingClientRect();
      const licht = hoeLicht(r.left + r.width / 2, r.top + r.height / 2, knop);
      if (licht == null) return;
      // Een beetje traag wisselen, zodat het niet knippert op de grens
      const was = knop.classList.contains("helder-licht");
      knop.classList.toggle("helder-licht", was ? licht > 0.42 : licht > 0.56);
    });
  }

  addEventListener("scroll", kijk, { passive: true, capture: true });
  addEventListener("resize", kijk);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => setTimeout(kijk, 60));
  new ResizeObserver(kijk).observe(gewoon); // de pagina verschijnt pas na het inloggen
  new MutationObserver(kijk).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class", "hidden"] });
  setInterval(kijk, 4000); // het dorp wordt vanzelf donker
  zetNeer();
  kijk();
}

/** Van 0 (zwart) tot 1 (wit): wat ligt er onder dit punt? */
function hoeLicht(x, y, zonder) {
  const helder = (kleur) => {
    const [r, g, b, a = 1] = (kleur.match(/[\d.]+/g) || []).map(Number);
    if (r == null || b == null || a < 0.5 || !kleur.startsWith("rgb")) return null;
    return (r * 0.299 + g * 0.587 + b * 0.114) / 255;
  };
  for (const el of document.elementsFromPoint(x, y)) {
    if (el === zonder || zonder.contains(el)) continue;
    if (el instanceof HTMLCanvasElement) {
      const uit = uitDoek(el, x, y);
      if (uit != null) return uit;
      continue;
    }
    const stijl = getComputedStyle(el);
    const vlak = helder(el instanceof SVGGeometryElement ? stijl.fill : stijl.backgroundColor);
    if (stijl.backgroundImage !== "none" && vlak == null) {
      // Een verloop of plaatje: lichte letters staan op donker, en andersom
      const letters = helder(stijl.color);
      if (letters != null) return 1 - letters;
    }
    if (vlak != null) return vlak;
  }
  return null;
}

const proef = document.createElement("canvas");
proef.width = proef.height = 1;

function uitDoek(doek, x, y) {
  try {
    const r = doek.getBoundingClientRect();
    const s = doek.width / r.width;
    const c = proef.getContext("2d", { willReadFrequently: true });
    c.clearRect(0, 0, 1, 1);
    c.drawImage(doek, (x - r.left - 20) * s, (y - r.top - 20) * s, 40 * s, 40 * s, 0, 0, 1, 1);
    const [rood, groen, blauw, dekt] = c.getImageData(0, 0, 1, 1).data;
    return dekt < 128 ? null : (rood * 0.299 + groen * 0.587 + blauw * 0.114) / 255;
  } catch {
    return null;
  }
}
