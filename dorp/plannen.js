// Gebouwen voor plannen waar een verhaal bij hoort. Elk gebouw laat zien wat er bij dat plan bedacht is.
// Zie plekken.js voor de grote reizen, en reserve.js voor hoe een plan zijn gebouw krijgt.

import { kamerlicht, klem, toeval, tussen } from "./papier.js?v=4";
import { auto, deur } from "./gebouwen.js?v=10";

const WIT = "#f5f0e4";
const ROND = Math.PI * 2;
const PLAT = { diep: 0, rand: 0 };

/** Een verlicht vlak: gaat 's avonds aan, met zijn eigen sterkte. */
const verlicht = (p, x, y, w, h, zacht = 0.22, kleur = "#ffca7a", zaad = 0.02) => p.vel.ramen.push({ x, y, w, h, kolommen: 1, rijen: 1, boog: 0, zacht, kleur, zaad });

/** Iets tekenen op een andere plek, scheef of op een andere maat. */
function los(p, x, y, teken, { draai = 0, maat = 1 } = {}) {
  p.c.save();
  p.c.translate(x, y);
  p.c.rotate(draai);
  p.c.scale(maat, maat);
  teken();
  p.c.restore();
}

/** Een glas bier met schuim. */
const glas = (p, x, y, s, kleur) => {
  const { c } = p;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  p.blok("#e6eef0", -5, -3, 10, 3, { rond: 1, diep: 0.5 });
  p.blok("#e6eef0", -1.6, -10, 3.2, 8, { diep: 0.3 });
  p.vorm(kleur, (k) => { k.moveTo(-11, -32); k.lineTo(11, -32); k.quadraticCurveTo(12, -12, 0, -9); k.quadraticCurveTo(-12, -12, -11, -32); }, { diep: 0.8, rand: 0.5 });
  p.vorm("#fffaf0", (k) => { k.moveTo(-12, -31); k.quadraticCurveTo(-14, -38, -7, -38); k.quadraticCurveTo(-3, -43, 2, -39); k.quadraticCurveTo(9, -42, 11, -37); k.quadraticCurveTo(14, -34, 12, -31); k.quadraticCurveTo(0, -27, -12, -31); }, { diep: 0.5 });
  p.lijn("rgba(255,255,255,0.6)", 1.6, [[-7.4, -27], [-6.6, -19]]);
  c.restore();
};

/** Een leeg glas. */
function leeg(p, x, y, s = 1) {
  p.vorm("rgba(226,240,244,0.85)", (k) => { k.moveTo(x - 3.6 * s, y - 11 * s); k.lineTo(x + 3.6 * s, y - 11 * s); k.lineTo(x + 2.8 * s, y); k.lineTo(x - 2.8 * s, y); k.closePath(); }, { diep: 0.4, rand: 0.7 });
  p.vorm("rgba(96,132,146,0.35)", (k) => k.ellipse(x, y - 11 * s, 3.4 * s, 0.9 * s, 0, 0, 7), PLAT);
  p.lijn("rgba(255,250,240,0.9)", 0.9 * s, [[x - 2.8 * s, y - 4 * s], [x + 2.6 * s, y - 3.4 * s]]);
}

// ---------------------------------------------------------------------------
// Onder de tafel: een huis dat openstaat, met de tussenstand op het bord
// ---------------------------------------------------------------------------

const KAMER = [[14, -7], [14, -83], [78, -120], [142, -83], [142, -7]];
const tafel = {
  naam: "Onder de tafel", breed: 156, hoog: 138, gloei: [78, -46, 62, "#8a5424"],
  zoek: /onder de tafel|onder tafel|dronken|zuipen|bezopen/,
  tekst: "De tussenstand staat op het bord. De witte vlag komt van onder de tafel.",
  teken(p) {
    const { c } = p;
    const m = 78;
    // Het huis, met de voorgevel eraf
    p.blok("#8a4a3a", 112, -134, 13, 30, { diep: 1 });
    p.blok("#6d382c", 110, -137, 17, 5, { diep: 0.6 });
    p.veel("#b5644c", [[6, 0], [6, -86], [m, -128], [150, -86], [150, 0]], { diep: 1.6 });
    p.stenen(8, -84, 140, 82, toeval("thuis"), "rgba(255,235,215,0.16)", 60);
    p.veel("#e9d9b8", KAMER, { diep: 0.3 });
    c.save();
    c.beginPath();
    KAMER.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.clip();
    for (let x = 18; x < 142; x += 8) p.lijn("rgba(160,120,70,0.16)", 3, [[x, -122], [x, -7]]);
    c.fillStyle = "rgba(70,40,20,0.16)";
    c.fillRect(14, -122, 5, 116);
    p.blok("#a06c42", 14, -12, 128, 6, { diep: 0.4 });
    for (let x = 24; x < 142; x += 13) p.lijn("rgba(60,30,10,0.35)", 0.6, [[x, -12], [x - 1, -6]]);
    c.restore();
    // Dak
    p.lijn("#54343a", 7, [[1, -82], [m, -127], [155, -82]], { diep: 1.6 });
    p.lijn("rgba(255,255,255,0.16)", 1.2, [[2, -85], [m, -129.6], [154, -85]]);
    p.sneeuw([[3, -86], [m, -130], [153, -86]], 5);
    // Slinger met lampjes
    const touw = (t) => [tussen(17, 139, t), -83 + 40 * t * (1 - t) * -1 + 30 * t * (1 - t)];
    p.lijn("#6b4a34", 0.7, Array.from({ length: 13 }, (_, i) => touw(i / 12)));
    for (let i = 0; i < 9; i++) if (i < 3 || i > 5) { const [x, y] = touw((i + 0.5) / 9); p.bol("#ffe08a", x, y + 2, 1.7, { diep: 0.2 }); }
    // De tussenstand
    p.blok("#8a5a34", 47, -108 + 4, 62, 36, { rond: 1.5, diep: 1 });
    p.blok("#26382f", 49.6, -101.4, 56.8, 30.8, PLAT);
    p.tekst("EMMA", 53, -89, { maat: 6.4, kleur: "#f3efe2", dik: 800, lijn: "left", breed: 19 });
    p.tekst("JOCHEM", 53, -76.4, { maat: 6.4, kleur: "#f3efe2", dik: 800, lijn: "left", breed: 24 });
    const turf = (x, y, aantal) => {
      for (let i = 0; i < aantal; i++) {
        const [groep, n] = [Math.floor(i / 5), i % 5];
        const g = x + groep * 11;
        p.lijn("#f7f3e6", 1, n < 4 ? [[g + n * 2, y], [g + n * 2 - 0.3, y - 6.4]] : [[g - 1.4, y - 1.2], [g + 7.4, y - 5.2]]);
      }
    };
    turf(80, -88, 12);
    turf(80, -75.4, 4);
    // Planten, veel planten
    const blad = (x, y, dx, dy, kleur = "#4f8a55") => p.vorm(kleur, (k) => { k.moveTo(x, y); k.quadraticCurveTo(x + dx * 0.2 - dy * 0.34, y + dy * 0.7, x + dx, y + dy); k.quadraticCurveTo(x + dx * 0.9 + dy * 0.24, y + dy * 0.3, x, y); }, { diep: 0.4 });
    for (const [dx, dy] of [[-7, -22], [6, -24], [-10, -12], [9, -15], [0, -31]]) blad(133, -21, dx, dy, dx > 0 ? "#4f8a55" : "#3f7549");
    p.veel("#d98f5c", [[126.6, -23], [139.4, -23], [137.6, -11], [128.4, -11]], { diep: 0.8 });
    for (const x of [21.6, 32.4]) p.lijn("#6b4a34", 0.7, [[27, -88], [x, -72]]);
    for (const [x, dx, l] of [[21, -3, 13], [24, -1, 22], [29, 1, 18], [33, 3, 11]]) {
      const rank = (t) => [x + dx * t + Math.sin(t * 5 + x) * 0.8, -70 + l * t];
      p.lijn("#3f7549", 0.8, Array.from({ length: 7 }, (_, k) => rank(k / 6)));
      for (let k = 0; k < l / 3; k++) { const [a, b] = rank((k * 3 + 2) / l); blad(a, b, k % 2 ? 3.4 : -3.4, 2.4, k % 2 ? "#5f9c62" : "#4f8a55"); }
    }
    p.vorm("#d98f5c", (k) => { k.moveTo(20, -73); k.lineTo(34, -73); k.quadraticCurveTo(33, -64, 27, -64); k.quadraticCurveTo(21, -64, 20, -73); }, { diep: 0.7 });
    p.lijn("rgba(255,240,220,0.7)", 1, [[20.8, -70.4], [33.2, -70.4]]);
    // Wie ligt er onder de tafel? Twee benen, en een arm met een witte vlag
    p.lijn("#eab48c", 3.6, [[45, -13], [37, -20], [35, -29]], { diep: 0.6 });
    p.bol("#eab48c", 35, -30, 2.8, { diep: 0.4 });
    p.lijn("#8a5a34", 1.4, [[36, -26], [31, -50]], { diep: 0.4 });
    p.vorm("#fdfbf5", (k) => { k.moveTo(31, -50); k.quadraticCurveTo(25, -54, 18, -49.6); k.lineTo(20, -38.6); k.quadraticCurveTo(27, -43, 33, -39.6); k.closePath(); }, { diep: 0.8 });
    // De tafel, met een geruit kleed
    for (const x of [44, 107]) p.veel("#8a5732", [[x, -38], [x + 6, -38], [x + 5, -8], [x + 1, -8]], { diep: 0.8 });
    p.lijn("#3f5877", 6, [[80, -10.6], [115, -10.6]], { diep: 0.6 });
    p.lijn("#4a6382", 6, [[80, -14], [111, -16.6]], { diep: 0.6 });
    for (const [x, y] of [[111, -21.6], [115, -15]]) {
      p.vorm("#f6f4ee", (k) => { k.moveTo(x - 1, y); k.lineTo(x + 6, y - 1); k.quadraticCurveTo(x + 9, y + 6, x + 7.6, y + 9.6); k.lineTo(x, y + 8.6); k.closePath(); }, { diep: 0.7 });
      p.lijn("#c8402c", 1.2, [[x + 6, y + 0.6], [x + 7.6, y + 7]]);
    }
    const kleed = (k) => { k.moveTo(40, -42); k.lineTo(117, -42); k.lineTo(120, -25); for (let i = 0; i < 7; i++) k.quadraticCurveTo(114.4 - i * 11.8, -20, 108.6 - i * 11.8, -25); k.closePath(); };
    p.vorm("#fbf5e8", kleed, { diep: 1.2 });
    c.save();
    c.beginPath();
    kleed(c);
    c.clip();
    c.fillStyle = "rgba(196,57,45,0.55)";
    for (let i = 0; i < 8; i++) c.fillRect(38 + i * 11, -43, 5.5, 26);
    for (let i = 0; i < 2; i++) c.fillRect(36, -40 + i * 9, 90, 4.4);
    c.restore();
    p.lijn("rgba(110,70,30,0.35)", 1, [[40, -42], [117, -42]]);
    // Links een nette piramide, rechts blijft het bij één
    for (const [x, y] of [[46, -42], [53, -42], [60, -42], [49.5, -51.2], [56.5, -51.2], [53, -60.4]]) leeg(p, x, y, 0.84);
    glas(p, 73, -41.6, 0.42, "#e6a52c");
    p.blok("#3f5a3a", 83, -59, 7.6, 17, { rond: 2, diep: 0.8 });
    p.veel("#3f5a3a", [[84.4, -58], [86, -66], [88, -66], [89.4, -58]], { diep: 0.5 });
    p.blok("#f3e6c4", 83, -54, 7.6, 7, { diep: 0.1 });
    los(p, 101, -44, () => glas(p, 0, 3, 0.4, "#e6a52c"), { draai: 1.4 });
    p.vorm("#e6a52c", (k) => { k.ellipse(112, -41.6, 5, 1.3, 0, 0, 7); }, { diep: 0.1 });
  },
  leef(c, { nacht, gloei, t, stil, uur }) {
    kamerlicht(c, KAMER, nacht, uur);
    if (nacht < 0.08) return;
    for (const x of [24, 38, 51, 105, 118, 132]) gloei("#ffd98a", x, -84, 9, nacht * (stil ? 0.6 : 0.5 + 0.2 * Math.sin(t / 500 + x)));
  },
};

