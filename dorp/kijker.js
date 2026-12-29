// Door de sterrenkijker: de echte hemel boven het dorp, met de sterrenbeelden erin getekend.
// Je draait hem met je vinger, knijpt om dichterbij te kijken en schuift door de nacht. Wordt pas geladen als je erdoor kijkt.
//
//   openKijker({ klok, rustig, kalender, dicht })
//     klok      () => Date, hoe laat het in het dorp is
//     kalender  wat er gebeurt bij de knop naar de sterrenkalender
//
// Rekenen gaat met pijltjes van lengte 1. Aan de hemel: x naar rechte klimming 0, z naar de Poolster.
// Vanaf de grond: x naar het oosten, y naar het noorden, z recht omhoog.

import { klem, meng, toeval, tussen } from "./papier.js?v=4";
import { plekNu, zonNu } from "./lucht.js?v=4";
import { gloedje, ster } from "./nachtlucht.js?v=3";
import { tekenMaan } from "./hemel.js?v=5";
import { dwaallichten, klokTijd, laadRekenen } from "./sterren.js?v=5";
import { BEELDEN, NAMEN, STERREN, VLEKKEN } from "./sterrenkaart.js?v=1";

const RAD = Math.PI / 180;
const ROND = Math.PI * 2;
const MELK = 6; // zoveel keer kleiner wordt de melkweg getekend
const STAP = 5 * 60000; // de schuif gaat per vijf minuten
const LETTER = 'Overpass, "Helvetica Neue", Arial, sans-serif';
const STREEK = ["noorden", "noordoosten", "oosten", "zuidoosten", "zuiden", "zuidwesten", "westen", "noordwesten"];
const mod = (a, n) => ((a % n) + n) % n;
const kortste = (graden) => mod(graden + 180, 360) - 180;

const OVER = {
  Maan: "Kijk langs de rand van de schaduw, daar zie je de kraters het best.",
  Mercurius: "Blijft altijd dicht bij de zon. Je ziet hem alleen vlak na zonsondergang of vlak voor zonsopkomst.",
  Venus: "Na de maan het helderste wat er te zien is, 's avonds in het westen of 's ochtends in het oosten.",
  Mars: "De rode planeet. Die kleur is roest.",
  Jupiter: "De grootste planeet. Met een gewone verrekijker zie je zijn vier grote manen al.",
  Saturnus: "Met een echte sterrenkijker zie je zijn ringen.",
};

const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.filter((i) => i != null && i !== false && i !== ""));
  return e;
};
const knop = (klas, naam, inhoud) => {
  const k = el("button", klas);
  k.type = "button";
  k.innerHTML = inhoud;
  if (naam) k.setAttribute("aria-label", naam);
  return k;
};

// ---------------------------------------------------------------------------
// De kaart, klaargezet om mee te rekenen
// ---------------------------------------------------------------------------

/** Vijftigsten van een graad naar een pijltje. */
function pijl(ra, dec) {
  const [r, d] = [(ra / 50) * RAD, (dec / 50) * RAD];
  return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)];
}
const TINT = (bv) => (bv < 0 ? "#c4d7ff" : bv < 3 ? "#e4ecff" : bv < 6 ? "#ffffff" : bv < 10 ? "#fff1d8" : bv < 14 ? "#ffdcae" : "#ffc096");
const HEMEL = [];
for (let i = 0; i < STERREN.length; i += 4) HEMEL.push({ v: pijl(STERREN[i], STERREN[i + 1]), mag: STERREN[i + 2] / 10, kleur: TINT(STERREN[i + 3]), los: (STERREN[i] % 97) / 9 });

const beelden = BEELDEN.map(([naam, tekst, plek, lijnen]) => {
  const banen = lijnen.map((l) => Array.from({ length: l.length / 2 }, (_, i) => pijl(l[i * 2], l[i * 2 + 1])));
  const alle = banen.flat();
  const som = [0, 1, 2].map((k) => alle.reduce((s, v) => s + v[k], 0));
  const lang = Math.hypot(...som);
  const midden = som.map((x) => x / lang);
  const wijd = Math.max(...alle.map((v) => Math.acos(klem(v[0] * midden[0] + v[1] * midden[1] + v[2] * midden[2], -1, 1)))) / RAD;
  return { naam, tekst, banen, midden, wijd, label: pijl(...plek), hoeken: new Set(lijnen.flatMap((l) => Array.from({ length: l.length / 2 }, (_, i) => `${l[i * 2]},${l[i * 2 + 1]}`))) };
});
const namen = NAMEN.map(([naam, ra, dec, mag]) => ({ naam, mag, v: pijl(ra, dec), sleutel: `${ra},${dec}` }));
/** Bij welk sterrenbeeld een vlek hoort: kijk je daarnaar, dan krijgt hij zijn naam erbij. */
const HOORTBIJ = { Plejaden: "Stier", Andromedastelsel: "Andromeda", Orionnevel: "Orion", Kribbe: "Kreeft" };
const vlekken = VLEKKEN.map(([soort, naam, ra, dec]) => ({ soort, naam, bij: HOORTBIJ[naam], v: pijl(ra, dec) }));

