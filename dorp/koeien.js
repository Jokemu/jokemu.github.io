// Elke 1e van de maand dansen er koeien op de kade. Het is geen trend, het is een traditie.
//
// Ze dansen op de maat (één tel is een halve seconde) en wisselen om de acht tellen van pas. Elke maand hebben ze
// iets anders op hun kop. Het kalfje loopt altijd een halve tel achter.

import { klem, toeval, tussen } from "./papier.js?v=4";

const ROND = Math.PI * 2;
const TEL = 500;
const ROZE = "#eba9a4";
const HOORN = "#e4d5b2";
const HOEF = "#3a3034";

/** Vacht, vlekken, en of ze genietend haar ogen dicht heeft. */
const VACHTEN = [
  { vel: "#f7f2e8", vlek: "#2f2a2e", zaad: 1, dicht: false },
  { vel: "#f7f2e8", vlek: "#9a5434", zaad: 2, dicht: true },
  { vel: "#f7f2e8", vlek: "#2f2a2e", zaad: 3, dicht: true },
  { vel: "#c98a5a", vlek: "#f3e4cc", zaad: 4, dicht: false },
  { vel: "#f7f2e8", vlek: "#9a5434", zaad: 5, dicht: false },
];

// ---------------------------------------------------------------------------
// Van papier
// ---------------------------------------------------------------------------

const ROMP = { breed: 34, hoog: 36 };
const KOP = { breed: 44, hoog: 54 };

function romp(p, { vel, vlek, zaad }, kalf) {
  const { c } = p;
  const lijf = (k) => { k.moveTo(11, -33); k.quadraticCurveTo(17, -36, 23, -33); k.bezierCurveTo(27, -26, 31.6, -18, 30.6, -9); k.quadraticCurveTo(28, 0, 17, 0); k.quadraticCurveTo(6, 0, 3.4, -9); k.bezierCurveTo(2.4, -18, 7, -26, 11, -33); k.closePath(); };
  p.vorm(vel, lijf, { diep: 1 });
  const r = toeval(`koe-${zaad}`);
  c.save();
  c.beginPath();
  lijf(c);
  c.clip();
  for (const [x, y] of [[6, -22], [28, -25], [29, -7], [5, -4]]) { const h = r() * ROND; p.vorm(vlek, (k) => { for (let i = 0; i < 8; i++) { const a = h + (i / 8) * ROND; const d = 5.4 + r() * 2.6; if (i) k.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); else k.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } k.closePath(); }, { diep: 0, rand: 0 }); }
  c.restore();
  // Uier
  if (!kalf) {
    for (const x of [13.4, 17, 20.6]) p.blok("#d98f8c", x - 1, -3.4, 2, 4.4, { rond: 1, diep: 0.3, rand: 0.2 });
    p.vorm(ROZE, (k) => k.ellipse(17, -5.6, 6.4, 4.4, 0, 0, ROND), { diep: 0.5 });
  }
  // Halsband met bel
  band(p, "#c8352b", 2.2, 17, 6, -31.6, 2, { diep: 0.3 });
  p.vorm("#e8b53f", (k) => { k.moveTo(15, -29.6); k.lineTo(19, -29.6); k.quadraticCurveTo(20, -26, 21, -24.4); k.lineTo(13, -24.4); k.quadraticCurveTo(14, -26, 15, -29.6); k.closePath(); }, { diep: 0.5 });
  p.bol("#8a5f1c", 17, -24, 1.1, { diep: 0.2 });
}

