// Gebouwen voor dingen die jullie al gedaan hebben, met een tankstation dat groeit.
// Een gebouw met `trappen` is herhaalbaar: elke keer telt mee, en vanaf een bepaald aantal wordt het groter.
// Zie reserve.js voor hoe een plan zijn gebouw krijgt.

import { kamerlicht, toeval, tussen } from "./papier.js?v=4";
import { auto, deur } from "./gebouwen.js?v=10";
import { PLAT, blad, los as apart, vak, verlicht, verloop } from "./schaar.js?v=1";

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

/** Een rechthoek als rij punten, voor `kamerlicht`. */
const kamer = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/** Wat binnen in het licht staat, houdt 's avonds zijn eigen kleur. Diep in de nacht gaat het licht uit. */
const binnen = (o) => (o.nacht < 0.08 || (o.uur > 25.5 && o.uur < 31) ? o.licht : (k) => k);

/** Een vol raam (etalage) dat 's avonds zacht verlicht is, zodat je ziet wat erin staat. */
const etalage = (p, x, y, w, h, zacht = 0.35, kleur = "#ffdca0") => p.vel.ramen.push({ x, y, w, h, kolommen: 1, rijen: 1, boog: 0, zacht, kleur, zaad: 0.02 });

// ---------------------------------------------------------------------------
// Motorpak halen: een matzwarte helm waar je in kunt, met een lichtblauwe scooter tussen de zware motoren
// ---------------------------------------------------------------------------

const VIZIER = (k) => { k.moveTo(47, -76); k.bezierCurveTo(68, -84, 100, -82, 118, -72); k.quadraticCurveTo(124, -56, 120, -40); k.bezierCurveTo(98, -34, 72, -34, 55, -40); k.quadraticCurveTo(44, -56, 47, -76); k.closePath(); };

/** Een motor van opzij, naar rechts. `lak` is de kleur van tank en spatbord. */
function motorfiets(p, x, lak) {
  const zwart = "#22242a";
  const { c } = p;
  c.fillStyle = "rgba(20,18,30,0.2)";
  c.beginPath();
  c.ellipse(x + 26, -0.4, 27, 1.7, 0, 0, 7);
  c.fill();
  for (const wx of [x + 9, x + 43]) {
    p.bol(zwart, wx, -9, 9, { diep: 0.6, rand: 0.15 });
    p.bol("#c2c7cd", wx, -9, 6.2, PLAT);
    p.bol("#3b3e47", wx, -9, 5.3, PLAT);
    for (let i = 0; i < 5; i++) { const h = i * 1.257 + 0.3; p.lijn("#aeb4bc", 1.1, [[wx, -9], [wx + Math.cos(h) * 5.6, -9 + Math.sin(h) * 5.6]]); }
    c.strokeStyle = "#d9dde1";
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(wx, -9, 3.5, 0, 7);
    c.stroke();
    p.bol("#e2e5e8", wx, -9, 1.5, { diep: 0.2 });
  }
  // Voorvork, achterbrug en frame
  p.lijn("#c5cad0", 2.2, [[x + 43, -9], [x + 36, -29]], { diep: 0.4 });
  p.lijn("#8d939b", 1, [[x + 41.6, -9.4], [x + 34.8, -28]]);
  p.lijn(zwart, 2.6, [[x + 9, -9], [x + 21, -12]]);
  p.lijn("#3b3e47", 2, [[x + 35, -26], [x + 30, -9], [x + 18, -9], [x + 14, -20]]);
  // Motorblok met koelribben
  p.vorm("#878d96", (k) => k.roundRect(x + 17, -17.6, 15, 6, 2), { diep: 0.5 });
  p.vorm("#6e747d", (k) => k.roundRect(x + 18, -12.6, 14, 8, 3), { diep: 0.6 });
  for (const d of [0, 1.7, 3.4]) p.lijn("rgba(20,20,26,0.5)", 0.6, [[x + 18.4, -16.4 + d], [x + 30.6, -16.4 + d]]);
  p.bol("#a4aab2", x + 27, -8.4, 2.9, { diep: 0.3 });
  p.bol("#6e747d", x + 27, -8.4, 1.4, PLAT);
  // Uitlaat
  p.lijn("#d3d7db", 1.7, [[x + 31, -14], [x + 33, -6], [x + 22, -4.4]], { diep: 0.3 });
  p.lijn("#d3d7db", 3, [[x + 19, -4.4], [x + 2, -6.4]], { diep: 0.5 });
  p.lijn("rgba(255,255,255,0.75)", 0.7, [[x + 18, -5.4], [x + 3, -7.2]]);
  // Spatborden, tank en zadel
  const spat = (wx, a, b) => { c.strokeStyle = lak; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.arc(wx, -9, 10.4, a, b); c.stroke(); };
  spat(x + 43, -2.2, -0.9);
  spat(x + 9, -2.5, -1.3);
  const tank = (k) => { k.moveTo(x + 16, -20); k.bezierCurveTo(x + 18, -29, x + 27, -31, x + 33, -30); k.bezierCurveTo(x + 38, -29.4, x + 38, -23, x + 35, -21); k.bezierCurveTo(x + 28, -17.6, x + 21, -18, x + 16, -20); k.closePath(); };
  p.vorm(lak, tank, { diep: 0.7, rand: 0.5 });
  verloop(p, tank, [0, -31, 0, -18], [0, "rgba(255,255,255,0.4)"], [0.34, "rgba(255,255,255,0.04)"], [1, "rgba(0,0,0,0.3)"]);
  p.lijn("rgba(245,240,228,0.8)", 0.9, [[x + 20, -23.4], [x + 33, -24.6]]);
  p.vorm(zwart, (k) => { k.moveTo(x - 1, -25.6); k.bezierCurveTo(x + 4, -26, x + 8, -21.4, x + 19, -23.4); k.lineTo(x + 18, -18.6); k.bezierCurveTo(x + 8, -16.4, x + 3, -20, x - 1, -25.6); k.closePath(); }, { diep: 0.5 });
  p.lijn("rgba(255,255,255,0.16)", 0.7, [[x + 3, -23.6], [x + 9, -20.8], [x + 16, -21.8]]);
  p.blok("#d8433a", x - 2, -24.4, 2.6, 2.6, { rond: 0.8, diep: 0.2 });
  // Stuur, spiegel en koplamp
  p.lijn("#8d939b", 1.6, [[x + 36, -29], [x + 33.6, -34.4], [x + 28.6, -35.4]], { diep: 0.3 });
  p.lijn(zwart, 2.2, [[x + 30.4, -35.2], [x + 26.6, -35.4]]);
  p.lijn("#8d939b", 0.8, [[x + 33, -34.6], [x + 32, -39]]);
  p.vorm(zwart, (k) => k.ellipse(x + 31.6, -40, 2.4, 1.5, -0.2, 0, 7), { diep: 0.3 });
  p.bol("#8d939b", x + 39, -28, 3.7, { diep: 0.4 });
  p.bol("#ffeeb6", x + 40, -28, 2.7, PLAT);
  p.lijn("#3b3e47", 1.1, [[x + 17, -5], [x + 13.6, 0]]);
}

/** De scooter: crème met lichtblauw, een matzwarte helm op het zadel en een grote zak tussen de voeten. */
function scooter(p, x) {
  const [blauw, creme] = ["#7d9ccb", "#f3efe2"];
  const { c } = p;
  c.fillStyle = "rgba(20,18,30,0.2)";
  c.beginPath();
  c.ellipse(x + 20, -0.4, 22, 1.6, 0, 0, 7);
  c.fill();
  for (const wx of [x + 8, x + 35]) { p.bol("#22242a", wx, -6, 6, { diep: 0.5, rand: 0.15 }); p.bol("#a9a294", wx, -6, 3.6, PLAT); p.bol("#6b665c", wx, -6, 1.4, PLAT); }
  p.lijn("#c5cad0", 1.8, [[x + 35, -6], [x + 33, -14]]);
  p.vorm("#33353d", (k) => k.roundRect(x + 5, -9.6, 14, 4.4, 2), { diep: 0.3 });
  // Voorscherm met beenschild
  p.vorm(creme, (k) => { k.moveTo(x + 27, -9); k.lineTo(x + 30, -31); k.quadraticCurveTo(x + 35, -32.4, x + 35.8, -27); k.lineTo(x + 37, -14); k.quadraticCurveTo(x + 33, -13, x + 31.4, -7); k.closePath(); }, { diep: 0.7, rand: 0.5 });
  p.vorm(blauw, (k) => { k.moveTo(x + 28.6, -8.4); k.quadraticCurveTo(x + 30, -15.4, x + 36.4, -14.6); k.quadraticCurveTo(x + 41, -13, x + 41.4, -8.6); k.quadraticCurveTo(x + 36, -13, x + 32.4, -7); k.closePath(); }, { diep: 0.5, rand: 0.5 });
  p.vorm(creme, (k) => k.roundRect(x + 14, -9.4, 17, 3.4, 1.6), { diep: 0.4 });
  // Achterkant: crème bovenrand, blauwe flank
  p.vorm(creme, (k) => { k.moveTo(x - 1, -12); k.quadraticCurveTo(x - 1, -22, x + 6, -23.4); k.lineTo(x + 18, -23); k.lineTo(x + 19, -9); k.lineTo(x + 14, -7.4); k.closePath(); }, { diep: 0.7, rand: 0.5 });
  const flank = (k) => { k.moveTo(x - 0.6, -11); k.bezierCurveTo(x, -18.6, x + 7, -20.6, x + 17, -19.4); k.quadraticCurveTo(x + 18.4, -13, x + 19, -9.4); k.lineTo(x + 14.6, -8); k.quadraticCurveTo(x + 12.6, -14.4, x + 6, -13.8); k.quadraticCurveTo(x + 2, -13.4, x - 0.6, -11); k.closePath(); };
  p.vorm(blauw, flank, { diep: 0.4, rand: 0.5 });
  verloop(p, flank, [0, -20, 0, -8], [0, "rgba(255,255,255,0.34)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(0,16,50,0.24)"]);
  p.vorm("#7f858d", (k) => { k.moveTo(x + 0.6, -23); k.quadraticCurveTo(x + 2, -26, x + 9, -25.8); k.quadraticCurveTo(x + 18, -26.4, x + 19, -23); k.closePath(); }, { diep: 0.4 });
  p.lijn("#d9dde1", 1, [[x + 4, -20.6], [x - 3, -22.6], [x - 3.4, -20.4]], { diep: 0.3 });
  p.bol("#d8433a", x - 0.8, -16, 2, { diep: 0.3 });
  p.bol("#f0a23a", x + 0.6, -12.6, 1, { diep: 0.2 });
  p.lijn("#c5cad0", 1.7, [[x + 32.4, -31], [x + 31, -35.4], [x + 26.4, -36.4]], { diep: 0.3 });
  p.lijn("#22242a", 2.2, [[x + 28, -36.2], [x + 25, -36.4]]);
  p.lijn("#c5cad0", 0.7, [[x + 30.8, -35.6], [x + 29.6, -40]]);
  p.bol("#d5d9dd", x + 29.4, -41, 2.2, { diep: 0.3 });
  p.bol("#c2c7cd", x + 36, -29, 2.9, { diep: 0.3 });
  p.bol("#ffeeb6", x + 36.6, -29, 2, PLAT);
  // De zak met alles erin
  const zak = (k) => { k.moveTo(x + 18.6, -24.4); k.lineTo(x + 22, -25.6); k.lineTo(x + 25, -24.6); k.lineTo(x + 30, -26); k.lineTo(x + 29.6, -17); k.lineTo(x + 28.4, -9); k.lineTo(x + 19.8, -9); k.lineTo(x + 19.4, -16); k.closePath(); };
  p.vorm("#25262c", zak, { diep: 0.6, rand: 0.5 });
  for (const l of [[[21, -23], [22.4, -18]], [[27.6, -23.6], [26, -19]], [[21, -11], [23, -13]]]) p.lijn("rgba(255,255,255,0.3)", 0.6, l.map(([a, b]) => [x + a, b]));
  p.veel("#c8372c", [[x + 20.4, -16], [x + 22, -18.6], [x + 26.6, -18.6], [x + 28.2, -16], [x + 26.6, -13.4], [x + 22, -13.4]], { diep: 0.2 });
  p.blok("#f0c33a", x + 22, -16.8, 4.6, 1.6, PLAT);
  matteHelm(p, x + 9, -25.6, 0.62);
}

/** Een matzwarte helm met een donker vizier, naar rechts, met de onderkant op (x, y). */
function matteHelm(p, x, y, m) {
  apart(p, x, y, () => {
    const vorm = (k) => { k.moveTo(-9.6, 0); k.bezierCurveTo(-13, -20, 9, -24, 11, -9); k.lineTo(11.4, -3); k.quadraticCurveTo(10, 0.4, 5, 0); k.closePath(); };
    p.vorm("#34363d", vorm, { diep: 0.7, rand: 0.35 });
    verloop(p, vorm, [-10, -20, 11, 0], [0, "rgba(255,255,255,0.2)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,0.3)"]);
    p.vorm("#121319", (k) => { k.moveTo(0.6, -13.4); k.quadraticCurveTo(7, -14.6, 10.4, -11.4); k.lineTo(11.4, -4.6); k.quadraticCurveTo(6, -3.6, 1.6, -4.4); k.quadraticCurveTo(-1, -9, 0.6, -13.4); k.closePath(); }, { diep: 0.3, rand: 0.4 });
    p.lijn("rgba(255,255,255,0.5)", 0.9, [[4, -12], [3, -7]]);
    p.vorm("#1f2026", (k) => k.roundRect(-3, -18, 5, 1.8, 0.9), PLAT);
  }, { maat: m });
}

/** Een motorpak op een paspop: jas met schouderstukken en een broek met kniestukken. */
function pak(p, x, y, m, kleur, band) {
  apart(p, x, y, () => {
    p.blok("#c9b48a", -0.9, -3, 1.8, 3, PLAT);
    for (const k of [-1, 1]) {
      p.vorm(kleur, (q) => { q.moveTo(k * 0.4, -17); q.lineTo(k * 5.4, -17); q.quadraticCurveTo(k * 5.8, -9, k * 4.4, -1.4); q.lineTo(k * 1.4, -1.4); q.closePath(); }, { diep: 0.3, rand: 0.3 });
      p.vorm(band, (q) => q.ellipse(k * 3.3, -8.6, 1.5, 2.2, 0, 0, 7), PLAT);
      p.vorm(kleur, (q) => { q.moveTo(k * 5, -31); q.quadraticCurveTo(k * 10, -30, k * 9.8, -23); q.lineTo(k * 9.4, -15.4); q.lineTo(k * 6.6, -15.4); q.lineTo(k * 6, -25); q.closePath(); }, { diep: 0.4, rand: 0.3 });
      p.blok("#17181d", k * 8 - 1.6, -15.8, 3.2, 2.2, { rond: 0.6, diep: 0.1 });
    }
    // In de taille smal, zoals het hoort
    const jas = (q) => { q.moveTo(-3, -33); q.lineTo(3, -33); q.quadraticCurveTo(7.4, -32, 7, -27); q.quadraticCurveTo(4.4, -22, 5.8, -16); q.lineTo(-5.8, -16); q.quadraticCurveTo(-4.4, -22, -7, -27); q.quadraticCurveTo(-7.4, -32, -3, -33); q.closePath(); };
    p.vorm(kleur, jas, { diep: 0.5, rand: 0.35 });
    verloop(p, jas, [-7, 0, 7, 0], [0, "rgba(255,255,255,0.14)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,0.3)"]);
    p.lijn(band, 1.3, [[-6.4, -29.6], [-2.6, -26.4], [0, -25.6], [2.6, -26.4], [6.4, -29.6]]);
    p.lijn("#d5d9dd", 0.6, [[0, -32.4], [0, -16.6]]);
    p.blok("#17181d", -5.8, -17.4, 11.6, 1.8, PLAT);
    p.blok("#d5d9dd", -1, -17.6, 2, 2.2, PLAT);
    p.blok("#17181d", -2.4, -34.6, 4.8, 2, { rond: 0.6, diep: 0.1 });
    p.bol("#dccbb0", 0, -38, 3.2, { diep: 0.3 });
  }, { maat: m });
}

/** Achter het vizier: een rek met bruin leer, het pak dat het werd (met de helm er al bij), en stapels broeken. */
function pakken(p) {
  const { c } = p;
  p.blok("#7a7f86", 44, -40, 84, 10, PLAT);
  // Planken met broeken
  for (let i = 0; i < 4; i++) {
    const y = -68 + i * 9;
    p.blok("#c79a62", 101, y, 24, 1.4, { diep: 0.2 });
    for (let k = 0; k < 3; k++) for (let l = 0; l < 3 - ((i + k) % 2); l++) p.blok(["#3f536e", "#2f3a4c", "#6b6a52", "#2b2d34"][(i + k * 2 + l) % 4], 102.4 + k * 7, y - 1.9 - l * 1.9, 5.6, 1.7, { rond: 0.7, diep: 0.1, rand: 0.3 });
  }
  // Het rek met jassen
  p.lijn("#4a4c54", 1.2, [[49, -56], [74, -56]]);
  for (const x of [50, 73.4]) p.lijn("#4a4c54", 1.4, [[x, -64], [x, -36]]);
  for (let i = 0; i < 5; i++) {
    const x = 53 + i * 4.3;
    p.lijn("#c5cad0", 0.5, [[x + 1.4, -57], [x + 1.4, -54.6]]);
    p.vorm(["#6b4a33", "#7a5639"][i % 2], (k) => { k.moveTo(x, -54.6); k.quadraticCurveTo(x + 5.4, -54.6, x + 5.6, -50); k.lineTo(x + 5.2, -40.6); k.lineTo(x + 0.6, -40.6); k.quadraticCurveTo(x - 0.8, -48, x, -54.6); k.closePath(); }, { diep: 0.4, rand: 0.4 });
    p.bol("#2b2622", x + 3.6, -51.4, 1.1, PLAT);
  }
  p.blok("#f7f4ea", 71, -48, 2.6, 4, { diep: 0.2 });
  p.blok("#1d1e23", 49, -67, 25.6, 6, { rond: 0.4, diep: 0.4 });
  p.tekst("LEER RETRO", 61.8, -62.4, { maat: 3.9, kleur: "#f4f1ea", dik: 800 });
  // Het pak, met twee duimen in de lucht
  apart(p, 88, -36.4, () => {
    for (const k of [-1, 1]) {
      p.vorm("#1b1c21", (q) => { q.moveTo(k * 0.3, -17.6); q.lineTo(k * 5.2, -17.6); q.quadraticCurveTo(k * 7.4, -9, k * 7.8, 0); q.lineTo(k * 3, 0); q.quadraticCurveTo(k * 2.6, -8, k * 0.3, -13); q.closePath(); }, { diep: 0.3, rand: 0.35 });
      p.vorm("#30323a", (q) => q.ellipse(k * 5.2, -7.4, 2, 2.6, k * -0.1, 0, 7), PLAT);
      // Mouw omhoog, en een handschoen
      p.lijn("#25262c", 3.6, [[k * 5.4, -29.4], [k * 9.6, -23.6], [k * 9, -30]], { diep: 0.4 });
      p.bol("#3d3a46", k * 8.8, -31.6, 2.2, { diep: 0.3 });
      for (const [dx, dy] of [[-1.5, -4], [1.6, -3.6]]) p.lijn("#3d3a46", 1.1, [[k * 8.8 + dx * 0.6, -32.6], [k * 8.8 + dx, -32.6 + dy]]);
    }
    const jas = (q) => { q.moveTo(-3, -33); q.lineTo(3, -33); q.quadraticCurveTo(7.4, -32, 7, -27); q.quadraticCurveTo(4.6, -22, 6, -16.4); q.quadraticCurveTo(0, -14.8, -6, -16.4); q.quadraticCurveTo(-4.6, -22, -7, -27); q.quadraticCurveTo(-7.4, -32, -3, -33); q.closePath(); };
    p.vorm("#2a2b31", jas, { diep: 0.5, rand: 0.4 });
    verloop(p, jas, [-7, -32, 7, -16], [0, "rgba(255,255,255,0.26)"], [0.3, "rgba(255,255,255,0)"], [0.55, "rgba(255,255,255,0.12)"], [0.8, "rgba(0,0,0,0.1)"], [1, "rgba(0,0,0,0.3)"]);
    p.lijn("#c5cad0", 0.6, [[0, -32.4], [0, -16]]);
    for (const k of [-1, 1]) p.lijn("rgba(0,0,0,0.5)", 0.6, [[k * 5.8, -30], [k * 3, -25], [k * 3.6, -18]]);
    // Het prijskaartje hangt er nog aan, met een gele sticker
    p.blok("#fbf8ef", -4.4, -27.6, 3.4, 6, { diep: 0.3 });
    p.bol("#f0c33a", -2.7, -23.6, 1.2, PLAT);
    // Helm van voren
    const helm = (q) => { q.moveTo(-5, -33.4); q.bezierCurveTo(-7.4, -46, 7.4, -46, 5, -33.4); q.quadraticCurveTo(0, -30.6, -5, -33.4); q.closePath(); };
    p.vorm("#34363d", helm, { diep: 0.6, rand: 0.4 });
    p.vorm("#0f1015", (q) => q.roundRect(-5.2, -39.6, 10.4, 5, 2), { diep: 0.2, rand: 0.5 });
    p.lijn("rgba(255,255,255,0.45)", 0.7, [[-3.6, -38.6], [-1.6, -38.6]]);
    for (const k of [-1, 1]) p.lijn("#1b1c21", 1.1, [[k * 2, -42], [k * 2.8, -41]]);
    p.blok("#fbf8ef", -1.8, -35.8, 4.4, 1.4, PLAT);
  }, { maat: 1.02 });
  c.lineCap = "round";
}

