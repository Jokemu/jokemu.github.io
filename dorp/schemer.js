// Zonsopkomst en zonsondergang: de kleuren in de lucht, de gloed om de zon en het licht op het water.
//
// Er zijn twee soorten: "goud" (zacht en rustig) en "vuur" (paars en rood, met slierten wolk). Elke dag
// komen ze allebei langs: de ene 's ochtends, de andere 's avonds, en de dag erna andersom.

import { doorzichtig, klem, meng, toeval, tussen } from "./papier.js?v=2";

const NACHT = "#131b45";

/** lucht: [plek, kleur] van boven (0) naar de horizon (1). wolk: van boven naar onder, daar schijnt de zon tegenaan. */
const STIJLEN = {
  goud: {
    ochtend: {
      lucht: [[0, "#4f86c2"], [0.36, "#a3b1dc"], [0.6, "#efb7c3"], [0.8, "#ffcda2"], [1, "#fff0c0"]],
      zon: "#ffe3a8", gloed: "#ffc08a", wolk: ["#b9b3da", "#ffd2b4"],
    },
    avond: {
      lucht: [[0, "#2c4a8c"], [0.34, "#7c6cae"], [0.58, "#e2838b"], [0.78, "#ffa65f"], [1, "#ffdc86"]],
      zon: "#ffb65c", gloed: "#ff8a3c", wolk: ["#8a78b4", "#ffb27c"],
    },
  },
  vuur: {
    ochtend: {
      lucht: [[0, "#3e5cae"], [0.3, "#8579cb"], [0.55, "#e889b4"], [0.77, "#ffa78e"], [1, "#ffe2a8"]],
      zon: "#ffe9b8", gloed: "#ff9f9a", wolk: ["#a48bd0", "#ffb7b0"], slierten: ["#ffd9c4", "#ff9fb4", "#c98fd0"],
    },
    avond: {
      lucht: [[0, "#241f5c"], [0.28, "#652c80"], [0.52, "#c43a74"], [0.72, "#fb5f4c"], [0.88, "#ff9a48"], [1, "#ffcf70"]],
      zon: "#ffc45e", gloed: "#ff5a34", wolk: ["#6d3a86", "#ff7d5a"], slierten: ["#ffc06a", "#ff6a52", "#b23a80"],
    },
  },
};

/** Schijf van de zon, en het licht en de schaduw op de huizen. */
const LICHT = {
  ochtend: { schijf: "#fffbe8", warm: "#ffb08a", diep: "#8a78b8", water: "#5a6aa0", over: 0.45 },
  avond: { schijf: "#fff2ba", warm: "#ff8448", diep: "#4a2766", water: "#33184e", over: 0.64 },
};

/** Welke van de twee het is. Hangt alleen van de datum af, zodat jullie dezelfde lucht zien. */
function soortVan(datum, ochtend) {
  const dag = Math.floor(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()) / 86400000);
  return (dag % 2 === 0) === ochtend ? "goud" : "vuur";
}

/** De schemering van nu, of null als het gewoon dag of nacht is. `kracht` en `onder` lopen van 0 tot 1. */
export function schemerVan(datum, zon, dicht) {
  const h = zon.hoogte;
  // Hoog in de lucht is het zo voorbij, onder de horizon gloeit het nog even na
  const vorm = h > 1.5 ? klem((8.5 - h) / 7) : klem((h + 11) / 8);
  const kracht = vorm * vorm * (3 - 2 * vorm) * (1 - dicht * 0.8);
  if (kracht < 0.02) return null;
  const ochtend = zon.deel < 0.5;
  const deel = ochtend ? "ochtend" : "avond";
  return { ...STIJLEN[soortVan(datum, ochtend)][deel], ...LICHT[deel], ochtend, kracht, onder: klem(-h / 9) };
}

/** Kleur van een verloop op plek p. */
function opPlek(stops, p) {
  const i = stops.findIndex(([q]) => q >= p);
  if (i <= 0) return stops[0][1];
  const [a, b] = [stops[i - 1], stops[i]];
  return meng(a[1], b[1], (p - a[0]) / (b[0] - a[0]));
}

/** Verloop van de lucht als [plek, kleur], van de gewone kleuren naar die van de schemering. */
function luchtVerloop(s, licht) {
  const gewoon = [[0, licht.boven], [0.58, licht.midden], [1, licht.onder]];
  return Array.from({ length: 11 }, (_, i) => {
    const p = i / 10;
    const nacht = s.onder * tussen(0.92, 0.12, p ** 1.6); // het wordt van boven af donker
    return [p, meng(opPlek(gewoon, p), meng(opPlek(s.lucht, p), NACHT, nacht), s.kracht)];
  });
}

