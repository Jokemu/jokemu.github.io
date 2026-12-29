// De Notenbank: een deftig bankje waar noten bewaard worden, en de directeur. Dat is een eekhoorn: goed in bewaren,
// slecht in onthouden.

import { maakVel, zetVel } from "./papier.js?v=4";

const ROND = Math.PI * 2;

export const NOTENBANK = { breed: 106, hoog: 152 };
const STEEN = "#e3dac7";
const STEEN_DIEP = "#cfc4ad";
const KOPER = "#5f9a89";
const KOPER_DIEP = "#4b8071";
const GOUD = "#d9a53a";
const VACHT = "#b8622f";
const VACHT_DIEP = "#94491f";
/** Achter dit raam zit zijn kantoor. */
const KANTOOR = { x: 74.6, y: -53, w: 9.4, h: 27 };

/** Een eikel, met de punt naar beneden. (x, y) is het midden. */
export function eikel(p, x, y, m = 1, { diep = 0.3, noot = "#d8a24a", dop = "#7a5230" } = {}) {
  p.vorm(noot, (c) => { c.moveTo(x - 3 * m, y - 1 * m); c.quadraticCurveTo(x - 3 * m, y + 3.4 * m, x, y + 5 * m); c.quadraticCurveTo(x + 3 * m, y + 3.4 * m, x + 3 * m, y - 1 * m); c.closePath(); }, { diep, rand: 0.2 });
  p.vorm(dop, (c) => { c.moveTo(x - 3.7 * m, y - 0.6 * m); c.quadraticCurveTo(x - 3.6 * m, y - 4 * m, x, y - 4 * m); c.quadraticCurveTo(x + 3.6 * m, y - 4 * m, x + 3.7 * m, y - 0.6 * m); c.closePath(); }, { diep, rand: 0.2 });
  p.lijn(dop, 0.9 * m, [[x, y - 3.8 * m], [x + 0.6 * m, y - 5.4 * m]]);
}

/**
 * De directeur, van de balie af omhoog. (x, y) is zijn midden op de rand van de balie, hij is 42 hoog.
 * De ogen tekent `eekhoornogen` los, dan kan hij knipperen.
 */