const motorpak = {
  naam: "Motorzaak in een helm", breed: 300, hoog: 114,
  zoek: /motor(pak|kleding|zaak|winkel|helm|spullen)|motoport|\bhelm\b/,
  tekst: "Alles half geld, en van de mooiste helm lag er nog één. Buiten stond één blauwe scooter tussen alle motoren.",
  teken(p) {
    const { c } = p;
    const schaal = (k) => { k.moveTo(18, 0); k.quadraticCurveTo(8, -14, 7, -44); k.bezierCurveTo(6, -92, 36, -112, 68, -112); k.bezierCurveTo(100, -112, 119, -96, 121, -72); k.lineTo(125, -30); k.quadraticCurveTo(126, -8, 110, 0); k.closePath(); };
    // Matzwart, met luchtgaten bovenop: precies die ene
    p.vorm("#3a3c44", schaal, { diep: 1.7, rand: 0.4 });
    c.save();
    c.beginPath();
    schaal(c);
    c.clip();
    p.vorm("rgba(10,10,16,0.24)", (k) => { k.moveTo(0, 0); k.lineTo(0, -34); k.quadraticCurveTo(60, -22, 130, -26); k.lineTo(130, 0); k.closePath(); }, los);
    p.vorm("rgba(255,255,255,0.07)", (k) => { k.moveTo(14, -40); k.bezierCurveTo(16, -84, 42, -104, 78, -108); k.bezierCurveTo(46, -96, 30, -76, 28, -40); k.closePath(); }, los);
    c.restore();
    verloop(p, schaal, [14, -96, 124, -10], [0, "rgba(255,255,255,0.24)"], [0.32, "rgba(255,255,255,0.03)"], [0.6, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.3)"]);
    apart(p, 74, -104, () => { p.vorm("#22232a", (k) => { k.moveTo(-13, 1); k.quadraticCurveTo(-4, -7, 12, -3); k.lineTo(10, 3); k.quadraticCurveTo(-2, 0, -12, 5); k.closePath(); }, { diep: 0.6 }); for (const d of [-5, 0, 5]) p.lijn("#0f1015", 1.4, [[d, -1.8], [d + 3, 0.6]]); });
    apart(p, 34, -84, () => p.vorm("#22232a", (k) => { k.moveTo(-3, 9); k.quadraticCurveTo(-2, -4, 9, -9); k.lineTo(8, -4); k.quadraticCurveTo(1, 0, 0, 9); k.closePath(); }, { diep: 0.5 }));
    p.lijn("#17181d", 2, [[16, -1.4], [111, -1.4]]);
    p.lijn("rgba(0,0,0,0.4)", 1, [[56, -36], [70, -25], [124, -27]]);
    // Vizier: de etalage met het pak erin
    p.vorm("#c9ced4", (k) => { k.save(); k.translate(84, -58); k.scale(1.045, 1.075); k.translate(-84, 58); VIZIER(k); k.restore(); }, { diep: 1 });
    p.vorm("#14151a", VIZIER, { diep: 0.8, rand: 0.4 });
    p.lijn("#17181d", 4.4, [[47, -76], [44, -56], [54, -40]]);
    p.bol("#23242b", 40, -58, 6.4, { diep: 0.8 });
    p.bol("#c9ced4", 40, -58, 2.2, { diep: 0.3 });
    c.save();
    c.beginPath();
    VIZIER(c);
    c.clip();
    p.vorm("#8a8781", (k) => k.ellipse(84, -58, 40, 23, 0, 0, 7), los);
    verloop(p, vak(44, -84, 84, 52), [0, -80, 0, -36], [0, "rgba(10,14,24,0.5)"], [0.5, "rgba(10,14,24,0)"], [1, "rgba(255,220,160,0.14)"]);
    pakken(p);
    c.fillStyle = "rgba(255,255,255,0.13)";
    c.beginPath();
    c.moveTo(56, -34); c.lineTo(84, -84); c.lineTo(98, -84); c.lineTo(70, -34);
    c.fill();
    c.restore();
    // Het prijskaartje zit nog op het vizier
    p.blok("#fbf8ef", 78, -39, 25, 6.6, { rond: 0.6, diep: 0.5 });
    for (let i = 0; i < 7; i++) p.blok("#23262d", 79.4 + i * 0.9, -37.6, i % 3 ? 0.4 : 0.7, 3.8, PLAT);
    p.tekst("249,95", 95, -34.2, { maat: 4.3, kleur: "#23262d", dik: 800 });
    // Deur en uitverkoop
    deur(p, 26, 27, "#c8372c", { stoep: false, w: 17 });
    p.blok("#b9b0a2", 22, -1.8, 25, 2, { diep: 0.4 });
    p.sneeuw([[24, -92], [44, -107], [68, -112], [96, -106], [114, -90]], 4.6);
    apart(p, 69, -14, () => {
      p.blok("#f0b429", -19, -9, 38, 16, { rond: 2, diep: 0.9 });
      p.blok("#7a1d18", -17.6, -7.6, 35.2, 13.2, { rond: 1.4, diep: 0, rand: 0 });
      p.blok("#f0b429", -16.8, -6.8, 33.6, 11.6, { rond: 1, diep: 0, rand: 0 });
      p.tekst("-50%", 0, 3.4, { maat: 11, kleur: "#7a1d18", dik: 800 });
    }, { draai: -0.06 });
    motorfiets(p, 98, "#8c2f2a");
    motorfiets(p, 150, "#3a3d46");
    scooter(p, 205);
    motorfiets(p, 247, "#d0892a");
    // Een stoepbord bij de deur
    p.lijn("#7a4a2c", 1.4, [[4.6, -19], [1.4, 0]], { diep: 0.3 });
    p.blok("#7a4a2c", 1, -21, 17, 21, { rond: 0.8, diep: 0.8 });
    p.blok("#25372e", 2.6, -19.4, 13.8, 16, los);
    p.tekst("OP", 9.5, -13.4, { maat: 5.2, kleur: "#f7f3e6", dik: 800 });
    p.tekst("=", 9.5, -9, { maat: 5.2, kleur: "#f0b429", dik: 800 });
    p.tekst("OP", 9.5, -5, { maat: 5.2, kleur: "#f7f3e6", dik: 800 });
  },
  leef(c, o) {
    licht(c, VIZIER, o, "#ffd28a", [84, -58, 50], 0.1);
    if (o.nacht > 0.08) { c.save(); c.beginPath(); VIZIER(c); c.clip(); kamerlicht(c, kamer(44, -84, 84, 52), o.nacht, o.uur); c.restore(); }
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
// Ballet: een muziekdoos waar de danseres op ronddraait
// ---------------------------------------------------------------------------

/**
 * Een danseres op één been, met haar voet op (x, y). `draai` is hoe ver ze rond is: van opzij gezien wordt alles wat
 * uitsteekt dan smaller en weer breder.
 */
function danseres(c, x, y, { draai = 0, tutu = "#f7dfe4", lijfje = "#e79bb0", haar = "#c9974f", huid = "#f0c8a4", maat = 1, armen = "hoog", schaduw = 0, onder = "#eab9c5", top = "#fdf3f4" }, licht) {
  const k = Math.cos(draai);
  c.save();
  c.translate(x, y);
  c.scale(maat, maat);
  c.lineCap = c.lineJoin = "round";
  if (schaduw) { c.shadowColor = "rgba(22,18,44,0.4)"; c.shadowBlur = 3 * schaduw; c.shadowOffsetY = schaduw; }
  const lijn = (kleur, dik, punten) => { c.strokeStyle = licht(kleur); c.lineWidth = dik; c.beginPath(); punten.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); };
  // Standbeen op spitzen, en het andere been gevouwen
  lijn("#f3d3c0", 1.9, [[0, -15], [0, -2.4]]);
  lijn("#f3d3c0", 1.8, [[0, -14.6], [6.4 * k, -10.6], [0.6 * k, -6.6]]);
  lijn("#e79bb0", 2, [[0, -3.4], [0, 0]]);
  lijn("#e79bb0", 1.9, [[2 * k, -7.6], [0.4 * k, -6.2]]);
  // Tutu: drie lagen
  for (const [b, h, dy, kleur] of [[10.4, 2.7, 0.7, onder], [10, 2.4, 0, tutu], [7.4, 1.6, -0.9, top]]) { c.fillStyle = licht(kleur); c.beginPath(); c.ellipse(0, -16 + dy, b, h, 0, 0, ROND); c.fill(); }
  c.shadowColor = "transparent";
  // Lijfje, hals en hoofd
  c.fillStyle = licht(lijfje);
  c.beginPath();
  c.moveTo(-2, -16.6);
  c.quadraticCurveTo(-1.6, -20, -2.7, -23.6);
  c.lineTo(2.7, -23.6);
  c.quadraticCurveTo(1.6, -20, 2, -16.6);
  c.closePath();
  c.fill();
  lijn(huid, 1.5, [[0, -23.4], [0, -26]]);
  const arm = (kant) => {
    c.strokeStyle = licht(huid);
    c.lineWidth = 1.35;
    c.beginPath();
    c.moveTo(kant * 2.3, -23.4);
    if (armen === "hoog") c.bezierCurveTo(kant * (3 + 5 * Math.abs(k)), -26, kant * (3 + 5 * Math.abs(k)), -33, kant * 1.4, -35.4);
    else if (armen === "wijd") c.quadraticCurveTo(kant * 7, -25.6, kant * 11.4, -22.6);
    else c.quadraticCurveTo(kant * 6, -22, kant * (kant > 0 ? 10 : 3), kant > 0 ? -29 : -18);
    c.stroke();
  };
  arm(-1);
  arm(1);
  c.fillStyle = licht(huid);
  c.beginPath();
  c.arc(0, -28, 2.5, 0, ROND);
  c.fill();
  c.fillStyle = licht(haar);
  c.beginPath();
  c.arc(0, -28.5, 2.6, Math.PI * 0.98, ROND * 1.01);
  c.fill();
  c.beginPath();
  c.arc(-1.4 * k, -31, 1.5, 0, ROND);
  c.fill();
  // Van voren zie je haar gezicht, van achteren haar haar
  if (Math.sin(draai + 0.8) < -0.2) { c.beginPath(); c.arc(0, -28.1, 2.5, 0, ROND); c.fill(); }
  else { c.fillStyle = licht("#3b2a26"); for (const d of [-0.9, 0.9]) { c.beginPath(); c.arc(d + k * 0.3, -27.6, 0.32, 0, ROND); c.fill(); } }
  c.restore();
}

/** Een muzieknoot: [x, y] is het bolletje. */
function noot(c, x, y, maat, dubbel) {
  c.save();
  c.translate(x, y);
  c.scale(maat, maat);
  c.lineWidth = 0.9;
  c.strokeStyle = c.fillStyle;
  for (const dx of dubbel ? [0, 6] : [0]) {
    c.beginPath();
    c.ellipse(dx, 0, 2, 1.5, -0.4, 0, ROND);
    c.fill();
    c.beginPath();
    c.moveTo(dx + 1.7, -0.6);
    c.lineTo(dx + 1.7, -8);
    c.stroke();
  }
  c.beginPath();
  if (dubbel) { c.moveTo(1.3, -8.4); c.lineTo(8.1, -9.4); c.lineTo(8.1, -7.4); c.lineTo(1.3, -6.4); c.fill(); }
  else { c.moveTo(1.7, -8.2); c.quadraticCurveTo(5.4, -6.4, 3.4, -3); c.stroke(); }
  c.restore();
}

/** De gitarist op zijn kruk, met zijn voeten op het podium. */
function gitarist(p, x) {
  for (const k of [-1, 1]) p.lijn("#7a4a2c", 1.4, [[x + k * 2.4, -27], [x + k * 5, -11]], { diep: 0.3 });
  p.lijn("#7a4a2c", 1, [[x - 3.8, -17], [x + 3.8, -17]]);
  p.blok("#8f5a34", x - 6, -28.4, 12, 2.6, { rond: 1.2, diep: 0.4 });
  // Benen, met de schoenen
  for (const [a, b] of [[-8, -9], [7.4, 8.6]]) {
    p.lijn("#2f3646", 4, [[x + Math.sign(a) * 2, -29], [x + a, -26.4], [x + b, -14.4]], { diep: 0.4 });
    p.vorm("#4a2e20", (k) => { k.moveTo(x + b - 2.2, -14.4); k.lineTo(x + b + 2, -14.4); k.lineTo(x + b + 2.2, -11); k.lineTo(x + b - 5, -11); k.quadraticCurveTo(x + b - 5, -13, x + b - 2.2, -13.4); k.closePath(); }, { diep: 0.3 });
  }
  // Overhemd
  const romp = (k) => { k.moveTo(x - 3, -46); k.lineTo(x + 3, -46); k.quadraticCurveTo(x + 7, -45, x + 6.4, -39); k.lineTo(x + 5.4, -28); k.lineTo(x - 5.4, -28); k.lineTo(x - 6.4, -39); k.quadraticCurveTo(x - 7, -45, x - 3, -46); k.closePath(); };
  p.vorm("#4f7390", romp, { diep: 0.6 });
  verloop(p, romp, [x - 6, 0, x + 6, 0], [0, "rgba(255,255,255,0.2)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(0,20,50,0.3)"]);
  p.lijn("#4f7390", 3.4, [[x + 5, -43], [x + 10, -36.4], [x + 5.6, -32.6]], { diep: 0.4 });
  // Gitaar: klankkast, klankgat, hals en snaren
  apart(p, x + 2, -32, () => {
    p.blok("#5a3a24", -25, -1.1, 19, 2.2, { diep: 0.3 });
    p.blok("#3b2418", -29, -1.7, 4.6, 3.4, { rond: 0.6, diep: 0.3 });
    for (const [dx, dy] of [[-28, -2.4], [-26.4, -2.4], [-28, 2.4], [-26.4, 2.4]]) p.bol("#e2d6bc", dx, dy, 0.6, PLAT);
    const kast = (k) => { k.moveTo(-8, 0); k.bezierCurveTo(-8.6, -6.4, -1.4, -6.4, 0.6, -4.2); k.bezierCurveTo(3, -8.4, 11, -7.4, 11, 0); k.bezierCurveTo(11, 7.4, 3, 8.4, 0.6, 4.2); k.bezierCurveTo(-1.4, 6.4, -8.6, 6.4, -8, 0); k.closePath(); };
    p.vorm("#d99a4e", kast, { diep: 0.8, rand: 0.6 });
    verloop(p, kast, [-6, -7, 8, 7], [0, "rgba(255,255,255,0.3)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(80,30,0,0.32)"]);
    p.bol("#7a4a24", 0.4, 0, 2.5, PLAT);
    p.bol("#2b1810", 0.4, 0, 1.9, PLAT);
    p.blok("#4a2c1a", 6, -2.4, 1.6, 4.8, { rond: 0.4, diep: 0.2 });
    for (const d of [-0.6, 0, 0.6]) p.lijn("rgba(255,250,235,0.85)", 0.25, [[-26, d], [6.6, d]]);
  }, { draai: 0.42 });
  // Handen: links op de hals, rechts bij de snaren
  p.lijn("#4f7390", 3.2, [[x - 5, -43], [x - 12, -38.6], [x - 14.6, -40.4]], { diep: 0.4 });
  p.bol("#e9bd97", x - 15, -41, 1.8, { diep: 0.3 });
  p.bol("#e9bd97", x + 4, -32.4, 1.8, { diep: 0.3 });
  // Hoofd
  p.blok("#e9bd97", x - 1.4, -48, 2.8, 3, PLAT);
  p.bol("#e9bd97", x - 0.6, -51.4, 4.3, { diep: 0.4 });
  p.vorm("#5a3d2a", (k) => { k.moveTo(x - 5, -51.4); k.bezierCurveTo(x - 6, -58, x + 5, -58.6, x + 4.2, -50.6); k.quadraticCurveTo(x + 2.6, -54.4, x - 1.6, -54); k.quadraticCurveTo(x - 4, -53.6, x - 5, -51.4); k.closePath(); }, { diep: 0.3 });
  for (const d of [-2.4, 0.8]) p.bol("#2b1f1a", x + d, -51.2, 0.45, PLAT);
  p.lijn("#a85a48", 0.6, [[x - 2.2, -49], [x - 0.8, -48.5], [x + 0.6, -49]]);
}

const DOOS = { x: 12, breed: 130, rand: -48, midden: 77 };
const ballet = {
  naam: "Muziekdoos met ballet", breed: 244, hoog: 138,
  zoek: /ballet|spitzen|zwanenmeer|notenkraker/,
  tekst: "Mooier dan verwacht. Met tussendoor een gitaar, en een operazangeres die alle noten haalde.",
  teken(p) {
    const { c } = p;
    const { x: X, breed: B, rand: Y, midden: M } = DOOS;
    const [roze, goud] = ["#c9788c", "#d9b45a"];
    // Het deksel, met een spiegel erin
    const boog = (m, top) => (k) => { k.moveTo(X + m, Y); k.lineTo(X + m, Y - 40); k.bezierCurveTo(X + m, top, X + B * 0.32, top, M, top - 4); k.bezierCurveTo(X + B * 0.68, top, X + B - m, top, X + B - m, Y - 40); k.lineTo(X + B - m, Y); k.closePath(); };
    p.vorm("#a85a70", boog(2, -128), { diep: 1.7 });
    p.vorm(goud, boog(7, -121), { diep: 0.4 });
    p.vorm("#7a2f48", boog(9.4, -118), los);
    // Fluwelen gordijn achterin, en de spiegel
    const spiegel = (k) => k.ellipse(M, -80, 41, 31, 0, 0, 7);
    p.vorm(goud, (k) => k.ellipse(M, -80, 44, 34, 0, 0, 7), { diep: 0.8 });
    p.vorm("#c3dbe4", spiegel, los);
    verloop(p, spiegel, [40, -108, 110, -52], [0, "rgba(255,255,255,0.7)"], [0.3, "rgba(255,255,255,0.1)"], [0.32, "rgba(255,255,255,0)"], [0.6, "rgba(255,255,255,0)"], [0.62, "rgba(255,255,255,0.3)"], [0.72, "rgba(255,255,255,0.3)"], [0.74, "rgba(255,255,255,0)"], [1, "rgba(60,80,130,0.3)"]);
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const h = -0.95 + i * 0.36; p.bol("#ffe9b8", M + k * Math.cos(h) * 44, -80 + Math.sin(h) * 34, 1.5, { diep: 0.3 }); }
    for (const [dx, dy] of [[0, -117], [-5, -115.4], [5, -115.4]]) p.bol("#f3d9de", M + dx, dy, 2.6, { diep: 0.4 });
    p.sneeuw([[X + 18, -116], [M - 24, -129], [M, -132], [M + 24, -129], [X + B - 18, -116]], 4.4);
    // De bak: het theater zelf
    p.blok(roze, X, Y + 4, B, -Y - 8, { rond: 2, diep: 1.6 });
    verloop(p, vak(X, Y + 4, B, -Y - 8), [X, 0, X + B, 0], [0, "rgba(255,255,255,0.18)"], [0.3, "rgba(255,255,255,0)"], [1, "rgba(60,10,40,0.24)"]);
    for (let i = 0; i < 9; i++) for (let r = 0; r < 3; r++) p.bol("rgba(255,236,240,0.32)", X + 9 + i * 14 + (r % 2) * 7, Y + 13 + r * 11, 1, los);
    p.blok("#f3d9de", X - 4, Y - 1, B + 8, 7, { rond: 2.4, diep: 1 });
    p.lijn(goud, 1, [[X - 2, Y + 4.4], [X + B + 2, Y + 4.4]]);
    p.blok("#54283a", X + 6, -5, B - 12, 5, { diep: 0.6 });
    p.blok("#a85a70", X - 2, -8, B + 4, 5, { rond: 1.4, diep: 0.7 });
    p.lijn(goud, 0.8, [[X, -6.4], [X + B, -6.4]]);
    for (const x of [X + 5, X + B - 5]) p.vorm(goud, (k) => { k.moveTo(x - 6, -4); k.lineTo(x + 6, -4); k.quadraticCurveTo(x + 6, 0, x + 2, 0); k.lineTo(x - 2, 0); k.quadraticCurveTo(x - 6, 0, x - 6, -4); k.closePath(); }, { diep: 0.5 });
    // Ramen, deur en naambord
    for (const x of [X + 12, X + B - 28]) { p.raam(x, -33, 16, 20, { kolommen: 2, rijen: 2, boog: 8, kozijn: "#fbeef0" }); p.lijn(goud, 0.8, [[x - 2.4, -10.6], [x + 18.4, -10.6]]); }
    p.blok(goud, M - 25, -42, 50, 10, { rond: 1.4, diep: 0.6 });
    p.blok("#7a2f48", M - 23.6, -40.6, 47.2, 7.2, { rond: 0.8, diep: 0, rand: 0 });
    p.tekst("BALLET", M, -34.8, { maat: 6.4, kleur: "#f7dfa4", dik: 800 });
    for (const x of [M - 11, M + 0.6]) { p.blok("#7a2f48", x, -26, 10.4, 22, { diep: 0.3 }); p.raam(x + 2, -23.6, 6.4, 11, { kolommen: 1, rijen: 2, kozijn: goud }); p.bol(goud, x < M - 5 ? x + 8.6 : x + 1.8, -9.6, 0.9, los); }
    p.blok("#f3d9de", M - 16, -4, 32, 2.2, { diep: 0.4 });
    p.blok("#e8c3cb", M - 19, -1.9, 38, 2.2, { diep: 0.4 });
    // Opwindsleutel
    p.blok("#b9923c", X + B, -27, 6, 3.4, { diep: 0.4 });
    // Het plateau waar ze op staat, en de anderen aan de zijkant
    p.vorm("#f8e6e9", (k) => k.ellipse(M, Y - 1, 15, 3, 0, 0, 7), { diep: 0.6 });
    p.vorm(goud, (k) => k.ellipse(M, Y - 2.4, 5, 1.4, 0, 0, 7), { diep: 0.3 });
    danseres(c, M - 47, Y - 1, { armen: "hoog", haar: "#2f211c", tutu: "#a9d3dc", lijfje: "#2f7f8f", onder: "#6fb0be", top: "#dff1f4", maat: 0.8, schaduw: p.res }, (k) => k);
    danseres(c, M - 27, Y - 1, { armen: "wijd", haar: "#6b4426", tutu: "#f4eef4", lijfje: "#c9b6d9", maat: 0.86, schaduw: p.res }, (k) => k);
    danseres(c, M + 27, Y - 1, { armen: "wijd", draai: Math.PI, haar: "#b98a4a", tutu: "#d8545a", lijfje: "#8f1f2c", onder: "#a8303a", top: "#f0a0a0", maat: 0.86, schaduw: p.res }, (k) => k);
    danseres(c, M + 47, Y - 1, { armen: "hoog", draai: Math.PI, haar: "#4a2f20", tutu: "#f0cf72", lijfje: "#c98f2a", onder: "#d9aa3e", top: "#fbeebc", maat: 0.8, schaduw: p.res }, (k) => k);
    // De operazangeres op haar eigen podium
    p.blok("#8a5a34", 162, -9, 80, 9, { diep: 0.9 });
    for (const x of [182, 202, 222]) p.lijn("rgba(50,24,8,0.3)", 0.7, [[x, -7], [x, -0.6]]);
    p.blok("#a9713f", 160, -11, 84, 3.4, { diep: 0.6 });
    gitarist(p, 224);
    const jurk = (k) => { k.moveTo(180, -39); k.quadraticCurveTo(178.6, -31, 171, -11); k.lineTo(198, -11); k.quadraticCurveTo(189, -30, 188, -39); k.closePath(); };
    p.vorm("#8f2238", jurk, { diep: 0.9 });
    verloop(p, jurk, [171, 0, 198, 0], [0, "rgba(255,255,255,0.2)"], [0.45, "rgba(255,255,255,0)"], [1, "rgba(30,0,16,0.4)"]);
    for (const [a, b] of [[178, 176], [183, 184], [187, 192]]) p.lijn("rgba(40,0,16,0.3)", 0.8, [[a + 3, -30], [b, -12]]);
    p.vorm("#eebf98", (k) => { k.moveTo(180, -39); k.quadraticCurveTo(184, -36.6, 188, -39); k.lineTo(187, -43); k.lineTo(181, -43); k.closePath(); }, { diep: 0.2 });
    p.lijn("#eebf98", 2.2, [[180.6, -41], [173.6, -40.4], [168, -47]], { diep: 0.4 });
    p.lijn("#eebf98", 2.2, [[187.6, -41], [191.4, -36], [185.6, -33.6]], { diep: 0.4 });
    p.bol("#eebf98", 183.4, -48, 4.5, { diep: 0.4 });
    p.vorm("#2f211c", (k) => { k.moveTo(179, -47.4); k.bezierCurveTo(177.4, -54.6, 188.6, -55.6, 188.4, -47); k.quadraticCurveTo(186.4, -51.4, 179, -47.4); k.closePath(); }, { diep: 0.3 });
    p.bol("#2f211c", 186.4, -54, 2.9, { diep: 0.3 });
    p.vorm("#7a1f24", (k) => k.ellipse(181.4, -45.8, 1.2, 1.6, 0, 0, 7), los);
    p.lijn("#2f211c", 0.6, [[180.2, -48.8], [181.8, -48.5]]);
    p.lijn("#2f211c", 0.6, [[184, -48.6], [185.6, -48.9]]);
    for (const x of [181, 183, 185, 187]) p.bol("#f7f1e4", x, -41.6 + Math.abs(x - 184) * -0.2, 0.8, { diep: 0.1 });
    // Rozen die er op het toneel gegooid zijn
    for (const [x, y, a] of [[4, -1.6, 0.3], [8, -3.4, -0.4], [154, -1.6, 0.2]]) apart(p, x, y, () => { p.lijn("#4f7a45", 0.8, [[0, 0], [9, 0.6]]); blad(p, 4, 0.2, 2.6, -2, "#5f9c62"); p.bol("#c8323f", -0.6, 0, 2.2, { diep: 0.4 }); p.bol("#8f1f2c", -0.6, 0, 1, los); }, { draai: a });
  },
  schets({ c }) {
    danseres(c, DOOS.midden, DOOS.rand - 3, { draai: 0.4 }, (k) => k);
    sleutel(c, 0.5, (k) => k);
    c.fillStyle = "#7a2f48";
    noot(c, 166, -66, 1.1, false);
    noot(c, 176, -80, 1, true);
  },
  leef(c, o) {
    const t = o.stil ? 0 : o.t;
    if (o.nacht > 0.08) {
      kamerlicht(c, Array.from({ length: 40 }, (_, i) => [DOOS.midden + Math.cos((i / 40) * ROND) * 60, -84 + Math.max(-36, Math.min(35, Math.sin((i / 40) * ROND) * 52))]), o.nacht, o.uur);
      o.gloei("#ffe0b0", DOOS.midden, -78, 48, o.nacht * 0.16);
      o.gloei("#ffd9a0", 200, -34, 40, o.nacht * 0.24);
      for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const h = -0.95 + i * 0.36; o.gloei("#ffe9b8", DOOS.midden + k * Math.cos(h) * 44, -80 + Math.sin(h) * 34, 6, o.nacht * 0.7); }
    }
    danseres(c, DOOS.midden, DOOS.rand - 3, { draai: 0.4 + t / 900 }, binnen(o));
    sleutel(c, 0.5 + t / 1400, o.licht);
    // De noten van de zangeres
    for (let i = 0; i < 5; i++) {
      const q = o.stil ? 0.2 + i * 0.16 : (t / 5200 + i / 5) % 1;
      c.globalAlpha = Math.min(1, q * 7, (1 - q) * 4) * 0.92;
      c.fillStyle = o.nacht > 0.4 ? "#ffe6b0" : ["#7a2f48", "#8f6a1e", "#2f5d6b"][i % 3];
      noot(c, 176 - q * 16 + Math.sin(q * 7 + i * 1.7) * 7, -50 - q * 62, 0.8 + q * 0.4, i % 2 === 1);
    }
    // En van de gitaar
    for (let i = 0; i < 3; i++) {
      const q = o.stil ? 0.3 + i * 0.22 : (t / 6100 + i / 3) % 1;
      c.globalAlpha = Math.min(1, q * 7, (1 - q) * 4) * 0.85;
      c.fillStyle = o.nacht > 0.4 ? "#ffe6b0" : ["#8f6a1e", "#2f5d6b", "#7a2f48"][i];
      noot(c, 228 + Math.sin(q * 6 + i * 2.1) * 6, -60 - q * 44, 0.7 + q * 0.3, i === 1);
    }
    c.globalAlpha = 1;
  },
};