function kop(p, { vel, vlek, zaad, dicht }, maand) {
  const { c } = p;
  const M = 22;
  for (const k of [-1, 1]) {
    const oor = (b, h) => (q) => q.ellipse(M + k * 14, -19.6, b, h, k * 0.24, 0, ROND);
    p.vorm(k < 0 === (zaad % 2 === 0) ? vlek : vel, oor(6.6, 3.5), { diep: 0.6 });
    p.vorm(ROZE, oor(3.8, 1.7), { diep: 0, rand: 0 });
    p.vorm(HOORN, (q) => { q.moveTo(M + k * 5, -25); q.quadraticCurveTo(M + k * 10.6, -27, M + k * 9.4, -33); q.quadraticCurveTo(M + k * 6, -29, M + k * 2.4, -27.6); q.closePath(); }, { diep: 0.5 });
  }
  const hoofd = (q) => { q.moveTo(M - 8.4, -24); q.quadraticCurveTo(M, -30, M + 8.4, -24); q.quadraticCurveTo(M + 10, -15, M + 9, -8); q.quadraticCurveTo(M, 1, M - 9, -8); q.quadraticCurveTo(M - 10, -15, M - 8.4, -24); q.closePath(); };
  p.vorm(vel, hoofd, { diep: 0.9 });
  c.save();
  c.beginPath();
  hoofd(c);
  c.clip();
  const kant = zaad % 2 ? 1 : -1;
  p.vorm(vlek, (q) => q.ellipse(M + kant * 6.4, -19, 6.6, 8, kant * 0.3, 0, ROND), { diep: 0, rand: 0 });
  c.restore();
  p.vorm(vlek, (q) => { q.moveTo(M - 4, -27.4); q.quadraticCurveTo(M, -31.6, M + 4, -27.4); q.quadraticCurveTo(M + 2, -24.6, M + 1, -22.6); q.quadraticCurveTo(M - 1, -25, M - 2, -23.4); q.closePath(); }, { diep: 0.3 });
  // Ogen
  for (const k of [-1, 1]) {
    const x = M + k * 4.6;
    if (dicht) { c.strokeStyle = k === kant && vlek !== "#f3e4cc" ? "#f7f2e8" : "#231d22"; c.lineWidth = 1; c.lineCap = "round"; c.beginPath(); c.arc(x, -15.4, 2, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { p.vorm("#fffdf6", (q) => q.ellipse(x, -16.2, 2.5, 3, 0, 0, ROND), { diep: 0, rand: 0 }); p.bol("#231d22", x + 0.3, -15.8, 1.6, { diep: 0, rand: 0 }); p.bol("#ffffff", x + 0.9, -16.5, 0.5, { diep: 0, rand: 0 }); }
  }
  // Snuit met een brede lach
  p.vorm(ROZE, (q) => q.ellipse(M, -6.4, 10.6, 6.2, 0, 0, ROND), { diep: 0.6 });
  for (const k of [-1, 1]) p.vorm("#a5635f", (q) => q.ellipse(M + k * 4, -8.6, 1.3, 0.9, k * 0.4, 0, ROND), { diep: 0, rand: 0 });
  c.strokeStyle = "#8f4f4c";
  c.lineWidth = 0.9;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(M - 5, -5.2);
  c.quadraticCurveTo(M, -1.6, M + 5, -5.2);
  c.stroke();
  TOOI[maand](p, M);
}

/** Een bandje dat om de kop heen buigt, van links naar rechts met het midden op (m, y + bol). */
const band = (p, kleur, dik, m, b, y, bol, stijl) => p.lijn(kleur, dik, Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return [m + u * b, y + bol * (1 - u * u)]; }), stijl);

