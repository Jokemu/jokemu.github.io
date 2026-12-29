// "Lijstjes" op de koelkast, geschreven met dingen waar je lijstjes voor maakt. Elke letter is een magneet van geknipt
// papier: een duimstok (klussen), een kaars (feest), een paraplu (weekendje weg), een worst (barbecue), een vliegtuig
// (vakantie), een zuurstok (kerst), een kaneelbroodje (boodschappen) en een tuinslang (tuin).

import { maakVel, zetVel } from "../dorp/papier.js?v=3";
import { PLAT, ROND, draai, el, vlam } from "./knipsels.js?v=1";

/** Punten langs een paar bochten: [[x, y], [c1x, c1y, c2x, c2y, x, y], …]. */
function langs([begin, ...bochten], stap = 14) {
  const punten = [begin];
  for (const [ax, ay, bx, by, x, y] of bochten) {
    const [vx, vy] = punten.at(-1);
    for (let i = 1; i <= stap; i++) {
      const t = i / stap;
      const u = 1 - t;
      punten.push([u ** 3 * vx + 3 * u * u * t * ax + 3 * u * t * t * bx + t ** 3 * x, u ** 3 * vy + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * y]);
    }
  }
  return punten;
}
/** Dezelfde lijn, een stukje opgeschoven: voor glans en schaduw op iets ronds. */
const schuin = (punten, dx, dy) => punten.map(([x, y]) => [x + dx, y + dy]);

const S = langs([[18.5, -22.5], [16, -29.5, 2.5, -29.5, 3, -20], [3.5, -11.5, 18.5, -16, 18.5, -7], [18.5, 2, 4.500, 1.5, 1, -5]]);
const E = langs([[2.5, -13.500], [9, -13.5, 14, -13.5, 20, -13.5], [20, -23, 16, -27, 10.5, -27], [4.5, -27, 0.5, -21, 0.5, -13], [0.5, -5, 5, 0, 11.500, 0], [15.5, 0, 18, -1.5, 20, -4.5]]);

