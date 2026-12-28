// Het loket van dichtbij: de dame achter de balie, en de kast met alles wat er ooit gevonden is.
// Wordt pas geladen als je naar het loket gaat.
//
//   openLoket({ vondsten, lukt, naamVan, nieuw, rustig, dicht, zoek })
//     vondsten  { "2026-12-27": { door, op, waar } }
//     nieuw     de week van wat je net inleverde: dat valt op de plank
//     lukt      false als de database niet meedoet

import { DINGEN, kwijtIn, middenin, nummerVan, weekSleutel } from "./verloren.js?v=4";
import { baliedame, ogen } from "./loketgebouw.js?v=2";
import { klem, maakVel, zetVel } from "./papier.js?v=3";
import { plaatje } from "../gedeeld/gevonden.js?v=4";

const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.filter((i) => i != null && i !== false && i !== ""));
  return e;
};
const dagTekst = (ms) => new Date(ms).toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" });

const BEL = [
  "Ja. Ik zit hier.",
  "Die bel is voor klanten.",
  "Ik hoorde u de eerste keer ook.",
  "Eerst een nummertje trekken. De nummertjes zijn op.",
  "Nog één keer en hij gaat op de plank.",
  "Pauze.",
  "Wie heeft u eigenlijk verteld dat dat ding het doet?",
  "Hij staat nu ook in het systeem. Als bel, los, geen eigenaar.",
  "Goed. U wint.",
];

let blad = null;
let opties = null;
let terugNaar = null;
let beeldje = 0;

export function sluitLoket() {
  if (!blad) return;
  const weg = blad;
  blad = null;
  cancelAnimationFrame(beeldje);
  weg.classList.add("weg");
  setTimeout(() => weg.remove(), opties.rustig ? 0 : 240);
  terugNaar?.focus?.({ preventScroll: true });
  opties.dicht?.();
}
export const loketOpen = () => Boolean(blad);

/** Wat ze te vertellen heeft als je binnenkomt. */
function begroeting({ vondsten, nieuw, naamVan }, week) {
  const kwijt = kwijtIn(week);
  if (nieuw) return `${kwijt.ding.naam}. ${kwijt.ding.zegt} Goed, dat gaat op de plank. Met uw naam erbij.`;
  if (!kwijt) return "Er is niks kwijt. Kom zondag maar terug.";
  const v = vondsten[week];
  if (v) return `Deze week is al opgelost. ${naamVan(v.door)} kwam met ${middenin(kwijt.ding.naam)} aanzetten. Zondag raakt er vast weer iets kwijt.`;
  return `Er is ${middenin(kwijt.ding.naam)} kwijt. Ja, dat kan. Naar het schijnt ligt het ${kwijt.plek.hint}. Meer zeg ik niet.`;
}