/** De melkweg op zijn echte plek: een paar honderd zachte vlekken langs de evenaar van ons sterrenstelsel. */
const melkweg = (() => {
  const r = toeval("melkweg-echt");
  const [poolRa, poolDec, knoop] = [192.859 * RAD, 27.128 * RAD, 122.932 * RAD];
  const lijst = [];
  const rond = (graden, midden, breed) => Math.exp(-((kortste(graden - midden) / breed) ** 2));
  for (let i = 0; i < 620; i++) {
    const l = r() * 360;
    const bult = (r() + r() + r() - 1.5) * 2;
    const hart = rond(l, 0, 32);
    const b = bult * tussen(6.5, 11, hart);
    const kracht = 0.34 + hart * 1.1 + rond(l, 76, 24) * 0.75 + rond(l, 180, 40) * 0.05;
    // Tussen de Zwaan en de Boogschutter loopt een donkere stofbaan door het midden
    if (Math.abs(b) < 2.2 && (l < 78 || l > 340) && r() < 0.8) continue;
    const [lr, br] = [knoop - l * RAD, b * RAD];
    const dec = Math.asin(Math.sin(br) * Math.sin(poolDec) + Math.cos(br) * Math.cos(poolDec) * Math.cos(lr));
    const ra = poolRa + Math.atan2(Math.cos(br) * Math.sin(lr), Math.sin(br) * Math.cos(poolDec) - Math.cos(br) * Math.sin(poolDec) * Math.cos(lr));
    if (dec < -40 * RAD) continue;
    lijst.push({ v: [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)], straal: 4 + r() * 7, sterk: kracht * (0.05 + r() * 0.05), kleur: hart > 0.4 ? "#ffd9c0" : r() < 0.35 ? "#d9c4f2" : "#a9b8ff" });
  }
  return lijst;
})();

// ---------------------------------------------------------------------------
// Het landschap onderaan: een ring van knipsels rond de kijker
// ---------------------------------------------------------------------------

const richting = (az, hoogte) => {
  const [a, h] = [az * RAD, hoogte * RAD];
  return [Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h)];
};
const verte = (az) => 1.5 + 0.6 * Math.sin(az * RAD * 13) + 0.45 * Math.sin(az * RAD * 31 + 1) + 0.25 * Math.sin(az * RAD * 71 + 2);

const RING = (() => {
  const r = toeval("ring om de kijker");
  const lijst = [];
  const vorm = (kleur, az, punten) => lijst.push({ kleur, az, punten: punten.map(([x, y]) => richting(az + x, y)) });
  const raam = (az, x, y, b, h) => vorm(r() < 0.6 ? "#ffd982" : "#33406e", az, [[x, y], [x + b, y], [x + b, y + h], [x, y + h]]);
  const boom = (az, h) => vorm("#0e1535", az, [[-0.12, -1], [-0.12, h * 0.4], [-h * 0.3, h * 0.5], [-h * 0.33, h * 0.78], [-h * 0.12, h], [h * 0.14, h * 0.98], [h * 0.32, h * 0.74], [h * 0.28, h * 0.48], [0.12, h * 0.4], [0.12, -1]]);
  const huis = (az, b, h, nok) => {
    vorm("#121a40", az, [[0, -1], [0, h], [b * 0.12, h], [b / 2, h + nok], [b * 0.88, h], [b, h], [b, -1]]);
    for (let i = 0; i < 2; i++) raam(az, b * (0.2 + i * 0.36), h * 0.34, b * 0.2, h * 0.3);
  };
  const molen = (az) => {
    vorm("#121a40", az, [[-1, -1], [-0.62, 5], [-0.3, 5.7], [0.3, 5.7], [0.62, 5], [1, -1]]);
    for (const h of [28, 118, 208, 298]) {
      const [c, s] = [Math.cos(h * RAD), Math.sin(h * RAD)];
      vorm("#1a2450", az, [[0, 5.2], [c * 4.4 - s * 0.05, 5.2 + s * 4.4 + c * 0.05], [c * 4.4 - s * 0.62, 5.2 + s * 4.4 + c * 0.62], [c * 0.9 - s * 0.62, 5.2 + s * 0.9 + c * 0.62]]);
    }
    raam(az, -0.2, 2.4, 0.4, 0.7);
  };
  // Het dorp ligt in het zuidoosten, met de kerk erin; verder weilanden, bomen en in het westen de molen
  for (let az = 112; az < 172; az += 2.5 + r() * 1.9) huis(az, 2.2 + r() * 1.2, 1.7 + r() * 1.6, 0.8 + r() * 0.9);
  vorm("#121a40", 141, [[0, -1], [0, 3], [1, 4.6], [6.2, 4.6], [7, 3], [7, -1]]);
  vorm("#151e48", 138.4, [[0, -1], [0, 7.4], [0.2, 7.4], [1.3, 12.2], [1.4, 12.2], [2.5, 7.4], [2.7, 7.4], [2.7, -1]]);
  for (const x of [1.4, 3.1, 4.8]) vorm("#ffd982", 141, [[x, 0.9], [x + 0.7, 0.9], [x + 0.7, 2.2], [x + 0.35, 2.7], [x, 2.2]]);
  vorm("#ffe9b8", 138.4, [[0.85, 5.4], [1.85, 5.4], [1.85, 6.4], [0.85, 6.4]]);
  molen(236);
  molen(20);
  for (const az of [196, 262, 318, 52, 86]) huis(az, 3.4, 1.5, 1.7);
  for (let az = 0; az < 360; az += 3 + r() * 9) if (az < 108 || az > 176) boom(az, 1.6 + r() * 2.6);
  return lijst;
})();

// ---------------------------------------------------------------------------
// Kijken
// ---------------------------------------------------------------------------

let blad = null;
let opties = null;
let terugNaar = null;
let beeldje = 0;
let k = null; // alles van de kijkbeurt van nu
let laatsteKijk = null; // waar je de vorige keer keek

const zonDonker = (ms) => zonNu(new Date(ms)).hoogte < -6;