export function eekhoorn(p, x, y) {
  // Staart
  p.vorm(VACHT_DIEP, (c) => { c.moveTo(x + 3, y); c.bezierCurveTo(x + 26, y + 1, x + 31, y - 12, x + 27, y - 24); c.bezierCurveTo(x + 25.4, y - 29, x + 27, y - 32, x + 31, y - 31.4); c.bezierCurveTo(x + 29, y - 40, x + 15.6, y - 41, x + 13, y - 30); c.bezierCurveTo(x + 11, y - 21, x + 15, y - 14, x + 6, y - 7); c.closePath(); }, { diep: 0.8 });
  p.vorm("#cf8350", (c) => { c.moveTo(x + 11, y - 3); c.bezierCurveTo(x + 24, y - 5, x + 24.6, y - 14, x + 21.6, y - 23); c.bezierCurveTo(x + 20, y - 29, x + 21, y - 33.6, x + 24.4, y - 34.6); c.bezierCurveTo(x + 17.4, y - 36, x + 15.4, y - 29, x + 17.4, y - 21); c.bezierCurveTo(x + 19, y - 13, x + 17, y - 7, x + 11, y - 3); }, { diep: 0.2, rand: 0 });
  // Lijf in een net jasje
  p.vorm("#2c4468", (c) => { c.moveTo(x - 13, y); c.quadraticCurveTo(x - 13.6, y - 10, x - 6, y - 13.4); c.lineTo(x + 6, y - 13.4); c.quadraticCurveTo(x + 13.6, y - 10, x + 13, y); c.closePath(); }, { diep: 0.8 });
  p.vorm("#f4ecda", (c) => { c.moveTo(x - 5, y - 13.6); c.lineTo(x, y - 1); c.lineTo(x + 5, y - 13.6); c.closePath(); }, { diep: 0.3 });
  for (const d of [-1, 1]) p.veel("#38557f", [[x + d * 5.4, y - 13.8], [x + d * 8.4, y - 9], [x + d * 5.6, y - 7.4], [x + d * 0.6, y - 1]], { diep: 0.3 });
  // Oren met pluimpjes
  for (const d of [-1, 1]) {
    p.vorm(VACHT_DIEP, (c) => { c.moveTo(x + d * 4.4, y - 27); c.quadraticCurveTo(x + d * 6.4, y - 35, x + d * 10.6, y - 37); c.quadraticCurveTo(x + d * 11.4, y - 31, x + d * 9.4, y - 25); c.closePath(); }, { diep: 0.4 });
    p.vorm("#e2a47c", (c) => { c.moveTo(x + d * 6.6, y - 27.4); c.quadraticCurveTo(x + d * 7.6, y - 31.6, x + d * 9.4, y - 32.6); c.quadraticCurveTo(x + d * 9.8, y - 29.6, x + d * 8.6, y - 26.4); c.closePath(); }, { diep: 0, rand: 0 });
  }
  // Kop, met lichte wangen
  p.vorm(VACHT, (c) => { c.moveTo(x - 7, y - 26.6); c.quadraticCurveTo(x, y - 31.6, x + 7, y - 26.6); c.quadraticCurveTo(x + 11.6, y - 21, x + 9.6, y - 16.6); c.quadraticCurveTo(x + 5, y - 11.8, x, y - 11.8); c.quadraticCurveTo(x - 5, y - 11.8, x - 9.6, y - 16.6); c.quadraticCurveTo(x - 11.6, y - 21, x - 7, y - 26.6); }, { diep: 0.7 });
  p.vorm("#f3dcbd", (c) => { c.moveTo(x, y - 20.6); c.quadraticCurveTo(x + 7.4, y - 20, x + 6.8, y - 15.6); c.quadraticCurveTo(x + 3.6, y - 12.4, x, y - 12.4); c.quadraticCurveTo(x - 3.6, y - 12.4, x - 6.8, y - 15.6); c.quadraticCurveTo(x - 7.4, y - 20, x, y - 20.6); }, { diep: 0, rand: 0 });
  p.blok("#fffaf0", x - 1.3, y - 15.8, 2.6, 2.2, { rond: 0.4, diep: 0.15, rand: 0 });
  const { c } = p;
  c.strokeStyle = "#5a2f1c"; c.lineWidth = 0.7; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y - 17.8); c.lineTo(x, y - 16.4); c.moveTo(x - 3.4, y - 16.4); c.quadraticCurveTo(x - 1.6, y - 15, x, y - 16.4); c.quadraticCurveTo(x + 1.6, y - 15, x + 3.4, y - 16.4); c.stroke();
  p.vorm("#3a2018", (q) => { q.moveTo(x - 1.6, y - 19.6); q.quadraticCurveTo(x, y - 20.4, x + 1.6, y - 19.6); q.quadraticCurveTo(x + 0.8, y - 17.6, x, y - 17.6); q.quadraticCurveTo(x - 0.8, y - 17.6, x - 1.6, y - 19.6); }, { diep: 0, rand: 0 });
  // Bolhoed tussen de oren
  p.vorm("#23262f", (q) => { q.moveTo(x - 5.4, y - 28.4); q.bezierCurveTo(x - 6, y - 37.4, x + 6, y - 37.4, x + 5.4, y - 28.4); q.closePath(); }, { diep: 0.5 });
  p.vorm("#b0392e", (q) => { q.moveTo(x - 5.5, y - 28.2); q.lineTo(x - 5.5, y - 30.2); q.quadraticCurveTo(x, y - 31.6, x + 5.5, y - 30.2); q.lineTo(x + 5.5, y - 28.2); q.closePath(); }, { diep: 0, rand: 0 });
  p.vorm("#2c3039", (q) => q.ellipse(x, y - 28.2, 8.2, 1.5, 0, 0, ROND), { diep: 0.5 });
  // Strikje
  for (const d of [-1, 1]) p.veel("#b0392e", [[x, y - 10.6], [x + d * 4.4, y - 13], [x + d * 4.4, y - 8.4]], { diep: 0.35 });
  p.bol("#8f2b22", x, y - 10.6, 1.1, { diep: 0.2 });
  // Pootjes op de balie
  for (const d of [-1, 1]) { p.vorm("#2c4468", (q) => q.ellipse(x + d * 10, y - 3.4, 3.4, 4, d * 0.5, 0, ROND), { diep: 0.4 }); p.vorm(VACHT, (q) => q.ellipse(x + d * 7.4, y - 1.5, 3.2, 1.9, 0, 0, ROND), { diep: 0.4 }); }
}

