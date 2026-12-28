// Een zwengelkastje: een as met houten schijven, en papieren figuren die daarop meebewegen. Alleen het rekenwerk;
// teken.js zet het op het scherm. Maten in echte millimeters, x = 0 is het midden, y = 0 de vloer van het toneel.
//
// Een kastje ziet er zo uit:
//   { naam, doek: "wei", rand: "gras", delen: [{ figuur: "kip", beweger: "stok", plek: 2, nokken: [[…72 getallen]] }, …] }
//
// Bewegers. Elke stok kan alleen omhoog duwen, net als in het echt:
//   stok     figuur op en neer (1 schijf)
//   twee     op en neer, en schuin als de ene stok hoger staat dan de andere (2 schijven, op `plek` en die ernaast)
//   spijker  draait om een spijker, de stok duwt ernaast (1 schijf)
//   wip      een hefboom: gaat de stok omlaag, dan gaat het figuur omhoog (1 schijf)
//   draai    draait rond mee met de as, met `arm` als hij een rondje vliegt (geen schijf)
//   vast     staat stil

import { KLEMHOEK, PUNTEN, SLAG, baan, druk, hoogte, mod } from "./nok.js?v=1";

export const PLEKKEN = [-76, -38, 0, 38, 76];
export const TUSSEN = 38;
export const TONEEL = { breed: 210, hoog: 122 };
export const AS = 62; // zo ver zit de as onder de vloer
export const BAK = 114; // hoogte van de bak met de schijven
const ARM = 20; // de stok duwt zo ver naast de spijker
const RAD = Math.PI / 180;

export const BEWEGERS = {
  stok: { naam: "Stok", kort: "op en neer", nokken: 1 },
  twee: { naam: "Twee stokken", kort: "op, neer en schuin", nokken: 2 },
  spijker: { naam: "Spijker", kort: "kantelt om een punt", nokken: 1 },
  wip: { naam: "Wip", kort: "stok omlaag, figuur omhoog", nokken: 1 },
  draai: { naam: "Draaistok", kort: "draait rond", nokken: 0 },
  vast: { naam: "Vast", kort: "staat stil", nokken: 0 },
};

/** Alle schijven van een kastje op een rij: waar ze op de as zitten en bij welk deel ze horen. */
export const nokkenVan = (kast) =>
  kast.delen.flatMap((deel, d) => (deel.nokken || []).map((nok, n) => ({ nok, deel, d, n, plek: deel.plek + n, vast: Boolean(deel.vast) })));

/**
 * Een kastje dat van buiten komt (de database, een ander apparaat) eerst nakijken. Wat niet klopt gaat eruit, zodat het
 * tekenen er nooit op stukloopt. Een figuur dat deze versie nog niet kent mag blijven, dat tekent als een vraagteken.
 */
export function heel(kast) {
  if (!kast || !Array.isArray(kast.delen)) return null;
  const getal = (x, van, tot, anders) => (Number.isFinite(x) ? Math.min(tot, Math.max(van, x)) : anders);
  const delen = kast.delen.filter((d) => {
    const soort = BEWEGERS[d?.beweger];
    if (!soort || typeof d.figuur !== "string" || !Number.isInteger(d.plek) || d.plek < 0 || d.plek > (d.beweger === "twee" ? 3 : 4)) return false;
    const nokken = d.nokken || [];
    return nokken.length === soort.nokken && nokken.every((n) => Array.isArray(n) && n.length === PUNTEN && n.every(Number.isFinite));
  }).slice(0, 14).map((d) => ({ ...d, hoog: getal(d.hoog, -60, 110, 0), dx: getal(d.dx, -180, 180, 0), groot: getal(d.groot, 0.4, 2, 1), ...(d.arm != null && { arm: getal(d.arm, 0, 90, 0) }) }));
  return { ...kast, naam: String(kast.naam ?? "").slice(0, 40), delen };
}

/** Welke plekken op de as zijn bezet? */
export const bezet = (kast) => new Set(kast.delen.flatMap((d) => (d.beweger === "vast" ? [] : d.beweger === "twee" ? [d.plek, d.plek + 1] : [d.plek])));

/**
 * Waar een figuur staat: { x, y, hoek, sx, diep }. `h` is de hoogte van zijn stok(ken), `f` de stand van de as.
 * `sx` is hoe breed je hem ziet als hij draait (negatief is de achterkant), `diep` is of hij voor (1) of achter (-1) langs gaat.
 */
export function houding(deel, h, f) {
  const x = (PLEKKEN[deel.plek] ?? 0) + (deel.dx || 0);
  const y = -(deel.hoog || 0);
  const kant = deel.kant || 1;
  if (deel.beweger === "stok") return { x, y: y - h[0], hoek: 0, sx: 1, diep: 0 };
  if (deel.beweger === "twee") return { x: x + TUSSEN / 2, y: y - (h[0] + h[1]) / 2, hoek: Math.atan2(h[0] - h[1], TUSSEN) / RAD, sx: 1, diep: 0 };
  if (deel.beweger === "spijker") return { x: x - kant * ARM, y, hoek: -kant * (Math.atan2(h[0] - 10, ARM) / RAD) + (deel.rust || 0), sx: 1, diep: 0 };
  if (deel.beweger === "wip") return { x: x + kant * TUSSEN, y: y - (SLAG - h[0]), hoek: 0, sx: 1, diep: 0 };
  if (deel.beweger === "draai") {
    const a = (f * (deel.keer || 1) + (deel.begin || 0)) * RAD;
    return { x: x + (deel.arm || 0) * Math.sin(a), y, hoek: 0, sx: Math.cos(a), diep: deel.arm ? Math.cos(a) : 0 };
  }
  return { x, y, hoek: deel.rust || 0, sx: 1, diep: 0 };
}

