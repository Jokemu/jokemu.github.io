// De papieren figuren van het Zwengelwerk. Maten in millimeters: zo groot worden ze ook als je ze uitprint.
// Elke tekening staat met zijn voet op y = 0, van x = 0 tot `breed`. De stok zit onderaan in het midden.
// Een nieuw figuur erbij? Regel erbij in FIGUREN is genoeg, dan staat hij ook in de la.

import { katMetBles, kattenkop } from "../katten.js?v=2";
import { auto } from "../gebouwen.js?v=10";

const ROND = Math.PI * 2;
const oog = (p, x, y, r = 1.3) => { p.bol("#1f1b22", x, y, r, { diep: 0, rand: 0 }); p.bol("#ffffff", x + r * 0.35, y - r * 0.4, r * 0.34, { diep: 0, rand: 0 }); };
const streep = (p, kleur, dikte, ...punten) => p.lijn(kleur, dikte, punten);
const boogje = (p, kleur, dikte, x, y, r, van, tot) => { const { c } = p; c.strokeStyle = kleur; c.lineWidth = dikte; c.lineCap = "round"; c.beginPath(); c.arc(x, y, r, van, tot); c.stroke(); };
const verplaats = (p, x, y, hoek, teken) => { const { c } = p; c.save(); c.translate(x, y); c.rotate(hoek); teken(c); c.restore(); };

function kip(p, { lijf = "#f6ecd8", schaduw = "#e3d2ae", staart = "#d3bd92", dicht = false } = {}) {
  p.vorm(staart, (c) => { c.moveTo(9, -17); c.quadraticCurveTo(-1, -23, 1, -35); c.quadraticCurveTo(6, -32, 8, -30); c.quadraticCurveTo(7, -36, 11, -37); c.quadraticCurveTo(14, -29, 17, -24); c.closePath(); }, { diep: 0.6 });
  for (const x of [20, 26]) { streep(p, "#e2a13a", 1.7, [x, -5], [x, -0.8]); streep(p, "#e2a13a", 1.4, [x - 2.6, -0.8], [x + 3, -0.8]); }
  p.vorm(lijf, (c) => { c.moveTo(6, -19); c.quadraticCurveTo(7, -4, 22, -4); c.quadraticCurveTo(38, -4, 38, -20); c.quadraticCurveTo(38, -26, 36, -34); c.quadraticCurveTo(34, -41, 29, -40); c.quadraticCurveTo(24, -39, 24, -31); c.quadraticCurveTo(22, -23, 6, -19); }, { diep: 0.9 });
  p.vorm(schaduw, (c) => { c.moveTo(12, -17.5); c.quadraticCurveTo(20, -21, 27, -17); c.quadraticCurveTo(26, -8, 18, -8.6); c.quadraticCurveTo(12, -9.6, 12, -17.5); }, { diep: 0.6 });
  p.vorm("#cf4632", (c) => { c.moveTo(25, -38.4); c.quadraticCurveTo(24, -44, 27, -43); c.quadraticCurveTo(28.4, -47, 30.6, -43.4); c.quadraticCurveTo(34, -46, 33.6, -39.6); c.closePath(); }, { diep: 0.5 });
  p.vorm("#cf4632", (c) => { c.moveTo(35.6, -30.6); c.quadraticCurveTo(39.6, -29, 37.6, -24.6); c.quadraticCurveTo(34.4, -25, 35.6, -30.6); }, { diep: 0.4 });
  p.veel("#e8a63a", [[35.4, -35.6], [43, -32.4], [35.6, -30.4]], { diep: 0.4 });
  if (dicht) boogje(p, "#1f1b22", 1.1, 31.6, -35.6, 1.7, 0.2, Math.PI - 0.2);
  else oog(p, 31.6, -35.2, 1.35);
}

function haan(p) {
  p.vorm("#2d5d56", (c) => { c.moveTo(12, -16); c.bezierCurveTo(-4, -18, -3, -38, 8, -42); c.bezierCurveTo(5, -34, 8, -30, 12, -28); c.bezierCurveTo(9, -36, 12, -41, 17, -42); c.bezierCurveTo(14, -34, 16, -28, 21, -23); c.closePath(); }, { diep: 0.7 });
  p.vorm("#c2542f", (c) => { c.moveTo(11, -16); c.bezierCurveTo(4, -24, 6, -34, 11, -35); c.bezierCurveTo(10, -28, 14, -24, 20, -22); c.closePath(); }, { diep: 0.5 });
  for (const x of [22, 28]) { streep(p, "#e2a13a", 1.8, [x, -8], [x, -0.8]); streep(p, "#e2a13a", 1.4, [x - 3, -0.8], [x + 3, -0.8]); }
  p.vorm("#8e3b26", (c) => { c.moveTo(9, -19); c.quadraticCurveTo(12, -6, 25, -6.6); c.quadraticCurveTo(37, -8, 36, -24); c.lineTo(35, -40); c.quadraticCurveTo(29, -46, 25, -40); c.quadraticCurveTo(24, -25, 9, -19); }, { diep: 0.9 });
  p.vorm("#d98a34", (c) => { c.moveTo(24.6, -41); c.quadraticCurveTo(20, -29, 24, -21); c.lineTo(27, -24); c.lineTo(29, -20); c.lineTo(32, -24); c.lineTo(35, -21); c.quadraticCurveTo(38, -32, 35.6, -41); c.closePath(); }, { diep: 0.6 });
  p.vorm("#5d2a1f", (c) => { c.moveTo(14, -18); c.quadraticCurveTo(22, -21, 29, -16); c.quadraticCurveTo(26, -9, 20, -9.6); c.quadraticCurveTo(14, -11, 14, -18); }, { diep: 0.5 });
  p.vorm("#cf3f2e", (c) => { c.moveTo(24.4, -42); c.quadraticCurveTo(22, -50, 26, -48); c.quadraticCurveTo(27, -54, 30, -49); c.quadraticCurveTo(34, -53, 34, -47); c.quadraticCurveTo(38, -47, 35, -41); c.closePath(); }, { diep: 0.5 });
  p.vorm("#cf3f2e", (c) => { c.moveTo(35, -34); c.quadraticCurveTo(40, -31, 37, -25); c.quadraticCurveTo(33.4, -27, 35, -34); }, { diep: 0.4 });
  p.veel("#e8b445", [[35, -41.6], [42.6, -39.4], [36, -38.2]], { diep: 0.4 });
  p.veel("#d99c2e", [[35.4, -37.6], [41, -35.4], [35, -35.2]], { diep: 0.3 });
  oog(p, 31.4, -40.6, 1.3);
}

