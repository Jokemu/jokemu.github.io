// Het tafereel boven een lijstje, dat bij elk vinkje een stukje voller wordt. Wat erop staat komt uit platen.js.
//
// Bij het openen is het één plaatje. Daarna wordt op rustige momenten elk stukje op zijn eigen doek klaargelegd, zodat een
// vinkje alleen nog iets in beweging hoeft te zetten. Zo loopt het ook soepel op een oude telefoon en als je snel doorvinkt.

import { maakVel, zetVel } from "../dorp/papier.js?v=4";
import { FEL } from "./knipsels.js?v=1";
import { PLATEN, plaatVan } from "./platen.js?v=2";

const [BREED, HOOG] = [216, 146];
const [LINKS, BODEM] = [8, 141]; // waar (0, 0) van een plaat ligt
const [MAAT_B, MAAT_H] = [200, 134];
const MARGE = 9; // de rand die maakVel om een vel heen laat

const rustig = matchMedia("(prefers-reduced-motion: reduce)");
const scherp = () => Math.min(3, globalThis.devicePixelRatio || 1);
const even = (haast) => new Promise((klaar) => (!haast && globalThis.requestIdleCallback ? requestIdleCallback(klaar, { timeout: 150 }) : setTimeout(klaar)));

/** Alleen de omtrek, voor gereedschap dat nog niet op het bord hangt. */
function alsSchaduw(p, teken) {
  const { vorm, lijn } = p;
  p.vorm = (_, omtrek) => { p.c.beginPath(); omtrek(p.c); p.c.fillStyle = "#c9ae7e"; p.c.fill(); };
  p.lijn = () => {};
  teken(p);
  Object.assign(p, { vorm, lijn });
}

/** Alles wat er ooit op de plaat te zien is, van achter naar voren. Een stukje staat er van `van` tot `tot`. */
function lagenVan(plaat) {
  const altijd = (teken, tot = Infinity) => ({ van: -1, tot, teken });
  const uit = [altijd(plaat.altijd)];
  if (plaat.schaduw) for (const [wanneer, teken] of plaat.delen) if (wanneer < 9) uit.push(altijd((p) => alsSchaduw(p, teken), wanneer));
  for (const [van, teken, { tot = Infinity, hoe = plaat.hoe || "val", weg } = {}] of plaat.delen) uit.push({ van, tot, teken, hoe, weg });
  if (plaat.voor) uit.push(altijd(plaat.voor));
  if (plaat.toe) uit.push({ van: plaat.toe[0], tot: Infinity, teken: plaat.toe[1], hoe: plaat.hoe || "val" });
  return uit;
}
const staatEr = (laag, aantal) => laag.van < aantal && laag.tot >= aantal;

/** Tekent op een doek dat niet groter is dan nodig, en zet dat op de goede plek in het vak. */
function maakDoek(teken, res) {
  const vel = maakVel(MAAT_B, MAAT_H, teken, { onder: 5, res, korrel: 0.8 });
  const { width: b, height: h } = vel.basis;
  const punten = new Uint32Array(vel.basis.getContext("2d").getImageData(0, 0, b, h).data.buffer);
  let [x1, y1, x2, y2] = [b, h, -1, -1];
  for (let y = 0; y < h; y++) {
    const rij = y * b;
    let x = 0;
    while (x < b && !punten[rij + x]) x++;
    if (x === b) continue;
    if (y1 === h) y1 = y;
    y2 = y;
    if (x < x1) x1 = x;
    x = b - 1;
    while (x > x2 && !punten[rij + x]) x--;
    if (x > x2) x2 = x;
  }
  const doek = document.createElement("canvas");
  if (x2 >= 0) {
    [doek.width, doek.height] = [x2 - x1 + 1, y2 - y1 + 1];
    doek.getContext("2d").drawImage(vel.basis, -x1, -y1);
    const plek = (px, van, maat) => `${((van + px / res) / maat) * 100}%`;
    Object.assign(doek.style, { left: plek(x1, LINKS - MARGE, BREED), top: plek(y1, BODEM - MAAT_H - MARGE, HOOG), width: plek(doek.width, 0, BREED), height: plek(doek.height, 0, HOOG) });
  }
  vel.basis.width = vel.sneeuw.width = 0; // het geheugen meteen teruggeven
  return doek;
}

// ---------------------------------------------------------------------------
// Bewegingen. `h` is hoe hoog het tafereel op het scherm is.
// ---------------------------------------------------------------------------