/** Wat ze die maand op hun kop hebben. Een twaalftal, van januari tot december. */
const TOOI = [
  // Januari: feesthoedje
  (p, m) => { p.vorm("#2f7f86", (q) => { q.moveTo(m - 6, -26.6); q.quadraticCurveTo(m, -23.6, m + 6, -26.6); q.lineTo(m + 1, -43); q.closePath(); }, { diep: 0.7 }); for (const [x, y, k] of [[-2.4, -29, "#f0b429"], [2, -32, "#e2574c"], [-0.4, -36, "#f7efe0"]]) p.bol(k, m + x, y, 1.1, { diep: 0, rand: 0 }); for (let i = 0; i < 7; i++) { const h = (i / 7) * ROND; p.vorm(["#f0b429", "#e2574c", "#f7efe0"][i % 3], (q) => q.ellipse(m + 1 + Math.cos(h) * 1.8, -43 + Math.sin(h) * 1.8, 1.9, 0.8, h, 0, ROND), { diep: 0.2 }); } },
  // Februari: gebreide muts
  (p, m) => { p.vorm("#3f6fa8", (q) => { q.moveTo(m - 8.6, -24); q.quadraticCurveTo(m - 8, -38, m, -38); q.quadraticCurveTo(m + 8, -38, m + 8.6, -24); q.closePath(); }, { diep: 0.7 }); for (const x of [-4.6, 0, 4.6]) p.lijn("rgba(255,255,255,0.35)", 0.9, [[m + x, -36 + Math.abs(x) * 0.5], [m + x * 1.3, -26]]); p.blok("#f4f0e6", m - 9.4, -26.4, 18.8, 4, { rond: 2, diep: 0.5 }); p.bol("#f4f0e6", m, -39.4, 3.4, { diep: 0.5 }); },
  // Maart: zuidwester
  (p, m) => { p.vorm("#f2c230", (q) => { q.moveTo(m - 13, -21.4); q.quadraticCurveTo(m, -28, m + 13, -21.4); q.quadraticCurveTo(m + 9, -25, m + 7.6, -28); q.quadraticCurveTo(m + 6, -38, m, -38); q.quadraticCurveTo(m - 6, -38, m - 7.6, -28); q.quadraticCurveTo(m - 9, -25, m - 13, -21.4); q.closePath(); }, { diep: 0.8 }); band(p, "#c9971c", 1, m, 7.6, -27.4, -1.8); p.lijn("rgba(255,255,255,0.5)", 1, [[m - 3.6, -35], [m - 4.6, -31]]); },
  // April: nepneus met bril en snor
  (p, m) => { const { c } = p; c.strokeStyle = "#1d1a1c"; c.lineWidth = 1.3; for (const k of [-1, 1]) { c.beginPath(); c.arc(m + k * 4.9, -16, 4, 0, ROND); c.stroke(); p.lijn("#1d1a1c", 1.8, [[m + k * 2.4, -22.4], [m + k * 7.4, -21.6]], { diep: 0.2 }); } p.vorm("#f0c8a4", (q) => q.ellipse(m, -12, 2.8, 4, 0, 0, ROND), { diep: 0.5 }); for (const k of [-1, 1]) p.vorm("#1d1a1c", (q) => { q.moveTo(m, -9); q.quadraticCurveTo(m + k * 5, -11, m + k * 9, -7.4); q.quadraticCurveTo(m + k * 5, -6.4, m, -7.4); q.closePath(); }, { diep: 0.3 }); },
  // Mei: bloemenkrans
  (p, m) => { band(p, "#5f8f4a", 2, m, 8.6, -24.4, -4, { diep: 0.3 }); for (const [x, y, k] of [[-8.4, -24.6, "#f7f2e8"], [-4.4, -27.4, "#e58fa8"], [0, -28.8, "#f0c33a"], [4.4, -27.4, "#f7f2e8"], [8.4, -24.6, "#b98fd0"]]) { for (let i = 0; i < 5; i++) { const h = (i / 5) * ROND; p.bol(k, m + x + Math.cos(h) * 1.7, y + Math.sin(h) * 1.7, 1.4, { diep: 0.2, rand: 0 }); } p.bol(k === "#f0c33a" ? "#a5602a" : "#f0c33a", m + x, y, 1, { diep: 0, rand: 0 }); } },
  // Juni: zonnebril
  (p, m) => { for (const k of [-1, 1]) { p.vorm("#1d1a1c", (q) => q.roundRect(m + k * 4.9 - 4, -20, 8, 6.4, 2.4), { diep: 0.4 }); p.lijn("rgba(255,255,255,0.6)", 0.9, [[m + k * 4.9 - 2, -18.4], [m + k * 4.9 - 0.4, -16.4]]); } p.lijn("#1d1a1c", 1.4, [[m - 1.6, -18.4], [m + 1.6, -18.4]]); },
  // Juli: duikbril met snorkel
  (p, m) => { p.lijn("#e2574c", 2.2, [[m + 11, -7], [m + 13.4, -12], [m + 13.4, -35]], { diep: 0.4 }); p.blok("#f0b429", m + 12, -38, 2.8, 4.4, { rond: 1, diep: 0.3 }); p.vorm("#2f7fb0", (q) => q.roundRect(m - 9.6, -21.4, 19.2, 9, 4), { diep: 0.5 }); p.vorm("#bfe6ee", (q) => q.roundRect(m - 8, -20, 16, 6.2, 3), { diep: 0, rand: 0 }); for (const k of [-1, 1]) p.bol("#231d22", m + k * 4.2, -16.6, 1.5, { diep: 0, rand: 0 }); p.lijn("rgba(255,255,255,0.9)", 0.9, [[m - 6, -18.6], [m - 3, -18.6]]); },
  // Augustus: strohoed
  (p, m) => { p.vorm("#e3c06c", (q) => q.ellipse(m, -25.6, 15, 3.8, 0, 0, ROND), { diep: 0.7 }); p.vorm("#edd08a", (q) => { q.moveTo(m - 7.6, -26); q.quadraticCurveTo(m - 7, -36, m, -36); q.quadraticCurveTo(m + 7, -36, m + 7.6, -26); q.quadraticCurveTo(m, -24, m - 7.6, -26); q.closePath(); }, { diep: 0.5 }); band(p, "#c8352b", 2.2, m, 7.4, -27.6, 1.6); },
  // September: zweetband
  (p, m) => { for (const [i, k] of ["#c8352b", "#f4f0e6", "#2f6fb0"].entries()) band(p, k, 1.9, m, 8.8 - i * 0.2, -21.4 - i * 1.7, -2.6, { diep: i ? 0 : 0.3 }); },
  // Oktober: heksenhoed
  (p, m) => { p.vorm("#3b2f5a", (q) => q.ellipse(m, -25.4, 14, 3.4, 0, 0, ROND), { diep: 0.7 }); p.vorm("#4a3b70", (q) => { q.moveTo(m - 7, -26); q.quadraticCurveTo(m - 3, -36, m + 1, -42); q.lineTo(m + 8, -44); q.quadraticCurveTo(m + 4, -38, m + 7, -26); q.quadraticCurveTo(m, -24, m - 7, -26); q.closePath(); }, { diep: 0.6 }); band(p, "#e27a2a", 2.4, m, 6.6, -27.6, 1.6); p.blok("#f0c33a", m - 2, -28.6, 4, 3.6, { rond: 0.6, diep: 0.3 }); },
  // November: oorwarmers
  (p, m) => { band(p, "#4f8a6a", 2, m, 13, -21, -12, { diep: 0.4 }); for (const k of [-1, 1]) { p.bol("#e58a3a", m + k * 13, -19, 4.6, { diep: 0.7 }); for (let i = 0; i < 7; i++) { const h = (i / 7) * ROND; p.bol("#eda05c", m + k * 13 + Math.cos(h) * 3, -19 + Math.sin(h) * 3, 1.3, { diep: 0.1, rand: 0 }); } } },
  // December: kerstmuts
  (p, m) => { p.vorm("#c8302f", (q) => { q.moveTo(m - 8, -25); q.quadraticCurveTo(m - 6, -38, m + 3, -40); q.quadraticCurveTo(m + 13, -40, m + 14, -29); q.quadraticCurveTo(m + 9, -35, m + 8, -25); q.closePath(); }, { diep: 0.7 }); p.blok("#fbf7ee", m - 9.4, -27, 18.8, 4.4, { rond: 2.2, diep: 0.5 }); p.bol("#fbf7ee", m + 14, -27.4, 3, { diep: 0.5 }); },
];