/** De opwindsleutel aan de zijkant draait mee. */
function sleutel(c, draai, licht) {
  const b = Math.cos(draai);
  c.fillStyle = licht("#d9b45a");
  c.strokeStyle = licht("#d9b45a");
  const x = DOOS.x + DOOS.breed + 8;
  c.lineWidth = 2.2;
  for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x, -25.3 + k * 4.4 * b, 2, Math.max(0.5, Math.abs(3.4 * b)), 0, 0, ROND); c.stroke(); }
  c.beginPath();
  c.arc(x, -25.3, 1.8, 0, ROND);
  c.fill();
}

// ---------------------------------------------------------------------------
// Feest: een partytent met een feesthoed op de punt, acht stokbroden op tafel en een rond zwembad ernaast
// ---------------------------------------------------------------------------

const PAAL = 4;
const BALLONNEN = [[6, -80, "#e2574c", 0], [17, -92, "#f0b429", 1.7], [25, -78, "#4f8fc4", 3.1]];
const BAD = { x: 186, rand: -25, b: 45, h: 9 };

/** Een stokbrood, met de onderkant op (x, y). */
function stokbrood(p, x, y, hoek, l = 27) {
  apart(p, x, y, () => {
    p.vorm("#c98a3f", (q) => { q.moveTo(-1.6, 0); q.quadraticCurveTo(-2.6, -2, -2.5, -l + 4); q.quadraticCurveTo(-2, -l, 0, -l); q.quadraticCurveTo(2, -l, 2.5, -l + 4); q.quadraticCurveTo(2.6, -2, 1.6, 0); q.closePath(); }, { diep: 0.5 });
    for (let k = 0; k < 4; k++) p.lijn("#f2d49a", 1.1, [[-1.3, -l + 6.4 + k * 5], [1.4, -l + 4 + k * 5]]);
  }, { draai: hoek });
}

const feest = {
  naam: "Partytent met zwembad", breed: 236, hoog: 116,
  zoek: /feest(?!dag)|verjaardag|\bparty\b|hitster|housewarming|tuinfeest/,
  tekst: "Eerst de partytent opzetten. Daarna acht stokbroden, toen nog één, en eerste geworden met de muziekkaarten.",
  teken(p) {
    const { c } = p;
    const [L, R, Y] = [16, 130, -56];
    // Achterkant van de tent: doek met boograampjes, gras en licht
    p.blok("#dfe5e6", L + 4, Y, R - L - 8, -Y, { diep: 0.3 });
    verloop(p, vak(L + 4, Y, R - L - 8, -Y), [0, Y, 0, 0], [0, "rgba(60,70,100,0.34)"], [0.5, "rgba(60,70,100,0.08)"], [1, "rgba(60,70,100,0.16)"]);
    for (let i = 0; i < 4; i++) { const x = L + 12 + i * 25.6; p.vorm("#b9dbe6", (k) => { k.moveTo(x, -20); k.lineTo(x, -36); k.quadraticCurveTo(x + 8, -47, x + 16, -36); k.lineTo(x + 16, -20); k.closePath(); }, { diep: 0, rand: 0.3 }); p.lijn("#f4f6f4", 1, [[x + 8, -41], [x + 8, -20]]); p.lijn("#f4f6f4", 1, [[x, -30], [x + 16, -30]]); }
    for (let i = 1; i < 4; i++) p.lijn("rgba(70,80,100,0.2)", 0.6, [[L + 6 + i * 25.4, Y + 2], [L + 6 + i * 25.4, -2]]);
    // De lange tafel met alles erop
    const [tx, tb, th] = [27, 92, -21];
    for (const x of [tx + 6, tx + tb - 6]) p.lijn("#8a6a48", 2.2, [[x, -14], [x, 0]], { diep: 0.4 });
    for (let i = 0; i < 8; i++) stokbrood(p, tx + 9 + i * 1.7, th - 4, -0.46 + i * 0.13, 20.6 + ((i * 5) % 6));
    p.vorm("#a87442", (q) => { q.moveTo(tx + 3, th - 11); q.lineTo(tx + 27.4, th - 11); q.lineTo(tx + 25, th); q.lineTo(tx + 5.4, th); q.closePath(); }, { diep: 0.7 });
    for (const y of [-8.4, -5.6, -2.8]) for (let k = 0; k < 6; k++) p.lijn("rgba(60,32,10,0.34)", 1, [[tx + 5.8 + k * 3.4 + (y > -8 ? 1.2 : 0), th + y], [tx + 7.6 + k * 3.4 + (y > -8 ? 1.2 : 0), th + y]]);
    p.blok("#bb8650", tx + 2, th - 12.4, 26.4, 2.6, { rond: 1.2, diep: 0.4 });
    // Gorgonzola, muziekkaarten, komkommers en de beker
    p.blok("#b98a52", tx + 32, th - 2, 17, 2, { rond: 0.8, diep: 0.4 });
    p.veel("#f6ecc6", [[tx + 33.4, th - 2], [tx + 45, th - 2], [tx + 45, th - 9.6]], { diep: 0.6 });
    p.veel("#e6d49a", [[tx + 45, th - 2], [tx + 47.2, th - 2.6], [tx + 47.2, th - 10.2], [tx + 45, th - 9.6]], { diep: 0, rand: 0 });
    for (const [x, y, r] of [[38, -3.6, 0.7], [41.2, -5, 0.9], [43.6, -3.2, 0.7], [43.4, -6.8, 0.6], [40.2, -3, 0.5]]) p.bol("#6d87a6", tx + x, th + y, r, PLAT);
    for (const [y, a] of [[-5, 0.03], [-1.9, -0.02]]) apart(p, tx + 61.6, th + y, () => { p.blok("#4f8a4a", -10, -1.7, 20, 3.5, { rond: 1.7, diep: 0.4 }); for (const d of [-0.6, 0.7]) p.lijn("rgba(200,230,160,0.4)", 0.4, [[-8.4, d], [8.4, d]]); }, { draai: a });
    for (const [i, k] of ["#e24f8a", "#4f8fc4", "#8f5fb0", "#f0b429"].entries()) p.blok(k, tx + 73 + (i % 2) * 0.6, th - 1.7 - i * 1.6, 7, 1.5, { diep: 0.2 });
    const bx = tx + 85;
    p.vorm("#e5b23c", (q) => { q.moveTo(bx - 4.6, th - 15); q.lineTo(bx + 4.6, th - 15); q.quadraticCurveTo(bx + 4.2, th - 7.4, bx, th - 7); q.quadraticCurveTo(bx - 4.2, th - 7.4, bx - 4.6, th - 15); q.closePath(); }, { diep: 0.5, rand: 0.6 });
    for (const k of [-1, 1]) { c.strokeStyle = "#e5b23c"; c.lineWidth = 1.1; c.beginPath(); c.arc(bx + k * 5, th - 12, 2.4, k > 0 ? -1.6 : 1.6, k > 0 ? 1.6 : 4.7); c.stroke(); }
    p.blok("#caa03a", bx - 0.8, th - 7.4, 1.6, 4, { diep: 0.2 });
    p.blok("#5a3a2c", bx - 4, th - 3.8, 8, 3.8, { rond: 0.6, diep: 0.4 });
    p.tekst("1", bx, th - 9.2, { maat: 5.6, kleur: "#7a4a12", dik: 800 });
    p.vorm("#f7f1e4", (q) => { q.moveTo(tx, th); q.lineTo(tx + tb, th); q.lineTo(tx + tb + 1, th + 10); for (let i = 0; i < 9; i++) q.quadraticCurveTo(tx + tb - 4.2 - i * 10.44, th + 15, tx + tb - 9.44 - i * 10.44, th + 10); q.closePath(); }, { diep: 0.9 });
    for (let i = 0; i < 9; i++) p.blok("rgba(216,67,58,0.7)", tx + 3 + i * 10.44, th, 4, 9.6, PLAT);
    // Het negende stokbrood leunt tegen de tafel
    stokbrood(p, tx + 80, 0, 0.3, 27);
    // Poten van de tent, met scheerlijnen en haringen
    for (const x of [L, R - 4]) p.blok("#f4f6f4", x, Y - 2, 4, -Y + 2, { diep: 0.7 });
    for (const [a, b] of [[L + 1, 3], [R - 1, 143]]) { p.lijn("#e8e2d2", 0.7, [[a, Y + 2], [b, -1]]); p.lijn("#8d9097", 1.4, [[b - (b > 50 ? -0.6 : 0.6), -4.4], [b, 0]], { diep: 0.2 }); }
    // Het dak, met een golfrand en slinger
    const dak = (k) => { k.moveTo(L - 6, Y); k.quadraticCurveTo(L + 34, Y - 10, 73, Y - 40); k.quadraticCurveTo(R - 34, Y - 10, R + 6, Y); k.closePath(); };
    p.vorm("#fbfaf5", dak, { diep: 1.6, rand: 0.4 });
    c.save();
    c.beginPath();
    dak(c);
    c.clip();
    for (const [a, b] of [[24, 48], [73, 98], [122, 150]]) p.vorm("rgba(110,150,175,0.2)", (k) => { k.moveTo(73, Y - 42); k.lineTo(a, Y + 2); k.lineTo(b, Y + 2); k.closePath(); }, PLAT);
    c.restore();
    verloop(p, dak, [L, 0, R, 0], [0, "rgba(255,255,255,0.3)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(60,80,120,0.24)"]);
    for (let i = 0; i < 12; i++) { const x = L - 6 + i * 10.5; p.vorm(i % 2 ? "#fbfaf5" : "#d8433a", (k) => { k.moveTo(x, Y - 1); k.lineTo(x + 10.5, Y - 1); k.lineTo(x + 10.5, Y + 4); k.quadraticCurveTo(x + 5.25, Y + 11, x, Y + 4); k.closePath(); }, { diep: 0.6, rand: 0.4 }); }
    // Een feesthoed op de punt
    const hoed = (k) => { k.moveTo(73, Y - 54); k.lineTo(81, Y - 36); k.quadraticCurveTo(73, Y - 33, 65, Y - 36); k.closePath(); };
    p.vorm("#2f7f86", hoed, { diep: 0.8, rand: 0.5 });
    for (const [x, y, k] of [[70, -40, "#f7efe0"], [75.6, -39.4, "#f0b429"], [72.6, -45, "#e2574c"]]) p.bol(k, x, Y + y, 1.2, PLAT);
    for (let i = 0; i < 9; i++) { const h = (i / 9) * ROND; p.vorm(["#e2574c", "#f7efe0", "#f0b429"][i % 3], (q) => q.ellipse(73 + Math.cos(h) * 2.2, Y - 55 + Math.sin(h) * 2.2, 2.2, 0.9, h, 0, 7), { diep: 0.3 }); }
    p.sneeuw([[L, Y - 3], [40, Y - 14], [62, Y - 31]], 4);
    p.sneeuw([[84, Y - 31], [106, Y - 14], [R, Y - 3]], 4);
    // Speaker
    p.blok("#23242c", PAAL - 1, -30, 16, 30, { rond: 1.8, diep: 1 });
    p.blok("#33353f", PAAL + 0.4, -28.6, 13.2, 27.2, { rond: 1.2, diep: 0, rand: 0.2 });
    for (const [y, r] of [[-10.2, 5.5], [-22.4, 3.4]]) { p.bol("#565967", PAAL + 7, y, r, { diep: 0.3 }); p.bol("#3a3c47", PAAL + 7, y, r * 0.76, PLAT); p.bol("#1a1b21", PAAL + 7, y, r * 0.4, { diep: 0.2 }); }
    // Een hamer en een haring die over waren
    apart(p, 137, -1.4, () => { p.blok("#b98a52", -9, -0.8, 12, 1.8, { rond: 0.8, diep: 0.3 }); p.blok("#3b3e47", 2, -3.4, 4.6, 6, { rond: 1, diep: 0.4 }); }, { draai: 0.06 });
    // Het ronde zwembad
    const { x: bdx, rand: bdy, b: bb, h: bh } = BAD;
    const wand = (k) => { k.moveTo(bdx - bb, bdy); k.lineTo(bdx - bb + 1.6, -4); k.bezierCurveTo(bdx - bb + 8, 1.4, bdx + bb - 8, 1.4, bdx + bb - 1.6, -4); k.lineTo(bdx + bb, bdy); k.closePath(); };
    p.vorm("#3f86b8", wand, { diep: 1.3 });
    c.save();
    c.beginPath();
    wand(c);
    c.clip();
    for (let i = 0; i < 9; i++) for (let r = 0; r < 4; r++) p.vorm("rgba(255,255,255,0.2)", (k) => k.ellipse(bdx - bb + 4 + i * 10.6 + (r % 2) * 5.3, bdy + 13 + r * 4.6, 4, 1, 0, 0, 7), PLAT);
    c.restore();
    verloop(p, wand, [bdx - bb, 0, bdx + bb, 0], [0, "rgba(255,255,255,0.26)"], [0.3, "rgba(255,255,255,0)"], [1, "rgba(0,20,60,0.36)"]);
    for (let i = 0; i < 6; i++) { const u = -0.86 + i * 0.344; p.lijn("#e6ebee", 1.8, [[bdx + u * bb, bdy + 8.4 * Math.sqrt(1 - u * u)], [bdx + u * bb * 0.98, -3.6 + 3.4 * Math.sqrt(1 - u * u)]], { diep: 0.4 }); }
    p.vorm("#f4f6f4", (k) => k.ellipse(bdx, bdy, bb + 1.4, bh + 1, 0, 0, 7), { diep: 0.8 });
    p.vorm("#6cc4de", (k) => k.ellipse(bdx, bdy + 0.6, bb - 2, bh - 1.4, 0, 0, 7), PLAT);
    verloop(p, (k) => k.ellipse(bdx, bdy + 0.6, bb - 2, bh - 1.4, 0, 0, 7), [0, bdy - 8, 0, bdy + 8], [0, "rgba(10,70,120,0.4)"], [0.4, "rgba(10,70,120,0)"], [1, "rgba(255,255,255,0.26)"]);
    // Trapje
    for (const x of [bdx + 26, bdx + 35]) p.lijn("#d5dade", 1.6, [[x + 1.6, 0], [x, bdy - 9], [x - 3, bdy - 11], [x - 4.4, bdy - 2]], { diep: 0.5 });
    for (let i = 0; i < 4; i++) p.lijn("#d5dade", 1.6, [[bdx + 27.4 - i * 0.3, -4 - i * 5.6], [bdx + 36.2 - i * 0.3, -4 - i * 5.6]], { diep: 0.3 });
    // Handdoek over de rand
    p.vorm("#f0b429", (k) => { k.moveTo(bdx - 34, bdy + 5); k.lineTo(bdx - 22, bdy + 7.6); k.lineTo(bdx - 22.6, bdy + 20); k.lineTo(bdx - 34.2, bdy + 17.6); k.closePath(); }, { diep: 0.6 });
    for (const d of [3, 6.4, 13.4]) p.lijn("#fbfaf5", 1.1, [[bdx - 34, bdy + 5 + d], [bdx - 22.2, bdy + 7.6 + d]]);
  },
  schets({ c }) { ballonnen(c, 0, (k) => k); flamingo(c, 0, (k) => k); },
  leef(c, o) {
    kamerlicht(c, kamer(20, -48, 106, 48), o.nacht, o.uur);
    ballonnen(c, o.stil ? 0 : o.t, o.licht);
    flamingo(c, o.stil ? 0 : o.t, binnen(o));
    if (o.nacht > 0.08) {
      // Licht in het water, en discolicht dat door de tent draait
      o.gloei("#7fe0ff", BAD.x, BAD.rand, 44, o.nacht * 0.34);
      ["#ff5fa8", "#6fd0ff", "#ffd36b"].forEach((k, i) => o.gloei(k, 73 + Math.sin((o.stil ? 0 : o.t / 1300) + i * 2.1) * 48, -22 - i * 12, 36, o.nacht * 0.26));
    }
    if (o.stil) return;
    for (let i = 0; i < 9; i++) {
      const t = (o.t / 5200 + i / 9) % 1;
      c.globalAlpha = Math.min(1, t * 8, (1 - t) * 5) * 0.9;
      c.fillStyle = o.licht(["#e2574c", "#f0b429", "#4f8fc4", "#f7c9d4", "#6fae6a"][i % 5]);
      c.save();
      c.translate(73 + Math.sin(i * 2.4) * (8 + t * 66), -112 + t * 104);
      c.rotate(t * 11 + i);
      c.fillRect(-1.6, -0.9, 3.2, 1.8);
      c.restore();
    }
    c.globalAlpha = 1;
  },
};

