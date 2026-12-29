// De plattegrond: alles wat er in het dorp staat, met een plaatje, zodat je er meteen heen kunt. Het dorp wordt steeds
// langer, dus lopen alleen is niet genoeg.

import { huis, huisHoogte, huisVoor } from "./gebouwen.js?v=10";
import { NAMEN } from "./zwerfkatten.js?v=3";
import { kattenkop } from "./katten.js?v=2";
import { maakVel } from "./papier.js?v=4";
import { PLEKGEBOUWEN } from "./reserve.js?v=14";
import { popOpMaat, tekenPop } from "./sneeuwpop.js?v=3";

const ZOEKEN_VANAF = 24; // bij minder dingen heb je geen zoekveld nodig
const DOEN = /^(hok|super|tosti|krantenlezer|tegelhuis|loket|notenbank|zwengelwerk|garage|auto|telescoop)$/;
const VERDER = /^(huis-bakker|kerk|visser|sneeuwpop|molen-1|kat-.*|ballon-.*)$/;
const KLEIN = [84, 72]; // van een plaatje op het scherm
const RUIM = [122, 100]; // op het bouwterrein, daar wil je zien wat het wordt
const WIJD = [250, 100]; // hetzelfde, voor wat breed is

const el = (tag, klas, ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud);
  return e;
};

/** Hoe iets getekend wordt: { breed, hoog, teken }. Bij een plan zonder datum is dat wat het gaat worden. */
function tekeningVan(item, wordt = false) {
  if (item.soort === "kat") return { breed: 40, hoog: 34, teken: (p) => { p.c.translate(20, -16); kattenkop(p, p.c, item.wie === "bles"); } };
  if (item.pop) return { breed: 40, hoog: 54, teken: (p) => { p.c.translate(20, 0); tekenPop(p.c, popOpMaat(item.pop, 46)); } };
  if (wordt && item.info.gebouw === "huis") { const stijl = huisVoor(`plek-${item.info.plek}`); return { breed: stijl.breed, hoog: huisHoogte(stijl), teken: (p) => huis(p, stijl) }; }
  const gebouw = wordt && PLEKGEBOUWEN[item.info.gebouw];
  if (gebouw) return { breed: gebouw.breed, hoog: gebouw.hoog, teken: (p) => { gebouw.teken(p, item.info.naam); gebouw.schets?.(p); } };
  return item.teken ? item : null;
}

// Tekenen kost tijd, dus alleen wat in beeld komt, en wat al getekend is blijft bewaard
const bewaard = new Map();
const rij = [];
let bezig = false;
function volgende() {
  const doek = rij.shift();
  if (!doek) return void (bezig = false);
  if (doek.isConnected) doek.teken();
  setTimeout(volgende);
}
const kijker = new IntersectionObserver((vakken) => {
  for (const { target, isIntersecting } of vakken) if (isIntersecting) { kijker.unobserve(target); rij.push(target); }
  if (!bezig && rij.length) { bezig = true; setTimeout(volgende); }
}, { rootMargin: "200px" });

function plaatje(item, wordt, tekening, [BREED, HOOG]) {
  const doek = el("canvas");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  [doek.width, doek.height] = [BREED * dpr, HOOG * dpr];
  if (!tekening) return doek;
  const { breed, hoog, teken } = tekening;
  const sleutel = `${wordt ? `wordt-${item.info.gebouw}-${item.info.plek}` : item.vel || item.id}|${breed}x${hoog}|${BREED}`;
  doek.teken = () => {
    const maat = Math.min((BREED - 4) / breed, (HOOG - 4) / hoog, 1.9) * dpr;
    if (!bewaard.has(sleutel)) bewaard.set(sleutel, maakVel(breed, hoog, teken, { onder: 3, res: maat }).basis);
    const vel = bewaard.get(sleutel);
    // maakVel laat 9 rand om het vel heen
    doek.getContext("2d").drawImage(vel, doek.width / 2 - (breed / 2 + 9) * maat, doek.height - (hoog + 9) * maat);
  };
  kijker.observe(doek);
  return doek;
}