// ---------------------------------------------------------------------------
// Poolen in de sportpub
// ---------------------------------------------------------------------------

const pool = {
  naam: "Sportpub met pooltafel", breed: 160, hoog: 140,
  zoek: /\bpo[ou]l(en|avond|tafel)?\b|poolcaf|sportpub|\bpub\b|snooker|biljart|\bdart/,
  tekst: "Voetbal op de tv, en wie de zwarte bal te vroeg pot betaalt het rondje.",
  teken(p) {
    const { c } = p;
    const groen = "#1f4a3c";
    // Twee keuen en de zwarte bal op het dak
    for (const k of [-1, 1]) {
      p.lijn("#d9a765", 3.2, [[75 - k * 40, -88], [75 + k * 44, -134]], { diep: 0.8 });
      p.lijn("#3a2620", 3.6, [[75 - k * 40, -88], [75 - k * 22, -97.4]]);
      p.lijn("#f5f0e4", 3, [[75 + k * 42, -133], [75 + k * 43.4, -133.6]]);
      p.lijn("#4f86b8", 3, [[75 + k * 44, -134], [75 + k * 44.6, -134.3]]);
    }
    p.bol("#1c1d23", 75, -110, 25, { diep: 1.6 });
    p.vorm("rgba(255,255,255,0.24)", (k) => k.ellipse(64, -124, 7, 3.6, -0.7, 0, 7), PLAT);
    p.bol("#fbf8ef", 75, -112, 11.6, { diep: 0.5 });
    p.tekst("8", 75, -105.2, { maat: 19, kleur: "#1c1d23", dik: 800 });
    p.sneeuw([[58, -129], [75, -136], [92, -129]], 3.6);
    // Bovenverdieping
    p.blok("#a4583f", 8, -88, 134, 88, { diep: 1.6 });
    p.stenen(9, -86, 132, 30, toeval("sportpub"), "rgba(255,232,206,0.2)", 46);
    p.blok("#efe3c8", 4, -92, 142, 6, { diep: 0.9 });
    p.sneeuw([[5, -92], [49, -92]], 4);
    p.sneeuw([[101, -92], [145, -92]], 4);
    for (const x of [19, 113]) p.raam(x, -82, 18, 17, { kolommen: 2, rijen: 2 });
    // Dartbord
    p.bol("#22242b", 75, -73.4, 9.6, { diep: 0.8 });
    for (let i = 0; i < 20; i++) p.vorm(i % 2 ? "#efe3c8" : "#2b2e36", (k) => { k.moveTo(75, -73.4); k.arc(75, -73.4, 7.6, (i * ROND) / 20, ((i + 1) * ROND) / 20); k.closePath(); }, PLAT);
    for (const [r, k] of [[7.6, "#c8372c"], [4.6, "#3f8a5a"]]) { c.strokeStyle = k; c.lineWidth = 1; c.beginPath(); c.arc(75, -73.4, r, 0, 7); c.stroke(); }
    p.bol("#c8372c", 75, -73.4, 1.4, PLAT);
    // Groene pui met gouden letters
    p.blok(groen, 5, -61, 140, 61, { diep: 1.1 });
    p.blok("#173a2f", 8, -59, 134, 13, { diep: 0.4 });
    p.lijn("#d9b45a", 0.8, [[10, -57], [140, -57]]);
    p.lijn("#d9b45a", 0.8, [[10, -47.6], [140, -47.6]]);
    p.tekst("SPORTPUB", 75, -49, { maat: 10, kleur: "#f2d78c", dik: 800, breed: 66 });
    for (const x of [18, 132]) p.bol("#f2d78c", x, -52.4, 2, { diep: 0.2 });
    // Door het raam: de pooltafel onder een groene lamp, en de wedstrijd op tv
    p.blok("#f0e2c0", 12, -43, 78, 34, { diep: 0.6 });
    p.blok("#54342a", 14, -41, 74, 30, PLAT);
    c.fillStyle = "rgba(255,200,120,0.13)";
    c.fillRect(14, -41, 74, 14);
    verlicht(p, 14, -41, 74, 30, 0.26);
    p.blok("#17191f", 18, -39, 23, 14, { rond: 1, diep: 0.5 });
    p.blok("#4fa35a", 19.4, -37.6, 20.2, 11.2, PLAT);
    c.strokeStyle = "rgba(255,255,255,0.8)";
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(29.5, -37.6);
    c.lineTo(29.5, -26.4);
    c.moveTo(32.2, -32);
    c.arc(29.5, -32, 2.7, 0, 7);
    c.rect(19.4, -34.6, 3, 5.2);
    c.rect(36.6, -34.6, 3, 5.2);
    c.stroke();
    for (const [x, y, k] of [[25, -35, "#c8372c"], [33, -29, "#f5f0e4"], [35, -35.4, "#c8372c"], [24, -29, "#f5f0e4"]]) p.bol(k, x, y, 0.8, PLAT);
    for (const x of [56, 72]) { p.lijn("#1d1a18", 0.7, [[x, -41], [x, -37]]); p.vorm("#2f8a5a", (k) => { k.moveTo(x - 2, -37.4); k.lineTo(x + 2, -37.4); k.lineTo(x + 6, -33); k.lineTo(x - 6, -33); k.closePath(); }, { diep: 0.4 }); p.blok("#ffe6a0", x - 4, -33, 8, 1, PLAT); }
    p.veel("#7a4527", [[40, -19], [48, -25], [80, -25], [87, -19], [87, -14], [40, -14]], { diep: 0.7 });
    p.veel("#2f9a62", [[43.4, -19.4], [49.4, -23.8], [78.6, -23.8], [84, -19.4]], PLAT);
    for (const [x, y, k] of [[53, -21.4, "#fbf8ef"], [68, -22.4, "#efbd2f"], [71, -21.2, "#c8372c"], [71.2, -23, "#2f6fb8"], [74, -20.4, "#1c1d23"], [74.2, -22.2, "#e07a2c"]]) p.bol(k, x, y, 1.25, { diep: 0.2, rand: 0 });
    p.lijn("#d9a765", 0.9, [[24, -13], [52, -21]]);
    for (const x of [44, 80]) p.blok("#5d321a", x, -14, 3.6, 3, PLAT);
    for (const x of [38.6, 63.2]) p.blok("#f0e2c0", x, -41, 0.9, 30, PLAT);
    p.blok("#173a2f", 12, -8, 78, 6, { diep: 0.3 });
    deur(p, 100, 30, "#8a2a2a", { stoep: false, w: 17 });
    // Uithangbord en bloembakken
    p.lijn("#2b2e36", 1.6, [[142, -78], [158, -78]], { diep: 0.4 });
    for (const x of [147.6, 156.4]) p.lijn("#2b2e36", 0.8, [[x, -78], [x, -74]]);
    p.blok("#f0e2c0", 145, -75, 14, 19, { rond: 1.5, diep: 0.9 });
    glas(p, 152, -58, 0.38, "#e6a52c");
    for (const x of [131]) {
      p.lijn("#2b2e36", 0.7, [[x - 4, -34], [x, -43], [x + 4, -34]]);
      for (const [dx, dy, k] of [[-8, -34, "#6fae6a"], [8, -34, "#6fae6a"], [-5, -31.6, "#5f9c62"], [5, -31.6, "#5f9c62"], [0, -31, "#6fae6a"], [-3, -38, "#d8659a"], [3, -36.4, "#f2c14a"], [0, -34.4, "#d8659a"], [-6, -33, "#f5f0e4"], [6, -33.4, "#c8372c"]]) p.bol(k, x + dx * 0.7, dy, 2.2, { diep: 0.3 });
    }
    // Het rek met ballen op de stoep
    for (const [x, y, k] of [[126, -4, "#efbd2f"], [133, -4, "#2f6fb8"], [140, -4, "#c8372c"], [129.5, -10, "#7a4a9a"], [136.5, -10, "#e07a2c"], [133, -16, "#3f8a5a"]]) { p.bol(k, x, y, 3.7, { diep: 0.6 }); p.bol("rgba(255,255,255,0.6)", x - 1.2, y - 1.4, 0.9, PLAT); }
  },
  leef(c, { nacht, gloei, t, stil }) {
    if (nacht < 0.08) return;
    gloei("#ffe6a0", 64, -28, 24, nacht * 0.4);
    gloei("#7fd08a", 29, -32, 15, nacht * (stil ? 0.4 : 0.34 + 0.1 * Math.sin(t / 240) + 0.06 * Math.sin(t / 97)));
  },
};

