// Gebouwen voor dingen die jullie al gedaan hebben, met een tankstation dat groeit.
// Een gebouw met `trappen` is herhaalbaar: elke keer telt mee, en vanaf een bepaald aantal wordt het groter.
// Zie reserve.js voor hoe een plan zijn gebouw krijgt.

import { klem, toeval, tussen } from "./papier.js?v=4";
import { auto, deur } from "./gebouwen.js?v=10";

const WIT = "#f5f0e4";
const ROND = Math.PI * 2;
const los = { diep: 0, rand: 0 };

/** Vul een pad met licht dat 's avonds aangaat, met een gloed eromheen. */
function licht(c, pad, { nacht, gloei }, kleur, [x, y, r], sterkte = 0.9) {
  if (nacht < 0.08) return;
  c.globalAlpha = Math.min(1, nacht * 1.4) * sterkte;
  c.fillStyle = kleur;
  c.beginPath();
  pad(c);
  c.fill();
  c.globalAlpha = 1;
  gloei(kleur, x, y, r, nacht * 0.3);
}

/** Een vol raam (etalage) dat 's avonds zacht verlicht is, zodat je ziet wat erin staat. */
const etalage = (p, x, y, w, h, zacht = 0.35, kleur = "#ffdca0") => p.vel.ramen.push({ x, y, w, h, kolommen: 1, rijen: 1, boog: 0, zacht, kleur, zaad: 0.02 });

// ---------------------------------------------------------------------------
// Motorpak halen: een helm waar je in kunt, met een blauwe scooter tussen de zware motoren
// ---------------------------------------------------------------------------

const VIZIER = (k) => { k.moveTo(47, -76); k.bezierCurveTo(68, -84, 100, -82, 118, -72); k.quadraticCurveTo(124, -56, 120, -40); k.bezierCurveTo(98, -34, 72, -34, 55, -40); k.quadraticCurveTo(44, -56, 47, -76); k.closePath(); };

function motorfiets(p, x, lak) {
  const zwart = "#22242a";
  for (const wx of [x + 9, x + 42]) p.bol(zwart, wx, -8.6, 8.6, { diep: 0.6, rand: 0.15 }), p.bol("#9ba0a8", wx, -8.6, 5.4, los), p.bol(zwart, wx, -8.6, 4.2, los), p.bol("#c9cdd2", wx, -8.6, 1.5, los);
  p.lijn("#b9bec6", 2, [[x + 42, -8.6], [x + 35, -27]], { diep: 0.4 });
  p.lijn(zwart, 2.4, [[x + 9, -8.6], [x + 21, -12]]);
  p.vorm("#7d828b", (k) => k.roundRect(x + 17, -17, 15, 11, 3), { diep: 0.6 });
  for (const d of [0, 3, 6]) p.lijn("rgba(20,20,26,0.5)", 0.7, [[x + 19, -14 + d], [x + 30, -14 + d]]);
  p.lijn("#c9cdd2", 2.6, [[x + 20, -6], [x + 5, -5]], { diep: 0.4 });
  p.vorm(lak, (k) => { k.moveTo(x + 17, -19); k.quadraticCurveTo(x + 20, -28, x + 30, -28); k.quadraticCurveTo(x + 37, -28, x + 37, -21); k.quadraticCurveTo(x + 28, -17, x + 17, -19); k.closePath(); }, { diep: 0.7, rand: 0.5 });
  p.vorm(zwart, (k) => { k.moveTo(x + 2, -25); k.quadraticCurveTo(x + 10, -20, x + 20, -22); k.lineTo(x + 18, -17); k.quadraticCurveTo(x + 8, -16, x + 2, -25); k.closePath(); }, { diep: 0.5 });
  p.lijn(zwart, 1.8, [[x + 35, -28], [x + 30, -33]]);
  p.bol("#ffe9a8", x + 39, -26, 2.6, { diep: 0.4 });
}

function scooter(p, x) {
  const blauw = "#2f7fc4";
  for (const wx of [x + 6, x + 31]) p.bol("#22242a", wx, -5.4, 5.4, { diep: 0.5, rand: 0.15 }), p.bol("#c9cdd2", wx, -5.4, 2.6, los);
  p.vorm(blauw, (k) => { k.moveTo(x, -9); k.quadraticCurveTo(x + 1, -19, x + 11, -19); k.lineTo(x + 16, -9); k.lineTo(x + 24, -8); k.lineTo(x + 28, -24); k.lineTo(x + 32, -24); k.lineTo(x + 33, -9); k.quadraticCurveTo(x + 24, -4, x + 12, -5); k.closePath(); }, { diep: 0.8, rand: 0.5 });
  p.vorm("#3a2a26", (k) => k.roundRect(x + 1, -21.6, 13, 3.4, 1.6), { diep: 0.4 });
  p.lijn("#22242a", 1.6, [[x + 30, -24], [x + 29, -29], [x + 25, -30]]);
  p.bol("#ffe9a8", x + 32.4, -22, 1.9, { diep: 0.3 });
}

/** Drie poppen achter het vizier; de middelste heeft het mooiste pak. */
function pakken(p) {
  [[66, 0.86, "#2b2d35", "#e8e4da"], [104, 0.86, "#7a2230", "#e8e4da"], [85, 1.06, "#17181d", "#c8372c"]].forEach(([x, s, k, band]) => {
    const y = -36;
    p.vorm(k, (q) => { q.moveTo(x - 6 * s, y); q.lineTo(x - 5 * s, y - 16 * s); q.lineTo(x - 9 * s, y - 15 * s); q.quadraticCurveTo(x - 9 * s, y - 29 * s, x - 4 * s, y - 30 * s); q.lineTo(x + 4 * s, y - 30 * s); q.quadraticCurveTo(x + 9 * s, y - 29 * s, x + 9 * s, y - 15 * s); q.lineTo(x + 5 * s, y - 16 * s); q.lineTo(x + 6 * s, y); q.closePath(); }, { diep: 0.6, rand: 0.35 });
    p.lijn(band, 1.4 * s, [[x - 6 * s, y - 27 * s], [x, y - 20 * s], [x + 6 * s, y - 27 * s]]);
    p.lijn(band, 0.8, [[x, y - 20 * s], [x, y - 10 * s]]);
    p.bol("#d9cbb5", x, y - 34 * s, 3.4 * s, { diep: 0.3 });
  });
}