/** De nacht waar je in zit, of anders de eerstvolgende: [begin, eind, beginnen op]. */
function nachtVan(ms) {
  let nu = Math.floor(ms / STAP) * STAP;
  const overdag = !zonDonker(nu);
  for (let i = 0; i < 288 && !zonDonker(nu); i++) nu += STAP;
  if (!zonDonker(nu)) return [ms - 4 * 36e5, ms + 4 * 36e5, ms, false]; // hoog in het noorden wordt het zomers niet donker
  let [begin, eind] = [nu, nu];
  for (let i = 0; i < 288 && zonDonker(begin - STAP); i++) begin -= STAP;
  for (let i = 0; i < 288 && zonDonker(eind + STAP); i++) eind += STAP;
  const bijna = begin - ms < 1.5 * 36e5; // het schemert al, dan beginnen we waar het donker wordt
  return [begin, eind, !overdag ? nu : bijna ? begin : Math.min(begin + 2.5 * 36e5, (begin + eind) / 2), overdag];
}

/** Zet de stand van de hemel klaar voor dit moment. */
function zetTijd(ms) {
  k.toon = ms;
  const plek = plekNu();
  const L = (280.46062 + 360.98564736629 * (ms / 864e5 - 10957.5) + plek.lengte) * RAD;
  const [cl, sl, cb, sb] = [Math.cos(L), Math.sin(L), Math.cos(plek.breedte * RAD), Math.sin(plek.breedte * RAD)];
  k.draai = [-sl, cl, 0, -sb * cl, -sb * sl, cb, cb * cl, cb * sl, sb];
  k.dwaal = dwaallichten(new Date(ms)).map((d) => ({ ...d, v: richting(d.richting, d.hoogte) }));
  k.schemer = klem((zonNu(new Date(ms)).hoogte + 15) / 9);
  k.vuil = true;
}
const keer = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
const naarHoek = ([x, y, z]) => [mod(Math.atan2(x, y) / RAD, 360), Math.asin(klem(z, -1, 1)) / RAD];
const hoekVan = (doel) => (doel.midden ? naarHoek(keer(k.draai, doel.midden)) : [doel.richting, doel.hoogte]);
/** De ster van een beeld die nu het hoogst staat. */
const hoogste = (b) => b.banen.flat().reduce((top, v) => (opHoog(v) > opHoog(top) ? v : top));
const opHoog = (v) => k.draai[6] * v[0] + k.draai[7] * v[1] + k.draai[8] * v[2];
const top = (b) => naarHoek(keer(k.draai, hoogste(b)));
/** Waar de naam komt. Zit die plek onder de grond, dan bij de hoogste ster. */
const naamPlek = (b) => (boven(b.label, 3) ? b.label : hoogste(b));
const vers = (doel) => (doel.midden ? doel : k.dwaal.find((d) => d.naam === doel.naam));

/** Zet de lens klaar: `L` voor wat je vanaf de grond meet, `M` voor wat aan de hemel vastzit. */
function richt() {
  const [ca, sa, ch, sh] = [Math.cos(k.az * RAD), Math.sin(k.az * RAD), Math.cos(k.alt * RAD), Math.sin(k.alt * RAD)];
  k.L = [ca, -sa, 0, -sh * sa, -sh * ca, ch, ch * sa, ch * ca, sh];
  const d = k.draai;
  k.M = [0, 1, 2].flatMap((rij) => [0, 1, 2].map((kol) => k.L[rij * 3] * d[kol] + k.L[rij * 3 + 1] * d[3 + kol] + k.L[rij * 3 + 2] * d[6 + kol]));
  k.S = (k.R / 0.74) * k.zoom; // zoveel pixels is een radiaal in het midden
}
/** Van pijltje naar scherm: [x, y, diepte]. Onder -0.4 ligt het achter je. */
function zet(m, [x, y, z]) {
  const f = m[6] * x + m[7] * y + m[8] * z;
  const s = (2 * k.S) / (1 + Math.max(f, -0.94));
  return [k.cx + (m[0] * x + m[1] * y + m[2] * z) * s, k.cy - (m[3] * x + m[4] * y + m[5] * z) * s, f];
}
const inBeeld = ([x, y, f], marge = 0) => f > 0 && Math.hypot(x - k.cx, y - k.cy) < k.R + marge;
/** Is dit deel van de hemel boven de grond? */
const boven = (v, graden = 0) => opHoog(v) > Math.sin(graden * RAD);

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

/** Zet een naam neer. Met `wijkt` alleen als er nog niks staat. */
function schrijf(c, tekst, x, y, maat, kleur, sterk, lijn = "center", wijkt = false) {
  c.font = `600 ${maat}px ${LETTER}`;
  const lang = c.measureText(tekst).width;
  const vak = [lijn === "left" ? x : x - lang / 2, y - maat, lang, maat * 1.3];
  if (wijkt && k.bezet.some(([a, b, l, h]) => a < vak[0] + vak[2] + 4 && a + l + 4 > vak[0] && b < vak[1] + vak[3] && b + h > vak[1])) return false;
  k.bezet.push(vak);
  c.textAlign = lijn;
  c.globalAlpha = sterk * 0.75;
  c.strokeStyle = "#0b1238";
  c.lineWidth = 3.5;
  c.lineJoin = "round";
  c.strokeText(tekst, x, y);
  c.globalAlpha = sterk;
  c.fillStyle = kleur;
  c.fillText(tekst, x, y);
  return true;
}
const maatVan = (mag) => klem(3.05 - mag * 0.5, 0.55, 3.8) * (0.9 + 0.1 * Math.min(3, k.zoom));