const wortel = (p, x, y, s = 1, scheef = 0) => {
  p.c.save();
  p.c.translate(x, y);
  p.c.rotate(scheef);
  p.c.scale(s, s);
  for (const [dx, dy] of [[-4, -8], [0, -11], [4, -8]]) p.lijn("#4f8f4a", 2.2, [[0, 0], [dx, dy]], { diep: 0.3 });
  p.vorm("#ee7f2d", (c) => { c.moveTo(-5, -1); c.quadraticCurveTo(0, -4, 5, -1); c.quadraticCurveTo(4, 9, 0, 17); c.quadraticCurveTo(-4, 9, -5, -1); }, { diep: 0.6 });
  for (const [a, b] of [[-3, 3], [0.4, 6.4], [-1.6, 9.6]]) p.lijn("rgba(140,56,8,0.5)", 0.8, [[a, b], [a + 2.6, b - 0.3]]);
  p.c.restore();
};

// ---------------------------------------------------------------------------
// Carrotcake: het recept was een cadeau
// ---------------------------------------------------------------------------

const carrotcake = {
  naam: "Carrotcakehuis met het recept", breed: 176, hoog: 106,
  zoek: /cake|taart|bakken|koekjes|cupcake|brownie|dessert/,
  tekst: "Het recept was een cadeau. De taart moet je dan nog wel zelf maken.",
  teken(p) {
    const r = toeval("carrotcake");
    // Een punt taart van de zijkant: twee lagen cake met room ertussen
    p.blok("#e8e2d6", -2, -5, 122, 5, { rond: 2, diep: 0.8 });
    const laag = (y, h) => {
      p.blok("#a8652f", 5, y - h, 106, h, { diep: 1.2 });
      for (let i = 0; i < 74; i++) {
        const [x, dy, a] = [8 + r() * 100, r() * (h - 4), r() * 3];
        p.lijn(["#ee8a35", "#ee8a35", "#5f3517", "#d9a25a"][Math.floor(r() * 4)], 1.5, [[x, y - 2 - dy], [x + Math.cos(a) * 3, y - 2 - dy + Math.sin(a) * 2]]);
      }
    };
    laag(-5, 32);
    laag(-44, 28);
    p.vorm("#fbf5e8", (c) => { c.moveTo(3, -45); c.lineTo(113, -45); c.lineTo(113, -37); for (let i = 0; i < 8; i++) c.quadraticCurveTo(106 - i * 13.8, -32 - (i % 3) * 2, 99.4 - i * 13.8, -37); c.lineTo(3, -37); c.closePath(); }, { diep: 0.7 });
    p.vorm("#fffaf0", (c) => {
      c.moveTo(0, -72);
      c.quadraticCurveTo(-1, -84, 8, -84);
      c.lineTo(108, -84);
      c.quadraticCurveTo(117, -84, 116, -72);
      for (const [x, d] of [[104, 60], [92, 68], [78, 56], [62, 66], [46, 58], [30, 67], [14, 57]]) c.quadraticCurveTo(x + 9, -70, x + 5, -d), c.quadraticCurveTo(x, -d + 5, x - 5, -d), c.quadraticCurveTo(x - 6, -70, x - 7, -71);
      c.closePath();
    }, { diep: 1.1 });
    // Toefjes met worteltjes
    for (const x of [22, 58, 94]) {
      p.vorm("#fffaf0", (c) => { c.moveTo(x - 12, -83); c.quadraticCurveTo(x - 12, -92, x - 5, -92); c.quadraticCurveTo(x - 4, -99, x, -101); c.quadraticCurveTo(x + 4, -99, x + 5, -92); c.quadraticCurveTo(x + 12, -92, x + 12, -83); c.closePath(); }, { diep: 0.7 });
      wortel(p, x + 1, -97, 0.72, 0.35);
    }
    for (const x of [14, 82]) p.raam(x, -31, 20, 18, { kolommen: 2, rijen: 2, boog: 9, kozijn: "#fbf5e8", ervoor: true });
    for (const x of [18, 50, 82]) p.raam(x, -66, 16, 14, { kolommen: 2, rijen: 1, kozijn: "#fbf5e8", boog: 6 });
    deur(p, 50, 27, "#4f8f4a", { stoep: false, w: 16 });
    // Het recept, met een strik erom
    los(p, 147, -1, () => {
      p.blok("#fffaf0", -23, -66, 46, 66, { rond: 2, diep: 1.4 });
      p.blok("#ee7f2d", -23, -66, 46, 13, { rond: 2, diep: 0.2 });
      p.tekst("RECEPT", 0, -56.6, { maat: 8.4, kleur: "#fffaf0", dik: 800 });
      wortel(p, 12, -43, 0.74, 0.3);
      for (const [y, b] of [[-46, 21], [-41, 25], [-36, 19], [-31, 24], [-15, 36], [-10, 30], [-5, 34]]) p.lijn("rgba(90,70,50,0.45)", 1.1, [[-18, y], [-18 + b, y]]);
      p.blok("#d8433a", -23, -26, 46, 5.6, { diep: 0.5 });
      for (const k of [-1, 1]) {
        p.vorm("#b8332a", (q) => { q.moveTo(0, -23); q.lineTo(k * 9, -11); q.lineTo(k * 5, -12); q.lineTo(k * 3, -9); q.closePath(); }, { diep: 0.4 });
        p.vorm("#e2524a", (q) => { q.moveTo(0, -23); q.bezierCurveTo(k * 4, -35, k * 17, -33, k * 14, -23); q.bezierCurveTo(k * 12, -16, k * 4, -19, 0, -23); q.closePath(); }, { diep: 0.7 });
      }
      p.bol("#c23a32", 0, -23, 2.8, { diep: 0.5 });
      p.sneeuw([[-22, -66], [22, -66]], 3);
    }, { draai: 0.055 });
    // Beslagkom met twee lepels: samen maken dus
    for (const [x, y, d] of [[126, -40, -0.3], [103, -39, 0.32]]) {
      p.lijn("#b98046", 2.4, [[114, -14], [x, y]], { diep: 0.5 });
      los(p, x, y, () => p.vorm("#b98046", (q) => q.ellipse(0, -3, 3.4, 5, 0, 0, 7), { diep: 0.5 }), { draai: -d });
    }
    p.vorm("#f2c98c", (q) => q.ellipse(114, -20, 14, 4, 0, 0, 7), { diep: 0.3 });
    p.vorm("#7fb3bd", (q) => { q.moveTo(98, -21); q.quadraticCurveTo(114, -15, 130, -21); q.quadraticCurveTo(129, -1, 119, 0); q.lineTo(109, 0); q.quadraticCurveTo(99, -1, 98, -21); }, { diep: 1 });
    p.lijn("rgba(255,255,255,0.75)", 1.3, [[100, -13], [114, -9.4], [128, -13]]);
    p.vorm("#f2c98c", (q) => { q.moveTo(120, -19); q.quadraticCurveTo(121, -11, 122.6, -10.6); q.quadraticCurveTo(124.4, -11, 125, -19.6); q.closePath(); }, { diep: 0.2 });
  },
};

// ---------------------------------------------------------------------------
// Curry, zelf gemaakt
// ---------------------------------------------------------------------------