const motorpak = {
  naam: "Motorzaak in een helm", breed: 230, hoog: 114,
  zoek: /motor(pak|kleding|zaak|winkel|helm|spullen)|motoport|\bhelm\b/,
  tekst: "Alles half geld. Er stond één scooter tussen alle motoren.",
  teken(p) {
    const { c } = p;
    const schaal = (k) => { k.moveTo(18, 0); k.quadraticCurveTo(8, -14, 7, -44); k.bezierCurveTo(6, -92, 36, -112, 68, -112); k.bezierCurveTo(100, -112, 119, -96, 121, -72); k.lineTo(125, -30); k.quadraticCurveTo(126, -8, 110, 0); k.closePath(); };
    p.vorm("#f4f1ea", schaal, { diep: 1.7, rand: 0.6 });
    c.save();
    c.beginPath();
    schaal(c);
    c.clip();
    // Strepen over het dak naar achteren
    p.vorm("#1f2127", (k) => { k.moveTo(96, -116); k.bezierCurveTo(50, -108, 24, -88, 18, -40); k.lineTo(0, -40); k.lineTo(0, -116); k.closePath(); }, los);
    p.vorm("#c8372c", (k) => { k.moveTo(108, -116); k.bezierCurveTo(60, -102, 32, -84, 26, -40); k.lineTo(18, -40); k.bezierCurveTo(24, -88, 50, -108, 96, -116); k.closePath(); }, los);
    p.vorm("rgba(40,40,60,0.12)", (k) => { k.moveTo(0, 0); k.lineTo(0, -34); k.quadraticCurveTo(60, -22, 130, -26); k.lineTo(130, 0); k.closePath(); }, los);
    p.vorm("rgba(255,255,255,0.35)", (k) => k.ellipse(48, -96, 20, 5, -0.55, 0, 7), los);
    c.restore();
    p.lijn("rgba(60,60,80,0.35)", 1, [[56, -36], [70, -25], [124, -27]]);
    // Vizier: de etalage met het pak erin
    p.vorm("#1f2127", VIZIER, { diep: 1.2, rand: 0.5 });
    p.lijn("#1f2127", 4.4, [[47, -76], [44, -56], [54, -40]]);
    p.bol("#c8372c", 40, -58, 7, { diep: 0.8 });
    p.bol("#f4f1ea", 40, -58, 3, { diep: 0.3 });
    c.save();
    c.beginPath();
    VIZIER(c);
    c.clip();
    c.fillStyle = "#42525e";
    c.beginPath();
    c.ellipse(85, -57, 34, 20, 0, 0, 7);
    c.fill();
    pakken(p);
    c.fillStyle = "rgba(255,255,255,0.15)";
    c.beginPath();
    c.moveTo(56, -34); c.lineTo(84, -84); c.lineTo(98, -84); c.lineTo(70, -34);
    c.fill();
    c.restore();
    // Luchtgaten in de kin, deur en uitverkoop
    for (const d of [0, 5, 10]) p.lijn("#1f2127", 2, [[100 + d * 0.4, -20 + d], [117 - d * 0.5, -21 + d]]);
    deur(p, 30, 27, "#c8372c", { stoep: false, w: 18 });
    p.sneeuw([[24, -92], [44, -107], [68, -112], [96, -106], [114, -90]], 4.6);
    c.save();
    c.translate(76, -13);
    c.rotate(-0.07);
    p.blok("#f0b429", -19, -8, 38, 15, { rond: 2, diep: 0.9 });
    p.tekst("-50%", 0, 4, { maat: 12, kleur: "#7a1d18", dik: 800 });
    c.restore();
    motorfiets(p, 92, "#8c2f2a");
    scooter(p, 143);
    motorfiets(p, 178, "#3a3d46");
  },
  leef(c, o) {
    licht(c, VIZIER, o, "#ffd28a", [84, -58, 62], 0.34);
    if (o.stil) return;
    // Af en toe glijdt er een glimlicht over het vizier
    const t = (o.t % 7000) / 1100;
    if (t > 1) return;
    c.save();
    c.beginPath();
    VIZIER(c);
    c.clip();
    c.fillStyle = `rgba(255,255,255,${0.34 * Math.sin(t * Math.PI)})`;
    const x = tussen(30, 132, t);
    c.beginPath();
    c.moveTo(x, -90); c.lineTo(x + 9, -90); c.lineTo(x - 9, -30); c.lineTo(x - 18, -30);
    c.fill();
    c.restore();
  },
};

// ---------------------------------------------------------------------------
// Feest: een feesthoed als tent, met acht stokbroden op tafel
// ---------------------------------------------------------------------------

const BALLONNEN = [[134, -78, "#e2574c", 0], [146, -88, "#f0b429", 1.7], [154, -72, "#4f8fc4", 3.1]];
const HOED = (k) => { k.moveTo(62, -122); k.lineTo(116, -22); k.quadraticCurveTo(62, -8, 8, -22); k.closePath(); };

const feest = {
  naam: "Feesttent met stokbrood", breed: 168, hoog: 138,
  zoek: /feest(?!dag)|verjaardag|\bparty\b|hitster|housewarming|tuinfeest/,
  tekst: "Acht stokbroden, en de muziek staat aan.",
  teken(p) {
    const { c } = p;
    p.blok("#efe5d0", 14, -26, 96, 26, { diep: 1.2 });
    for (let i = 0; i < 8; i++) p.blok(i % 2 ? "#efe5d0" : "#d96f4e", 14 + i * 12, -26, 12, 26, los);
    p.blok("#3b2438", 49, -28, 26, 28, { diep: 0.4 });
    etalage(p, 50, -27, 24, 27, 0.7, "#ff9ec8");
    p.vorm("#2f7f86", HOED, { diep: 1.7, rand: 0.4 });
    c.save();
    c.beginPath();
    HOED(c);
    c.clip();
    // Banen om de hoed, met stippen
    for (const [y, h, k] of [[-104, 9, "#f0b429"], [-80, 12, "#e2574c"], [-51, 14, "#f0b429"]]) p.vorm(k, (q) => { q.moveTo(-6, y - 8); q.quadraticCurveTo(62, y + 10, 130, y - 8); q.lineTo(130, y - 8 + h); q.quadraticCurveTo(62, y + 10 + h, -6, y - 8 + h); q.closePath(); }, los);
    const r = toeval("feesthoed");
    for (let i = 0; i < 26; i++) {
      const y = -112 + r() * 92;
      p.bol(["#f7efe0", "#f7c9d4", "#ffffff"][i % 3], 62 + (r() - 0.5) * (y + 122) * 1.05, y, 2.1, los);
    }
    p.vorm("rgba(10,30,50,0.16)", (q) => { q.moveTo(62, -122); q.lineTo(130, 0); q.lineTo(84, 0); q.closePath(); }, los);
    c.restore();
    // Rand met franje en de pompon
    for (let i = 0; i < 13; i++) { const x = 10 + i * 8.7; const y = -22 + 8.4 * (1 - ((x - 62) / 54) ** 2); p.vorm(["#e2574c", "#f7efe0", "#f0b429"][i % 3], (q) => { q.moveTo(x - 4.6, y - 2); q.lineTo(x + 4.6, y - 2); q.lineTo(x, y + 7); q.closePath(); }, { diep: 0.5 }); }
    for (let i = 0; i < 11; i++) { const h = (i / 11) * ROND; p.vorm(i % 2 ? "#e2574c" : "#f7efe0", (q) => q.ellipse(62 + Math.cos(h) * 5, -125 + Math.sin(h) * 5, 5, 2.6, h, 0, 7), { diep: 0.5 }); }
    p.bol("#f0b429", 62, -125, 3.6, { diep: 0.4 });
    p.sneeuw([[40, -84], [62, -122], [84, -84]], 4);
    // Paal met slinger
    p.lijn("#8a6a48", 2.6, [[164, 0], [164, -66]], { diep: 0.6 });
    const touw = (t) => [tussen(92, 164, t), tussen(-68, -66, t) + 58 * t * (1 - t)];
    p.lijn("#5d4632", 0.8, Array.from({ length: 13 }, (_, i) => touw(i / 12)));
    for (let i = 0; i < 7; i++) { const [x, y] = touw((i + 0.6) / 7.4); p.veel(["#e2574c", "#f7efe0", "#f0b429", "#2f7f86"][i % 4], [[x - 3.8, y], [x + 3.8, y + 0.4], [x, y + 8]], { diep: 0.4 }); }
    // Tafel met stokbroden, kaas en een stapel muziekkaarten
    p.blok("#f7f1e4", 108, -19, 50, 5, { diep: 0.9 });
    p.vorm("#f7f1e4", (q) => { q.moveTo(108, -15); for (let i = 0; i < 5; i++) q.quadraticCurveTo(113 + i * 10, -7, 118 + i * 10, -15); q.closePath(); }, { diep: 0.4 });
    for (const x of [112, 152]) p.lijn("#8a6a48", 2.2, [[x, -12], [x, 0]], { diep: 0.4 });
    for (let i = 0; i < 8; i++) {
      const hoek = -0.5 + i * 0.14;
      p.lijn("#c98a3f", 4.2, [[122 + i * 0.8, -24], [122 + i * 0.8 + Math.sin(hoek) * 24, -24 - Math.cos(hoek) * 20]], { diep: 0.5 });
      p.lijn("rgba(255,232,190,0.6)", 1, [[122 + i * 0.8 + Math.sin(hoek) * 8, -24 - Math.cos(hoek) * 7], [122 + i * 0.8 + Math.sin(hoek) * 20, -24 - Math.cos(hoek) * 17]]);
    }
    p.vorm("#9a6a3c", (q) => { q.moveTo(114, -28); q.lineTo(136, -28); q.lineTo(133, -19); q.lineTo(117, -19); q.closePath(); }, { diep: 0.7 });
    for (const y of [-25.6, -22.4]) p.lijn("rgba(50,26,8,0.4)", 0.8, [[115.4, y], [134.6, y]]);
    p.veel("#f2dfa0", [[139, -19], [149, -19], [149, -24]], { diep: 0.5 });
    for (const [i, k] of ["#e24f8a", "#4f8fc4", "#8f5fb0"].entries()) p.blok(k, 150 - i * 0.6, -21 - i * 2, 7, 2, { diep: 0.3 });
    // Speaker
    p.blok("#23242c", -2, -32, 17, 32, { rond: 1.6, diep: 1 });
    p.bol("#4a4c58", 6.5, -11, 6, { diep: 0.3 });
    p.bol("#1a1b21", 6.5, -11, 3, los);
    p.bol("#4a4c58", 6.5, -24.4, 3.4, { diep: 0.3 });
  },
  schets: ({ c }) => ballonnen(c, 0, (k) => k),
  leef(c, o) {
    ballonnen(c, o.stil ? 0 : o.t, o.licht);
    if (o.nacht > 0.08) {
      // Discolicht dat over de tent en de straat draait
      ["#ff5fa8", "#6fd0ff", "#ffd36b"].forEach((k, i) => o.gloei(k, 62 + Math.sin((o.stil ? 0 : o.t / 1300) + i * 2.1) * 46, -26 - i * 14, 40, o.nacht * 0.42));
    }
    if (o.stil) return;
    for (let i = 0; i < 9; i++) {
      const t = (o.t / 5200 + i / 9) % 1;
      c.globalAlpha = Math.min(1, t * 8, (1 - t) * 5) * 0.9;
      c.fillStyle = o.licht(["#e2574c", "#f0b429", "#4f8fc4", "#f7c9d4", "#6fae6a"][i % 5]);
      c.save();
      c.translate(62 + Math.sin(i * 2.4) * (14 + t * 62), -132 + t * 122);
      c.rotate(t * 11 + i);
      c.fillRect(-1.6, -0.9, 3.2, 1.8);
      c.restore();
    }
    c.globalAlpha = 1;
  },
};