// ---------------------------------------------------------------------------
// De dans
// ---------------------------------------------------------------------------

/** Met een tikje erin: snel naar de kant, en daar even blijven. */
const tik = (v) => Math.sign(v) * Math.abs(v) ** 0.6;
const zacht = (v) => v * v * (3 - 2 * v);

/** De vier passen. `b` is de tel binnen de pas (0 tot 8). Hand en voet: [x, y], voor links en rechts. */
const PASSEN = [
  // Wiegen, met allebei de armen naar dezelfde kant
  (b) => { const s = tik(Math.sin(b * Math.PI)); return { x: s * 4.4, op: Math.abs(Math.cos(b * Math.PI)) * 1.6, kantel: s * 0.15, kop: -s * 0.2, breed: 1, voet: [[-6.5, Math.max(0, s) * 6], [6.5, Math.max(0, -s) * 6]], hand: [[-15 + s * 9, -17 - Math.max(0, -s) * 15], [15 + s * 9, -17 - Math.max(0, s) * 15]] }; },
  // Springen met de hoeven in de lucht
  (b) => { const s = Math.sin(b * Math.PI); const op = Math.abs(s) ** 1.3 * 9; return { x: 0, op, kantel: Math.sin(b * Math.PI * 0.5) * 0.09, kop: Math.sin(b * Math.PI * 0.5) * 0.22, breed: 1, voet: [[-7 - op * 0.3, op], [7 + op * 0.3, op]], hand: [[-15 + s * 4, -45 - op * 0.3], [15 + s * 4, -45 - op * 0.3]] }; },
  // Twee keer rond, met de armen wijd
  (b) => { const h = zacht(klem(b / 8)) * ROND * 2; const s = Math.sin(b * Math.PI); return { x: 0, op: Math.abs(s) * 3, kantel: 0, kop: s * 0.08, breed: Math.cos(h), voet: [[-4, Math.max(0, s) * 4], [4, Math.max(0, -s) * 4]], hand: [[-21, -27 + s * 3], [21, -27 - s * 3]] }; },
  // Cancan: hoeven in de zij en om de beurt een been omhoog
  (b) => { const s = Math.sin(b * Math.PI); const [l, r] = [Math.max(0, s) ** 0.7, Math.max(0, -s) ** 0.7]; return { x: (l - r) * 2, op: 1.5 + Math.abs(Math.cos(b * Math.PI)) * 2, kantel: (l - r) * 0.1, kop: -(l - r) * 0.16, breed: 1, voet: [[-6 - l * 15, l * 25], [6 + r * 15, r * 25]], hand: [[-11, -10], [11, -10]], zij: 1 }; },
];

