// Nog meer gebouwen voor plannen, allemaal op gewoon formaat: het gebouw is zelf waar je heen gaat.
// Zie plekken.js voor de grote reizen, en reserve.js voor hoe een plan zijn gebouw krijgt.

import { meng, toeval, tussen } from "./papier.js?v=3";
import { deur } from "./gebouwen.js?v=8";

const WIT = "#f5f0e4";
const ROND = Math.PI * 2;

/** Een rond raam. Het lamplicht erin tekent `rondLicht`, want ramen uit papier.js zijn alleen van boven rond. */
function rondRaam(p, x, y, r, { kozijn = WIT, glas = "#54707c", kruis = true } = {}) {
  p.bol(kozijn, x, y, r + 1.8, { diep: 0.7 });
  p.bol(glas, x, y, r, { diep: 0, rand: 0 });
  p.vorm("rgba(255,255,255,0.24)", (c) => c.ellipse(x - r * 0.34, y - r * 0.38, r * 0.34, r * 0.2, -0.7, 0, 7), { diep: 0, rand: 0 });
  if (kruis) p.lijn(kozijn, 1, [[x, y - r], [x, y + r]], { rond: false }), p.lijn(kozijn, 1, [[x - r, y], [x + r, y]], { rond: false });
}

function rondLicht(c, ramen, { nacht, gloei, uur }, kleur = "#ffd07a") {
  if (nacht < 0.08 || (uur > 1.2 && uur < 6.5)) return;
  for (const [x, y, r] of ramen) {
    c.globalAlpha = Math.min(1, nacht * 1.4) * 0.94;
    c.fillStyle = kleur;
    c.beginPath();
    c.arc(x, y, r, 0, ROND);
    c.fill();
    c.globalAlpha = 1;
    gloei(kleur, x, y, r * 2.6, nacht * 0.26);
  }
}

// ---------------------------------------------------------------------------
// Eten
// ---------------------------------------------------------------------------

const sushi = {
  naam: "Sushihuis", breed: 128, hoog: 104,
  zoek: /sushi|maki|nigiri|japanner/,
  teken(p) {
    // Een makirol waar je in kunt
    p.vorm("#1f2b28", (c) => { c.moveTo(6, -60); c.lineTo(6, -5); c.quadraticCurveTo(46, 5, 86, -5); c.lineTo(86, -60); c.closePath(); }, { diep: 1.5 });
    for (let i = 0; i < 9; i++) p.lijn("rgba(120,160,140,0.16)", 1, [[11 + i * 9, -56], [11.6 + i * 9, -4]]);
    p.vorm("#1f2b28", (c) => c.ellipse(46, -61, 40, 14, 0, 0, 7), { diep: 0.6 });
    p.vorm("#fbf8ef", (c) => c.ellipse(46, -62.4, 36.6, 12, 0, 0, 7), { diep: 0.3 });
    const r = toeval("rijst");
    for (let i = 0; i < 90; i++) {
      const [a, s] = [r() * ROND, 0.45 + r() * 0.5];
      p.vorm(r() < 0.5 ? "#ffffff" : "#ebe6d6", (c) => c.ellipse(46 + Math.cos(a) * 35 * s, -62.4 + Math.sin(a) * 11 * s, 2, 1.1, a, 0, 7), { diep: 0.15, rand: 0 });
    }
    p.vorm("#f0835a", (c) => c.ellipse(38, -63, 11, 5, -0.2, 0, 7), { diep: 0.5 });
    p.lijn("#fbd3be", 1.1, [[30, -62], [46, -65]]);
    p.vorm("#8fbf6a", (c) => c.ellipse(56, -61.4, 7, 4.2, 0.2, 0, 7), { diep: 0.5 });
    p.sneeuw([[14, -68], [46, -74], [78, -68]], 3);
    // Stokjes
    p.lijn("#b8562f", 3, [[56, -58], [112, -102]], { diep: 1 });
    p.lijn("#b8562f", 3, [[48, -64], [104, -106]], { diep: 1 });
    // Zalmnigiri als bijkeuken
    p.vorm("#fbf8ef", (c) => { c.moveTo(82, 0); c.quadraticCurveTo(78, -20, 92, -23); c.lineTo(114, -23); c.quadraticCurveTo(128, -20, 125, 0); c.closePath(); }, { diep: 1.2 });
    p.vorm("#f0835a", (c) => { c.moveTo(78, -16); c.quadraticCurveTo(82, -36, 104, -36); c.quadraticCurveTo(126, -36, 129, -16); c.quadraticCurveTo(104, -25, 78, -16); }, { diep: 1.1 });
    for (const x of [88, 98, 108, 118]) p.lijn("#fbd3be", 1.5, [[x - 3, -21 - Math.abs(x - 104) * -0.05], [x + 2, -33 + Math.abs(x - 104) * 0.14]]);
    p.blok("#1f2b28", 99, -37, 9, 37, { diep: 0.6 });
    p.raam(86, -15, 9, 9, { kolommen: 1, rijen: 1, boog: 4 });
    p.raam(112, -15, 9, 9, { kolommen: 1, rijen: 1, boog: 4 });
    // Ingang met doek
    p.blok("#3a2a22", 32, -30, 28, 30, { diep: 0.5 });
    p.vel.ramen.push({ x: 33, y: -29, w: 26, h: 28, kolommen: 1, rijen: 1, boog: 0, zacht: 0.55, kleur: "#ffcf7a", zaad: 0.03 });
    p.onthoud(p.vel.ramen.at(-1)); // de doeken hangen voor het licht
    for (let i = 0; i < 3; i++) p.vorm("#b8332a", (c) => { c.moveTo(32 + i * 9.4, -31); c.lineTo(41 + i * 9.4, -31); c.lineTo(40.6 + i * 9.4, -17); c.lineTo(32.4 + i * 9.4, -17.6); c.closePath(); }, { diep: 0.5 });
    p.blok(WIT, 26, -44, 40, 11, { rond: 1, diep: 0.9 });
    p.tekst("SUSHI", 46, -35.6, { maat: 9, kleur: "#b8332a", dik: 800 });
    for (const x of [15, 70]) p.raam(x, -34, 9, 14, { kolommen: 2, rijen: 2 });
  },
};