const curry = {
  naam: "Curry van het huis", breed: 118, hoog: 108, rook: [64, -92], bakt: true, gloei: [56, -34, 46, "#7a4420"],
  zoek: /curry|ramen|noodle|udon|gyoza|yakitori|takoyaki|teriyaki/,
  tekst: "Het menu is kort: curry. Opscheppen mag zo vaak als je wilt.",
  teken(p) {
    const hout = "#7a4a2c";
    // Kom op het dak
    p.blok("#8a5732", 2, -58, 108, 6, { diep: 0.9 });
    p.veel("#2f3a4b", [[-4, -56], [10, -70], [102, -70], [116, -56]], { diep: 1.5 });
    for (let i = 0; i < 12; i++) p.lijn("rgba(10,14,24,0.35)", 0.9, [[13 + i * 8, -70], [2 + i * 9.8, -57]]);
    p.sneeuw([[-1, -59], [10, -70], [102, -70], [113, -59]], 4.4);
    // Een bord curry op het dak: rijst links, saus rechts, schnitzel erop
    p.vorm("#eef1f0", (c) => { c.moveTo(12, -80); c.quadraticCurveTo(24, -69, 44, -69); c.lineTo(68, -69); c.quadraticCurveTo(88, -69, 100, -80); c.closePath(); }, { diep: 1.3 });
    p.vorm("#fbfcfa", (c) => c.ellipse(56, -80, 45, 6, 0, 0, 7), { diep: 0.7 });
    p.lijn("#3d5f94", 1.3, Array.from({ length: 19 }, (_, i) => [56 - Math.cos((i / 18) * Math.PI) * 42.6, -79.6 + Math.sin((i / 18) * Math.PI) * 5]));
    p.vorm("#8a4a1c", (c) => { c.moveTo(42, -79); c.quadraticCurveTo(48, -90, 66, -89); c.quadraticCurveTo(88, -88, 93, -80); c.quadraticCurveTo(80, -74.6, 60, -75); c.quadraticCurveTo(46, -75.4, 42, -79); }, { diep: 0.7 });
    p.vorm("rgba(255,214,150,0.35)", (c) => c.ellipse(80, -84, 7, 1.8, 0.2, 0, 7), PLAT);
    p.vorm("#fffdf6", (c) => { c.moveTo(16, -79); c.quadraticCurveTo(17, -96, 34, -97); c.quadraticCurveTo(50, -96, 53, -80); c.quadraticCurveTo(46, -74.6, 34, -75); c.quadraticCurveTo(20, -75.4, 16, -79); }, { diep: 0.8 });
    const korrel = toeval("rijst");
    for (let i = 0; i < 46; i++) { const [x, y] = [20 + korrel() * 29, -78 - korrel() * 15]; if (Math.abs(x - 34) < 14 * Math.sqrt(1 - ((y + 78) / 19) ** 2)) p.lijn("rgba(170,160,136,0.3)", 0.7, [[x, y], [x + 1.6, y - 0.7]]); }
    for (let i = 0; i < 5; i++) los(p, 45 + i * 7.6, -88 + i * 0.5, () => { p.blok("#c98232", -3.2, -9, 6.6, 13, { rond: 2, diep: 0.7 }); p.blok("#f3dcae", -1.4, -7.4, 3, 9.6, { rond: 1.2, diep: 0, rand: 0 }); }, { draai: 0.34 });
    for (const [x, y, k] of [[84, -80, "#ee7f2d"], [76, -78, "#e8c668"], [68, -78.4, "#ee7f2d"], [88.6, -82.6, "#e8c668"], [59, -78, "#5d8a4f"]]) p.bol(k, x, y, 2.5, { diep: 0.4 });
    p.lijn("#c9ced2", 1.7, [[26, -91], [10, -106]], { diep: 0.4 });
    p.sneeuw([[20, -90], [34, -98], [47, -91]], 3);
    // Kraam
    p.blok("#f0dcb4", 8, -53, 96, 32, { diep: 0.3 });
    p.vel.ramen.push({ x: 9, y: -52, w: 94, h: 30, kolommen: 1, rijen: 1, boog: 0, zacht: 0.24, kleur: "#ffcf7a", zaad: 0.03 });
    // Kok
    los(p, 0, 3.6, () => {
      p.blok("#f5f1e6", 66, -36, 15, 16, { rond: 4, diep: 0.5 });
      p.bol("#eab48c", 73.4, -40.6, 5, { diep: 0.4 });
      p.blok("#2f4a7a", 68, -46, 11, 3.4, { rond: 1, diep: 0.3 });
      p.vorm("#2a2224", (c) => { c.arc(73.4, -45, 4.6, Math.PI, 0); c.closePath(); }, { diep: 0, rand: 0 });
      for (const x of [71.8, 75.4]) p.bol("#2a1c1c", x, -40.4, 0.7, { diep: 0, rand: 0 });
      p.lijn("#8a4a2c", 0.8, [[71.6, -38], [73.4, -37.2], [75.4, -38]]);
    });
    for (const x of [5, 103]) p.blok(hout, x, -58, 4, 58, { diep: 0.8 });
    p.blok("#a8693c", 0, -23, 112, 5, { diep: 1 });
    p.blok(hout, 6, -18, 100, 18, { diep: 0.7 });
    for (let i = 1; i < 10; i++) p.lijn("rgba(30,14,6,0.32)", 0.8, [[6 + i * 10, -17], [6 + i * 10, -1]]);
    p.blok("#f3e6c4", 27, -16, 58, 10.6, { rond: 1, diep: 0.5 });
    p.tekst("HUISGEMAAKT", 56, -8.2, { maat: 7.4, kleur: "#8a2a20", dik: 800, breed: 52 });
    // De pan staat al uren te pruttelen
    p.blok("#c8402c", 16, -38, 32, 15, { rond: 3, diep: 0.9 });
    for (const x of [11.6, 47]) p.blok("#a8321f", x, -34, 5.4, 3, { rond: 1.2, diep: 0.4 });
    p.vorm("#8a4a1c", (c) => c.ellipse(32, -38, 15, 2.6, 0, 0, 7), { diep: 0.3 });
    for (const [x, k] of [[25, "#ee7f2d"], [32, "#e8c668"], [38, "#ee7f2d"]]) p.bol(k, x, -38.4, 1.7, { diep: 0.2 });
    p.lijn("rgba(255,255,255,0.4)", 1.4, [[20, -34], [20, -27]]);
    p.lijn("#c9ced2", 1.6, [[41, -38], [66, -31]], { diep: 0.4 });
    // Wortel, aardappel en ui op de toonbank
    los(p, 90, -25, () => wortel(p, 0, 0, 0.6), { draai: 1.5 });
    p.bol("#d9b06a", 94, -26, 3, { diep: 0.4 });
    p.bol("#b9703a", 100, -26, 2.8, { diep: 0.4 });
    // Doek voor de ingang
    for (let i = 0; i < 5; i++) p.vorm("#2f4a7a", (c) => { c.moveTo(12 + i * 17.8, -53); c.lineTo(29 + i * 17.8, -53); c.lineTo(28.6 + i * 17.8, -43 + (i % 2)); c.lineTo(12.4 + i * 17.8, -43.6); c.closePath(); }, { diep: 0.5 });
    for (let i = 0; i < 5; i++) p.bol("#f5f0e4", 20.5 + i * 17.8, -48, 2.4, { diep: 0, rand: 0 });
    // Lampions
    for (const [x, y] of [[-2, -44], [114, -44], [114, -30]]) {
      p.vorm("#d8432c", (c) => c.ellipse(x, y, 5, 6, 0, 0, 7), { diep: 0.7 });
      for (const d of [-6.4, 5]) p.blok("#2b1b18", x - 2.6, y + d, 5.2, 1.6, { diep: 0.1, rand: 0 });
      p.vel.ramen.push({ x: x - 3.6, y: y - 4.6, w: 7.2, h: 9, kolommen: 1, rijen: 1, boog: 3.6, zacht: 0.6, kleur: "#ff9a5c", zaad: 0 });
    }
    for (const x of [16, 97]) p.blok("#c8402c", x - 6, -11, 12, 3, { rond: 1.4, diep: 0.7 }), p.lijn("#4a4d54", 1.6, [[x, -8], [x, 2]]);
  },
};

// ---------------------------------------------------------------------------
// De film: met de hele ploeg
// ---------------------------------------------------------------------------

/** Een winkelwagen vol popcorn. */
function popcornkar(p, x, r, frisdrank) {
  for (let i = 0; i < 17; i++) {
    const [dx, dy] = [6 + (i % 6) * 5.4 + (r() - 0.5) * 3, -34 - Math.floor(i / 6) * 4.4 + Math.abs((i % 6) - 2.5) * Math.floor(i / 6) * 0.9 + (r() - 0.5) * 2];
    for (const [a, b] of [[-2, 0.6], [2, 0.4], [0, -2]]) p.bol(r() < 0.25 ? "#f3d27a" : "#fff6dc", x + dx + a, dy + b, 2.6, { diep: 0.3, rand: 0.4 });
  }
  if (frisdrank) {
    p.lijn("#f5f0e4", 1.5, [[x + 27, -46], [x + 30, -58], [x + 34, -59]], { diep: 0.3 });
    p.veel("#c8372c", [[x + 21, -47], [x + 33, -47], [x + 31, -31], [x + 23, -31]], { diep: 0.7 });
    p.blok("#f5f0e4", x + 20.4, -49, 13.2, 3, { rond: 1, diep: 0.4 });
  }
  p.vorm("rgba(214,222,228,0.42)", (k) => { k.moveTo(x, -34); k.lineTo(x + 40, -34); k.lineTo(x + 36, -13); k.lineTo(x + 6, -13); k.closePath(); }, { diep: 0.5 });
  for (let i = 1; i < 8; i++) p.lijn("#aab4bc", 0.8, [[x + i * 5, -34], [x + 6 + i * 3.75, -13]]);
  for (const [y, a, b] of [[-29, 1.4, 39], [-23.6, 3, 38], [-18.4, 4.5, 37]]) p.lijn("#aab4bc", 0.8, [[x + a, y], [x + b, y]]);
  p.lijn("#8c979f", 1.8, [[x - 1, -34], [x + 40, -34], [x + 36, -13], [x + 6, -13], [x, -34]], { diep: 0.5 });
  p.lijn("#8c979f", 1.8, [[x + 36, -13], [x + 38, -6], [x + 5, -6]], { diep: 0.4 });
  p.lijn("#8c979f", 1.8, [[x + 40, -34], [x + 45, -40]], { diep: 0.4 });
  p.lijn("#2f6fb8", 3.4, [[x + 43, -40.4], [x + 49, -40.4]], { diep: 0.5 });
  for (const w of [9, 34]) { p.bol("#2b2e36", x + w, -2.8, 2.9, { diep: 0.4 }); p.bol("#c9ced2", x + w, -2.8, 1.1, PLAT); }
}