const meng = (a, b, w) => (Array.isArray(a) ? a.map((v, i) => meng(v, b[i], w)) : tussen(a, b, w));

/** Hoe ze op dit moment staat. */
function houding(tel) {
  const ronde = tel / 8;
  const nu = Math.floor(ronde);
  const b = (ronde - nu) * 8;
  const w = zacht(klem((b - 7.4) / 0.6));
  const a = { zij: 0, ...PASSEN[nu % 4](b) };
  if (!w) return a;
  const straks = { zij: 0, ...PASSEN[(nu + 1) % 4](b - 8) };
  return Object.fromEntries(Object.keys(a).map((k) => [k, meng(a[k], straks[k], w)]));
}

/** Een slappe poot met een hoef eraan. */
function poot(c, licht, kleur, van, via, naar, dik, voet) {
  c.lineCap = "round";
  for (const [k, d, y] of [["rgba(22,18,44,0.26)", dik + 0.8, 1], [licht(kleur), dik, 0]]) {
    c.strokeStyle = k;
    c.lineWidth = d;
    c.beginPath();
    c.moveTo(van[0], van[1] + y);
    c.quadraticCurveTo(via[0], via[1] + y, naar[0], naar[1] + y);
    c.stroke();
  }
  const h = Math.atan2(naar[1] - via[1], naar[0] - via[0]);
  c.save();
  c.translate(naar[0], naar[1]);
  if (!voet) c.rotate(h - Math.PI / 2);
  c.fillStyle = licht(HOEF);
  c.beginPath();
  c.roundRect(-dik * 0.64, -1.8, dik * 1.28, 5.2, 1.6);
  c.fill();
  c.restore();
}