const PIZZARAMEN = [[56, -88, 6.4], [42, -62, 7], [70, -64, 7], [55, -44, 5.6]];
const pizza = {
  naam: "Pizzapunt", breed: 114, hoog: 126,
  zoek: /pizza|calzone/,
  teken(p) {
    const r = toeval("pizza");
    p.blok("#b5654a", 14, -34, 84, 34, { diep: 1.3 });
    p.stenen(15, -32, 82, 30, r, "rgba(255,235,215,0.2)", 34);
    // De punt is het dak
    p.vorm("#d9a254", (c) => { c.moveTo(56, -124); c.lineTo(112, -36); c.lineTo(0, -36); c.closePath(); }, { diep: 1.5 });
    p.vorm("#f4c455", (c) => {
      c.moveTo(56, -120);
      c.lineTo(105, -40);
      for (const [x, d] of [[96, 26], [84, 36], [70, 24], [56, 34], [40, 25], [26, 37], [14, 28]]) c.quadraticCurveTo(x + 7, -36, x + 3.4, -d), c.quadraticCurveTo(x, -d + 4, x - 3.4, -d), c.quadraticCurveTo(x - 6, -36, x - 7, -38);
      c.closePath();
    }, { diep: 0.7 });
    p.vorm("#d1542f", (c) => { c.moveTo(56, -120); c.lineTo(60, -113); c.quadraticCurveTo(56, -109, 52, -113); c.closePath(); }, { diep: 0, rand: 0 });
    for (const [x, y, s] of PIZZARAMEN) rondRaam(p, x, y, s, { kozijn: "#b8332a" });
    for (let i = 0; i < 9; i++) {
      const [x, y] = [[56, -102], [30, -48], [84, -47], [58, -74], [50, -54], [82, -56], [28, -60], [64, -52], [47, -78]][i];
      if (i % 2) p.vorm("#4f8f4a", (c) => c.ellipse(x, y, 4, 1.8, i, 0, 7), { diep: 0.4 });
      else p.bol("#2b2430", x, y, 2.4, { diep: 0.4 }), p.bol("#f4c455", x, y, 1, { diep: 0, rand: 0 });
    }
    p.vorm("#c98a3f", (c) => { c.moveTo(-4, -34); c.quadraticCurveTo(-6, -43, 6, -42); c.quadraticCurveTo(56, -36, 106, -42); c.quadraticCurveTo(118, -43, 116, -34); c.quadraticCurveTo(114, -28, 104, -30); c.quadraticCurveTo(56, -25, 8, -30); c.quadraticCurveTo(-2, -28, -4, -34); }, { diep: 1.2 });
    for (const x of [16, 38, 74, 96]) p.vorm("rgba(110,58,16,0.35)", (c) => c.ellipse(x, -35.6 + Math.abs(x - 56) * -0.03, 5, 2, 0, 0, 7), { diep: 0, rand: 0 });
    p.sneeuw([[34, -86], [56, -124], [78, -86]], 4);
    deur(p, 48, 22, "#3f7a4a", { stoep: false, w: 16 });
    p.raam(20, -23, 18, 15, { kolommen: 2, rijen: 1 });
    p.raam(75, -23, 18, 15, { kolommen: 2, rijen: 1 });
  },
  leef: (c, o) => rondLicht(c, PIZZARAMEN, o),
};

const PANRAMEN = [[34, -31, 6], [88, -31, 6], [36, -54, 5], [86, -54, 5]];
const pannenkoek = {
  naam: "Pannenkoekenhuis", breed: 128, hoog: 112,
  zoek: /pannenkoek|poffer|wafel|ontbijt|brunch/,
  teken(p) {
    p.vorm("#e9eef0", (c) => c.ellipse(61, -3, 62, 5.4, 0, 0, 7), { diep: 1.2 });
    p.vorm("#cfd8dc", (c) => c.ellipse(61, -4, 48, 3, 0, 0, 7), { diep: 0, rand: 0 });
    const r = toeval("beslag");
    for (let i = 0; i < 9; i++) {
      const [b, dx] = [46 - (i % 3) * 1.4, (r() - 0.5) * 5];
      const y = -8 - i * 8.6;
      p.vorm(i % 2 ? "#e2b06a" : "#d99f55", (c) => c.roundRect(61 - b + dx, y - 8, b * 2, 9, 4.4), { diep: 0.8 });
      p.vorm("#b8742f", (c) => c.roundRect(61 - b + 3 + dx, y - 8.4, b * 2 - 6, 3, 1.5), { diep: 0, rand: 0 });
    }
    p.vorm("#c98a40", (c) => c.ellipse(61, -86, 44, 8, 0, 0, 7), { diep: 0.6 });
    // Stroop
    p.vorm("#8a3d14", (c) => {
      c.moveTo(24, -87);
      c.quadraticCurveTo(61, -97, 98, -87);
      for (const [x, d] of [[94, 60], [80, 74], [66, 66], [52, 48 + 24], [40, 58], [28, 72]]) c.quadraticCurveTo(x + 7, -80, x + 4, -d), c.quadraticCurveTo(x, -d + 6, x - 4, -d), c.quadraticCurveTo(x - 6, -80, x - 7, -82);
      c.closePath();
    }, { diep: 0.8, rand: 0.45 });
    p.veel("#ffe38a", [[50, -91], [70, -92], [74, -99], [54, -99]], { diep: 0.8 });
    p.veel("#f3cf62", [[50, -91], [70, -92], [70, -86], [50, -85]], { diep: 0.3 });
    for (const [x, y] of [[84, -93], [40, -93]]) p.vorm("#d3392f", (c) => { c.moveTo(x - 6, y - 4); c.quadraticCurveTo(x, y - 9, x + 6, y - 4); c.quadraticCurveTo(x + 5, y + 4, x, y + 7); c.quadraticCurveTo(x - 5, y + 4, x - 6, y - 4); }, { diep: 0.8 }), p.veel("#4f8f4a", [[x - 5, y - 6], [x, y - 10], [x + 5, y - 6], [x, y - 4]], { diep: 0.3 });
    p.sneeuw([[24, -89], [48, -93], [98, -89]], 3);
    for (const q of PANRAMEN) rondRaam(p, ...q);
    deur(p, 52, 26, "#8a3d14", { stoep: false, w: 18 });
    // Een vork als lantaarn
    p.lijn("#c5ccd2", 3.4, [[121, 0], [121, -58]], { diep: 0.9 });
    p.vorm("#c5ccd2", (c) => { c.moveTo(114, -72); c.quadraticCurveTo(114, -56, 121, -56); c.quadraticCurveTo(128, -56, 128, -72); c.closePath(); }, { diep: 0.6 });
    for (const x of [115.4, 119.2, 122.8, 126.6]) p.lijn("#c5ccd2", 2, [[x, -70], [x, -86]], { diep: 0.4 });
  },
  leef: (c, o) => rondLicht(c, PANRAMEN, o),
};