/** Wat er aan het gewone licht verandert: huizen warmer in plaats van grijzer, en het water in de kleur van de lucht. */
export function schemerLicht(s, licht) {
  const minder = tussen(1, 0.55 + 0.45 * s.onder, s.kracht);
  const land = licht.land.map(([kleur, sterkte], i) => [kleur, i < 2 && kleur !== "#ff9a5a" ? sterkte * minder : sterkte]);
  land.push([s.diep, 0.07 * s.kracht], [s.warm, 0.09 * s.kracht * (1 - s.onder * 0.6)]);
  return {
    land,
    water: meng(licht.water, meng(opPlek(s.lucht, 0.45), s.water, 0.42 + s.onder * 0.3), s.kracht * 0.85),
    wolkVerloop: s.wolk.map((kleur) => meng(kleur, "#1c2350", s.onder * 0.62)),
  };
}

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

const GLOED = new Map();
/** Een grote zachte gloed met een lichtere kern, op zwart: met "screen" telt alleen het licht mee. Eén keer getekend. */
function gloedDoek(s, buiten, binnen, kern) {
  const sleutel = [s.gloed, s.zon, buiten, binnen, kern].join("|");
  if (!GLOED.has(sleutel)) {
    const doek = document.createElement("canvas");
    doek.width = 320;
    doek.height = 200;
    const c = doek.getContext("2d");
    c.fillStyle = "#000000";
    c.fillRect(0, 0, 320, 200);
    c.globalCompositeOperation = "screen";
    c.scale(1.6, 1); // breder dan hoog
    for (const [kleur, sterk, straal] of [[s.gloed, buiten, 100], [s.zon, binnen, kern]]) {
      const verloop = c.createRadialGradient(100, 100, 0, 100, 100, straal);
      for (let i = 0; i <= 12; i++) verloop.addColorStop(i / 12, doorzichtig(kleur, sterk * (1 - i / 12) ** 2.3));
      c.fillStyle = verloop;
      c.fillRect(0, 0, 200, 200);
    }
    GLOED.set(sleutel, doek);
  }
  return GLOED.get(sleutel);
}

let slierten = { sleutel: "", doek: null };
/** Lange dunne wolken die van onderen verlicht worden. Alleen de laatste blijft bewaard, want het doek is groot. */
function sliertenDoek(s, breed, boven, maat) {
  const donker = Math.round(s.onder * 10) / 10;
  const sleutel = [s.slierten[0], Math.round(breed), Math.round(boven), donker, maat].join("|");
  if (slierten.sleutel === sleutel) return slierten.doek;
  const doek = slierten.doek || document.createElement("canvas");
  doek.width = Math.round(breed * maat);
  doek.height = Math.round(boven * maat);
  const c = doek.getContext("2d");
  c.scale(maat, maat);
  const [licht, midden, hoog] = s.slierten;
  const r = toeval("slierten");
  const aantal = 26;
  for (let i = 0; i < aantal; i++) {
    const d = (i + 0.5) / aantal; // 0 = hoog, 1 = bij de horizon
    const y = boven * tussen(0.16, 0.93, d ** 0.8);
    const lang = tussen(0.62, 0.26, d) * Math.min(breed, 1000) * (0.5 + r() * 0.75);
    const dik = tussen(15, 3.4, d) * (0.6 + r() * 0.7);
    const x = r() * (breed + lang) - lang;
    const kleur = meng(d > 0.55 ? meng(midden, licht, (d - 0.55) / 0.45) : meng(hoog, midden, d / 0.55), "#1a1c4c", donker * (1 - d) * 0.8);
    const golf = (k) => Math.sin(k * 9 + i) * dik * 0.22 + Math.sin(k * 21 + i * 2) * dik * 0.1;
    const strook = (dy, vol) => {
      c.beginPath();
      c.moveTo(x, y + dy);
      for (let k = 1; k <= 40; k++) c.lineTo(x + (lang * k) / 40, y + dy - Math.sin((k / 40) * Math.PI) ** 0.8 * dik * vol + golf(k / 40));
      for (let k = 40; k >= 0; k--) c.lineTo(x + (lang * k) / 40, y + dy + Math.sin((k / 40) * Math.PI) * dik * 0.32 * vol + golf(k / 40) * 0.4);
      c.fill();
    };
    c.globalAlpha = tussen(0.42, 0.75, d);
    c.fillStyle = meng(kleur, "#2a1a58", 0.42);
    strook(-dik * 0.35, 1);
    c.globalAlpha = tussen(0.6, 0.95, d);
    c.fillStyle = kleur;
    strook(0, 0.62);
  }
  slierten = { sleutel, doek };
  return doek;
}

const adem = (t) => 1 + Math.sin(t / 5200) * 0.03; // de gloed wordt heel langzaam groter en kleiner