/** Teken één koe; (0, 0) is linksonder in haar vak. */
export function tekenKoe(c, koe, { t, licht, nacht = 0, gloei, plaat, stil }) {
  const vacht = VACHTEN[koe.vacht];
  const tel = stil ? 0.5 : t / TEL - koe.nummer * 0.06 - (koe.kalf ? 0.5 : 0);
  const h = houding(Math.max(0, tel));
  // Aangetikt: een sprong met een pirouette
  const s = koe.sprong == null ? 1 : klem((t - koe.sprong) / 1100);
  const op = h.op + Math.sin(s * Math.PI) * 24;
  const breed = h.breed * (s < 1 ? Math.cos(zacht(s) * ROND * 2) : 1);
  const m = koe.kalf ? 0.56 : 0.84;

  c.save();
  c.translate(koe.breed / 2, 0);
  c.scale(m, m);
  c.fillStyle = `rgba(14,16,36,${0.26 - Math.min(0.14, op * 0.004)})`;
  c.beginPath();
  c.ellipse(h.x * 0.6, 0.6, 15 - Math.min(5, op * 0.16), 2.6, 0, 0, ROND);
  c.fill();
  // Van opzij is een koe van papier smal, maar nooit weg
  c.scale(Math.sign(breed || 1) * Math.max(0.12, Math.abs(breed)), 1);
  const sprong = op - h.op;
  const heup = [h.x, -14 - op];

  // Staart
  const zwiep = stil ? 0 : Math.sin(tel * Math.PI + 1) * 7;
  c.strokeStyle = licht(vacht.vel);
  c.lineWidth = 2;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(heup[0] + 8, heup[1] - 2);
  c.quadraticCurveTo(heup[0] + 20, heup[1] + 2, heup[0] + 20 + zwiep, heup[1] - 9);
  c.stroke();
  c.fillStyle = licht(vacht.vlek);
  c.beginPath();
  c.ellipse(heup[0] + 20.6 + zwiep, heup[1] - 11, 2.4, 3.6, zwiep * 0.06, 0, ROND);
  c.fill();

  for (const [i, k] of [-1, 1].entries()) {
    const [vx, vy] = h.voet[i];
    const hup = [heup[0] + k * 6.4, heup[1] + 1];
    const voet = [vx, -3.4 - vy - sprong * 0.9];
    const knie = [(hup[0] + voet[0]) / 2 + k * (2.4 + vy * 0.1), (hup[1] + voet[1]) / 2 - vy * 0.12];
    poot(c, licht, i ? vacht.vel : koe.kalf ? vacht.vel : vacht.vlek, hup, knie, voet, 6, vy < 9);
  }

  c.translate(heup[0], heup[1]);
  c.rotate(h.kantel);
  plaat(`koe-romp-${koe.vacht}-${koe.kalf ? "k" : ""}`, ROMP, (p) => romp(p, vacht, koe.kalf), -17, 4);
  c.save();
  c.translate(0, -27);
  c.rotate(h.kop);
  const groot = koe.kalf ? 1.2 : 1;
  c.scale(groot, groot);
  plaat(`koe-kop-${koe.vacht}-${koe.maand}`, KOP, (p) => kop(p, vacht, koe.maand), -22, 3);
  c.restore();
  for (const [i, k] of [-1, 1].entries()) {
    const schouder = [k * 8.4, -22.6];
    const hand = h.hand[i];
    const elleboog = [tussen((schouder[0] + hand[0]) / 2 + k * 5, k * 20, h.zij), tussen((schouder[1] + hand[1]) / 2 + 3, -17, h.zij)];
    poot(c, licht, i ? vacht.vlek : vacht.vel, schouder, elleboog, hand, 5);
  }
  c.restore();
  // 's Avonds staan ze in de spot
  if (nacht > 0.1) gloei("#ffe9c4", koe.breed / 2, koe.kalf ? -18 : -28, koe.kalf ? 26 : 38, nacht * 0.27);
}