/** Alles wat niet twinkelt. Alleen opnieuw als je beweegt of de tijd verschuift. */
function tekenVast(c) {
  const { B, H, S } = k;
  const s = k.schemer;
  const opHoogte = (graden) => k.cy - 2 * Math.tan(klem((graden - k.alt) * RAD, -2.4, 2.4) / 2) * S;
  const [top, laag] = [opHoogte(90), opHoogte(-2)];
  const v = c.createLinearGradient(0, top, 0, laag);
  for (const [graden, nacht, avond] of [[90, "#070b25", "#16224f"], [50, "#0d1640", "#22336b"], [22, "#1f275e", "#4a5593"], [8, "#3a3673", "#8c7199"], [-2, "#66497f", "#d2937c"]]) v.addColorStop(klem((opHoogte(graden) - top) / (laag - top)), meng(nacht, avond, s));
  c.globalAlpha = 1;
  c.fillStyle = v;
  c.fillRect(0, 0, B, H);

  // De melkweg is zo zacht dat hij klein getekend mag worden, dat scheelt veel werk
  const klein = MELK;
  const n = k.melk.getContext("2d");
  n.setTransform(1, 0, 0, 1, 0, 0);
  n.globalAlpha = 1;
  n.globalCompositeOperation = "copy";
  n.fillStyle = "#000";
  n.fillRect(0, 0, k.melk.width, k.melk.height);
  n.globalCompositeOperation = "lighter";
  for (const m of melkweg) {
    const p = zet(k.M, m.v);
    const g = m.straal * RAD * S * 1.7;
    if (!inBeeld(p, g)) continue;
    n.globalAlpha = m.sterk * (1 - s * 0.85) * 1.25;
    n.drawImage(gloedje(m.kleur), (p[0] - g) / klein, (p[1] - g) / klein, (g * 2) / klein, (g * 2) / klein);
  }
  c.globalCompositeOperation = "lighter";
  c.imageSmoothingQuality = "high";
  c.drawImage(k.melk, 0, 0, k.melk.width * klein, k.melk.height * klein);
  c.globalCompositeOperation = "source-over";

  // Dichterbij zie je ook de zwakkere sterren
  const grens = 4.7 + (k.zoom - 1) * 0.6 - s * 1.2;
  k.twinkel = [];
  k.bezet = [];
  for (const q of HEMEL) {
    if (q.mag > grens) break; // de helderste staan vooraan
    const p = zet(k.M, q.v);
    if (!inBeeld(p, 4)) continue;
    const m = maatVan(q.mag);
    if (q.mag < 2.3) k.twinkel.push([p[0], p[1], m, q]);
    else ster(c, p[0], p[1], m, q.kleur, klem(1.15 - q.mag * 0.14 - s * 0.3, 0.2, 1));
  }

  for (const q of vlekken) {
    const p = zet(k.M, q.v);
    if (!inBeeld(p, 10) || q.soort === "groep") continue;
    const g = Math.max(9, 1.5 * RAD * S);
    c.save();
    c.translate(p[0], p[1]);
    if (q.soort === "stelsel") c.rotate(-0.9), c.scale(1, 0.42);
    c.globalAlpha = 0.6 * (1 - s * 0.7);
    c.drawImage(gloedje(q.soort === "nevel" ? "#ff9ec4" : "#e6dcff"), -g, -g, g * 2, g * 2);
    c.restore();
  }

  // De sterrenbeelden
  c.lineCap = "round";
  for (const b of beelden) {
    if (b === k.gekozen) continue;
    const mid = zet(k.M, b.midden);
    if (!inBeeld(mid, 2.2 * b.wijd * RAD * S + 20)) continue;
    c.strokeStyle = "#b9caff";
    c.lineWidth = 1.1;
    c.globalAlpha = 0.45 * (1 - s * 0.7); // in de schemer zie je de zwakke hoeksterren ook niet
    c.beginPath();
    lijnen(c, b);
    c.stroke();
    const waar = naamPlek(b);
    const l = zet(k.M, waar);
    if (boven(waar, 5) && inBeeld(l, -18)) schrijf(c, b.naam, l[0], l[1] - (waar === b.label ? 0 : 12), 13, "#cbd7ff", 0.8, "center", waar !== b.label);
  }
  for (const n of namen) {
    if (k.gekozen?.hoeken?.has(n.sleutel) || k.zoom < (n.mag < 0.6 ? 1.25 : 1.9)) continue;
    const p = zet(k.M, n.v);
    if (inBeeld(p, -14)) schrijf(c, n.naam, p[0] + maatVan(n.mag) + 6, p[1] + 4, 12, "#dfe6fb", 0.7, "left", true);
  }
  for (const n of vlekken) {
    if (k.zoom < 1.5 || n.bij === k.gekozen?.naam) continue;
    const p = zet(k.M, n.v);
    if (inBeeld(p, -14)) schrijf(c, n.naam, p[0], p[1] + Math.max(16, 1.5 * RAD * S + 10), 12, "#e2c9ee", 0.75, "center", true);
  }

  // Maan en planeten
  for (const d of k.dwaal) {
    if (d.hoogte < -3) continue;
    const p = zet(k.L, d.v);
    if (!inBeeld(p, 40)) continue;
    if (d.maan) tekenMaan(c, { x: p[0], y: p[1], r: Math.max(11, 0.8 * RAD * S), fase: d.fase, gloed: gloedje, sterk: 1 });
    else ster(c, p[0], p[1], d.maat * 1.35, d.kleur, 1);
    schrijf(c, d.naam, p[0], p[1] + (d.maan ? Math.max(11, 0.8 * RAD * S) + 17 : 21), 13, d === k.gekozen ? "#ffe3a6" : "#ffe9c9", 0.95);
  }
  c.globalAlpha = 1;
}