/** Een opblaasflamingo die rustig ronddobbert, en een bal. */
function flamingo(c, t, inLicht) {
  const x = BAD.x - 8 + Math.sin(t / 3800) * 9;
  const y = BAD.rand + 0.6 + Math.sin(t / 900) * 0.6;
  // Glinstering op het water
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,255,255,0.55)";
  c.lineWidth = 0.8;
  for (const [dx, dy, l, f] of [[-30, 1, 8, 0], [16, -3.6, 9, 2], [24, 3, 10, 4], [-12, 5.4, 9, 1], [4, -4.8, 6, 3]]) { const w = Math.sin(t / 1100 + f) * 1.6; c.beginPath(); c.moveTo(BAD.x + dx + w, BAD.rand + dy); c.quadraticCurveTo(BAD.x + dx + l / 2 + w, BAD.rand + dy - 1, BAD.x + dx + l + w, BAD.rand + dy); c.stroke(); }
  c.fillStyle = "rgba(10,60,100,0.24)";
  c.beginPath();
  c.ellipse(x + 1, y + 2.4, 13, 3, 0, 0, ROND);
  c.fill();
  c.fillStyle = inLicht("#ec7fa2");
  c.beginPath();
  c.ellipse(x, y - 1, 12.4, 4.6, 0, 0, ROND);
  c.fill();
  c.fillStyle = inLicht("#4fa6c2");
  c.beginPath();
  c.ellipse(x + 0.6, y - 2, 6.4, 1.9, 0, 0, ROND);
  c.fill();
  c.fillStyle = inLicht("#f6a6be");
  c.beginPath();
  c.moveTo(x - 10, y - 2.4);
  c.quadraticCurveTo(x - 17, y - 9, x - 15.4, y - 3.6);
  c.quadraticCurveTo(x - 14, y, x - 10, y - 0.4);
  c.fill();
  c.strokeStyle = inLicht("#ec7fa2");
  c.lineWidth = 3.4;
  c.beginPath();
  c.moveTo(x + 10, y - 2);
  c.bezierCurveTo(x + 17, y - 8, x + 4, y - 12, x + 9, y - 17);
  c.quadraticCurveTo(x + 11.6, y - 19.6, x + 14, y - 17);
  c.stroke();
  c.fillStyle = inLicht("#f7f1e4");
  c.beginPath();
  c.moveTo(x + 13.6, y - 19); c.lineTo(x + 18, y - 15.6); c.lineTo(x + 14, y - 15);
  c.fill();
  c.fillStyle = inLicht("#23252a");
  c.beginPath();
  c.moveTo(x + 16, y - 17.2); c.lineTo(x + 18.2, y - 15.4); c.lineTo(x + 17.2, y - 13);  c.lineTo(x + 15.8, y - 15.2);
  c.fill();
  c.beginPath();
  c.arc(x + 12.4, y - 18, 0.6, 0, ROND);
  c.fill();
  // Strandbal
  const [bx, by] = [BAD.x + 14 + Math.sin(t / 3100 + 2) * 6, BAD.rand + 1 + Math.sin(t / 800 + 1) * 0.6];
  for (let i = 0; i < 6; i++) { c.fillStyle = inLicht(["#f7f1e4", "#e2574c", "#f0b429"][i % 3]); c.beginPath(); c.moveTo(bx, by - 2); c.arc(bx, by - 2, 4.2, (i / 6) * ROND + t / 5200, ((i + 1) / 6) * ROND + t / 5200); c.fill(); }
}