// ---------------------------------------------------------------------------
// Draaien
// ---------------------------------------------------------------------------

const ZWAAR = 3600; // vallen, in mm per seconde per seconde. Iets rustiger dan echt, anders zie je het niet

/** Zet een kastje klaar om te draaien. `f` is de stand van de as, `w` de snelheid in graden per seconde. */
export function maakLoop(kast, f = 0) {
  const loop = { kast, f, w: 0, klem: null, ploffen: [], ronden: 0 };
  vernieuw(loop);
  for (const s of loop.stokken) s.h = hoogte(s.baan, f);
  return loop;
}
/** Opnieuw uitrekenen nadat er gevijld is. */
export function vernieuw(loop, alleen = null) {
  const oud = loop.stokken || [];
  loop.stokken = nokkenVan(loop.kast).map((n, i) => {
    if (alleen != null && i !== alleen && oud[i]) return Object.assign(oud[i], n);
    return { h: 0, v: 0, los: false, ...oud[i], ...n, baan: baan(n.nok) };
  });
}
export const stokkenVan = (loop, d) => loop.stokken.filter((s) => s.d === d).map((s) => s.h);

/** Hoe zwaar de zwengel nu draait: positief als er figuren omhoog moeten. */
export const last = (loop) => loop.stokken.reduce((som, s) => som + (s.los ? 0 : (hoogte(s.baan, loop.f + 1) - hoogte(s.baan, loop.f - 1)) / 2), 0);

/** Draai de as zoveel graden, in stapjes. Stopt als er iets klemt. Geeft terug hoeveel het gelukt is. */
export function draai(loop, graden, dt) {
  const kant = Math.sign(graden);
  const stappen = Math.max(1, Math.ceil(Math.abs(graden) / 1.5));
  const [stap, tijd] = [graden / stappen, dt / stappen];
  let gelukt = 0;
  loop.klem = null;
  for (let i = 0; i < stappen; i++) {
    if (kant) {
      const vol = loop.stokken.findIndex((s) => s.h - hoogte(s.baan, loop.f) < 1.5 && druk(s.baan, Math.round(loop.f + kant)) * kant > KLEMHOEK);
      if (vol >= 0) { loop.klem = vol; loop.w = 0; }
      else { loop.f += stap; gelukt += stap; }
    }
    for (const s of loop.stokken) val(loop, s, tijd);
  }
  loop.ronden = Math.floor(loop.f / 360);
  return gelukt;
}
function val(loop, s, dt) {
  const doel = hoogte(s.baan, loop.f);
  s.v -= ZWAAR * dt;
  const vrij = s.h + s.v * dt;
  if (vrij <= doel + 0.02) {
    if (s.los && s.v < -190) loop.ploffen.push({ d: s.d, hard: Math.min(1, -s.v / 480) });
    s.v = dt > 0 ? Math.max(0, Math.min(220, (doel - s.h) / dt)) : 0;
    s.h = doel;
    s.los = false;
  } else {
    s.h = vrij;
    s.los = vrij - doel > 0.6;
  }
}

/**
 * Uitdraaien: de as loopt door als je loslaat, zwaarder als er figuren omhoog moeten. `motor` houdt hem op snelheid.
 * Op de `bank` drukt er niks op de schijf, dan blijft hij gewoon liggen.
 */
export function rol(loop, dt, motor = 0, bank = false) {
  if (motor) loop.w += (motor - loop.w) * Math.min(1, dt * 5);
  else if (bank) loop.w = Math.abs(loop.w) < 12 ? 0 : loop.w * Math.exp(-dt * 4.5);
  else {
    loop.w -= last(loop) * 230 * dt;
    loop.w *= Math.exp(-dt / 1.5);
    const rem = 34 * dt;
    loop.w = Math.abs(loop.w) <= rem ? 0 : loop.w - Math.sign(loop.w) * rem;
  }
  return draai(loop, loop.w * dt, dt);
}

/**
 * Eén hele ronde bekijken zonder scherm: voor elke graad de houding van elk deel, bij rustig draaien.
 * Geeft null als er onderweg iets klemt.
 */
export function heleRonde(kast, kant = 1) {
  const banen = nokkenVan(kast).map((n) => ({ ...n, baan: baan(n.nok) }));
  if (banen.some((s) => klemtErgens(s.baan, kant))) return null;
  return Array.from({ length: 360 }, (_, f) => kast.delen.map((deel, d) => ({ ...houding(deel, banen.filter((s) => s.d === d).map((s) => hoogte(s.baan, f)), f), h: banen.filter((s) => s.d === d).map((s) => hoogte(s.baan, f)) })));
}
const klemtErgens = (b, kant) => { for (let f = 0; f < 360; f++) if (druk(b, f) * kant > KLEMHOEK) return true; return false; };
export { mod };