/** Zijn ogen, met een monocle rechts. */
export function eekhoornogen(c, x, y, { kijk = 0, dicht = false, inkt = "#241a16", glas = "#d9a53a", blij = false } = {}) {
  c.lineCap = "round";
  for (const d of [-1, 1]) {
    c.strokeStyle = c.fillStyle = inkt;
    c.lineWidth = 0.8;
    const ox = x + d * 4.1;
    if (blij) { c.beginPath(); c.arc(ox, y - 21.6, 1.5, Math.PI, 0); c.stroke(); }
    else if (dicht) { c.beginPath(); c.moveTo(ox - 1.3, y - 22); c.lineTo(ox + 1.3, y - 22); c.stroke(); }
    else {
      c.beginPath(); c.ellipse(ox + kijk * 0.4, y - 22.2, 1.35, 1.6, 0, 0, ROND); c.fill();
      c.fillStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.arc(ox + kijk * 0.4 + 0.45, y - 22.8, 0.45, 0, ROND); c.fill();
    }
  }
  c.strokeStyle = glas;
  c.lineWidth = 0.7;
  c.beginPath(); c.arc(x + 4.2, y - 22.1, 2.9, 0, ROND); c.stroke();
  c.lineWidth = 0.35;
  c.beginPath(); c.moveTo(x + 6.6, y - 20.4); c.quadraticCurveTo(x + 10, y - 15, x + 6.4, y - 9.4); c.stroke();
}