function ei(p) {
  p.vorm("#f4e4cc", (c) => { c.moveTo(1, -9); c.bezierCurveTo(1, -18, 6, -25, 10, -25); c.bezierCurveTo(14, -25, 19, -18, 19, -9); c.bezierCurveTo(19, -2, 15, 0, 10, 0); c.bezierCurveTo(5, 0, 1, -2, 1, -9); }, { diep: 0.9 });
  for (const [x, y, r] of [[6, -14, 0.8], [12, -19, 0.6], [14, -11, 0.9], [8, -6, 0.6], [10, -22, 0.5], [15.6, -6, 0.6]]) p.bol("#c9a77c", x, y, r, { diep: 0, rand: 0 });
}

function kuiken(p) {
  for (const x of [11, 16]) { streep(p, "#e08a2c", 1.3, [x, -4], [x, -0.7]); streep(p, "#e08a2c", 1.1, [x - 2, -0.7], [x + 2, -0.7]); }
  p.vorm("#f3c944", (c) => c.ellipse(13, -10, 9.4, 7.6, 0, 0, ROND), { diep: 0.8 });
  p.bol("#f7d55e", 15, -20, 6.8, { diep: 0.7 });
  p.vorm("#e0b02f", (c) => { c.moveTo(6, -13); c.quadraticCurveTo(12, -14, 14, -10); c.quadraticCurveTo(10, -5, 6, -8); c.closePath(); }, { diep: 0.4 });
  p.veel("#e08a2c", [[20.6, -21.6], [25.4, -19.4], [20.6, -17.8]], { diep: 0.3 });
  streep(p, "#e0b02f", 1, [14, -26], [13, -29.4]); streep(p, "#e0b02f", 1, [15.6, -26.4], [16.6, -29.6]);
  oog(p, 17, -20.8, 1.2);
}

function katZit(p) { verplaats(p, 17, 0, 0, (c) => { c.scale(1.05, 1.05); katMetBles(p, c); }); }

/** Mila die ergens overheen kijkt: alleen de kop en twee witte pootjes. */
function katKop(p) {
  p.vorm("#7d6c5c", (c) => { c.moveTo(4, 0); c.quadraticCurveTo(4, -14, 17, -15); c.quadraticCurveTo(30, -14, 30, 0); c.closePath(); }, { diep: 0.7 });
  verplaats(p, 17, -18, 0, (c) => { c.scale(1.18, 1.18); kattenkop(p, c, false); });
  for (const x of [5, 22]) p.blok("#f8f3ea", x, -5.4, 7, 5.6, { rond: 2.6, diep: 0.5 });
}

function poot(p) {
  p.vorm("#7d6c5c", (c) => { c.moveTo(3, 0); c.lineTo(3, -30); c.quadraticCurveTo(3, -40, 10, -40); c.quadraticCurveTo(17, -40, 17, -30); c.lineTo(17, 0); c.closePath(); }, { diep: 0.8 });
  for (const y of [-8, -14, -20]) streep(p, "#3d342e", 1.8, [3.6, y], [9, y - 1.6]);
  p.vorm("#f8f3ea", (c) => { c.moveTo(2.4, -26); c.quadraticCurveTo(10, -29, 17.6, -26); c.lineTo(18, -34); c.quadraticCurveTo(17, -42, 10, -42); c.quadraticCurveTo(3, -42, 2, -34); c.closePath(); }, { diep: 0.5 });
  for (const [x, y] of [[5.6, -37], [10, -38.6], [14.4, -37]]) p.vorm("#e3a59a", (c) => c.ellipse(x, y, 1.5, 1.9, 0, 0, ROND), { diep: 0, rand: 0 });
  p.vorm("#e3a59a", (c) => c.ellipse(10, -31.6, 3.4, 2.5, 0, 0, ROND), { diep: 0, rand: 0 });
}