/** Trekt de lijnen van een sterrenbeeld. `deel` van 0 tot 1, voor het tekenen terwijl je kijkt. */
function lijnen(c, b, deel = 1) {
  for (const baan of b.banen) {
    const punten = baan.map((v) => zet(k.M, v));
    for (let i = 1; i < punten.length; i++) {
      const [p, q] = [punten[i - 1], punten[i]];
      if (p[2] < 0.1 || q[2] < 0.1) continue;
      const lang = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const af = Math.min(6, lang * 0.2); // een lijn raakt de ster net niet
      const [dx, dy] = [(q[0] - p[0]) / (lang || 1), (q[1] - p[1]) / (lang || 1)];
      const eind = af + (lang - af * 2) * deel;
      c.moveTo(p[0] + dx * af, p[1] + dy * af);
      c.lineTo(p[0] + dx * eind, p[1] + dy * eind);
    }
  }
}

/** De grond en wat erop staat. Komt over de sterren heen. */
function tekenGrond(c) {
  c.clearRect(0, 0, k.B, k.H);
  if (k.alt > 80) return;
  const s = k.schemer;
  const kim = (hoogte, kleur) => {
    c.fillStyle = kleur;
    c.beginPath();
    for (let a = -124; a <= 124; a += 1.5) c.lineTo(...zet(k.L, richting(k.az + a, hoogte(k.az + a))).slice(0, 2));
    for (let a = 124; a >= -124; a -= 12) c.lineTo(...zet(k.L, richting(k.az + a, -72)).slice(0, 2));
    c.closePath();
    c.fill();
  };
  kim(verte, meng("#1b2350", "#3b4272", s));
  for (const q of RING) {
    if (Math.abs(kortste(q.az - k.az)) > 95) continue;
    c.fillStyle = q.kleur.startsWith("#1") || q.kleur.startsWith("#0") ? meng(q.kleur, "#2b3160", s * 0.6) : q.kleur;
    c.beginPath();
    for (const v of q.punten) c.lineTo(...zet(k.L, v).slice(0, 2));
    c.closePath();
    c.fill();
  }
  kim(() => 0, meng("#0b1130", "#1c2247", s));
  for (const [i, naam] of ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"].entries()) {
    const p = zet(k.L, richting(i * 45, -3.4));
    if (p[2] < 0.1 || !inBeeld(p, -10)) continue;
    c.font = `700 ${i % 2 ? 14 : 18}px ${LETTER}`;
    c.textAlign = "center";
    c.globalAlpha = i % 2 ? 0.7 : 1;
    c.fillStyle = "#c3cef5";
    c.fillText(naam, p[0], p[1] + 6);
  }
  c.globalAlpha = 1;
}
/** Kijk je zo hoog dat de letters aan de horizon buiten beeld vallen, dan staat de kant onderaan in de lens. */
function tekenKant(c) {
  if (k.alt > 80 || zet(k.L, richting(k.az, -3.4))[1] + 6 < k.cy + k.R - 10) return;
  c.font = `600 13px ${LETTER}`;
  c.textAlign = "center";
  const tekst = `naar het ${STREEK[Math.round(k.az / 45) % 8]}`;
  const [y, lang] = [k.cy + k.R - 32, c.measureText(tekst).width];
  c.fillStyle = "rgba(9, 14, 42, 0.62)";
  c.beginPath(); c.roundRect(k.cx - lang / 2 - 11, y - 16, lang + 22, 24, 12); c.fill();
  c.fillStyle = "#c9d4f8";
  c.fillText(tekst, k.cx, y);
}