/** Het pand. */
export function notenbank(p) {
  const { c } = p;
  // Koperen koepel met een gouden eikel erop
  p.lijn("#4a4236", 1, [[53, -138], [53, -143]]);
  p.blok(STEEN_DIEP, 36, -121, 34, 14, { diep: 1 });
  for (let i = 0; i < 4; i++) p.raam(39.4 + i * 7.4, -118, 4.6, 8, { kolommen: 1, rijen: 1, boog: 2, kozijn: STEEN });
  p.vorm(KOPER, (q) => { q.moveTo(35, -121); q.bezierCurveTo(36, -141, 70, -141, 71, -121); q.closePath(); }, { diep: 1.1 });
  c.strokeStyle = "rgba(20, 50, 45, 0.28)"; c.lineWidth = 0.8;
  for (const d of [-11.4, -5.8, 0, 5.8, 11.4]) { c.beginPath(); c.moveTo(53 + d * 1.36, -121.4); c.quadraticCurveTo(53 + d * 1.2, -132, 53 + d * 0.3, -136); c.stroke(); }
  p.blok(STEEN, 33.6, -122.6, 38.8, 3, { diep: 0.7 });
  p.blok(KOPER_DIEP, 49.6, -139.4, 6.8, 3.4, { rond: 0.6, diep: 0.5 });
  p.c.save(); c.translate(53, -144.4); c.scale(1, -1); eikel(p, 0, 0, 1.05, { diep: 0.4, noot: GOUD, dop: "#b07d22" }); c.restore();

  // Gevel van zandsteen, met de naden ertussen
  p.blok(STEEN_DIEP, 7, -76, 92, 68, { diep: 1.3 });
  c.strokeStyle = "rgba(90, 70, 40, 0.16)"; c.lineWidth = 0.6;
  for (let y = -70, r = 0; y < -9; y += 7, r++) { c.beginPath(); c.moveTo(7, y); c.lineTo(99, y); for (let x = 14 + (r % 2) * 7; x < 99; x += 14) { c.moveTo(x, y); c.lineTo(x, y + 7); } c.stroke(); }

  // Ramen met tralies
  for (const x of [22, KANTOOR.x]) {
    p.raam(x, KANTOOR.y, KANTOOR.w, KANTOOR.h, { kolommen: 1, rijen: 1, boog: 4.4, kozijn: "#f3ecdc" });
    p.vel.ramen.at(-1).zaad = 0.05; // hier brandt altijd licht
    p.blok("#f3ecdc", x - 2.4, KANTOOR.y + KANTOOR.h + 1.4, KANTOOR.w + 4.8, 2.2, { diep: 0.5 });
  }

  // De grote deur, van brons, met een bovenlicht
  p.vorm("#f3ecdc", (q) => { q.moveTo(41.4, -8); q.lineTo(41.4, -52); q.quadraticCurveTo(41.4, -64, 53, -64); q.quadraticCurveTo(64.6, -64, 64.6, -52); q.lineTo(64.6, -8); q.closePath(); }, { diep: 0.7 });
  p.raam(44.4, -61, 17.2, 13, { kolommen: 3, rijen: 1, boog: 9, kozijn: "#f3ecdc" });
  p.vel.ramen.at(-1).zaad = 0.05;
  p.blok("#3b5a50", 43.8, -46, 18.4, 38, { diep: 0.5 });
  for (const x of [45.2, 53.8]) for (const [y, h] of [[-44, 10], [-32, 10], [-20, 10]]) p.blok("#4c7165", x, y, 7, h, { rond: 0.4, diep: 0.25 });
  c.fillStyle = "rgba(10, 20, 20, 0.5)"; c.fillRect(52.7, -46, 0.6, 38);
  for (const x of [51.2, 54.8]) p.bol(GOUD, x, -27, 0.9, { diep: 0.3 });

  // Trap
  for (const [i, x] of [6, 3, 0].entries()) p.blok(i % 2 ? "#dad0bb" : "#e6decb", x, -8 + i * 2.8, 106 - x * 2, 3, { diep: 0.6 });

  // Zuilen
  for (const x of [11, 33.6, 65.4, 88]) {
    p.blok("#f1eadb", x, -70, 7, 60, { diep: 0.9 });
    c.fillStyle = "rgba(90, 70, 40, 0.15)"; for (const d of [1.5, 3.3, 5.1]) c.fillRect(x + d, -67, 0.7, 55);
    c.fillStyle = "rgba(70, 50, 30, 0.13)"; c.fillRect(x + 4.8, -70, 2.2, 60);
    p.blok("#f6f0e2", x - 1.4, -72.4, 9.8, 3.6, { rond: 0.8, diep: 0.5 });
    p.blok("#f6f0e2", x - 1.4, -11, 9.8, 3, { rond: 0.6, diep: 0.5 });
  }

  // Lijst met de naam, en het fronton met een eikel als wapen
  p.blok("#efe7d6", 3, -86, 100, 14, { diep: 1.1 });
  p.tekst("NOTENBANK", 53, -75.8, { maat: 9.6, kleur: "#5a4a2e", dik: 800, breed: 88 });
  p.veel(STEEN, [[-1, -88], [53, -113], [107, -88]], { diep: 1.2 });
  p.veel("#c9bda4", [[13, -89.6], [53, -108], [93, -89.6]], { diep: 0, rand: 0 });
  p.vorm(STEEN, (q) => q.ellipse(53, -96.6, 8.4, 6.4, 0, 0, ROND), { diep: 0.5 });
  eikel(p, 53, -96.8, 0.95, { diep: 0.3, noot: GOUD, dop: "#a8761f" });
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) p.vorm("#e6dcc6", (q) => q.ellipse(53 + d * (12.6 + i * 5.2), -92.8 + (i % 2) * 0.4, 3.1, 1.7 - i * 0.22, d * -0.45, 0, ROND), { diep: 0.25, rand: 0.2 });
  p.blok("#f6f0e2", -2, -89, 110, 3.4, { diep: 0.9 });

  // Lampjes op de middelste zuilen
  for (const x of [37.1, 68.9]) { p.lijn("#33302f", 0.8, [[x, -40], [x, -34.6]]); p.blok("#ffe7a8", x - 1.6, -44, 3.2, 5, { rond: 0.7, diep: 0.4 }); p.blok("#33302f", x - 2.1, -45, 4.2, 1.4, { diep: 0.2 }); }
  p.sneeuw([[-1, -88], [53, -113]], 2.8);
  p.sneeuw([[53, -113], [107, -88]], 2.8);
  p.sneeuw([[39, -131], [53, -137], [67, -131]], 2.2);
}

let directeur = null;
/** Af en toe kijkt de directeur uit het raam van zijn kantoor. */
export function leefNotenbank(c, { t, stil, donker = 0 }) {
  directeur ||= maakVel(66, 44, (p) => eekhoorn(p, 24, 0), { onder: 2, res: 1.6 });
  const ronde = stil ? 0.5 : (t / 1000) % 17;
  const op = stil ? 1 : ronde < 9 ? Math.min(1, ronde / 0.8, (9 - ronde) / 0.6) : 0;
  if (op <= 0) return;
  const { x, y, w, h } = KANTOOR;
  c.save();
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 4.4); c.quadraticCurveTo(x, y, x + w / 2, y); c.quadraticCurveTo(x + w, y, x + w, y + 4.4); c.lineTo(x + w, y + h); c.closePath(); c.clip();
  c.translate(x + w / 2 - 0.4, y + h + (1 - op) * 15);
  c.scale(0.36, 0.36);
  c.filter = donker > 0.05 ? `brightness(${1 - donker * 0.35})` : "none";
  zetVel(c, directeur, directeur.basis, -24, 0);
  c.filter = "none";
  eekhoornogen(c, 0, 0, { kijk: stil ? 0 : Math.round(Math.sin(t / 1900) * 1.4), dicht: !stil && t % 4300 < 130 });
  c.restore();
}