/** Eén ding om op te tikken. */
function tegel({ item, naam, wordt = false, hier = false, ruim = false }, naar) {
  const tekening = tekeningVan(item, wordt);
  const wijd = ruim && tekening?.breed > 200;
  const knop = el("button", hier ? "hier" : wijd ? "wijd" : "", plaatje(item, wordt, tekening, wijd ? WIJD : ruim ? RUIM : KLEIN), el("span", "", naam));
  knop.type = "button";
  if (hier) knop.append(el("small", "", "Je bent hier"));
  knop.dataset.naam = naam.toLowerCase();
  knop.addEventListener("click", () => naar(item.id));
  return knop;
}

/** De plannen op het bouwterrein, met wat ze gaan worden. Met `ruim` zijn de plaatjes groter. */
export const terreinTegels = (plannen, naar, ruim = false) => plannen.map((item) => tegel({ item, naam: item.info.naam, wordt: true, ruim }, naar));

/** Zet alles in `vak`, in groepen. `camX` is waar je nu staat. */
export function vulPlattegrond(vak, { items, camX, naar }) {
  const midden = (i) => i.x + i.breed / 2;
  const opRij = items.filter((i) => i.info && !i.info.knop).sort((a, b) => a.x - b.x);
  const komt = opRij.filter((i) => i.id.startsWith("bouw"));
  const geweest = opRij.filter((i) => i.id.startsWith("plek-")).sort((a, b) => b.sinds - a.sinds);
  const jaren = Map.groupBy ? Map.groupBy(geweest, (i) => new Date(i.sinds).getFullYear()) : geweest.reduce((m, i) => { const j = new Date(i.sinds).getFullYear(); return m.set(j, [...(m.get(j) || []), i]); }, new Map());
  const naamVan = (i) => (i.soort === "kat" ? NAMEN[i.wie] : i.info.terrein ? `Bouwterrein (${i.info.terrein.length})` : i.info.naam || i.info.titel);
  const groepen = [
    ["Hier valt iets te doen", opRij.filter((i) => DOEN.test(i.id))],
    ["Hier komt nog", komt],
    ...[...jaren].map(([jaar, lijst]) => [`Geweest in ${jaar}`, lijst]),
    ["Verder in het dorp", opRij.filter((i) => VERDER.test(i.id))],
  ].filter(([, lijst]) => lijst.length);

  const alles = groepen.flatMap(([, lijst]) => lijst).filter((i) => i.laag !== "lucht" && i.laag !== "midden" && i.soort !== "kat");
  const hier = alles.reduce((best, i) => (!best || Math.abs(midden(i) - camX) < Math.abs(midden(best) - camX) ? i : best), null);
  const secties = groepen.map(([kop, lijst]) => el("section", "", el("h3", "", kop), el("div", "plattegrond-raster", ...lijst.map((item) => tegel({ item, naam: naamVan(item), hier: item === hier }, naar)))));

  // Zoeken vindt ook de plannen die samen op het bouwterrein staan
  const los = items.find((i) => i.info?.terrein)?.info.terrein || [];
  const opTerrein = el("section", "", el("h3", "", "Op het bouwterrein"), el("div", "plattegrond-raster", ...terreinTegels(los, naar)));
  opTerrein.hidden = true;
  const niks = el("p", "leeg", "Niks gevonden met die naam.");
  niks.hidden = true;
  const zoek = Object.assign(el("input", "plattegrond-zoek"), { type: "search", placeholder: "Zoek in het dorp", autocomplete: "off", enterKeyHint: "search" });
  zoek.setAttribute("aria-label", "Zoek in het dorp");
  zoek.addEventListener("input", () => {
    const woord = zoek.value.trim().toLowerCase();
    let raak = 0;
    for (const sectie of [...secties, opTerrein]) {
      let n = 0;
      for (const knop of sectie.querySelectorAll("button")) { knop.hidden = Boolean(woord) && !knop.dataset.naam.includes(woord); if (!knop.hidden) n++; }
      sectie.hidden = !n || (sectie === opTerrein && !woord);
      if (!sectie.hidden) raak += n;
    }
    niks.hidden = raak > 0;
  });
  const aantal = alles.length + los.length;
  vak.replaceChildren(...(aantal >= ZOEKEN_VANAF ? [zoek] : []), ...secties, opTerrein, niks);
}