const ijs = {
  naam: "IJssalon", breed: 92, hoog: 150,
  zoek: /ijsje|ijssalon|gelato|softijs|\bijs\b/,
  teken(p) {
    const { c } = p;
    const bol = (x, y, r, kleur, zaad) => {
      p.vorm(kleur, (k) => {
        k.moveTo(x - r, y);
        k.arc(x, y, r, Math.PI, 0);
        for (let i = 0; i < 5; i++) k.quadraticCurveTo(x + r - i * r * 0.4 - r * 0.2, y + 9 - (i % 2) * 3, x + r - (i + 1) * r * 0.4, y + 1);
        k.closePath();
      }, { diep: 1.2 });
      const t = toeval(zaad);
      for (let i = 0; i < 16; i++) p.vorm(t() < 0.5 ? "rgba(255,255,255,0.4)" : "rgba(80,30,20,0.18)", (k) => k.ellipse(x + (t() - 0.5) * r * 1.4, y - t() * r * 0.76, 1.8, 1, t() * 3, 0, 7), { diep: 0, rand: 0 });
    };
    // Wafel en stokje steken erachter uit
    p.c.save();
    p.c.translate(66, -112);
    p.c.rotate(0.36);
    p.blok("#d9a254", -5, -34, 10, 40, { rond: 2, diep: 0.9 });
    for (let i = 0; i < 6; i++) p.lijn("rgba(120,66,20,0.4)", 0.8, [[-5, -30 + i * 6], [5, -27 + i * 6]]);
    p.c.restore();
    bol(46, -104, 23, "#f3a9b8", "aardbei");
    bol(46, -82, 29, "#f8ecc8", "vanille");
    p.bol("#c22f3a", 38, -130, 6, { diep: 0.8 });
    p.bol("rgba(255,255,255,0.6)", 36, -132, 1.6, { diep: 0, rand: 0 });
    p.lijn("#4f7f3a", 1.3, [[39, -135], [44, -143]]);
    bol(46, -64, 34, "#8d5a3c", "choco");
    p.sneeuw([[28, -120], [46, -127], [62, -120]], 3);
    // Het hoorntje is het huis
    const hoorn = (k) => { k.moveTo(8, -62); k.lineTo(84, -62); k.lineTo(71, 0); k.lineTo(21, 0); k.closePath(); };
    p.vorm("#d99f4e", hoorn, { diep: 1.5 });
    c.save();
    c.beginPath();
    hoorn(c);
    c.clip();
    for (let i = -6; i < 14; i++) p.lijn("rgba(130,74,22,0.45)", 1.3, [[i * 11, -62], [i * 11 + 32, 0]]), p.lijn("rgba(130,74,22,0.45)", 1.3, [[i * 11, 0], [i * 11 + 32, -62]]);
    c.restore();
    p.vorm("#e6b362", (k) => k.roundRect(3, -66, 86, 10, 4), { diep: 1 });
    p.blok(WIT, 22, -50, 48, 12, { rond: 2, diep: 0.9 });
    p.tekst("IJSSALON", 46, -41, { maat: 8.4, kleur: "#b03a48", dik: 800 });
    deur(p, 38, 24, "#b03a48", { stoep: false, w: 16 });
    p.raam(23, -28, 10, 14, { kolommen: 1, rijen: 2 });
    p.raam(59, -28, 10, 14, { kolommen: 1, rijen: 2 });
  },
};

// ---------------------------------------------------------------------------
// Doen
// ---------------------------------------------------------------------------