function hond(p) {
  streep(p, "#a8683a", 3, [6, -14], [1.6, -24]);
  for (const x of [11, 16, 30, 35]) p.blok(x === 16 || x === 30 ? "#9a5d32" : "#b87545", x, -11, 4.4, 11, { rond: 1.6, diep: 0.5 });
  p.vorm("#b87545", (c) => { c.moveTo(6, -12); c.quadraticCurveTo(4, -23, 16, -23); c.lineTo(33, -24); c.quadraticCurveTo(42, -23, 40, -9); c.quadraticCurveTo(24, -7, 8, -8); c.closePath(); }, { diep: 0.8 });
  p.vorm("#c78553", (c) => { c.moveTo(31, -22); c.lineTo(31, -36); c.quadraticCurveTo(33, -42, 40, -41); c.quadraticCurveTo(45, -40, 46, -35); c.lineTo(53, -32.4); c.quadraticCurveTo(55, -28, 50, -27); c.lineTo(43, -26); c.lineTo(41, -18); c.closePath(); }, { diep: 0.8 });
  p.vorm("#7e4825", (c) => { c.moveTo(33, -40); c.quadraticCurveTo(25, -38, 26, -26); c.quadraticCurveTo(29, -22, 32, -26); c.quadraticCurveTo(37, -32, 38, -40); c.closePath(); }, { diep: 0.6 });
  p.vorm("#231d22", (c) => c.ellipse(53, -32, 2.3, 1.8, 0, 0, ROND), { diep: 0.2 });
  p.blok("#c8352b", 31, -23, 10.6, 2.8, { diep: 0.4, rond: 1 });
  p.bol("#e3b54a", 37, -19, 1.7, { diep: 0.3 });
  oog(p, 43, -36.4, 1.4);
}

function koe(p) {
  for (const x of [9, 15, 36, 42]) { p.blok(x === 15 || x === 36 ? "#d8d0c2" : "#f3ede1", x, -12, 4.6, 12, { diep: 0.4 }); p.blok("#3a3030", x, -2.6, 4.6, 2.6, { diep: 0, rand: 0 }); }
  streep(p, "#e9e2d4", 1.6, [6, -30], [2.4, -14]); p.bol("#2f2a2e", 2.4, -13, 1.8, { diep: 0.2 });
  const lijf = (c) => { c.moveTo(6, -33); c.lineTo(46, -33); c.quadraticCurveTo(50, -22, 46, -11); c.lineTo(9, -11); c.quadraticCurveTo(3, -20, 6, -33); };
  p.vorm("#f6f1e7", lijf, { diep: 0.9 });
  const { c } = p; c.save(); c.beginPath(); lijf(c); c.clip();
  p.vorm("#2f2a2e", (q) => { q.ellipse(17, -30, 9, 7.4, 0.3, 0, ROND); q.moveTo(46, -14); q.ellipse(38, -15, 8, 6, -0.4, 0, ROND); q.moveTo(10, -13); q.ellipse(6, -14, 5, 4, 0, 0, ROND); }, { diep: 0, rand: 0 }); c.restore();
  p.vorm("#e9a7a0", (q) => q.ellipse(27, -10.4, 5, 3, 0, 0, ROND), { diep: 0.3 });
  p.vorm("#f6f1e7", (q) => { q.moveTo(43, -42); q.quadraticCurveTo(52, -45, 57, -40); q.lineTo(60, -28); q.quadraticCurveTo(56, -22, 50, -23); q.quadraticCurveTo(44, -28, 43, -42); }, { diep: 0.8 });
  p.vorm("#2f2a2e", (q) => { q.moveTo(43.4, -41); q.quadraticCurveTo(48, -43.6, 51, -41.6); q.quadraticCurveTo(50, -34, 45.4, -32); q.closePath(); }, { diep: 0, rand: 0 });
  p.vorm("#e9a7a0", (q) => q.ellipse(56, -25.6, 5.4, 4, 0.1, 0, ROND), { diep: 0.4 });
  for (const x of [54.4, 58]) p.bol("#a5635f", x, -26, 0.8, { diep: 0, rand: 0 });
  p.vorm("#2f2a2e", (q) => { q.moveTo(43, -41); q.quadraticCurveTo(36, -43, 36, -37.6); q.quadraticCurveTo(41, -36, 44, -38.6); q.closePath(); }, { diep: 0.4 });
  streep(p, "#e2d3ae", 2, [46, -43], [45, -47.4]); streep(p, "#e2d3ae", 2, [53, -43], [55, -47]);
  oog(p, 53.6, -36.4, 1.4); p.blok("#e8b53f", 38, -36, 3.4, 4, { diep: 0.3 });
}

function schaap(p) {
  for (const x of [13, 18, 30, 35]) p.blok("#3a3238", x, -10, 3.4, 10, { diep: 0.4 });
  p.vorm("#f5f0e6", (c) => { for (const [x, y, r] of [[13, -20, 8], [21, -26, 8.6], [31, -26, 8.4], [38, -19, 8], [30, -14, 8.6], [19, -13, 8.6], [25, -20, 10]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, ROND); } }, { diep: 0.9, rand: 0 });
  p.vorm("#3a3238", (c) => { c.moveTo(38, -29); c.quadraticCurveTo(44, -33, 49, -28); c.quadraticCurveTo(52, -18, 48, -16); c.quadraticCurveTo(42, -16, 38, -29); }, { diep: 0.7 });
  p.vorm("#3a3238", (c) => c.ellipse(37, -27, 4, 2, 0.5, 0, ROND), { diep: 0.4 });
  p.bol("#f5f0e6", 41, -31, 4, { diep: 0.4 }); oog(p, 45.4, -25.4, 1.3);
}