function teken(t) {
  const { c, vast, grond, dpr } = k;
  if (k.vuil) {
    richt();
    for (const [doek, doe] of [[vast, tekenVast], [grond, tekenGrond]]) {
      const l = doek.getContext("2d");
      l.setTransform(dpr, 0, 0, dpr, 0, 0);
      doe(l);
    }
    k.vuil = false;
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.drawImage(vast, 0, 0);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = k.gekozen;
  k.bezet.length = 0;
  if (g?.banen) {
    const deel = opties.rustig ? 1 : klem((t - k.sinds) / 620);
    c.strokeStyle = "#ffd98a";
    c.lineCap = "round";
    for (const [breed, sterk] of [[7, 0.13], [1.9, 0.95]]) {
      c.lineWidth = breed;
      c.globalAlpha = sterk;
      c.beginPath();
      lijnen(c, g, 1 - (1 - deel) ** 3);
      c.stroke();
    }
    // Eerst de sterren, dan de naam van het beeld op een plek die nog vrij is
    for (const n of vlekken) {
      const p = n.bij === g.naam && zet(k.M, n.v);
      if (p && inBeeld(p, -14)) schrijf(c, n.naam, p[0], p[1] + Math.max(18, 1.5 * RAD * k.S + 10), 13, "#ffe3a6", deel, "center", true);
    }
    for (const n of namen) {
      const p = g.hoeken.has(n.sleutel) && zet(k.M, n.v);
      if (p && inBeeld(p, -14)) schrijf(c, n.naam, p[0] + maatVan(n.mag) + 7, p[1] + 4, 13, "#ffe3a6", deel, "left", true);
    }
    const waar = naamPlek(g);
    const l = zet(k.M, waar);
    if (boven(waar, 1) && inBeeld(l, -10)) for (const dy of waar === g.label ? [0, 26, -26, 48, -48] : [-14, -36]) if (schrijf(c, g.naam, l[0], l[1] + dy, 16, "#ffe3a6", deel, "center", true)) break;
  }
  for (const [x, y, m, q] of k.twinkel) ster(c, x, y, m, q.kleur, opties.rustig ? 1 : 0.84 + 0.16 * Math.sin(t / (430 + q.los * 40) + q.los * 5), { stralen: q.mag < 1.3 ? m * 4.4 : 0 });
  c.globalAlpha = 1;
  if (g && !g.banen) {
    const p = zet(k.L, vers(g).v);
    c.strokeStyle = "#ffd98a";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(p[0], p[1], g.maan ? Math.max(11, 0.8 * RAD * k.S) + 8 : 13, 0, ROND);
    c.stroke();
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(grond, 0, 0);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  tekenKant(c);
}

// ---------------------------------------------------------------------------
// Bewegen
// ---------------------------------------------------------------------------

function draaiLus(t) {
  beeldje = requestAnimationFrame(draaiLus);
  if (!k || document.hidden) return;
  const stil = !k.vuil && !k.doel && k.tijd === k.toon && Math.hypot(...k.vaart) < 0.01;
  if (stil && t - k.vorige < (opties.rustig ? 500 : 40)) return;
  const dt = Math.min(60, t - k.vorige);
  k.vorige = t;
  const zacht = opties.rustig ? 1 : 1 - Math.exp(-dt / 170);
  if (k.tijd !== k.toon) {
    const nog = k.tijd - k.toon;
    zetTijd(Math.abs(nog) < 20000 ? k.tijd : k.toon + nog * zacht);
    if (k.volgt) k.doel = true;
  }
  if (k.doel) {
    // Naar het gekozen sterrenbeeld toe draaien
    const [az, alt] = hoekVan(vers(k.gekozen));
    const naar = klem(alt, 12, 84);
    const [da, dh, dz] = [kortste(az - k.az), naar - k.alt, k.doelZoom / k.zoom];
    k.az = mod(k.az + da * zacht, 360);
    k.alt += dh * zacht;
    k.zoom *= dz ** zacht;
    k.vuil = true;
    if (Math.abs(da) + Math.abs(dh) + Math.abs(dz - 1) * 20 < 0.06) k.doel = false;
  } else if (!k.vingers.size && Math.hypot(...k.vaart) >= 0.01) {
    draai(k.vaart[0] * dt, k.vaart[1] * dt);
    k.vaart = k.vaart.map((x) => x * Math.exp(-dt / 260));
  }
  teken(t);
}

/** Schuif de hemel zoveel pixels op. */
function draai(dx, dy) {
  const graad = 1 / (k.S * RAD);
  k.az = mod(k.az - (dx * graad) / Math.max(0.22, Math.cos(k.alt * RAD)), 360);
  k.alt = klem(k.alt + dy * graad, 6, 88);
  k.vuil = true;
}
function zoomNaar(z) {
  k.zoom = klem(z, 0.8, 4.5);
  k.vuil = true;
}
const losLaten = () => ((k.doel = false), (k.volgt = false));

function bedien(doek) {
  let [ver, begin] = [0, 0];
  const uitElkaar = () => {
    const [a, b] = [...k.vingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  doek.addEventListener("pointerdown", (e) => {
    doek.setPointerCapture(e.pointerId);
    k.vingers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    k.vaart = [0, 0];
    if (k.vingers.size === 1) (ver = 0), (begin = e.timeStamp);
    else ver = 99;
  });
  doek.addEventListener("pointermove", (e) => {
    const v = k.vingers.get(e.pointerId);
    if (!v) return;
    const [dx, dy, dt] = [e.clientX - v.x, e.clientY - v.y, Math.max(1, e.timeStamp - v.t)];
    ver += Math.hypot(dx, dy);
    const eerst = k.vingers.size === 2 ? uitElkaar() : 0;
    Object.assign(v, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    if (ver < 7) return;
    losLaten();
    if (eerst) return zoomNaar((k.zoom * uitElkaar()) / Math.max(20, eerst));
    draai(dx, dy);
    k.vaart = [k.vaart[0] * 0.5 + (dx / dt) * 0.5, k.vaart[1] * 0.5 + (dy / dt) * 0.5];
  });
  const los = (e) => {
    const v = k.vingers.get(e.pointerId);
    if (!v) return;
    k.vingers.delete(e.pointerId);
    if (e.type === "pointercancel" || opties.rustig || e.timeStamp - v.t > 90 || ver < 7) k.vaart = [0, 0];
    if (e.type === "pointerup" && ver < 7 && e.timeStamp - begin < 600) tikOp(e);
  };
  doek.addEventListener("pointerup", los);
  doek.addEventListener("pointercancel", los);
  doek.addEventListener("wheel", (e) => {
    e.preventDefault();
    losLaten();
    zoomNaar(k.zoom * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)));
  }, { passive: false });
  doek.addEventListener("keydown", (e) => {
    const stap = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (stap) draai(...stap);
    else if (e.key === "+" || e.key === "=") zoomNaar(k.zoom * 1.3);
    else if (e.key === "-") zoomNaar(k.zoom / 1.3);
    else return;
    losLaten();
    e.preventDefault();
  });
}

/** Wat ligt er het dichtst onder je vinger? */
function tikOp(e) {
  const vak = k.doek.getBoundingClientRect();
  const [x, y] = [e.clientX - vak.left, e.clientY - vak.top];
  if (Math.hypot(x - k.cx, y - k.cy) > k.R) return;
  richt();
  const dwaal = k.dwaal.find((d) => d.hoogte > 0 && Math.hypot(zet(k.L, d.v)[0] - x, zet(k.L, d.v)[1] - y) < 30);
  if (dwaal) return kies(dwaal);
  let [beste, afstand] = [null, 30];
  for (const b of beelden) {
    const waar = naamPlek(b);
    const l = zet(k.M, waar);
    if (boven(waar, 5) && l[2] > 0 && Math.abs(l[0] - x) < 44 && Math.abs(l[1] - (waar === b.label ? 5 : 17) - y) < 16) return kies(b);
    for (const baan of b.banen) {
      const p = baan.map((v) => zet(k.M, v));
      for (let i = 1; i < p.length; i++) {
        if (p[i][2] < 0.1 || p[i - 1][2] < 0.1 || !boven(baan[i])) continue;
        const [[ax, ay], [bx, by]] = [p[i - 1], p[i]];
        const deel = klem(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1));
        const d = Math.hypot(ax + (bx - ax) * deel - x, ay + (by - ay) * deel - y);
        if (d < afstand) [beste, afstand] = [b, d];
      }
    }
  }
  kies(beste);
}

// ---------------------------------------------------------------------------
// Het blaadje eronder
// ---------------------------------------------------------------------------

function kies(doel) {
  k.gekozen = doel;
  k.sinds = performance.now();
  k.vuil = true;
  k.volgt = k.doel = Boolean(doel);
  if (doel) {
    navigator.vibrate?.(8);
    // Zo dichtbij dat hij er mooi in past
    const ruim = Math.min(k.R, k.B / 2) * 0.72;
    k.doelZoom = doel.banen ? klem(ruim / (2 * Math.tan((Math.min(50, doel.wijd) * RAD) / 2)) / (k.R / 0.74), 0.8, 2.2) : 2;
  }
  vertel();
  for (const b of k.rij.children) b.setAttribute("aria-pressed", String(b.textContent === doel?.naam));
  k.rij.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: opties.rustig ? "auto" : "smooth" });
}