const VACHT = "#8a7766";
const STREEP = "#453a33";
const katten = {
  naam: "Kattencafé", breed: 116, hoog: 108,
  zoek: /katten|kattencaf|\bkat\b|\bpoes/,
  teken(p) {
    const { c } = p;
    // Een staart die van achter het huis omhoog krult
    const krul = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [88 + Math.sin(u * 4.6) * 15 + u * 24, -6 - u * 58]; });
    p.lijn(VACHT, 11, krul, { diep: 1 });
    for (const i of [6, 10, 14, 18, 22]) {
      const [[x, y], [a, b]] = [krul[i], krul[i + 1]];
      const l = Math.hypot(a - x, b - y) / 5;
      p.lijn(STREEP, 2.6, [[x - (b - y) / l, y + (a - x) / l], [x + (b - y) / l, y - (a - x) / l]]);
    }
    // Oren op het dak
    for (const [k, x] of [[-1, 22], [1, 74]]) {
      p.veel(VACHT, [[x - 18, -74], [x + k * 6, -106], [x + 18, -74]], { diep: 1.2 });
      p.veel("#d9a493", [[x - 9, -76], [x + k * 4.6, -96], [x + 9, -76]], { diep: 0, rand: 0 });
    }
    p.vorm(VACHT, (k) => { k.moveTo(2, 0); k.lineTo(2, -62); k.quadraticCurveTo(2, -82, 24, -82); k.lineTo(72, -82); k.quadraticCurveTo(94, -82, 94, -62); k.lineTo(94, 0); k.closePath(); }, { diep: 1.5 });
    for (const x of [34, 43, 53, 62]) p.lijn(STREEP, 3, [[x, -81], [x + (x < 48 ? 1.6 : -1.6), -68]]);
    for (const [y, l] of [[-34, 13], [-24, 15], [-14, 12]]) p.lijn(STREEP, 3, [[3, y], [3 + l, y + 1]]), p.lijn(STREEP, 3, [[93, y], [93 - l, y + 1]]);
    // Witte bles en snoet
    p.vorm("#faf5ec", (k) => { k.moveTo(44, -80); k.lineTo(52, -80); k.quadraticCurveTo(53, -60, 66, -46); k.quadraticCurveTo(76, -30, 62, -28); k.lineTo(34, -28); k.quadraticCurveTo(20, -30, 30, -46); k.quadraticCurveTo(43, -60, 44, -80); }, { diep: 0.4 });
    for (const x of [24, 72]) {
      p.vorm("#c3cc7a", (k) => k.ellipse(x, -56, 11, 9.4, 0, 0, 7), { diep: 0.7 });
      p.vorm("#1d1a1c", (k) => k.ellipse(x, -56, 3.4, 8.4, 0, 0, 7), { diep: 0, rand: 0 });
      p.bol("rgba(255,255,255,0.85)", x - 3.4, -59.6, 1.7, { diep: 0, rand: 0 });
    }
    p.veel("#d98a80", [[42.6, -46], [53.4, -46], [48, -39.6]], { diep: 0.5 });
    p.lijn("#7c6a5c", 1.3, [[48, -40], [48, -36], [42, -33]]);
    p.lijn("#7c6a5c", 1.3, [[48, -36], [54, -33]]);
    for (const k of [-1, 1]) for (const y of [-42, -37.6, -33]) p.lijn("rgba(255,255,255,0.85)", 0.9, [[48 + k * 16, y], [48 + k * 44, y + (y + 38) * 1]]);
    // Deur met luikje, en pootjes naast de stoep
    deur(p, 39, 24, "#b5623c", { stoep: false, w: 18 });
    p.vorm("#5a3220", (k) => { k.moveTo(44.6, -1); k.lineTo(44.6, -5.4); k.arc(48, -5.4, 3.4, Math.PI, 0); k.lineTo(51.4, -1); k.closePath(); }, { diep: 0, rand: 0 });
    for (const x of [16, 68]) p.vorm("#faf5ec", (k) => k.roundRect(x, -9, 16, 11, 5), { diep: 0.8 }), p.lijn("rgba(90,70,60,0.5)", 1, [[x + 5.4, -4], [x + 5.4, 1]]), p.lijn("rgba(90,70,60,0.5)", 1, [[x + 10.6, -4], [x + 10.6, 1]]);
    p.sneeuw([[6, -76], [20, -82], [76, -82], [90, -76]], 4);
  },
  leef(c, { t, nacht, gloei, stil }) {
    // Af en toe knippert hij, en 's avonds lichten zijn ogen op
    const dicht = !stil && t % 7000 < 190;
    for (const x of [24, 72]) {
      if (dicht) {
        c.fillStyle = meng(VACHT, "#1a2147", nacht * 0.55);
        c.beginPath();
        c.ellipse(x, -56, 12, 10.4, 0, 0, ROND);
        c.fill();
        c.strokeStyle = meng(STREEP, "#141a3a", nacht * 0.5);
        c.lineWidth = 2;
        c.beginPath();
        c.arc(x, -62, 10, 0.5, Math.PI - 0.5);
        c.stroke();
      } else if (nacht > 0.08) {
        c.globalAlpha = nacht * 0.85;
        c.fillStyle = "#dff07a";
        c.beginPath();
        c.ellipse(x, -56, 11, 9.4, 0, 0, ROND);
        c.fill();
        c.fillStyle = "#1d1a1c";
        c.beginPath();
        c.ellipse(x, -56, 5.4, 8.6, 0, 0, ROND);
        c.fill();
        c.globalAlpha = 1;
        gloei("#c9f07a", x, -56, 24, nacht * 0.4);
      }
    }
  },
};

const steentjes = {
  naam: "Huis van bouwsteentjes", breed: 126, hoog: 124,
  zoek: /\blego|bouwsteen|steentjes/,
  teken(p) {
    const K = { r: "#c8372c", b: "#2f6fb8", g: "#4c9a4a", y: "#efbd2f", w: "#f1efe8", o: "#e2762c" };
    const [bx, by] = [9, 10.4];
    /** Een steen van n noppen breed; de bovenste rij laat zijn noppen zien. */
    const steen = (kol, rij, n, kleur, nop = false) => {
      const [x, y] = [6 + kol * bx, -(rij + 1) * by];
      if (nop) for (let i = 0; i < n; i++) p.blok(kleur, x + i * bx + 2, y - 3, 5, 4, { rond: 1, diep: 0.4 });
      p.blok(kleur, x, y, n * bx, by, { diep: 0.7, rand: 0.45 });
    };
    p.blok("#4c9a4a", 0, -4, 98, 4, { diep: 0.9 });
    const rijen = [[[2, "r"], [3, "y"], [0], [3, "b"], [2, "r"]], [[3, "b"], [2, "r"], [0], [2, "y"], [3, "g"]], [[2, "y"], [3, "g"], [0], [3, "r"], [2, "b"]], [[4, "r"], [3, "b"], [3, "y"]], [[2, "g"], [0, 2], [2, "y"], [0, 2], [2, "r"]], [[2, "b"], [0, 2], [2, "r"], [0, 2], [2, "y"]], [[3, "y"], [4, "b"], [3, "g"]]];
    p.blok("#3a3f4b", 6, -7 * by, 90, 7 * by, { diep: 1.4 });
    rijen.forEach((rij, i) => {
      let kol = 0;
      for (const [n, k] of rij) {
        if (typeof k === "string") steen(kol, i, n, K[k]);
        kol += n || (typeof k === "number" ? k : 0);
      }
    });
    for (const x of [24, 60]) p.raam(x + 1, -6 * by + 1.4, 16, 2 * by - 3, { kolommen: 2, rijen: 2 });
    deur(p, 44, 24, K.r, { stoep: false, w: 14 });
    // Dak van schuine stenen
    for (let i = 0; i < 4; i++) {
      const [l, n] = [i, 10 - i * 2];
      const y = -(7 + i) * by;
      p.veel(K.r, [[6 + l * bx - (i ? 0 : 5), y], [6 + (l + 1) * bx, y - by], [6 + (l + n - 1) * bx, y - by], [6 + (l + n) * bx + (i ? 0 : 5), y]], { diep: 1 });
    }
    for (let i = 0; i < 2; i++) p.blok(K.r, 44 + i * 9, -11 * by - 3, 5, 4, { rond: 1, diep: 0.4 });
    p.sneeuw([[10, -8 * by], [40, -11 * by]], 4);
    p.sneeuw([[62, -11 * by], [92, -8 * by]], 4);
    // Kraantje met de laatste steen
    p.blok("#efbd2f", 106, -112, 6, 112, { diep: 1 });
    for (let i = 0; i < 13; i++) p.lijn("rgba(90,60,0,0.4)", 0.9, [[106, -4 - i * 8.4], [112, -10 - i * 8.4]]);
    p.blok("#efbd2f", 72, -116, 52, 5, { diep: 1 });
    p.blok("#3a3f4b", 116, -114, 9, 10, { diep: 0.7 });
    p.lijn("#3a3f4b", 0.9, [[78, -111], [78, -103]]);
  },
  schets: ({ c }) => hangSteen(c, 0, (k) => k),
  leef: (c, { t, stil, licht }) => hangSteen(c, stil ? 0 : Math.sin(t / 1500) * 0.1, licht),
};