/** Per letter hoe breed hij is, en het tekenen. De voet van de letters ligt op y = 0. */
const LETTERS = [
  // L: een duimstok, uitgeklapt in een hoek
  [28, (p) => {
    const been = (q, lang) => {
      q.blok("#e8b13f", -4.4, -lang, 8.8, lang + 4.4, { rond: 2.4, diep: 1 });
      q.blok("rgba(255, 236, 170, 0.55)", -3.2, -lang + 1.6, 2, lang - 1, PLAT);
      for (let i = 0; i * 3 < lang - 7; i++) q.lijn("#4a3416", 0.75, [[4.2, -lang + 4 + i * 3], [i % 3 ? 1.9 : 0.2, -lang + 4 + i * 3]], { rond: false });
    };
    draai(p, 4.4, -4.4, Math.PI / 2, (q) => been(q, 21));
    draai(p, 4.4, -4.4, 0, (q) => been(q, 36));
    p.bol("#c9d1d1", 4.4, -4.4, 2.7, { diep: 0.6, rand: 0.6 });
    p.bol("#7e8a8c", 4.4, -4.4, 0.9, PLAT);
  }],
  // i: een kaars met een vlammetje
  [9, (p) => {
    p.blok("#c8402f", 0, -26, 9, 26, { rond: 1.6, diep: 1 });
    p.blok("rgba(255, 190, 170, 0.45)", 1.4, -22, 1.7, 20, { rond: 0.8, ...PLAT });
    p.vorm("#d85a45", (c) => { c.moveTo(-0.6, -26.5); c.quadraticCurveTo(4.5, -29, 9.6, -26.5); c.lineTo(9.6, -22); c.quadraticCurveTo(8.6, -18.500, 7.4, -21.5); c.quadraticCurveTo(6, -23.5, 5, -20); c.quadraticCurveTo(3.8, -14.5, 2.6, -19); c.quadraticCurveTo(1.6, -22.500, 0.6, -20.5); c.quadraticCurveTo(-0.6, -20, -0.6, -23); c.closePath(); }, { diep: 0.4 });
    p.lijn("#3b2a20", 1.1, [[4.5, -27.5], [4.6, -30.5]]);
    vlam(p, 4.6, -29.6, 1.5);
  }],
  // j: een dichte paraplu, met een druppel
  [13, (p) => {
    p.lijn("#7a4a2a", 3, langs([[9, -8], [9, 0, 9, 2, 9, 6], [9, 12.5, 1, 12.5, 0.6, 7]]), { diep: 0.9 });
    p.lijn("rgba(255, 220, 180, 0.45)", 0.8, langs([[8.3, -2], [8.3, 1, 8.3, 3, 8.2, 6]]));
    p.vorm("#2f6ea8", (c) => { c.moveTo(9, -31); c.bezierCurveTo(12, -24, 14.6, -15, 14.4, -4.500); c.quadraticCurveTo(11.500, -7, 9, -4); c.quadraticCurveTo(6.5, -7, 3.6, -4.5); c.bezierCurveTo(3.4, -15, 6, -24, 9, -31); }, { diep: 1 });
    p.vorm("#4a8ac4", (c) => { c.moveTo(9, -30); c.bezierCurveTo(8, -22, 6.6, -14, 6.4, -6); c.quadraticCurveTo(5, -6.2, 3.6, -4.5); c.bezierCurveTo(3.4, -15, 6, -24, 9, -30); }, PLAT);
    p.lijn("rgba(12, 40, 75, 0.4)", 0.8, [[9.4, -28], [11.6, -5.6]]);
    p.blok("#e8b13f", 4.5, -14, 9, 2.4, { rond: 1, diep: 0.3 });
    p.vorm("#5fa6d8", (c) => { c.moveTo(9, -43.500); c.bezierCurveTo(12.6, -39, 12.4, -34.4, 9, -34.4); c.bezierCurveTo(5.6, -34.4, 5.4, -39, 9, -43.5); }, { diep: 0.7, rand: 0.6 });
  }],
  // s: een worst
  [21, (p) => {
    p.lijn("#8f3a26", 9.4, S, { diep: 1.1 });
    p.lijn("#b4502f", 7.4, schuin(S, -0.5, -0.6));
    p.lijn("rgba(255, 205, 165, 0.6)", 1.7, schuin(S, -1.8, -2).slice(2, -3));
    for (const [i, h] of [[8, 1.2], [19, 0.35], [31, 1.5]]) draai(p, S[i][0], S[i][1], h, (q) => { for (const d of [-1.4, 1.4]) q.lijn("rgba(70, 22, 10, 0.55)", 1, [[-2.4, d], [2.4, d]]); });
    for (const [q, d] of [[S[0], 0.5], [S.at(-1), 2.6]]) draai(p, q[0], q[1], d, (r) => r.veel("#7a2f1e", [[3.8, -1.2], [6.4, -2.2], [5.8, 0], [6.4, 2.2], [3.8, 1.2]], { diep: 0.5 }));
  }],
  // t: een vliegtuig van boven
  [22, (p) => {
    p.veel("#c3cfd4", [[11, -27], [23.5, -17.5], [23.5, -14.5], [11, -19]], { diep: 1 });
    p.veel("#dbe4e7", [[11, -27], [-1.5, -17.5], [-1.500, -14.5], [11, -19]], { diep: 1 });
    p.veel("#d5523c", [[23.5, -17.5], [23.5, -14.5], [19.6, -15.9], [19.6, -20.4]], PLAT);
    p.veel("#d5523c", [[-1.5, -17.5], [-1.5, -14.5], [2.4, -15.9], [2.4, -20.4]], PLAT);
    p.veel("#c3cfd4", [[11, -6], [17.5, -1.5], [17.5, 0.6], [11, -1]], { diep: 0.7 });
    p.veel("#dbe4e7", [[11, -6], [4.5, -1.5], [4.5, 0.6], [11, -1]], { diep: 0.7 });
    p.vorm("#f7f8f5", (c) => { c.moveTo(11, -40); c.bezierCurveTo(15.6, -37, 15, -30, 14.8, -22); c.bezierCurveTo(14.4, -12, 12.8, -5, 11, 1.6); c.bezierCurveTo(9.2, -5, 7.6, -12, 7.2, -22); c.bezierCurveTo(7, -30, 6.4, -37, 11, -40); }, { diep: 1, rand: 0.6 });
    p.vorm("#3b6d9a", (c) => { c.moveTo(8.4, -34); c.quadraticCurveTo(11, -37, 13.6, -34); c.lineTo(12.9, -31.8); c.quadraticCurveTo(11, -33.4, 9.1, -31.8); c.closePath(); }, PLAT);
    p.veel("#d5523c", [[10.2, -9], [11.8, -9], [11.6, 1], [10.4, 1]], { diep: 0.3 });
  }],
  // j: een zuurstok, met een pepermuntje
  [13, (p) => {
    const stok = langs([[9, -26], [9, -16, 9, -4, 9, 5], [9, 13.5, 0.500, 13.5, 0, 6.5]], 22);
    p.lijn("#fbf6ee", 7.2, stok, { diep: 1.1 });
    // Schuine rode banen, netjes binnen de stok
    p.c.save(); p.c.beginPath();
    for (let i = 2; i < stok.length - 1; i += 5) {
      const [[ax, ay], [bx, by]] = [stok[i - 1], stok[i + 1]]; const h = Math.atan2(by - ay, bx - ax);
      draai(p, stok[i][0], stok[i][1], h, (q) => q.veel("#cf3a34", [[-2.6, -3.5], [0.6, -3.5], [2.6, 3.5], [-0.6, 3.5]], PLAT));
    }
    p.c.restore();
    p.lijn("rgba(255, 255, 255, 0.75)", 1.2, schuin(stok, -2, -0.6).slice(1, -7));
    p.bol("#fbf6ee", 9, -36.5, 5, { diep: 0.8, rand: 0.5 });
    for (let k = 0; k < 5; k++) draai(p, 9, -36.5, (k / 5) * ROND, (q) => q.vorm("#cf3a34", (c) => { c.moveTo(0, 0); c.quadraticCurveTo(3, -2, 2.4, -4.2); c.quadraticCurveTo(1, -5, -0.4, -4.9); c.quadraticCurveTo(1.4, -2.6, 0, 0); }, PLAT));
  }],
  // e: een kaneelbroodje
  [22, (p) => {
    p.lijn("#b8763a", 9.4, E, { diep: 1.1 });
    p.lijn("#dda25c", 7.4, schuin(E, -0.4, -0.5));
    p.lijn("#8a4f24", 1.5, schuin(E, 0.2, 0.7).slice(17, -4));
    p.lijn("#8a4f24", 1.5, [[5, -12.9], [15, -12.9]]);
    p.lijn("rgba(255, 238, 205, 0.85)", 1.6, schuin(E, -1.8, -2.2).slice(16, 52));
    for (const [i, dx, dy] of [[20, 1, -1.6], [27, 1.6, -0.6], [34, -0.6, -1.8], [44, -2, 1], [52, -1.4, 1.6], [60, 1, 1.8]]) if (E[i]) draai(p, E[i][0] + dx, E[i][1] + dy, i, (q) => q.blok("#fff8ea", -0.9, -0.6, 1.8, 1.2, { rond: 0.4, ...PLAT }));
  }],
  // s: een tuinslang
  [22, (p) => {
    p.lijn("#2f6b45", 8.4, S, { diep: 1.1 });
    p.lijn("#4c9465", 6.4, schuin(S, -0.4, -0.5));
    p.lijn("#e8c65a", 1.2, schuin(S, 0.9, 1));
    p.lijn("rgba(225, 255, 225, 0.6)", 1.4, schuin(S, -1.7, -1.9).slice(1, -2));
    draai(p, S[0][0], S[0][1], 0.62, (q) => { q.blok("#d9a63a", -0.6, -4.8, 5, 9.6, { rond: 1, diep: 0.8 }); q.blok("#f0cf77", -0.2, -4, 1.4, 8, PLAT); q.veel("#c08d28", [[4.4, -2.8], [9, -1.8], [9, 1.8], [4.4, 2.8]], { diep: 0.6 }); });
    draai(p, S.at(-1)[0], S.at(-1)[1], 2.6, (q) => { q.blok("#d9a63a", -1, -4.8, 4, 9.6, { rond: 1, diep: 0.8 }); });
  }],
];
const HANG = [[-0.03, 0], [0.05, -1], [-0.04, 0.5], [0.05, 0], [0.09, 0.5], [-0.03, 0], [0.04, 0.5], [-0.05, -0.5]];
const TUSSEN = [1.5, 5.5, 8.5, 5.5, 3, 6, 6];