function ballonnen(c, t, inLicht) {
  for (const [x, y, kleur, fase] of BALLONNEN) {
    const dx = Math.sin(t / 1400 + fase) * 3;
    c.strokeStyle = inLicht("#6d6a66");
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(164, -58);
    c.quadraticCurveTo(x + 6, y + 26, x + dx, y + 11);
    c.stroke();
    c.fillStyle = inLicht(kleur);
    c.beginPath();
    c.ellipse(x + dx, y, 8.6, 10.4, dx * 0.03, 0, ROND);
    c.moveTo(x + dx, y + 9.6);
    c.lineTo(x + dx - 2, y + 12.6);
    c.lineTo(x + dx + 2, y + 12.6);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.4)";
    c.beginPath();
    c.ellipse(x + dx - 3, y - 4, 1.8, 3, 0.4, 0, ROND);
    c.fill();
  }
}

// ---------------------------------------------------------------------------
// De 924 ophalen: een cadeau dat al open is
// ---------------------------------------------------------------------------

const ophalen = {
  naam: "Cadeau op wielen", breed: 164, hoog: 124,
  zoek: /(924|porsche|porke|\bauto\b).*(op ?hal|opgehaald|kopen|gekocht|halen)|(op ?hal|kopen|gekocht).*(924|porsche|porke)/,
  tekst: "Een strik erom, en rijden maar.",
  teken(p) {
    const { c } = p;
    const papier = "#2f5f6b";
    const lint = "#d8433a";
    // De doos van binnen, met de zijkant als oprit naar beneden
    p.blok("#efe3cb", 14, -70, 134, 70, { diep: 1.6 });
    p.vorm("rgba(90,64,30,0.18)", (k) => { k.moveTo(14, -70); k.lineTo(148, -70); k.lineTo(138, -60); k.lineTo(24, -60); k.closePath(); }, los);
    p.blok("#e2d3b5", 24, -60, 114, 54, los);
    etalage(p, 24, -60, 114, 54, 0.15, "#ffe2a8");
    p.vorm("#d8c7a4", (k) => { k.moveTo(14, 0); k.lineTo(24, -6); k.lineTo(138, -6); k.lineTo(148, 0); k.closePath(); }, los);
    // Slinger, snippers op de bodem en de 924 erin
    const touw = (t) => [tussen(24, 138, t), -58 + 46 * t * (1 - t)];
    p.lijn("#8a6a48", 0.7, Array.from({ length: 15 }, (_, i) => touw(i / 14)));
    for (let i = 0; i < 11; i++) { const [x, y] = touw((i + 0.5) / 11); p.veel(["#d8433a", "#f7f0df", "#e9c25a", "#6fb0a8"][i % 4], [[x - 4, y], [x + 4, y], [x, y + 8.4]], { diep: 0.4 }); }
    const r = toeval("vulling");
    c.save();
    c.translate(30, -4);
    c.scale(0.86, 0.86);
    auto(p);
    c.restore();
    for (let i = 0; i < 46; i++) {
      const [x, y] = [18 + r() * 126, -1 - r() * 4];
      p.lijn(["#e9c25a", "#f4e9d2", "#d8433a", "#8fb8a8"][i % 4], 1.3, [[x, y], [x + 2 + r() * 4, y - 3 * r()], [x + 5 + r() * 4, y]]);
    }
    // Zijkanten van de doos, met stippen en lint
    for (const [x, w] of [[8, 14], [140, 14]]) {
      p.blok(papier, x, -74, w, 74, { diep: 1.2 });
      for (let i = 0; i < 9; i++) p.bol("rgba(245,236,214,0.75)", x + (i % 2 ? 4 : 10), -68 + i * 8, 1.5, los);
    }
    // Deksel, scheef opgetild
    c.save();
    c.translate(82, -80);
    c.rotate(-0.075);
    p.blok(papier, -82, -15, 164, 18, { diep: 1.8 });
    for (let i = 0; i < 25; i++) p.bol("rgba(245,236,214,0.75)", -77 + i * 6.5, i % 2 ? -10 : -3, 1.5, los);
    p.blok(lint, -10, -15.4, 20, 18.8, { diep: 0.6 });
    p.sneeuw([[-80, -15], [-14, -15]], 4);
    p.sneeuw([[14, -15], [80, -15]], 4);
    // Een flinke strik
    for (const k of [-1, 1]) {
      p.vorm("#b8332a", (q) => { q.moveTo(0, -16); q.lineTo(k * 26, -12); q.lineTo(k * 21, -17); q.lineTo(k * 28, -21); q.closePath(); }, { diep: 0.7 });
      p.vorm(lint, (q) => { q.moveTo(0, -18); q.bezierCurveTo(k * 8, -42, k * 38, -42, k * 34, -24); q.bezierCurveTo(k * 32, -13, k * 10, -15, 0, -18); q.closePath(); }, { diep: 1 });
      p.vorm("#a52c24", (q) => { q.moveTo(k * 7, -20); q.bezierCurveTo(k * 12, -33, k * 28, -34, k * 26, -25); q.bezierCurveTo(k * 24, -19, k * 14, -19, k * 7, -20); q.closePath(); }, los);
    }
    p.blok("#e5554b", -6, -25, 12, 12, { rond: 3, diep: 0.8 });
    c.restore();
    // Labeltje met de sleutel
    p.lijn("#e9c25a", 0.9, [[132, -84], [136, -72], [133, -66]]);
    p.vorm("#f7f0df", (k) => { k.moveTo(133, -68); k.lineTo(142, -61); k.lineTo(142, -42); k.lineTo(124, -42); k.lineTo(124, -61); k.closePath(); }, { diep: 0.9 });
    p.bol("#8a6a48", 133, -63, 1.4, los);
    p.bol("#caa03a", 133, -55, 3.4, { diep: 0.3 });
    p.bol("#f7f0df", 133, -55, 1.5, los);
    p.lijn("#caa03a", 1.6, [[133, -52], [133, -45]]);
    p.lijn("#caa03a", 1.4, [[133, -46], [135.6, -46]]);
    p.lijn("#caa03a", 1.4, [[133, -48.6], [135, -48.6]]);
  },
  leef(c, o) {
    if (o.nacht > 0.08) o.gloei("#ffe2a8", 82, -56, 60, o.nacht * 0.22);
    if (o.stil) return;
    // Confetti die uit de doos springt, om de paar tellen
    const t = (o.t % 6400) / 1900;
    if (t > 1) return;
    for (let i = 0; i < 16; i++) {
      const hoek = -Math.PI * (0.2 + (i / 15) * 0.6);
      const [x, y] = [82 + Math.cos(hoek) * 78 * t, -76 + Math.sin(hoek) * 62 * t + 78 * t * t];
      c.globalAlpha = klem((1 - t) * 2.4) * klem(t * 9);
      c.fillStyle = o.licht(["#d8433a", "#e9c25a", "#f4e9d2", "#6fb0a8"][i % 4]);
      c.save();
      c.translate(x, y);
      c.rotate(t * 9 + i);
      c.fillRect(-1.8, -1, 3.6, 2);
      c.restore();
    }
    c.globalAlpha = 1;
  },
};

