// De spelletjes in het dorp. Dit is het scherm waar ze in draaien; elk spelletje heeft zijn eigen bestand:
//
//   tosti.js      → achter de tostikraam: haal hem er precies op tijd uit
//   kofferbak.js  → achter de 924: elke dag een nieuwe puzzel, voor allebei dezelfde
//   slagveld.js   → achter de supermarkt: de kar stapelen terwijl klanten iets willen
//
// Een spelletje krijgt een `scherm` mee en geeft terug: { teken(c, w, h, t, dt), raak(soort, x, y, e), toets(e) }.

import { klem } from "../papier.js?v=4";

const SPELLEN = {
  tosti: { titel: "Tosti om 3 uur 's nachts", laad: () => import("./tosti.js?v=4") },
  kofferbak: { titel: "Past het in de 924?", laad: () => import("./kofferbak.js?v=4") },
  slagveld: { titel: "Het slagveld", laad: () => import("./slagveld.js?v=4") },
};

export const ROND = Math.PI * 2;

/** Een vlak met een zacht schaduwtje, voor alles wat elk beeldje opnieuw getekend wordt. */
export function knip(c, kleur, pad, diep = 1, maat = 1) {
  c.save();
  if (diep) {
    c.shadowColor = "rgba(22, 18, 44, 0.42)";
    c.shadowBlur = 5 * diep * maat;
    c.shadowOffsetY = 2.4 * diep * maat;
  }
  c.fillStyle = kleur;
  c.beginPath();
  pad(c);
  c.fill();
  c.restore();
}

export function schrijf(c, woorden, x, y, { maat = 16, kleur = "#fff", dik = 700, lijn = "center", breed, letter = "Overpass" } = {}) {
  c.fillStyle = kleur;
  c.font = `${dik} ${maat}px ${letter}, "Helvetica Neue", Arial, sans-serif`;
  c.textAlign = lijn;
  c.textBaseline = "alphabetic";
  c.fillText(woorden, x, y, breed);
}

/** Tekst over meer regels, met (x, y) als midden van het blok. */
export function schrijfBlok(c, woorden, x, y, breed, opties) {
  const { maat = 16 } = opties;
  schrijf(c, "", 0, 0, opties);
  const regels = [""];
  for (const woord of woorden.split(" ")) {
    const samen = regels.at(-1) ? `${regels.at(-1)} ${woord}` : woord;
    if (regels.at(-1) && c.measureText(samen).width > breed) regels.push(woord);
    else regels[regels.length - 1] = samen;
  }
  regels.forEach((r, i) => c.fillText(r, x, y + maat * (0.36 + 1.16 * (i - (regels.length - 1) / 2))));
}

const maak = (tag, klas, tekst) => {
  const el = document.createElement(tag);
  if (klas) el.className = klas;
  if (tekst) el.textContent = tekst;
  if (tag === "button") el.type = "button";
  return el;
};

/**
 * Zet een spelletje op het scherm.
 *   scores   { jij: {...}, ander: {...}, naamAnder }  wat er al bewaard is
 *   bewaar   (gegevens) => {}  nieuwe stand van jou opslaan
 *   nu       () => Date        de klok van het dorp
 */