function eend(p) {
  p.vorm("#f2c230", (c) => { c.moveTo(2, -15); c.quadraticCurveTo(8, -11, 13, -14); c.quadraticCurveTo(20, -19, 25, -14); c.quadraticCurveTo(34, -13, 32, -4); c.quadraticCurveTo(29, 0, 18, 0); c.quadraticCurveTo(4, 0, 2, -15); }, { diep: 0.9 });
  p.bol("#f7cf45", 26, -21, 8, { diep: 0.7 });
  p.vorm("#dba51f", (c) => { c.moveTo(9, -10); c.quadraticCurveTo(17, -13, 22, -8); c.quadraticCurveTo(17, -2, 11, -4); c.closePath(); }, { diep: 0.4 });
  p.vorm("#e27a2a", (c) => { c.moveTo(32.4, -23); c.quadraticCurveTo(38, -23, 39.6, -20.4); c.quadraticCurveTo(37, -17, 32.4, -18); c.closePath(); }, { diep: 0.4 }); oog(p, 28.6, -23, 1.5);
}

function vogel(p) {
  p.veel("#3f6fa8", [[4, -17], [-1, -24], [10, -20]], { diep: 0.4 });
  p.vorm("#4f84c2", (c) => { c.moveTo(4, -18); c.quadraticCurveTo(14, -6, 28, -9); c.quadraticCurveTo(37, -12, 36, -20); c.quadraticCurveTo(34, -26, 27, -24); c.quadraticCurveTo(18, -18, 4, -18); }, { diep: 0.8 });
  p.vorm("#f2ddb8", (c) => { c.moveTo(16, -12); c.quadraticCurveTo(24, -7, 31, -11); c.quadraticCurveTo(34, -15, 32, -17); c.quadraticCurveTo(24, -11, 16, -12); }, { diep: 0, rand: 0 });
  p.vorm("#35608f", (c) => { c.moveTo(14, -17); c.quadraticCurveTo(10, -32, 3, -36); c.quadraticCurveTo(18, -36, 26, -18); c.closePath(); }, { diep: 0.7 });
  p.veel("#e8a63a", [[35.6, -21], [41, -18.6], [35.4, -17.4]], { diep: 0.3 }); oog(p, 31.4, -20.4, 1.2);
}

function spook(p) {
  p.vorm("#f4f2f7", (c) => { c.moveTo(2, 0); c.lineTo(2, -24); c.bezierCurveTo(2, -46, 32, -46, 32, -24); c.lineTo(32, 0); c.quadraticCurveTo(28, -6, 24.6, 0); c.quadraticCurveTo(20.8, -6, 17, 0); c.quadraticCurveTo(13, -6, 9.4, 0); c.quadraticCurveTo(6, -6, 2, 0); }, { diep: 0.9 });
  for (const x of [11.6, 22.4]) p.vorm("#2b2733", (c) => c.ellipse(x, -26, 2.3, 3.4, 0, 0, ROND), { diep: 0, rand: 0 });
  p.vorm("#2b2733", (c) => c.ellipse(17, -17.4, 2.6, 3.4, 0, 0, ROND), { diep: 0, rand: 0 });
  for (const x of [8.6, 25.4]) p.vorm("#f0b9c4", (c) => c.ellipse(x, -20.6, 2.2, 1.3, 0, 0, ROND), { diep: 0, rand: 0 });
}