function vertel() {
  const g = k.gekozen;
  const uur = klokTijd(new Date(k.tijd));
  if (!g) {
    const straks = new Date(k.tijd).toLocaleTimeString("nl-NL", { hour: "numeric", timeZone: "Europe/Amsterdam" }) >= "18" ? "vanavond" : "vannacht";
    k.titel.textContent = k.geschoven ? `Te zien om ${uur}` : k.overdag ? `${straks[0].toUpperCase()}${straks.slice(1)} te zien` : "Nu te zien";
    k.tekst.textContent = `${k.overdag ? `Het is nog te licht voor sterren, dus dit is ${straks} om ${uur}. ` : ""}Sleep om rond te kijken en tik op een sterrenbeeld.`;
    return;
  }
  let [az, alt] = hoekVan(vers(g));
  if (g.banen && alt < 4) [az, alt] = top(g); // het midden is al weg, maar een deel staat er nog
  const waar = STREEK[Math.round(az / 45) % 8];
  const stand = alt < 2 ? `Om ${uur} onder de horizon.` : alt > 72 ? `Staat om ${uur} bijna recht boven je.` : `Staat om ${uur} ${alt > 45 ? "hoog " : alt < 20 ? "laag " : ""}in het ${waar}.`;
  k.titel.textContent = g.naam;
  k.tekst.textContent = `${g.tekst || OVER[g.naam]} ${stand}`;
}

/** De knopjes met wat er op dit uur boven de horizon staat. */
function vulRij() {
  const lijst = [...k.dwaal.filter((d) => d.hoogte > 4), ...beelden.filter((b) => hoekVan(b)[1] > 4 && top(b)[1] > 14)];
  if (k.gekozen && !lijst.some((d) => d.naam === k.gekozen.naam)) lijst.unshift(vers(k.gekozen));
  const sleutel = lijst.map((d) => d.naam).join();
  if (k.rijSleutel === sleutel) return;
  k.rijSleutel = sleutel;
  k.rij.replaceChildren(...lijst.map((d) => {
    const b = knop("", "", "");
    b.textContent = d.naam;
    b.setAttribute("aria-pressed", String(d.naam === k.gekozen?.naam));
    b.addEventListener("click", () => kies(k.gekozen?.naam === d.naam ? null : vers(d)));
    return b;
  }));
}

function zetKlok(ms) {
  k.tijd = ms;
  if (opties.rustig) zetTijd(ms);
  const d = new Date(ms);
  k.klok.textContent = klokTijd(d);
  k.dag.textContent = d.toLocaleDateString("nl-NL", { timeZone: "Europe/Amsterdam", weekday: "short", day: "numeric", month: "short" }).replaceAll(".", "");
  k.schuif.setAttribute("aria-valuetext", klokTijd(d));
}

// ---------------------------------------------------------------------------
// Open en dicht
// ---------------------------------------------------------------------------

/** Waar de lens zit: op een telefoon boven het blaadje, op een breed scherm ernaast. */
function meet() {
  const { width: B, height: H } = blad.getBoundingClientRect();
  const breed = B > H * 1.15 && B > 700;
  blad.classList.toggle("breed", breed);
  const onder = blad.querySelector(".kijker-blad").getBoundingClientRect();
  const kop = blad.querySelector(".kijker-kop").getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, B > 1000 ? 1.5 : 2.5);
  Object.assign(k, { B, H, dpr });
  if (breed) {
    const links = onder.right + 24;
    k.R = Math.min(H / 2 - 26, (B - links) / 2 - 24);
    k.cx = (links + B) / 2;
    k.cy = H / 2;
  } else {
    const [van, tot] = [kop.bottom + 8, onder.top - 8];
    k.R = Math.max(150, (tot - van) / 2 + 4);
    k.cx = B / 2;
    k.cy = (van + tot) / 2;
  }
  for (const d of [k.doek, k.vast, k.grond]) (d.width = Math.round(B * dpr)), (d.height = Math.round(H * dpr));
  k.melk.width = Math.ceil(B / MELK);
  k.melk.height = Math.ceil(H / MELK);
  for (const [naam, waarde] of [["--cx", k.cx], ["--cy", k.cy], ["--r", k.R]]) blad.style.setProperty(naam, `${waarde}px`);
  k.vuil = true;
}