export async function openSpel(naam, { scores, bewaar, nu = () => new Date(), rustig = false, dicht = () => {} }) {
  const wat = SPELLEN[naam];
  const veld = maak("section", `spel spel-${naam}`);
  veld.setAttribute("aria-label", wat.titel);
  const doek = maak("canvas", "spel-doek");
  doek.tabIndex = 0;
  doek.setAttribute("role", "img");
  doek.setAttribute("aria-label", wat.titel);
  const kop = maak("header", "spel-kop");
  const weg = maak("button", "spel-weg papier");
  weg.setAttribute("aria-label", "Sluiten");
  weg.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const stand = maak("p", "spel-stand papier");
  stand.hidden = true;
  kop.append(weg, stand);
  const blad = maak("div", "spel-blad papier");
  blad.hidden = true;
  blad.setAttribute("role", "status");
  veld.append(doek, kop, blad);
  document.body.append(veld);

  let spel = null;
  let bezig = true;
  let vorige = 0;
  let speltijd = 0; // loopt niet door als het scherm uit staat of je even ergens anders zit
  let beeldje = 0;
  const maten = { w: 0, h: 0, dpr: 1 };
  const c = doek.getContext("2d");

  function meet() {
    const r = doek.getBoundingClientRect();
    Object.assign(maten, { w: r.width, h: r.height, dpr: Math.min(2.5, window.devicePixelRatio || 1) });
    doek.width = Math.round(r.width * maten.dpr);
    doek.height = Math.round(r.height * maten.dpr);
    spel?.maat?.(maten.w, maten.h, maten.dpr);
  }

  const scherm = {
    rustig,
    nu,
    scores,
    bewaar,
    maten,
    /** De teller rechtsboven. Leeg = weg. */
    stand(tekst) {
      stand.hidden = !tekst;
      if (stand.textContent !== tekst) stand.textContent = tekst;
    },
    /** Het papiertje met uitleg of uitslag. `knoppen` is een lijst [tekst, doen]. */
    blad(gegevens) {
      blad.hidden = !gegevens;
      if (!gegevens) return doek.focus({ preventScroll: true });
      const { titel, regels = [], tabel = [], knoppen = [] } = gegevens;
      const rijen = maak("dl");
      for (const [k, v] of tabel) rijen.append(maak("dt", "", k), maak("dd", "", v));
      const onder = maak("div", "spel-knoppen");
      knoppen.forEach(([tekst, doen], i) => {
        const knop = maak("button", i ? "link" : "knop", tekst);
        knop.addEventListener("click", doen);
        onder.append(knop);
      });
      blad.replaceChildren(maak("h2", "", titel), ...regels.map((r) => maak("p", "", r)), ...(tabel.length ? [rijen] : []), onder);
      blad.style.animation = "none";
      void blad.offsetWidth;
      blad.style.animation = "";
    },
    kopMidden: () => weg.offsetTop + weg.offsetHeight / 2,
    tril: (ms) => navigator.vibrate?.(ms),
    sluit,
  };

  function lus(t) {
    if (!bezig) return;
    const dt = Math.min(50, t - (vorige || t));
    vorige = t;
    if (spel && maten.w) {
      c.setTransform(maten.dpr, 0, 0, maten.dpr, 0, 0);
      spel.teken(c, maten.w, maten.h, (speltijd += dt), dt);
    }
    beeldje = requestAnimationFrame(lus);
  }

  const raak = (soort) => (e) => {
    if (soort === "neer") doek.setPointerCapture?.(e.pointerId);
    const r = doek.getBoundingClientRect();
    spel?.raak?.(soort, e.clientX - r.left, e.clientY - r.top, e);
  };
  doek.addEventListener("pointerdown", raak("neer"));
  doek.addEventListener("pointermove", raak("sleep"));
  doek.addEventListener("pointerup", raak("los"));
  doek.addEventListener("pointercancel", raak("weg"));
  const toets = (e) => {
    if (e.key === "Escape") {
      e.stopImmediatePropagation();
      return sluit();
    }
    if (e.target === doek || e.target === document.body) spel?.toets?.(e);
  };
  window.addEventListener("keydown", toets, true);
  window.addEventListener("resize", meet);
  weg.addEventListener("click", sluit);

  function sluit() {
    if (!bezig) return;
    bezig = false;
    cancelAnimationFrame(beeldje);
    spel?.stop?.();
    window.removeEventListener("keydown", toets, true);
    window.removeEventListener("resize", meet);
    veld.remove();
    dicht();
  }

  try {
    const [deel] = await Promise.all([wat.laad(), document.fonts?.load("700 20px Overpass"), document.fonts?.load("700 20px Caveat")]);
    if (!bezig) return { sluit };
    spel = deel.maakSpel(scherm);
    meet();
    beeldje = requestAnimationFrame(lus);
  } catch (fout) {
    console.warn("Spelletje laden lukte niet:", fout);
    scherm.blad({ titel: "Even niet", regels: ["Het spelletje kon niet geladen worden. Probeer het zo nog eens."], knoppen: [["Sluiten", sluit]] });
  }
  return { sluit, get spel() { return spel; } };
}

/** Van 0 naar 1 met een zachte landing. */
export const zacht = (p) => 1 - (1 - klem(p)) ** 3;
/** Van 0 naar 1 en er even overheen, alsof het neerploft. */
export const veer = (p) => (klem(p) >= 1 ? 1 : 1 + 2.4 * (klem(p) - 1) ** 3 + 1.4 * (klem(p) - 1) ** 2);