/** De steen die nog aan de kraan hangt, een beetje schommelend. */
function hangSteen(c, hoek, licht) {
  c.save();
  c.translate(78, -112);
  c.rotate(hoek);
  c.strokeStyle = licht("#3a3f4b");
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, 11);
  c.stroke();
  c.fillStyle = licht("#2f6fb8");
  c.fillRect(-7, 11, 5, 3);
  c.fillRect(2, 11, 5, 3);
  c.fillRect(-9, 13.4, 18, 8);
  c.fillStyle = "rgba(255,255,255,0.3)";
  c.fillRect(-9, 13.4, 18, 1.2);
  c.restore();
}

const pool = {
  naam: "Poolcafé", breed: 134, hoog: 108,
  zoek: /\bpool(en|avond|tafel)?\b|poolcaf|snooker|biljart|\bdart/,
  teken(p) {
    // De acht is het café, en hij ligt op het laken
    p.bol("#1c1d23", 60, -60, 45, { diep: 1.7 });
    p.vorm("rgba(255,255,255,0.2)", (c) => c.ellipse(40, -86, 13, 7, -0.7, 0, 7), { diep: 0, rand: 0 });
    p.bol("#fbf8ef", 60, -68, 20, { diep: 0.7 });
    p.tekst("8", 60, -56, { maat: 34, kleur: "#1c1d23", dik: 800 });
    p.sneeuw([[34, -96], [60, -105], [86, -96]], 4);
    p.raam(24, -44, 12, 13, { kolommen: 2, rijen: 2, boog: 5 });
    p.raam(84, -44, 12, 13, { kolommen: 2, rijen: 2, boog: 5 });
    // De tafel
    p.blok("#7a4527", 0, -20, 128, 13, { rond: 2, diep: 1.3 });
    p.blok("#2f8a5a", 6, -24, 116, 6, { diep: 0.7 });
    for (const x of [18, 46, 74, 104]) p.veel("#f1e6cc", [[x, -16], [x + 2.4, -13.4], [x, -10.8], [x - 2.4, -13.4]], { diep: 0.2 });
    for (const x of [8, 108]) p.veel("#5d321a", [[x, -8], [x + 12, -8], [x + 10, 0], [x + 2, 0]], { diep: 0.8 });
    deur(p, 51, 23, "#a82a34", { stoep: false, w: 18 });
    for (const [x, y, k, streep] of [[106, -30, "#efbd2f"], [117.6, -30, "#c8372c", 1], [111.6, -40, "#2f6fb8"], [14, -30, "#fbf8ef"]]) {
      p.bol(streep ? "#fbf8ef" : k, x, y, 6, { diep: 0.8 });
      if (streep) p.vorm(k, (c) => { c.moveTo(x - 5.6, y - 2.4); c.quadraticCurveTo(x, y - 4.6, x + 5.6, y - 2.4); c.lineTo(x + 5.6, y + 2.4); c.quadraticCurveTo(x, y + 4.6, x - 5.6, y + 2.4); c.closePath(); }, { diep: 0, rand: 0 });
      p.bol("rgba(255,255,255,0.55)", x - 2, y - 2.4, 1.4, { diep: 0, rand: 0 });
    }
    p.lijn("#c98f4c", 3, [[132, 0], [104, -100]], { diep: 1 });
    p.lijn("#3a2620", 3.4, [[132, 0], [126, -22]]);
    p.lijn("#4f86b8", 3, [[104.6, -98], [104, -101]]);
  },
};