function ballonnen(c, t, inLicht) {
  for (const [x, y, kleur, fase] of BALLONNEN) {
    const dx = Math.sin(t / 1400 + fase) * 3;
    c.strokeStyle = inLicht("#6d6a66");
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(17, -55);
    c.quadraticCurveTo(x + 2, y + 20, x + dx, y + 11);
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
// De 924 ophalen: een schatkist, want zo noemde de garage hem
// ---------------------------------------------------------------------------

const GLINSTERS = [[24, -14], [160, -16], [36, -8], [150, -9], [92, -74], [58, -92], [128, -90], [170, -4], [34, -20], [156, -12]];

/** Een berg gouden munten. */
function munten(p, x, y, breed, lagen, zaad) {
  const r = toeval(`munten-${zaad}`);
  for (let laag = 0; laag < lagen; laag++) {
    const b = breed * (1 - laag / (lagen + 0.6));
    const n = Math.max(1, Math.round(b / 3.4));
    for (let i = 0; i < n; i++) {
      const mx = x + (n === 1 ? 0 : (i / (n - 1) - 0.5) * b) + (r() - 0.5) * 1.6;
      const my = y - laag * 2.3 - r() * 0.8;
      p.vorm(["#e5b23c", "#f0c95a", "#d59f2c"][Math.floor(r() * 3)], (k) => k.ellipse(mx, my, 3, 1.7, (r() - 0.5) * 0.7, 0, 7), { diep: 0.35, rand: 0.6 });
    }
  }
}

const ophalen = {
  naam: "Schatkist met de 924", breed: 206, hoog: 128,
  zoek: /(924|porsche|porke|\bauto\b).*(op ?hal|opgehaald|kopen|gekocht|halen)|(op ?hal|kopen|gekocht).*(924|porsche|porke)/,
  tekst: "Zelf gekocht. “Een rijdende schatkist”, zei de man van de garage. Alleen de toeter deed het niet.",
  teken(p) {
    const { c } = p;
    const [hout, donker, ijzer] = ["#8a5430", "#6b3d22", "#caa03a"];
    const X = 14;
    // Het deksel staat open, met rood fluweel aan de binnenkant
    const deksel = (k) => { k.moveTo(X + 2, -58); k.lineTo(X - 2, -78); k.bezierCurveTo(X + 8, -124, X + 152, -124, X + 162, -78); k.lineTo(X + 158, -58); k.closePath(); };
    p.vorm(donker, deksel, { diep: 1.7 });
    const voering = (k) => { k.moveTo(X + 10, -58); k.lineTo(X + 7, -77); k.bezierCurveTo(X + 18, -114, X + 142, -114, X + 153, -77); k.lineTo(X + 150, -58); k.closePath(); };
    p.vorm("#a8303a", voering, { diep: 0.4, rand: 0 });
    c.save();
    c.beginPath();
    voering(c);
    c.clip();
    // Doorgestikt fluweel met knopen
    for (let k = -7; k < 16; k++) for (const s of [-1, 1]) p.lijn("rgba(70,8,18,0.34)", 1, [[X + k * 14, -50], [X + k * 14 + s * 66, -122]]);
    for (let rij = 0; rij < 5; rij++) for (let k = 0; k < 13; k++) { const [x, y] = [X + 3 + k * 14 + (rij % 2) * 7 - 4, -57.6 - rij * 7.64 * 2 * 0.62]; if (rij < 5) p.bol("#d9626a", x, y, 0.9, PLAT); }
    c.restore();
    verloop(p, voering, [0, -110, 0, -58], [0, "rgba(40,4,14,0.4)"], [0.5, "rgba(40,4,14,0)"], [1, "rgba(40,4,14,0.36)"]);
    for (const [a, b] of [[24, 34], [126, 136]]) p.vorm(ijzer, (k) => { const top = (x) => -78 - 34 * Math.sqrt(Math.max(0, 1 - ((x - 80) / 84) ** 2)) * 1.02; k.moveTo(X + a, top(a) + 1.4); k.lineTo(X + b, top(b) + 1.4); k.lineTo(X + b, top(b) + 9); k.lineTo(X + a, top(a) + 9); k.closePath(); }, { diep: 0.5 });
    p.blok("#e5b23c", X + 50, -92, 60, 14, { rond: 2, diep: 0.9 });
    p.tekst("RIJDENDE", X + 80, -86.4, { maat: 4.6, kleur: "#5a3412", dik: 800 });
    p.tekst("SCHATKIST", X + 80, -80.4, { maat: 6, kleur: "#5a3412", dik: 800 });
    for (const x of [53, 107]) p.bol("#8a6420", X + x, -85, 0.9, PLAT);
    p.sneeuw([[X + 14, -98], [X + 46, -111], [X + 80, -114], [X + 114, -111], [X + 146, -98]], 4.4);
    // De bak, van binnen
    p.blok(hout, X, -58, 160, 58, { diep: 1.6 });
    p.blok("#4a2817", X + 8, -58, 144, 50, los);
    verloop(p, vak(X + 8, -58, 144, 50), [0, -58, 0, -8], [0, "rgba(0,0,0,0.42)"], [0.5, "rgba(0,0,0,0)"]);
    munten(p, X + 26, -9, 34, 7, 1);
    munten(p, X + 134, -9, 34, 7, 2);
    // Onderdelen tussen het goud: een tandwiel, een bougie en een koplamp
    const tand = (x, y, r) => { for (let i = 0; i < 9; i++) { const h = (i / 9) * ROND; apart(p, x + Math.cos(h) * r, y + Math.sin(h) * r, () => p.blok("#9aa1a9", -1.3, -1.5, 2.6, 3, { diep: 0.2 }), { draai: h }); } p.bol("#9aa1a9", x, y, r, { diep: 0.5 }); p.bol("#5b616a", x, y, r * 0.42, PLAT); };
    tand(X + 20, -30, 6.4);
    c.strokeStyle = "#17181d";
    c.lineWidth = 1.9;
    c.beginPath();
    c.arc(X + 140, -28, 7, 0, 7);
    c.stroke();
    for (const h of [0.35, 2.8, 1.571]) p.lijn("#8d939b", 1.4, [[X + 140, -28], [X + 140 + Math.cos(h) * 6.2, -28 + Math.sin(h) * 6.2]]);
    p.bol("#23242b", X + 140, -28, 2.2, { diep: 0.3 });
    // Een snoer lampjes, en de auto in het midden
    apart(p, X + 27, -7, () => {
      auto(p);
      // Koplampen omhoog
      p.vorm("#6d717a", (k) => { k.moveTo(99.6, -22.6); k.lineTo(102.6, -27.4); k.lineTo(108.6, -26.6); k.lineTo(109.4, -20.4); k.closePath(); }, { diep: 0.5 });
      p.blok("#1b1c21", 107.8, -27, 2.4, 6.6, { rond: 0.6, diep: 0.2 });
      p.vorm("#ffeeb0", (k) => k.ellipse(110, -23.7, 1, 2.7, 0, 0, 7), PLAT);
    }, { maat: 0.86 });
    munten(p, X + 14, -7.4, 20, 3, 3);
    munten(p, X + 148, -7.4, 18, 3, 4);
    // Voorplank, met ijzeren banden en een slot dat al open is
    p.blok(hout, X - 2, -11, 164, 11, { diep: 1 });
    p.lijn("rgba(50,24,8,0.4)", 0.8, [[X, -5.6], [X + 160, -5.6]]);
    for (const x of [0, 152]) { p.blok(hout, X + x - 1, -58, 10, 58, { diep: 0.8 }); for (const d of [3, 6]) p.lijn("rgba(50,24,8,0.4)", 0.7, [[X + x + d - 1, -56], [X + x + d - 1, -2]]); }
    for (const x of [-3, 152.6]) for (const y of [-60, -34, -9]) { p.blok(ijzer, X + x, y, 10.4, 5, { rond: 0.8, diep: 0.6 }); for (const d of [2, 8.4]) p.bol("#8a6420", X + x + d, y + 2.5, 0.8, PLAT); }
    for (const x of [30, 122]) { p.blok(ijzer, X + x, -12, 7, 12, { diep: 0.6 }); for (const y of [-9.4, -2.6]) p.bol("#8a6420", X + x + 3.5, y, 0.8, PLAT); }
    p.blok("#e5b23c", X + 73, -15, 14, 13, { rond: 2, diep: 0.8 });
    p.bol("#4a2817", X + 80, -9.4, 1.8, PLAT);
    p.veel("#4a2817", [[X + 79, -9], [X + 81, -9], [X + 81.8, -4.6], [X + 78.2, -4.6]], PLAT);
    // Een lantaarn met een kroontje
    p.blok("#4a3b30", -1, -3, 14, 3, { rond: 0.6, diep: 0.5 });
    p.blok("#fff0c4", 0.6, -21, 10.8, 18.4, los);
    p.vel.ramen.push({ x: 0.6, y: -21, w: 10.8, h: 18.4, kolommen: 1, rijen: 1, boog: 0, zacht: 0.8, kleur: "#ffd27a", zaad: 0.02 });
    p.blok("#efe6d0", 3.6, -11, 4.8, 8, { rond: 0.6, diep: 0.3 });
    p.lijn("#3a2a26", 0.6, [[6, -11], [6, -12.6]]);
    p.vorm("#ff9d2f", (k) => { k.moveTo(6, -17.4); k.quadraticCurveTo(8, -13.6, 6, -12.4); k.quadraticCurveTo(4, -13.6, 6, -17.4); k.closePath(); }, PLAT);
    for (const x of [0, 11]) p.blok("#4a3b30", x, -21.6, 1.2, 19, { diep: 0.3 });
    p.veel("#5d4a3c", [[-1.4, -21], [13.4, -21], [9, -27], [3, -27]], { diep: 0.6 });
    p.vorm("#7a4a34", (k) => { k.moveTo(2.4, -27); k.lineTo(1.6, -32); k.lineTo(4, -30); k.lineTo(6, -33.6); k.lineTo(8, -30); k.lineTo(10.4, -32); k.lineTo(9.6, -27); k.closePath(); }, { diep: 0.4 });
    p.bol("#7a4a34", 6, -34.4, 1, { diep: 0.2 });
    // Grind
    const steentje = toeval("grind");
    for (let i = 0; i < 64; i++) p.vorm(["#b9b4aa", "#d3cec2", "#96918a", "#c9b9a4"][i % 4], (k) => k.ellipse(i % 2 ? -2 + steentje() * 20 : 174 + steentje() * 32, -0.2 - steentje() * 1.7, 0.9 + steentje() * 0.6, 0.7, 0, 0, 7), { diep: 0.12, rand: 0 });
    // Wat er van af rolde
    for (const [x, y, a] of [[19, -1.6, 0.2], [24, -1, -0.3], [178, -1.4, 0.1]]) p.vorm("#f0c95a", (k) => k.ellipse(x, y, 3, 1.7, a, 0, 7), { diep: 0.4, rand: 0.6 });
    // De keuring: alles goed, op één ding na
    p.lijn("#7a4a2c", 1.2, [[188, -33], [187, 0]], { diep: 0.3 });
    apart(p, 190, -1, () => {
      p.blok("#a9713f", -9, -34, 19, 25, { rond: 1, diep: 0.8 });
      p.blok("#fbf8ef", -7.4, -31.4, 15.8, 21, { diep: 0.2 });
      p.blok("#9aa1a9", -3, -35.6, 7, 3.6, { rond: 1, diep: 0.4 });
      p.tekst("APK", 0.5, -26.4, { maat: 4.6, kleur: "#23262d", dik: 800 });
      for (let i = 0; i < 3; i++) {
        const y = -22.6 + i * 4.4;
        p.lijn("rgba(60,70,90,0.5)", 0.7, [[-1.4, y], [6.4, y]]);
        if (i < 2) p.lijn("#4f9a5a", 1.1, [[-6, y - 0.4], [-5, y + 0.9], [-3, y - 1.6]]);
        else for (const k of [-1, 1]) p.lijn("#d8433a", 1.1, [[-6, y - k * 1.3], [-3.4, y + k * 1.3]]);
      }
    }, { draai: 0.04 });
    // De toeter, met een pleister erop
    apart(p, 197, -5, () => {
      p.vorm("#23262d", (k) => k.ellipse(-12, 0, 5, 4.2, 0, 0, 7), { diep: 0.6 });
      p.vorm("#e5b23c", (k) => { k.moveTo(-7.6, -1.4); k.lineTo(-1, -1.6); k.quadraticCurveTo(4, -2, 7, -6.4); k.lineTo(7, 4.4); k.quadraticCurveTo(4, 1.6, -1, 1.4); k.lineTo(-7.6, 1.4); k.closePath(); }, { diep: 0.6, rand: 0.6 });
      p.vorm("#b9862a", (k) => k.ellipse(7, -0.8, 1.6, 5.4, 0, 0, 7), { diep: 0.2 });
      for (const a of [0.7, -0.7]) apart(p, -1.6, 0, () => p.blok("#f3cfa8", -3.4, -1.1, 6.8, 2.2, { rond: 1, diep: 0.2 }), { draai: a });
    });
  },
  leef(c, o) {
    if (o.nacht > 0.08) { kamerlicht(c, kamer(22, -58, 144, 47), o.nacht, o.uur); o.gloei("#ffd27a", 94, -60, 70, o.nacht * 0.16); o.gloei("#fff0c4", 137, -27.4, 15, o.nacht * 0.6); o.gloei("#ffd27a", 6, -14, 18, o.nacht * 0.5); }
    if (o.stil) return;
    // Koude ochtend: de uitlaat dampt
    for (let i = 0; i < 4; i++) {
      const q = (o.t / 3600 + i / 4) % 1;
      c.fillStyle = `rgba(${o.nacht > 0.4 ? "190,196,220" : "255,255,255"},${0.3 * Math.sin(q * Math.PI)})`;
      c.beginPath();
      c.arc(44 - q * 10 + Math.sin(q * 5 + i) * 1.6, -12 - q * 22, 2 + q * 5, 0, ROND);
      c.fill();
    }
    // Het goud glinstert, om de beurt
    c.fillStyle = "#fffbe6";
    GLINSTERS.forEach(([x, y], i) => {
      const t = (o.t / 2600 + i * 0.37) % 1;
      if (t > 0.34) return;
      const r = Math.sin((t / 0.34) * Math.PI) * 3.4;
      c.globalAlpha = 0.95;
      c.beginPath();
      for (let k = 0; k < 8; k++) { const h = (k * Math.PI) / 4; const l = k % 2 ? r * 0.24 : r; c.lineTo(x + Math.cos(h) * l, y + Math.sin(h) * l); }
      c.closePath();
      c.fill();
    });
    c.globalAlpha = 1;
  },
};

// ---------------------------------------------------------------------------
// Kostuumfilm: een boek dat openklapt, met een landhuis erin en een filmprojector ervoor
// ---------------------------------------------------------------------------

/** Een dame in een jurk uit 1811, van voren. */
function dame(p, x, y, jurk, haar, extra) {
  const { c } = p;
  const rok = (k) => { k.moveTo(x - 2.2, y - 15); k.lineTo(x + 2.2, y - 15); k.quadraticCurveTo(x + 3, y - 7, x + 5.4, y); k.quadraticCurveTo(x, y + 1.2, x - 5.4, y); k.quadraticCurveTo(x - 3, y - 7, x - 2.2, y - 15); k.closePath(); };
  p.vorm(jurk, rok, { diep: 0.6, rand: 0.5 });
  verloop(p, rok, [x - 5, 0, x + 5, 0], [0, "rgba(255,255,255,0.2)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(60,20,50,0.24)"]);
  p.vorm(jurk, (k) => { k.moveTo(x - 2.7, y - 18.6); k.lineTo(x + 2.7, y - 18.6); k.lineTo(x + 2.2, y - 14.8); k.lineTo(x - 2.2, y - 14.8); k.closePath(); }, { diep: 0.3 });
  p.lijn(extra, 0.9, [[x - 2.3, y - 14.8], [x + 2.3, y - 14.8]]);
  for (const k of [-1, 1]) { p.bol(jurk, x + k * 2.9, y - 17.4, 1.4, { diep: 0.2 }); p.lijn("#edc9a8", 1.1, [[x + k * 3.2, y - 16.4], [x + k * 3.4, y - 12.6], [x + k * 0.6, y - 11]]); }
  p.blok("#edc9a8", x - 0.8, y - 20.4, 1.6, 2.2, PLAT);
  p.bol("#edc9a8", x, y - 22, 2.4, { diep: 0.3 });
  p.vorm(haar, (k) => { k.arc(x, y - 22.6, 2.6, Math.PI, 0); k.quadraticCurveTo(x + 2, y - 23, x, y - 23.6); k.quadraticCurveTo(x - 2, y - 23, x - 2.6, y - 22.6); k.closePath(); }, PLAT);
  p.bol(haar, x + 0.4, y - 25.4, 1.5, { diep: 0.2 });
  for (const k of [-1, 1]) p.bol(haar, x + k * 2.4, y - 21.4, 0.6, PLAT);
  for (const k of [-0.8, 0.8]) p.bol("#3a2a26", x + k, y - 21.8, 0.28, PLAT);
  c.lineCap = "round";
}

const kostuumfilm = {
  naam: "Uitklapboek met landhuis", breed: 200, hoog: 128,
  zoek: /sense (and|en|&) sensibility|austen|pride (and|en|&) prejudice|kostuum(film|drama)|bridgerton|little women|wuthering/,
  tekst: "Eerst eten, dan indrinken, en om tien voor zeven de film. In die volgorde.",
  teken(p, naam) {
    const { c } = p;
    const boom = (x, h, k, licht) => {
      p.lijn("#6b4f38", 3, [[x, -20], [x + 0.6, -22 - h * 0.44]], { diep: 0.4 });
      p.lijn("#6b4f38", 1.6, [[x + 0.4, -22 - h * 0.3], [x + h * 0.13, -22 - h * 0.5]]);
      const r = toeval(`eik-${x}`);
      for (const [dx, dy, s] of [[-0.24, 0.56, 0.2], [0.25, 0.55, 0.21], [-0.13, 0.76, 0.22], [0.15, 0.78, 0.21], [0, 0.6, 0.23], [0.01, 0.92, 0.17]]) p.bol(k, x + dx * h, -22 - dy * h, s * h, { diep: 0.6, rand: 0.35 });
      for (let i = 0; i < 26; i++) { const a = r() * ROND; const d = Math.sqrt(r()) * h * 0.36; p.vorm(licht, (q) => q.ellipse(x + Math.cos(a) * d, -22 - h * 0.72 + Math.sin(a) * d * 0.8, 1.5, 0.9, a, 0, 7), los); }
    };
    // Achterblad: lucht, wolken en heuvels
    const blad1 = (k) => { k.moveTo(36, -20); k.lineTo(32, -92); k.quadraticCurveTo(68, -122, 108, -124); k.quadraticCurveTo(152, -122, 180, -90); k.lineTo(176, -20); k.closePath(); };
    p.vorm("#cfe1e6", blad1, { diep: 1.2, rand: 0.5 });
    verloop(p, blad1, [0, -122, 0, -50], [0, "rgba(240,168,130,0.0)"], [0.45, "rgba(255,226,190,0.3)"], [1, "rgba(255,214,160,0.7)"]);
    p.bol("#f8e0a0", 150, -92, 8.4, { diep: 0.3 });
    for (const [x, y, b] of [[58, -98, 1], [86, -111, 0.8], [164, -76, 0.7]]) p.vorm("rgba(255,255,255,0.85)", (k) => { k.ellipse(x, y, 11 * b, 2.8 * b, 0, 0, 7); k.ellipse(x - 3 * b, y - 2.6 * b, 5 * b, 3.6 * b, 0, 0, 7); k.ellipse(x + 4 * b, y - 1.8 * b, 4.4 * b, 3 * b, 0, 0, 7); }, { diep: 0.2, rand: 0 });
    p.vorm("#b7cba0", (k) => { k.moveTo(35, -22); k.lineTo(34, -58); k.quadraticCurveTo(58, -78, 92, -60); k.quadraticCurveTo(140, -82, 178, -56); k.lineTo(176, -22); k.closePath(); }, { diep: 0.6 });
    p.vorm("#9cb981", (k) => { k.moveTo(35, -22); k.lineTo(34, -44); k.quadraticCurveTo(70, -58, 106, -46); k.quadraticCurveTo(146, -60, 178, -42); k.lineTo(176, -22); k.closePath(); }, { diep: 0.6 });
    boom(51, 46, "#5f8a5a", "#79a570");
    boom(163, 50, "#6b9560", "#88b27a");
    // Het landhuis
    const huis = (k) => k.rect(67, -72, 80, 52);
    p.blok("#ecdcb8", 67, -72, 80, 52, { diep: 1.3 });
    verloop(p, huis, [67, 0, 147, 0], [0, "rgba(255,255,255,0.2)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(110,80,40,0.2)"]);
    p.lijn("rgba(130,100,60,0.3)", 0.8, [[67, -47], [147, -47]]);
    const dak = [[62, -71], [73, -85], [141, -85], [152, -71]];
    p.veel("#6d7684", dak, { diep: 1 });
    c.save();
    c.beginPath();
    dak.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.clip();
    for (const y of [-81.4, -77.8, -74.2]) p.lijn("rgba(30,36,50,0.26)", 0.7, [[60, y], [154, y]]);
    c.restore();
    for (const x of [77, 130]) { p.blok("#c9a878", x, -98, 8, 16, { diep: 0.7 }); p.blok("#b58f5e", x - 1, -100, 10, 3, { diep: 0.4 }); for (const d of [1, 4.4]) p.blok("#a5533b", x + d, -103, 2.6, 3.4, { diep: 0.3 }); }
    p.veel("#f6ecd2", [[87, -72], [107, -90], [127, -72]], { diep: 1 });
    p.veel("#e3d2aa", [[92.6, -73.6], [107, -86.4], [121.4, -73.6]], PLAT);
    p.bol("#f6ecd2", 107, -78, 3.6, { diep: 0.4 });
    p.bol("#54707c", 107, -78, 2.4, PLAT);
    for (const x of [89, 98.4, 112, 121.4]) { p.blok("#fbf4e0", x, -69, 3.6, 46, { diep: 0.6 }); p.blok("#fbf4e0", x - 1, -71, 5.6, 2.4, { diep: 0.3 }); p.blok("#fbf4e0", x - 1, -24, 5.6, 2.4, { diep: 0.3 }); p.lijn("rgba(150,120,80,0.24)", 0.6, [[x + 2.4, -67], [x + 2.4, -25]]); }
    p.blok("#fbf4e0", 85, -73, 44, 2.6, { diep: 0.6 });
    for (const x of [71, 79.6, 128.4, 137]) for (const y of [-66, -43]) { p.raam(x, y, 6, 12.4, { kolommen: 2, rijen: 3, ervoor: y > -50 }); p.blok("#fbf4e0", x - 2, y - 3.4, 10, 1.4, { diep: 0.3 }); }
    p.raam(103.6, -66, 6.8, 12, { kolommen: 2, rijen: 2, boog: 3.4 });
    p.blok("#fbf4e0", 102, -44.6, 10, 24, { diep: 0.4 });
    p.blok("#46604f", 103.6, -43, 6.8, 21, { diep: 0.3 });
    p.bol("#e2b64f", 109, -32, 0.6, PLAT);
    p.blok("#ddd0b0", 97, -23, 20, 1.8, { diep: 0.4 });
    p.sneeuw([[65, -73], [75, -85], [139, -85], [149, -73]], 4);
    // Voorste laag: gras, een pad, haagjes en de twee zussen
    const gras = (k) => { k.moveTo(32, -12); k.lineTo(36, -25); k.quadraticCurveTo(74, -19, 104, -23); k.quadraticCurveTo(140, -19, 176, -25); k.lineTo(180, -12); k.closePath(); };
    p.vorm("#7ea86a", gras, { diep: 0.8 });
    p.vorm("#e9dcb8", (k) => { k.moveTo(103, -22.4); k.lineTo(111, -22.4); k.quadraticCurveTo(113, -17, 120, -13); k.lineTo(98, -13); k.quadraticCurveTo(104, -17, 103, -22.4); k.closePath(); }, { diep: 0.2, rand: 0 });
    for (const [x, s] of [[62, 1], [72, 0.8], [140, 0.8], [150, 1]]) { p.blok("#d9c49a", x - 3.4 * s, -18, 6.8 * s, 4.4, { diep: 0.4 }); p.vorm("#4f7a4c", (k) => { k.moveTo(x - 4.6 * s, -18); k.quadraticCurveTo(x - 5 * s, -18 - 13 * s, x, -18 - 18 * s); k.quadraticCurveTo(x + 5 * s, -18 - 13 * s, x + 4.6 * s, -18); k.closePath(); }, { diep: 0.6 }); p.lijn("rgba(160,200,140,0.4)", 0.8, [[x - 2.4 * s, -20], [x - 1.6 * s, -18 - 13 * s]]); }
    const r = toeval("bloemetjes");
    for (let i = 0; i < 26; i++) { const x = 40 + r() * 134; if (x > 96 && x < 122) continue; p.bol(["#f7e9ee", "#e59ab0", "#f0c95a"][i % 3], x, -14 - r() * 4, 0.7, los); }
    dame(p, 84, -13.4, "#d8a0a8", "#6b4426", "#8f5a86");
    dame(p, 95, -13, "#f3ead6", "#b9853e", "#6f9aa8");
    p.lijn("#a88452", 0.9, [[79.8, -24], [77, -41]]);
    p.vorm("#f3ead6", (k) => { k.moveTo(69, -38.6); k.quadraticCurveTo(75.6, -48.4, 85.4, -40); k.quadraticCurveTo(82, -40.4, 80, -38.8); k.quadraticCurveTo(77, -41, 74, -38.2); k.quadraticCurveTo(71.4, -39.8, 69, -38.6); k.closePath(); }, { diep: 0.5 });
    // Het boek zelf: bladzijden, omslag en de titel op de rug
    p.vorm("#f8f1de", (k) => { k.moveTo(24, -12); k.quadraticCurveTo(66, -19, 106, -13); k.quadraticCurveTo(148, -19, 184, -12); k.lineTo(184, -8); k.lineTo(24, -8); k.closePath(); }, { diep: 0.8 });
    for (const y of [-12, -10.6, -9.2]) p.lijn("rgba(120,96,60,0.3)", 0.5, [[26, y], [182, y]]);
    p.blok("#7a2638", 20, -11, 168, 11, { rond: 2, diep: 1.3 });
    verloop(p, vak(20, -11, 168, 11), [0, -11, 0, 0], [0, "rgba(255,255,255,0.18)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(30,0,16,0.34)"]);
    for (const x of [26, 29, 179, 182]) p.lijn("#d9b45a", 0.9, [[x, -9.8], [x, -1.4]]);
    p.tekst(String(naam || "").toUpperCase(), 104, -2.7, { maat: 7.6, kleur: "#eccf83", dik: 800, breed: 132 });
    p.vorm("#c8372c", (k) => { k.moveTo(166, -13); k.lineTo(172, -13); k.lineTo(172, 2); k.lineTo(169, -1.4); k.lineTo(166, 2); k.closePath(); }, { diep: 0.6 });
    // Projector op een driepoot
    for (const x of [0, 10, 21]) p.lijn("#4a3a30", 1.8, [[10.4, -32], [x, 0]], { diep: 0.4 });
    p.lijn("#6b5442", 0.9, [[5, -15], [16, -15]]);
    p.blok("#2b2e37", 1, -46, 20, 15, { rond: 2.4, diep: 1 });
    p.blok("#454955", 3, -44, 9, 11, { rond: 1.2, diep: 0, rand: 0.3 });
    p.bol("#e2b64f", 7.4, -38.4, 1.6, { diep: 0.2 });
    p.blok("#8d9097", 21, -42.4, 4, 7.4, { rond: 0.6, diep: 0.5 });
    p.blok("#c2c7cd", 24.4, -43.4, 2.4, 9.4, { rond: 0.8, diep: 0.4 });
    for (const [x, y, s] of [[3.4, -55, 8.4], [18, -57.6, 6.8]]) {
      p.bol("#4a4d58", x, y, s, { diep: 0.7 });
      p.bol("#5d616e", x, y, s * 0.86, los);
      for (let i = 0; i < 5; i++) p.bol("#23252d", x + Math.cos(i * 1.257) * s * 0.52, y + Math.sin(i * 1.257) * s * 0.52, s * 0.2, los);
      p.bol("#c9cdd2", x, y, s * 0.13, los);
    }
    // Rechts: het kaartje van tien voor zeven, een fles en twee glazen
    apart(p, 194, -38, () => {
      p.vorm("#f0c95a", (k) => { k.moveTo(-7, -12); k.lineTo(7, -12); k.lineTo(7, -3); k.arc(7, 0, 2, -1.57, 1.57, true); k.lineTo(7, 12); k.lineTo(-7, 12); k.lineTo(-7, 2); k.arc(-7, 0, 2, 1.57, -1.57, true); k.closePath(); }, { diep: 0.7 });
      p.tekst("FILM", 0, -5.4, { maat: 4.6, kleur: "#7a2638", dik: 800 });
      p.lijn("rgba(122,38,56,0.5)", 0.5, [[-4.6, -3.2], [4.6, -3.2]]);
      p.tekst("18:50", 0, 3.4, { maat: 4, kleur: "#7a2638", dik: 800 });
      for (let i = 0; i < 6; i++) p.blok("#7a2638", -4.4 + i * 1.6, 5.6, i % 2 ? 0.5 : 0.9, 4, los);
    }, { draai: 0.14 });
    p.blok("#a9713f", 184, -8, 20, 8, { diep: 0.8 });
    p.vorm("#3f5a3a", (k) => { k.moveTo(186.4, -8); k.lineTo(186.4, -17); k.quadraticCurveTo(186.6, -19.4, 188.4, -20.4); k.lineTo(188.4, -25); k.lineTo(190.8, -25); k.lineTo(190.8, -20.4); k.quadraticCurveTo(192.6, -19.4, 192.8, -17); k.lineTo(192.8, -8); k.closePath(); }, { diep: 0.6 });
    p.blok("#f3e6c4", 186.4, -15, 6.4, 4.4, { diep: 0.1 });
    for (const x of [196, 201]) { p.lijn("#e6eef0", 0.7, [[x, -12], [x, -8.4]]); p.lijn("#e6eef0", 0.8, [[x - 1.6, -8.4], [x + 1.6, -8.4]]); p.vorm("rgba(232,242,244,0.7)", (k) => { k.moveTo(x - 2, -17.4); k.quadraticCurveTo(x - 2.6, -12, x, -11.6); k.quadraticCurveTo(x + 2.6, -12, x + 2, -17.4); k.closePath(); }, { diep: 0.2 }); p.vorm("#8f2238", (k) => { k.moveTo(x - 2.1, -15); k.quadraticCurveTo(x - 2, -12, x, -11.8); k.quadraticCurveTo(x + 2, -12, x + 2.1, -15); k.closePath(); }, los); }
  },
  leef(c, { t, nacht, gloei, stil }) {
    // De straal van de projector, 's avonds goed te zien
    const s = 0.05 + nacht * 0.2 + (stil ? 0 : Math.sin(t / 70) * 0.012);
    const straal = c.createLinearGradient(27, 0, 172, 0);
    straal.addColorStop(0, `rgba(255,244,206,${s * 2})`);
    straal.addColorStop(0.6, `rgba(255,244,206,${s * 0.8})`);
    straal.addColorStop(1, "rgba(255,244,206,0)");
    c.fillStyle = straal;
    c.beginPath();
    c.moveTo(27, -40);
    c.lineTo(172, -108);
    c.lineTo(172, -26);
    c.lineTo(27, -37);
    c.fill();
    if (nacht > 0.08) gloei("#fff0c4", 27, -38.6, 18, nacht * 0.7);
  },
};

// ---------------------------------------------------------------------------
// Kerstshow: een tuincentrum met een draaimolen, een muur vol glitter en een kar vol planten
// ---------------------------------------------------------------------------

/** Een pot die naar onderen smaller wordt, met de rand op (x, y). */
function pot(p, x, y, b, h, kleur, { rand = 2, smal = 0.8 } = {}) {
  const lijf = (k) => { k.moveTo(x - b / 2, y); k.lineTo(x + b / 2, y); k.lineTo(x + (b / 2) * smal, y + h); k.lineTo(x - (b / 2) * smal, y + h); k.closePath(); };
  p.vorm(kleur, lijf, { diep: 0.6, rand: 0.4 });
  verloop(p, lijf, [x - b / 2, 0, x + b / 2, 0], [0, "rgba(255,255,255,0.3)"], [0.35, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,0.3)"]);
  if (rand) p.blok(kleur, x - b / 2 - 0.6, y - rand, b + 1.2, rand, { rond: 0.6, diep: 0.3 });
}

/** Een blad met een lichte binnenkant en streepjes, van (x, y) naar (x + dx, y + dy). */
function bontblad(p, x, y, dx, dy, donker, helder, strepen = 0) {
  const lijf = (m) => (k) => { const [ax, ay, ux, uy] = [x + dx * (0.5 - m / 2), y + dy * (0.5 - m / 2), dx * m, dy * m]; const b = m === 1 ? 0.3 : 0.2; k.moveTo(ax, ay); k.bezierCurveTo(ax + ux * 0.2 - uy * b, ay + uy * 0.2 + ux * b, ax + ux * 0.7 - uy * b, ay + uy * 0.7 + ux * b, ax + ux, ay + uy); k.bezierCurveTo(ax + ux * 0.7 + uy * b, ay + uy * 0.7 - ux * b, ax + ux * 0.2 + uy * b, ay + uy * 0.2 - ux * b, ax, ay); };
  p.vorm(donker, lijf(1), { diep: 0.5, rand: 0.3 });
  p.vorm(helder, lijf(0.84), PLAT);
  for (let i = 1; i <= strepen; i++) { const t = i / (strepen + 1.4) + 0.06; const w = 0.2 * Math.sin(t * Math.PI); for (const k of [-1, 1]) p.lijn(donker, 0.5, [[x + dx * t, y + dy * t], [x + dx * (t + 0.07) - dy * w * 0.8 * k, y + dy * (t + 0.07) + dx * w * 0.8 * k]]); }
  p.lijn(donker, 0.55, [[x + dx * 0.06, y + dy * 0.06], [x + dx * 0.92, y + dy * 0.92]]);
}

/** De geldboom: gevlochten stam, hangende bladeren, en één tak die al geel wordt. */
function geldboom(p, x, y) {
  pot(p, x, y - 14, 17, 14, "#a3943f", { rand: 1.6, smal: 0.96 });
  p.vorm("#3b2a20", (k) => k.ellipse(x, y - 15.4, 7.6, 1.4, 0, 0, 7), PLAT);
  const tak = [[-9, -48], [-2.6, -57], [7.4, -52], [11, -42]];
  for (const [dx, dy] of tak) p.lijn("#7d6a45", 1.4, [[x + 0.4, y - 36], [x + dx * 0.5, y + (dy - 36) / 2], [x + dx, y + dy]], { diep: 0.3 });
  for (const f of [0, Math.PI]) p.lijn(f ? "#8f6b4a" : "#7a5638", 3, Array.from({ length: 15 }, (_, i) => [x + Math.sin(i * 0.68 + f) * 1.9, y - 15 - i * 1.55]), { diep: 0.4 });
  tak.forEach(([dx, dy], i) => {
    const geel = i === 3;
    for (const [n, h] of [[0, -0.95], [4, 0.95], [1, -0.5], [3, 0.5], [2, 0]]) { const l = 11.6 - Math.abs(h) * 2; blad(p, x + dx, y + dy, Math.sin(h) * l, Math.cos(h) * l * 0.94 + 1.4, geel ? ["#e0b23a", "#d38f2e"][n % 2] : ["#3a7a48", "#2f6a40"][n % 2]); }
  });
  blad(p, x - 2.6, y - 57, 1.6, -10, "#3a7a48");
}

/** Een palmkooltje: dikke stam met een bos frisgroene bladeren erop. */
function palmkool(p, x, y) {
  pot(p, x, y - 9, 13, 9, "#2f323a", { rand: 1.8, smal: 0.74 });
  p.vorm("#c0a67c", (k) => { k.moveTo(x - 3, y - 10); k.quadraticCurveTo(x - 3.4, y - 16, x - 1.5, y - 24); k.lineTo(x + 1.5, y - 24); k.quadraticCurveTo(x + 3.4, y - 16, x + 3, y - 10); k.closePath(); }, { diep: 0.4 });
  for (let i = 0; i < 4; i++) p.lijn("rgba(90,64,34,0.4)", 0.6, [[x - 2.4 + i * 0.2, y - 12.6 - i * 2.8], [x + 2.4 - i * 0.2, y - 12.2 - i * 2.8]]);
  for (const [n, l, k] of [[11, 10.6, "#6aa038"], [8, 7.6, "#7fb441"], [5, 4.6, "#96c653"]]) for (let i = 0; i < n; i++) {
    const h = -Math.PI * (1.12 - (i / (n - 1)) * 1.24);
    apart(p, x + Math.cos(h) * l * 0.56, y - 25 + Math.sin(h) * l * 0.56, () => { p.vorm(k, (q) => q.ellipse(0, 0, l * 0.54, 2.3, 0, 0, 7), { diep: 0.4 }); p.lijn("rgba(240,255,210,0.6)", 0.4, [[-l * 0.4, 0], [l * 0.4, 0]]); }, { draai: h });
  }
}

/** Zilvergroene plant in een gevlochten mandje. */
function zilverplant(p, x, y) {
  pot(p, x, y - 9, 11, 9, "#c09a62", { rand: 1.4, smal: 0.82 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) p.lijn("rgba(80,48,16,0.4)", 0.6, [[x - 4.2 + i * 2.4 + (r % 2) * 1.1, y - 7.6 + r * 2], [x - 3 + i * 2.4 + (r % 2) * 1.1, y - 7 + r * 2]]);
  for (const [h, l] of [[-2.9, 13], [-0.24, 13], [-2.5, 13], [-0.64, 13], [-2.05, 13], [-1.1, 13], [-1.57, 14], [2.75, 9.4], [0.4, 9.4]]) bontblad(p, x, y - 10, Math.cos(h) * l, Math.sin(h) * l + 1, "#3d6a4a", "#b7ccae", 3);
}

/** De grote met de gestreepte bladeren, in een bruine geglazuurde pot. */
function streepplant(p, x, y) {
  pot(p, x, y - 17, 19, 15.4, "#7a5a3a", { rand: 3, smal: 0.78 });
  p.lijn("rgba(255,240,210,0.6)", 1, [[x + 6.6, y - 18.6], [x + 6.6, y - 12]]);
  p.blok("#7a5a3a", x - 9, y - 1.8, 18, 1.8, { rond: 0.8, diep: 0.3 });
  p.lijn("#5f8347", 3, [[x - 0.6, y - 18], [x + 1.6, y - 38]], { diep: 0.4 });
  for (let i = 0; i < 6; i++) p.lijn("rgba(230,240,200,0.6)", 0.6, [[x - 1.6 + i * 0.32, y - 20.6 - i * 2.8], [x + 1.4 + i * 0.32, y - 20.4 - i * 2.8]]);
  for (const [sx, sy, dx, dy] of [[-7, -46, -9, 11], [9, -47, 9, 11], [-3, -50, -11, 1], [5, -51, 11, 1], [1, -49, 3, -11], [-4, -42, -5, 17], [7, -42, 5, 17], [1.4, -42, 0.6, 18.4]]) {
    p.lijn("#6f9350", 1.2, [[x + 1.4, y - 36], [x + sx, y + sy]]);
    bontblad(p, x + sx, y + sy, dx, dy, "#44753a", "#c2d06c", 5);
  }
}

/** Een notenkraker die de ingang bewaakt. */
function notenkraker(p, x, jas) {
  p.blok("#3b2a20", x - 6, -2.6, 12, 2.6, { diep: 0.4 });
  for (const k of [-1, 1]) { p.blok("#f7f1e4", x + k * 2.6 - 1.7, -14, 3.4, 7, { diep: 0.2 }); p.blok("#22242a", x + k * 2.6 - 1.9, -8, 3.8, 5.6, { rond: 0.6, diep: 0.3 }); }
  for (const k of [-1, 1]) { p.blok(jas, x + k * 6.3 - 1.4, -26, 2.8, 10, { rond: 1.2, diep: 0.4 }); p.bol("#edc9a8", x + k * 6.3, -15.4, 1.5, { diep: 0.2 }); p.blok("#e5b23c", x + k * 6.3 - 2.1, -27.4, 4.2, 2, { rond: 0.8, diep: 0.2 }); }
  p.blok(jas, x - 5, -27, 10, 13.6, { rond: 1, diep: 0.6 });
  p.blok("#22242a", x - 5, -17.4, 10, 1.8, PLAT);
  p.blok("#e5b23c", x - 1.2, -17.8, 2.4, 2.6, PLAT);
  for (let i = 0; i < 3; i++) p.lijn("#e5b23c", 0.8, [[x - 3, -25 + i * 2.4], [x + 3, -25 + i * 2.4]]);
  p.blok("#edc9a8", x - 4, -35.4, 8, 8.6, { rond: 1, diep: 0.4 });
  for (const k of [-1, 1]) { p.bol("#22242a", x + k * 1.8, -32.6, 0.6, PLAT); p.lijn("#f7f1e4", 0.8, [[x + k * 0.8, -34.2], [x + k * 2.8, -34]]); }
  p.bol("#e58f80", x, -31.4, 0.9, { diep: 0.1 });
  p.vorm("#f7f1e4", (k) => { k.moveTo(x - 4, -30.6); k.quadraticCurveTo(x, -31.6, x + 4, -30.6); k.lineTo(x + 2.4, -24.6); k.quadraticCurveTo(x, -23, x - 2.4, -24.6); k.closePath(); }, { diep: 0.3 });
  p.blok("#ffffff", x - 1.7, -29.6, 3.4, 1.2, PLAT);
  p.lijn("#22242a", 0.4, [[x - 1.7, -29], [x + 1.7, -29]]);
  p.blok("#22242a", x - 4.6, -44, 9.2, 9, { rond: 1.6, diep: 0.5 });
  p.blok("#e5b23c", x - 5.2, -36.4, 10.4, 1.6, { diep: 0.2 });
  p.bol("#e5b23c", x, -40.4, 1.4, { diep: 0.2 });
}

/** Eén hanger aan de glitterwand: een bol, een ijsje, een danseres, een ster of een tasje. */
function hanger(p, x, y, soort) {
  p.lijn("#b8b2bd", 0.4, [[x, y - 5], [x, y - 2.4]]);
  if (soort === 0) { p.bol("#e58fa8", x, y, 2.3, { diep: 0.2 }); for (const [a, b] of [[-1, -0.6], [0.8, 0.4], [-0.2, 1.2]]) p.bol("#fbe0e8", x + a, y + b, 0.4, PLAT); }
  else if (soort === 1) { p.veel("#a06ac0", [[x - 2, y], [x + 2, y], [x, y + 4.4]], { diep: 0.2 }); p.bol("#f7f4ee", x, y - 0.4, 2.2, { diep: 0.2 }); p.bol("#ffffff", x + 0.2, y - 2, 1.3, { diep: 0.1 }); }
  else if (soort === 2) { p.bol("#f0b9a8", x, y - 1.8, 0.9, PLAT); p.veel("#e58fa8", [[x, y - 1.4], [x + 2.6, y + 1.6], [x - 2.6, y + 1.6]], { diep: 0.2 }); p.lijn("#f0b9a8", 0.6, [[x, y + 1.4], [x, y + 3.8]]); }
  else if (soort === 3) { for (let i = 0; i < 6; i++) { const h = (i / 6) * ROND; p.vorm("#d8e3ea", (k) => k.ellipse(x + Math.cos(h) * 1.5, y + Math.sin(h) * 1.5, 1.6, 0.6, h, 0, 7), { diep: 0.1, rand: 0 }); } p.bol("#f0c95a", x, y, 0.7, PLAT); }
  else { p.vorm("#e5b23c", (k) => k.roundRect(x - 2.4, y - 1.4, 4.8, 3.6, 0.6), { diep: 0.2 }); p.veel("#f2d27a", [[x - 2.4, y - 1.4], [x + 2.4, y - 1.4], [x, y + 0.9]], PLAT); p.bol("#fff6da", x, y + 0.6, 0.5, PLAT); }
}

const MOLEN = { x: 93, vloer: -7, rand: -50 };
const KASLAMPJES = (() => {
  const r = toeval("kaslampjes");
  const boom = Array.from({ length: 16 }, (_, i) => { const t = r(); return [43 + (r() - 0.5) * 22 * (1 - t), -10 - t * 40, ["#ffe08a", "#ffd36b"][i % 2], r() * 6]; });
  return [...boom, ...Array.from({ length: 12 }, (_, i) => [134 + i * 3.6, -58.6 + Math.sin(i * 0.8) * 1.6, "#ffe9b0", r() * 6])];
})();

/** Wat er op de draaimolen meedraait: paardjes en een rood autootje. Eerst wat achter de zuil langs gaat, dan de rest. */
function rondje(c, t, inLicht) {
  const ding = (i) => {
    const h = t / 3400 + (i / 5) * ROND;
    const [x, voor] = [MOLEN.x + Math.cos(h) * 19, Math.sin(h)];
    const m = 0.82 + voor * 0.16;
    const kant = voor > 0 ? -1 : 1;
    const y = MOLEN.vloer - 11 + voor * 1.6 + Math.sin(h * 3 + i) * 1.6;
    const kleur = (k) => inLicht(voor > 0 ? k : tint(k));
    c.lineCap = "round";
    c.strokeStyle = kleur("#e5b23c");
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x, MOLEN.rand);
    c.lineTo(x, MOLEN.vloer + voor);
    c.stroke();
    c.save();
    c.translate(x, i === 2 ? MOLEN.vloer - 2.4 + voor : y);
    c.scale(m * kant, m);
    if (i === 2) {
      c.fillStyle = kleur("#c8372c");
      c.beginPath();
      c.moveTo(-9, 0); c.lineTo(-9, -6); c.lineTo(-3, -7); c.lineTo(-2, -4); c.lineTo(3, -4); c.lineTo(4, -5.4); c.lineTo(9, -5); c.lineTo(9.4, 0);
      c.closePath();
      c.fill();
      for (const wx of [-5.4, 5.6]) { c.fillStyle = kleur("#23252a"); c.beginPath(); c.arc(wx, 0.4, 2.7, 0, ROND); c.fill(); c.fillStyle = kleur("#e5b23c"); c.beginPath(); c.arc(wx, 0.4, 1.3, 0, ROND); c.fill(); }
      c.fillStyle = kleur("#ffeeb6");
      c.beginPath();
      c.arc(9.2, -3.6, 1.1, 0, ROND);
      c.fill();
    } else {
      const vacht = kleur(["#fbf6ea", "#d9b48a", "", "#e9e2d6", "#b98a68"][i]);
      const manen = kleur(["#d8433a", "#7a4a2c", "", "#4f8fa8", "#3b2a20"][i]);
      c.strokeStyle = vacht;
      c.lineWidth = 1.7;
      for (const [a, b, d, e] of [[-4.4, 2, -7, 6.4], [-3.6, 2, -3, 7], [3.6, 2, 7, 4.6], [3, 2, 5, 6.8]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
      c.strokeStyle = manen;
      c.beginPath();
      c.moveTo(-5.6, -1);
      c.quadraticCurveTo(-9.6, -0.6, -9, 4);
      c.stroke();
      c.fillStyle = vacht;
      c.beginPath();
      c.ellipse(-0.4, 0.4, 5.8, 2.9, 0, 0, ROND);
      c.fill();
      c.beginPath();
      c.moveTo(2, -0.6); c.lineTo(5.4, -7.6); c.lineTo(9.6, -5); c.lineTo(9, -3.6); c.lineTo(6.6, -4.2); c.lineTo(5.2, 1.2);
      c.closePath();
      c.fill();
      c.strokeStyle = manen;
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(5.2, -7.8);
      c.lineTo(2.2, -1.8);
      c.stroke();
      c.fillStyle = kleur(["#4f8fa8", "#c8372c", "", "#d8433a", "#e5b23c"][i]);
      c.fillRect(-2.6, -3.2, 4.4, 3);
      c.fillStyle = kleur("#23252a");
      c.beginPath();
      c.arc(6.6, -5.6, 0.45, 0, ROND);
      c.fill();
    }
    c.restore();
  };
  const volgorde = [0, 1, 2, 3, 4].map((i) => [i, Math.sin(t / 3400 + (i / 5) * ROND)]).sort((a, b) => a[1] - b[1]);
  for (const [i, voor] of volgorde) if (voor <= 0) ding(i);
  // De zuil in het midden, met spiegeltjes
  c.fillStyle = inLicht("#e9d9b4");
  c.fillRect(MOLEN.x - 8, MOLEN.rand, 16, MOLEN.vloer - MOLEN.rand);
  for (const dx of [-6.4, -1.8, 2.8]) {
    c.fillStyle = inLicht("#b9d6e0");
    c.fillRect(MOLEN.x + dx, MOLEN.rand + 6, 3.6, 28);
    c.fillStyle = inLicht("#e5b23c");
    c.fillRect(MOLEN.x + dx, MOLEN.rand + 34, 3.6, 1);
  }
  for (const [i, voor] of volgorde) if (voor > 0) ding(i);
}

/** Dezelfde kleur, een stukje donkerder: voor wat achterin de molen staat. */
const tint = (k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(k.slice(i, i + 2), 16) * 0.74).toString(16).padStart(2, "0")).join("")}`;

const kerstshow = {
  naam: "Tuincentrum vol kerst", breed: 262, hoog: 134,
  zoek: /intratuin|tuincentrum|kerst(show|markt|spullen|zooi|afdeling)|groenrijk/,
  tekst: "Je kwam voor één plantje. Het werd een draaimolen, een hele muur glitter en een kar vol planten.",
  teken(p) {
    const { c } = p;
    const wit = "#f7f3e8";
    // Twee lage kassen met een hoge in het midden
    for (const x of [6, 128]) {
      p.blok("#dfeaea", x, -62, 52, 62, { diep: 1.3 });
      p.veel("#cfe2e4", [[x - 2, -61], [x + 26, -86], [x + 54, -61]], { diep: 1.1 });
      p.veel("rgba(255,255,255,0.4)", [[x + 6, -63], [x + 25, -81], [x + 25, -63]], PLAT);
    }
    // Links: de glitterwand en de boom met rode bloemen
    p.blok("#38333d", 9, -59, 46, 56, los);
    for (let x = 12; x < 55; x += 3) p.lijn("rgba(255,255,255,0.08)", 0.4, [[x, -58], [x, -4]]);
    for (let y = -56; y < -4; y += 3) p.lijn("rgba(255,255,255,0.08)", 0.4, [[9, y], [55, y]]);
    for (let rij = 0; rij < 5; rij++) for (let k = 0; k < 7; k++) hanger(p, 13 + k * 6.3, -51 + rij * 10.4, (rij * 3 + k) % 5);
    p.blok("#6b4a30", 41.4, -7, 3.2, 5, { diep: 0.3 });
    for (let i = 0; i < 4; i++) { const b = 13.4 - i * 2.9; const y = -6 - i * 10; p.vorm(["#2a5f42", "#2f6a48"][i % 2], (k) => { k.moveTo(43 - b, y); k.quadraticCurveTo(43 - b * 0.3, y - 6, 43, y - 16); k.quadraticCurveTo(43 + b * 0.3, y - 6, 43 + b, y); k.quadraticCurveTo(43, y + 3, 43 - b, y); k.closePath(); }, { diep: 0.7 }); }
    for (const [x, y] of [[34, -9], [47, -11], [40, -16], [52, -8], [37, -22], [48, -21], [43, -28], [39, -33], [47, -35], [43, -42]]) { for (let i = 0; i < 5; i++) { const h = i * 1.257 - 1.57; p.vorm("#cf2f35", (k) => k.ellipse(x + Math.cos(h) * 1.6, y + Math.sin(h) * 1.6, 1.8, 0.95, h, 0, 7), { diep: 0.2, rand: 0.2 }); } p.bol("#f0c95a", x, y, 0.8, PLAT); }
    for (const [x, y] of [[40, -10], [44, -17], [33, -15.6], [51, -14.6], [43, -22.6], [38, -28], [49, -29], [42, -37.6]]) p.bol("#e5b23c", x, y, 1.3, { diep: 0.2 });
    // Rechts: het miniatuurhuisje op de plank, met de planten eronder
    p.blok("#7f9c8c", 131, -59, 46, 56, los);
    verloop(p, vak(131, -59, 46, 56), [0, -59, 0, -3], [0, "rgba(20,50,44,0.4)"], [1, "rgba(20,50,44,0)"]);
    p.blok("#a9713f", 131, -26, 46, 2.4, { diep: 0.6 });
    p.veel("#b5523c", [[134, -46], [146, -56], [158, -46]], { diep: 0.7 });
    p.blok("#f3ead8", 135, -46, 22, 20, { diep: 0.6 });
    for (const [x, y, k] of [[136.4, -45, "#e9b7a8"], [146.6, -45, "#a9c4cf"], [136.4, -35.4, "#c9d3a4"], [146.6, -35.4, "#ead29a"]]) { p.blok(k, x, y, 9, 8.4, PLAT); verlicht(p, x, y, 9, 8.4, 0.5); }
    p.blok("#8a5a34", 137, -39.6, 6, 2.4, PLAT); p.blok("#f7f4ee", 137, -40.8, 2, 1.2, PLAT); p.blok("#c8372c", 139, -40.6, 4, 1.2, PLAT);
    p.lijn("#5b5148", 0.4, [[151, -45], [151, -42.6]]); p.veel("#f0c95a", [[150, -42.6], [152, -42.6], [153, -40.8], [149, -40.8]], PLAT); p.blok("#8a5a34", 148.6, -38, 5, 1, PLAT);
    p.blok("#8a5a34", 138, -30.4, 5.6, 0.9, PLAT); p.lijn("#8a5a34", 0.5, [[139, -29.6], [139, -27]]); p.lijn("#8a5a34", 0.5, [[142.6, -29.6], [142.6, -27]]);
    p.blok("#7f4a3a", 148, -31, 5.6, 4, PLAT); p.bol("#4f8a52", 154, -31.4, 1.2, PLAT); p.blok("#c98f5a", 153.4, -29.6, 1.4, 2.4, PLAT);
    p.blok("#fbf8ef", 160, -33.6, 14, 7, { rond: 0.6, diep: 0.5 });
    p.tekst("BOUW ZELF", 167, -29, { maat: 2.5, kleur: "#5a3a2c", dik: 800, breed: 12 });
    p.blok("#4f8fa8", 162, -40, 10, 6.4, { diep: 0.4 }); p.veel("#f3ead8", [[164.6, -35], [164.6, -37.4], [167, -39.2], [169.4, -37.4], [169.4, -35]], PLAT);
    for (const [x, m] of [[139, 0.56], [153, 0.5], [168, 0.56]]) { pot(p, x, -10, 9, 6.6, ["#b5623c", "#f3ead8", "#4f6b7a"][Math.round((x - 139) / 14)], { rand: 1.4 }); for (let i = 0; i < 7; i++) { const h = -Math.PI * (0.06 + (i / 6) * 0.88); blad(p, x, -11, Math.cos(h) * 13 * m * 1.6, Math.sin(h) * 13 * m * 1.4, ["#4f8a52", "#3b7a50", "#6b9e5a"][(i + x) % 3]); } }
    // De hoge kas met de draaimolen
    p.blok("#dfeaea", 56, -72, 74, 72, { diep: 1.6 });
    p.veel("#cfe2e4", [[53, -71], [93, -112], [133, -71]], { diep: 1.2 });
    p.veel("rgba(255,255,255,0.4)", [[62, -74], [92, -105], [92, -74]], PLAT);
    p.blok("#4b3f6b", 60, -68, 66, 66, los);
    verloop(p, vak(60, -68, 66, 66), [0, -68, 0, -2], [0, "rgba(255,170,190,0.2)"], [0.6, "rgba(255,150,120,0.1)"], [1, "rgba(20,10,40,0.3)"]);
    // Dak van de molen, met een gouden rand vol lampen
    p.vorm("#c8372c", (k) => { k.moveTo(61, -58); k.quadraticCurveTo(80, -64, 93, -68); k.quadraticCurveTo(106, -64, 125, -58); k.closePath(); }, { diep: 0.6 });
    for (const dx of [-20, -7, 7, 20]) p.lijn("#f7f1e4", 1.4, [[93 + dx * 0.16, -67.2], [93 + dx, -58.4]]);
    p.blok("#e5b23c", 61, -59, 64, 9, { rond: 1, diep: 0.8 });
    for (let i = 0; i < 6; i++) { const x = 62.6 + i * 10.2; p.vorm(["#2f5d7a", "#7a2f48"][i % 2], (k) => { k.moveTo(x, -51.4); k.lineTo(x, -55.4); k.quadraticCurveTo(x + 4.9, -60.6, x + 9.8, -55.4); k.lineTo(x + 9.8, -51.4); k.closePath(); }, { diep: 0.2, rand: 0.3 }); p.vorm("#f3ead8", (k) => { k.moveTo(x + 2, -52.2); k.quadraticCurveTo(x + 4.9, -56.6, x + 7.8, -52.2); k.closePath(); }, PLAT); }
    // Vloer
    p.blok("#e5b23c", 61, -8, 64, 3.4, { rond: 1, diep: 0.5 });
    p.blok("#8f2a34", 62, -5, 62, 4, { diep: 0.4 });
    for (let i = 0; i < 9; i++) p.bol("#e5b23c", 66 + i * 6.8, -3, 1, PLAT);
    // Kozijnen, bord en ster
    for (const x of [6, 56, 126, 176]) p.blok(wit, x, x > 50 && x < 130 ? -72 : -62, 4, x > 50 && x < 130 ? 72 : 62, { diep: 0.6 });
    for (const x of [6, 128]) { p.lijn(wit, 2.4, [[x - 2, -61], [x + 26, -86], [x + 54, -61]], { diep: 0.6 }); p.lijn("rgba(247,243,232,0.8)", 1, [[x + 26, -84], [x + 26, -62]]); p.blok(wit, x - 2, -63, 56, 3.6, { diep: 0.6 }); }
    p.lijn(wit, 2.6, [[53, -71], [93, -112], [133, -71]], { diep: 0.7 });
    p.lijn("rgba(247,243,232,0.8)", 1, [[93, -110], [93, -72]]);
    p.blok(wit, 53, -73.6, 80, 4, { diep: 0.7 });
    p.blok("#d3cab6", 4, -3.6, 54, 3.6, { diep: 0.5 });
    p.blok("#d3cab6", 128, -3.6, 54, 3.6, { diep: 0.5 });
    for (const x of [8, 130]) p.veel("rgba(255,255,255,0.12)", [[x + 18, -58], [x + 27, -58], [x + 11, -5], [x + 2, -5]], PLAT);
    p.sneeuw([[6, -62], [32, -87], [54, -66]], 4);
    p.sneeuw([[55, -73], [93, -113], [131, -73]], 4.4);
    p.sneeuw([[134, -67], [154, -87], [180, -62]], 4);
    p.blok("#2f6a48", 60, -87, 66, 14, { rond: 2, diep: 1.2 });
    p.blok("#e5b23c", 61.4, -85.6, 63.2, 11.2, { rond: 1.2, diep: 0, rand: 0 });
    p.blok("#2f6a48", 62.2, -84.8, 61.6, 9.6, { rond: 0.8, diep: 0, rand: 0 });
    p.tekst("KERSTSHOW", 93, -76.6, { maat: 9.4, kleur: "#f7efd8", dik: 800 });
    // Groen langs de dakrand, met strikken
    const r = toeval("dennengroen");
    for (const [van, tot, y] of [[8, 54, -60], [132, 178, -60]]) for (let i = 0; i < 46; i++) { const x = tussen(van, tot, i / 45); const hang = Math.sin(((x - van) / (tot - van)) * Math.PI * 2) ** 2 * 3.4; p.lijn(["#2a5f42", "#3b7a50", "#4f8a52"][i % 3], 1.1, [[x, y + hang], [x + (r() - 0.5) * 5, y + hang + (r() - 0.4) * 4.6]]); if (i % 5 === 2) p.bol(["#d8433a", "#f0c24a"][(i >> 2) % 2], x, y + hang + 1, 1.2, { diep: 0.2 }); }
    p.vorm("#f5cf58", (k) => { for (let i = 0; i < 10; i++) { const h = (i * Math.PI) / 5 - Math.PI / 2; const l = i % 2 ? 4.6 : 10.6; k.lineTo(93 + Math.cos(h) * l, -121 + Math.sin(h) * l); } k.closePath(); }, { diep: 0.9 });
    p.vorm("rgba(255,255,255,0.35)", (k) => { for (let i = 0; i < 10; i++) { const h = (i * Math.PI) / 5 - Math.PI / 2; const l = i % 2 ? 2.6 : 6; k.lineTo(93 + Math.cos(h) * l, -121 + Math.sin(h) * l); } k.closePath(); }, PLAT);
    notenkraker(p, 58, "#c8372c");
    notenkraker(p, 128, "#2f5d9a");
    // De kar met wat er mee naar huis ging
    p.lijn("#8d9097", 1.8, [[188, -8], [184, -38], [191, -38]], { diep: 0.4 });
    p.blok("#c8372c", 187, -39.6, 6, 3, { rond: 1.4, diep: 0.3 });
    streepplant(p, 243, -9);
    geldboom(p, 203, -9);
    palmkool(p, 219, -9);
    zilverplant(p, 231, -9);
    p.blok("#a5abb3", 186, -9.6, 72, 3.2, { rond: 0.8, diep: 0.6 });
    for (let i = 0; i < 11; i++) p.lijn("rgba(40,44,54,0.35)", 0.6, [[190 + i * 6.4, -9], [190 + i * 6.4, -7]]);
    for (const x of [195, 250]) { p.bol("#23252a", x, -3.2, 3.2, { diep: 0.4 }); p.bol("#a5abb3", x, -3.2, 1.2, PLAT); }
    apart(p, 210.4, -16.6, () => { p.lijn("#7a5a3a", 0.5, [[-3, -3], [0, 0]]); p.vorm("#fbf8ef", (k) => { k.moveTo(-1.6, 0); k.lineTo(1, -2.6); k.lineTo(9, -2.6); k.lineTo(9, 3); k.lineTo(1, 3); k.closePath(); }, { diep: 0.4 }); p.tekst("€18", 5, 1.8, { maat: 4, kleur: "#c8372c", dik: 800 }); }, { draai: 0.12 });
  },
  schets({ c }) { rondje(c, 700, (k) => k); },
  leef(c, o) {
    const { t, nacht, gloei, stil } = o;
    for (const plek of [kamer(10, -59, 46, 56), kamer(60, -68, 66, 66), kamer(132, -59, 44, 56)]) kamerlicht(c, plek, nacht, o.uur);
    if (nacht > 0.08) { gloei("#ffd97a", 93, -121, 26, nacht * 0.5); gloei("#ffc890", MOLEN.x, -40, 44, nacht * 0.12); }
    rondje(c, stil ? 700 : t, binnen(o));
    // Lampen op de rand van de molen, die om en om aangaan
    for (let i = 0; i < 24; i++) {
      const aan = (i + (stil ? 0 : Math.floor(t / 420))) % 3 !== 0;
      c.fillStyle = aan ? "#fff4c8" : "#c9973a";
      c.beginPath();
      c.arc(62.6 + i * 2.65, i % 2 ? -49.8 : -59.4, aan ? 0.95 : 0.75, 0, ROND);
      c.fill();
    }
    for (const [x, y, k, f] of KASLAMPJES) {
      const aan = 0.35 + 0.65 * (stil ? 0.7 : Math.sin(t / 620 + f) * 0.5 + 0.5);
      c.globalAlpha = aan * (0.55 + nacht * 0.45);
      c.fillStyle = k;
      c.beginPath();
      c.arc(x, y, 0.8, 0, ROND);
      c.fill();
    }
    c.globalAlpha = 1;
  },
};

// ---------------------------------------------------------------------------
// Kookwinkel: een rieten mand vol lepels, dille en kamille, met twee bolle mokken en hoge glazen op een kist. De 924 staat voor de deur.
// ---------------------------------------------------------------------------

/** De bolle mok: blauwgroen glazuur dat van een bruine rand naar beneden loopt, vol schuimende melk. */
function mok(p, x, y) {
  const { c } = p;
  c.strokeStyle = "#6b8f8c";
  c.lineWidth = 1.9;
  c.beginPath();
  c.ellipse(x + 6, y - 6.4, 3, 2.9, 0.1, -1.7, 1.7);
  c.stroke();
  c.strokeStyle = "#a5764a";
  c.lineWidth = 0.5;
  c.beginPath();
  c.ellipse(x + 6, y - 6.4, 2.2, 2.1, 0.1, -1.6, 1.6);
  c.stroke();
  const lijf = (k) => { k.moveTo(x - 4.9, y - 10.6); k.bezierCurveTo(x - 7.6, y - 7, x - 6.4, y - 1, x - 3, y); k.lineTo(x + 3, y); k.bezierCurveTo(x + 6.4, y - 1, x + 7.6, y - 7, x + 4.9, y - 10.6); k.closePath(); };
  p.vorm("#7ba19d", lijf, { diep: 0.7, rand: 0.35 });
  c.save();
  c.beginPath();
  lijf(c);
  c.clip();
  // Het glazuur druipt: eerst donkerbruin, dan een lichte rand
  const r = toeval(`mok-${x}`);
  for (let i = 0; i < 24; i++) { const mx = x - 6.4 + i * 0.56; p.lijn("#c3d3b4", 0.5, [[mx, y - 9.6], [mx, y - 6.6 + r() * 1.3]]); p.lijn("#4f3a2c", 0.45, [[mx + 0.2, y - 9.8], [mx + 0.2, y - 8.2 + r() * 0.9]]); }
  for (let i = 0; i < 40; i++) p.bol(i % 2 ? "rgba(200,222,208,0.5)" : "rgba(60,96,100,0.35)", x - 6 + r() * 12, y - 6 + r() * 5.6, 0.32, PLAT);
  c.restore();
  verloop(p, lijf, [x - 6.4, 0, x + 6.4, 0], [0, "rgba(255,255,255,0.3)"], [0.35, "rgba(255,255,255,0)"], [1, "rgba(0,20,30,0.32)"]);
  p.vorm("#a5764a", (k) => k.ellipse(x, y - 10.6, 5, 1.6, 0, 0, 7), { diep: 0.2 });
  p.vorm("#f6f1e2", (k) => k.ellipse(x, y - 10.5, 4.3, 1.15, 0, 0, 7), PLAT);
  for (const [a, b, s] of [[-2.4, 0, 0.5], [-0.8, -0.4, 0.6], [1, 0.1, 0.5], [2.5, -0.2, 0.4]]) p.bol("#ffffff", x + a, y - 10.6 + b, s, PLAT);
}

/** Een hoog, recht glas op een dun voetje. */
function hoogglas(p, x, y) {
  p.vorm("rgba(222,238,240,0.8)", (k) => k.ellipse(x, y - 0.6, 3.8, 0.9, 0, 0, 7), { diep: 0.4, rand: 0.6 });
  p.vorm("rgba(206,228,234,0.5)", (k) => k.rect(x - 2.7, y - 15, 5.4, 14), { diep: 0.5, rand: 0.8 });
  p.lijn("rgba(255,255,255,0.95)", 0.7, [[x - 1.7, y - 13.6], [x - 1.7, y - 2.4]]);
  p.lijn("rgba(110,150,160,0.5)", 0.4, [[x + 2.4, y - 14], [x + 2.4, y - 1.6]]);
  p.vorm("rgba(245,252,252,0.9)", (k) => k.ellipse(x, y - 15, 2.7, 0.8, 0, 0, 7), PLAT);
  p.vorm("rgba(150,186,194,0.7)", (k) => k.ellipse(x, y - 15, 2.1, 0.5, 0, 0, 7), PLAT);
}

const kookwinkel = {
  naam: "Kookwinkel in een mand", breed: 262, hoog: 146,
  zoek: /dille|kamille|kookwinkel|keukenwinkel|lampenkap|woonwinkel/,
  tekst: "Twee nieuwe bekers, en extra glazen bij de glazen die er thuis al stonden. Met de 924 voor de deur.",
  teken(p) {
    const { c } = p;
    const steel = (punten, k = "#6f9152", d = 1.8) => p.lijn(k, d, punten, { diep: 0.4 });
    const bocht = (x1, y1, x2, y2, uit) => Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [tussen(x1, x2, t) + Math.sin(t * Math.PI) * uit, tussen(y1, y2, t)]; });
    // Het hengsel loopt achterlangs
    const boog = (r1, r2, n) => Array.from({ length: n }, (_, i) => { const h = Math.PI * (1 + i / (n - 1)); return [56 + Math.cos(h) * r1, -58 + Math.sin(h) * r2]; });
    p.lijn("#8f6434", 7.4, boog(50, 62, 41), { diep: 1.2 });
    const buiten = boog(52.6, 64.6, 53);
    const binnen = boog(47.4, 59.4, 53);
    for (let i = 0; i < 52; i++) p.lijn(["#cfa36a", "#bb8650"][i % 2], 1.9, [buiten[i], binnen[i + 1]]);
    // Dille: een scherm van schermpjes, met veertjes als blad
    const scherm = (x, y, s) => {
      for (let i = 0; i < 11; i++) {
        const u = (i / 10) * 2 - 1;
        const [ex, ey] = [x + u * 17 * s, y - (13 - 6 * u * u) * s];
        p.lijn("#9bb04f", 0.8, [[x, y], [tussen(x, ex, 0.5) + u * 1.4 * s, tussen(y, ey, 0.6)], [ex, ey]], { diep: 0.15 });
        for (let j = 0; j < 7; j++) { const g = -Math.PI * (0.02 + (j / 6) * 0.96) + u * 0.5; const [bx, by] = [ex + Math.cos(g) * 3.5 * s, ey + Math.sin(g) * 2.9 * s]; p.lijn("#a9ba52", 0.4, [[ex, ey], [bx, by]]); p.bol(["#e3cf4a", "#cdbb3a", "#efdf72"][j % 3], bx, by, 0.95 * s, { diep: 0.1, rand: 0 }); }
      }
    };
    const veer = (x, y, h, l) => { for (let i = 0; i < 7; i++) { const t = (i + 1) / 7.4; const [vx, vy] = [x + Math.cos(h) * l * t, y + Math.sin(h) * l * t]; for (const k of [-1, 1]) p.lijn("#7fa553", 0.55, [[vx, vy], [vx + Math.cos(h + k * 0.8) * 5.4 * (1.1 - t), vy + Math.sin(h + k * 0.8) * 5.4 * (1.1 - t)]]); } p.lijn("#6f9152", 0.8, [[x, y], [x + Math.cos(h) * l, y + Math.sin(h) * l]], { diep: 0.15 }); };
    const kamille = (x, y, s, kantel = 0) => apart(p, x, y, () => {
      for (let i = 0; i < 14; i++) { const h = (i / 14) * ROND; p.vorm(i % 2 ? "#fdfbf4" : "#f1ede0", (k) => k.ellipse(Math.cos(h) * 7.4, Math.sin(h) * 6.8, 4.4, 1.7, h, 0, 7), { diep: 0.35, rand: 0.2 }); }
      p.bol("#eeb93a", 0, 0, 4.2, { diep: 0.6 });
      for (let i = 0; i < 14; i++) { const h = i * 2.4; const d = Math.sqrt(i / 14) * 3.4; p.bol(i % 2 ? "#d99a26" : "#f7d36a", Math.cos(h) * d, Math.sin(h) * d, 0.5, PLAT); }
    }, { maat: s, draai: kantel });
    steel(bocht(26, -60, 19, -104, 3));
    veer(20, -78, -2.6, 13);
    veer(22.6, -70, -0.7, 12);
    scherm(19, -104, 1);
    steel(bocht(88, -60, 97, -97, -3));
    veer(92.4, -76, -0.5, 13);
    veer(90, -68, -2.5, 12);
    scherm(97, -97, 0.86);
    steel(bocht(44, -60, 40, -124, -4));
    veer(39.4, -98, -0.5, 9);
    steel(bocht(70, -60, 74, -112, 4));
    veer(76, -88, -0.6, 10);
    veer(76.4, -98, -2.6, 9);
    kamille(40, -124, 1.25, 0.1);
    kamille(74, -112, 1, -0.2);
    // Houten lepel en garde
    p.lijn("#b98a52", 4.2, [[56, -58], [58, -98]], { diep: 0.7 });
    p.vorm("#b98a52", (k) => k.ellipse(58.4, -106, 7, 10, 0.04, 0, 7), { diep: 0.9 });
    p.vorm("rgba(90,54,20,0.25)", (k) => k.ellipse(58.4, -106, 4.6, 7.4, 0.04, 0, 7), los);
    p.lijn("rgba(90,54,20,0.3)", 0.6, [[56.6, -64], [57.6, -92]]);
    p.lijn("#7f858d", 3, [[31, -58], [30, -74]], { diep: 0.5 });
    p.blok("#a5aab2", 28, -76.4, 4, 3, { rond: 0.8, diep: 0.3 });
    for (const w of [1.4, 4, 6.6]) { c.strokeStyle = w > 5 ? "#8d939b" : "#c5cad0"; c.lineWidth = 0.9; c.beginPath(); c.ellipse(29.4, -87, w, 11.4, -0.06, 0, 7); c.stroke(); }
    // De mand is de winkel
    const mand = (k) => { k.moveTo(2, -62); k.lineTo(110, -62); k.quadraticCurveTo(109, -20, 102, 0); k.lineTo(10, 0); k.quadraticCurveTo(3, -20, 2, -62); k.closePath(); };
    p.vorm("#8f6434", mand, { diep: 1.6 });
    c.save();
    c.beginPath();
    mand(c);
    c.clip();
    // Vlechtwerk: tenen die om en om voor en achter de staanders langs gaan
    for (let k = 0; k < 13; k++) p.lijn("#6b4722", 1.8, [[4 + k * 8.8, -62], [10 + k * 7.8, 0]]);
    for (let rij = 0; rij < 15; rij++) for (let k = -1; k < 7; k++) {
      const x = k * 18.4 + (rij % 2) * 9.2 + 1;
      p.vorm(["#d3a86e", "#c2935a", "#b98a50"][(rij + k + 3) % 3], (q) => q.roundRect(x, -58.4 + rij * 4, 15.4, 3.5, 1.7), { diep: 0.35, rand: 0.45 });
    }
    c.restore();
    verloop(p, mand, [2, 0, 110, 0], [0, "rgba(255,240,200,0.24)"], [0.3, "rgba(255,255,255,0)"], [0.7, "rgba(60,30,0,0.04)"], [1, "rgba(50,24,0,0.42)"]);
    verloop(p, mand, [0, -60, 0, -50], [0, "rgba(50,24,0,0.4)"], [1, "rgba(50,24,0,0)"]);
    p.vorm("#a87844", (k) => k.roundRect(-1, -67, 114, 9, 4.4), { diep: 1.1 });
    for (let i = 0; i < 24; i++) p.lijn(["rgba(70,40,12,0.4)", "rgba(255,226,170,0.4)"][i % 2], 1.2, [[2 + i * 4.5, -59.4], [6 + i * 4.5, -65.6]]);
    p.sneeuw([[2, -67], [110, -67]], 4);
    // Een linnen strik aan het hengsel
    for (const k of [-1, 1]) p.vorm("#efe6d2", (q) => { q.moveTo(106, -70); q.bezierCurveTo(106 + k * 5, -78, 106 + k * 12, -75, 106 + k * 9, -69); q.quadraticCurveTo(106 + k * 6, -66.6, 106, -70); q.closePath(); }, { diep: 0.4 });
    for (const k of [-1, 1]) p.vorm("#e2d6bc", (q) => { q.moveTo(105.4, -70); q.lineTo(106 + k * 6, -58); q.lineTo(106 + k * 2.6, -59); q.closePath(); }, { diep: 0.3 });
    p.bol("#efe6d2", 106, -70, 1.7, { diep: 0.3 });
    // Winkelpui
    for (const x of [34, 78]) p.lijn("#7a5a3a", 0.8, [[x, -60], [x, -53]]);
    p.blok("#eef0e6", 26, -54, 60, 13, { rond: 2, diep: 1 });
    p.blok("#4f6b4a", 27.4, -52.6, 57.2, 10.2, { rond: 1.2, diep: 0, rand: 0 });
    p.blok("#eef0e6", 28.2, -51.8, 55.6, 8.6, { rond: 0.8, diep: 0, rand: 0 });
    p.tekst("KOOK & KRUID", 56, -45, { maat: 6.4, kleur: "#4f6b4a", dik: 800 });
    for (const x of [14, 74]) {
      p.blok("#f7f2e6", x - 1.6, -36.6, 26, 25, { rond: 1, diep: 0.7 });
      p.blok("#5d6a58", x, -35, 22.8, 21.8, PLAT);
      verlicht(p, x, -35, 22.8, 21.8, 0.5);
      p.lijn("#b98a52", 1, [[x, -25.4], [x + 22.8, -25.4]]);
      p.blok("#b98a52", x, -14.6, 22.8, 1.4, PLAT);
      p.blok("#7a5a3a", x - 3, -12, 29, 2.4, { rond: 0.6, diep: 0.5 });
    }
    // Links pannen, thee en een lampenkap; rechts potten en kaarsen
    p.vorm("#efe2bf", (k) => { k.moveTo(17.4, -33); k.lineTo(22.6, -33); k.lineTo(25, -27.6); k.lineTo(15, -27.6); k.closePath(); }, { diep: 0.3 });
    p.lijn("#3b3630", 0.4, [[20, -35], [20, -33]]);
    p.vorm("#c8623c", (k) => k.roundRect(27, -30, 7.6, 4.6, 1.2), { diep: 0.3 }); p.lijn("#c8623c", 0.8, [[34, -28.6], [36.4, -29]]); p.bol("#8f4327", 30.8, -30.6, 0.7, PLAT);
    for (const [x, k] of [[16, "#7d9f8a"], [21.4, "#d9b98c"], [26.8, "#b56a5a"], [32.2, "#7d9f8a"]]) { p.blok(k, x, -21.6, 4, 7, { rond: 0.6, diep: 0.2 }); p.blok("#f7f2e6", x + 0.7, -19.6, 2.6, 2.4, PLAT); p.blok("#5a4632", x - 0.2, -22.6, 4.4, 1.4, { rond: 0.4, diep: 0.1 }); }
    for (const [x, h] of [[77, 7], [81, 5], [85, 6.4]]) { p.blok("#f7f0dc", x, -25.6 - h, 2.6, h, { rond: 0.4, diep: 0.2 }); p.lijn("#3b3630", 0.3, [[x + 1.3, -25.6 - h], [x + 1.3, -26.8 - h]]); }
    p.vorm("#7d9f8a", (k) => k.roundRect(89.6, -31, 6, 5.6, 1.6), { diep: 0.2 });
    for (const x of [79, 86, 93]) { p.vorm("#f3efe4", (k) => { k.moveTo(x - 3, -19.6); k.lineTo(x + 3, -19.6); k.quadraticCurveTo(x + 2.6, -14.8, x, -14.6); k.quadraticCurveTo(x - 2.6, -14.8, x - 3, -19.6); k.closePath(); }, { diep: 0.2 }); p.lijn("#4f6b8a", 0.6, [[x - 2.8, -18.4], [x + 2.8, -18.4]]); }
    for (const x of [14, 74]) { p.lijn("#f7f2e6", 1, [[x + 11.4, -35], [x + 11.4, -13.4]]); p.veel("rgba(255,255,255,0.16)", [[x + 2, -14], [x + 10, -35], [x + 14, -35], [x + 6, -14]], PLAT); }
    // Deur met een krans van kruiden
    deur(p, 46, 27, "#4f6b4a", { stoep: false, w: 19 });
    p.blok("#b9b0a2", 42, -1.8, 27, 2, { diep: 0.4 });
    const r = toeval("krans");
    for (let i = 0; i < 22; i++) { const h = (i / 22) * ROND; p.vorm(["#8fa978", "#a9bd8a", "#6f8f5c"][i % 3], (k) => k.ellipse(55.5 + Math.cos(h) * 4.4, -18.6 + Math.sin(h) * 4.4, 2, 0.9, h + 1 + r(), 0, 7), { diep: 0.2 }); }
    for (const [x, y] of [[53, -14.6], [57.4, -14.6], [55.4, -14]]) { p.bol("#fdfbf4", x, y, 1.1, { diep: 0.1 }); p.bol("#eeb93a", x, y, 0.5, PLAT); }
    // Kruidenpotten naast de deur
    for (const [x, k] of [[36, "#7fa553"], [76, "#9bb04f"]]) { pot(p, x, -6, 7, 6, "#b5623c", { rand: 1.3 }); for (let i = 0; i < 9; i++) p.bol(i % 3 ? k : "#5f8f4a", x + (toeval(`k${x}${i}`)() - 0.5) * 7, -8 - toeval(`l${x}${i}`)() * 5, 1.7, { diep: 0.2 }); }
    // Buiten op de kist: twee bekers en de glazen
    for (const [y, b] of [[-9, 40], [-18, 40]]) { p.blok("#a9713f", 116, y, b, 9, { diep: 0.7 }); p.blok("#8a5a34", 117.4, y + 4, b - 2.8, 0.9, PLAT); for (const d of [0, b - 3]) p.blok("#c08a52", 116 + d, y, 3, 9, { diep: 0.3 }); }
    p.blok("#efe6d2", 115, -19.4, 42, 1.8, { rond: 0.6, diep: 0.4 });
    p.vorm("#efe6d2", (k) => { k.moveTo(122, -18); k.lineTo(150, -18); k.lineTo(150, -12); k.quadraticCurveTo(136, -10.6, 122, -12); k.closePath(); }, { diep: 0.4 });
    for (const x of [124.6, 126.4, 145.8, 147.6]) p.lijn("#7d9f8a", 0.6, [[x, -17.8], [x, -11.9]]);
    mok(p, 121.4, -19.4);
    mok(p, 134.4, -19.4);
    for (const x of [147.4, 154]) hoogglas(p, x, -19.4);
    apart(p, 136, -5, () => { p.blok("#25372e", -8, -3.4, 16, 6, { rond: 0.6, diep: 0.3 }); p.tekst("NIEUW", 0, 1.2, { maat: 4, kleur: "#f7f3e6", dik: 800 }); }, { draai: -0.05 });
    // De 924 voor de deur
    apart(p, 158, 0, () => auto(p), { maat: 0.87 });
  },
};

// ---------------------------------------------------------------------------
// Tanken: elke keer telt, en het station groeit mee
// ---------------------------------------------------------------------------

const T = { diep: "#1f5f6b", geel: "#f0b429", rood: "#d8433a", wand: "#efe8d8", dak: "#40464f" };

/** Een blikje energie, met een groene bliksem. Onderkant op (x, y). */
function blikje(p, x, y, m = 1) {
  const rand = m > 2 ? 0.2 : 0.5;
  apart(p, x, y, () => {
    const lijf = (k) => { k.moveTo(-2, 0); k.lineTo(-2.4, -0.9); k.lineTo(-2.4, -8.4); k.lineTo(-1.9, -9.6); k.lineTo(1.9, -9.6); k.lineTo(2.4, -8.4); k.lineTo(2.4, -0.9); k.lineTo(2, 0); k.closePath(); };
    p.vorm("#1d1f24", lijf, { diep: 0.5, rand });
    p.veel("#8fdc3c", [[0.9, -7.8], [-1.4, -4.4], [-0.1, -4.4], [-0.9, -1.6], [1.5, -5.2], [0.2, -5.2]], PLAT);
    p.blok("#c5cad0", -1.9, -10, 3.8, 0.9, { rond: 0.3, diep: 0.1, rand });
    p.lijn("rgba(255,255,255,0.4)", 0.5, [[-1.7, -8], [-1.7, -1.4]]);
  }, { maat: m });
}

/** De slang van een pomp: van de pomp naar `naar`, met een vulpistool aan het eind. */
function slang(p, van, naar, zak = 10) {
  const { c } = p;
  c.strokeStyle = "#22252b";
  c.lineWidth = 1.7;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(...van);
  c.bezierCurveTo(van[0] + 7, van[1] + zak, naar[0] - 8, naar[1] + zak * 1.6, ...naar);
  c.stroke();
}

function tankpomp(p, x, { oud = false, slang: hangt = true } = {}) {
  const { c } = p;
  p.blok("#cfc6b6", x - 4, -3, 27, 3, { diep: 0.6 });
  if (oud) {
    // Zo een met een bol erop
    const kast = (k) => k.roundRect(x, -46, 19, 43, 3);
    p.blok(T.rood, x, -46, 19, 43, { rond: 3, diep: 1.2 });
    verloop(p, kast, [x, 0, x + 19, 0], [0, "rgba(255,255,255,0.3)"], [0.3, "rgba(255,255,255,0)"], [1, "rgba(60,0,0,0.34)"]);
    p.blok("#e6e9ec", x - 0.8, -47.4, 20.6, 2.4, { rond: 1, diep: 0.4 });
    p.blok("#e6e9ec", x - 0.8, -5, 20.6, 2, { rond: 0.8, diep: 0.3 });
    p.bol("#c5cad0", x + 9.5, -36, 7.6, { diep: 0.5 });
    p.bol(WIT, x + 9.5, -36, 6.4, PLAT);
    for (let i = 0; i < 12; i++) { const h = (i / 12) * ROND; p.lijn("#2b2f38", 0.5, [[x + 9.5 + Math.cos(h) * 5, -36 + Math.sin(h) * 5], [x + 9.5 + Math.cos(h) * 6, -36 + Math.sin(h) * 6]]); }
    p.lijn(T.rood, 1, [[x + 9.5, -36], [x + 13, -39.6]]);
    p.bol("#2b2f38", x + 9.5, -36, 1, PLAT);
    p.blok("#2b2f38", x + 2.4, -26, 14.2, 8, { rond: 0.6, diep: 0.3 });
    p.tekst("1,90", x + 9.5, -20, { maat: 5.4, kleur: "#ffd98a", dik: 800 });
    p.blok(WIT, x + 3, -15.4, 13, 7.4, { rond: 0.6, diep: 0.2 });
    p.tekst("SUPER", x + 9.5, -10.2, { maat: 3.8, kleur: T.rood, dik: 800 });
    p.lijn("#c5cad0", 2.6, [[x + 9.5, -46], [x + 9.5, -51]]);
    p.bol("#fdf6e0", x + 9.5, -59, 8.6, { diep: 0.9 });
    verloop(p, (k) => k.arc(x + 9.5, -59, 8.6, 0, 7), [x + 2, -67, x + 17, -51], [0, "rgba(255,255,255,0.7)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(160,110,40,0.26)"]);
    p.vorm(T.rood, (k) => { k.moveTo(x + 9.5, -65.6); k.bezierCurveTo(x + 11, -62, x + 14, -60, x + 13.6, -57.4); k.quadraticCurveTo(x + 13, -54, x + 9.5, -54); k.quadraticCurveTo(x + 6, -54, x + 5.4, -57.4); k.bezierCurveTo(x + 5, -60, x + 8, -62, x + 9.5, -65.6); k.closePath(); }, los);
  } else {
    p.blok("#e6e9ec", x - 0.6, -40, 20.2, 37, { rond: 2.4, diep: 1 });
    p.blok(T.diep, x + 1, -38.6, 17, 34.4, { rond: 1.6, diep: 0, rand: 0.3 });
    p.blok(T.geel, x + 1, -38.6, 17, 3.4, { rond: 1.2, diep: 0, rand: 0 });
    p.blok("#20242c", x + 3, -33.6, 13, 10.4, { rond: 0.8, diep: 0.3 });
    p.tekst("1,90", x + 9.5, -29, { maat: 4.8, kleur: "#ffd98a", dik: 700 });
    for (let i = 0; i < 6; i++) p.blok("#7fe0a0", x + 4 + i * 1.9, -26.6, 1.3, 1.3, PLAT);
    for (const [i, k] of ["#4f9a5a", "#22252b"].entries()) { p.blok(k, x + 3.4 + i * 6.8, -20.6, 5.4, 9, { rond: 0.8, diep: 0.2 }); p.blok("#c5cad0", x + 5 + i * 6.8, -19, 2.2, 5, { rond: 0.6, diep: 0.2 }); }
    p.blok(T.geel, x + 1, -8.4, 17, 2.4, PLAT);
  }
  if (!hangt) return;
  c.strokeStyle = "#22252b";
  c.lineWidth = 1.7;
  c.beginPath();
  c.moveTo(x + 19, -28);
  c.bezierCurveTo(x + 30, -26, x + 28, -3, x + 21.4, -9);
  c.stroke();
  p.vorm("#3b3e47", (k) => { k.moveTo(x + 18.6, -21); k.lineTo(x + 22.6, -20); k.lineTo(x + 22.6, -9); k.lineTo(x + 20.4, -9); k.lineTo(x + 20.4, -17); k.lineTo(x + 18.6, -17.4); k.closePath(); }, { diep: 0.3 });
}

function jerrycan(p, x, k = "#5d7a4a") {
  p.blok(k, x, -14, 12, 14, { rond: 1.6, diep: 0.8 });
  p.lijn("rgba(20,30,10,0.4)", 0.9, [[x + 2.4, -11], [x + 9.6, -3]]);
  p.lijn("rgba(20,30,10,0.4)", 0.9, [[x + 9.6, -11], [x + 2.4, -3]]);
  p.lijn(k, 1.6, [[x + 3, -14], [x + 3, -17], [x + 8, -17], [x + 8, -14]], { diep: 0.3 });
  p.blok("#caa03a", x + 9, -16, 2.6, 2.4, { rond: 0.6, diep: 0.2 });
}

function luifel(p, x, w, hoog = 62) {
  for (const px of [x + 5, x + w - 10]) { p.blok("#d6d1c4", px, -hoog, 5, hoog, { diep: 0.8 }); p.blok(T.geel, px - 1, -9, 7, 9, { rond: 1, diep: 0.5 }); for (const y of [-7, -3.4]) p.blok("#2b2f38", px - 1, y, 7, 1.7, PLAT); }
  p.blok("#f7f2e4", x + 3, -hoog - 1, w - 6, 3.4, { diep: 0.5 });
  for (let i = 0; i < Math.round(w / 24); i++) p.blok("#fff6d6", x + 12 + i * ((w - 34) / Math.max(1, Math.round(w / 24) - 1)), -hoog + 1.6, 10, 1.6, { rond: 0.6, diep: 0, rand: 0 });
  p.blok(T.diep, x, -hoog - 16, w, 16, { rond: 1, diep: 1.5 });
  verloop(p, vak(x, -hoog - 16, w, 16), [0, -hoog - 16, 0, -hoog], [0, "rgba(255,255,255,0.2)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(0,20,40,0.24)"]);
  p.blok(T.geel, x, -hoog - 4.6, w, 3.2, los);
  p.blok("#f7f2e4", x, -hoog - 1.4, w, 1.4, los);
  p.sneeuw([[x + 2, -hoog - 16], [x + w - 2, -hoog - 16]], 4.6);
}

/** De luifel met één pomp en de 924 die net volgetankt wordt. Het blikje staat nog op het dak. */
function volgooien(p, w, auto1) {
  luifel(p, 0, w);
  p.tekst("TANKEN", w / 2, -69.4, { maat: 9.4, kleur: "#ffe08a", dik: 800 });
  tankpomp(p, 15, { slang: false });
  apart(p, auto1, 0, () => auto(p), { maat: 0.76 });
  blikje(p, auto1 + 41, -28.8, 0.86);
  slang(p, [34, -29], [auto1 + 18.6, -16.6], 13);
  apart(p, auto1 + 22.6, -19.4, () => { p.vorm("#c8372c", (k) => { k.moveTo(-5, -1.4); k.lineTo(1, -1.4); k.lineTo(1.6, 0.6); k.lineTo(-3, 1); k.lineTo(-3.4, 4); k.lineTo(-5.4, 3.6); k.closePath(); }, { diep: 0.3 }); }, { draai: 0.2 });
}

function prijspaal(p, x, hoog = 78) {
  p.blok("#8d9097", x + 8, -hoog + 30, 4, hoog - 30, { diep: 0.6 });
  p.blok("#cfc6b6", x + 3, -3, 14, 3, { diep: 0.5 });
  p.blok("#f7f2e4", x - 1, -hoog - 1, 22, 41, { rond: 2.6, diep: 1.1 });
  p.blok(T.diep, x + 0.4, -hoog + 0.4, 19.2, 38.2, { rond: 1.8, diep: 0, rand: 0.3 });
  p.vorm(T.geel, (k) => { k.moveTo(x + 10, -hoog + 2.4); k.bezierCurveTo(x + 11, -hoog + 6, x + 14.4, -hoog + 8, x + 14, -hoog + 10.4); k.quadraticCurveTo(x + 13.4, -hoog + 13.6, x + 10, -hoog + 13.6); k.quadraticCurveTo(x + 6.6, -hoog + 13.6, x + 6, -hoog + 10.4); k.bezierCurveTo(x + 5.6, -hoog + 8, x + 9, -hoog + 6, x + 10, -hoog + 2.4); k.closePath(); }, { diep: 0.3 });
  p.lijn("rgba(255,255,255,0.7)", 0.8, [[x + 8, -hoog + 9], [x + 8.2, -hoog + 11]]);
  for (const [i, prijs] of ["1,90", "1,74"].entries()) {
    p.blok("#20242c", x + 2, -hoog + 16 + i * 10.6, 16, 8.8, { rond: 0.8, diep: 0.3 });
    p.tekst(prijs, x + 10, -hoog + 22.9 + i * 10.6, { maat: 6.6, kleur: i ? "#a7e87a" : "#ffd36b", dik: 800 });
  }
  p.sneeuw([[x + 1, -hoog - 1], [x + 19, -hoog - 1]], 3);
}

function tankwinkel(p, x) {
  p.blok(T.wand, x, -46, 62, 46, { diep: 1.3 });
  verloop(p, vak(x, -46, 62, 46), [x, 0, x + 62, 0], [0, "rgba(255,255,255,0.2)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(80,60,30,0.2)"]);
  p.blok(T.dak, x - 3, -52, 68, 7, { rond: 1, diep: 0.9 });
  p.blok(T.geel, x, -45, 62, 2.6, los);
  p.sneeuw([[x - 2, -52], [x + 64, -52]], 4);
  p.blok("#f7f2e4", x + 3.4, -37.4, 35.2, 27, { rond: 0.8, diep: 0.6 });
  p.blok("#2c3440", x + 5, -36, 32, 24, { diep: 0, rand: 0 });
  etalage(p, x + 5, -36, 32, 24, 0.5);
  // De koeling staat vol zwarte blikjes, daarnaast repen en ruitenvloeistof
  p.blok("#b9d9e2", x + 5.8, -35, 13, 22, { diep: 0, rand: 0.3 });
  for (let rij = 0; rij < 4; rij++) { p.lijn("#7f98a4", 0.6, [[x + 6, -29.6 + rij * 5.4], [x + 18.6, -29.6 + rij * 5.4]]); for (let i = 0; i < 5; i++) { p.blok("#1d1f24", x + 6.6 + i * 2.4, -33.6 + rij * 5.4, 1.7, 3.8, PLAT); p.blok("#8fdc3c", x + 7.1 + i * 2.4, -32.6 + rij * 5.4, 0.7, 1.8, PLAT); } }
  const r = toeval("tankwinkel");
  for (let rij = 0; rij < 3; rij++) { p.lijn("#8d9097", 0.8, [[x + 20, -28.6 + rij * 7.6], [x + 36.4, -28.6 + rij * 7.6]]); for (let i = 0; i < 5; i++) p.blok(["#d8433a", "#f0b429", "#4f8fc4", "#f7f1e4", "#c98fc0"][Math.floor(r() * 5)], x + 20.6 + i * 3.2, -33 + rij * 7.6, 2.4, 4.4, los); }
  p.veel("rgba(255,255,255,0.18)", [[x + 9, -12], [x + 20, -36], [x + 25, -36], [x + 14, -12]], PLAT);
  p.blok("#f7f2e4", x + 41, -32, 17, 32, { diep: 0.6 });
  p.blok("#7fa0a4", x + 43, -30, 13, 30, los);
  etalage(p, x + 43, -30, 13, 30, 0.75);
  p.lijn("#f7f2e4", 0.8, [[x + 49.5, -30], [x + 49.5, 0]]);
  p.blok("#4f9a5a", x + 44.4, -28, 4, 2.4, { rond: 0.4, diep: 0.1 });
  p.blok(T.diep, x + 40, -41.6, 19, 7.6, { rond: 1, diep: 0.4 });
  p.tekst("SHOP", x + 49.5, -35.9, { maat: 5.4, kleur: "#ffe08a", dik: 800 });
  // Een reuzenblikje op het dak
  p.blok("#8d9097", x + 13, -54, 14, 2.6, { diep: 0.4 });
  blikje(p, x + 20, -53, 2.9);
}

/** Snackkar met een puntzak friet op het dak. */
function frietkar(p, x) {
  p.blok("#8d9097", x - 5, -5, 58, 2.4, { diep: 0.4 });
  p.blok("#d8433a", x, -38, 48, 33, { rond: 3, diep: 1.3 });
  verloop(p, (k) => k.roundRect(x, -38, 48, 33, 3), [x, 0, x + 48, 0], [0, "rgba(255,255,255,0.22)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(60,0,0,0.3)"]);
  p.blok("#3a2a26", x + 5, -25, 38, 12, { diep: 0.3 });
  etalage(p, x + 5, -25, 38, 12, 0.8);
  // Wat er op het schap staat: sausflessen en een menubord
  p.blok("#25372e", x + 7, -23.4, 13, 7, { rond: 0.4, diep: 0.2 });
  for (let i = 0; i < 3; i++) { p.lijn("#f7f3e6", 0.5, [[x + 8.4, -21.8 + i * 1.9], [x + 14, -21.8 + i * 1.9]]); p.lijn("#f0b429", 0.5, [[x + 16, -21.8 + i * 1.9], [x + 18.6, -21.8 + i * 1.9]]); }
  for (const [dx, k] of [[27, "#d8433a"], [31, "#f7e6a0"], [35, "#8a5a34"]]) { p.blok(k, x + dx, -18.6, 2.6, 5.4, { rond: 0.8, diep: 0.2 }); p.veel(k, [[x + dx + 0.5, -18.6], [x + dx + 2.1, -18.6], [x + dx + 1.3, -21]], PLAT); }
  for (let i = 0; i < 6; i++) p.vorm(i % 2 ? "#f7f2e4" : "#d8433a", (k) => { k.moveTo(x + 2 + i * 7.4, -35); k.lineTo(x + 9.4 + i * 7.4, -35); k.lineTo(x + 9.4 + i * 7.4, -28); k.arc(x + 5.7 + i * 7.4, -28, 3.7, 0, Math.PI); k.closePath(); }, { diep: 0.6 });
  p.blok("#f7f2e4", x + 3, -13, 42, 2.6, { diep: 0.5 });
  p.tekst("FRIET", x + 24, -5.9, { maat: 4.8, kleur: "#f7f2e4", dik: 800 });
  for (const dx of [9, 39]) { p.bol("#23252a", x + dx, -4.4, 4.4, { diep: 0.5 }); p.bol("#c5cad0", x + dx, -4.4, 1.8, PLAT); }
  const r = toeval("friet");
  for (let i = 0; i < 13; i++) { const fx = x + 13 + i * 1.8; p.lijn(i % 3 ? "#f2c14a" : "#e0a52c", 2.6, [[fx, -52], [fx + (i - 6) * 0.7, -68 - r() * 9]], { diep: 0.4 }); }
  p.vorm("#fdfaf0", (k) => { k.moveTo(x + 15, -68); k.quadraticCurveTo(x + 17, -76, x + 24, -75); k.quadraticCurveTo(x + 32, -75.4, x + 33, -69); k.quadraticCurveTo(x + 31, -65, x + 28.6, -67); k.quadraticCurveTo(x + 27, -61.6, x + 24.6, -66.4); k.quadraticCurveTo(x + 18, -64.6, x + 15, -68); k.closePath(); }, { diep: 0.5 });
  p.vorm("#f7f2e4", (k) => { k.moveTo(x + 10, -59); k.quadraticCurveTo(x + 24, -55, x + 38, -59); k.lineTo(x + 25.4, -37); k.lineTo(x + 22.6, -37); k.closePath(); }, { diep: 1 });
  for (const d of [-0.5, 0, 0.5]) p.lijn("#d8433a", 1.8, [[x + 24 + d * 18, -56], [x + 24 + d * 4, -41]]);
}

function wasstraat(p, x) {
  p.blok("#4f8fa8", x, -58, 62, 58, { diep: 1.4 });
  tegeltjes(p, x);
  verloop(p, vak(x, -58, 62, 58), [x, 0, x + 62, 0], [0, "rgba(255,255,255,0.2)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(0,30,60,0.3)"]);
  p.blok("#f7f2e4", x - 2, -62, 66, 7, { rond: 1, diep: 0.9 });
  p.sneeuw([[x - 1, -62], [x + 63, -62]], 4);
  p.tekst("WASSEN", x + 31, -45, { maat: 9, kleur: "#f7f2e4", dik: 800 });
  p.blok("#f7f2e4", x + 6, -42, 50, 42, { rond: 1, diep: 0.5 });
  p.blok("#1d2a33", x + 8, -40, 46, 40, { diep: 0, rand: 0 });
  etalage(p, x + 8, -40, 46, 40, 0.3, "#9fdcf0");
  for (const dx of [5, 57]) { p.bol(dx < 9 ? "#4fbf6a" : "#d8433a", x + (dx < 9 ? 3 : 59), -30, 1.5, { diep: 0.3 }); }
  for (const [dx, dy, r] of [[8, -66, 5], [17, -71, 7], [28, -67, 4.6], [50, -68, 6]]) { p.bol("rgba(214,240,248,0.9)", x + dx, dy, r, { diep: 0.4, rand: 0.6 }); p.vorm("rgba(255,255,255,0.9)", (k) => k.ellipse(x + dx - r * 0.36, dy - r * 0.4, r * 0.24, r * 0.14, -0.7, 0, 7), PLAT); }
}

/** Tegeltjes op de muur van de wasstraat. */
function tegeltjes(p, x) {
  for (let i = 1; i < 10; i++) p.lijn("rgba(255,255,255,0.14)", 0.5, [[x, -58 + i * 6], [x + 62, -58 + i * 6]]);
  for (let i = 1; i < 11; i++) p.lijn("rgba(255,255,255,0.14)", 0.5, [[x + i * 5.8, -56], [x + i * 5.8, 0]]);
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
  for (const dx of [8, 27]) { p.blok("#33404a", x + dx, -196, 7, 196, { diep: 1 }); p.lijn("rgba(255,255,255,0.16)", 1, [[x + dx + 1.4, -190], [x + dx + 1.4, -2]]); }
  for (let i = 0; i < 12; i++) p.lijn("#4f606c", 1.4, [[x + 14, -10 - i * 14], [x + 28, -24 - i * 14]]), p.lijn("#4f606c", 1.4, [[x + 28, -10 - i * 14], [x + 14, -24 - i * 14]]);
  p.blok("#cfc6b6", x + 2, -5, 38, 5, { diep: 0.7 });
  // Een gouden druppel, omdat jullie er zo vaak kwamen
  const druppel = (k) => { k.moveTo(x + 21, -252); k.bezierCurveTo(x + 24, -232, x + 46, -220, x + 46, -200); k.bezierCurveTo(x + 46, -184, x + 35, -175, x + 21, -175); k.bezierCurveTo(x + 7, -175, x - 4, -184, x - 4, -200); k.bezierCurveTo(x - 4, -220, x + 18, -232, x + 21, -252); k.closePath(); };
  p.vorm("#e5b23c", druppel, { diep: 1.6, rand: 0.6 });
  verloop(p, druppel, [x - 4, -240, x + 46, -180], [0, "rgba(255,255,255,0.4)"], [0.4, "rgba(255,255,255,0)"], [1, "rgba(120,70,0,0.36)"]);
  p.vorm("rgba(255,255,255,0.5)", (k) => k.ellipse(x + 6, -199, 3.6, 9, 0.2, 0, 7), los);
  p.blok("#f7f2e4", x - 9.4, -171.4, 60.8, 19.8, { rond: 3.6, diep: 1.2 });
  p.blok(T.diep, x - 8, -170, 58, 17, { rond: 3, diep: 0, rand: 0.3 });
  p.tekst("TANKEN", x + 21, -157.6, { maat: 12, kleur: "#ffe08a", dik: 800 });
}

const TOREN = { x: 294, y: -210 };

/** De lampen onder de luifel schijnen alleen naar beneden. */
function luifellicht(c, { nacht }, w) {
  if (nacht < 0.08) return;
  const g = c.createLinearGradient(0, -61, 0, 0);
  g.addColorStop(0, `rgba(255,240,200,${0.3 * nacht})`);
  g.addColorStop(1, `rgba(255,240,200,${0.02 * nacht})`);
  c.save();
  c.globalCompositeOperation = "lighter";
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(6, -60); c.lineTo(w - 6, -60); c.lineTo(w + 8, 0); c.lineTo(-8, 0);
  c.fill();
  c.restore();
}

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
      vanaf: 1, wordt: "een oude pomp", breed: 82, hoog: 74,
      teken(p) {
        p.blok("#c9b48a", 44, -30, 32, 30, { diep: 1.1 });
        for (let i = 1; i < 6; i++) p.lijn("rgba(90,60,24,0.3)", 0.7, [[44 + i * 5.4, -29], [44 + i * 5.4, 0]]);
        p.veel("#7a5a3a", [[40, -29], [60, -42], [80, -29]], { diep: 1 });
        p.sneeuw([[42, -30], [60, -42], [78, -30]], 3.4);
        p.raam(47, -23, 11, 11, { kolommen: 2, rijen: 1 });
        p.blok("#5a3a24", 62, -21, 10, 21, { diep: 0.4 });
        p.bol("#e2b64f", 70, -10, 0.8, PLAT);
        tankpomp(p, 6, { oud: true });
        jerrycan(p, 32);
        blikje(p, 48.6, 0, 0.9);
      },
      leef: (c, o) => neon(c, o, 15.5, -59, 26, "#ffe9b0"),
    },
    {
      vanaf: 3, wordt: "een tankstation met een luifel", breed: 180, hoog: 88,
      teken(p) {
        p.blok(T.wand, 62, -46, 62, 46, { diep: 1 });
        p.blok(T.dak, 59, -51, 68, 6, { rond: 1, diep: 0.7 });
        p.raam(68, -41, 20, 13, { kolommen: 2, rijen: 1, ervoor: true });
        p.raam(96, -41, 20, 13, { kolommen: 2, rijen: 1, ervoor: true });
        volgooien(p, 146, 42);
        prijspaal(p, 156);
      },
      leef: (c, o) => { luifellicht(c, o, 146); neon(c, o, 166, -56, 22); },
    },
    {
      vanaf: 6, wordt: "een tankstation met winkel en friet", breed: 250, hoog: 92,
      teken(p) {
        tankwinkel(p, 114);
        volgooien(p, 124, 34);
        prijspaal(p, 180, 86);
        frietkar(p, 203);
      },
      leef: (c, o) => { luifellicht(c, o, 124); neon(c, o, 190, -64, 22); neon(c, o, 134, -66, 20, "#a8f060"); frietdamp(c, 227, -78, o); },
    },
    {
      vanaf: 10, wordt: "een tankstation met een wasstraat", breed: 320, hoog: 92,
      teken(p) {
        wasstraat(p, 184);
        tankwinkel(p, 114);
        volgooien(p, 124, 34);
        prijspaal(p, 250, 86);
        frietkar(p, 272);
      },
      schets: ({ c }) => borstels(c, 184, { t: 0, licht: (k) => k, stil: true }),
      leef: (c, o) => { borstels(c, 184, o); luifellicht(c, o, 124); neon(c, o, 260, -64, 22); neon(c, o, 134, -66, 20, "#a8f060"); frietdamp(c, 296, -78, o); },
    },
    {
      vanaf: 15, wordt: "een tankpaleis", breed: 362, hoog: 256,
      teken(p) {
        tanktoren(p, TOREN.x - 21);
        wasstraat(p, 184);
        tankwinkel(p, 114);
        p.blok("#e5b23c", 0, -82, 124, 5, { diep: 0.5 });
        // Een kroon op het dak en een rode loper eronder
        p.veel("#d8433a", [[48, -80], [44, -98], [54, -91], [62, -102], [70, -91], [80, -98], [76, -80]], { diep: 0.9 });
        for (const [kx, ky] of [[44, -99], [62, -103], [80, -99]]) p.bol("#ffe08a", kx, ky, 2.2, { diep: 0.3 });
        p.veel("#a82a34", [[12, 0], [112, 0], [108, -3], [16, -3]], { diep: 0.3 });
        volgooien(p, 124, 34);
        prijspaal(p, 250, 86);
        frietkar(p, 314);
        for (const [fx, k] of [[4, "#d8433a"], [119, "#f0b429"], [180, "#4f8fc4"]]) { const fy = fx > 130 ? -52 : -80; p.lijn("#8d9097", 1.2, [[fx, fy], [fx, fy - 26]]); p.veel(k, [[fx, fy - 26], [fx + 14, fy - 21.6], [fx, fy - 17]], { diep: 0.5 }); }
      },
      schets: ({ c }) => borstels(c, 184, { t: 0, licht: (k) => k, stil: true }),
      leef(c, o) {
        borstels(c, 184, o);
        luifellicht(c, o, 124);
        neon(c, o, 260, -64, 22);
        neon(c, o, 134, -66, 20, "#a8f060");
        neon(c, o, TOREN.x, TOREN.y, 64, "#ffc94a");
        frietdamp(c, 338, -78, o);
        // Lampjes die langs de toren omhoog lopen
        for (let i = 0; i < 14; i++) {
          const aan = ((o.stil ? 0 : Math.floor(o.t / 160)) + i) % 4 === 0;
          c.fillStyle = aan ? "#fff2b8" : `rgba(240,180,60,${0.35 + o.nacht * 0.25})`;
          for (const x of [TOREN.x - 9.5, TOREN.x + 9.5]) { c.beginPath(); c.arc(x, -12 - i * 10.4, aan ? 1.9 : 1.3, 0, ROND); c.fill(); }
          if (aan && o.nacht > 0.1) o.gloei("#ffd36b", TOREN.x, -12 - i * 10.4, 20, o.nacht * 0.3);
        }
      },
    },
  ],
};
// In de keuzelijst staat het zoals het er later uit kan zien
Object.assign(tanken, { breed: tanken.trappen[2].breed, hoog: tanken.trappen[2].hoog, teken: tanken.trappen[2].teken });

export const GEDAAN_ERBIJ = { motorpak, ballet, feest, ophalen, kostuumfilm, kerstshow, kookwinkel, tanken };

/** Hoe ver is een herhaalbaar gebouw na zoveel keer? Geeft de trap, het nummer en wat de volgende wordt. */
export function trapVan(gebouw, keer) {
  const nummer = Math.max(0, gebouw.trappen.findLastIndex((trap) => keer >= trap.vanaf));
  return { trap: gebouw.trappen[nummer], nummer, volgende: gebouw.trappen[nummer + 1] || null };
}