const popcorn = {
  naam: "Popcornbioscoop", breed: 208, hoog: 138,
  zoek: /doomsday|avengers|marvel|\bfilm|\bbios\b|pathé|cinema/,
  tekst: "De hele ploeg gaat mee, dus de popcorn komt per winkelwagen.",
  teken(p, naam) {
    const { c } = p;
    const r = toeval("popcorn");
    // Popcorn, van achter naar voren
    for (let i = 0; i < 46; i++) {
      const rij = Math.floor(i / 12);
      const x = 12 + ((i % 12) + (rij % 2) * 0.5) * 7.6 + (r() - 0.5) * 4;
      const y = -128 + rij * 8.4 + Math.abs(x - 56) * 0.24 + (r() - 0.5) * 4;
      if (x > 104) continue;
      for (const [dx, dy, s] of [[-3, 1, 3.6], [3, 0.6, 3.8], [0, -3, 3.9]]) p.bol(r() < 0.25 ? "#f3d27a" : "#fff6dc", x + dx, y + dy, s, { diep: 0.4, rand: 0.4 });
    }
    // Rood-witte emmer
    const emmer = (k) => { k.moveTo(4, -98); for (let i = 0; i < 8; i++) k.quadraticCurveTo(10.5 + i * 13, -105, 17 + i * 13, -98); k.lineTo(96, 0); k.lineTo(16, 0); k.closePath(); };
    p.vorm("#fbf5e8", emmer, { diep: 1.6 });
    c.save();
    c.beginPath();
    emmer(c);
    c.clip();
    for (let i = 0; i < 8; i += 2) p.veel("#c8372c", [[4 + i * 13, -108], [17 + i * 13, -108], [26 + i * 10, 0], [16 + i * 10, 0]], { diep: 0, rand: 0 });
    c.restore();
    // Lichtbak met de film
    p.blok("#23262f", 8, -78, 96, 25, { rond: 2, diep: 1.3 });
    p.blok("#fdf6dd", 11, -75, 90, 19, { diep: 0, rand: 0 });
    p.vel.ramen.push({ x: 11, y: -75, w: 90, h: 19, kolommen: 1, rijen: 1, boog: 0, zacht: 0.1, kleur: "#ffe9b0", zaad: 0 });
    p.tekst("VANAVOND", 56, -68, { maat: 5, kleur: "#c8372c", dik: 800 });
    p.tekst(String(naam || "FILM").toUpperCase(), 56, -59.4, { maat: 7.6, kleur: "#1d2433", dik: 800, breed: 84 });
    for (let i = 0; i < 15; i++) for (const y of [-78, -53]) p.bol("#ffe08a", 11 + i * 6.4, y, 1.1, { diep: 0.2, rand: 0 });
    // Deuren met een rode loper
    p.blok("#23262f", 34, -36, 44, 36, { diep: 0.7 });
    for (const x of [37, 57]) p.raam(x, -33, 18, 33, { kolommen: 1, rijen: 1, kozijn: "#d9b45a", glas: "#7c4a44" });
    p.veel("#a82a34", [[42, 0], [70, 0], [78, 4], [34, 4]], { diep: 0.3 });
    for (const x of [28, 84]) p.blok("#d9b45a", x - 1, -13, 2, 13, { diep: 0.5 }), p.bol("#d9b45a", x, -14, 2, { diep: 0.4 });
    p.lijn("#a82a34", 1.8, [[28, -12], [31, -8], [35, -10]]);
    p.lijn("#a82a34", 1.8, [[84, -12], [81, -8], [77, -10]]);
    // De hele ploeg gaat mee, met de karren van de winkel
    popcornkar(p, 156, r, false);
    popcornkar(p, 110, r, true);
    // Een 3D-bril boven op de berg
    los(p, 57, -121, () => {
      p.lijn("#f5f0e4", 1.8, [[-17, -3], [-21, 5]], { diep: 0.3 });
      p.lijn("#f5f0e4", 1.8, [[17, -3], [21, 5]], { diep: 0.3 });
      p.blok("#f5f0e4", -18, -7, 36, 13, { rond: 3, diep: 1 });
      p.blok("#d8433a", -15, -4.6, 13, 8.4, { rond: 1.6, diep: 0, rand: 0.4 });
      p.blok("#2f7fc0", 2, -4.6, 13, 8.4, { rond: 1.6, diep: 0, rand: 0.4 });
      for (const x of [-12, 5]) p.lijn("rgba(255,255,255,0.5)", 1.2, [[x, 1.6], [x + 5, -3]]);
    }, { draai: -0.1 });
    // Wat eroverheen viel
    for (const [x, y] of [[8, -3], [100, -3], [107, -4], [204, -3]]) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2.6]]) p.bol("#fff6dc", x + dx, y + dy, 2.4, { diep: 0.4 });
  },
};

// ---------------------------------------------------------------------------
// De serie: eerst seizoen 1 nog een keer
// ---------------------------------------------------------------------------

const heer = {
  naam: "Huis van een echte heer, met tv", breed: 160, hoog: 134,
  zoek: /gentlem[ae]n|\bheren\b|peaky/,
  tekst: "Eerst seizoen 1 nog een keer. Pas daarna mag seizoen 2 aan.",
  teken(p) {
    // Een huis met een bolhoed, een monocle en een snor
    p.blok("#5a6b62", 8, -84, 90, 84, { diep: 1.5 });
    p.stenen(9, -82, 88, 80, toeval("heer"), "rgba(255,255,255,0.1)", 60);
    p.vorm("#25272e", (c) => { c.moveTo(20, -80); c.lineTo(20, -92); c.bezierCurveTo(17, -126, 34, -132, 53, -132); c.bezierCurveTo(72, -132, 89, -126, 86, -92); c.lineTo(86, -80); c.closePath(); }, { diep: 1.6 });
    p.vorm("#7a2230", (c) => { c.moveTo(20, -80); c.lineTo(20, -98); c.quadraticCurveTo(53, -91, 86, -98); c.lineTo(86, -80); c.closePath(); }, { diep: 0.4 });
    p.vorm("#25272e", (c) => { c.moveTo(-4, -92); c.quadraticCurveTo(0, -83, 53, -82); c.quadraticCurveTo(106, -83, 110, -92); c.quadraticCurveTo(108, -78, 53, -76); c.quadraticCurveTo(-2, -78, -4, -92); }, { diep: 1.5 });
    p.lijn("rgba(255,255,255,0.25)", 2.4, [[30, -110], [33, -120], [40, -126]]);
    p.sneeuw([[26, -118], [40, -130], [66, -130], [80, -118]], 4.4);
    // Ogen: een gewoon raam en een monocle met een kettinkje
    p.raam(20, -66, 20, 20, { kolommen: 2, rijen: 2 });
    p.bol("#d9b45a", 75, -56, 14, { diep: 1 });
    p.bol("#54707c", 75, -56, 11, { diep: 0, rand: 0 });
    p.vorm("rgba(255,255,255,0.3)", (c) => c.ellipse(70, -61, 4, 2.4, -0.7, 0, 7), { diep: 0, rand: 0 });
    p.lijn("#d9b45a", 1, [[88, -52], [93, -42], [91, -30], [95, -20]]);
    // Wenkbrauwen, snor en strik
    p.lijn("#3b2a20", 3, [[18, -70], [30, -73], [41, -70]], { diep: 0.4 });
    p.lijn("#3b2a20", 3, [[64, -75], [75, -77], [87, -72]], { diep: 0.4 });
    p.vorm("#3b2a20", (c) => {
      c.moveTo(53, -41);
      c.bezierCurveTo(44, -47, 34, -42, 26, -36);
      c.bezierCurveTo(20, -33, 15, -37, 17, -42);
      c.bezierCurveTo(10, -34, 18, -25, 28, -28);
      c.bezierCurveTo(38, -28, 48, -32, 53, -35);
      c.bezierCurveTo(58, -32, 68, -28, 78, -28);
      c.bezierCurveTo(88, -25, 96, -34, 89, -42);
      c.bezierCurveTo(91, -37, 86, -33, 80, -36);
      c.bezierCurveTo(72, -42, 62, -47, 53, -41);
    }, { diep: 0.9 });
    deur(p, 45, 21, "#7a2230", { stoep: false, w: 16 });
    // Paraplu tegen de muur
    p.lijn("#25272e", 4.6, [[16, -4], [12, -26]], { diep: 0.7 });
    p.lijn("#25272e", 1.4, [[17, 0], [11, -32]]);
    p.c.strokeStyle = "#a9713f";
    p.c.lineWidth = 2;
    p.c.beginPath();
    p.c.arc(8.4, -33, 2.8, Math.PI, 0);
    p.c.stroke();
    // Een oude tv op een stapel koffers: seizoen 1, nog een keer
    const { c } = p;
    p.blok("#7a4a2c", 106, -13, 48, 13, { rond: 2, diep: 1 });
    p.blok("#a9713f", 110, -23, 40, 11, { rond: 2, diep: 0.9 });
    for (const [x, y, h] of [[116, -13, 13], [142, -13, 13], [118, -23, 11], [139, -23, 11]]) p.blok("#e2c08a", x, y, 2.6, h, { diep: 0.2 });
    p.lijn("#c9ced2", 1.1, [[130, -58], [119, -76]]);
    p.lijn("#c9ced2", 1.1, [[130, -58], [143, -74]]);
    p.bol("#c9ced2", 119, -76, 1.5, { diep: 0.2 });
    p.bol("#c9ced2", 143, -74, 1.5, { diep: 0.2 });
    p.blok("#6b3f28", 104, -59, 52, 36, { rond: 4, diep: 1.4 });
    p.blok("#2b1d18", 108, -55, 35, 28, { rond: 5, diep: 0.3 });
    p.blok("#a9c9d4", 110, -53, 31, 24, { rond: 5, diep: 0, rand: 0 });
    p.vel.ramen.push({ x: 111.6, y: -51.6, w: 27.8, h: 21.2, kolommen: 1, rijen: 1, boog: 0, zacht: 0.2, kleur: "#cfe6ff", zaad: 0, altijd: true });
    p.tekst("S1", 121, -37, { maat: 13, kleur: "#1d2c38", dik: 800 });
    c.strokeStyle = "#8a2a20";
    c.lineWidth = 1.7;
    c.lineCap = "round";
    c.beginPath();
    c.arc(134, -41.4, 4, -0.5, 4.4);
    c.stroke();
    p.veel("#8a2a20", [[138.6, -47], [139.6, -41.4], [134.6, -43]], PLAT);
    for (const y of [-51, -44]) p.bol("#e2b64f", 149.4, y, 2.2, { diep: 0.4 });
    for (let i = 0; i < 4; i++) p.lijn("rgba(20,10,6,0.6)", 0.8, [[146.6, -37 + i * 2.6], [152.4, -37 + i * 2.6]]);
    p.sneeuw([[107, -59], [153, -59]], 3.6);
    // Seizoen 2 ligt klaar, met een strik erom zodat niemand vals speelt
    los(p, 100, -1, () => {
      p.blok("#23262d", -8, -21, 17, 21, { rond: 1, diep: 0.9 });
      p.blok("#7a2230", -6, -19, 13, 17, PLAT);
      p.tekst("S2", 0.6, -11.6, { maat: 7, kleur: "#f2d78c", dik: 800 });
      p.lijn("#f2d78c", 1.3, [[-8, -7], [9, -7]]);
      p.lijn("#f2d78c", 1.3, [[-1, -7], [-4, -3.6]]);
      p.lijn("#f2d78c", 1.3, [[-1, -7], [2.4, -3.6]]);
    }, { draai: -0.12 });
  },
  leef(c, { nacht, gloei, uur, t, stil }) {
    if (nacht > 0.08) gloei("#9fc8ff", 125, -41, 34, nacht * (stil ? 0.4 : 0.32 + 0.1 * Math.sin(t / 310) + 0.08 * Math.sin(t / 127)));
    if (nacht < 0.08 || (uur > 25.5 && uur < 31)) return;
    c.fillStyle = `rgba(255,208,122,${0.9 * nacht})`;
    c.beginPath();
    c.arc(75, -56, 11, 0, ROND);
    c.fill();
    gloei("#ffb14d", 75, -56, 26, nacht * 0.3);
  },
};