function zon(p) {
  const { c } = p;
  p.vorm("#eda52b", (q) => { for (let i = 0; i < 24; i++) { const [a, r] = [(i / 24) * ROND, i % 2 ? 14.6 : 21]; q[i ? "lineTo" : "moveTo"](21 + Math.cos(a) * r, -21 + Math.sin(a) * r); } q.closePath(); }, { diep: 0.7 });
  p.bol("#f8ce4f", 21, -21, 13.4, { diep: 0.6 });
  for (const x of [16.4, 25.6]) boogje(p, "#7a4a12", 1.3, x, -22, 2.2, Math.PI + 0.3, ROND - 0.3);
  boogje(p, "#7a4a12", 1.3, 21, -19, 5, 0.4, Math.PI - 0.4);
  c.globalAlpha = 0.5; for (const x of [13, 29]) p.bol("#ee8d4a", x, -18, 2, { diep: 0, rand: 0 }); c.globalAlpha = 1;
}
function maan(p) {
  p.vorm("#f3e7c4", (c) => { c.arc(18, -18, 17, 0.62, ROND - 0.62); c.arc(26, -18, 11.6, ROND - 1.02, 1.02, true); c.closePath(); }, { diep: 0.8 });
  for (const [x, y, r] of [[7, -23, 2], [9, -11, 1.5], [14, -29, 1.4]]) p.bol("#ddcda0", x, y, r, { diep: 0, rand: 0 });
  boogje(p, "#8d7a4a", 1.1, 11.4, -19, 1.8, 0.2, Math.PI - 0.2);
}
function wolk(p) {
  p.vorm("#f7f8fb", (c) => { for (const [x, y, r] of [[11, -9, 9], [22, -14, 12], [35, -11, 9.6], [44, -7, 6.6]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, ROND); } c.rect(10, -10, 34, 9.6); }, { diep: 0.9, rand: 0 });
}
const regenwolk = (p) => {
  for (const [x, y] of [[13, -5], [20, -1], [27, -6], [34, -2], [41, -6]]) p.vorm("#5f93c4", (c) => { c.moveTo(x, y - 6); c.quadraticCurveTo(x + 2.6, y - 1, x, y); c.quadraticCurveTo(x - 2.6, y - 1, x, y - 6); }, { diep: 0.3 });
  p.vorm("#8a93a8", (c) => { for (const [x, y, r] of [[13, -21, 9], [24, -26, 11.4], [37, -23, 9.4], [45, -19, 6]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, ROND); } c.rect(12, -22, 34, 9.4); }, { diep: 0.9, rand: 0 });
};
function ster(p) {
  p.vorm("#f6cf57", (c) => { for (let i = 0; i < 10; i++) { const [a, r] = [(i / 10) * ROND - Math.PI / 2, i % 2 ? 7 : 16]; c[i ? "lineTo" : "moveTo"](16 + Math.cos(a) * r, -15 + Math.sin(a) * r); } c.closePath(); }, { diep: 0.8 });
}

function boom(p) {
  p.veel("#7d5637", [[17.4, 0], [18.6, -20], [23.4, -20], [24.8, 0]], { diep: 0.6 });
  p.vorm("#5c8f57", (c) => { for (const [x, y, r] of [[12, -26, 11], [30, -27, 11], [21, -38, 13], [21, -26, 12]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, ROND); } }, { diep: 0.9, rand: 0 });
  p.vorm("#74a869", (c) => { for (const [x, y, r] of [[13, -31, 6], [24, -43, 6.6], [31, -31, 5]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, ROND); } }, { diep: 0, rand: 0 });
  for (const [x, y] of [[10, -23], [26, -32], [33, -24], [18, -40]]) p.bol("#cf4632", x, y, 2.1, { diep: 0.3 });
}
function cactus(p) {
  p.veel("#b8623d", [[9, 0], [7, -11], [27, -11], [25, 0]], { diep: 0.7 }); p.blok("#cb7449", 5.6, -13.4, 22.8, 4, { diep: 0.5, rond: 1 });
  p.vorm("#4f8a5c", (c) => { c.roundRect(12.4, -45, 9.6, 33, 4.8); }, { diep: 0.7 });
  p.lijn("#4f8a5c", 6, [[13, -25], [5.4, -27], [5, -35]], { diep: 0.5 }); p.lijn("#4f8a5c", 5.6, [[21, -29], [29, -31], [29.6, -38]], { diep: 0.5 });
  const { c } = p; c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 0.7; c.beginPath(); for (const [x, y] of [[15, -40], [19, -36], [15, -32], [19, -26], [15.6, -20], [5, -31], [29.6, -35]]) { c.moveTo(x - 1.2, y - 1); c.lineTo(x + 1.2, y + 1); c.moveTo(x + 1.2, y - 1); c.lineTo(x - 1.2, y + 1); } c.stroke();
  p.bol("#e46a86", 17.4, -46, 3.2, { diep: 0.4 }); p.bol("#f7d55e", 17.4, -46, 1.1, { diep: 0, rand: 0 });
}