const boeken = {
  naam: "Boekenhuis", breed: 124, hoog: 122,
  zoek: /boekenwinkel|boekhandel|boekenmarkt|boekenhuis|bieb|bibliotheek|voorlezen/,
  teken(p) {
    const boek = (x, y, b, h, kleur, streep = "#f3e6c4") => {
      p.blok(kleur, x, y - h, b, h, { rond: 2, diep: 1.2 });
      p.blok("#f7f1e2", x + b - 7, y - h + 2.6, 9, h - 5.2, { diep: 0, rand: 0 });
      for (let i = 1; i < 5; i++) p.lijn("rgba(120,100,70,0.28)", 0.5, [[x + b - 7, y - h + 2.6 + (i * (h - 5.2)) / 5], [x + b + 2, y - h + 2.6 + (i * (h - 5.2)) / 5]]);
      for (const k of [6, 11]) p.lijn(streep, 1.4, [[x + k, y - h + 1.4], [x + k, y - 1.4]]);
    };
    boek(4, 0, 110, 34, "#7a2f3a");
    boek(12, -34, 98, 24, "#2f5d6b");
    boek(2, -58, 100, 22, "#c78a3b", "#5a3220");
    // Rechtop: een rijtje op het dak
    [["#4f7f5a", 12, 34, 13], ["#a82a34", 25.4, 29, 10], ["#3d4f86", 35.8, 37, 15]].forEach(([k, x, h, b]) => {
      p.blok(k, x, -80 - h, b, h, { rond: 1.4, diep: 1 });
      p.lijn("#f3e6c4", 1.2, [[x + 2, -80 - h + 5], [x + b - 2, -80 - h + 5]]);
      p.lijn("#f3e6c4", 1.2, [[x + 2, -86], [x + b - 2, -86]]);
      p.sneeuw([[x + 1, -80 - h], [x + b - 1, -80 - h]], 2.8);
    });
    // Een opengeslagen boek als dakje
    p.veel("#8a5a94", [[52, -84], [79, -110], [106, -82], [102, -80], [79, -103], [56, -81]], { diep: 1.2 });
    p.veel("#fbf6ea", [[55, -82], [79, -106], [79, -96], [60, -80]], { diep: 0.6 });
    p.veel("#f1e9d6", [[103, -81], [79, -106], [79, -96], [98, -80]], { diep: 0.6 });
    p.sneeuw([[54, -86], [79, -110], [104, -84]], 3.4);
    p.raam(24, -52, 13, 14, { kolommen: 2, rijen: 2 });
    p.raam(48, -52, 13, 14, { kolommen: 2, rijen: 2 });
    p.raam(72, -52, 13, 14, { kolommen: 2, rijen: 2 });
    p.tekst("LEES IETS", 54, -65, { maat: 11, kleur: "#5a3220", dik: 800 });
    p.raam(20, -26, 22, 17, { kolommen: 3, rijen: 2 });
    p.raam(74, -26, 22, 17, { kolommen: 3, rijen: 2 });
    deur(p, 49, 24, "#e0a52c", { stoep: false, w: 18 });
    // Een boekenlegger hangt eruit
    p.veel("#c8372c", [[94, -36], [101, -36], [101, -12], [97.5, -16], [94, -12]], { diep: 0.7 });
  },
};

const karaoke = {
  naam: "Karaokebar", breed: 96, hoog: 152,
  zoek: /karaoke|zingen|meezing/,
  teken(p) {
    const { c } = p;
    p.vorm("#2a2c38", (k) => { k.moveTo(34, -98); k.lineTo(62, -98); k.lineTo(70, -30); k.lineTo(26, -30); k.closePath(); }, { diep: 1.5 });
    p.lijn("rgba(255,255,255,0.18)", 2.4, [[38, -92], [32, -36]]);
    p.bol("#b9bec9", 48, -118, 28, { diep: 1.6 });
    c.save();
    c.beginPath();
    c.arc(48, -118, 28, 0, 7);
    c.clip();
    c.strokeStyle = "rgba(50,54,70,0.5)";
    c.lineWidth = 1;
    c.beginPath();
    for (let i = -8; i <= 8; i++) c.moveTo(48 + i * 7 - 30, -148), c.lineTo(48 + i * 7 + 30, -88), c.moveTo(48 + i * 7 + 30, -148), c.lineTo(48 + i * 7 - 30, -88);
    c.stroke();
    c.fillStyle = "rgba(20,22,36,0.2)";
    c.beginPath();
    c.ellipse(60, -106, 28, 30, 0, 0, 7);
    c.fill();
    c.restore();
    p.vorm("rgba(255,255,255,0.4)", (k) => k.ellipse(36, -130, 8, 4.4, -0.7, 0, 7), { diep: 0, rand: 0 });
    p.blok("#d9b45a", 18, -102, 60, 9, { rond: 4, diep: 1 });
    p.sneeuw([[28, -138], [48, -146], [68, -138]], 4);
    // Bar eronder
    p.blok("#5b3b6b", 4, -36, 88, 36, { rond: 2, diep: 1.4 });
    p.blok("#3f2850", 1, -40, 94, 6, { diep: 0.8 });
    p.raam(10, -26, 20, 17, { kolommen: 1, rijen: 1 });
    p.raam(66, -26, 20, 17, { kolommen: 1, rijen: 1 });
    Object.assign(p.vel.ramen.at(-1), { kleur: "#ff7ac0" });
    Object.assign(p.vel.ramen.at(-2), { kleur: "#7ac8ff" });
    deur(p, 39, 25, "#d9486a", { stoep: false, w: 18 });
    p.blok("#23202e", 14, -62, 68, 17, { rond: 3, diep: 1.2 });
    p.tekst("KARAOKE", 48, -49, { maat: 12, kleur: "#ffb3dc", dik: 800 });
  },
  leef(c, { t, nacht, gloei, stil }) {
    if (nacht > 0.08) gloei("#ff5fa8", 48, -54, 52, nacht * 0.6), gloei("#6fb8ff", 48, -118, 46, nacht * 0.3);
    if (stil) return;
    // Er wordt gezongen
    for (let i = 0; i < 5; i++) {
      const p = (t / 4200 + i * 0.2) % 1;
      const x = 48 + (i % 2 ? 1 : -1) * (30 + p * 16) + Math.sin(p * 7 + i) * 4;
      const y = tussen(-100, -146, p);
      c.globalAlpha = Math.min(1, p * 6, (1 - p) * 5);
      c.fillStyle = c.strokeStyle = ["#ff7ac0", "#7ac8ff", "#ffd36b", "#a7e87a", "#c69bff"][i];
      c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(x, y, 2.8, 2.1, -0.4, 0, ROND);
      c.fill();
      c.beginPath();
      c.moveTo(x + 2.4, y - 0.6);
      c.lineTo(x + 2.4, y - 10);
      c.quadraticCurveTo(x + 6, y - 8, x + 5.6, y - 4.4);
      c.stroke();
    }
    c.globalAlpha = 1;
  },
};

