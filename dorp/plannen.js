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

/** Licht of schaduw over een vorm, zodat hij bol lijkt. `stops` zijn paren van [plek, kleur]. */
function verloop(p, pad, [x1, y1, x2, y2], ...stops) {
  const { c } = p;
  c.save();
  c.beginPath();
  pad(c);
  c.clip();
  const g = c.createLinearGradient(x1, y1, x2, y2);
  for (const [plek, kleur] of stops) g.addColorStop(plek, kleur);
  c.fillStyle = g;
  c.fillRect(-60, -400, 700, 460);
  c.restore();
}
const vak = (x, y, b, h) => (k) => k.rect(x, y, b, h);

/** Een blad van een plant, van (x, y) naar (x + dx, y + dy), met een nerf. */
function blad(p, x, y, dx, dy, kleur = "#4f8a55") {
  p.vorm(kleur, (k) => { k.moveTo(x, y); k.bezierCurveTo(x + dx * 0.15 - dy * 0.3, y + dy * 0.3 + dx * 0.3, x + dx * 0.7 - dy * 0.24, y + dy * 0.8 + dx * 0.24, x + dx, y + dy); k.bezierCurveTo(x + dx * 0.9 + dy * 0.22, y + dy * 0.6 - dx * 0.22, x + dx * 0.4 + dy * 0.24, y + dy * 0.15 - dx * 0.24, x, y); }, { diep: 0.4 });
  p.lijn("rgba(20,50,30,0.3)", 0.5, [[x + dx * 0.1, y + dy * 0.1], [x + dx * 0.86, y + dy * 0.86]]);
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
  naam: "Onder de tafel", breed: 156, hoog: 142, rook: [118.6, -143], gloei: [78, -46, 62, "#8a5424"],
  zoek: /onder de tafel|onder tafel|dronken|zuipen|bezopen/,
  tekst: "De tussenstand staat op het bord. De witte vlag komt van onder de tafel.",
  teken(p) {
    const { c } = p;
    const m = 78;
    // Het huis, met de voorgevel eraf
    p.blok("#8a4a3a", 112, -134, 13, 36, { diep: 1 });
    p.stenen(113, -131, 12, 26, toeval("schoorsteen-thuis"), "rgba(255,235,215,0.18)", 9);
    p.blok("#6d382c", 110, -137, 17, 5, { diep: 0.6 });
    p.blok("#c96f4e", 114, -141, 4, 5, { diep: 0.4 });
    p.blok("#c96f4e", 119.4, -141, 4, 5, { diep: 0.4 });
    const gevel = [[6, 0], [6, -86], [m, -128], [150, -86], [150, 0]];
    p.veel("#b5644c", gevel, { diep: 1.6 });
    p.stenen(8, -84, 140, 82, toeval("thuis"), "rgba(255,235,215,0.17)", 90);
    p.blok("#8d8279", 5, -4, 146, 4, { diep: 0.5 });
    p.veel("#f4ead2", KAMER.map(([x, y]) => [x + (x < m ? -1.6 : x > m ? 1.6 : 0), y + (y > -20 ? 1.4 : -1.6)]), { diep: 0.7 });
    p.veel("#e6d3ab", KAMER, { diep: 0, rand: 0 });
    c.save();
    c.beginPath();
    KAMER.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.clip();
    for (let x = 18; x < 142; x += 8) p.lijn("rgba(160,120,70,0.15)", 3, [[x, -122], [x, -7]]);
    // Schaduw van het dak en van de linkermuur in de kamer
    p.lijn("rgba(60,34,20,0.22)", 7, [[12, -82], [m, -120], [144, -82]]);
    c.fillStyle = "rgba(70,40,20,0.14)";
    c.fillRect(14, -122, 4, 116);
    p.blok("#f4ead2", 12, -17, 132, 5, { diep: 0.3 });
    p.blok("#a06c42", 12, -12, 132, 6, { diep: 0.4 });
    for (let x = 22; x < 142; x += 15) p.lijn("rgba(60,30,10,0.35)", 0.6, [[x, -12], [x - 1.4, -6]]);
    p.lijn("rgba(60,30,10,0.22)", 0.5, [[12, -9.2], [144, -9.2]]);
    c.restore();
    // Dak, met pannen
    const dak = (k) => { k.moveTo(-3, -80); k.lineTo(m, -132); k.lineTo(159, -80); k.lineTo(156, -76); k.lineTo(151, -76.4); k.lineTo(m, -123.4); k.lineTo(5, -76.4); k.lineTo(0, -76); k.closePath(); };
    p.vorm("#5a363c", dak, { diep: 1.6 });
    for (let i = 1; i < 17; i++) for (const k of [-1, 1]) { const [x, y] = [m + k * i * 4.5, -132 + i * 2.89]; p.lijn("rgba(20,8,14,0.32)", 0.8, [[x, y + 0.8], [x - k * 0.4, y + 7.6]]); }
    p.lijn("#6f474c", 2.6, [[m - 6, -128.6], [m, -132.4], [m + 6, -128.6]], { diep: 0.5 });
    p.sneeuw([[-1, -81], [m, -133], [157, -81]], 5);
    // Lampjes, in twee bogen
    for (const [a, b, ya, yb] of [[15, 50, -82, -97], [106, 141, -97, -82]]) {
      const touw = (t) => [tussen(a, b, t), tussen(ya, yb, t) + 34 * t * (1 - t)];
      p.lijn("#6b4a34", 0.6, Array.from({ length: 13 }, (_, i) => touw(i / 12)));
      for (const t of [0.2, 0.5, 0.8]) { const [x, y] = touw(t); p.blok("#4b372c", x - 0.8, y, 1.6, 1.4, PLAT); p.vorm("#ffe08a", (k) => k.ellipse(x, y + 3, 1.6, 2, 0, 0, 7), { diep: 0.2 }); }
    }
    // De tussenstand, op een krijtbord
    p.blok("#8a5a34", 48.6, -101.6, 59, 30.6, { rond: 1.2, diep: 1 });
    p.blok("#25372e", 51, -99.2, 54.2, 25.8, PLAT);
    verloop(p, vak(51, -99.2, 54.2, 25.8), [51, -99, 105, -73], [0, "rgba(255,255,255,0.1)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0.06)"]);
    p.lijn("rgba(240,238,226,0.3)", 0.5, [[54, -86.4], [102, -86.4]]);
    p.tekst("EMMA", 54, -89.4, { maat: 6, kleur: "#f3efe2", dik: 800, lijn: "left", breed: 18 });
    p.tekst("JOCHEM", 54, -77, { maat: 6, kleur: "#f3efe2", dik: 800, lijn: "left", breed: 23 });
    const turf = (x, y, aantal) => {
      for (let i = 0; i < aantal; i++) {
        const [groep, n] = [Math.floor(i / 5), i % 5];
        const g = x + groep * 10;
        p.lijn("#f7f3e6", 0.95, n < 4 ? [[g + n * 1.8, y], [g + n * 1.8 - 0.3, y - 6]] : [[g - 1.4, y - 1], [g + 6.6, y - 4.9]]);
      }
    };
    turf(79.6, -88.4, 12);
    turf(79.6, -76, 4);
    p.blok("#a9713f", 60, -72.4, 34, 1.8, { diep: 0.4 });
    p.blok("#f7f3e6", 64, -73.4, 5, 1.3, { rond: 0.6, diep: 0.1 });
    p.blok("#e9a9b4", 71, -73.4, 3.6, 1.3, { rond: 0.6, diep: 0.1 });
    // Een plank met een houten vogel, en een tekening ernaast
    p.blok("#a9713f", 113, -56, 25, 2.2, { diep: 0.7 });
    for (const x of [116, 134]) p.lijn("#7a4f30", 1, [[x, -54], [x, -50.6]]);
    p.vorm("#c08a52", (k) => { k.moveTo(114.6, -60.6); k.quadraticCurveTo(117, -66.6, 122, -65); k.quadraticCurveTo(124, -69.4, 127, -67.6); k.lineTo(129.6, -66); k.lineTo(127.2, -65.2); k.quadraticCurveTo(127, -59.4, 121, -59); k.quadraticCurveTo(118, -59, 114.6, -60.6); }, { diep: 0.6 });
    p.lijn("rgba(90,50,20,0.5)", 0.7, [[117.4, -61.6], [120, -63.4], [123, -62.6]]);
    p.bol("#2b1d16", 125.6, -66.8, 0.5, PLAT);
    for (const x of [120.4, 122.8]) p.lijn("#7a4f30", 0.7, [[x, -59], [x, -56]]);
    p.blok("#7fa9b0", 131, -61.4, 5, 5.4, { rond: 1, diep: 0.4 });
    for (const [dx, dy] of [[-3, -5], [0, -7], [3, -5]]) blad(p, 133.5, -61, dx, dy, "#5f9c62");
    // Planten, veel planten
    for (const [dx, dy, k] of [[-10, -13, "#3f7549"], [9, -14, "#5f9c62"], [-7, -23, "#4f8a55"], [7, -24, "#3f7549"], [0, -30, "#4f8a55"]]) blad(p, 132, -22, dx, dy, k);
    p.veel("#d98f5c", [[125, -21], [139, -21], [137, -9], [127, -9]], { diep: 0.8 });
    p.blok("#e6a674", 124, -23.4, 16, 3.6, { rond: 0.8, diep: 0.4 });
    for (const x of [21.4, 32.6]) p.lijn("#6b4a34", 0.6, [[27, -84], [x, -71]]);
    for (const [x, dx, l] of [[21.6, -3, 9], [25, -1, 14], [29, 1.6, 12], [32.4, 3.4, 8]]) {
      const rank = (t) => [x + dx * t + Math.sin(t * 5 + x) * 0.7, -70 + l * t];
      p.lijn("#3f7549", 0.7, Array.from({ length: 7 }, (_, k) => rank(k / 6)));
      for (let k = 0; k < l / 2.6; k++) { const [a, b] = rank(Math.min(1, (k * 2.6 + 2) / l)); blad(p, a, b, k % 2 ? 3.2 : -3.2, 2.2, k % 2 ? "#5f9c62" : "#4f8a55"); }
    }
    p.vorm("#f0e4cc", (k) => { k.moveTo(20, -72); k.lineTo(34, -72); k.quadraticCurveTo(33.4, -63.4, 27, -63.4); k.quadraticCurveTo(20.6, -63.4, 20, -72); }, { diep: 0.7 });
    p.lijn("#7fa9b0", 1.1, [[20.8, -69.4], [33.2, -69.4]]);
    // Wie ligt er onder de tafel? Aan de ene kant een arm met een witte vlag, aan de andere kant twee benen
    p.lijn("#8a5a34", 1.5, [[33.4, -19], [28.2, -48]], { diep: 0.5 });
    p.bol("#d9b45a", 28, -49, 1.2, { diep: 0.3 });
    p.vorm("#fdfbf5", (k) => { k.moveTo(28.2, -47.8); k.bezierCurveTo(24, -51.4, 20.4, -44.4, 15.6, -47.6); k.lineTo(17.6, -36.4); k.bezierCurveTo(22, -33.6, 25.6, -40.2, 30.2, -36.8); k.closePath(); }, { diep: 0.8 });
    p.lijn("rgba(120,120,150,0.24)", 1, [[22.6, -46.6], [24, -37.2]]);
    p.vorm("#c9543f", (k) => { k.moveTo(45, -8); k.quadraticCurveTo(37, -9, 34.6, -16); k.lineTo(29.8, -14.4); k.quadraticCurveTo(31.4, -6.4, 38, -6.4); k.lineTo(45, -6.4); k.closePath(); }, { diep: 0.6 });
    p.vorm("#eab48c", (k) => { k.moveTo(29.6, -14.6); k.lineTo(29, -20); k.quadraticCurveTo(29.4, -24.4, 33.6, -24.2); k.quadraticCurveTo(36.6, -23.4, 36, -19.4); k.lineTo(34.8, -16); k.closePath(); }, { diep: 0.4 });
    for (const y of [-22.4, -20.6, -18.8]) p.lijn("rgba(150,84,50,0.55)", 0.6, [[31.6, y], [35.6, y - 0.4]]);
    // Zijn bril ligt al op de vloer
    c.strokeStyle = "#2b2622";
    c.lineWidth = 0.8;
    for (const x of [18.6, 23.4]) { c.fillStyle = "rgba(220,238,242,0.6)"; c.beginPath(); c.ellipse(x, -8.4, 2, 1.7, 0, 0, 7); c.fill(); c.stroke(); }
    p.lijn("#2b2622", 0.7, [[20.4, -8.8], [21.6, -8.8]]);
    p.lijn("#2b2622", 0.7, [[25.4, -8.8], [27.6, -10]]);
    for (const [y1, y2, k] of [[-10.4, -12.6, "#3f5877"], [-9.4, -8.8, "#4a6382"]]) p.lijn(k, 6.4, [[100, y1], [108, y1 - 2.4], [116, y2]], { diep: 0.6 });
    for (const [x, y] of [[114, -20.4], [116.4, -15]]) {
      p.vorm("#f6f4ee", (k) => { k.moveTo(x, y + 2.4); k.quadraticCurveTo(x + 0.6, y - 1.4, x + 4, y - 1.6); k.quadraticCurveTo(x + 7, y - 1.4, x + 6.6, y + 2.4); k.lineTo(x + 6, y + 9); k.lineTo(x - 0.4, y + 9); k.closePath(); }, { diep: 0.7 });
      p.lijn("#c8402c", 1.5, [[x + 6.6, y + 0.4], [x + 6.2, y + 8.6]]);
      for (const d of [2.4, 4.4]) p.lijn("#8fa0b4", 0.6, [[x + 1, y + d], [x + 3.6, y + d - 0.4]]);
    }
    // Het kleed hangt tot op de vloer
    c.fillStyle = "rgba(50,26,12,0.24)";
    c.beginPath();
    c.ellipse(71, -7.6, 38, 2.4, 0, 0, 7);
    c.fill();
    const kleed = (k) => { k.moveTo(42, -42); k.lineTo(100, -42); k.quadraticCurveTo(102, -26, 103.4, -10); for (let i = 0; i < 6; i++) k.quadraticCurveTo(98 - i * 10.8, -5.4, 92.6 - i * 10.8, -10); k.quadraticCurveTo(39.4, -26, 42, -42); k.closePath(); };
    p.vorm("#fbf5e8", kleed, { diep: 1.2 });
    c.save();
    c.beginPath();
    kleed(c);
    c.clip();
    c.fillStyle = "rgba(196,57,45,0.5)";
    for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(74 + i * 10.6, -43); c.lineTo(79.4 + i * 10.6, -43); c.lineTo(79.6 + i * 11.6, -4); c.lineTo(73.8 + i * 11.6, -4); c.fill(); }
    for (let i = 0; i < 4; i++) c.fillRect(34, -40 + i * 9.6, 84, 4.8);
    c.restore();
    for (const [x, d] of [[52, -1.4], [66, -0.4], [80, 0.6], [92, 1.4]]) p.lijn("rgba(90,40,30,0.14)", 2.4, [[x, -38], [x + d, -9]]);
    p.lijn("rgba(110,70,30,0.3)", 1, [[42, -41.6], [100, -41.6]]);
    // Links een nette piramide, rechts blijft het bij één
    for (const [x, y] of [[48, -42], [55, -42], [62, -42], [51.5, -51.2], [58.5, -51.2], [55, -60.4]]) leeg(p, x, y, 0.84);
    glas(p, 71, -41.6, 0.42, "#e6a52c");
    p.blok("#3f5a3a", 77.4, -58, 7.6, 16, { rond: 2, diep: 0.8 });
    p.veel("#3f5a3a", [[78.8, -57], [80, -65], [82.4, -65], [83.6, -57]], { diep: 0.5 });
    p.blok("#caa03a", 79.6, -67.6, 3.2, 3, { rond: 0.8, diep: 0.2 });
    p.blok("#f3e6c4", 77.4, -53, 7.6, 7, { diep: 0.1 });
    p.lijn("rgba(255,255,255,0.4)", 0.9, [[78.8, -56], [78.8, -44]]);
    p.vorm("#e6a52c", (k) => { k.moveTo(94.4, -42.6); k.quadraticCurveTo(99, -44, 101.2, -41.6); k.quadraticCurveTo(102.2, -34, 101.6, -31.4); k.quadraticCurveTo(100.6, -30.4, 100, -32.4); k.lineTo(99.2, -40.6); k.closePath(); }, { diep: 0.2 });
    los(p, 88.4, -43.6, () => glas(p, 0, 3, 0.36, "#e6a52c"), { draai: 1.42 });
  },
  leef(c, { nacht, gloei, t, stil, uur }) {
    kamerlicht(c, KAMER, nacht, uur);
    if (nacht < 0.08) return;
    for (const [x, y] of [[22, -77], [32.5, -78.6], [43, -86], [113, -86], [123.5, -78.6], [134, -77]]) gloei("#ffd98a", x, y, 9, nacht * (stil ? 0.6 : 0.5 + 0.2 * Math.sin(t / 500 + x)));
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
    verloop(p, (k) => k.arc(75, -110, 25, 0, 7), [58, -132, 92, -88], [0, "rgba(255,255,255,0.22)"], [0.45, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,0.35)"]);
    p.vorm("rgba(255,255,255,0.4)", (k) => k.ellipse(62.6, -125, 5.6, 2.8, -0.75, 0, 7), PLAT);
    p.bol("#fbf8ef", 75, -112, 11.6, { diep: 0.5 });
    p.tekst("8", 75, -105.2, { maat: 19, kleur: "#1c1d23", dik: 800 });
    p.sneeuw([[58, -129], [75, -136], [92, -129]], 3.6);
    // Bovenverdieping
    p.blok("#a4583f", 8, -88, 134, 88, { diep: 1.6 });
    p.stenen(9, -84, 132, 24, toeval("sportpub"), "rgba(255,232,206,0.2)", 60);
    p.blok("#efe3c8", 4, -92, 142, 4, { diep: 0.9 });
    p.blok("#dccdae", 7, -88, 136, 2.6, { diep: 0.5 });
    for (let x = 11; x < 141; x += 6.6) p.blok("#efe3c8", x, -88, 3, 3.4, { diep: 0.3 });
    p.sneeuw([[5, -92], [49, -92]], 4);
    p.sneeuw([[101, -92], [145, -92]], 4);
    for (const x of [19, 113]) {
      p.raam(x, -81, 18, 16, { kolommen: 2, rijen: 2, inhoud: "gordijn" });
      p.blok("#efe3c8", x - 3, -64.4, 24, 2, { diep: 0.5 });
    }
    // Dartbord
    p.bol("#22242b", 75, -73.4, 9.6, { diep: 0.8 });
    for (let i = 0; i < 20; i++) p.vorm(i % 2 ? "#efe3c8" : "#2b2e36", (k) => { k.moveTo(75, -73.4); k.arc(75, -73.4, 7.6, (i * ROND) / 20, ((i + 1) * ROND) / 20); k.closePath(); }, PLAT);
    for (const [r, k] of [[7.6, "#c8372c"], [4.6, "#3f8a5a"]]) { c.strokeStyle = k; c.lineWidth = 1; c.beginPath(); c.arc(75, -73.4, r, 0, 7); c.stroke(); }
    p.bol("#c8372c", 75, -73.4, 1.4, PLAT);
    p.lijn("#d9b45a", 0.8, [[77.4, -75.4], [83, -79]], { diep: 0.3 });
    p.veel("#c8372c", [[82, -80.4], [85.6, -81.6], [84.2, -78]], { diep: 0.2 });
    // Hangende bloembakken
    for (const x of [50, 100]) {
      for (const d of [-5, 0, 5]) p.lijn("#2b2e36", 0.5, [[x, -86], [x + d, -76]]);
      p.vorm("#7a5230", (k) => { k.moveTo(x - 6.6, -76.6); k.lineTo(x + 6.6, -76.6); k.quadraticCurveTo(x + 5, -68.6, x, -68.4); k.quadraticCurveTo(x - 5, -68.6, x - 6.6, -76.6); }, { diep: 0.6 });
      for (const [dx, dy, a, b] of [[-5, -76, -5, 3], [5, -76, 5, 3], [-3, -76, -5, -3], [3, -76, 5, -3], [-6, -75, -2, 6], [6, -75, 2, 6], [0, -76, -1.6, -5], [0, -76, 2.4, -4.6]]) blad(p, x + dx, dy, a, b, (a + b) % 2 ? "#5f9c62" : "#4f8a55");
      for (const [dx, dy, k] of [[-5.4, -77, "#d8659a"], [-2, -78.6, "#f5f0e4"], [1.8, -77, "#f2c14a"], [5, -78, "#d8659a"], [-7, -73.4, "#f2c14a"], [7.2, -73.6, "#f5f0e4"], [-0.4, -75.4, "#c8372c"]]) { p.bol(k, x + dx, dy, 1.5, { diep: 0.3 }); p.bol("#f7e08a", x + dx, dy, 0.5, PLAT); }
    }
    // Groene pui met gouden letters
    p.blok(groen, 5, -61, 140, 61, { diep: 1.1 });
    p.blok("#173a2f", 8, -59, 134, 13, { diep: 0.4 });
    p.lijn("#d9b45a", 0.8, [[10, -57], [140, -57]]);
    p.lijn("#d9b45a", 0.8, [[10, -47.6], [140, -47.6]]);
    p.tekst("SPORTPUB", 75, -49, { maat: 10, kleur: "#f2d78c", dik: 800, breed: 66 });
    for (const x of [18, 132]) p.bol("#f2d78c", x, -52.4, 2, { diep: 0.2 });
    for (const x of [30, 75, 120]) {
      c.strokeStyle = "#caa03a";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x, -61);
      c.bezierCurveTo(x, -66, x + 6, -66, x + 6, -61.6);
      c.stroke();
      p.vorm("#caa03a", (k) => { k.moveTo(x + 4.4, -62); k.lineTo(x + 7.6, -62); k.lineTo(x + 9.4, -58.6); k.lineTo(x + 2.6, -58.6); k.closePath(); }, { diep: 0.5 });
    }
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
    for (const x of [43, 65.6]) p.blok("#f0e2c0", x, -41, 1, 30, PLAT);
    verloop(p, vak(14, -41, 74, 30), [14, -41, 60, -11], [0, "rgba(255,255,255,0.16)"], [0.34, "rgba(255,255,255,0.03)"], [0.36, "rgba(255,255,255,0)"]);
    p.blok("#f0e2c0", 10, -10, 82, 2.2, { diep: 0.5 });
    for (const x of [12, 39, 66]) { p.blok("#17392e", x, -6.6, 24, 5, { diep: 0, rand: 0.2 }); p.lijn("rgba(217,180,90,0.7)", 0.5, [[x + 1.4, -5.4], [x + 22.6, -5.4], [x + 22.6, -2.8], [x + 1.4, -2.8], [x + 1.4, -5.4]]); }
    deur(p, 100, 30, "#8a2a2a", { stoep: false, w: 17 });
    p.blok("#f3ead2", 104, -25, 9, 5, { rond: 0.6, diep: 0.4 });
    p.tekst("OPEN", 108.5, -21.3, { maat: 3.4, kleur: "#1f4a3c", dik: 800, breed: 6.8 });
    p.blok("#b9b0a2", 97, -1.6, 23, 1.8, { diep: 0.4 });
    // Uithangbord en bloembakken
    p.lijn("#2b2e36", 1.6, [[142, -78], [158, -78]], { diep: 0.4 });
    for (const x of [147.6, 156.4]) p.lijn("#2b2e36", 0.8, [[x, -78], [x, -74]]);
    p.blok("#f0e2c0", 145, -75, 14, 19, { rond: 1.5, diep: 0.9 });
    glas(p, 152, -58, 0.38, "#e6a52c");
    // Een krijtbord aan de muur
    p.blok("#8a5a34", 123, -42, 17, 21, { rond: 0.8, diep: 0.8 });
    p.blok("#25372e", 124.6, -40.4, 13.8, 17.8, PLAT);
    p.tekst("BIER", 131.5, -34.4, { maat: 4.6, kleur: "#f7f3e6", dik: 800 });
    p.lijn("rgba(247,243,230,0.5)", 0.4, [[126.6, -32.8], [136.4, -32.8]]);
    p.tekst("BITTER-", 131.5, -28.6, { maat: 3.3, kleur: "#f2d78c", dik: 800, breed: 12 });
    p.tekst("BALLEN", 131.5, -25, { maat: 3.3, kleur: "#f2d78c", dik: 800, breed: 12 });
    // Het rek met ballen op de stoep
    p.lijn("#7a4a2c", 2, [[121.6, -0.6], [131.6, -18.6], [141.6, -0.6], [121.6, -0.6]], { diep: 0.7 });
    for (const [x, y, k] of [[126.4, -4, "#efbd2f"], [131.6, -4, "#2f6fb8"], [136.8, -4, "#c8372c"], [129, -8.6, "#7a4a9a"], [134.2, -8.6, "#e07a2c"], [131.6, -13.2, "#3f8a5a"]]) { p.bol(k, x, y, 2.7, { diep: 0.5 }); p.bol("#fbf8ef", x, y, 1.1, PLAT); p.bol("rgba(255,255,255,0.6)", x - 1, y - 1.2, 0.6, PLAT); }
  },
  leef(c, { nacht, gloei, t, stil }) {
    if (nacht < 0.08) return;
    gloei("#ffe6a0", 64, -28, 24, nacht * 0.4);
    for (const x of [36, 81, 126]) gloei("#ffe0a0", x, -54, 17, nacht * 0.42);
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
    laag(-5, 37);
    laag(-44, 32);
    /** Glazuur dat over de rand druipt: per druppel [midden, halve breedte, lengte]. */
    const druip = (kleur, boven, onder, links, rechts, rond, druppels) => p.vorm(kleur, (c) => {
      c.moveTo(links, onder);
      c.lineTo(links, boven + rond);
      c.quadraticCurveTo(links, boven, links + rond, boven);
      c.lineTo(rechts - rond, boven);
      c.quadraticCurveTo(rechts, boven, rechts, boven + rond);
      c.lineTo(rechts, onder);
      for (const [x, b, l] of druppels) {
        c.quadraticCurveTo(x + b + 1.4, onder - 1.6, x + b, onder + l * 0.4);
        c.bezierCurveTo(x + b, onder + l * 1.2, x - b, onder + l * 1.2, x - b, onder + l * 0.4);
        c.quadraticCurveTo(x - b - 0.4, onder - 1.6, x - b - 1.6, onder - 1.2);
      }
      c.closePath();
    }, { diep: 1 });
    druip("#fbf5e8", -45, -38.4, 2.6, 113.4, 2, [[107, 4.4, 5], [92, 6, 3], [76, 4, 6], [58, 7, 2.4], [40, 4, 6], [24, 6, 3], [9, 4.4, 5]]);
    p.lijn("rgba(150,120,80,0.2)", 1, [[5, -40.6], [111, -40.6]]);
    druip("#fffaf0", -85, -72, 0, 116, 9, [[109, 5, 16], [90, 6, 3], [74, 4.6, 19], [58, 6, 3], [42, 4.6, 15], [26, 6, 3], [7, 5, 18]]);
    p.lijn("rgba(160,130,90,0.16)", 1.6, [[8, -76], [108, -76]]);
    for (const [x, d] of [[109, 62], [74, 59], [42, 62], [7, 60]]) p.lijn("rgba(255,255,255,0.95)", 1.3, [[x - 2.4, -d - 8], [x - 2.4, -d]]);
    // Toefjes room met een worteltje, en walnoten ertussen
    for (const x of [40, 76]) {
      p.vorm("#a8703c", (c) => { c.moveTo(x - 6, -85); c.bezierCurveTo(x - 8, -93, x - 1, -94, x, -90.4); c.bezierCurveTo(x + 1, -94, x + 8, -93, x + 6, -85); c.closePath(); }, { diep: 0.6 });
      for (const k of [-1, 1]) p.lijn("rgba(80,44,16,0.5)", 0.8, [[x + k * 4.4, -91], [x + k * 3, -88.6], [x + k * 4.6, -86.6]]);
      p.lijn("rgba(80,44,16,0.5)", 0.8, [[x, -90], [x, -85.4]]);
    }
    for (const x of [20, 58, 96]) {
      for (const [b, y, h] of [[12, -86.6, 4.4], [9, -91, 4], [5.6, -95, 3.4]]) {
        p.vorm("#fffaf0", (c) => c.ellipse(x, y, b, h, -0.1, 0, 7), { diep: 0.6, rand: 0.6 });
        for (let i = -2; i <= 2; i++) p.lijn("rgba(170,140,100,0.2)", 0.8, [[x + (i * b) / 3 + 1.2, y - h * 0.6], [x + (i * b) / 3 - 1.2, y + h * 0.6]]);
      }
      wortel(p, x + 1, -98, 0.72, 0.35);
    }
    for (const x of [14, 82]) p.raam(x, -31, 20, 18, { kolommen: 2, rijen: 2, boog: 9, kozijn: "#fbf5e8", ervoor: true });
    for (const x of [18, 50, 82]) p.raam(x, -66, 16, 14, { kolommen: 2, rijen: 1, kozijn: "#fbf5e8", boog: 6 });
    for (const x of [12, 80]) {
      p.blok("#e8c48c", x, -12.6, 24, 4.6, { rond: 1, diep: 0.6 });
      for (let i = 0; i < 5; i++) blad(p, x + 3 + i * 4.5, -12.4, i % 2 ? 1.4 : -1.4, -4.6, i % 2 ? "#5f9c62" : "#4f8a55");
    }
    deur(p, 50, 27, "#4f8f4a", { stoep: false, w: 16 });
    // Het recept, met een strik erom
    los(p, 147, -1, () => {
      p.blok("#fffaf0", -23, -66, 46, 66, { rond: 2, diep: 1.4 });
      p.blok("#ee7f2d", -23, -66, 46, 13, { rond: 2, diep: 0.2 });
      p.tekst("RECEPT", 0, -56.6, { maat: 8.4, kleur: "#fffaf0", dik: 800 });
      wortel(p, 12, -43, 0.74, 0.3);
      for (const [y, b] of [[-47, 17], [-42.4, 21], [-37.8, 15], [-33.2, 19]]) p.bol("#ee7f2d", -18.4, y, 1, PLAT), p.lijn("rgba(90,70,50,0.45)", 1.1, [[-15, y], [-15 + b, y]]);
      for (const [y, b] of [[-9, 35], [-4.6, 28]]) p.lijn("rgba(90,70,50,0.45)", 1.1, [[-18, y], [-18 + b, y]]);
      p.blok("#d8433a", -23, -26, 46, 5.6, { diep: 0.5 });
      for (const k of [-1, 1]) {
        p.vorm("#b8332a", (q) => { q.moveTo(0, -23); q.lineTo(k * 9.6, -13.6); q.lineTo(k * 6, -14); q.lineTo(k * 3.6, -11.6); q.closePath(); }, { diep: 0.4 });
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
    for (const [y, a] of [[-13.4, 0.8], [-10.4, 0.45]]) p.lijn(`rgba(255,255,255,${a})`, 1.2, Array.from({ length: 9 }, (_, i) => [100 + i * 3.5 + (y + 13.4) * (4 - i) * 0.1, y + Math.sin((i / 8) * Math.PI) * 3]));
    p.vorm("#f2c98c", (q) => { q.moveTo(120, -19); q.quadraticCurveTo(121, -11, 122.6, -10.6); q.quadraticCurveTo(124.4, -11, 125, -19.6); q.closePath(); }, { diep: 0.2 });
  },
};

// ---------------------------------------------------------------------------
// Curry, zelf gemaakt
// ---------------------------------------------------------------------------

const curry = {
  naam: "Curry van het huis", breed: 118, hoog: 108, rook: [66, -96], bakt: true, gloei: [56, -34, 46, "#7a4420"],
  zoek: /curry|ramen|noodle|udon|gyoza|yakitori|takoyaki|teriyaki/,
  tekst: "Het menu is kort: curry. Opscheppen mag zo vaak als je wilt.",
  teken(p) {
    const hout = "#7a4a2c";
    // Dak met pannen
    p.blok("#8a5732", 2, -58, 108, 6, { diep: 0.9 });
    const dak = [[-5, -56], [9, -70], [103, -70], [117, -56]];
    p.veel("#2f3a4b", dak, { diep: 1.5 });
    p.c.save();
    p.c.beginPath();
    dak.forEach(([x, y], i) => (i ? p.c.lineTo(x, y) : p.c.moveTo(x, y)));
    p.c.clip();
    for (let i = 0; i <= 14; i++) p.lijn("rgba(10,14,24,0.36)", 0.9, [[9 + i * 6.7, -71], [-5 + i * 8.7, -55]]);
    for (const y of [-65.6, -61]) p.lijn("rgba(255,255,255,0.1)", 0.8, [[-6, y], [118, y]]);
    p.c.restore();
    p.blok("#3f4c61", 7, -72.4, 98, 3.4, { rond: 1.4, diep: 0.8 });
    p.blok("#caa03a", -5, -57, 122, 1.8, { rond: 0.8, diep: 0.4 });
    p.sneeuw([[-1, -59], [10, -72], [102, -72], [113, -59]], 4.4);
    // Een bord curry op het dak: rijst links, saus rechts, krokant gebakken schnitzel erop
    p.vorm("#d9dfe2", (c) => { c.moveTo(38, -76); c.lineTo(74, -76); c.lineTo(70, -71.6); c.lineTo(42, -71.6); c.closePath(); }, { diep: 0.8 });
    p.vorm("#eef1f0", (c) => { c.moveTo(8, -82); c.bezierCurveTo(18, -73, 34, -73.6, 56, -73.6); c.bezierCurveTo(78, -73.6, 94, -73, 104, -82); c.closePath(); }, { diep: 1.1 });
    p.vorm("#fdfdfb", (c) => c.ellipse(56, -82, 48.6, 5.6, 0, 0, 7), { diep: 0.6 });
    p.c.strokeStyle = "#3d5f94";
    p.c.lineWidth = 1;
    p.c.beginPath();
    p.c.ellipse(56, -82, 45.4, 4.7, 0, 0, 7);
    p.c.stroke();
    p.vorm("#83461b", (c) => { c.moveTo(40, -81); c.bezierCurveTo(48, -91, 62, -91.6, 72, -90); c.bezierCurveTo(86, -88.6, 94, -86, 96, -82); c.bezierCurveTo(88, -78.4, 60, -77.6, 40, -81); }, { diep: 0.7 });
    p.vorm("rgba(255,206,140,0.3)", (c) => c.ellipse(82, -86, 9, 1.4, 0.16, 0, 7), PLAT);
    const rijst = (c) => { c.moveTo(13, -82); c.bezierCurveTo(13, -96, 23, -101, 33, -101); c.bezierCurveTo(44, -101, 52, -95, 53, -82); c.bezierCurveTo(46, -78.4, 22, -78.4, 13, -82); };
    p.vorm("#fffdf6", rijst, { diep: 0.8 });
    verloop(p, rijst, [20, -100, 46, -80], [0, "rgba(255,255,255,0)"], [0.5, "rgba(190,180,150,0.05)"], [1, "rgba(170,156,120,0.26)"]);
    const korrel = toeval("rijst");
    for (let i = 0; i < 90; i++) { const [x, y] = [15 + korrel() * 36, -80.6 - korrel() * 19]; if (((x - 33) / 18) ** 2 + ((y + 81) / 18.6) ** 2 < 0.9) { const a = korrel() * 3; p.lijn("rgba(180,168,136,0.32)", 0.8, [[x, y], [x + Math.cos(a) * 1.5, y + Math.sin(a)]]); } }
    for (let i = 0; i < 4; i++) p.bol("#23262d", 30 + (i % 2) * 5 - i, -99 + i * 1.4, 0.6, PLAT);
    // Plakjes, van achter naar voren
    for (let i = 0; i < 6; i++) los(p, 47 + i * 7, -88.4 + i * 0.7, () => {
      p.vorm("#c07a2a", (c) => { c.moveTo(-3.6, 5); c.quadraticCurveTo(-5, -4, -3, -9.6); c.quadraticCurveTo(0, -11.6, 3, -9.6); c.quadraticCurveTo(4.6, -4, 3.6, 5); c.quadraticCurveTo(0, 6.4, -3.6, 5); }, { diep: 0.7 });
      p.vorm("#f5dfb6", (c) => { c.moveTo(-1.9, 3); c.quadraticCurveTo(-2.7, -3, -1.6, -7.4); c.quadraticCurveTo(0, -8.4, 1.6, -7.4); c.quadraticCurveTo(2.5, -3, 1.9, 3); c.closePath(); }, PLAT);
      for (const [x, y] of [[-3.4, -6], [3.4, -2], [-3.6, 1], [2.8, -8.4]]) p.bol("#e0a552", x, y, 0.7, PLAT);
    }, { draai: 0.3 });
    for (const [x, y, k] of [[90, -83.6, "#e8c668"], [84, -81.4, "#ee7f2d"], [75, -80.6, "#e8c668"], [66, -80.4, "#ee7f2d"], [57.6, -80.6, "#5d8a4f"]]) { p.vorm(k, (c) => c.ellipse(x, y, 3, 2.2, 0.2, 0, 7), { diep: 0.4 }); p.bol("rgba(255,255,255,0.3)", x - 0.9, y - 0.8, 0.7, PLAT); }
    // Lepel in de rijst
    p.lijn("#c9ced2", 1.7, [[22, -92], [6, -106]], { diep: 0.5 });
    p.bol("#dfe3e6", 5.6, -106.4, 1.5, { diep: 0.3 });
    p.sneeuw([[20, -96], [33, -102], [46, -96]], 3);
    // Kraam
    p.blok("#f0dcb4", 8, -53, 96, 32, { diep: 0.3 });
    p.vel.ramen.push({ x: 9, y: -52, w: 94, h: 30, kolommen: 1, rijen: 1, boog: 0, zacht: 0.24, kleur: "#ffcf7a", zaad: 0.03 });
    // Plank met schaaltjes achterin
    p.blok("#a8693c", 82, -38, 20, 1.8, { diep: 0.4 });
    for (const [x, k] of [[84, "#3d5f94"], [90, "#f5f0e4"], [96, "#c8402c"]]) p.vorm(k, (c) => { c.moveTo(x, -41.4); c.lineTo(x + 5, -41.4); c.quadraticCurveTo(x + 4.6, -38, x + 2.5, -38); c.quadraticCurveTo(x + 0.4, -38, x, -41.4); }, { diep: 0.3 });
    // Kok
    p.vorm("#f5f1e6", (c) => { c.moveTo(62, -20); c.lineTo(62, -28); c.quadraticCurveTo(62.6, -33.4, 68, -33.6); c.lineTo(74, -33.6); c.quadraticCurveTo(79.4, -33.4, 80, -28); c.lineTo(80, -20); c.closePath(); }, { diep: 0.6 });
    p.vorm("#2f4a7a", (c) => { c.moveTo(66, -20); c.lineTo(66.4, -29.4); c.lineTo(75.6, -29.4); c.lineTo(76, -20); c.closePath(); }, { diep: 0.3 });
    p.blok("#eab48c", 69, -36, 4, 4, { diep: 0.1 });
    p.bol("#eab48c", 71, -38.6, 4.9, { diep: 0.4 });
    p.vorm("#2a2224", (c) => { c.moveTo(66, -39.4); c.quadraticCurveTo(65.6, -45, 71, -45); c.quadraticCurveTo(76.4, -45, 76, -39.4); c.quadraticCurveTo(71, -42, 66, -39.4); }, PLAT);
    p.blok("#f5f0e4", 65.8, -42.6, 10.4, 2.4, { rond: 1, diep: 0.3 });
    p.bol("#c8402c", 71, -41.4, 0.8, PLAT);
    for (const x of [69.2, 72.8]) p.bol("#2a1c1c", x, -38.4, 0.6, PLAT);
    for (const x of [67.8, 74.2]) p.bol("rgba(226,110,90,0.4)", x, -37, 0.9, PLAT);
    p.c.strokeStyle = "#8a4a2c";
    p.c.lineWidth = 0.7;
    p.c.beginPath();
    p.c.arc(71, -37.4, 1.7, 0.3, 2.8);
    p.c.stroke();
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
    // Hij roert
    p.lijn("#8a5732", 1.5, [[37, -38.6], [52, -31.4]], { diep: 0.4 });
    p.lijn("#f5f1e6", 4, [[65, -29.4], [59, -26.4], [54, -30]], { diep: 0.5 });
    p.bol("#eab48c", 52.6, -31, 2.1, { diep: 0.3 });
    // Een snijplank met wortel, ui en een mes
    p.blok("#d9a763", 82, -24.4, 21, 2, { rond: 0.8, diep: 0.5 });
    los(p, 85, -26.4, () => wortel(p, 0, 0, 0.46), { draai: -1.57 });
    for (const x of [94, 96.4, 98.6]) p.vorm("#ee7f2d", (c) => c.ellipse(x, -26, 1, 1.8, 0.2, 0, 7), { diep: 0.3 });
    p.bol("#c98a4a", 82, -27.2, 2.6, { diep: 0.4 });
    p.lijn("#7a9a58", 0.8, [[82, -29.4], [82.6, -31.4]]);
    // Doek voor de ingang
    p.lijn("#5d3a24", 1.2, [[8, -53], [104, -53]]);
    for (let i = 0; i < 5; i++) {
      const x = 11 + i * 18.2;
      p.vorm("#2f4a7a", (c) => { c.moveTo(x, -53); c.lineTo(x + 17, -53); c.lineTo(x + 16.8, -46); c.quadraticCurveTo(x + 8.5, -45.2, x + 0.2, -46); c.closePath(); }, { diep: 0.5 });
      p.bol("#f5f0e4", x + 8.5, -49.4, 1.9, PLAT);
    }
    // Lampions
    for (const x of [-3, 115]) {
      p.lijn("#2b1b18", 0.8, [[x, -57], [x, -50]]);
      p.vorm("#d8432c", (c) => c.ellipse(x, -42, 6, 7.4, 0, 0, 7), { diep: 0.7 });
      for (const y of [-46, -43.4, -40.6, -38]) p.lijn("rgba(90,14,8,0.34)", 0.6, [[x - 5.4, y], [x, y + 0.7], [x + 5.4, y]]);
      for (const d of [-50, -35.6]) p.blok("#2b1b18", x - 3, d, 6, 1.8, { diep: 0.1, rand: 0 });
      p.lijn("#caa03a", 0.9, [[x, -33.8], [x, -30]]);
      p.vel.ramen.push({ x: x - 4.4, y: -47.6, w: 8.8, h: 11, kolommen: 1, rijen: 1, boog: 4.4, zacht: 0.6, kleur: "#ff9a5c", zaad: 0 });
    }
    for (const x of [16, 96]) { p.lijn("#4a4d54", 1.6, [[x, -8], [x, -1]]); p.lijn("#4a4d54", 1.6, [[x - 4, -0.6], [x + 4, -0.6]], { diep: 0.3 }); p.lijn("#4a4d54", 0.9, [[x - 2.6, -4.4], [x + 2.6, -4.4]]); p.blok("#c8402c", x - 6, -11, 12, 3.2, { rond: 1.4, diep: 0.7 }); }
  },
};

// ---------------------------------------------------------------------------
// De film: met de hele ploeg
// ---------------------------------------------------------------------------

/** Eén gepofte korrel: vier bobbels met een donker hartje. */
function pof(p, x, y, s, r) {
  const draai = r() * 6;
  const licht = r() < 0.22 ? ["#f1cf77", "#f7dd97"] : ["#fbeecb", "#fffaea"];
  for (let i = 0; i < 4; i++) p.bol(licht[i % 2], x + Math.cos(draai + i * 1.57) * s * 0.52, y + Math.sin(draai + i * 1.57) * s * 0.46, s * (0.56 + (i % 3) * 0.05), { diep: i ? 0.15 : 0.5, rand: 0.5 });
  p.c.strokeStyle = "rgba(196,140,60,0.6)";
  p.c.lineWidth = s * 0.14;
  p.c.lineCap = "round";
  p.c.beginPath();
  p.c.arc(x + s * 0.05, y - s * 0.1, s * 0.3, draai, draai + 2);
  p.c.stroke();
  p.bol("rgba(206,142,58,0.75)", x + Math.cos(draai + 0.8) * s * 0.12, y + s * 0.12, s * 0.15, PLAT);
}

/** Een winkelwagen vol popcorn. */
function popcornkar(p, x, r, frisdrank) {
  for (let i = 0; i < 17; i++) {
    const [dx, dy] = [6 + (i % 6) * 5.4 + (r() - 0.5) * 3, -34 - Math.floor(i / 6) * 4.4 + Math.abs((i % 6) - 2.5) * Math.floor(i / 6) * 0.9 + (r() - 0.5) * 2];
    pof(p, x + dx, dy, 4.2, r);
  }
  if (!frisdrank) {
    // Nacho's met saus, en de kaartjes
    los(p, x + 15, -41, () => {
      p.veel("#f3e6c4", [[-7, 0], [7, 0], [5.6, 9], [-5.6, 9]], { diep: 0.6 });
      for (const [a, b, d] of [[-4, -2, -0.4], [0, -4, 0.2], [4, -2, 0.6], [1.6, -0.6, -0.2]]) los(p, a, b, () => p.veel("#eeb23c", [[-3.2, 3], [0, -3.4], [3.2, 3]], { diep: 0.4 }), { draai: d });
      p.blok("#c8372c", -6.4, 3, 12.8, 2.4, PLAT);
    }, { draai: -0.12 });
    los(p, x + 31, -42, () => {
      p.blok("#e9b63c", -4, -9, 7, 14, { rond: 0.8, diep: 0.6 });
      p.lijn("rgba(110,60,10,0.6)", 0.6, [[-2.6, -5.6], [1.6, -5.6]]);
      p.bol("#c8372c", -0.5, -1.4, 1.6, PLAT);
    }, { draai: 0.3 });
  }
  if (frisdrank) {
    p.lijn("#f5f0e4", 1.5, [[x + 27, -46], [x + 30, -58], [x + 34, -59]], { diep: 0.3 });
    p.veel("#c8372c", [[x + 21, -47], [x + 33, -47], [x + 31, -31], [x + 23, -31]], { diep: 0.7 });
    p.veel("#fbf5e8", [[x + 21.6, -42.6], [x + 32.4, -42.6], [x + 31.9, -38], [x + 22.1, -38]], PLAT);
    p.blok("#f5f0e4", x + 20.4, -49, 13.2, 3, { rond: 1, diep: 0.4 });
  }
  p.vorm("rgba(214,222,228,0.42)", (k) => { k.moveTo(x, -34); k.lineTo(x + 40, -34); k.lineTo(x + 36, -13); k.lineTo(x + 6, -13); k.closePath(); }, { diep: 0.5 });
  for (let i = 1; i < 8; i++) p.lijn("#aab4bc", 0.8, [[x + i * 5, -34], [x + 6 + i * 3.75, -13]]);
  for (const [y, a, b] of [[-29, 1.4, 39], [-23.6, 3, 38], [-18.4, 4.5, 37]]) p.lijn("#aab4bc", 0.8, [[x + a, y], [x + b, y]]);
  p.lijn("#8c979f", 1.8, [[x - 1, -34], [x + 40, -34], [x + 36, -13], [x + 6, -13], [x, -34]], { diep: 0.5 });
  p.lijn("#8c979f", 1.8, [[x + 36, -13], [x + 38, -6], [x + 5, -6]], { diep: 0.4 });
  p.lijn("#8c979f", 1.8, [[x + 40, -34], [x + 45, -40]], { diep: 0.4 });
  p.lijn("#2f6fb8", 3.4, [[x + 43, -40.4], [x + 49, -40.4]], { diep: 0.5 });
  for (const w of [9, 34]) { p.blok("#8c979f", x + w - 1.6, -7, 3.2, 3, { diep: 0.2 }); p.bol("#2b2e36", x + w, -2.8, 2.9, { diep: 0.4 }); p.bol("#c9ced2", x + w, -2.8, 1.1, PLAT); }
}

const popcorn = {
  naam: "Popcornbioscoop", breed: 208, hoog: 140,
  zoek: /doomsday|avengers|marvel|\bfilm|\bbios\b|pathé|cinema/,
  tekst: "De hele ploeg gaat mee, dus de popcorn komt per winkelwagen.",
  teken(p, naam) {
    const { c } = p;
    const r = toeval("popcorn");
    // Popcorn, van achter naar voren
    p.vorm("#f3dfae", (k) => { k.moveTo(8, -96); k.quadraticCurveTo(10, -118, 32, -124); k.quadraticCurveTo(56, -132, 80, -124); k.quadraticCurveTo(102, -118, 104, -96); k.closePath(); }, { diep: 0.6 });
    for (let rij = 0; rij < 5; rij++) {
      const n = 9 + rij;
      for (let i = 0; i < n; i++) {
        const x = 56 + (i - (n - 1) / 2) * 8.2 + (r() - 0.5) * 3;
        if (x < 9 || x > 103) continue;
        pof(p, x, -127 + rij * 7.2 + ((x - 56) / 47) ** 2 * (13 - rij * 2.4) + (r() - 0.5) * 3, 6.2 + r(), r);
      }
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
    verloop(p, emmer, [4, 0, 108, 0], [0, "rgba(40,16,30,0.2)"], [0.16, "rgba(40,16,30,0)"], [0.4, "rgba(255,255,255,0.12)"], [0.62, "rgba(40,16,30,0)"], [1, "rgba(40,16,30,0.26)"]);
    verloop(p, emmer, [0, -104, 0, -88], [0, "rgba(40,16,30,0.16)"], [1, "rgba(40,16,30,0)"]);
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
    for (const x of [47, 65]) p.lijn("#d9b45a", 1.2, [[x, -20], [x, -12]], { diep: 0.3 });
    p.lijn("rgba(255,255,255,0.3)", 0.7, [[42.6, 0.8], [69.4, 0.8]]);
    // Palen met een koord
    for (const [a, b] of [[24, 36], [88, 76]]) {
      for (const x of [a, b]) { p.blok("#b98f3c", x - 2.6, -0.6, 5.2, 1.8, { rond: 0.8, diep: 0.4 }); p.blok("#d9b45a", x - 0.9, -13, 1.8, 13, { diep: 0.4 }); p.bol("#efcf7a", x, -14, 1.9, { diep: 0.4 }); }
      p.lijn("#8f1f2a", 2, Array.from({ length: 9 }, (_, i) => [tussen(a, b, i / 8), -11.4 + Math.sin((i / 8) * Math.PI) * 4]), { diep: 0.4 });
    }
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
    for (const [x, y] of [[6, -3], [12, -2], [101, -3], [106, -5], [204, -3]]) pof(p, x, y + 0.4, 3.6, r);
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
    verloop(p, vak(8, -84, 90, 16), [0, -84, 0, -68], [0, "rgba(10,14,20,0.5)"], [1, "rgba(10,14,20,0)"]);
    p.vorm("#25272e", (c) => { c.moveTo(-4, -92); c.quadraticCurveTo(0, -83, 53, -82); c.quadraticCurveTo(106, -83, 110, -92); c.quadraticCurveTo(108, -78, 53, -76); c.quadraticCurveTo(-2, -78, -4, -92); }, { diep: 1.5 });
    const bol = (c) => { c.moveTo(20, -96); c.bezierCurveTo(17, -126, 34, -132, 53, -132); c.bezierCurveTo(72, -132, 89, -126, 86, -96); c.quadraticCurveTo(53, -89, 20, -96); c.closePath(); };
    verloop(p, bol, [20, 0, 88, 0], [0, "rgba(0,0,0,0.2)"], [0.2, "rgba(255,255,255,0.16)"], [0.34, "rgba(255,255,255,0)"], [0.7, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.34)"]);
    // Bandje met een strik en een veer
    p.vorm("#8f2c3b", (c) => { c.moveTo(74, -88); c.lineTo(83, -93.4); c.lineTo(83, -81.6); c.closePath(); }, { diep: 0.5 });
    p.vorm("#8f2c3b", (c) => { c.moveTo(74, -88); c.lineTo(65.6, -92); c.lineTo(65.6, -82); c.closePath(); }, { diep: 0.5 });
    p.blok("#a63a4a", 72, -90.4, 4, 5.4, { rond: 1, diep: 0.4 });
    p.sneeuw([[26, -118], [40, -130], [66, -130], [80, -118]], 4.4);
    // Ogen: een gewoon raam en een monocle met een kettinkje
    p.raam(20, -66, 20, 20, { kolommen: 2, rijen: 2 });
    p.bol("#d9b45a", 75, -56, 14, { diep: 1 });
    p.bol("#54707c", 75, -56, 11, { diep: 0, rand: 0 });
    p.vorm("rgba(255,255,255,0.3)", (c) => c.ellipse(70, -61, 4, 2.4, -0.7, 0, 7), { diep: 0, rand: 0 });
    p.vorm("rgba(255,255,255,0.16)", (c) => { c.moveTo(68, -47); c.lineTo(83, -63); c.arc(75, -56, 11, -0.72, -0.3); c.lineTo(73, -45.4); c.closePath(); }, PLAT);
    p.c.strokeStyle = "#caa03a";
    p.c.lineWidth = 0.9;
    p.c.setLineDash([1.6, 0.9]);
    p.c.beginPath();
    p.c.moveTo(88.4, -51);
    p.c.bezierCurveTo(97, -44, 84, -30, 90, -22);
    p.c.stroke();
    p.c.setLineDash([]);
    p.bol("#e2b64f", 90, -20.6, 2, { diep: 0.4 });
    // Wenkbrauwen, snor en strik
    for (const [x, y, k] of [[30, -70.4, 1], [75, -73.4, -1]]) p.vorm("#3b2a20", (c) => { c.moveTo(x - k * 13, y + 1); c.quadraticCurveTo(x - k * 2, y - 6.4, x + k * 13, y - 0.6); c.quadraticCurveTo(x - k * 1, y - 2, x - k * 13, y + 1); c.closePath(); }, { diep: 0.5 });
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
    for (const k of [-1, 1]) for (const [a, b, d, e] of [[4, -39, 15, -33], [9, -41, 22, -33.4], [16, -40.4, 29, -32]]) p.lijn("rgba(255,226,190,0.13)", 0.8, [[53 + k * a, b], [53 + k * (a + d) * 0.52, (b + e) / 2 - 0.4], [53 + k * d, e]]);
    deur(p, 45, 21, "#7a2230", { stoep: false, w: 16 });
    p.blok("#b9b0a2", 41, -2, 24, 2.2, { diep: 0.5 });
    for (const x of [35, 71]) { p.blok("#2b2e36", x - 1.6, -22, 3.2, 1.2, { diep: 0.3 }); p.blok("#ffe2a0", x - 1.4, -20.8, 2.8, 4, { rond: 0.6, diep: 0.3 }); p.blok("#2b2e36", x - 1.6, -16.8, 3.2, 1, { diep: 0.3 }); }
    // Paraplu tegen de muur
    p.lijn("#25272e", 1.3, [[17, -0.6], [10.8, -33]]);
    p.vorm("#2b2e38", (c) => { c.moveTo(16.4, -3); c.bezierCurveTo(12, -10, 9.4, -20, 9.6, -27.6); c.lineTo(14.6, -28.6); c.bezierCurveTo(18, -21, 18.4, -10, 16.4, -3); c.closePath(); }, { diep: 0.7 });
    p.lijn("rgba(255,255,255,0.2)", 0.6, [[12.2, -27], [15.8, -5]]);
    p.blok("#caa03a", 10, -24, 6.4, 1.4, { diep: 0.2 });
    p.c.strokeStyle = "#a9713f";
    p.c.lineWidth = 2;
    p.c.beginPath();
    p.c.arc(8, -33, 2.8, Math.PI, 0);
    p.c.stroke();
    // Een oude tv op een stapel koffers: seizoen 1, nog een keer
    const { c } = p;
    p.blok("#7a4a2c", 106, -13, 48, 13, { rond: 2, diep: 1 });
    p.blok("#a9713f", 110, -23, 40, 11, { rond: 2, diep: 0.9 });
    for (const [x, y, h] of [[116, -13, 13], [142, -13, 13], [118, -23, 11], [139, -23, 11]]) p.blok("#e2c08a", x, y, 2.6, h, { diep: 0.2 });
    for (const [x, y] of [[117.3, -7], [143.3, -7], [119.3, -17.6], [140.3, -17.6]]) p.blok("#caa03a", x - 1.6, y, 3.2, 2.4, { diep: 0.2 });
    los(p, 130.6, -6.6, () => { p.blok("#e9c25a", -6, -3.2, 12, 6.4, { rond: 1, diep: 0.2 }); p.tekst("LONDON", 0, 1.2, { maat: 2.9, kleur: "#4a2c1c", dik: 800, breed: 10 }); }, { draai: -0.1 });
    p.bol("#6b9aa6", 130, -17.4, 3, { diep: 0.2 });
    p.bol("#f3e6c4", 130, -17.4, 1.6, PLAT);
    p.vorm("#4a2c1c", (k) => { k.arc(130, -58.6, 6, Math.PI, 0); k.closePath(); }, { diep: 0.4 });
    p.lijn("#c9ced2", 1.1, [[130, -62], [119, -76]]);
    p.lijn("#c9ced2", 1.1, [[130, -62], [143, -74]]);
    p.bol("#c9ced2", 119, -76, 1.5, { diep: 0.2 });
    p.bol("#c9ced2", 143, -74, 1.5, { diep: 0.2 });
    p.blok("#6b3f28", 104, -59, 52, 36, { rond: 4, diep: 1.4 });
    p.blok("#2b1d18", 108, -55, 35, 28, { rond: 5, diep: 0.3 });
    p.blok("#a9c9d4", 110, -53, 31, 24, { rond: 5, diep: 0, rand: 0 });
    p.vel.ramen.push({ x: 111.6, y: -51.6, w: 27.8, h: 21.2, kolommen: 1, rijen: 1, boog: 0, zacht: 0.2, kleur: "#cfe6ff", zaad: 0, altijd: true });
    verloop(p, vak(110, -53, 31, 24), [110, -53, 132, -29], [0, "rgba(255,255,255,0.4)"], [0.45, "rgba(255,255,255,0.04)"], [0.46, "rgba(255,255,255,0)"], [1, "rgba(20,40,60,0.2)"]);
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
    los(p, 101, -1, () => {
      p.blok("#23262d", -8, -21, 17, 21, { rond: 1, diep: 0.9 });
      p.blok("#7a2230", -6, -19, 13, 17, PLAT);
      p.tekst("S2", 0.6, -11.6, { maat: 7, kleur: "#f2d78c", dik: 800 });
      p.lijn("#f2d78c", 1.2, [[-8, -6.4], [9, -6.4]]);
      for (const k of [-1, 1]) { p.vorm("#f2d78c", (q) => { q.moveTo(0.4, -6.4); q.bezierCurveTo(0.4 + k * 2, -10, 0.4 + k * 6, -9, 0.4 + k * 4.6, -6.4); q.bezierCurveTo(0.4 + k * 4, -4.8, 0.4 + k * 2, -5.4, 0.4, -6.4); }, { diep: 0.3 }); p.lijn("#f2d78c", 0.9, [[0.4, -6.4], [0.4 + k * 2.6, -3]]); }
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
    for (const [dy, b] of [[-86.4, 1.6], [-88.4, 3], [-90.6, 3.8], [-92.8, 3.4]]) for (const k of [-1, 0, 1]) p.vorm(k ? "#6b9a57" : "#7fb068", (q) => { q.moveTo(157 + k * b * 0.6 - 1.8, dy - 1); q.quadraticCurveTo(157 + k * b * 0.6 - 1.8, dy + 2, 157 + k * b * 0.6, dy + 3); q.quadraticCurveTo(157 + k * b * 0.6 + 1.8, dy + 2, 157 + k * b * 0.6 + 1.8, dy - 1); q.closePath(); }, { diep: 0.2 });
    for (const k of [-1, 1]) blad(p, 157, -94.6, k * 5.4, -1.6, "#4f7a45");
    // Vlag met een glas
    p.lijn("#8a5a34", 1.4, [[157, -109], [157, -129]], { diep: 0.4 });
    p.bol("#d9b45a", 157, -130, 1.4, { diep: 0.3 });
    p.vorm("#e0a52c", (k) => { k.moveTo(157.6, -128); k.bezierCurveTo(163, -131, 168, -125, 174, -128); k.lineTo(174, -117); k.bezierCurveTo(168, -114, 163, -120, 157.6, -117); k.closePath(); }, { diep: 0.7 });
    glas(p, 165.6, -118, 0.21, "#c9782c");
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
    // Schuim: een dikke kraag die er hier en daar overheen loopt, met belletjes
    const kraag = (k) => {
      k.moveTo(1, -96);
      k.bezierCurveTo(-5, -104, 1, -113, 10, -111);
      k.bezierCurveTo(12, -122, 26, -124, 33, -118);
      k.bezierCurveTo(40, -131, 57, -130, 62, -119);
      k.bezierCurveTo(72, -125, 85, -121, 86, -111);
      k.bezierCurveTo(96, -113, 102, -103, 95, -96);
      k.bezierCurveTo(97, -88, 95, -80, 90, -80);
      k.bezierCurveTo(85, -80, 86, -88, 80, -88);
      k.bezierCurveTo(74, -88, 74, -83, 68, -83);
      k.bezierCurveTo(62, -83, 63, -89, 56, -89);
      k.bezierCurveTo(49, -89, 50, -82, 43, -82);
      k.bezierCurveTo(36, -82, 37, -89, 30, -89);
      k.bezierCurveTo(23, -89, 24, -84, 18, -84);
      k.bezierCurveTo(13, -84, 14, -88, 10, -87);
      k.bezierCurveTo(10, -78, 8, -72, 4.6, -72);
      k.bezierCurveTo(0, -72, 1, -84, 1, -96);
    };
    p.vorm("#fffaf0", kraag, { diep: 1.3 });
    verloop(p, kraag, [0, -126, 0, -80], [0, "rgba(255,255,255,0)"], [0.5, "rgba(214,184,130,0.04)"], [1, "rgba(206,168,104,0.34)"]);
    for (const [x, y, s] of [[20, -108, 3], [29, -101, 1.8], [44, -114, 3.4], [55, -106, 2.2], [68, -112, 2.8], [80, -104, 2], [37, -96, 1.6], [66, -98, 1.7], [12, -99, 1.8], [88, -98, 1.6], [50, -96, 1.2]]) { c.strokeStyle = "rgba(190,156,100,0.42)"; c.lineWidth = 0.7; c.beginPath(); c.arc(x, y, s, 0, 7); c.stroke(); p.bol("rgba(255,255,255,0.9)", x - s * 0.3, y - s * 0.3, s * 0.26, PLAT); }
    p.sneeuw([[10, -110], [32, -119], [60, -121], [84, -111]], 3);
    for (const [x, y] of [[18, -62], [62, -62], [18, -34], [62, -34]]) p.raam(x, y, 16, 17, { kolommen: 2, rijen: 2, boog: 7 });
    p.raam(40, -60, 16, 17, { kolommen: 2, rijen: 2, boog: 7 });
    deur(p, 39, 26, "#5a3220", { stoep: false, w: 18 });
    p.blok("#5a3220", 14, -78, 68, 12, { rond: 2, diep: 1 });
    p.tekst("BIERMUSEUM", 48, -69, { maat: 9, kleur: "#f6e3b0", dik: 800, breed: 62 });
    p.blok("#b9b0a2", 35, -2, 26, 2.2, { diep: 0.5 });
    // Vaten op de stoep
    for (const [x, y] of [[104, -7.6], [117.6, -7.6], [110.8, -19.2]]) {
      p.bol("#6f7680", x, y, 7.5, { diep: 0.9 });
      p.bol("#a86c38", x, y, 6.5, { diep: 0.2 });
      c.save();
      c.beginPath();
      c.arc(x, y, 6.4, 0, 7);
      c.clip();
      for (const d of [-3.8, -1.2, 1.4, 4]) p.lijn("rgba(70,36,14,0.5)", 0.7, [[x + d, y - 7], [x + d, y + 7]]);
      p.lijn("#8a5529", 2, [[x - 7, y + 0.4], [x + 7, y + 0.4]]);
      c.restore();
      p.bol("#4a2a18", x, y - 3.4, 0.9, PLAT);
      p.blok("#caa03a", x - 0.9, y + 2.6, 1.8, 2.8, { rond: 0.5, diep: 0.3 });
    }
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
      c.arc(x, -8 - p * 54, 0.8 + (i % 3) * 0.45, 0, ROND);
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
    p.lijn("#8c9097", 1.5, [[11, -84], [11, -97], [2, -103.4]], { diep: 0.4 });
    for (const [x, y, l] of [[8.6, -98.8, 4.4], [5.6, -100.8, 3.6], [2.8, -102.8, 2.8]]) p.lijn("#8c9097", 1, [[x - l * 0.55, y + l * 0.8], [x + l * 0.55, y - l * 0.8]]);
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
    // Waarschuwingsband langs de onderkant
    c.save();
    c.beginPath();
    c.rect(9, -7, 104, 6);
    c.clip();
    p.blok("#f1c232", 9, -7, 104, 6, PLAT);
    for (let i = 0; i < 15; i++) p.veel("#23262d", [[6 + i * 8, -1], [10 + i * 8, -1], [14 + i * 8, -7], [10 + i * 8, -7]], PLAT);
    c.restore();
    // Het raam: binnen staat klaar wat er nog aan moet geloven, en de ruit ligt eruit
    p.blok("#c9ccd2", 14, -60, 50, 34, { diep: 0.7 });
    p.blok("#343843", 16, -58, 46, 30, PLAT);
    verloop(p, vak(16, -58, 46, 30), [16, -58, 16, -28], [0, "rgba(0,0,0,0.34)"], [0.6, "rgba(0,0,0,0)"]);
    p.blok("#4a4f5c", 49, -54, 9, 7, { diep: 0.3 });
    p.blok("#e8b83a", 50.4, -52.6, 6.2, 4.2, PLAT);
    p.lijn("#343843", 0.8, [[51.4, -49.6], [53, -51.2], [54.2, -50], [55.8, -51.8]]);
    p.blok("#7a5a3a", 25, -37, 30, 2, { diep: 0.3 });
    for (let i = 0; i < 6; i++) p.vorm("#f3eee0", (k) => k.ellipse(31, -38 - i * 1.3, 4.6, 1.2, 0, 0, 7), { diep: 0.2 });
    p.vorm("#5f93a8", (k) => { k.moveTo(39.4, -37); k.quadraticCurveTo(37, -42, 40.6, -45); k.lineTo(40, -47.4); k.lineTo(44, -47.4); k.lineTo(43.4, -45); k.quadraticCurveTo(47, -42, 44.6, -37); k.closePath(); }, { diep: 0.4 });
    p.blok("#d9d5c8", 48.6, -43, 5, 6, { rond: 0.8, diep: 0.3 });
    p.lijn("#4b4f5a", 0.9, [[33, -58], [35, -50.6]]);
    p.vorm("#ffd98a", (k) => k.ellipse(35.4, -48.4, 1.8, 2.3, -0.2, 0, 7), { diep: 0.2 });
    p.vel.ramen.push({ x: 17, y: -57, w: 44, h: 28, kolommen: 1, rijen: 1, boog: 0, zacht: 0.2, kleur: "#ffb36b", zaad: 0.1 });
    for (const punten of [[[16, -58], [29, -58], [22, -53], [20, -49]], [[16, -58], [16, -42], [20, -46], [21, -52]], [[62, -58], [62, -43], [57, -47], [53, -54], [55, -58]], [[16, -28], [30, -28], [25, -32], [20, -37], [16, -35]], [[62, -28], [62, -39], [57, -34], [54, -28]], [[38, -28], [50, -28], [46, -31.6], [43, -34]]]) { p.veel("rgba(190,216,226,0.86)", punten, { diep: 0.4, rand: 0.8 }); }
    for (const [a, b] of [[[19, -56], [24, -57]], [[59, -50], [60, -54]], [[19, -31], [22, -29.6]]]) p.lijn("rgba(255,255,255,0.8)", 0.7, [a, b]);
    // Stalen deur, uit het scharnier
    p.blok("#23262d", 78, -38, 24, 38, { diep: 0.3 });
    verlicht(p, 79, -37, 22, 37, 0.18, "#ffb36b", 0.1);
    p.onthoud(p.vel.ramen.at(-1)); // de deur hangt ervoor
    los(p, 101, 0, () => {
      p.blok("#c8402c", -23, -38, 23, 38, { diep: 1.1 });
      for (const [y, h] of [[-35, 13], [-18, 14]]) p.lijn("rgba(90,14,8,0.5)", 0.8, [[-19.6, y], [-3.4, y], [-3.4, y + h], [-19.6, y + h], [-19.6, y]]);
      for (const [x, y, s] of [[-14, -27, 4], [-7, -13, 3.4], [-6, -32, 2.4]]) { verloop(p, (k) => k.ellipse(x, y, s * 1.1, s, 0.3, 0, 7), [x - s, y - s, x + s, y + s], [0, "rgba(70,8,6,0.62)"], [0.55, "rgba(110,16,10,0.2)"], [1, "rgba(255,190,170,0.5)"]); }
      p.blok("#8c9097", -21.6, -20, 3, 5.4, { rond: 0.8, diep: 0.3 });
      p.lijn("#c9ced2", 1.2, [[-20, -17.6], [-15.6, -17]], { diep: 0.3 });
      for (const y of [-33, -6]) p.blok("#8c9097", -1.4, y, 2.6, 4, { diep: 0.3 });
    }, { draai: 0.13 });
    // De moker is er dwars doorheen gegaan
    p.lijn("#b98046", 3.6, [[139, -84], [108, -70]], { diep: 1 });
    p.lijn("#23262d", 4, [[139, -84], [131, -80.4]]);
    p.lijn("rgba(255,255,255,0.3)", 0.8, [[129, -80.6], [112, -73]]);
    los(p, 104, -68, () => {
      p.blok("#8c9097", -7, -10, 13, 20, { rond: 1.6, diep: 1.2 });
      for (const y of [-10, 6.6]) p.blok("#a9aeb5", -7.8, y, 14.6, 3.6, { rond: 1, diep: 0.3 });
      p.lijn("rgba(255,255,255,0.4)", 1, [[-4.4, -5], [-4.4, 5]]);
    }, { draai: 0.42 });
    // De O is hier beland, tussen de rest
    los(p, 70, -7, () => { p.blok("#f1c232", -7, -8, 14, 16, { diep: 0.9 }); p.tekst("O", 0, 5, { maat: 14, kleur: "#23262d", dik: 800 }); }, { draai: -0.5 });
    los(p, 30, -10, () => {
      p.blok("#2c2f37", -16, -12, 32, 22, { rond: 2, diep: 1.3 });
      p.blok("#7fa6b8", -13, -9.4, 26, 16, PLAT);
      for (const [x, y] of [[-13, -8], [5, -9], [13, 1], [-5, 6.6], [9, 6]]) p.lijn("#eef7fa", 0.9, [[-2, -2], [x, y]]);
    }, { draai: -0.16 });
    // Een printer die het nooit deed
    p.veel("#f7f5ee", [[117, -15], [119, -25], [131, -24], [130.6, -15]], { diep: 0.4 });
    for (const y of [-21.6, -19.4]) p.lijn("rgba(60,70,90,0.4)", 0.7, [[120.4, y], [128.4, y + 0.5]]);
    p.blok("#d9dbdd", 111, -16, 27, 13, { rond: 2, diep: 0.9 });
    p.blok("#c3c7cc", 111, -16, 27, 4, { rond: 1.6, diep: 0 });
    p.blok("#23262d", 114, -9.6, 17, 2, { rond: 0.6, diep: 0, rand: 0 });
    p.bol("#d8433a", 134.4, -9, 1, PLAT);
    p.bol("#5fae62", 134.4, -6, 1, PLAT);
    p.lijn("#3a3d44", 1, [[121, -16], [124, -12], [121.6, -9], [126, -3]]);
    p.lijn("#3a3d44", 0.8, [[124, -12], [128, -13]]);
    p.veel("#f7f5ee", [[114, -8.6], [130, -8.6], [134, -1], [117, 0]], { diep: 0.4 });
    for (const [a, b] of [[-6, 0.4], [-4, 1.4]]) p.lijn("rgba(60,70,90,0.4)", 0.7, [[118 + b, a], [129 + b, a]]);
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
    p.vorm("#dfe2e6", (k) => { k.moveTo(38, -74); k.lineTo(44.6, -94); k.quadraticCurveTo(45.4, -96.4, 48, -96.4); k.lineTo(74, -96.4); k.quadraticCurveTo(76.6, -96.4, 77.4, -94); k.lineTo(84, -74); k.closePath(); }, { diep: 1 });
    p.blok("#8b9097", 52, -99, 18, 3, { rond: 0.8, diep: 0.5 });
    p.blok("#cfd3d8", 6, -80, 108, 30, { rond: 5, diep: 1.5 });
    verloop(p, (k) => k.roundRect(6, -80, 108, 30, 5), [0, -80, 0, -62], [0, "rgba(255,255,255,0.42)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(40,46,66,0.28)"]);
    p.lijn("rgba(60,66,84,0.4)", 0.8, [[9, -67], [111, -67]]);
    p.raam(50, -93.4, 22, 10, { kolommen: 1, rijen: 1, kozijn: "#b7bcc2", glas: "#dfeef2" });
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
    p.blok("#8b9097", 91, -80, 15, 1.8, { rond: 0.8, diep: 0.3 });
    p.lijn("rgba(255,255,255,0.4)", 1, [[94.6, -84.6], [101, -84.6]]);
    for (const x of [8, 112]) { p.bol("#8b9097", x, -70, 2.6, { diep: 0.5 }); p.bol("#3a3f4a", x, -70, 1.1, PLAT); }
    p.lijn("rgba(255,255,255,0.12)", 0.8, [[8, -60.6], [112, -60.6]]);
    // Lens
    p.bol("#8f959d", 64, -34, 31, { diep: 1.6 });
    for (let i = 0; i < 44; i++) { const h = (i / 44) * ROND; p.lijn("rgba(40,44,54,0.42)", 1, [[64 + Math.cos(h) * 28.4, -34 + Math.sin(h) * 28.4], [64 + Math.cos(h) * 30.4, -34 + Math.sin(h) * 30.4]]); }
    p.bol("#1b1d23", 64, -34, 27, { diep: 0.6 });
    p.c.strokeStyle = "rgba(255,255,255,0.28)";
    p.c.lineWidth = 0.9;
    for (const s of [24.4, 21]) p.c.beginPath(), p.c.arc(64, -34, s, 0, 7), p.c.stroke();
    p.bol("#2f4a68", 64, -34, 17.4, { diep: 0.3 });
    for (let i = 0; i < 12; i++) { const h = Math.PI * (0.62 + i * 0.07); p.lijn("rgba(245,240,228,0.75)", 0.7, [[64 + Math.cos(h) * 22, -34 - Math.sin(h) * 22], [64 + Math.cos(h) * (i % 3 ? 23.2 : 24), -34 - Math.sin(h) * (i % 3 ? 23.2 : 24)]]); }
    verloop(p, (k) => k.arc(64, -34, 17.4, 0, 7), [52, -48, 76, -20], [0, "rgba(120,190,220,0.5)"], [0.5, "rgba(120,90,180,0.16)"], [1, "rgba(10,14,40,0.5)"]);
    p.bol("#3f7396", 64, -34, 12, { diep: 0, rand: 0 });
    verloop(p, (k) => k.arc(64, -34, 12, 0, 7), [56, -44, 72, -24], [0, "rgba(190,236,246,0.6)"], [0.5, "rgba(70,110,170,0.1)"], [1, "rgba(16,20,56,0.6)"]);
    p.bol("#16202e", 64, -34, 5, PLAT);
    p.vorm("rgba(255,255,255,0.72)", (c) => c.ellipse(57, -42, 5, 3, -0.7, 0, 7), { diep: 0, rand: 0 });
    p.bol("rgba(255,255,255,0.35)", 71, -27, 2.2, { diep: 0, rand: 0 });
    p.tekst("FOTO", 22, -52, { maat: 8, kleur: WIT, dik: 800 });
    p.blok("#e0a52c", 13, -26, 17, 26, { diep: 0.6 });
    p.raam(16, -22.6, 11, 9, { kolommen: 1, rijen: 1, kozijn: "#e0a52c" });
    p.bol("#5b3a12", 27, -11, 1.1, { diep: 0, rand: 0 });
    p.blok("rgba(90,54,10,0.24)", 16, -10.4, 8.6, 7.6, PLAT);
    p.blok("#b9b0a2", 11, -1.8, 21, 2, { diep: 0.5 });
    p.lijn("#8a5a34", 1.2, [[21.4, -29], [21.4, -31]]);
    p.vorm("#ffe2a0", (k) => { k.moveTo(18.6, -26.4); k.lineTo(19.6, -29.4); k.lineTo(23.4, -29.4); k.lineTo(24.4, -26.4); k.closePath(); }, { diep: 0.4 });
    // De set: een zomerse achterwand van papier, met de 924 als ster
    const { c } = p;
    for (const x of [128, 230]) { p.lijn("#4a4f59", 2.4, [[x, 0], [x, -88]], { diep: 0.6 }); p.lijn("#4a4f59", 1.6, [[x - 6, 0], [x, -9], [x + 6, 0]], { diep: 0.3 }); }
    const doek = (k) => { k.moveTo(131, -84); k.lineTo(227, -84); k.lineTo(227, -12); k.quadraticCurveTo(228, 0, 240, 3); k.lineTo(118, 3); k.quadraticCurveTo(130, 0, 131, -12); k.closePath(); };
    p.vorm("#f8d489", doek, { diep: 1.4 });
    c.save();
    c.beginPath();
    doek(c);
    c.clip();
    verloop(p, vak(118, -84, 122, 60), [0, -84, 0, -26], [0, "#f3a65f"], [0.5, "#f8cf82"], [1, "#fbe3a6"]);
    const zon = (k) => k.arc(181, -45, 27, 0, 7);
    p.bol("#ef7d4c", 181, -45, 27, PLAT);
    verloop(p, zon, [0, -72, 0, -22], [0, "#f9c75a"], [0.5, "#f08a48"], [1, "#dd5a4c"]);
    c.save();
    c.beginPath();
    zon(c);
    c.clip();
    for (const [y, h] of [[-47, 1.2], [-41.6, 1.9], [-35.8, 2.6], [-29.6, 3.4]]) p.blok("#fad894", 150, y, 62, h, PLAT);
    c.restore();
    // Zee, met de zon erin, en een strand
    p.blok("#4f9ea3", 110, -25.4, 140, 15, PLAT);
    verloop(p, vak(110, -25.4, 140, 15), [0, -25, 0, -11], [0, "rgba(255,255,255,0.05)"], [1, "rgba(255,255,255,0.36)"]);
    for (const [x, y, b] of [[170, -23.4, 22], [174, -20.8, 15], [168, -18.4, 25], [140, -22, 8], [207, -21.4, 9], [136, -17.6, 11], [214, -17, 8]]) p.lijn(x > 160 && x < 195 ? "rgba(255,206,130,0.85)" : "rgba(255,255,255,0.45)", 1, [[x, y], [x + b, y]]);
    p.vorm("#f3e2b4", (k) => { k.moveTo(110, -12); k.quadraticCurveTo(150, -16, 180, -13); k.quadraticCurveTo(210, -10, 250, -14); k.lineTo(250, 6); k.lineTo(110, 6); k.closePath(); }, { diep: 0.2 });
    // Palmen
    for (const [x, h, s, k] of [[140, 50, 1, 1], [219, 58, 1.1, -1]]) {
      const top = [x + k * 6, -14 - h];
      p.vorm("#7a4e3a", (q) => { q.moveTo(x - 2, -12); q.quadraticCurveTo(x - 1 + k * 1, -14 - h * 0.6, top[0] - 1, top[1]); q.lineTo(top[0] + 1, top[1]); q.quadraticCurveTo(x + 2.4 + k * 1, -14 - h * 0.6, x + 2.4, -12); q.closePath(); }, { diep: 0.3 });
      for (const [dx, dy] of [[-17, 5], [-14, -5], [-5, -10], [7, -9], [15, -4], [17, 6], [-9, 11], [9, 11]]) p.vorm(dx % 2 ? "#3f7d5a" : "#356d50", (q) => { q.moveTo(top[0], top[1]); q.quadraticCurveTo(top[0] + dx * 0.55 * s, top[1] + (dy - 7) * s, top[0] + dx * s, top[1] + dy * s); q.quadraticCurveTo(top[0] + dx * 0.5 * s, top[1] + (dy * 0.4 - 1) * s, top[0], top[1]); }, { diep: 0.25 });
      for (const [dx, dy] of [[-1.6, 1.4], [1.6, 1.6]]) p.bol("#8a5a34", top[0] + dx, top[1] + dy, 1.4, { diep: 0.2 });
    }
    for (const [x, y, s] of [[160, -76, 1], [167, -72, 0.7], [199, -77, 0.8]]) { c.strokeStyle = "#8a4a3a"; c.lineWidth = 1; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 4 * s, y - 1); c.quadraticCurveTo(x - 2 * s, y - 3 * s, x, y); c.quadraticCurveTo(x + 2 * s, y - 3 * s, x + 4 * s, y - 1); c.stroke(); }
    verloop(p, vak(110, -84, 140, 16), [0, -84, 0, -72], [0, "rgba(90,40,20,0.3)"], [1, "rgba(90,40,20,0)"]);
    c.restore();
    p.blok("#e9e2d2", 124, -89, 110, 6, { rond: 3, diep: 0.9 });
    for (const x of [122.6, 235.4]) p.bol("#4a4f59", x, -86, 2.6, { diep: 0.5 });
    p.sneeuw([[126, -89], [232, -89]], 3);
    los(p, 134, 1, () => auto(p), { maat: 0.8 });
    // Studiolampen
    p.lijn("#2b2e36", 1.8, [[243, 0], [243, -66]], { diep: 0.5 });
    p.lijn("#2b2e36", 1.4, [[236, 1], [243, -10], [250, 1]], { diep: 0.3 });
    p.blok("#4a4f59", 241, -40, 4, 4, { rond: 1, diep: 0.4 });
    los(p, 244, -72, () => {
      p.vorm("#2b2e36", (k) => { k.moveTo(8, -5); k.lineTo(-5, -15); k.lineTo(-5, 15); k.lineTo(8, 5); k.closePath(); }, { diep: 1 });
      p.blok("#4a4f59", 5, -5.4, 7, 10.8, { rond: 1.4, diep: 0.5 });
      p.blok("#fffbee", -8.4, -16, 4, 32, { rond: 1.4, diep: 0.6 });
      for (const y of [-6, 6]) p.lijn("rgba(255,255,255,0.14)", 0.8, [[-4, y * 1.8], [7, y * 0.6]]);
    }, { draai: -0.2 });
    // Er wordt ook gefilmd
    for (const [a, b] of [[107, 113.4], [121, 114.6]]) p.lijn("#2b2e36", 1.6, [[a, 1.6], [b, -21]], { diep: 0.5 });
    p.lijn("#2b2e36", 1.6, [[114, -21], [114.6, 2.4]]);
    p.lijn("#4a4f59", 0.9, [[110.4, -10], [117.8, -10]]);
    p.blok("#4a4f59", 110.6, -23, 7, 3, { rond: 0.8, diep: 0.4 });
    p.blok("#3a3f4a", 104, -34, 19, 12, { rond: 2, diep: 0.9 });
    p.blok("#4a505d", 106, -32, 9, 8, { rond: 1, diep: 0, rand: 0.3 });
    p.veel("#23262d", [[123, -31], [129.4, -34], [129.4, -22], [123, -25]], { diep: 0.5 });
    for (const x of [108.4, 118]) { p.bol("#23262d", x, -38, 4.8, { diep: 0.5 }); p.bol("#8f959d", x, -38, 3.4, { diep: 0, rand: 0.3 }); for (let i = 0; i < 3; i++) p.bol("#23262d", x + Math.cos(i * 2.1) * 1.9, -38 + Math.sin(i * 2.1) * 1.9, 0.9, PLAT); }
    p.bol("#ff4a3d", 119.6, -31.4, 1.4, PLAT);
    los(p, 93, 1, () => {
      p.blok("#23262d", -10, -13, 21, 14, { rond: 1, diep: 0.8 });
      los(p, -10, -14, () => { p.blok("#f5f0e4", 0, -4, 21, 4.4, { diep: 0.5 }); for (let i = 0; i < 4; i++) p.veel("#23262d", [[1 + i * 5.4, 0], [3.6 + i * 5.4, 0], [5.4 + i * 5.4, -3.6], [2.8 + i * 5.4, -3.6]], PLAT); }, { draai: -0.24 });
      p.lijn("#f5f0e4", 0.8, [[-7, -9], [8, -9]]);
      p.lijn("#f5f0e4", 0.8, [[-7, -5], [8, -5]]);
      p.lijn("#f5f0e4", 0.8, [[0.6, -9], [0.6, -5]]);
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
      c.arc(119.6, -31.4, 1.6, 0, ROND);
      c.fill();
      gloei("#ff4a3d", 119.6, -31.4, 8, 0.35 + nacht * 0.4);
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