export const kijkerOpen = () => Boolean(blad);

export function sluitKijker() {
  if (!blad) return;
  const weg = blad;
  laatsteKijk = { az: k.az, alt: k.alt };
  blad = null;
  k = null;
  cancelAnimationFrame(beeldje);
  removeEventListener("resize", meet);
  weg.classList.add("weg");
  setTimeout(() => weg.remove(), opties.rustig ? 0 : 260);
  terugNaar?.focus?.({ preventScroll: true });
  opties.dicht?.();
}

export async function openKijker(nieuw) {
  await laadRekenen();
  opties = nieuw;
  terugNaar = document.activeElement;
  blad?.remove();
  cancelAnimationFrame(beeldje);

  blad = el("section", "kijker");
  blad.setAttribute("role", "dialog");
  blad.setAttribute("aria-modal", "true");
  blad.setAttribute("aria-label", "Sterrenkijker");
  const doek = el("canvas", "kijker-lucht");
  doek.tabIndex = 0;
  doek.setAttribute("role", "img");
  doek.setAttribute("aria-label", "De sterrenhemel. Sleep, of gebruik de pijltjes en plus en min.");
  const [dag, klok] = [el("span"), el("time")];
  const kalender = knop("kijker-knop", "", "Kalender");
  const dicht = knop("kijker-dicht", "Weg bij de sterrenkijker", '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>');
  const erbij = knop("", "Dichterbij", '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3v12M3 9h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
  const eraf = knop("", "Verder weg", '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>');
  const [titel, tekst, rij, schuif] = [el("h3"), el("p"), el("div", "kijker-rij"), el("input")];
  rij.setAttribute("role", "group");
  rij.setAttribute("aria-label", "Nu boven de horizon");
  const praat = el("div", "kijker-tekst", titel, tekst);
  praat.setAttribute("aria-live", "polite");
  schuif.type = "range";
  schuif.setAttribute("aria-label", "Tijd");

  const [begin, eind, start, overdag] = nachtVan(+opties.klok());
  Object.assign(schuif, { min: 0, max: Math.round((eind - begin) / STAP), step: 1 });
  schuif.value = Math.round((start - begin) / STAP);

  blad.append(
    doek,
    el("div", "kijker-buis"),
    el("header", "kijker-kop", el("div", "kijker-bord", el("h2", "", "Sterrenkijker"), el("p", "", dag, klok)), kalender, dicht),
    el("div", "kijker-zoom", erbij, eraf),
    el("div", "kijker-blad", praat, rij, el("div", "kijker-tijd", el("span", "", klokTijd(new Date(begin))), schuif, el("span", "", klokTijd(new Date(eind))))),
  );
  document.body.append(blad);

  k = {
    doek, c: doek.getContext("2d"), vast: document.createElement("canvas"), grond: document.createElement("canvas"), melk: document.createElement("canvas"),
    titel, tekst, rij, schuif, dag, klok, overdag, az: 180, alt: 38, zoom: 1, vaart: [0, 0], vingers: new Map(), twinkel: [], bezet: [], gekozen: null, doel: false, volgt: false, doelZoom: 1, sinds: 0, vorige: 0,
  };
  zetKlok(start);
  zetTijd(start);
  vulRij();
  vertel();
  meet();
  // De vorige keer bleef je ergens hangen, anders naar het mooiste wat er nu staat
  if (laatsteKijk) Object.assign(k, laatsteKijk);
  else {
    const mooiste = beelden.map((b) => ({ b, h: hoekVan(b) })).find(({ h }) => h[1] > 26 && h[0] > 90 && h[0] < 270);
    if (mooiste) [k.az, k.alt] = [mooiste.h[0], klem(mooiste.h[1], 24, 60)];
  }

  bedien(doek);
  erbij.addEventListener("click", () => (losLaten(), zoomNaar(k.zoom * 1.4)));
  eraf.addEventListener("click", () => (losLaten(), zoomNaar(k.zoom / 1.4)));
  dicht.addEventListener("click", sluitKijker);
  kalender.addEventListener("click", () => {
    const { kalender: ga } = opties;
    sluitKijker();
    ga();
  });
  schuif.addEventListener("input", () => {
    zetKlok(begin + schuif.value * STAP);
    k.overdag = false;
    k.geschoven = true;
    vertel();
  });
  schuif.addEventListener("change", () => {
    if (k.toon !== k.tijd) zetTijd(k.tijd);
    k.doel = k.volgt;
    vulRij();
    vertel();
  });
  // Binnen het venster blijven met Tab
  blad.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const alle = [...blad.querySelectorAll("canvas[tabindex], button, input")];
    const [eerste, laatste] = [alle[0], alle.at(-1)];
    if (e.shiftKey && document.activeElement === eerste) e.preventDefault(), laatste.focus();
    else if (!e.shiftKey && document.activeElement === laatste) e.preventDefault(), eerste.focus();
  });
  addEventListener("resize", meet);
  doek.focus({ preventScroll: true });
  beeldje = requestAnimationFrame(draaiLus);
}