/** De noten in de potten, elk rond (0, 0) en zo'n 12 breed. */
export const NOTEN = {
  walnoot(p) {
    p.vorm("#c79a63", (c) => c.ellipse(0, 0, 6.4, 5.8, 0, 0, ROND), { diep: 0.3 });
    p.lijn("#8f6636", 0.8, [[0, -5.4], [0.5, -2], [-0.4, 1.6], [0, 5.4]]);
    for (const d of [-1, 1]) for (const [a, b] of [[[1.6, -4], [4.2, -2.4]], [[1.8, -0.8], [5, 0.2]], [[1.4, 2.4], [4, 3.2]]]) p.lijn("rgba(125, 85, 40, 0.7)", 0.6, [[a[0] * d, a[1]], [b[0] * d, b[1]]]);
  },
  hazelnoot(p) {
    p.vorm("#a8682f", (c) => { c.moveTo(0, -6); c.quadraticCurveTo(6.6, -3.4, 5.8, 1.8); c.quadraticCurveTo(3.6, 5.6, 0, 5.6); c.quadraticCurveTo(-3.6, 5.6, -5.8, 1.8); c.quadraticCurveTo(-6.6, -3.4, 0, -6); }, { diep: 0.3 });
    p.vorm("#dcbd8c", (c) => { c.moveTo(-5.4, 2.4); c.quadraticCurveTo(0, 0.6, 5.4, 2.4); c.quadraticCurveTo(3.4, 5.6, 0, 5.6); c.quadraticCurveTo(-3.4, 5.6, -5.4, 2.4); }, { diep: 0, rand: 0 });
  },
  amandel(p) {
    p.vorm("#b9743c", (c) => { c.moveTo(0, -6.8); c.quadraticCurveTo(5.4, -1.6, 4.2, 3); c.quadraticCurveTo(2.6, 6.2, 0, 6.2); c.quadraticCurveTo(-2.6, 6.2, -4.2, 3); c.quadraticCurveTo(-5.4, -1.6, 0, -6.8); }, { diep: 0.3 });
    for (const x of [-1.9, 0, 1.9]) p.lijn("rgba(110, 60, 25, 0.55)", 0.5, [[x * 0.4, -4.4], [x, 0.6], [x * 0.8, 4.4]]);
  },
  pinda(p) {
    p.vorm("#dcb273", (c) => { c.moveTo(-1.8, 0); c.bezierCurveTo(-5.4, -1.4, -4.6, -7, 0, -7); c.bezierCurveTo(4.6, -7, 5.4, -1.4, 2.4, 0); c.bezierCurveTo(6, 1.4, 5, 7, 0, 7); c.bezierCurveTo(-5, 7, -6, 1.4, -1.8, 0); }, { diep: 0.3 });
    for (const y of [-4.6, -2.4, 2.4, 4.6]) p.lijn("rgba(150, 105, 50, 0.6)", 0.5, [[-2.4, y], [2.4, y]]);
    for (const x of [-1.2, 1.2]) p.lijn("rgba(150, 105, 50, 0.5)", 0.5, [[x, -5.8], [x, -1.4]]);
  },
  cashew(p) {
    p.vorm("#ecd3a2", (c) => { c.moveTo(-5.4, -3.6); c.bezierCurveTo(-4.6, 6.6, 6, 7, 6.4, -1.4); c.bezierCurveTo(6.4, -4.4, 2.8, -4.4, 2.4, -1.6); c.bezierCurveTo(1.8, 1.6, -1.4, 0.8, -1.8, -3.2); c.bezierCurveTo(-2.2, -6, -5.4, -6, -5.4, -3.6); }, { diep: 0.3 });
  },
  kastanje(p) {
    p.vorm("#6b2f18", (c) => { c.moveTo(0, -5.4); c.bezierCurveTo(7.6, -5.4, 7.6, 5, 0, 5.6); c.bezierCurveTo(-7.6, 5, -7.6, -5.4, 0, -5.4); }, { diep: 0.3 });
    p.vorm("#d9b98d", (c) => c.ellipse(0.4, 3.4, 3.8, 1.9, 0, 0, ROND), { diep: 0, rand: 0 });
    p.lijn("rgba(255, 235, 215, 0.5)", 1, [[-3.6, -2.2], [-1.6, -3.6]]);
  },
};