const BROOD = (p, x, y, s = 1) => {
  p.vorm("#a9672e", (c) => { c.moveTo(x, y); c.lineTo(x, y - 15 * s); c.bezierCurveTo(x - 5 * s, y - 25 * s, x + 11 * s, y - 27 * s, x + 12 * s, y - 24 * s); c.bezierCurveTo(x + 13 * s, y - 27 * s, x + 29 * s, y - 25 * s, x + 24 * s, y - 15 * s); c.lineTo(x + 24 * s, y); c.closePath(); }, { diep: 0.8 });
  p.vorm("#e2ab62", (c) => { c.moveTo(x + 2.4 * s, y - 2 * s); c.lineTo(x + 2.4 * s, y - 15 * s); c.bezierCurveTo(x - 1 * s, y - 22 * s, x + 11 * s, y - 24 * s, x + 12 * s, y - 21.6 * s); c.bezierCurveTo(x + 13 * s, y - 24 * s, x + 25 * s, y - 22 * s, x + 21.6 * s, y - 15 * s); c.lineTo(x + 21.6 * s, y - 2 * s); c.closePath(); }, { diep: 0, rand: 0 });
};
function tosti(p) {
  BROOD(p, 5, -1.4, 1);
  p.vorm("#f3c13d", (c) => { c.moveTo(1, -7); c.lineTo(29, -8); c.lineTo(28, -3.6); c.quadraticCurveTo(25, 1.6, 22, -2.6); c.quadraticCurveTo(17, -1.6, 14, -3); c.quadraticCurveTo(11, 3.6, 8.6, -2.6); c.closePath(); }, { diep: 0.5 });
  const { c } = p; c.strokeStyle = "rgba(122, 66, 22, 0.55)"; c.lineWidth = 1.7; c.lineCap = "round"; c.beginPath(); for (const x of [10, 15, 20]) { c.moveTo(x, -19); c.lineTo(x + 3, -11.4); } c.stroke();
}
function rooster(p) {
  p.blok("#c5473c", 3, -29, 44, 25, { rond: 7, diep: 1 }); p.blok("#a5382f", 3, -10, 44, 6, { rond: 3, diep: 0, rand: 0 });
  p.blok("#e9e4da", 9, -30.4, 32, 3, { rond: 1.4, diep: 0.4 });
  for (const x of [9, 36]) p.blok("#3a3238", x, -4.4, 5, 4.4, { diep: 0.3 });
  p.blok("#3a3238", 46, -23, 5, 3.4, { rond: 1.4, diep: 0.5 }); p.bol("#f0e9dc", 25, -17, 4.2, { diep: 0.4 }); streep(p, "#3a3238", 1.2, [25, -17], [27.4, -19.4]);
}
function koffie(p) {
  boogje(p, "#e9e4da", 3.4, 31, -13, 6.6, -1.4, 1.5);
  p.vorm("#f2ede2", (c) => { c.moveTo(4, -24); c.lineTo(32, -24); c.lineTo(30, -3); c.quadraticCurveTo(29, 0, 26, 0); c.lineTo(10, 0); c.quadraticCurveTo(7, 0, 6, -3); c.closePath(); }, { diep: 0.9 });
  p.vorm("#5a3825", (c) => c.ellipse(18, -24, 14, 2.4, 0, 0, ROND), { diep: 0, rand: 0 }); p.blok("#2f6bb2", 5, -15.4, 26, 3.6, { diep: 0, rand: 0 });
  for (const x of [13, 21]) { const { c } = p; c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, -29); c.bezierCurveTo(x - 4, -34, x + 4, -36, x, -42); c.stroke(); }
}

function monteur(p) {
  p.vorm("#2f5f93", (c) => { c.moveTo(3, 0); c.quadraticCurveTo(3, -17, 17, -18); c.quadraticCurveTo(31, -17, 31, 0); c.closePath(); }, { diep: 0.8 });
  p.blok("#e8b53f", 13, -10, 8, 6, { diep: 0.3 });
  p.blok("#e4ac8a", 13.6, -21, 7, 6, { diep: 0, rand: 0 });
  p.vorm("#eebf9c", (c) => { c.moveTo(7, -31); c.quadraticCurveTo(7, -18.6, 17, -18.4); c.quadraticCurveTo(27, -18.6, 27, -31); c.closePath(); }, { diep: 0.6 });
  p.vorm("#6b4a33", (c) => { c.moveTo(9, -24.6); c.quadraticCurveTo(17, -28, 25, -24.6); c.quadraticCurveTo(25, -17.6, 17, -17.4); c.quadraticCurveTo(9, -17.6, 9, -24.6); }, { diep: 0.4 });
  p.vorm("#c8352b", (c) => { c.moveTo(6, -30); c.quadraticCurveTo(6, -42, 17, -42); c.quadraticCurveTo(28, -42, 28, -30); c.closePath(); }, { diep: 0.7 }); p.blok("#a3291f", 4.6, -31.6, 19, 3.2, { rond: 1.6, diep: 0.5 });
  oog(p, 13, -27, 1.2); oog(p, 21, -27, 1.2); boogje(p, "#f5efe4", 1.2, 17, -23.4, 2.6, 0.2, Math.PI - 0.2);
}
function boer(p) {
  p.vorm("#7a5a92", (c) => { c.moveTo(3, 0); c.quadraticCurveTo(3, -17, 17, -18); c.quadraticCurveTo(31, -17, 31, 0); c.closePath(); }, { diep: 0.8 });
  for (const x of [9, 21]) p.blok("#3f5f8d", x, -16, 3.4, 16, { diep: 0.3 });
  p.vorm("#efc09d", (c) => c.ellipse(17, -26, 9.6, 9.6, 0, 0, ROND), { diep: 0.6 });
  p.bol("#dd9a80", 17, -24.4, 2.4, { diep: 0.2 }); oog(p, 13, -27.6, 1.2); oog(p, 21, -27.6, 1.2);
  p.vorm("#e2bd66", (c) => { c.moveTo(1, -32); c.quadraticCurveTo(17, -37, 33, -32); c.quadraticCurveTo(17, -28.6, 1, -32); }, { diep: 0.6 });
  p.vorm("#d4aa4d", (c) => { c.moveTo(8.6, -33); c.quadraticCurveTo(9, -43, 17, -43); c.quadraticCurveTo(25, -43, 25.4, -33); c.quadraticCurveTo(17, -35.4, 8.6, -33); }, { diep: 0.5 });
  boogje(p, "#8d4a3a", 1.2, 17, -21.6, 3, 0.3, Math.PI - 0.3);
}