export function openLoket(nieuw) {
  opties = nieuw;
  terugNaar = document.activeElement;
  blad?.remove();
  const { vondsten, naamVan, rustig } = opties;
  const week = weekSleutel();

  blad = el("section", "loket");
  blad.setAttribute("role", "dialog");
  blad.setAttribute("aria-modal", "true");
  blad.setAttribute("aria-label", "Gevonden voorwerpen");
  blad.tabIndex = -1;

  // ---------- De balie ----------
  const doek = el("canvas", "balie-doek");
  doek.setAttribute("aria-hidden", "true");
  const praat = el("p", "praat", begroeting(opties, week));
  praat.setAttribute("aria-live", "polite");
  const bel = el("button", "bel");
  bel.type = "button";
  bel.setAttribute("aria-label", "Bel op de balie");
  let keer = 0;
  bel.addEventListener("click", () => {
    bel.parentNode.style.minHeight = `${bel.parentNode.offsetHeight}px`; // de balie blijft staan
    praat.textContent = BEL[Math.min(keer++, BEL.length - 1)];
    boosTot = performance.now() + 1600;
    navigator.vibrate?.(12);
    if (!rustig) bel.animate([{ transform: "rotate(0)" }, { transform: "rotate(-9deg)" }, { transform: "rotate(8deg)" }, { transform: "rotate(0)" }], { duration: 260 });
  });
  const dichtKnop = el("button", "loket-dicht");
  dichtKnop.type = "button";
  dichtKnop.setAttribute("aria-label", "Weg bij het loket");
  dichtKnop.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  dichtKnop.addEventListener("click", sluitLoket);

  // ---------- De kast ----------
  const gevonden = Object.keys(vondsten).filter((w) => nummerVan(w) >= 0).sort().reverse();
  const vakken = gevonden.map((w) => {
    const { ding } = kwijtIn(w);
    const v = vondsten[w];
    const vak = el("li", w === opties.nieuw ? "vak nieuw" : "vak",
      el("div", "vak-ruimte", plaatje(ding, Math.min(2.7, 104 / ding.hoog, 122 / ding.breed))),
      el("div", "label", el("b", "", ding.naam), el("span", "", `${naamVan(v.door)}, ${dagTekst(v.op)}`), v.waar && el("em", "", `Lag ${v.waar}`)));
    return vak;
  });
  if (kwijtIn(week) && !vondsten[week]) vakken.unshift(el("li", "vak vermist", el("div", "vak-ruimte", el("span", "stof")), el("div", "label", el("b", "", "Nog zoek"), el("span", "", "Deze plek is gereserveerd."))));
  // Een kast met maar één ding erin ziet er zielig uit, dus de rest van de planken staat er alvast
  while (vakken.length < 6 || vakken.length % (innerWidth < 700 ? 2 : 4)) {
    const leeg = el("li", "vak leeg", el("div", "vak-ruimte"));
    leeg.setAttribute("aria-hidden", "true");
    vakken.push(leeg);
  }
  const voorbij = Math.max(0, nummerVan(week)) - gevonden.filter((w) => w !== week).length;
  const soorten = new Set(gevonden.map((w) => kwijtIn(w).ding)).size;
  const stand = [
    gevonden.length ? `${soorten} van de ${DINGEN.length} ${soorten === 1 ? "is" : "zijn"} terecht.` : "De planken zijn nog leeg.",
    voorbij > 0 ? (voorbij === 1 ? "Eén ding is nooit gevonden." : `${voorbij} dingen zijn nooit gevonden.`) : "",
  ].filter(Boolean).join(" ");

  blad.append(
    el("div", "loket-in",
      el("header", "balie", doek, praat, bel),
      el("div", "kast", el("div", "kast-kop", el("h2", "", "Gevonden voorwerpen"), el("p", "", stand)),
        el("ul", "planken", ...vakken),
        opties.lukt === false && el("p", "loket-let-op", "Het loket kan nog niet bij de database, dus dit staat alleen op dit apparaat. Plak de regels uit firestore.rules opnieuw in Firebase."),
        el("p", "kast-voet", "Elke zondag raakt er iets anders kwijt. Wie het vindt, krijgt zijn naam op het kaartje."))),
    dichtKnop,
  );
  document.body.append(blad);
  blad.focus({ preventScroll: true });
  tekenBalie(doek, bel, rustig);
}

// ---------------------------------------------------------------------------
// De dame achter de balie
// ---------------------------------------------------------------------------

let boosTot = 0;

function tekenBalie(doek, bel, rustig) {
  const c = doek.getContext("2d");
  const HOOG = 40; // eenheden van de balie tot boven haar knot
  let vel = null;
  let maat = 1;
  let dpr = 1;
  let [B, H, x, y] = [0, 0, 0, 0];

  const bereken = () => {
    B = doek.clientWidth;
    H = doek.clientHeight;
    dpr = Math.min(3, devicePixelRatio || 1);
    doek.width = B * dpr;
    doek.height = H * dpr;
    y = H - 34;
    maat = klem((y - 14) / HOOG, 2.4, 5);
    x = klem(B * 0.24, 17 * maat, 190);
    vel = maakVel(60, HOOG, (p) => baliedame(p, 30, 0), { onder: 2, res: maat * dpr });
    bel.style.left = `${Math.min(B - 74, x + 21 * maat)}px`;
    bel.style.top = `${y - 34}px`;
  };
  bereken();
  const kijker = new ResizeObserver(() => blad && bereken());
  kijker.observe(doek);

  const teken = (t) => {
    if (!blad?.contains(doek)) return kijker.disconnect();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, B, H);
    c.save();
    c.translate(x - 30 * maat, y);
    c.scale(maat, maat);
    zetVel(c, vel, vel.basis, 0, 0);
    const boos = t < boosTot;
    // Haar ogen dwalen af naar de bel, zodra je daar te lang bij in de buurt bent
    ogen(c, 30, 0, { kijk: rustig ? 0 : boos ? 1 : Math.round(Math.sin(t / 2700) * 1.3), dicht: !rustig && !boos && t % 4700 < 130, boos: boos ? 1 : 0 });
    c.restore();
    if (!rustig || boos) beeldje = requestAnimationFrame(teken);
    else setTimeout(() => (beeldje = requestAnimationFrame(teken)), 200);
  };
  beeldje = requestAnimationFrame(teken);
}