// ---------------------------------------------------------------------------
// Biermuseum: elk bier zijn eigen glas
// ---------------------------------------------------------------------------

const bierpul = {
  naam: "Biermuseum in een bierpul", breed: 196, hoog: 132,
  zoek: /biermuseum|bierproeverij|\bbier/,
  tekst: "Elk bier heeft zijn eigen glas. Aanraken mag niet, leegdrinken wel.",
  teken(p) {
    const { c } = p;
    // De zaal ernaast: een trapgevel met in elke nis een ander glas
    const steen = "#a65a42";
    const trap = [[122, 0], [122, -72], [130, -72], [130, -84], [138, -84], [138, -96], [146, -96], [146, -108], [168, -108], [168, -96], [176, -96], [176, -84], [184, -84], [184, -72], [192, -72], [192, 0]];
    p.veel(steen, trap, { diep: 1.6 });
    p.stenen(124, -70, 66, 68, toeval("biermuseum"), "rgba(255,232,206,0.2)", 40);
    p.stenen(148, -106, 18, 34, toeval("biertop"), "rgba(255,232,206,0.2)", 8);
    for (const [x, y, b] of [[121, -73, 10], [129, -85, 10], [137, -97, 10], [145, -110, 24], [167, -97, 10], [175, -85, 10], [183, -73, 10]]) { p.blok("#efe3c8", x, y, b, 2.6, { diep: 0.6 }); p.sneeuw([[x + 1, y], [x + b - 1, y]], 3); }
    p.bol("#efe3c8", 157, -90, 8.4, { diep: 0.6 });
    p.bol("#5d8a4f", 157, -88.6, 4.6, { diep: 0.3 });
    for (const [dx, dy] of [[-2, -92], [2, -92], [0, -94]]) p.bol("#74a463", 157 + dx, dy, 2.2, { diep: 0.3 });
    const nis = (x, y, vorm) => {
      p.vorm("#efe3c8", (k) => { k.moveTo(x - 9, y + 1); k.lineTo(x - 9, y - 19); k.arc(x, y - 19, 9, Math.PI, 0); k.lineTo(x + 9, y + 1); k.closePath(); }, { diep: 0.6 });
      p.vorm("#5b3528", (k) => { k.moveTo(x - 7.4, y - 1); k.lineTo(x - 7.4, y - 19); k.arc(x, y - 19, 7.4, Math.PI, 0); k.lineTo(x + 7.4, y - 1); k.closePath(); }, PLAT);
      p.vel.ramen.push({ x: x - 7.4, y: y - 26.4, w: 14.8, h: 25.4, kolommen: 1, rijen: 1, boog: 7.4, zacht: 0.34, kleur: "#ffd486", zaad: 0.02, altijd: true });
      vorm(x, y - 1.6);
    };
    const voet = (x, y) => { p.blok("#e6eef0", x - 3.6, y - 1.4, 7.2, 1.4, { rond: 0.6, diep: 0.2 }); p.blok("#e6eef0", x - 0.7, y - 6, 1.4, 5, { diep: 0.1 }); };
    const tulp = (kleur) => (x, y) => { voet(x, y); p.vorm(kleur, (k) => { k.moveTo(x - 4, y - 17); k.quadraticCurveTo(x - 7, y - 8, x, y - 5.6); k.quadraticCurveTo(x + 7, y - 8, x + 4, y - 17); k.closePath(); }, { diep: 0.3, rand: 0.5 }); p.blok("#fffaf0", x - 4.6, y - 20, 9.2, 4, { rond: 1.8, diep: 0.2 }); };
    const kelk = (kleur) => (x, y) => { voet(x, y); p.vorm(kleur, (k) => { k.moveTo(x - 6, y - 14); k.quadraticCurveTo(x - 6, y - 5.6, x, y - 5.6); k.quadraticCurveTo(x + 6, y - 5.6, x + 6, y - 14); k.closePath(); }, { diep: 0.3, rand: 0.5 }); p.blok("#fffaf0", x - 6.4, y - 17, 12.8, 4, { rond: 1.8, diep: 0.2 }); };
    const fluit = (kleur) => (x, y) => { p.vorm(kleur, (k) => { k.moveTo(x - 3.8, y - 18); k.lineTo(x + 3.8, y - 18); k.lineTo(x + 2.6, y); k.lineTo(x - 2.6, y); k.closePath(); }, { diep: 0.3, rand: 0.5 }); p.blok("#fffaf0", x - 4.2, y - 21, 8.4, 4, { rond: 1.8, diep: 0.2 }); };
    nis(145, -46, tulp("#d98a2a"));
    nis(169, -46, kelk("#7a3a1c"));
    nis(145, -14, fluit("#e9c04a"));
    nis(169, -14, tulp("#b8462c"));
    p.blok("#efe3c8", 122, -8, 70, 3, { diep: 0.5 });
    c.strokeStyle = "#cfe0e4";
    c.lineCap = "round";
    c.shadowColor = "rgba(22,18,44,0.4)";
    c.shadowBlur = 6 * p.res;
    c.shadowOffsetY = 2 * p.res;
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(84, -80);
    c.bezierCurveTo(124, -82, 122, -26, 86, -26);
    c.stroke();
    c.shadowColor = "transparent";
    c.strokeStyle = "rgba(255,255,255,0.5)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(88, -83);
    c.bezierCurveTo(120, -82, 119, -34, 92, -30);
    c.stroke();
    const pul = (k) => { k.moveTo(8, -96); k.lineTo(88, -96); k.lineTo(90, 0); k.lineTo(6, 0); k.closePath(); };
    p.vorm("#cfe0e4", pul, { diep: 1.6 });
    p.vorm("#e6a02a", (k) => { k.moveTo(13, -92); k.lineTo(83, -92); k.lineTo(85, -6); k.lineTo(11, -6); k.closePath(); }, { diep: 0, rand: 0 });
    const goud = c.createLinearGradient(12, 0, 84, 0);
    goud.addColorStop(0, "rgba(255,236,160,0.55)");
    goud.addColorStop(0.3, "rgba(255,220,120,0)");
    goud.addColorStop(1, "rgba(150,74,8,0.4)");
    c.fillStyle = goud;
    c.fillRect(11, -92, 74, 86);
    for (const x of [30, 48, 66]) p.lijn("rgba(255,255,255,0.28)", 2, [[x, -88], [x, -8]]);
    p.vorm("#fffaf0", (k) => {
      k.moveTo(2, -92);
      k.quadraticCurveTo(-6, -106, 10, -110);
      k.quadraticCurveTo(14, -124, 32, -118);
      k.quadraticCurveTo(44, -132, 60, -120);
      k.quadraticCurveTo(80, -126, 86, -110);
      k.quadraticCurveTo(102, -106, 94, -92);
      k.quadraticCurveTo(92, -74, 84, -82);
      k.quadraticCurveTo(76, -90, 66, -84);
      k.quadraticCurveTo(58, -70, 50, -82);
      k.quadraticCurveTo(40, -90, 30, -84);
      k.quadraticCurveTo(22, -64, 14, -82);
      k.quadraticCurveTo(6, -80, 2, -92);
    }, { diep: 1.3 });
    p.sneeuw([[10, -110], [32, -119], [60, -121], [84, -111]], 3);
    for (const [x, y] of [[18, -62], [62, -62], [18, -34], [62, -34]]) p.raam(x, y, 16, 17, { kolommen: 2, rijen: 2, boog: 7 });
    p.raam(40, -60, 16, 17, { kolommen: 2, rijen: 2, boog: 7 });
    deur(p, 39, 26, "#5a3220", { stoep: false, w: 18 });
    p.blok("#5a3220", 14, -78, 68, 12, { rond: 2, diep: 1 });
    p.tekst("BIERMUSEUM", 48, -69, { maat: 9, kleur: "#f6e3b0", dik: 800, breed: 62 });
    // Vaten op de stoep
    for (const [x, y] of [[104, -8], [117, -8], [110.6, -19]]) p.bol("#9a6232", x, y, 7.4, { diep: 0.9 }), p.bol("#b97e45", x, y, 5, { diep: 0, rand: 0 }), p.bol("#5a3220", x, y, 1.2, { diep: 0, rand: 0 });
  },
  leef(c, { t, stil }) {
    if (stil) return;
    // Bubbels
    c.fillStyle = "rgba(255,248,214,0.75)";
    for (let i = 0; i < 13; i++) {
      const p = (t / (3600 + (i % 4) * 700) + i * 0.137) % 1;
      const x = [15.4, 36.6, 59, 81][i % 4] + Math.sin(p * 8 + i) * 1.4;
      c.globalAlpha = Math.min(1, p * 6, (1 - p) * 6);
      c.beginPath();
      c.arc(x, -8 - p * 72, 0.8 + (i % 3) * 0.45, 0, ROND);
      c.fill();
    }
    c.globalAlpha = 1;
  },
};