function hamer(p) {
  p.blok("#b98a55", 14, -3.2, 40, 4.4, { rond: 2, diep: 0.6 }); p.blok("#6b7079", 46, -11, 11, 20, { rond: 2.4, diep: 0.8 }); p.blok("#8b9099", 46, -11, 11, 4, { rond: 2, diep: 0, rand: 0 });
}
function bel(p) {
  p.blok("#6b4a33", 18, -44, 4, 8, { diep: 0.5 }); p.bol("#a87a2c", 20, -5, 3.4, { diep: 0.4 });
  p.vorm("#dcae45", (c) => { c.moveTo(4, -7); c.quadraticCurveTo(9, -11, 9, -22); c.quadraticCurveTo(9, -37, 20, -37); c.quadraticCurveTo(31, -37, 31, -22); c.quadraticCurveTo(31, -11, 36, -7); c.closePath(); }, { diep: 0.9 }); p.blok("#c08f2d", 7, -14, 26, 2.4, { diep: 0, rand: 0 });
  p.vorm("rgba(255,255,255,0.4)", (c) => c.ellipse(14.6, -26, 1.8, 6, 0.1, 0, ROND), { diep: 0, rand: 0 });
}
function slagboom(p) {
  p.blok("#f3eee2", 0, -5, 78, 5.4, { rond: 1.6, diep: 0.7 }); const { c } = p; c.save(); c.beginPath(); c.roundRect(0, -5, 78, 5.4, 1.6); c.clip(); c.fillStyle = "#c8352b"; for (let x = 6; x < 80; x += 20) { c.beginPath(); c.moveTo(x, 1); c.lineTo(x + 4, -6); c.lineTo(x + 14, -6); c.lineTo(x + 10, 1); c.fill(); } c.restore();
  p.bol("#3a3238", 5, -2.4, 3.6, { diep: 0.5 });
}
function deur(p) {
  p.blok("#2f6b58", 0, -46, 26, 46, { diep: 0.9 }); for (const [y, h] of [[-42, 16], [-22, 18]]) p.blok("#27594a", 4, y, 18, h, { diep: 0.2, rand: 0.2 }); p.bol("#e3b54a", 22.4, -22, 1.8, { diep: 0.4 });
}
function vlag(p) {
  p.blok("#8b6a48", 3, -52, 2.6, 52, { diep: 0.6 }); p.bol("#e3b54a", 4.3, -53, 2.2, { diep: 0.3 });
  p.vorm("#c8352b", (c) => { c.moveTo(5.6, -50); c.quadraticCurveTo(18, -54, 26, -49); c.quadraticCurveTo(32, -46, 38, -49); c.lineTo(38, -29); c.quadraticCurveTo(32, -26, 26, -29); c.quadraticCurveTo(18, -34, 5.6, -30); c.closePath(); }, { diep: 0.7 });
}
function rook(p) {
  p.vorm("#b9bac4", (c) => { for (const [x, y, r] of [[12, -8, 8], [24, -12, 10], [34, -8, 7.4], [18, -23, 9], [29, -25, 8], [23, -36, 7]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, ROND); } }, { diep: 0.8, rand: 0 });
  p.vorm("#d2d3da", (c) => { for (const [x, y, r] of [[14, -11, 4], [26, -16, 4.6], [20, -27, 4], [25, -38, 3]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, ROND); } }, { diep: 0, rand: 0 });
}
function muis(p) {
  p.lijn("#d79a96", 1.6, [[6, -4], [1, -7], [3, -13]]);
  p.vorm("#9d97a0", (c) => { c.moveTo(4, 0); c.quadraticCurveTo(4, -14, 17, -14); c.quadraticCurveTo(27, -13, 33, -4); c.quadraticCurveTo(33, 0, 28, 0); c.closePath(); }, { diep: 0.8 });
  p.bol("#8a848e", 20, -14, 5, { diep: 0.5 }); p.bol("#e3a59a", 20, -14, 3, { diep: 0, rand: 0 }); p.bol("#d98a80", 33, -4.4, 1.5, { diep: 0.2 }); oog(p, 26.6, -8, 1.2);
}
function kaas(p) {
  p.vorm("#f2c23c", (c) => { c.moveTo(2, 0); c.lineTo(2, -11); c.lineTo(36, -22); c.lineTo(36, 0); c.closePath(); }, { diep: 0.8 }); p.veel("#f8d868", [[2, -11], [36, -22], [36, -17], [2, -7.4]], { diep: 0, rand: 0 });
  for (const [x, y, r] of [[11, -4, 2.2], [23, -8, 3], [30, -3.6, 1.8], [30, -14, 1.6]]) p.bol("#d79f24", x, y, r, { diep: 0, rand: 0 });
}
const wagen = (p) => { const { c, res } = p; c.save(); c.translate(1, 0); c.scale(0.62, 0.62); p.res = res * 0.62; auto(p); p.res = res; c.restore(); };
/** Een veer met een kop erop. */
function duvel(p) {
  const { c } = p; for (let i = 0; i < 5; i++) { c.strokeStyle = i % 2 ? "#7d828b" : "#9a9fa8"; c.lineWidth = 2.2; c.lineCap = "round"; c.beginPath(); c.ellipse(15, -2.6 - i * 4.2, 7.6 - i * 0.5, 2.3, -0.12, 0, ROND); c.stroke(); }
  p.vorm("#c8352b", (q) => { q.moveTo(3, -32); q.lineTo(-1, -46); q.lineTo(9, -40); q.lineTo(15, -50); q.lineTo(21, -40); q.lineTo(31, -46); q.lineTo(27, -32); q.closePath(); }, { diep: 0.6 });
  for (const [x, y] of [[-1, -46], [15, -50], [31, -46]]) p.bol("#e3b54a", x + (x < 0 ? 1 : x > 30 ? -1 : 0), y, 2.2, { diep: 0.3 });
  p.bol("#f0c39f", 15, -30, 10, { diep: 0.7 }); p.bol("#cf4632", 15, -28.4, 2.6, { diep: 0.3 }); oog(p, 11, -32, 1.5); oog(p, 19, -32, 1.5); boogje(p, "#8d2f28", 1.6, 15, -27.6, 5, 0.3, Math.PI - 0.3);
}