const VLOER = ["#e2574c", "#f0b429", "#4f8fc4", "#8f5fb0", "#4fae7a"];

/** De dansvloer: tegels die op de maat oplichten. */
function vloer(breed) {
  const n = Math.round(breed / 20);
  return (c, { t, nacht, gloei, licht, stil }) => {
    const tel = stil ? 0 : Math.floor(t / TEL);
    const w = breed / n;
    c.fillStyle = licht("#2b2d38");
    c.beginPath();
    c.moveTo(5, -10.6); c.lineTo(breed - 5, -10.6); c.lineTo(breed + 1, 1.8); c.lineTo(-1, 1.8);
    c.fill();
    for (let rij = 0; rij < 2; rij++) for (let i = 0; i < n; i++) {
      const aan = (i * 2 + rij * 3 + tel) % 3 === 0;
      const kleur = VLOER[(i + rij * 2 + tel) % 5];
      const [b, o] = rij ? [-4.4, 0.6] : [-9.6, -5.2];
      const schuin = (x, y) => tussen(5, breed - 5, x / breed) * (1 - (y + 10) / 11) + x * ((y + 10) / 11);
      c.globalAlpha = aan ? 1 : 0.34;
      c.fillStyle = aan && nacht > 0.2 ? kleur : licht(kleur);
      c.beginPath();
      c.moveTo(schuin(i * w + 0.7, b), b); c.lineTo(schuin((i + 1) * w - 0.7, b), b); c.lineTo(schuin((i + 1) * w - 0.7, o), o); c.lineTo(schuin(i * w + 0.7, o), o);
      c.fill();
      c.globalAlpha = 1;
      if (aan && nacht > 0.1) gloei(kleur, (i + 0.5) * w, -10, 30, nacht * 0.34);
    }
  };
}

const KORT = { weekday: "long", day: "numeric", month: "long" };

/** Is het koeiendag? */
export const koeiendag = (datum) => datum.getDate() === 1;

/** Alles voor op de kade: een rij op het plein, en verderop nog een paar groepjes. Leeg op alle andere dagen. */
export function maakKoeien(nu, van, plein, tot) {
  if (!koeiendag(nu)) return [];
  const volgende = new Date(nu.getFullYear(), nu.getMonth() + 1, 1);
  const info = { titel: "De dansende koeien", koe: true, tekst: `Het is geen trend, het is een traditie. Volgende keer: ${volgende.toLocaleDateString("nl-NL", KORT)}.` };
  const uit = [];
  let nummer = 0;
  const groep = (x, rij) => {
    const breed = rij.length * 40 + 14;
    uit.push({ id: `dansvloer-${nummer}`, laag: "voor", x, y: 25, breed, hoog: 11, leef: vloer(breed) });
    rij.forEach((vacht, i) => uit.push({ id: `koe-${nummer}`, soort: "koe", laag: "voor", x: x + 7 + i * 40, y: 21, breed: 40, hoog: 56, onder: 4, nummer: nummer++, maand: nu.getMonth(), vacht, kalf: i === rij.length - 1 && rij.length > 3, info }));
  };
  groep(plein - 46, [0, 1, 2, 3, 4]);
  for (let x = van + 260, i = 0; x < tot - 180; x += 760) if (Math.abs(x - plein) > 420) groep(x, [[1, 0, 4], [3, 2, 1]][i++ % 2]);
  return uit;
}