// ---------------------------------------------------------------------------
// Kostuumfilm: een boek dat openklapt, met een landhuis erin en een filmprojector ervoor
// ---------------------------------------------------------------------------

const kostuumfilm = {
  naam: "Uitklapboek met landhuis", breed: 176, hoog: 126,
  zoek: /sense (and|en|&) sensibility|austen|pride (and|en|&) prejudice|kostuum(film|drama)|bridgerton|little women|wuthering/,
  teken(p, naam) {
    const { c } = p;
    const boom = (x, h, k) => { p.lijn("#6b4f38", 2.6, [[x, -22], [x, -22 - h * 0.5]], { diep: 0.4 }); for (const [dx, dy, r] of [[-h * 0.2, 0.62, 0.26], [h * 0.2, 0.6, 0.27], [0, 0.82, 0.3]]) p.bol(k, x + dx, -22 - h * dy, h * r, { diep: 0.7 }); };
    // Achterste laag: lucht en heuvels op het achterblad
    p.vorm("#d5e4e6", (k) => { k.moveTo(34, -22); k.lineTo(30, -92); k.quadraticCurveTo(66, -120, 104, -122); k.quadraticCurveTo(146, -120, 172, -90); k.lineTo(168, -22); k.closePath(); }, { diep: 1.2, rand: 0.5 });
    p.bol("#f4e2a8", 146, -96, 8, { diep: 0.3 });
    p.vorm("#a9c08a", (k) => { k.moveTo(33, -22); k.lineTo(32, -52); k.quadraticCurveTo(62, -74, 100, -56); k.quadraticCurveTo(140, -76, 171, -50); k.lineTo(168, -22); k.closePath(); }, { diep: 0.7 });
    boom(48, 44, "#5f8a5a");
    boom(156, 48, "#6b9560");
    // Het landhuis
    p.blok("#ecdcb8", 64, -72, 76, 50, { diep: 1.3 });
    p.veel("#6d7684", [[60, -71], [70, -84], [134, -84], [144, -71]], { diep: 1 });
    for (const x of [73, 124]) p.blok("#c9a878", x, -96, 7, 15, { diep: 0.7 }), p.blok("#b58f5e", x - 1, -98, 9, 3, { diep: 0.4 });
    p.veel("#f3e7ca", [[84, -72], [102, -88], [120, -72]], { diep: 1 });
    p.bol("#a98e5a", 102, -77, 3, { diep: 0.3 });
    for (const x of [86, 95, 106, 115]) p.blok("#fbf4e0", x, -70, 3.6, 48, { diep: 0.7 });
    for (const x of [69, 126]) for (const y of [-65, -44]) p.raam(x, y, 9, 14, { kolommen: 2, rijen: 3, ervoor: y > -50 });
    p.raam(99.6, -65, 5, 12, { kolommen: 1, rijen: 2 });
    p.blok("#46604f", 98.4, -42, 7.4, 20, { diep: 0.4 });
    p.sneeuw([[62, -73], [72, -84], [132, -84], [142, -73]], 4);
    // Voorste laag: haagjes en twee zussen op het gras
    p.vorm("#7ea86a", (k) => { k.moveTo(30, -14); k.lineTo(34, -26); k.quadraticCurveTo(70, -20, 98, -25); k.quadraticCurveTo(134, -20, 168, -26); k.lineTo(172, -14); k.closePath(); }, { diep: 0.8 });
    for (const x of [54, 66, 130, 142]) p.vorm("#4f7a4c", (k) => { k.moveTo(x - 5, -18); k.quadraticCurveTo(x - 6, -30, x, -34); k.quadraticCurveTo(x + 6, -30, x + 5, -18); k.closePath(); }, { diep: 0.7 });
    for (const [x, jurk, haar] of [[80, "#d8a0a8", "#6b4426"], [89, "#f3ead6", "#b9853e"]]) {
      p.vorm(jurk, (k) => { k.moveTo(x - 2.2, -30); k.lineTo(x + 2.2, -30); k.lineTo(x + 5, -16); k.lineTo(x - 5, -16); k.closePath(); }, { diep: 0.6 });
      p.lijn("#7a5a86", 0.9, [[x - 2.4, -28], [x + 2.4, -28]]);
      p.bol("#edc9a8", x, -33, 2.4, { diep: 0.3 });
      p.vorm(haar, (k) => { k.arc(x, -33.8, 2.7, Math.PI, 0); k.closePath(); }, los);
    }
    // Het boek zelf: bladzijden, omslag en de titel op de rug
    p.vorm("#f8f1de", (k) => { k.moveTo(20, -13); k.quadraticCurveTo(60, -21, 100, -14); k.quadraticCurveTo(142, -21, 176, -13); k.lineTo(176, -8); k.lineTo(20, -8); k.closePath(); }, { diep: 0.8 });
    for (const y of [-11.6, -9.8]) p.lijn("rgba(120,96,60,0.3)", 0.6, [[22, y], [174, y]]);
    p.blok("#7a2638", 16, -11, 162, 11, { rond: 2, diep: 1.3 });
    for (const x of [22, 168]) p.lijn("#d9b45a", 1.2, [[x, -9.6], [x, -1.6]]);
    p.tekst(String(naam || "").toUpperCase(), 95, -2.7, { maat: 7.6, kleur: "#eccf83", dik: 800, breed: 138 });
    p.vorm("#c8372c", (k) => { k.moveTo(152, -14); k.lineTo(159, -14); k.lineTo(159, 2); k.lineTo(155.5, -1.4); k.lineTo(152, 2); k.closePath(); }, { diep: 0.6 });
    // Projector op een driepoot
    for (const x of [-1, 9, 19]) p.lijn("#4a3a30", 1.8, [[9, -32], [x, 0]], { diep: 0.4 });
    p.blok("#33363f", 0, -44, 18, 13, { rond: 2, diep: 1 });
    p.blok("#8d9097", 18, -41, 5, 6, { diep: 0.5 });
    for (const [x, y, r] of [[2, -53, 8], [16, -56, 6.4]]) {
      p.bol("#4a4d58", x, y, r, { diep: 0.7 });
      for (let i = 0; i < 5; i++) p.bol("#c9cdd2", x + Math.cos(i * 1.257) * r * 0.55, y + Math.sin(i * 1.257) * r * 0.55, r * 0.2, los);
    }
  },
  leef(c, { t, nacht, gloei, stil }) {
    // De straal van de projector, 's avonds goed te zien
    const s = 0.05 + nacht * 0.2 + (stil ? 0 : Math.sin(t / 70) * 0.012);
    const straal = c.createLinearGradient(23, 0, 150, 0);
    straal.addColorStop(0, `rgba(255,244,206,${s * 2})`);
    straal.addColorStop(1, `rgba(255,244,206,${s * 0.35})`);
    c.fillStyle = straal;
    c.beginPath();
    c.moveTo(23, -39);
    c.lineTo(166, -106);
    c.lineTo(166, -26);
    c.lineTo(23, -37);
    c.fill();
    if (nacht > 0.08) gloei("#fff0c4", 24, -38, 18, nacht * 0.7);
  },
};

// ---------------------------------------------------------------------------
// Kerstshow: een tuincentrum dat uit zijn voegen barst
// ---------------------------------------------------------------------------

const KASLAMPJES = (() => {
  const r = toeval("kaslampjes");
  return Array.from({ length: 46 }, (_, i) => [18 + r() * 134, -12 - r() * 52, ["#ffd36b", "#ff7a6b", "#8fd0ff", "#a7e87a"][i % 4], r() * 6]);
})();