const hotel = {
  naam: "Beddenhotel", breed: 140, hoog: 104,
  zoek: /hotel|hostel|overnacht|\bb&b\b|logeren|slaapfeest/,
  teken(p) {
    // Het bed is het hotel
    p.vorm("#7a4a2c", (c) => { c.moveTo(0, 0); c.lineTo(0, -82); c.quadraticCurveTo(2, -100, 22, -100); c.quadraticCurveTo(42, -100, 44, -82); c.lineTo(44, 0); c.closePath(); }, { diep: 1.5 });
    p.vorm("#92603a", (c) => { c.moveTo(6, -6); c.lineTo(6, -80); c.quadraticCurveTo(8, -93, 22, -93); c.quadraticCurveTo(36, -93, 38, -80); c.lineTo(38, -6); c.closePath(); }, { diep: 0.4 });
    p.sneeuw([[4, -92], [22, -100], [40, -92]], 4);
    for (const x of [1, 41]) p.bol("#d9b45a", x + 1, -100 + 14, 3.4, { diep: 0.6 });
    p.blok("#7a4a2c", 124, -58, 12, 58, { rond: 2, diep: 1.2 });
    p.bol("#d9b45a", 130, -61, 5, { diep: 0.8 });
    p.blok("#efe8da", 22, -44, 104, 30, { rond: 3, diep: 1 });
    // Kussen en deken van lapjes, met achter elk lapje een kamer
    p.vorm("#fbf8f0", (c) => { c.moveTo(24, -42); c.quadraticCurveTo(18, -62, 32, -62); c.quadraticCurveTo(46, -66, 60, -61); c.quadraticCurveTo(70, -58, 64, -42); c.quadraticCurveTo(44, -37, 24, -42); }, { diep: 1.1 });
    p.lijn("rgba(120,110,100,0.4)", 1, [[30, -56], [36, -52], [34, -47]]);
    p.vorm("#3d5f94", (c) => { c.moveTo(56, -52); c.quadraticCurveTo(80, -60, 100, -54); c.quadraticCurveTo(116, -50, 126, -53); c.lineTo(127, -8); c.quadraticCurveTo(92, -3, 57, -8); c.closePath(); }, { diep: 1.3 });
    const K = ["#c8553d", "#efbd5f", "#5d8a6a", "#e9e2d2", "#8a5a94", "#d98a9a", "#3d7f8f", "#e2762c"];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
      const [x, y] = [61 + k * 16.2, -50 + r * 21 + (k % 2)];
      p.blok(K[(k + r * 5) % 8], x, y, 14, 18, { diep: 0.4 });
      if ((k + r) % 2 === 0 || k === 3) p.raam(x + 3, y + 3.4, 8, 10, { kolommen: 1, rijen: 2 });
    }
    p.blok("#f1ece0", 55, -56, 72, 7, { rond: 3, diep: 0.8 });
    p.blok("#92603a", 22, -15, 104, 9, { diep: 0.9 });
    for (const x of [48, 112]) p.blok("#7a4a2c", x, -8, 8, 8, { diep: 0.6 });
    // Hoofdeinde met ingang en neon
    p.blok("#23262f", 4, -84, 36, 13, { rond: 2, diep: 1 });
    p.tekst("HOTEL", 22, -74, { maat: 9.6, kleur: "#ffe08a", dik: 800 });
    deur(p, 13, 26, "#3d5f94", { stoep: false, w: 18 });
    p.raam(14, -64, 16, 14, { kolommen: 2, rijen: 2, boog: 6 });
    // Pantoffels
    for (const x of [74, 90]) p.vorm("#d98a9a", (c) => { c.moveTo(x, 1); c.quadraticCurveTo(x - 1, -6, x + 5, -6); c.quadraticCurveTo(x + 13, -5, x + 13, 1); c.closePath(); }, { diep: 0.7 }), p.bol("#fbf8f0", x + 9, -5, 2, { diep: 0.3 });
  },
  leef(c, { t, nacht, gloei, stil }) {
    if (nacht < 0.15) return;
    gloei("#ffd36b", 22, -78, 32, nacht * 0.5);
    // 's Nachts slaapt het hotel zelf ook
    c.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const p = stil ? 0.3 + i * 0.2 : (t / 4800 + i / 3) % 1;
      c.globalAlpha = nacht * Math.min(1, p * 5, (1 - p) * 4) * 0.9;
      c.fillStyle = "#dfe6ff";
      c.font = `700 ${9 + p * 13}px Caveat, cursive`;
      c.fillText("z", 50 + p * 26 + Math.sin(p * 7) * 3, -64 - p * 36);
    }
    c.globalAlpha = 1;
    c.textAlign = "start";
  },
};