const BEWEGING = {
  val: (h) => [[
    { opacity: 0, transform: `translateY(${-0.46 * h}px)`, easing: "cubic-bezier(0.5, 0, 0.8, 0.7)" },
    { opacity: 1, offset: 0.2 },
    { transform: "translateY(0) scale(1.04, 0.94)", offset: 0.58, easing: "ease-out" },
    { transform: `translateY(${-0.035 * h}px) scale(0.985, 1.025)`, offset: 0.76, easing: "ease-in" },
    { transform: "none" },
  ], 640],
  groei: () => [[
    { opacity: 0, transform: "scale(0.6, 0.08)", easing: "ease-out" },
    { opacity: 1, offset: 0.2 },
    { transform: "scale(1.05, 1.09)", offset: 0.6, easing: "ease-in-out" },
    { transform: "scale(0.985, 0.97)", offset: 0.8, easing: "ease-in-out" },
    { transform: "none" },
  ], 700],
  aan: () => [[{ opacity: 0, filter: "brightness(1)" }, { opacity: 1, filter: "brightness(1.9)", offset: 0.35 }, { opacity: 0.55, filter: "brightness(1)", offset: 0.5 }, { opacity: 1, filter: "brightness(1.5)", offset: 0.65 }, { opacity: 1, filter: "brightness(1)" }], 700],
  stempel: () => [[{ opacity: 0, transform: "scale(1.7)", easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" }, { opacity: 1, transform: "scale(0.94)", offset: 0.6 }, { transform: "none" }], 380],
  // Een laag verf die er van achter naar voren op komt
  verf: () => [[{ clipPath: "inset(-10% 100% -10% -2%)" }, { clipPath: "inset(-10% -2% -10% -2%)" }], 1100],
  // Een deuk eruit: twee tikken met de hamer
  klop: () => [[{ transform: "scale(1, 0.94)" }, { transform: "scale(1.01, 1.03)", offset: 0.2 }, { transform: "scale(1, 0.97)", offset: 0.42 }, { transform: "scale(1.005, 1.035)", offset: 0.62 }, { transform: "none" }], 560],
  vlieg: (h) => [[{ opacity: 1, transform: "none", easing: "ease-in" }, { opacity: 1, transform: `translate(${0.16 * h}px, ${-0.18 * h}px) rotate(-8deg)`, offset: 0.35 }, { opacity: 0, transform: `translate(${0.75 * h}px, ${-0.8 * h}px) rotate(-16deg)` }], 950],
  weg: () => [[{ opacity: 1 }, { opacity: 0 }], 200],
  hup: (h) => [[{ transform: "none", easing: "ease-out" }, { transform: `translateY(${-0.06 * h}px) scale(0.985, 1.03)`, offset: 0.4, easing: "ease-in" }, { transform: "scale(1.02, 0.97)", offset: 0.75 }, { transform: "none" }], 380],
  // Het hele tafereel. Met `translate` en `scale`, want `transform` is al van de plek op de tegel
  feest: (h) => [[{ translate: "0 0", scale: "1 1", easing: "ease-out" }, { translate: `0 ${-0.09 * h}px`, scale: "0.98 1.04", offset: 0.3, easing: "ease-in" }, { translate: "0 0", scale: "1.03 0.96", offset: 0.6 }, { translate: `0 ${-0.02 * h}px`, scale: "0.995 1.01", offset: 0.8 }, { translate: "0 0", scale: "1 1" }], 620],
  flits: () => [[{ filter: "brightness(1)" }, { filter: "brightness(1.6)", offset: 0.35 }, { filter: "brightness(1)" }], 420],
};
const TUSSEN = 110; // tussen twee stukjes die tegelijk komen

/** Een handje snippers in de lucht, als alles af is. */
function snippers(vak, h) {
  for (let i = 0; i < 18; i++) {
    const s = document.createElement("i");
    const [kant, ver] = [i % 2 ? 1 : -1, 0.12 + Math.random() * 0.5];
    Object.assign(s.style, { left: `${50 + kant * 6}%`, background: FEL[i % FEL.length], width: `${5 + (i % 3) * 2}px`, height: `${4 + (i % 4)}px` });
    vak.append(s);
    const draai = (Math.random() - 0.5) * 900;
    s.animate([
      { opacity: 1, transform: "none", easing: "cubic-bezier(0.1, 0.7, 0.4, 1)" },
      { opacity: 1, transform: `translate(${kant * ver * h}px, ${-(0.35 + Math.random() * 0.4) * h}px) rotate(${draai * 0.5}deg)`, offset: 0.35, easing: "cubic-bezier(0.4, 0, 0.8, 0.8)" },
      { opacity: 1, offset: 0.8 },
      { opacity: 0, transform: `translate(${kant * ver * 1.35 * h}px, ${0.35 * h}px) rotate(${draai}deg)` },
    ], { duration: 1300 + Math.random() * 600, fill: "both" }).finished.catch(() => {}).then(() => s.remove());
  }
}

/**
 * Het tafereel, in een vak van 216 bij 146. `breed` is hoe breed het op het scherm staat. Op het vak zitten:
 *   zet(aantal)    → zoveel stukjes laten zien, met een beweging voor wat erbij komt of weggaat
 *   hup()          → het laatste stukje een sprongetje laten maken, voor een vinkje waar geen nieuw stukje bij hoort
 *   klaarleggen()  → alvast alle stukjes los tekenen, zodat het volgende vinkje meteen beweegt
 */
export function tafereel(soort, aantal, breed = BREED) {
  const plaat = PLATEN[plaatVan(soort)];
  const res = (breed / BREED) * scherp();
  const lagen = lagenVan(plaat);
  const vak = document.createElement("div");
  vak.className = "tafereel";
  vak.setAttribute("aria-hidden", "true");
  vak.append(maakDoek((p) => { for (const l of lagen) if (staatEr(l, aantal)) l.teken(p); }, res));

  const hoog = () => vak.offsetHeight || breed * (HOOG / BREED);
  let [leggen, haast, wens, bezig] = [null, false, aantal, false];

  const speel = (ding, hoe, wacht = 0) => {
    if (rustig.matches) return null;
    const [stappen, duur] = BEWEGING[hoe](hoog());
    return ding.animate(stappen, { duration: duur, delay: wacht, fill: hoe === "weg" || hoe === "vlieg" ? "both" : "backwards" });
  };
  vak.klaarleggen = () => (leggen ??= (async () => {
    for (const l of lagen) { await even(haast); l.doek = maakDoek(l.teken, res); l.doek.hidden = !staatEr(l, aantal); }
    vak.replaceChildren(...lagen.map((l) => l.doek));
  })());

  function werkBij() {
    const was = aantal;
    aantal = wens;
    if (was === aantal) return;
    const komt = lagen.filter((l) => staatEr(l, aantal) && !staatEr(l, was)).sort((a, b) => a.van - b.van);
    const gaat = lagen.filter((l) => !staatEr(l, aantal) && staatEr(l, was));
    const verder = aantal > was;
    let tot = 0;
    komt.forEach((l, i) => {
      l.spel?.cancel();
      l.doek.hidden = false;
      l.spel = l.hoe && speel(l.doek, verder ? l.hoe : "hup", i * TUSSEN);
      if (l.spel) tot = Math.max(tot, i * TUSSEN + BEWEGING[l.hoe](1)[1]);
    });
    for (const l of gaat) {
      l.spel?.cancel();
      // Wat vervangen wordt blijft liggen tot het nieuwe erop zit. Wat je weer uitvinkt vervaagt.
      const spel = l.weg || !verder ? speel(l.doek, l.weg && verder ? l.weg : "weg") : null;
      l.spel = spel;
      const klaar = () => { if (!staatEr(l, aantal)) l.doek.hidden = true; if (l.spel === spel) spel?.cancel(); };
      if (spel) spel.onfinish = klaar; else if (rustig.matches) klaar(); else setTimeout(klaar, tot);
    }
    if (verder && aantal === 10 && !rustig.matches) setTimeout(() => { if (aantal === 10 && vak.isConnected) { speel(vak, "feest"); snippers(vak, hoog()); } }, tot - 60);
  }

  vak.zet = async (n) => {
    wens = n;
    if (bezig) return;
    bezig = haast = true;
    await vak.klaarleggen();
    bezig = false;
    werkBij();
  };
  vak.hup = async () => {
    haast = true;
    await vak.klaarleggen();
    const laatste = Math.max(...lagen.filter((l) => staatEr(l, aantal)).map((l) => l.van));
    for (const l of lagen) if (l.hoe && l.van === laatste && !(l.spel?.playState === "running")) l.spel = speel(l.doek, l.hoe === "aan" ? "flits" : "hup");
  };
  return vak;
}