/** Alle letters naast elkaar op één doek, 1em hoge hoofdletters. De echte tekst staat er onzichtbaar bij. */
export function dingLetters(woord = "Lijstjes") {
  const breed = LETTERS.reduce((som, [b], i) => som + b + (TUSSEN[i] || 0), 0);
  const [B, H] = [breed + 16, 70];
  const res = Math.min(3, globalThis.devicePixelRatio || 1) * 1.15;
  const doek = document.createElement("canvas");
  doek.width = Math.round(B * res);
  doek.height = Math.round(H * res);
  const c = doek.getContext("2d");
  c.scale(res, res);
  let x = 7;
  LETTERS.forEach(([b, teken], i) => {
    const vel = maakVel(b + 10, 50, (p) => { p.c.translate(5, 0); teken(p); }, { onder: 18, res, korrel: 0.7 });
    c.save();
    c.translate(x + b / 2, 48 + HANG[i][1]);
    c.rotate(HANG[i][0]);
    zetVel(c, vel, vel.basis, -b / 2 - 5, 0);
    c.restore();
    x += b + (TUSSEN[i] || 0);
  });
  doek.className = "dingletters";
  doek.style.setProperty("--vorm", (B / H).toFixed(4));
  doek.setAttribute("aria-hidden", "true");
  const tekst = document.createElement("span");
  tekst.className = "dingwoord";
  tekst.textContent = woord;
  return [tekst, doek];
}
