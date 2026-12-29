// De plaatjes bij de lijstjes, van papier. Elk plaatje is er twee keer: als magneet waarmee het blaadje op de koelkast
// hangt, en als tafereel dat bij elk vinkje een stukje voller wordt.
//
// Een tafereel is 200 breed en 130 hoog, met de grond op y = 0. `altijd` staat er vanaf het begin. In `delen` staat wat erbij
// komt, van achter naar voren: [wanneer, teken], waarbij `wanneer` de volgorde is waarin het verschijnt.

import { maakVel, toeval, zetVel } from "../dorp/papier.js?v=3";

const ROND = Math.PI * 2;
const PLAT = { diep: 0, rand: 0 };
const el = (p, kleur, x, y, rx, ry, o = {}) => p.vorm(kleur, (c) => c.ellipse(x, y, rx, ry, o.scheef || 0, 0, ROND), { diep: 0.6, ...o });
const pad = (p, kleur, punten, o) => p.veel(kleur, punten, { diep: 0.7, ...o });
/** Gedraaid tekenen rond (x, y). */
const draai = (p, x, y, hoek, teken, maat = 1) => { p.c.save(); p.c.translate(x, y); p.c.rotate(hoek); p.c.scale(maat, maat); teken(p); p.c.restore(); };
const vlam = (p, x, y, m = 1) => { p.vorm("#f3a63b", (c) => { c.moveTo(x, y - 8 * m); c.quadraticCurveTo(x + 3.6 * m, y - 2.6 * m, x, y); c.quadraticCurveTo(x - 3.6 * m, y - 2.6 * m, x, y - 8 * m); }, { diep: 0.2, rand: 0 }); p.vorm("#fff0b8", (c) => { c.moveTo(x, y - 5 * m); c.quadraticCurveTo(x + 1.7 * m, y - 1.8 * m, x, y - 0.6 * m); c.quadraticCurveTo(x - 1.7 * m, y - 1.8 * m, x, y - 5 * m); }, PLAT); };
const glans = (p, x, y, r, kleur = "255, 214, 130") => { const g = p.c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${kleur}, 0.6)`); g.addColorStop(1, `rgba(${kleur}, 0)`); p.c.fillStyle = g; p.c.fillRect(x - r, y - r, r * 2, r * 2); };

/** Een wijnglas met de voet op (x, y). */
const glas = (p, x, y, m = 0.72) => draai(p, x, y, 0, (q) => {
  q.vorm("rgba(222, 234, 236, 0.92)", (c) => { c.moveTo(-5, -22); c.quadraticCurveTo(-5, -10, 0, -9); c.quadraticCurveTo(5, -10, 5, -22); c.closePath(); }, { diep: 0.5 });
  q.vorm("#a5303a", (c) => { c.moveTo(-4.4, -17); c.quadraticCurveTo(-4, -10.6, 0, -10); c.quadraticCurveTo(4, -10.6, 4.4, -17); c.closePath(); }, PLAT);
  q.blok("#dbe6e8", -0.7, -9, 1.4, 9, PLAT);
  el(q, "#dbe6e8", 0, 0.4, 4.4, 1.3, { diep: 0.4 });
}, m);
const boompje = (p, x, y, m, kleur = "#3f7550") => { for (const [h, b] of [[0, 17], [-13, 14], [-25, 10.6]]) p.veel(kleur, [[x - b * m, y + h * m], [x, y + (h - 21) * m], [x + b * m, y + h * m]], { diep: 0.7 }); };
const cadeau = (p, x, y, b, h, kleur, lint) => { p.blok(kleur, x, y - h, b, h, { diep: 0.8 }); p.blok(lint, x + b / 2 - 1.6, y - h, 3.2, h, PLAT); p.blok(lint, x, y - h * 0.62, b, 2.8, PLAT); for (const d of [-1, 1]) el(p, lint, x + b / 2 + d * 3.6, y - h - 1.8, 3.6, 2, { scheef: d * -0.4, diep: 0.4 }); };
const doos = (p, x, y, b, h, tint = "#c69a63") => { p.blok(tint, x, y - h, b, h, { diep: 0.9 }); p.c.fillStyle = "rgba(90, 55, 20, 0.22)"; p.c.fillRect(x, y - h + 6, b, 0.8); p.blok("#e6d3a8", x + b / 2 - 3, y - h, 6, h * 0.42, { diep: 0.2, rand: 0.2 }); };
const blad = (p, x, y, hoek, m, kleur = "#4f8a5b") => draai(p, x, y, hoek, (q) => {
  q.vorm(kleur, (c) => { c.moveTo(0, 0); c.bezierCurveTo(-12, -2, -15, -15, 0, -27); c.bezierCurveTo(15, -15, 12, -2, 0, 0); }, { diep: 0.8, rand: 0.35 });
  q.lijn("rgba(20, 50, 30, 0.35)", 0.8, [[0, -1], [0, -23]]);
  for (const d of [-1, 1]) for (const [a, b] of [[-6, -9], [-11, -15], [-16, -20]]) q.lijn("rgba(20, 50, 30, 0.28)", 0.7, [[0, a], [d * 7, b]]);
}, m);
const FEL = ["#d5523c", "#efb83e", "#4f86b8", "#5d9b6b", "#e58a4a", "#a583c4"];

export const PLATEN = {
  // ------------------------------------------------------------------------- een tafel die gedekt wordt
  tafel: {
    naam: "Gedekte tafel",
    magneet: (p) => { el(p, "#f7f3e8", 0, 0, 12, 12, { diep: 1 }); el(p, "#e4dccb", 0, 0, 8, 8, PLAT); for (const [x, t] of [[-17, 1], [17, 0]]) { p.blok("#9aa5a8", x - 1.2, -12, 2.4, 25, { rond: 1.2, diep: 0.8 }); if (t) for (const d of [-2.6, 0, 2.6]) p.blok("#9aa5a8", x + d - 0.6, -15, 1.2, 8, { rond: 0.6, diep: 0.3 }); else el(p, "#9aa5a8", x, -10, 2.4, 6, { diep: 0.4 }); } },
    altijd: (p) => {
      p.vorm("#efe7d8", (c) => { c.moveTo(14, -50); c.lineTo(186, -50); c.lineTo(192, -10); for (let i = 0; i < 9; i++) c.quadraticCurveTo(192 - i * 20.5 - 10.2, -1, 192 - (i + 1) * 20.5, -10); c.closePath(); }, { diep: 1.2 });
      p.veel("#fbf7ee", [[24, -64], [176, -64], [188, -48], [12, -48]], { diep: 0.7 });
      for (const x of [44, 84, 126, 160]) { p.c.fillStyle = "rgba(110, 90, 60, 0.09)"; p.c.beginPath(); p.c.moveTo(x, -48); p.c.lineTo(x + 7, -48); p.c.lineTo(x + 11, -9); p.c.lineTo(x - 3, -9); p.c.fill(); }
    },
    delen: [
      [8, (p) => { for (let i = 0; i < 9; i++) { const [x, y] = [14 + i * 21.5, -118 + Math.sin((i / 8) * Math.PI) * 14]; if (i) p.lijn("#5b4a3a", 0.8, [[x - 21.5, -118 + Math.sin(((i - 1) / 8) * Math.PI) * 14], [x, y]]); p.veel(FEL[i % 6], [[x - 5, y], [x + 5, y], [x, y + 12]], { diep: 0.5 }); } }],
      [0, (p) => { p.veel("#b0392e", [[88, -64], [112, -64], [116, -48], [84, -48]], { diep: 0.2 }); p.veel("#b0392e", [[84, -48], [116, -48], [118, -16], [100, -10], [82, -16]], { diep: 0.5 }); }],
      [6, (p) => { p.vorm("#6d8fa8", (c) => { c.moveTo(146, -70); c.lineTo(168, -70); c.quadraticCurveTo(166, -60, 157, -60); c.quadraticCurveTo(148, -60, 146, -70); }, { diep: 0.7 }); for (const [x, y] of [[150, -71], [156, -72], [162, -71], [153, -75], [160, -75]]) el(p, "#6f9c52", x, y, 3.4, 3.2, { diep: 0.4 }); }],
      [1, (p) => { for (const x of [36, 68, 134, 166]) { el(p, "#ffffff", x, -53, 12, 3.6, { diep: 0.7 }); el(p, "#e7dfcf", x, -53.3, 7.6, 2, PLAT); } }],
      [2, (p) => { for (const x of [21, 52, 150, 181]) p.blok("#8f9b9f", x - 0.8, -57, 1.6, 8, { rond: 0.8, diep: 0.4 }); }],
      [5, (p) => { p.blok("#2e5d43", 128, -92, 11, 34, { rond: 3, diep: 0.8 }); p.blok("#2e5d43", 131.4, -102, 4.2, 12, { rond: 1, diep: 0.5 }); p.blok("#f4ecd6", 128, -80, 11, 11, PLAT); p.blok("#b0392e", 130.8, -104, 5.4, 6, { rond: 1, diep: 0.3 }); }],
      [3, (p) => { for (const x of [27, 59, 143, 175]) glas(p, x, -59); }],
      [4, (p) => { for (const x of [83, 119]) { p.blok("#d9a53a", x - 3.4, -60, 6.8, 5, { rond: 1, diep: 0.5 }); p.blok("#fbf4e2", x - 1.9, -84, 3.8, 25, { rond: 0.8, diep: 0.6 }); } }],
      [7, (p) => { el(p, "#e9e2d2", 101, -56, 25, 5.4, { diep: 0.8 }); p.vorm("#b9713a", (c) => { c.moveTo(80, -58); c.bezierCurveTo(78, -80, 122, -82, 122, -58); c.closePath(); }, { diep: 0.9, rand: 0.4 }); for (const d of [-1, 1]) { draai(p, 101 + d * 16, -62, d * 0.9, (q) => { q.vorm("#a86230", (c) => c.ellipse(0, -5, 5.4, 8.4, 0, 0, ROND), { diep: 0.6 }); q.blok("#f4ecda", -1.5, -18, 3, 7, { rond: 1.4, diep: 0.4 }); }); } for (const x of [82, 90, 112, 120]) el(p, "#5f9150", x, -56, 4, 2.4, { diep: 0.3 }); }],
      [9, (p) => { for (const x of [83, 119]) { glans(p, x, -90, 26); vlam(p, x, -84); } }],
    ],
  },
  // ------------------------------------------------------------------------- een kerstboom die opgetuigd wordt
  boom: {
    naam: "Kerstboom",
    magneet: (p) => { p.blok("#7a5230", -2.4, 9, 4.8, 7, { diep: 0.8 }); boompje(p, 0, 11, 0.86); for (const [x, y, k] of [[-5, 5, 0], [6, 2, 1], [0, -7, 0], [-2, -1, 2]]) el(p, FEL[k], x, y, 2, 2, { diep: 0.3 }); },
    altijd: (p) => {
      el(p, "rgba(60, 40, 30, 0.2)", 100, -1, 62, 4, PLAT);
      p.blok("#7a5230", 95, -26, 10, 18, { diep: 0.8 }); p.veel("#a5503a", [[82, -18], [118, -18], [114, 0], [86, 0]], { diep: 0.9 });
      for (const [h, b] of [[-20, 45], [-42, 37], [-64, 28], [-84, 19]]) p.veel(h % 4 ? "#3f7550" : "#38694a", [[100 - b, h], [100, h - 34], [100 + b, h]], { diep: 1.1 });
    },
    delen: [
      [2, (p) => { for (const [y, b] of [[-31, 37], [-53, 29], [-74, 20]]) for (let i = 0; i <= 8; i++) { const t = i / 8; el(p, "#ffe08a", 100 - b + t * 2 * b, y + Math.sin(t * Math.PI) * 6, 1.5, 1.5, { diep: 0.2, rand: 0 }); } }],
      [0, (p) => { for (const [x, y] of [[74, -28], [104, -24], [128, -31]]) el(p, FEL[0], x, y, 4.4, 4.4, { rand: 0.6 }); }],
      [1, (p) => { for (const [x, y] of [[84, -46], [118, -48]]) el(p, FEL[1], x, y, 4.2, 4.2, { rand: 0.6 }); }],
      [3, (p) => { for (const [x, y] of [[98, -58], [88, -34], [116, -36]]) el(p, FEL[2], x, y, 3.8, 3.8, { rand: 0.6 }); }],
      [5, (p) => { for (const [x, y] of [[90, -70], [110, -74], [100, -90]]) el(p, FEL[0], x, y, 3.6, 3.6, { rand: 0.6 }); }],
      [6, (p) => { for (const [y, b] of [[-38, 33], [-60, 25]]) { p.c.strokeStyle = "#e3b04b"; p.c.lineWidth = 2; p.c.beginPath(); p.c.moveTo(100 - b, y); p.c.quadraticCurveTo(100, y + 14, 100 + b, y - 2); p.c.stroke(); } }],
      [4, (p) => cadeau(p, 30, 0, 30, 20, "#4f86b8", "#f4ecda")],
      [7, (p) => { cadeau(p, 136, 0, 24, 28, "#b0392e", "#efb83e"); cadeau(p, 162, 0, 20, 14, "#5d9b6b", "#f4ecda"); }],
      [8, (p) => p.vorm("#efb83e", (c) => { for (let i = 0; i < 10; i++) { const [r, g] = [i % 2 ? 4 : 9.4, (i / 10) * ROND - Math.PI / 2]; c.lineTo(100 + Math.cos(g) * r, -119 + Math.sin(g) * r); } c.closePath(); }, { diep: 0.8, rand: 0.5 })],
      [9, (p) => { glans(p, 100, -119, 28); glans(p, 100, -50, 62, "255, 224, 150"); }],
    ],
  },
  // ------------------------------------------------------------------------- een koffer die gepakt wordt
  koffer: {
    naam: "Koffer",
    magneet: (p) => { p.c.strokeStyle = "#5b3a22"; p.c.lineWidth = 2.6; p.c.beginPath(); p.c.roundRect(-6, -14, 12, 8, 3); p.c.stroke(); p.blok("#c2663c", -16, -9, 32, 22, { rond: 3, diep: 1 }); for (const x of [-9, 6]) p.blok("#7a4326", x, -9, 3.4, 22, { diep: 0.3 }); p.blok("#efb83e", -2, -3, 4, 5, { rond: 1, diep: 0.4 }); },
    altijd: (p) => {
      p.blok("#a8542f", 34, -118, 132, 64, { rond: 9, diep: 1.2 }); p.blok("#e8d5b4", 41, -111, 118, 57, { rond: 5, ...PLAT });
      for (let x = 49; x < 156; x += 14) for (let y = -104; y < -58; y += 14) p.bol("rgba(168, 84, 47, 0.22)", x, y, 1.5, PLAT);
      for (const x of [66, 126]) p.blok("#7a4326", x, -111, 5, 57, { diep: 0.3 });
    },
    voor: (p) => {
      p.blok("#c2663c", 28, -46, 144, 46, { rond: 8, diep: 1.4 }); p.blok("#d17a4d", 28, -46, 144, 8, { rond: 4, diep: 0.4 });
      for (const x of [54, 134]) p.blok("#7a4326", x, -46, 9, 46, { diep: 0.5 }); p.blok("#efb83e", 92, -40, 16, 9, { rond: 2, diep: 0.6 });
      p.c.strokeStyle = "#5b3a22"; p.c.lineWidth = 4; p.c.beginPath(); p.c.roundRect(84, -27, 32, 11, 5); p.c.stroke();
      for (const x of [28, 160]) for (const y of [-12]) p.blok("#efb83e", x, y, 12, 12, { rond: 4, diep: 0.4 });
    },
    delen: [
      [3, (p) => { p.blok("#f3efe4", 44, -84, 22, 44, { rond: 2 }); p.c.fillStyle = "#4f86b8"; for (let y = -80; y < -44; y += 7) p.c.fillRect(44, y, 22, 3); }],
      [5, (p) => { draai(p, 146, -62, 0.14, (q) => { q.blok("#3f6f8f", -9, -30, 18, 40, { rond: 1.5 }); q.blok("#f4ecda", -6, -25, 12, 5, PLAT); }); }],
      [0, (p) => { for (const [y, k] of [[-64, "#d9b04c"], [-57, "#5d9b6b"], [-50, "#e8e1d2"]]) p.blok(k, 70, y, 36, 9, { rond: 3 }); }],
      [1, (p) => { for (const [y, k] of [[-60, "#3d4f74"], [-52, "#52689a"]]) p.blok(k, 106, y, 32, 10, { rond: 3 }); }],
      [2, (p) => { for (const [x, k] of [[50, "#d5523c"], [60, "#a583c4"]]) el(p, k, x, -50, 6, 6); }],
      [4, (p) => { p.blok("#7fb0a4", 72, -77, 26, 14, { rond: 4 }); p.lijn("#3d6b62", 1, [[74, -72], [96, -72]]); p.blok("#e8e1d2", 79, -87, 3, 12, { rond: 1, diep: 0.4 }); }],
      [6, (p) => { p.blok("#2f3138", 108, -73, 24, 15, { rond: 2.5 }); p.bol("#8b979c", 120, -65.5, 5, { diep: 0.5 }); p.bol("#23262f", 120, -65.5, 3, PLAT); p.blok("#2f3138", 112, -77, 7, 5, { rond: 1, diep: 0.3 }); }],
      [7, (p) => { el(p, "#d9b67a", 88, -90, 27, 5.6); p.vorm("#e3c48c", (c) => { c.moveTo(74, -91); c.bezierCurveTo(74, -108, 102, -108, 102, -91); c.closePath(); }, { diep: 0.5 }); p.blok("#b0392e", 74, -95, 28, 4, PLAT); }],
      [8, (p) => { for (const x of [50, 60]) p.vorm("#efe8da", (c) => { c.moveTo(x - 5, -90); c.lineTo(x + 3, -90); c.lineTo(x + 4, -84); c.quadraticCurveTo(x + 10, -83, x + 10, -78); c.lineTo(x - 5, -78); c.closePath(); }, { diep: 0.5 }); }],
    ],
    toe: [9, (p) => { draai(p, 160, -30, 0.2, (q) => { q.lijn("#5b3a22", 1.2, [[-8, -14], [0, -8]]); q.blok("#f4ecda", -7, -8, 15, 24, { rond: 2 }); q.blok("#b0392e", -4, -2, 9, 2.4, PLAT); q.blok("#8f9b9f", -4, 3, 9, 1.4, PLAT); q.blok("#8f9b9f", -4, 7, 6, 1.4, PLAT); }); }],
  },
  // ------------------------------------------------------------------------- dozen die zich opstapelen
  dozen: {
    naam: "Verhuisdozen",
    magneet: (p) => { p.blok("#c69a63", -14, -8, 28, 21, { diep: 1 }); p.veel("#d9b27d", [[-14, -8], [-9, -15], [15, -15], [14, -8]], { diep: 0.6 }); p.blok("#efe0b8", -3, -15, 6, 16, { diep: 0.2 }); },
    altijd: (p) => { p.blok("#a27a52", 4, -4, 192, 4, { diep: 0.6 }); p.c.fillStyle = "rgba(60, 35, 15, 0.25)"; for (const x of [44, 96, 150]) p.c.fillRect(x, -4, 1, 4); },
    delen: [
      [8, (p) => { p.lijn("#3a3d46", 2.2, [[182, -6], [182, -84]]); el(p, "#3a3d46", 182, -5, 11, 2.6); glans(p, 182, -84, 30); p.veel("#e8c56a", [[172, -106], [192, -106], [198, -84], [166, -84]]); }],
      [0, (p) => { doos(p, 22, -4, 44, 32); p.tekst("KEUKEN", 44, -17, { maat: 7, kleur: "#5b3a1c", dik: 700 }); }],
      [1, (p) => { doos(p, 68, -4, 38, 36, "#bd8f58"); p.tekst("BOEKEN", 87, -19, { maat: 7, kleur: "#5b3a1c", dik: 700 }); }],
      [2, (p) => { doos(p, 108, -4, 46, 30); p.tekst("BADKAMER", 131, -16, { maat: 6.6, kleur: "#5b3a1c", dik: 700 }); }],
      [3, (p) => { doos(p, 34, -36, 38, 28, "#bd8f58"); p.tekst("SNOEREN", 53, -47, { maat: 6.4, kleur: "#5b3a1c", dik: 700 }); }],
      [4, (p) => { doos(p, 76, -40, 42, 30); p.tekst("BREEKBAAR", 97, -52, { maat: 6.4, kleur: "#b0392e", dik: 800 }); }],
      [6, (p) => { doos(p, 56, -70, 36, 25, "#cfa56d"); p.tekst("GEEN IDEE", 74, -80, { maat: 6, kleur: "#5b3a1c", dik: 700 }); }],
      [5, (p) => { p.veel("#a5503a", [[124, -50], [142, -50], [139.6, -34], [126.4, -34]]); for (const [h, m] of [[-0.75, 0.66], [0.7, 0.66], [-0.3, 0.84], [0.28, 0.8]]) blad(p, 133, -48, h, m); }],
      [7, (p) => { p.lijn("#c69a63", 2.6, [[10, -8], [16, -98]]); draai(p, 9.6, -4, 0.06, (q) => q.veel("#e3b04b", [[-4, -18], [4, -18], [8, 0], [-8, 0]])); }],
      [9, (p) => { draai(p, 74, -95, 0, (q) => { q.vorm("#e9dcc2", (c) => { c.moveTo(-12, 0); c.quadraticCurveTo(-12, -9, 0, -9); c.quadraticCurveTo(12, -9, 12, 0); c.closePath(); }); q.lijn("#d9a53a", 2.4, [[0, -9], [0, -13]]); q.bol("#d9a53a", 0, -14, 2, { diep: 0.3 }); }); }],
    ],
  },
  // ------------------------------------------------------------------------- een krat met boodschappen
  mand: {
    naam: "Boodschappen",
    magneet: (p) => { p.vorm("#cf4a35", (c) => { c.moveTo(0, -7); c.bezierCurveTo(7, -13, 16, -7, 14, 2); c.bezierCurveTo(13, 11, 5, 15, 0, 12); c.bezierCurveTo(-5, 15, -13, 11, -14, 2); c.bezierCurveTo(-16, -7, -7, -13, 0, -7); }, { diep: 1, rand: 0.5 }); p.lijn("#5b3a22", 2, [[0, -7], [1.5, -14]]); p.vorm("#5d9b52", (c) => { c.moveTo(1.5, -11); c.quadraticCurveTo(8, -19, 12, -13); c.quadraticCurveTo(7, -9, 1.5, -11); }, { diep: 0.4 }); },
    altijd: (p) => { p.blok("#8a5f3a", 26, -62, 148, 30, { diep: 0.8 }); },
    voor: (p) => { for (const y of [-44, -28, -12]) { p.blok("#c2905a", 22, y, 156, 13, { diep: 1, rond: 1 }); p.c.fillStyle = "rgba(90, 50, 20, 0.16)"; p.c.fillRect(30, y + 4, 60, 1); p.c.fillRect(110, y + 8, 50, 1); } for (const x of [22, 166]) p.blok("#a9774a", x, -50, 12, 51, { diep: 0.8, rond: 1 }); p.blok("#5b3a22", 84, -39, 32, 6, { rond: 3, ...PLAT }); },
    delen: [
      [1, (p) => draai(p, 44, -40, -0.22, (q) => { q.blok("#d29a55", -6, -62, 12, 66, { rond: 6 }); for (const y of [-54, -42, -30, -18]) q.lijn("#f0cf94", 1.6, [[-3, y + 3], [3, y - 2]]); })],
      [3, (p) => draai(p, 150, -40, 0.18, (q) => { q.blok("#eef0dc", -4, -34, 8, 40, { rond: 3 }); for (const h of [-0.35, 0, 0.35]) draai(q, 0, -32, h, (r) => r.vorm("#5d9150", (c) => { c.moveTo(-3, 0); c.quadraticCurveTo(-5, -20, 0, -34); c.quadraticCurveTo(5, -20, 3, 0); }, { diep: 0.5 })); })],
      [0, (p) => { p.blok("#f3f1ea", 66, -86, 22, 50, { diep: 0.8 }); p.veel("#4f86b8", [[66, -86], [70, -96], [84, -96], [88, -86]]); p.blok("#4f86b8", 66, -74, 22, 12, PLAT); p.tekst("MELK", 77, -65.4, { maat: 7.4, dik: 800 }); }],
      [5, (p) => { p.blok("#3f6f4d", 124, -92, 12, 54, { rond: 3 }); p.blok("#3f6f4d", 127.6, -104, 4.8, 14, { rond: 1 }); p.blok("#f4ecda", 124, -78, 12, 14, PLAT); }],
      [2, (p) => { for (const [x, h] of [[96, -0.2], [104, 0.05], [111, 0.26]]) draai(p, x, -44, h, (q) => { for (const g of [-0.3, 0, 0.3]) draai(q, 0, -26, g, (r) => r.lijn("#5d9b52", 2, [[0, 0], [0, -13]])); q.vorm("#e58a3c", (c) => { c.moveTo(-5, -26); c.quadraticCurveTo(0, -31, 5, -26); c.lineTo(1, 6); c.lineTo(-1, 6); c.closePath(); }, { diep: 0.6 }); }); }],
      [6, (p) => { p.veel("#f0c64b", [[136, -46], [168, -46], [168, -62], [140, -66]]); for (const [x, y, r] of [[146, -56, 2.6], [158, -52, 2], [156, -59, 1.6]]) p.bol("#d9a53a", x, y, r, PLAT); }],
      [4, (p) => { for (const [x, y] of [[56, -48], [70, -47]]) { p.bol("#cf4a35", x, y, 8, { diep: 0.7, rand: 0.5 }); p.lijn("#5b3a22", 1.4, [[x, y - 7], [x + 1, y - 11]]); } }],
      [7, (p) => { for (const h of [-0.9, -0.5, -0.1]) draai(p, 108, -48, h, (q) => q.vorm("#f2cf4a", (c) => { c.moveTo(-2, 0); c.quadraticCurveTo(-11, -14, -3, -28); c.lineTo(0, -28); c.quadraticCurveTo(-1, -14, 4, -1); c.closePath(); }, { diep: 0.5 })); }],
      [8, (p) => { p.blok("#b9b2a4", 84, -55, 38, 13, { rond: 2 }); for (let i = 0; i < 4; i++) p.bol("#d9cfbd", 89.4 + i * 9.2, -55, 4, { diep: 0.3 }); }],
      [9, (p) => { for (const [x, h, k] of [[28, -0.2, 0], [33, 0.05, 1], [38, 0.24, 5]]) draai(p, x, -44, h, (q) => { q.lijn("#5d9150", 1.6, [[0, 0], [0, -26]]); for (let i = 0; i < 5; i++) { const g = (i / 5) * ROND; q.bol(FEL[k], Math.cos(g) * 3.6, -29 + Math.sin(g) * 3.6, 2.8, { diep: 0.3 }); } q.bol("#fff4d0", 0, -29, 2.2, { diep: 0.2 }); }); }],
    ],
  },
  // ------------------------------------------------------------------------- een gereedschapsbord dat vol raakt
  bord: {
    naam: "Gereedschap",
    magneet: (p) => draai(p, 0, 2, 0.6, (q) => { q.blok("#c2905a", -2.4, -8, 4.8, 24, { rond: 2, diep: 1 }); q.blok("#6f7c81", -9, -15, 16, 8.6, { rond: 1.5, diep: 1 }); q.veel("#6f7c81", [[7, -15], [13, -12], [7, -8]], { diep: 0.5 }); }),
    altijd: (p) => {
      p.blok("#7a5230", 12, -122, 176, 118, { rond: 3, diep: 1.3 }); p.blok("#e2cda4", 18, -116, 164, 106, PLAT);
      p.c.fillStyle = "rgba(110, 75, 35, 0.4)"; for (let x = 25; x < 180; x += 9.6) for (let y = -110; y < -12; y += 9.6) { p.c.beginPath(); p.c.arc(x, y, 0.9, 0, ROND); p.c.fill(); }
    },
    schaduw: true,
    delen: [
      [0, (p) => draai(p, 42, -58, 0, (q) => { q.blok("#c2905a", -3.4, -30, 6.8, 48, { rond: 3 }); q.blok("#6f7c81", -13, -42, 23, 13, { rond: 2 }); q.veel("#6f7c81", [[10, -42], [19, -37], [10, -31]]); })],
      [2, (p) => { p.vorm("#b9c2c4", (c) => { c.moveTo(66, -100); c.lineTo(124, -108); c.lineTo(124, -92); c.lineTo(66, -92); c.closePath(); }); p.blok("#c2663c", 120, -111, 20, 23, { rond: 5 }); p.blok("#e2cda4", 126, -105, 8, 11, { rond: 3, ...PLAT }); p.c.strokeStyle = "rgba(50, 60, 65, 0.55)"; p.c.lineWidth = 1; p.c.beginPath(); for (let x = 67; x < 119; x += 4) { p.c.moveTo(x, -92); p.c.lineTo(x + 2, -94.6); p.c.lineTo(x + 4, -92); } p.c.stroke(); }],
      [1, (p) => { p.blok("#9aa5a8", 71.6, -58, 2.8, 26, { diep: 0.5 }); p.blok("#d5523c", 68.6, -80, 8.8, 24, { rond: 3 }); }],
      [3, (p) => { p.blok("#9aa5a8", 85.6, -58, 2.8, 20, { diep: 0.5 }); p.blok("#efb83e", 82.6, -80, 8.8, 24, { rond: 3 }); }],
      [4, (p) => { for (const d of [-1, 1]) { draai(p, 110, -62, d * 0.2, (q) => { q.blok("#4f86b8", -2.6 + d * 3, 0, 5.4, 30, { rond: 2.6 }); q.veel("#7b888c", [[-1, -18], [d * 5, -16], [d * 6, 0], [-1, 2]]); }); } p.bol("#6f7c81", 110, -61, 3, { diep: 0.3 }); }],
      [5, (p) => { p.blok("#efb83e", 138, -80, 9, 58, { rond: 1.5 }); p.blok("#bfe08a", 139.6, -56, 5.8, 10, { rond: 2, ...PLAT }); p.blok("#8fc04f", 141, -52, 3, 3, PLAT); }],
      [6, (p) => { p.bol("#d5523c", 166, -96, 10, {}); p.bol("#efe6d0", 166, -96, 5.4, { diep: 0.3 }); p.blok("#efb83e", 166, -88, 13, 4, { diep: 0.4 }); }],
      [7, (p) => { p.blok("#c2905a", 160, -56, 6, 20, { rond: 2.6 }); p.blok("#8b979c", 156, -64, 14, 9, {}); p.blok("#efe6d0", 156.6, -76, 12.8, 13, { rond: 1 }); p.blok("#4f86b8", 156.6, -78, 12.8, 6, { rond: 2, diep: 0.3 }); }],
      [8, (p) => { p.blok("#c2663c", 26, -30, 40, 16, { rond: 2 }); p.blok("#a5503a", 26, -30, 40, 5, { diep: 0.3 }); for (const x of [32, 39, 46, 53, 60]) p.lijn("#8b979c", 1.4, [[x, -30], [x + 1, -37]]); }],
      [9, (p) => { draai(p, 100, -22, 0, (q) => { q.blok("#5d9b6b", -20, -8, 40, 14, { rond: 2 }); q.tekst("AF", 0, 2.4, { maat: 9, dik: 800 }); }); }],
    ],
  },
  // ------------------------------------------------------------------------- een taart die gebouwd wordt
  taart: {
    naam: "Taart",
    magneet: (p) => { p.veel("#c9834f", [[-9, 0], [9, 0], [6.4, 15], [-6.4, 15]], { diep: 1 }); for (const x of [-4.6, 0, 4.6]) p.lijn("rgba(90, 45, 20, 0.3)", 0.9, [[x, 2], [x * 0.75, 14]]); p.vorm("#f4c1c4", (c) => { c.moveTo(-12, 1); c.quadraticCurveTo(-13, -7, -6, -8); c.quadraticCurveTo(-4, -15, 1, -14); c.quadraticCurveTo(7, -13, 7, -8); c.quadraticCurveTo(13, -7, 12, 1); c.closePath(); }, { diep: 0.7, rand: 0.5 }); p.bol("#cf3f3a", 1, -14.6, 3.4, { diep: 0.6, rand: 0.6 }); },
    altijd: (p) => { el(p, "#dfe6e6", 100, -3, 26, 3.6); p.blok("#dfe6e6", 95, -18, 10, 15); el(p, "#eef2f1", 100, -19, 66, 5.4, { diep: 1 }); },
    delen: [
      [0, (p) => p.blok("#c98f56", 46, -40, 108, 20, { rond: 4 })],
      [1, (p) => { p.blok("#fbf3e4", 46, -46, 108, 7, { rond: 3 }); p.blok("#c98f56", 46, -64, 108, 19, { rond: 4 }); }],
      [2, (p) => { p.vorm("#f6d6d3", (c) => { c.moveTo(43, -66); c.lineTo(157, -66); c.lineTo(157, -50); for (let i = 0; i < 9; i++) { const x = 157 - i * 12.66; c.quadraticCurveTo(x - 3, -42 + (i % 3) * 3, x - 6.3, -50); c.quadraticCurveTo(x - 9.4, -56, x - 12.66, -50); } c.closePath(); }, { diep: 0.7, rand: 0.4 }); el(p, "#fbe5e2", 100, -66, 57, 4.4, { diep: 0.3 }); }],
      [3, (p) => p.blok("#c98f56", 66, -86, 68, 20, { rond: 4 })],
      [4, (p) => { p.vorm("#fbf3e4", (c) => { c.moveTo(63, -90); c.lineTo(137, -90); c.lineTo(137, -76); for (let i = 0; i < 6; i++) { const x = 137 - i * 12.33; c.quadraticCurveTo(x - 3, -68 + (i % 2) * 4, x - 6.2, -76); c.quadraticCurveTo(x - 9.2, -81, x - 12.33, -76); } c.closePath(); }, { diep: 0.7 }); el(p, "#fffaf0", 100, -90, 37, 3.6, { diep: 0.3 }); }],
      [5, (p) => { for (const x of [52, 148]) { p.bol("#cf3f3a", x, -70, 5, { rand: 0.6 }); } for (const x of [60, 140]) p.bol("#cf3f3a", x, -68.6, 4.4, { rand: 0.6 }); }],
      [6, (p) => { const r = toeval("spikkel"); for (let i = 0; i < 22; i++) p.blok(FEL[i % 6], 50 + r() * 98, -34 + r() * 10, 3.6, 1.6, { rond: 0.8, ...PLAT }); }],
      [7, (p) => { for (const [i, x] of [80, 90, 100, 110, 120].entries()) { p.blok(FEL[i], x - 1.5, -106, 3, 16, { rond: 0.8, diep: 0.4 }); } }],
      [8, (p) => { for (let i = 0; i < 9; i++) { const [x, y] = [12 + i * 22, -126 + Math.sin((i / 8) * Math.PI) * 9]; p.veel(FEL[i % 6], [[x - 5, y], [x + 5, y], [x, y + 11]], { diep: 0.4 }); } }],
      [9, (p) => { for (const x of [80, 90, 100, 110, 120]) { glans(p, x, -110, 13); vlam(p, x, -106, 0.8); } }],
    ],
  },
  // ------------------------------------------------------------------------- een plant die groeit
  plant: {
    naam: "Plant",
    magneet: (p) => { blad(p, 0, 15, 0.12, 1.12, "#4f8a5b"); },
    altijd: (p) => { el(p, "rgba(60, 40, 30, 0.2)", 100, -1, 46, 4, PLAT); p.blok("#8a5f3a", 70, -6, 60, 6, { rond: 2 }); el(p, "#4a3324", 100, -42, 25, 4, PLAT); },
    voor: (p) => { p.veel("#b5623c", [[74, -40], [126, -40], [119, -5], [81, -5]], { diep: 1.2 }); p.blok("#c5744c", 71, -46, 58, 9, { rond: 1.5, diep: 0.8 }); },
    delen: [
      [8, (p) => blad(p, 100, -50, 0.05, 2.3, "#3f7550")],
      [6, (p) => blad(p, 97, -48, -0.52, 2.1, "#457d55")],
      [7, (p) => blad(p, 103, -48, 0.56, 2.05, "#4f8a5b")],
      [4, (p) => blad(p, 95, -46, -1.02, 1.85, "#569163")],
      [5, (p) => blad(p, 105, -46, 1.04, 1.8, "#457d55")],
      [2, (p) => blad(p, 97, -46, -0.24, 1.5, "#5f9c69")],
      [3, (p) => blad(p, 104, -46, 0.32, 1.42, "#569163")],
      [1, (p) => blad(p, 92, -44, -1.36, 1.3, "#6aa873")],
      [0, (p) => blad(p, 107, -44, 1.32, 1.12, "#6aa873")],
      [9, (p) => { draai(p, 100, -52, -0.08, (q) => { q.lijn("#6f9c52", 2.4, [[0, 0], [0, -48]]); for (let i = 0; i < 8; i++) draai(q, 0, -54, (i / 8) * ROND, (r) => r.vorm("#f2b8c0", (c) => c.ellipse(0, -8, 4, 7.4, 0, 0, ROND), { diep: 0.4 })); q.bol("#efb83e", 0, -54, 4.6, { diep: 0.4 }); }); }],
    ],
  },
  // ------------------------------------------------------------------------- een kampeerplek
  tent: {
    naam: "Tent",
    magneet: (p) => { p.veel("#e58a3c", [[-17, 12], [0, -14], [17, 12]], { diep: 1 }); p.veel("#5b3a22", [[-5, 12], [0, -5], [5, 12]], { diep: 0 }); p.veel("#f0a862", [[0, -5], [5, 12], [9, 12]], { diep: 0.3 }); },
    altijd: (p) => { p.vorm("#7ba566", (c) => { c.moveTo(2, 3); c.quadraticCurveTo(0, -12, 16, -17); c.quadraticCurveTo(62, -25, 110, -16); c.quadraticCurveTo(152, -9, 184, -17); c.quadraticCurveTo(200, -14, 198, 3); c.closePath(); }, { diep: 0.8 }); },
    delen: [
      [9, (p) => { p.bol("#fff0c0", 168, -112, 11, { diep: 0.5 }); for (const [x, y] of [[20, -118], [52, -106], [92, -122], [132, -104], [190, -88]]) p.vorm("#fff0c0", (c) => { for (let i = 0; i < 8; i++) { const [r, g] = [i % 2 ? 1.2 : 3.6, (i / 8) * ROND]; c.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); } c.closePath(); }, { diep: 0.2, rand: 0 }); }],
      [3, (p) => { p.blok("#7a5230", 13, -28, 6, 14); boompje(p, 16, -24, 1.35); }],
      [6, (p) => { p.blok("#7a5230", 182, -26, 5, 12); boompje(p, 184.4, -22, 1.1, "#4c8560"); }],
      [0, (p) => { p.veel("#e58a3c", [[34, -14], [78, -76], [116, -12]], { diep: 1.3 }); p.veel("#c96f28", [[78, -76], [116, -12], [132, -18], [90, -74]], { diep: 0.6 }); p.veel("#5b3a22", [[62, -13], [77, -52], [92, -12]], PLAT); }],
      [1, (p) => { p.veel("#f0a862", [[77, -52], [92, -12], [102, -12], [80, -54]], { diep: 0.5 }); for (const [a, b] of [[[36, -16], [24, -8]], [[130, -18], [142, -10]], [[90, -74], [146, -14]]]) p.lijn("#f4ecda", 1, [a, b]); }],
      [2, (p) => { p.lijn("#5b3a22", 2, [[150, -8], [168, -28]]); p.lijn("#5b3a22", 2, [[168, -8], [150, -28]]); p.veel("#4f86b8", [[148, -48], [154, -48], [156, -28], [170, -26], [168, -20], [150, -21]]); }],
      [4, (p) => { for (const h of [-1.15, 1.15, 1.57]) draai(p, 126, -4, h, (q) => q.blok("#8a5f3a", -2.6, -13, 5.2, 26, { rond: 2.4 })); for (const x of [111, 119, 133, 141]) el(p, "#9aa09c", x, -1.6, 4.6, 3); }],
      [5, (p) => { glans(p, 126, -16, 36, "255, 180, 90"); vlam(p, 126, -6, 2.7); }],
      [7, (p) => { p.lijn("#3a3d46", 1.6, [[108, -4], [126, -44], [144, -4]]); p.lijn("#3a3d46", 1, [[126, -44], [126, -36]]); p.blok("#3a3d46", 118, -37, 16, 9, { rond: 2.5 }); }],
      [8, (p) => { p.lijn("#3a3d46", 1.4, [[56, -8], [56, -22]]); glans(p, 56, -26, 18); p.blok("#ffe7a8", 52, -30, 8, 10, { rond: 1.5 }); p.blok("#3a3d46", 51, -33, 10, 4, { rond: 1, diep: 0.3 }); }],
    ],
  },
  // ------------------------------------------------------------------------- slingers, voor al het andere
  slinger: {
    naam: "Letter",
    magneet: (p, letter, kleur) => { const f = '800 38px Archivo, Overpass, "Arial Black", Arial, sans-serif'; const { c, res } = p; c.font = f; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.save(); c.shadowColor = "rgba(22, 18, 44, 0.45)"; c.shadowBlur = 4 * res; c.shadowOffsetY = 1.6 * res; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = kleur; c.strokeText(letter, 0, 13.5); c.restore(); c.fillStyle = kleur; c.fillText(letter, 0, 13.5); c.globalAlpha = 0.45; c.lineWidth = 1; c.strokeStyle = "#ffffff"; c.strokeText(letter, -0.8, 12.6); c.globalAlpha = 1; },
    altijd: (p) => {
      p.blok("#8a5f3a", 8, -116, 5, 118, { rond: 2 }); p.blok("#8a5f3a", 187, -116, 5, 118, { rond: 2 });
      for (const [x, y] of [[10.5, -118], [189.5, -118]]) p.bol("#efb83e", x, y, 4);
      p.c.strokeStyle = "#5b4a3a"; p.c.lineWidth = 1.2; for (const [y, d] of [[-112, 26], [-74, 28]]) { p.c.beginPath(); p.c.moveTo(12, y); p.c.quadraticCurveTo(100, y + d * 2, 188, y); p.c.stroke(); }
    },
    delen: [
      ...Array.from({ length: 10 }, (_, i) => [i, (p) => { const [rij, k] = [Math.floor(i / 5), i % 5]; const t = (k + 0.7) / 5.4; const [y, d] = [[-112, 26], [-74, 28]][rij]; const x = 12 + t * 176; const by = y + 4 * d * t * (1 - t); draai(p, x, by, (t - 0.5) * -0.5, (q) => { q.veel(FEL[(i * 5 + rij) % 6], [[-12, 0], [12, 0], [0, 27]], { diep: 0.9 }); q.blok("rgba(255, 255, 255, 0.4)", -12, 0, 24, 2.4, PLAT); }); }]),
    ],
  },
};
export const KLEUREN = { rood: "#c9503a", oranje: "#e39246", geel: "#f1cd62", groen: "#6c9d6b", mint: "#a8d1bf", blauw: "#5c8fba", lila: "#ab98cc", roze: "#ecb9b2" };
const STANDAARD = "geel";
export const kleurVan = (kleur) => KLEUREN[kleur] || (/^#[0-9a-f]{6}$/i.test(kleur) ? kleur : KLEUREN[STANDAARD]);
/** Is de kleur zo donker dat er lichte letters op moeten? */
export const isDonker = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 138; };
export const plaatVan = (soort) => (Object.hasOwn(PLATEN, soort) ? soort : "slinger");

const scherp = () => Math.min(3, globalThis.devicePixelRatio || 1);
const doekVan = (B, H, res) => { const doek = document.createElement("canvas"); doek.width = Math.round(B * res); doek.height = Math.round(H * res); const c = doek.getContext("2d"); c.scale(res, res); return [doek, c]; };

/** Een magneet van 44 bij 44. `naam` is van het lijstje: bij een lettermagneet telt de eerste letter. */
export function magneet(soort, naam = "", { maat = 1 } = {}) {
  const letter = ([...naam.trim()][0] || "?").toUpperCase();
  const res = scherp() * maat;
  const kleur = FEL[Math.floor(toeval(`magneet-${naam}`)() * FEL.length)];
  const vel = maakVel(44, 44, (p) => { p.c.save(); p.c.translate(22, -22); PLATEN[plaatVan(soort)].magneet(p, letter, kleur); p.c.restore(); }, { onder: 2, res, korrel: 0.7 });
  const [doek, c] = doekVan(52, 52, res);
  zetVel(c, vel, vel.basis, 4, 48);
  doek.className = "magneet";
  doek.setAttribute("aria-hidden", "true");
  return doek;
}

/** Hoeveel stukjes er al staan bij `klaar` van de `totaal`: na het eerste vinkje altijd iets, en pas bij het laatste alles. */
export const stukjes = (klaar, totaal, n = 10) => (!klaar || !totaal ? 0 : klaar >= totaal ? n : Math.min(n - 1, Math.max(1, Math.round((klaar / totaal) * n))));

/** Het tafereel, op een doek van 216 bij 146. `breed` is hoe breed het straks op het scherm staat. */
export function tafereel(soort, aantal, breed = 216) {
  const plaat = PLATEN[plaatVan(soort)];
  const res = (breed / 216) * scherp();
  const vel = maakVel(200, 134, (p) => {
    plaat.altijd(p);
    if (plaat.schaduw) { p.c.save(); const echt = p.vorm; p.vorm = (kleur, teken) => { p.c.beginPath(); teken(p.c); p.c.fillStyle = "#c9ae7e"; p.c.fill(); }; const lijn = p.lijn; p.lijn = () => {}; for (const [wanneer, teken] of plaat.delen) if (wanneer >= aantal && wanneer < 9) teken(p); p.vorm = echt; p.lijn = lijn; p.c.restore(); }
    for (const [wanneer, teken] of plaat.delen) if (wanneer < aantal) teken(p);
    plaat.voor?.(p);
    if (plaat.toe && plaat.toe[0] < aantal) plaat.toe[1](p);
  }, { onder: 5, res, korrel: 0.8 });
  const [doek, c] = doekVan(216, 146, res);
  zetVel(c, vel, vel.basis, 8, 141);
  doek.className = "tafereel";
  doek.setAttribute("aria-hidden", "true");
  return doek;
}