const kerstshow = {
  naam: "Tuincentrum vol kerst", breed: 196, hoog: 120,
  zoek: /intratuin|tuincentrum|kerst(show|markt|spullen|zooi|afdeling)|groenrijk/,
  tekst: "Je kwam voor één plantje.",
  teken(p) {
    const { c } = p;
    const boom = (x, h, k, ballen, voet = -6) => {
      p.blok("#6b4a30", x - 1.8, voet - 4, 3.6, 5, { diep: 0.3 });
      for (let i = 0; i < 4; i++) { const b = h * 0.3 * (1 - i * 0.21); const y = voet - 3 - i * h * 0.2; p.veel(k, [[x - b, y], [x, y - h * 0.36], [x + b, y]], { diep: 0.5 }); }
      const r = toeval(`boom-${x}`);
      for (let i = 0; i < 9; i++) { const t = r(); p.bol(ballen[i % ballen.length], x + (r() - 0.5) * h * 0.46 * (1 - t), voet - 6 - t * h * 0.74, 1.7, { diep: 0.2 }); }
      p.bol("#ffe08a", x, voet - 3 - h * 0.96, 2.4, { diep: 0.3 });
    };
    // Drie kappen van glas
    p.blok("#dfeaea", 8, -66, 152, 66, { diep: 1.4 });
    for (let i = 0; i < 3; i++) p.veel("#cfe2e4", [[6 + i * 52, -65], [32 + i * 52, -92], [58 + i * 52, -65]], { diep: 1.1 });
    c.fillStyle = "#5f7f78";
    c.fillRect(12, -63, 144, 59);
    etalage(p, 12, -63, 144, 59, 0.24, "#ffd99a");
    // Alles wat er binnen staat
    boom(28, 52, "#2f6a48", ["#d8433a", "#f0c24a"]);
    boom(58, 42, "#f1f4f4", ["#7fb0d8", "#d8433a"]);
    boom(88, 56, "#3b7a50", ["#f0c24a", "#f7f1e4", "#d8433a"]);
    boom(142, 48, "#2a5f42", ["#d06aa0", "#f0c24a"]);
    // Een notenkraker en een rendier
    p.blok("#c8372c", 112, -30, 12, 15, { diep: 0.6 });
    p.blok("#2b2d35", 113, -15, 4.4, 10, { diep: 0.3 });
    p.blok("#2b2d35", 119, -15, 4.4, 10, { diep: 0.3 });
    p.lijn("#f0c24a", 1, [[114, -26], [122, -26]]);
    p.lijn("#f0c24a", 1, [[114, -22], [122, -22]]);
    p.blok("#edc9a8", 113, -38, 10, 8, { diep: 0.4 });
    p.vorm("#f7f1e4", (k) => { k.moveTo(114.4, -33); k.lineTo(121.6, -33); k.lineTo(118, -26); k.closePath(); }, { diep: 0.2 });
    p.blok("#25272e", 112, -49, 12, 11, { rond: 1.4, diep: 0.6 });
    // Kozijnen over het glas heen
    for (const x of [12, 60, 108, 156]) p.blok("#f7f3e8", x - 1.6, -65, 3.2, 65, { diep: 0.6 });
    for (const x of [36, 84, 132]) p.lijn("rgba(247,243,232,0.8)", 1, [[x, -63], [x, -4]], { rond: false });
    p.lijn("rgba(247,243,232,0.8)", 1, [[12, -40], [156, -40]], { rond: false });
    for (let i = 0; i < 3; i++) { p.lijn("#f7f3e8", 2.4, [[6 + i * 52, -65], [32 + i * 52, -92], [58 + i * 52, -65]], { diep: 0.6 }); p.lijn("rgba(247,243,232,0.8)", 1, [[32 + i * 52, -90], [32 + i * 52, -66]]); p.sneeuw([[8 + i * 52, -67], [32 + i * 52, -92], [56 + i * 52, -67]], 4); }
    p.blok("#f7f3e8", 6, -67, 156, 4, { diep: 0.7 });
    p.blok("#d3cab6", 4, -4, 158, 4, { diep: 0.6 });
    // Een kerstbal die niet meer naar binnen paste
    p.bol("#c8372c", 110, -94, 17, { diep: 1.4 });
    p.vorm("rgba(255,255,255,0.35)", (k) => k.ellipse(103, -101, 5, 3, -0.7, 0, 7), los);
    p.lijn("#f0c24a", 2, [[93.6, -97], [101, -92], [110, -97], [119, -92], [126.4, -97]]);
    p.blok("#d9b45a", 106, -115, 8, 5, { rond: 1, diep: 0.5 });
    // Guirlande en bord
    p.lijn("#2f6a48", 5, Array.from({ length: 25 }, (_, i) => [10 + i * 6.2, -62 + Math.abs(Math.sin(i * 0.52)) * 6]), { diep: 0.7 });
    for (let i = 0; i < 12; i++) p.bol(["#d8433a", "#f0c24a"][i % 2], 14 + i * 12.8, -60 + Math.abs(Math.sin(i * 1.074)) * 6, 2, { diep: 0.3 });
    p.blok("#2f6a48", 20, -84, 64, 14, { rond: 2, diep: 1.2 });
    p.tekst("KERSTSHOW", 52, -73.4, { maat: 10, kleur: "#f7efd8", dik: 800 });
    // Schuifdeur
    p.blok("#f7f3e8", 66, -32, 34, 32, { diep: 0.8 });
    p.blok("#86a8a4", 68, -30, 14.4, 30, los);
    p.blok("#86a8a4", 83.6, -30, 14.4, 30, los);
    etalage(p, 68, -30, 30, 30, 0.5);
    // Kar vol planten, met een bon die maar doorgaat
    p.lijn("#8d9097", 1.8, [[164, -30], [168, -8], [190, -8]], { diep: 0.4 });
    p.veel("#b9bec6", [[164, -24], [194, -24], [190, -11], [168, -11]], { diep: 0.7 });
    for (let i = 1; i < 6; i++) p.lijn("rgba(40,44,54,0.4)", 0.7, [[164 + i * 5, -24], [167.4 + i * 4, -11]]);
    for (const x of [171, 188]) p.bol("#23252a", x, -3, 3, { diep: 0.4 });
    for (const [x, h, k] of [[170, 18, "#4f8a52"], [180, 24, "#3b7a50"], [189, 15, "#6b9e5a"]]) {
      p.vorm("#b5623c", (q) => { q.moveTo(x - 4, -29); q.lineTo(x + 4, -29); q.lineTo(x + 3, -22); q.lineTo(x - 3, -22); q.closePath(); }, { diep: 0.5 });
      for (const d of [-0.7, -0.3, 0.1, 0.5, 0.8]) p.vorm(k, (q) => q.ellipse(x + Math.sin(d) * h * 0.5, -29 - Math.cos(d) * h * 0.5, 2.2, h * 0.5, d, 0, 7), { diep: 0.3 });
    }
    p.vorm("#fbf8ef", (k) => { k.moveTo(166, -22); k.lineTo(172, -22); k.lineTo(172, -4); k.quadraticCurveTo(172, 1, 164, 1); k.lineTo(138, 1); k.quadraticCurveTo(134, 1, 134, 4); k.lineTo(131, 4); k.quadraticCurveTo(130, -3, 138, -3); k.lineTo(163, -3); k.quadraticCurveTo(166, -3, 166, -6); k.closePath(); }, { diep: 0.7 });
    for (let i = 0; i < 6; i++) p.lijn("rgba(60,60,70,0.5)", 0.6, [[167, -20 + i * 2.6], [170 + (i % 2), -20 + i * 2.6]]);
    for (let i = 0; i < 8; i++) p.lijn("rgba(60,60,70,0.5)", 0.6, [[139 + i * 3, -2.2], [139 + i * 3, 0.2]]);
  },
  leef(c, { t, nacht, gloei, stil }) {
    if (nacht > 0.08) gloei("#ff8a7a", 110, -94, 34, nacht * 0.4);
    for (const [x, y, k, f] of KASLAMPJES) {
      const aan = 0.35 + 0.65 * (stil ? 0.7 : Math.sin(t / 620 + f) * 0.5 + 0.5);
      c.globalAlpha = aan * (0.55 + nacht * 0.45);
      c.fillStyle = k;
      c.beginPath();
      c.arc(x, y, 1, 0, ROND);
      c.fill();
    }
    c.globalAlpha = 1;
  },
};

// ---------------------------------------------------------------------------
// Kookwinkel: een rieten mand vol lepels, dille en kamille. De 924 staat voor de deur.
// ---------------------------------------------------------------------------