const sterrenwacht = {
  naam: "Sterrenwacht", breed: 118, hoog: 124,
  zoek: /sterrenwacht|sterren ?kijken|planetarium|telescoop|vallende ster|meteor|noorderlicht/,
  teken(p) {
    const { c } = p;
    p.vorm("#5f8052", (k) => { k.moveTo(-4, 0); k.quadraticCurveTo(18, -22, 58, -22); k.quadraticCurveTo(100, -22, 122, 0); k.closePath(); }, { diep: 1 });
    p.sneeuw([[10, -10], [30, -18]], 3);
    p.sneeuw([[88, -18], [108, -10]], 3);
    p.blok("#e9e2d4", 26, -66, 64, 50, { diep: 1.4 });
    p.blok("#cbbfa8", 22, -70, 72, 6, { diep: 0.9 });
    p.blok("#cbbfa8", 22, -22, 72, 6, { diep: 0.7 });
    // Koepel met een spleet
    const koepel = (k) => { k.arc(58, -70, 35, Math.PI, 0); k.closePath(); };
    p.vorm("#3f5f8c", koepel, { diep: 1.6 });
    c.save();
    c.beginPath();
    koepel(c);
    c.clip();
    const r = toeval("sterrenwacht");
    for (let i = 0; i < 24; i++) p.bol("rgba(255,244,200,0.85)", 25 + r() * 66, -70 - r() * 33, 0.5 + r() * 0.8, { diep: 0, rand: 0 });
    for (const [x, y] of [[36, -78], [43, -86], [34, -90]]) p.bol("#fff4c8", x, y, 1.3, { diep: 0, rand: 0 });
    p.lijn("rgba(255,244,200,0.5)", 0.6, [[36, -78], [43, -86], [34, -90]]);
    p.veel("#141a33", [[62, -70], [72, -70], [86, -108], [70, -108]], { diep: 0, rand: 0 });
    c.restore();
    p.sneeuw([[30, -88], [44, -101], [60, -105]], 4);
    // De kijker steekt eruit
    c.save();
    c.translate(68, -76);
    c.rotate(0.62);
    p.blok("#e4e0d6", -6, -40, 12, 42, { rond: 2, diep: 1.2 });
    p.blok("#caa03a", -7.4, -44, 14.8, 6, { rond: 1.6, diep: 0.8 });
    p.blok("#caa03a", -7, -18, 14, 4, { rond: 1, diep: 0.5 });
    p.vorm("#8fb8dc", (k) => k.ellipse(0, -44.6, 5.6, 1.6, 0, 0, 7), { diep: 0, rand: 0 });
    c.restore();
    for (const x of [33, 71]) p.raam(x, -54, 12, 22, { kolommen: 2, rijen: 3, boog: 6 });
    deur(p, 49, 27, "#3f5f8c", { stoep: false, w: 18 });
    p.blok("#cfc6b6", 44, -16, 28, 4, { diep: 0.6 });
    p.blok("#cfc6b6", 40, -12, 36, 12, { diep: 0.6 });
    p.lijn("rgba(90,80,60,0.3)", 0.8, [[41, -6], [75, -6]]);
  },
  leef(c, { t, nacht, gloei, stil }) {
    if (nacht < 0.2) return;
    gloei("#8fb8ff", 95, -114, 26, nacht * 0.35);
    // Eens in de zoveel tijd een vallende ster, precies waar hij naar kijkt
    const p = (t % 13000) / 900;
    if (stil || p > 1) return;
    const [x, y] = [tussen(168, 112, p), tussen(-190, -140, p)];
    const staart = c.createLinearGradient(x, y, x + 30, y - 27);
    staart.addColorStop(0, `rgba(255,255,240,${nacht * Math.sin(p * Math.PI)})`);
    staart.addColorStop(1, "rgba(255,255,240,0)");
    c.strokeStyle = staart;
    c.lineWidth = 1.5;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 30, y - 27);
    c.stroke();
  },
};

const BALGATEN = [[84, -48, 5], [96, -52, 5], [92, -38, 5.6]];
const bowling = {
  naam: "Bowlingbaan", breed: 130, hoog: 138,
  zoek: /\bbowl(en|ing)/,
  teken(p) {
    const { c } = p;
    // Pinnen achter, kegel als toren
    const pin = (x, h, kleur = "#fbf8ef", diep = 1.4) => {
      const s = h / 130;
      const vorm = (k) => {
        k.moveTo(x - 15 * s, 0);
        k.bezierCurveTo(x - 30 * s, -40 * s, x - 22 * s, -62 * s, x - 11 * s, -84 * s);
        k.bezierCurveTo(x - 7 * s, -96 * s, x - 14 * s, -106 * s, x - 13 * s, -116 * s);
        k.bezierCurveTo(x - 12 * s, -132 * s, x + 12 * s, -132 * s, x + 13 * s, -116 * s);
        k.bezierCurveTo(x + 14 * s, -106 * s, x + 7 * s, -96 * s, x + 11 * s, -84 * s);
        k.bezierCurveTo(x + 22 * s, -62 * s, x + 30 * s, -40 * s, x + 15 * s, 0);
        k.closePath();
      };
      p.vorm(kleur, vorm, { diep });
      c.save();
      c.beginPath();
      vorm(c);
      c.clip();
      for (const y of [-94, -86]) p.blok("#c8372c", x - 30 * s, y * s, 60 * s, 4.4 * s, { diep: 0, rand: 0 });
      c.fillStyle = "rgba(60,50,70,0.1)";
      c.fillRect(x + 6 * s, -130 * s, 30 * s, 130 * s);
      c.restore();
    };
    pin(62, 74, "#e9e4d8", 0.8);
    pin(110, 70, "#e9e4d8", 0.8);
    pin(32, 130);
    p.sneeuw([[22, -124], [32, -128], [42, -124]], 3.6);
    for (const y of [-72, -52]) p.raam(26.4, y, 11, 13, { kolommen: 2, rijen: 2, boog: 5 });
    deur(p, 23, 26, "#c8372c", { stoep: false, w: 18 });
    // De bal is de hal
    p.bol("#5b3f8f", 88, -36, 36, { diep: 1.7 });
    p.vorm("rgba(255,255,255,0.24)", (k) => k.ellipse(70, -56, 9, 5, -0.8, 0, 7), { diep: 0, rand: 0 });
    c.save();
    c.beginPath();
    c.arc(88, -36, 36, 0, 7);
    c.clip();
    p.lijn("rgba(255,255,255,0.12)", 5, [[52, -20], [80, -28], [104, -14], [128, -24]]);
    c.restore();
    for (const [x, y, r] of BALGATEN) p.bol("#2a1c48", x, y, r, { diep: 0, rand: 0.3 });
    p.sneeuw([[70, -67], [88, -72], [106, -67]], 3.4);
    p.blok("#efbd2f", 58, -25, 60, 14, { rond: 2, diep: 1.1 });
    p.tekst("BOWLEN", 88, -14, { maat: 11, kleur: "#2a1c48", dik: 800 });
  },
  leef: (c, o) => rondLicht(c, BALGATEN, o, "#ffcf7a"),
};

export const HUIZEN_ERBIJ = { sushi, pizza, pannenkoek, ijs, katten, steentjes, pool, bowling, karaoke, boeken, sterrenwacht, hotel };