// ---------------------------------------------------------------------------
// Rageroom: alles moet kapot
// ---------------------------------------------------------------------------

const VLIEGT = 7600; // om de zoveel tijd komt er iets naar buiten gevlogen
const rageroom = {
  naam: "Rageroom", breed: 146, hoog: 116,
  zoek: /rage ?room|smash|slopen|sloop/,
  tekst: "Alles moest kapot. Het gebouw dus ook.",
  teken(p) {
    const { c } = p;
    const r = toeval("rage");
    // Muur met een hap eruit
    const muur = [[8, 0], [8, -80], [86, -80], [90, -74], [97, -77], [101, -66], [109, -64], [107, -55], [114, -50], [114, 0]];
    p.veel("#5a5f6d", muur, { diep: 1.6 });
    c.save();
    c.beginPath();
    muur.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.clip();
    p.stenen(9, -78, 104, 76, r, "rgba(255,255,255,0.09)", 70);
    c.restore();
    for (const [x, y, b] of [[84, -79, 7], [94, -76, 7], [98, -68, 6], [104, -65, 7], [104, -57, 6], [109, -52, 6]]) p.blok("#b5654c", x, y, b, 4, { diep: 0.5 });
    p.blok("#43474f", 5, -84, 76, 6, { diep: 0.8 });
    p.sneeuw([[6, -84], [80, -84]], 4.4);
    for (const punten of [[[94, -72], [90, -60], [94, -52], [88, -42], [91, -34]], [[94, -52], [102, -46], [101, -38]], [[90, -60], [82, -57]], [[8, -30], [16, -26], [14, -16], [22, -10]]]) p.lijn("rgba(16,18,26,0.6)", 1.3, punten);
    // Geknakte antenne
    p.lijn("#8c9097", 1.6, [[18, -84], [18, -98], [30, -104]], { diep: 0.4 });
    for (const [x, y] of [[22, -100], [26, -102]]) p.lijn("#8c9097", 1, [[x - 2, y - 4], [x + 2, y + 4]]);
    // Het bord hangt nog aan één ketting, en er is een letter af
    p.lijn("#2b2e36", 1.2, [[26, -84], [24, -97]]);
    los(p, 24, -98, () => {
      p.blok("#f1c232", -8, -3, 86, 19, { diep: 1.3 });
      p.veel("#5a5f6d", [[78, 16], [71, 16], [74, 10], [78, 8]], PLAT);
      p.tekst("RAGE", -4, 11.4, { maat: 14, kleur: "#23262d", dik: 800, lijn: "left", breed: 36 });
      p.tekst("R", 35, 11.4, { maat: 14, kleur: "#23262d", dik: 800, lijn: "left" });
      c.strokeStyle = "rgba(35,38,45,0.35)";
      c.lineWidth = 0.9;
      c.setLineDash([2, 2]);
      c.beginPath();
      c.ellipse(48, 6.4, 3.8, 4.6, 0, 0, 7);
      c.stroke();
      c.setLineDash([]);
      p.tekst("OM", 53.6, 11.4, { maat: 14, kleur: "#23262d", dik: 800, lijn: "left", breed: 19 });
      for (const x of [-4, 73]) p.bol("#7c6418", x, 1, 1.2, PLAT);
    }, { draai: 0.2 });
    // Het raam: leeg, op wat scherven na
    p.blok("#23262d", 16, -58, 46, 30, { diep: 0.5 });
    p.vel.ramen.push({ x: 17, y: -57, w: 44, h: 28, kolommen: 1, rijen: 1, boog: 0, zacht: 0.2, kleur: "#ffb36b", zaad: 0.1 });
    p.lijn("#4b4f5a", 0.9, [[33, -58], [34, -47]]);
    p.bol("#ffd98a", 34, -45.6, 2, { diep: 0.2 });
    for (const punten of [[[16, -58], [29, -58], [20, -50]], [[16, -58], [16, -42], [22, -48]], [[62, -58], [62, -43], [53, -52]], [[16, -28], [30, -28], [20, -37]], [[62, -28], [62, -39], [54, -31]], [[38, -28], [50, -28], [43, -34]]]) p.veel("#a9c3cf", punten, { diep: 0.4, rand: 0.6 });
    // Stalen deur, uit het scharnier
    p.blok("#23262d", 78, -38, 24, 38, { diep: 0.3 });
    verlicht(p, 79, -37, 22, 37, 0.18, "#ffb36b", 0.1);
    p.onthoud(p.vel.ramen.at(-1)); // de deur hangt ervoor
    los(p, 101, 0, () => {
      p.blok("#c8402c", -23, -38, 23, 38, { diep: 1.1 });
      for (const [x, y, s] of [[-15, -27, 5], [-7, -14, 4], [-9, -32, 3]]) p.bol("rgba(60,8,6,0.34)", x, y, s, PLAT), p.bol("rgba(255,255,255,0.16)", x + 1, y + 1, s * 0.7, PLAT);
      p.bol("#e4b94f", -20, -18, 1.8, { diep: 0.3 });
    }, { draai: 0.13 });
    // De moker is er dwars doorheen gegaan
    p.lijn("#b98046", 3.6, [[139, -84], [108, -70]], { diep: 1 });
    los(p, 104, -68, () => p.blok("#8c9097", -7, -10, 13, 20, { rond: 1.6, diep: 1.2 }), { draai: 0.42 });
    // De O is hier beland, tussen de rest
    los(p, 70, -7, () => { p.blok("#f1c232", -7, -8, 14, 16, { diep: 0.9 }); p.tekst("O", 0, 5, { maat: 14, kleur: "#23262d", dik: 800 }); }, { draai: -0.5 });
    los(p, 30, -10, () => {
      p.blok("#2c2f37", -16, -12, 32, 22, { rond: 2, diep: 1.3 });
      p.blok("#7fa6b8", -13, -9.4, 26, 16, PLAT);
      for (const [x, y] of [[-13, -8], [5, -9], [13, 1], [-5, 6.6], [9, 6]]) p.lijn("#eef7fa", 0.9, [[-2, -2], [x, y]]);
    }, { draai: -0.16 });
    p.blok("#d9dbdd", 112, -13, 25, 12, { rond: 1.4, diep: 0.9 });
    p.blok("#8b9097", 116, -16, 16, 4, { diep: 0.4 });
    p.lijn("#3a3d44", 1.1, [[118, -13], [122, -8], [119, -4], [126, -1]]);
    p.veel("#f7f5ee", [[122, -3], [136, -7], [139, -1], [126, 2]], { diep: 0.4 });
    for (const [x, a] of [[50, 0.2], [57, 1.4], [88, 0.8], [4, 1.1]]) p.vorm("#e9e4d8", (k) => { k.moveTo(x, -1); k.arc(x, -1, 5.4, Math.PI + a * 0.4, Math.PI * 1.6 + a * 0.4); k.closePath(); }, { diep: 0.4 });
    for (const [x, y] of [[104, -2], [110, -3], [143, -2]]) p.blok("#b5654c", x, y - 2, 6, 4, { diep: 0.5 });
  },
  leef(c, { t, licht, stil }) {
    if (stil) return;
    // Een bord vliegt door het raam en gaat op straat aan scherven
    const nu = (t % VLIEGT) / 1000;
    if (nu > 2) return;
    const val = klem(nu / 0.9);
    const x = tussen(40, -16, val);
    const y = -44 - 34 * 4 * val * (1 - val) * 0.6 + 42 * val * val;
    c.fillStyle = licht("#f7f3e8");
    c.strokeStyle = licht("#3d5f94");
    c.lineWidth = 0.8;
    if (val < 1) {
      c.save();
      c.translate(x, y);
      c.rotate(nu * 9);
      c.beginPath();
      c.ellipse(0, 0, 6, 6 * (0.35 + 0.65 * Math.abs(Math.cos(nu * 7))), 0, 0, ROND);
      c.fill();
      c.beginPath();
      c.ellipse(0, 0, 4.2, 4.2 * (0.35 + 0.65 * Math.abs(Math.cos(nu * 7))), 0, 0, ROND);
      c.stroke();
      c.restore();
      return;
    }
    const na = nu - 0.9;
    c.globalAlpha = klem((1.1 - na) * 2.4);
    for (let i = 0; i < 9; i++) {
      const kant = (i - 4) * 5.6;
      const hoogte = (10 + (i % 3) * 6) * na * 2.6 - 46 * na * na;
      c.save();
      c.translate(-16 + kant * Math.min(1, na * 2.2), Math.min(0, -Math.max(0, hoogte)) - 1.4);
      c.rotate(i + na * (8 - i));
      c.beginPath();
      c.moveTo(-2.4, 1.2);
      c.lineTo(2.2, 1.6);
      c.lineTo(0.4, -2.4);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
  },
};

// ---------------------------------------------------------------------------
// De fotoshoot, met de 924 als ster
// ---------------------------------------------------------------------------

const camera = {
  naam: "Fotostudio met de 924", breed: 252, hoog: 104,
  zoek: /foto|shoot|camera|portret/,
  tekst: "Iedereen staat er goed op. De auto het best, zoals afgesproken.",
  teken(p) {
    // Het gebouw is de camera
    p.blok("#cfd3d8", 6, -80, 108, 30, { rond: 5, diep: 1.5 });
    p.veel("#dfe2e6", [[40, -79], [46, -96], [76, -96], [82, -79]], { diep: 1 });
    p.raam(50, -93, 22, 10, { kolommen: 1, rijen: 1, kozijn: "#b7bcc2", glas: "#dfeef2" });
    Object.assign(p.vel.ramen.at(-1), { kleur: "#f3f9ff" });
    p.blok("#c8402c", 92, -87, 13, 8, { rond: 2.4, diep: 0.7 });
    p.blok("#9ba1a9", 14, -86, 18, 7, { rond: 1.6, diep: 0.7 });
    for (let i = 0; i < 6; i++) p.lijn("rgba(40,44,54,0.4)", 0.8, [[16 + i * 2.9, -85], [16 + i * 2.9, -80]]);
    p.blok("#2b2e36", 4, -64, 112, 64, { rond: 4, diep: 1.5 });
    const r = toeval("leer");
    for (let i = 0; i < 260; i++) p.c.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.2)", p.c.fillRect(6 + r() * 107, -62 + r() * 60, 1.2, 1.2);
    p.sneeuw([[8, -80], [38, -80]], 3.6);
    p.sneeuw([[47, -96], [75, -96]], 3.4);
    p.sneeuw([[84, -80], [112, -80]], 3.6);
    // Lens
    p.bol("#8f959d", 64, -34, 31, { diep: 1.6 });
    p.bol("#1b1d23", 64, -34, 27, { diep: 0.6 });
    p.c.strokeStyle = "rgba(255,255,255,0.28)";
    p.c.lineWidth = 0.9;
    for (const s of [24.4, 21]) p.c.beginPath(), p.c.arc(64, -34, s, 0, 7), p.c.stroke();
    p.bol("#2f4a68", 64, -34, 17.4, { diep: 0.3 });
    p.bol("#3f7396", 64, -34, 12, { diep: 0, rand: 0 });
    p.vorm("rgba(255,255,255,0.6)", (c) => c.ellipse(57, -42, 5, 3.2, -0.7, 0, 7), { diep: 0, rand: 0 });
    p.bol("rgba(255,255,255,0.35)", 71, -27, 2.2, { diep: 0, rand: 0 });
    p.tekst("FOTO", 22, -52, { maat: 8, kleur: WIT, dik: 800 });
    p.blok("#e0a52c", 13, -26, 17, 26, { diep: 0.6 });
    p.raam(16, -22.6, 11, 9, { kolommen: 1, rijen: 1, kozijn: "#e0a52c" });
    p.bol("#5b3a12", 27, -11, 1.1, { diep: 0, rand: 0 });
    // De set: een zomerse achterwand van papier, met de 924 als ster
    const { c } = p;
    for (const x of [128, 230]) { p.lijn("#4a4f59", 2.4, [[x, 0], [x, -88]], { diep: 0.6 }); p.lijn("#4a4f59", 1.6, [[x - 6, 0], [x, -9], [x + 6, 0]], { diep: 0.3 }); }
    const doek = (k) => { k.moveTo(131, -84); k.lineTo(227, -84); k.lineTo(227, -12); k.quadraticCurveTo(228, 0, 240, 3); k.lineTo(118, 3); k.quadraticCurveTo(130, 0, 131, -12); k.closePath(); };
    p.vorm("#f8d489", doek, { diep: 1.4 });
    c.save();
    c.beginPath();
    doek(c);
    c.clip();
    p.bol("#ef7d4c", 179, -44, 30, PLAT);
    c.fillStyle = "#f8d489";
    for (const [y, h] of [[-48, 1.4], [-41, 2.2], [-34, 3], [-26, 4]]) c.fillRect(145, y, 68, h);
    p.vorm("#5fa9a6", (k) => { k.moveTo(110, -19); k.quadraticCurveTo(150, -24, 180, -19); k.quadraticCurveTo(210, -15, 245, -20); k.lineTo(245, -11); k.lineTo(110, -11); k.closePath(); }, PLAT);
    p.vorm("#f3e2b4", (k) => { k.moveTo(110, -12); k.quadraticCurveTo(180, -15, 245, -12); k.lineTo(245, 6); k.lineTo(110, 6); k.closePath(); }, PLAT);
    for (const [x, y, s] of [[147, -72, 1], [156, -66, 0.7], [208, -74, 0.8]]) p.lijn("#8a5a3a", 1.1, [[x - 4 * s, y - 2 * s], [x, y], [x + 4 * s, y - 2 * s]]);
    c.restore();
    p.blok("#e9e2d2", 124, -89, 110, 6, { rond: 3, diep: 0.9 });
    p.sneeuw([[126, -89], [232, -89]], 3);
    los(p, 131, 1, () => auto(p), { maat: 0.8 });
    // Studiolampen
    p.lijn("#2b2e36", 1.8, [[243, 0], [243, -66]], { diep: 0.5 });
    p.lijn("#2b2e36", 1.4, [[236, 1], [243, -10], [250, 1]], { diep: 0.3 });
    los(p, 243, -72, () => { p.blok("#2b2e36", -4, -13, 13, 26, { rond: 1.5, diep: 1 }); p.veel("#fdf8ea", [[-4, -12], [-9, -15], [-9, 15], [-4, 12]], { diep: 0.5 }); }, { draai: -0.2 });
    // Er wordt ook gefilmd
    p.lijn("#2b2e36", 1.6, [[112, 3], [119, -21], [126, 3]], { diep: 0.5 });
    p.lijn("#2b2e36", 1.6, [[119, -21], [120, 4]]);
    p.blok("#3a3f4a", 109, -33, 18, 12, { rond: 2, diep: 0.9 });
    p.veel("#23262d", [[127, -30], [133, -33], [133, -21], [127, -24]], { diep: 0.5 });
    for (const x of [113.4, 122]) p.bol("#23262d", x, -36, 4, { diep: 0.5 }), p.bol("#8f959d", x, -36, 1.4, PLAT);
    p.bol("#ff4a3d", 112.6, -29.6, 1.4, PLAT);
    los(p, 96, 1, () => {
      p.blok("#23262d", -10, -13, 21, 14, { rond: 1, diep: 0.8 });
      los(p, -10, -14, () => { p.blok("#f5f0e4", 0, -4, 21, 4.4, { diep: 0.5 }); for (let i = 0; i < 4; i++) p.veel("#23262d", [[1 + i * 5.4, 0], [3.6 + i * 5.4, 0], [5.4 + i * 5.4, -3.6], [2.8 + i * 5.4, -3.6]], PLAT); }, { draai: -0.24 });
      p.lijn("#f5f0e4", 0.8, [[-7, -9], [8, -9]]);
      p.lijn("#f5f0e4", 0.8, [[-7, -5], [3, -5]]);
    }, { draai: 0.06 });
  },
  leef(c, { t, nacht, gloei, stil }) {
    if (nacht > 0.08) {
      c.fillStyle = `rgba(255,214,150,${0.5 * nacht})`;
      c.beginPath();
      c.arc(64, -34, 17, 0, ROND);
      c.fill();
      gloei("#ffb45a", 64, -34, 34, nacht * 0.45);
    }
    // Opname: het rode lampje knippert
    if (stil || Math.sin(t / 380) > 0) {
      c.fillStyle = "#ff4a3d";
      c.beginPath();
      c.arc(112.6, -29.6, 1.6, 0, ROND);
      c.fill();
      gloei("#ff4a3d", 112.6, -29.6, 8, 0.35 + nacht * 0.4);
    }
    if (nacht > 0.08) gloei("#ffe9bd", 214, -56, 64, nacht * 0.42);
    // Af en toe flitst hij
    const p = (t % 11000) / 260;
    if (stil || p > 1) return;
    gloei("#ffffff", 61, -88, 74 * (1 - p * 0.4), (1 - p) * (0.55 + nacht * 0.45));
    gloei("#ffffff", 180, -34, 70, (1 - p) * (0.3 + nacht * 0.3));
  },
};

export const PLANNEN_ERBIJ = { tafel, pool, carrotcake, curry, popcorn, heer, bierpul, rageroom, camera };