const kookwinkel = {
  naam: "Kookwinkel in een mand", breed: 196, hoog: 142,
  zoek: /dille|kamille|kookwinkel|keukenwinkel|lampenkap|woonwinkel/,
  tekst: "Met de 924 voor de deur.",
  teken(p) {
    const { c } = p;
    const steel = (punten, k = "#6f9152", d = 2) => p.lijn(k, d, punten, { diep: 0.4 });
    // Het hengsel loopt achterlangs, en daarvoor steekt van alles uit de mand: dille, kamille, een garde en een lepel
    const hengsel = Array.from({ length: 33 }, (_, i) => { const h = Math.PI * (1 + i / 32); return [56 + Math.cos(h) * 50, -58 + Math.sin(h) * 62]; });
    p.lijn("#a87844", 7, hengsel, { diep: 1.2 });
    for (let i = 1; i < 32; i++) p.lijn("rgba(70,40,12,0.4)", 1.1, [[hengsel[i][0] - 2.6, hengsel[i][1] + 2], [hengsel[i][0] + 2.6, hengsel[i][1] - 2]]);
    const bocht = (x1, y1, x2, y2, uit) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [tussen(x1, x2, t) + Math.sin(t * Math.PI) * uit, tussen(y1, y2, t)]; });
    const scherm = (x, y, s) => {
      for (let i = 0; i < 9; i++) {
        const h = -Math.PI * (0.1 + (i / 8) * 0.8);
        const [ex, ey] = [x + Math.cos(h) * 15 * s, y + Math.sin(h) * 13 * s];
        steel([[x, y], [ex, ey]], "#8fa94f", 0.9);
        for (let j = 0; j < 5; j++) { const g = h - 0.7 + j * 0.35; p.bol(j % 2 ? "#e3cf4a" : "#cdbb3a", ex + Math.cos(g) * 3.4 * s, ey + Math.sin(g) * 3.4 * s, 1.1 * s, { diep: 0.15, rand: 0 }); }
      }
    };
    const kamille = (x, y, s) => {
      for (let i = 0; i < 11; i++) { const h = (i / 11) * ROND; p.vorm("#fdfbf4", (k) => k.ellipse(x + Math.cos(h) * 7 * s, y + Math.sin(h) * 6.4 * s, 4.2 * s, 2 * s, h, 0, 7), { diep: 0.35, rand: 0.2 }); }
      p.bol("#eeb93a", x, y, 4 * s, { diep: 0.6 });
      p.bol("#d99a26", x + 0.8, y + 1, 2 * s, los);
    };
    steel(bocht(26, -60, 15, -106, 3));
    scherm(15, -106, 1);
    steel(bocht(88, -60, 97, -98, -3));
    scherm(97, -98, 0.8);
    for (const d of [-10, -4, 4, 10]) p.vorm("#7d9f55", (k) => k.ellipse(20 + d * 0.3, -82 + d, 8, 0.8, d > 0 ? 0.5 : -0.5, 0, 7), { diep: 0.2, rand: 0 });
    steel(bocht(44, -60, 40, -124, -4));
    steel(bocht(70, -60, 74, -110, 4));
    kamille(40, -124, 1.25);
    kamille(74, -110, 1);
    // Houten lepel en garde
    p.lijn("#b98a52", 4.4, [[56, -58], [58, -98]], { diep: 0.7 });
    p.vorm("#b98a52", (k) => k.ellipse(58.4, -106, 7, 10, 0.04, 0, 7), { diep: 0.9 });
    p.vorm("rgba(90,54,20,0.25)", (k) => k.ellipse(58.4, -106, 4.6, 7.4, 0.04, 0, 7), los);
    p.lijn("#8d9097", 3, [[30, -58], [28, -78]], { diep: 0.5 });
    for (const w of [2, 5, 8]) { c.strokeStyle = "#a5aab2"; c.lineWidth = 0.9; c.beginPath(); c.ellipse(27.4, -90, w, 13, -0.08, 0, 7); c.stroke(); }
    // De mand is de winkel
    const mand = (k) => { k.moveTo(2, -62); k.lineTo(110, -62); k.lineTo(102, 0); k.lineTo(10, 0); k.closePath(); };
    p.vorm("#c2935a", mand, { diep: 1.6 });
    c.save();
    c.beginPath();
    mand(c);
    c.clip();
    // Vlechtwerk: tenen die om en om voor en achter de staanders langs gaan
    for (let k = 0; k < 12; k++) p.lijn("#8f6434", 1.6, [[6 + k * 9.2, -62], [13 + k * 7.9, 0]]);
    for (let rij = 0; rij < 15; rij++) for (let k = -1; k < 7; k++) {
      const x = k * 18.4 + (rij % 2) * 9.2 + 1;
      p.vorm(["#cfa36a", "#c2935a", "#b98a50"][(rij + k + 3) % 3], (q) => q.roundRect(x, -58.4 + rij * 4, 14.6, 3.5, 1.7), { diep: 0.3, rand: 0.4 });
    }
    c.restore();
    p.vorm("#a87844", (k) => k.roundRect(-1, -67, 114, 9, 4.4), { diep: 1.1 });
    for (let i = 0; i < 17; i++) p.lijn("rgba(70,40,12,0.35)", 1, [[3 + i * 6.7, -59.4], [6.4 + i * 6.7, -65.6]]);
    p.sneeuw([[2, -67], [110, -67]], 4);
    // Winkelpui
    p.blok("#eef0e6", 28, -53, 56, 12, { rond: 2, diep: 1 });
    p.tekst("KOOK & KRUID", 56, -44.6, { maat: 6.8, kleur: "#4f6b4a", dik: 800 });
    p.raam(15, -35, 22, 22, { kolommen: 2, rijen: 2, ervoor: true });
    p.raam(75, -35, 20, 22, { kolommen: 2, rijen: 2, ervoor: true });
    // Een lampenkap in de etalage
    p.vorm("#efe2bf", (k) => { k.moveTo(22, -24); k.lineTo(30, -24); k.lineTo(34, -15); k.lineTo(18, -15); k.closePath(); }, { diep: 0.4 });
    p.lijn("#5b5148", 0.7, [[26, -34], [26, -24]]);
    deur(p, 46, 27, "#4f6b4a", { stoep: false, w: 19 });
    // Stapel mandjes en de 924 ervoor
    c.save();
    c.translate(86, 0);
    c.scale(0.87, 0.87);
    auto(p);
    c.restore();
  },
};

// ---------------------------------------------------------------------------
// Tanken: elke keer telt, en het station groeit mee
// ---------------------------------------------------------------------------

const T = { diep: "#1f5f6b", geel: "#f0b429", rood: "#d8433a", wand: "#efe8d8", dak: "#40464f" };

function tankpomp(p, x, { oud = false } = {}) {
  const { c } = p;
  p.blok("#cfc6b6", x - 4, -3, 27, 3, { diep: 0.6 });
  if (oud) {
    // Zo een met een bol erop
    p.blok(T.rood, x, -46, 19, 43, { rond: 3, diep: 1.2 });
    p.bol(WIT, x + 9.5, -36, 7, { diep: 0.5 });
    p.lijn("#2b2f38", 1.1, [[x + 9.5, -36], [x + 13, -39.6]]);
    p.blok(WIT, x + 3, -25, 13, 7, { diep: 0.3 });
    p.tekst("1,90", x + 9.5, -19.6, { maat: 5.4, kleur: "#2b2f38", dik: 800 });
    p.lijn("#8d9097", 2.4, [[x + 9.5, -46], [x + 9.5, -51]]);
    p.bol("#fdf6e0", x + 9.5, -59, 8.6, { diep: 0.9 });
    p.vorm(T.rood, (k) => { k.moveTo(x + 9.5, -65.6); k.quadraticCurveTo(x + 15, -58, x + 9.5, -54.6); k.quadraticCurveTo(x + 4, -58, x + 9.5, -65.6); k.closePath(); }, los);
  } else {
    p.blok(T.diep, x, -34, 19, 31, { rond: 2, diep: 1 });
    p.blok(T.geel, x, -14, 19, 4, los);
    p.blok("#20242c", x + 3, -31, 13, 8, { diep: 0.3 });
    p.tekst("1,90", x + 9.5, -25, { maat: 5, kleur: "#ffd98a", dik: 700 });
  }
  c.strokeStyle = "#22252b";
  c.lineWidth = 1.7;
  c.beginPath();
  c.moveTo(x + 19, -26);
  c.bezierCurveTo(x + 29, -24, x + 27, -3, x + 21, -8);
  c.stroke();
}