function kist(p) {
  p.blok("#b5542f", 1, -33, 42, 33, { diep: 1 });
  p.blok("#d9a441", 1, -33, 42, 4, { diep: 0.4 }); p.blok("#d9a441", 1, -5, 42, 5, { diep: 0.4 });
  for (const [x, k] of [[8, "#f0d9a8"], [18, "#3f8f8a"], [28, "#f0d9a8"]]) p.veel(k, [[x + 4, -26], [x + 8, -19], [x + 4, -12], [x, -19]], { diep: 0.4 });
  p.blok("#e3b54a", 18, -36, 8, 7, { rond: 1.4, diep: 0.6 }); p.bol("#6b4a1e", 22, -32, 1.2, { diep: 0, rand: 0 });
}

export const FIGUREN = {
  kip: { naam: "Kip", breed: 44, hoog: 47, teken: kip },
  slaapkip: { naam: "Slapende kip", breed: 44, hoog: 47, teken: (p) => kip(p, { dicht: true }), apart: true },
  haan: { naam: "Haan", breed: 44, hoog: 54, teken: haan },
  kuiken: { naam: "Kuiken", breed: 26, hoog: 30, teken: kuiken },
  ei: { naam: "Ei", breed: 20, hoog: 26, teken: ei },
  max: { naam: "Max", breed: 44, hoog: 44, teken: katZit },
  mila: { naam: "Mila", breed: 34, hoog: 38, teken: katKop },
  poot: { naam: "Kattenpoot", breed: 20, hoog: 43, teken: poot },
  hond: { naam: "Hond", breed: 56, hoog: 43, teken: hond },
  muis: { naam: "Muis", breed: 35, hoog: 20, teken: muis },
  koe: { naam: "Koe", breed: 62, hoog: 48, teken: koe },
  schaap: { naam: "Schaap", breed: 52, hoog: 36, teken: schaap },
  eend: { naam: "Badeend", breed: 40, hoog: 30, teken: eend },
  vogel: { naam: "Vogel", breed: 42, hoog: 37, teken: vogel },
  auto: { naam: "De 924", breed: 79, hoog: 26, teken: wagen },
  monteur: { naam: "Monteur", breed: 34, hoog: 43, teken: monteur },
  boer: { naam: "Boer", breed: 34, hoog: 44, teken: boer },
  spook: { naam: "Spook", breed: 34, hoog: 42, teken: spook },
  duvel: { naam: "Duveltje", breed: 31, hoog: 53, teken: duvel },
  zon: { naam: "Zon", breed: 42, hoog: 42, teken: zon },
  maan: { naam: "Maan", breed: 36, hoog: 36, teken: maan },
  ster: { naam: "Ster", breed: 32, hoog: 32, teken: ster },
  wolk: { naam: "Wolk", breed: 52, hoog: 27, teken: wolk },
  regen: { naam: "Regenwolk", breed: 52, hoog: 38, teken: regenwolk },
  rook: { naam: "Rook", breed: 42, hoog: 44, teken: rook },
  boom: { naam: "Appelboom", breed: 42, hoog: 52, teken: boom },
  cactus: { naam: "Cactus", breed: 34, hoog: 50, teken: cactus },
  tosti: { naam: "Tosti", breed: 34, hoog: 27, teken: tosti },
  rooster: { naam: "Broodrooster", breed: 52, hoog: 32, teken: rooster },
  koffie: { naam: "Koffie", breed: 40, hoog: 43, teken: koffie },
  kaas: { naam: "Kaas", breed: 38, hoog: 23, teken: kaas },
  bel: { naam: "Bel", breed: 40, hoog: 45, teken: bel },
  hamer: { naam: "Hamer", breed: 60, hoog: 14, spil: [17, -1], teken: hamer },
  slagboom: { naam: "Slagboom", breed: 80, hoog: 8, spil: [5, -2.4], teken: slagboom },
  deur: { naam: "Deur", breed: 26, hoog: 47, teken: deur },
  vlag: { naam: "Vlag", breed: 40, hoog: 56, teken: vlag },
  kist: { naam: "Kistje", breed: 44, hoog: 34, teken: kist },
};
/** Voor een figuur dat deze versie nog niet kent. */
const ONBEKEND = { naam: "Onbekend figuur", breed: 30, hoog: 36, teken: (p) => { p.blok("#e9dfc8", 1, -36, 28, 36, { rond: 3 }); p.tekst("?", 15, -10, { maat: 24, kleur: "#8a7a5c", dik: 800 }); } };
export const figuur = (naam) => FIGUREN[naam] || ONBEKEND;