let lucht = { sleutel: "", doek: null };
/** De hele lucht: het verloop, de slierten en de gloed. Beweegt zo langzaam dat één keer per seconde tekenen genoeg is. */
export function tekenSchemerlucht(c, s, licht, { B, boven, hoog, x, y, t, dpr }) {
  const maat = B > 1000 ? 1 : Math.min(dpr, 2);
  const sleutel = [B, hoog, maat, Math.round(x), Math.round(y), s.gloed, s.kracht.toFixed(3), s.onder.toFixed(3), licht.midden, Math.floor(t / 1000)].join("|");
  if (lucht.sleutel !== sleutel) {
    const doek = lucht.doek || document.createElement("canvas");
    lucht = { sleutel, doek };
    doek.width = Math.round(B * maat);
    doek.height = Math.round(hoog * maat);
    const l = doek.getContext("2d", { alpha: false });
    l.scale(maat, maat);
    const verloop = l.createLinearGradient(0, 0, 0, boven);
    for (const [plek, kleur] of luchtVerloop(s, licht)) verloop.addColorStop(plek, kleur);
    l.fillStyle = verloop;
    l.fillRect(0, 0, B, hoog);
    if (s.slierten) {
      l.globalAlpha = s.kracht ** 2; // bij regen of mist zie je ze bijna niet
      l.drawImage(sliertenDoek(s, B + 160, boven, maat), -80 + Math.sin(t / 60000) * 60, 0, B + 160, boven);
    }
    const groot = Math.max(B * 0.95, boven * 0.75) * adem(t);
    l.globalCompositeOperation = "screen";
    l.globalAlpha = s.kracht;
    l.drawImage(gloedDoek(s, 0.76, 0.71, 45), x - groot * 1.25, y - groot * 0.78, groot * 2.5, groot * 1.56);
  }
  c.drawImage(lucht.doek, 0, 0, B, hoog);
}

/** Over de huizen heen: het licht dat over de daken spoelt, en 's ochtends wat nevel boven de grond. */
export function tekenStrijklicht(c, s, { B, boven, x, y, t }) {
  const groot = Math.max(B * 0.7, boven * 0.62) * adem(t);
  c.globalCompositeOperation = "screen";
  c.globalAlpha = s.kracht * s.over * tussen(1, 0.45, s.onder);
  c.drawImage(gloedDoek(s, 0.5, 0.48, 38), x - groot, y - groot * 0.8, groot * 2, groot * 1.6);
  if (s.ochtend) {
    const nevel = c.createLinearGradient(0, boven * 0.8, 0, boven * 1.02);
    nevel.addColorStop(0, doorzichtig("#ffcfae", 0));
    nevel.addColorStop(0.75, doorzichtig("#ffcfae", 0.17));
    nevel.addColorStop(1, doorzichtig("#ffcfae", 0));
    c.globalAlpha = s.kracht;
    c.fillStyle = nevel;
    c.fillRect(0, boven * 0.8, B, boven * 0.22);
  }
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
}

/** Het pad van licht op het water, recht onder de zon. Op ijs blijft er een zwakke gloed over. */
export function tekenZonnepad(c, s, { B, y0, h, x, t, ijs }) {
  const sterk = s.kracht * tussen(1, 0.4, s.onder);
  const smal = Math.min(B, 620);
  c.save();
  c.beginPath();
  c.rect(0, y0 + 2, B, h);
  c.clip();
  c.globalCompositeOperation = "screen";
  c.globalAlpha = sterk * 0.6 * (1 - ijs * 0.5);
  c.drawImage(gloedDoek(s, 0.95, 0, 45), x - smal * 0.62, y0 - h * 0.7, smal * 1.24, h * 1.8);
  if (ijs < 1) {
    const r = toeval("zonnepad");
    const ruim = klem(h / 190, 0.16, 1); // in de tegel op de startpagina is er maar een randje water
    c.fillStyle = s.zon;
    for (let i = 0; i < 74 * ruim; i++) {
      const d = r() ** 0.85; // 0 = bij de kade, 1 = onderaan
      const naast = (r() + r() + r() - 1.5) / 1.5;
      const lang = tussen(7, 30, d * ruim) * (0.5 + r());
      const glim = 0.5 + 0.5 * Math.sin(t / (520 + r() * 500) + i * 1.7);
      c.globalAlpha = sterk * (0.2 + 0.72 * glim) * (1 - Math.abs(naast) * 0.55) * (1 - ijs);
      c.beginPath();
      c.ellipse(x + naast * tussen(16, smal * 0.2, d * ruim) + Math.sin(t / 1500 + i) * 3, y0 + 4 + d * (h - 8), lang / 2, tussen(0.6, 1.3, d * ruim), 0, 0, 7);
      c.fill();
    }
  }
  c.restore();
}