function jerrycan(p, x, k = "#5d7a4a") {
  p.blok(k, x, -14, 12, 14, { rond: 1.6, diep: 0.8 });
  p.lijn("rgba(20,30,10,0.4)", 0.9, [[x + 2.4, -11], [x + 9.6, -3]]);
  p.lijn("rgba(20,30,10,0.4)", 0.9, [[x + 9.6, -11], [x + 2.4, -3]]);
  p.lijn(k, 1.6, [[x + 3, -14], [x + 3, -17], [x + 8, -17], [x + 8, -14]], { diep: 0.3 });
}

function luifel(p, x, w, hoog = 62) {
  for (const px of [x + 14, x + w - 19]) p.blok("#d6d1c4", px, -hoog, 5, hoog, { diep: 0.8 });
  p.blok(T.diep, x, -hoog - 15, w, 15, { diep: 1.5 });
  p.blok(T.geel, x, -hoog - 5, w, 4, los);
  p.blok("#f7f2e4", x + 3, -hoog, w - 6, 2.6, { diep: 0.3 });
  p.sneeuw([[x + 2, -hoog - 15], [x + w - 2, -hoog - 15]], 4.6);
}

function prijspaal(p, x, hoog = 78) {
  p.blok("#8d9097", x + 8, -hoog + 30, 4, hoog - 30, { diep: 0.6 });
  p.blok(T.diep, x, -hoog, 20, 38, { rond: 2, diep: 1.1 });
  p.vorm(T.geel, (k) => { k.moveTo(x + 10, -hoog + 3); k.quadraticCurveTo(x + 15.4, -hoog + 10, x + 10, -hoog + 13); k.quadraticCurveTo(x + 4.6, -hoog + 10, x + 10, -hoog + 3); k.closePath(); }, { diep: 0.3 });
  for (const [i, prijs] of ["1,90", "1,74"].entries()) {
    p.blok("#20242c", x + 2, -hoog + 15.6 + i * 10.6, 16, 8.6, { diep: 0.3 });
    p.tekst(prijs, x + 10, -hoog + 22.4 + i * 10.6, { maat: 6.6, kleur: i ? "#a7e87a" : "#ffd36b", dik: 800 });
  }
  p.sneeuw([[x + 1, -hoog], [x + 19, -hoog]], 3);
}

function tankwinkel(p, x) {
  p.blok(T.wand, x, -46, 62, 46, { diep: 1.3 });
  p.blok(T.dak, x - 3, -52, 68, 7, { diep: 0.9 });
  p.blok(T.geel, x, -45, 62, 3, los);
  p.sneeuw([[x - 2, -52], [x + 64, -52]], 4);
  p.blok("#2c3440", x + 5, -36, 32, 24, { diep: 0.4 });
  etalage(p, x + 5, -36, 32, 24, 0.5);
  // Schappen met blikjes, repen en ruitenvloeistof
  const r = toeval("tankwinkel");
  for (let rij = 0; rij < 3; rij++) { p.lijn("#8d9097", 0.8, [[x + 6, -28.6 + rij * 7.6], [x + 36, -28.6 + rij * 7.6]]); for (let i = 0; i < 9; i++) p.blok(["#6fd06a", "#d8433a", "#f0b429", "#4f8fc4", "#f7f1e4"][Math.floor(r() * 5)], x + 6.6 + i * 3.3, -33.4 + rij * 7.6, 2.2, 4.8, los); }
  p.blok("#f7f2e4", x + 41, -32, 17, 32, { diep: 0.6 });
  p.blok("#7fa0a4", x + 43, -30, 13, 30, los);
  etalage(p, x + 43, -30, 13, 30, 0.75);
  p.tekst("SHOP", x + 21, -38.4, { maat: 6, kleur: T.diep, dik: 800 });
}

/** Snackkar met een puntzak friet op het dak. */
function frietkar(p, x) {
  p.blok("#8d9097", x - 5, -5, 58, 2.4, { diep: 0.4 });
  p.blok("#d8433a", x, -38, 48, 33, { rond: 3, diep: 1.3 });
  for (let i = 0; i < 6; i++) p.vorm(i % 2 ? "#f7f2e4" : "#d8433a", (k) => { k.moveTo(x + 2 + i * 7.4, -34); k.lineTo(x + 9.4 + i * 7.4, -34); k.lineTo(x + 9.4 + i * 7.4, -27); k.arc(x + 5.7 + i * 7.4, -27, 3.7, 0, Math.PI); k.closePath(); }, { diep: 0.6 });
  p.blok("#3a2a26", x + 5, -24, 38, 11, { diep: 0.3 });
  etalage(p, x + 5, -24, 38, 11, 0.8);
  p.blok("#f7f2e4", x + 3, -13, 42, 2.6, { diep: 0.5 });
  p.bol("#23252a", x + 13, -4.4, 4.4, { diep: 0.5 });
  p.bol("#23252a", x + 35, -4.4, 4.4, { diep: 0.5 });
  const r = toeval("friet");
  for (let i = 0; i < 13; i++) { const fx = x + 13 + i * 1.8; p.lijn(i % 3 ? "#f2c14a" : "#e0a52c", 2.6, [[fx, -52], [fx + (i - 6) * 0.7, -68 - r() * 9]], { diep: 0.4 }); }
  p.vorm("#fdfaf0", (k) => { k.ellipse(x + 24, -70, 7.6, 4, -0.1, 0, 7); }, { diep: 0.5 });
  p.vorm("#f7f2e4", (k) => { k.moveTo(x + 10, -59); k.quadraticCurveTo(x + 24, -55, x + 38, -59); k.lineTo(x + 25.4, -37); k.lineTo(x + 22.6, -37); k.closePath(); }, { diep: 1 });
  for (const d of [-0.5, 0, 0.5]) p.lijn("#d8433a", 1.8, [[x + 24 + d * 18, -56], [x + 24 + d * 4, -41]]);
}

function wasstraat(p, x) {
  p.blok("#4f8fa8", x, -58, 62, 58, { diep: 1.4 });
  p.blok("#f7f2e4", x - 2, -62, 66, 7, { diep: 0.9 });
  p.sneeuw([[x - 1, -62], [x + 63, -62]], 4);
  p.tekst("WASSEN", x + 31, -45.4, { maat: 9, kleur: "#f7f2e4", dik: 800 });
  p.blok("#1d2a33", x + 8, -40, 46, 40, { diep: 0.4 });
  etalage(p, x + 8, -40, 46, 40, 0.3, "#9fdcf0");
  for (const [dx, dy, r] of [[8, -66, 5], [17, -71, 7], [28, -67, 4.6], [50, -68, 6]]) p.bol("rgba(214,240,248,0.9)", x + dx, dy, r, { diep: 0.4, rand: 0.6 });
}

/** De wasborstels draaien. */
function borstels(c, x, { t, licht: inLicht, stil }) {
  for (const [i, bx] of [x + 17, x + 45].entries()) {
    const breed = 7 + (stil ? 0 : Math.sin(t / 160 + i * 2) * 0.8);
    for (let j = 0; j < 9; j++) {
      c.fillStyle = inLicht((j + (stil ? 0 : Math.floor(t / 140))) % 2 ? "#d8433a" : "#f0b429");
      c.fillRect(bx - breed, -38 + j * 4.1, breed * 2, 4.2);
    }
    c.fillStyle = "rgba(20,30,44,0.22)";
    c.fillRect(bx + breed * 0.2, -38, breed * 0.8, 37);
  }
}

function tanktoren(p, x) {
  p.blok("#33404a", x + 8, -196, 7, 196, { diep: 1 });
  p.blok("#33404a", x + 27, -196, 7, 196, { diep: 1 });
  for (let i = 0; i < 12; i++) p.lijn("#4f606c", 1.4, [[x + 14, -10 - i * 14], [x + 28, -24 - i * 14]]), p.lijn("#4f606c", 1.4, [[x + 28, -10 - i * 14], [x + 14, -24 - i * 14]]);
  // Een gouden druppel, omdat jullie er zo vaak kwamen
  p.vorm("#e5b23c", (k) => { k.moveTo(x + 21, -252); k.bezierCurveTo(x + 24, -232, x + 46, -220, x + 46, -200); k.bezierCurveTo(x + 46, -184, x + 35, -175, x + 21, -175); k.bezierCurveTo(x + 7, -175, x - 4, -184, x - 4, -200); k.bezierCurveTo(x - 4, -220, x + 18, -232, x + 21, -252); k.closePath(); }, { diep: 1.6, rand: 0.6 });
  p.vorm("rgba(255,255,255,0.4)", (k) => k.ellipse(x + 6, -199, 3.6, 9, 0.2, 0, 7), los);
  p.vorm("rgba(120,70,0,0.16)", (k) => { k.moveTo(x + 46, -200); k.bezierCurveTo(x + 46, -184, x + 35, -175, x + 21, -175); k.bezierCurveTo(x + 40, -180, x + 40, -206, x + 34, -222); k.quadraticCurveTo(x + 46, -212, x + 46, -200); k.closePath(); }, los);
  p.blok(T.diep, x - 8, -170, 58, 17, { rond: 3, diep: 1.2 });
  p.tekst("TANKEN", x + 21, -157.6, { maat: 12, kleur: "#ffe08a", dik: 800 });
}

const TOREN = { x: 268, y: -210 };

const neon = (c, { nacht, gloei }, x, y, r, kleur = "#ffd36b") => nacht > 0.08 && gloei(kleur, x, y, r, nacht * 0.5);

function frietdamp(c, x, y, { t, stil, nacht }) {
  if (stil) return;
  for (let i = 0; i < 3; i++) {
    const q = (t / 3400 + i / 3) % 1;
    c.fillStyle = `rgba(${nacht > 0.4 ? "190,196,220" : "255,255,255"},${0.34 * Math.sin(q * Math.PI)})`;
    c.beginPath();
    c.arc(x + Math.sin(q * 6 + i) * 3, y - q * 24, 2 + q * 4, 0, ROND);
    c.fill();
  }
}

const tanken = {
  naam: "Tankstation dat groeit", breed: 70, hoog: 72,
  zoek: /\btank(en|station|beurt)?\b|benzine/,
  knop: "Weer getankt",
  trappen: [
    {
      vanaf: 1, wordt: "een oude pomp", breed: 74, hoog: 74,
      teken(p) {
        p.blok("#c9b48a", 40, -30, 30, 30, { diep: 1.1 });
        p.veel("#7a5a3a", [[36, -29], [55, -41], [74, -29]], { diep: 1 });
        p.sneeuw([[38, -30], [55, -41], [72, -30]], 3.4);
        p.raam(48, -23, 14, 11, { kolommen: 2, rijen: 1 });
        tankpomp(p, 6, { oud: true });
        jerrycan(p, 33);
      },
      leef: (c, o) => neon(c, o, 15.5, -59, 26, "#ffe9b0"),
    },
    {
      vanaf: 3, wordt: "een tankstation met een luifel", breed: 148, hoog: 86,
      teken(p) {
        p.blok(T.wand, 34, -44, 42, 44, { diep: 1 });
        p.blok(T.dak, 31, -49, 48, 6, { diep: 0.7 });
        p.raam(40, -35, 13, 15, { kolommen: 1, rijen: 2, ervoor: true });
        deur(p, 59, 26, T.diep, { stoep: false, w: 12 });
        luifel(p, 0, 120);
        p.tekst("TANKEN", 60, -68.4, { maat: 9.4, kleur: "#ffe08a", dik: 800 });
        tankpomp(p, 23);
        tankpomp(p, 78);
        jerrycan(p, 107);
        prijspaal(p, 126);
      },
      leef: (c, o) => { neon(c, o, 60, -56, 64, "#fff0c8"); neon(c, o, 136, -56, 22); },
    },
    {
      vanaf: 6, wordt: "een tankstation met winkel en friet", breed: 218, hoog: 92,
      teken(p) {
        tankwinkel(p, 88);
        luifel(p, 0, 96);
        p.tekst("TANKEN", 48, -68.4, { maat: 9.4, kleur: "#ffe08a", dik: 800 });
        tankpomp(p, 20);
        tankpomp(p, 56);
        prijspaal(p, 150, 86);
        frietkar(p, 172);
      },
      leef: (c, o) => { neon(c, o, 48, -56, 56, "#fff0c8"); neon(c, o, 160, -64, 22); frietdamp(c, 196, -78, o); },
    },
    {
      vanaf: 10, wordt: "een tankstation met een wasstraat", breed: 288, hoog: 92,
      teken(p) {
        wasstraat(p, 158);
        tankwinkel(p, 88);
        luifel(p, 0, 96);
        p.tekst("TANKEN", 48, -68.4, { maat: 9.4, kleur: "#ffe08a", dik: 800 });
        tankpomp(p, 20);
        tankpomp(p, 56);
        prijspaal(p, 222, 86);
        frietkar(p, 242);
      },
      schets: ({ c }) => borstels(c, 158, { t: 0, licht: (k) => k, stil: true }),
      leef: (c, o) => { borstels(c, 158, o); neon(c, o, 48, -56, 56, "#fff0c8"); neon(c, o, 232, -64, 22); frietdamp(c, 266, -78, o); },
    },
    {
      vanaf: 15, wordt: "een tankpaleis", breed: 330, hoog: 256,
      teken(p) {
        tanktoren(p, 268 - 21);
        wasstraat(p, 158);
        tankwinkel(p, 88);
        luifel(p, 0, 96);
        p.blok("#e5b23c", 0, -80, 96, 4, { diep: 0.5 });
        p.tekst("TANKEN", 48, -68.4, { maat: 9.4, kleur: "#ffe08a", dik: 800 });
        // Een kroon op het dak en een rode loper eronder
        p.veel("#d8433a", [[34, -80], [30, -97], [40, -90], [48, -101], [56, -90], [66, -97], [62, -80]], { diep: 0.9 });
        for (const [kx, ky] of [[30, -98], [48, -102], [66, -98]]) p.bol("#ffe08a", kx, ky, 2.2, { diep: 0.3 });
        p.veel("#a82a34", [[12, 0], [84, 0], [80, -3], [16, -3]], { diep: 0.3 });
        tankpomp(p, 20);
        tankpomp(p, 56);
        prijspaal(p, 222, 86);
        frietkar(p, 282);
        for (const [fx, k] of [[4, "#d8433a"], [92, "#f0b429"], [152, "#4f8fc4"]]) { const fy = fx > 100 ? -52 : -80; p.lijn("#8d9097", 1.2, [[fx, fy], [fx, fy - 26]]); p.veel(k, [[fx, fy - 26], [fx + 14, fy - 21.6], [fx, fy - 17]], { diep: 0.5 }); }
      },
      schets: ({ c }) => borstels(c, 158, { t: 0, licht: (k) => k, stil: true }),
      leef(c, o) {
        borstels(c, 158, o);
        neon(c, o, 48, -56, 56, "#fff0c8");
        neon(c, o, 232, -64, 22);
        neon(c, o, TOREN.x, TOREN.y, 64, "#ffc94a");
        frietdamp(c, 306, -78, o);
        // Lampjes die langs de toren omhoog lopen
        for (let i = 0; i < 14; i++) {
          const aan = ((o.stil ? 0 : Math.floor(o.t / 160)) + i) % 4 === 0;
          c.fillStyle = aan ? "#fff2b8" : `rgba(240,180,60,${0.35 + o.nacht * 0.25})`;
          for (const x of [258.5, 277.5]) { c.beginPath(); c.arc(x, -12 - i * 10.4, aan ? 1.9 : 1.3, 0, ROND); c.fill(); }
          if (aan && o.nacht > 0.1) o.gloei("#ffd36b", 268, -12 - i * 10.4, 20, o.nacht * 0.3);
        }
      },
    },
  ],
};
// In de keuzelijst staat het zoals het er later uit kan zien
Object.assign(tanken, { breed: tanken.trappen[2].breed, hoog: tanken.trappen[2].hoog, teken: tanken.trappen[2].teken });

export const GEDAAN_ERBIJ = { motorpak, feest, ophalen, kostuumfilm, kerstshow, kookwinkel, tanken };

/** Hoe ver is een herhaalbaar gebouw na zoveel keer? Geeft de trap, het nummer en wat de volgende wordt. */
export function trapVan(gebouw, keer) {
  const nummer = Math.max(0, gebouw.trappen.findLastIndex((trap) => keer >= trap.vanaf));
  return { trap: gebouw.trappen[nummer], nummer, volgende: gebouw.trappen[nummer + 1] || null };
}
