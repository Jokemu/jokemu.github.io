// Nog meer plaatjes bij de lijstjes, in dezelfde vorm als in platen.js. `hoe` zegt hoe een nieuw stukje erbij komt:
// het valt erin (niks opgegeven), het groeit, het gaat aan of het wordt erop gestempeld.

import { katMetBles, katMetSokjes, kattenkop } from "../dorp/katten.js?v=2";
import { toeval } from "../dorp/papier.js?v=4";
import { FEL, PLAT, ROND, blad, draai, el, glans, glas, pad, vlam } from "./knipsels.js?v=1";

const STAAL = "#8b979c";
const lijnen = (p, kleur, dik, lijst) => { for (const l of lijst) p.lijn(kleur, dik, l); };
const ster = (p, kleur, x, y, r, punten = 5, diep = 0.4) => p.vorm(kleur, (c) => { for (let i = 0; i < punten * 2; i++) { const [s, g] = [i % 2 ? r * 0.45 : r, (i / (punten * 2)) * ROND - Math.PI / 2]; c.lineTo(x + Math.cos(g) * s, y + Math.sin(g) * s); } c.closePath(); }, { diep, rand: 0.3 });
const wolk = (p, x, y, m, kleur = "#ffffff") => p.vorm(kleur, (c) => { for (const [a, b, r] of [[-11, 0, 6], [-3, -4, 8], [7, -2, 7], [14, 1, 5]]) { c.moveTo(x + (a + r) * m, y + b * m); c.arc(x + a * m, y + b * m, r * m, 0, ROND); } c.rect(x - 12 * m, y, 27 * m, 6 * m); }, { diep: 0.5, rand: 0 });
const bloemetje = (p, x, y, kleur, m = 1) => { for (let i = 0; i < 5; i++) { const g = (i / 5) * ROND; p.bol(kleur, x + Math.cos(g) * 3.4 * m, y + Math.sin(g) * 3.4 * m, 2.7 * m, { diep: 0.3 }); } p.bol("#fff4d0", x, y, 2.1 * m, { diep: 0.2 }); };

// ---------- Boodschappen, elk met de onderkant op (0, 0) ----------
const melk = (p) => { p.blok("#f3f1ea", -9, -36, 18, 36, { diep: 0.8 }); pad(p, "#4f86b8", [[-9, -36], [-6, -44], [6, -44], [9, -36]]); p.blok("#4f86b8", -9, -26, 18, 10, PLAT); p.tekst("MELK", 0, -18.4, { maat: 6.4, dik: 800 }); };
const brood = (p) => { p.blok("#d29a55", -5.6, -58, 11.2, 58, { rond: 5.6 }); lijnen(p, "#f0cf94", 1.5, [-49, -38, -27, -16].map((y) => [[-2.8, y + 3], [2.8, y - 2]])); };
const wortels = (p) => { for (const h of [-0.24, 0, 0.24]) draai(p, 0, 0, h, (q) => { for (const g of [-0.3, 0, 0.3]) draai(q, 0, -27, g, (r) => r.lijn("#5d9b52", 1.9, [[0, 0], [0, -12]])); q.vorm("#e58a3c", (c) => { c.moveTo(-4.6, -27); c.quadraticCurveTo(0, -32, 4.6, -27); c.lineTo(1, 2); c.lineTo(-1, 2); c.closePath(); }, { diep: 0.6 }); }); };
const appel = (p, kleur = "#cf4a35") => { p.bol(kleur, 0, -7.4, 7.6, { diep: 0.7, rand: 0.5 }); p.lijn("#5b3a22", 1.3, [[0, -14], [1, -18]]); el(p, "#5d9b52", 4, -17, 3, 1.5, { scheef: -0.5, diep: 0.3 }); };
const kaas = (p) => { pad(p, "#f0c64b", [[-16, 0], [16, 0], [16, -13], [-12, -18]]); pad(p, "#e3b03a", [[-16, 0], [-12, -18], [-12, -14], [-14.6, 0]], PLAT); for (const [x, y, r] of [[-5, -8, 2.5], [6, -5, 1.9], [5, -11, 1.5]]) p.bol("#d9a53a", x, y, r, PLAT); };
const pak = (p) => { p.blok("#d5523c", -10, -40, 20, 40, { diep: 0.9 }); p.blok("#fff4dc", -8, -33, 16, 9, { rond: 1, ...PLAT }); p.tekst("PASTA", 0, -26.2, { maat: 5, kleur: "#a83a26", dik: 800 }); for (const [x, y] of [[-4, -15], [3, -12], [-1, -7]]) pad(p, "#f2cf8a", [[x - 4, y - 2], [x + 4, y + 2], [x + 4, y - 2], [x - 4, y + 2]], { diep: 0.2 }); };
const bananen = (p) => { for (const h of [-0.7, -0.3, 0.1]) draai(p, 0, 0, h, (q) => q.vorm("#f2cf4a", (c) => { c.moveTo(-2, 0); c.quadraticCurveTo(-11, -13, -3, -26); c.lineTo(0, -26); c.quadraticCurveTo(-1, -13, 4, -1); c.closePath(); }, { diep: 0.5 })); };
const limonade = (p) => { p.blok("#e58a4a", -5.5, -36, 11, 36, { rond: 3 }); p.blok("#e58a4a", -2.4, -46, 4.8, 12, { rond: 1 }); p.blok("#fff4dc", -5.5, -25, 11, 11, PLAT); p.bol("#e58a4a", 0, -19.5, 3.4, PLAT); p.blok("#f3f1ea", -2.9, -49, 5.8, 4.4, { rond: 1, diep: 0.3 }); };
const rollen = (p) => { for (const [x, y] of [[-8.6, 0], [8.6, 0], [-8.6, -15], [8.6, -15]]) { p.blok("#fbfaf5", x - 8, y - 14.4, 16, 14, { rond: 3, diep: 0.6 }); el(p, "#d9d4c6", x, y - 12, 3.2, 1.4, PLAT); } };
const bos = (p) => { for (const [x, h, k] of [[-6, -0.2, 0], [0, 0.04, 5], [6, 0.24, 1]]) draai(p, x * 0.5, 0, h, (q) => { q.lijn("#5d9150", 1.6, [[0, 0], [0, -26]]); bloemetje(q, 0, -29, FEL[k]); }); pad(p, "#f4ecda", [[-9, -16], [9, -16], [3, 4], [-3, 4]], { diep: 0.4 }); };

// ---------- Bagage voor de kofferbak ----------
const koffertje = (p, kleur, b, h) => { p.c.strokeStyle = "#3a2a20"; p.c.lineWidth = 2; p.c.beginPath(); p.c.roundRect(-6, -h - 5, 12, 7, 2.4); p.c.stroke(); p.blok(kleur, -b / 2, -h, b, h, { rond: 3, diep: 0.9 }); for (const x of [-b * 0.32, b * 0.24]) p.blok("rgba(40, 25, 15, 0.45)", x, -h, 3.4, h, PLAT); };

/** Een zittende rij huizen voor 's avonds: [x, breedte, hoogte, soort gevel]. */
const HUIZEN = [[8, 34, 74, "trap"], [42, 30, 88, "klok"], [72, 36, 66, "punt"], [108, 30, 92, "trap"], [138, 32, 72, "klok"], [170, 24, 82, "punt"]];
const gevel = (c, [x, b, h, soort]) => {
  c.moveTo(x, 0); c.lineTo(x, -h);
  if (soort === "trap") { const s = b / 7; for (let i = 0; i < 3; i++) { c.lineTo(x + s * i, -h - 6 * (i + 1)); c.lineTo(x + s * (i + 1), -h - 6 * (i + 1)); } c.lineTo(x + s * 3, -h - 24); c.lineTo(x + s * 4, -h - 24); for (let i = 2; i >= 0; i--) { c.lineTo(x + b - s * (i + 1), -h - 6 * (i + 1)); c.lineTo(x + b - s * i, -h - 6 * (i + 1)); } }
  else if (soort === "klok") { c.quadraticCurveTo(x + b * 0.26, -h - 2, x + b * 0.27, -h - 14); c.quadraticCurveTo(x + b * 0.5, -h - 27, x + b * 0.73, -h - 14); c.quadraticCurveTo(x + b * 0.74, -h - 2, x + b, -h); }
  else c.lineTo(x + b / 2, -h - 18);
  c.lineTo(x + b, -h); c.lineTo(x + b, 0); c.closePath();
};
const lichtje = (p, x, y, b = 7, h = 10) => { glans(p, x + b / 2, y + h / 2, 11); p.blok("#ffd67d", x, y, b, h, { rond: 0.6, diep: 0.1, rand: 0 }); p.c.fillStyle = "rgba(60, 40, 30, 0.6)"; p.c.fillRect(x + b / 2 - 0.4, y, 0.8, h); p.c.fillRect(x, y + h / 2 - 0.4, b, 0.8); };

/** De plaat van de puzzel: een landschapje van 150 bij 92, met (0, 0) linksboven. */
function puzzelplaat(p) {
  const { c } = p;
  c.fillStyle = "#8fc6df"; c.fillRect(0, 0, 150, 92);
  c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(112, 24, 13, 0, ROND); c.fill();
  for (const [x, y] of [[34, 20], [70, 32]]) { c.fillStyle = "rgba(255, 255, 255, 0.92)"; c.beginPath(); for (const [a, b, r] of [[-9, 0, 5], [-2, -3, 7], [7, 0, 5.4]]) { c.moveTo(x + a + r, y + b); c.arc(x + a, y + b, r, 0, ROND); } c.fill(); }
  c.fillStyle = "#7f93b8"; c.beginPath(); c.moveTo(0, 62); c.lineTo(28, 34); c.lineTo(50, 56); c.lineTo(78, 28); c.lineTo(112, 60); c.lineTo(150, 40); c.lineTo(150, 92); c.lineTo(0, 92); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(78, 28); c.lineTo(69, 37); c.lineTo(76, 36); c.lineTo(80, 40); c.lineTo(88, 37.4); c.fill();
  c.fillStyle = "#6fa565"; c.beginPath(); c.moveTo(0, 70); c.quadraticCurveTo(40, 52, 80, 66); c.quadraticCurveTo(120, 78, 150, 62); c.lineTo(150, 92); c.lineTo(0, 92); c.fill();
  c.fillStyle = "#c9503a"; c.fillRect(26, 58, 20, 15); c.fillStyle = "#6b3a2c"; c.beginPath(); c.moveTo(23, 58); c.lineTo(36, 47); c.lineTo(49, 58); c.fill(); c.fillStyle = "#ffe7a8"; c.fillRect(30, 62, 4.6, 5); c.fillRect(38, 62, 4.6, 11);
  for (const [x, y, s] of [[104, 80, 1], [118, 76, 0.8], [132, 82, 1.1]]) { c.fillStyle = "#3f7550"; c.beginPath(); c.moveTo(x - 8 * s, y); c.lineTo(x, y - 22 * s); c.lineTo(x + 8 * s, y); c.fill(); }
  c.fillStyle = "#e9d9a8"; c.beginPath(); c.moveTo(38, 73); c.quadraticCurveTo(50, 82, 44, 92); c.lineTo(58, 92); c.quadraticCurveTo(60, 80, 43, 73); c.fill();
}
/** Omtrek van stukje (k, r) van 5 bij 2. De lipjes van buren passen in elkaar. */
function stukje(c, k, r) {
  const [b, h, m] = [30, 46, 5.4];
  const [x, y] = [k * b, r * h];
  const uit = (a, q) => ((a * 7 + q * 5) % 3 ? 1 : -1);
  c.moveTo(x, y);
  if (r) { const s = uit(k, 9); c.lineTo(x + b / 2 - 4, y); c.arc(x + b / 2, y - s * 3.4, m, s > 0 ? Math.PI * 0.75 : Math.PI * 1.25, s > 0 ? Math.PI * 0.25 : Math.PI * 1.75, s < 0); }
  c.lineTo(x + b, y);
  if (k < 4) { const s = uit(k, r); c.lineTo(x + b, y + h / 2 - 4); c.arc(x + b + s * 3.4, y + h / 2, m, s > 0 ? Math.PI * 1.25 : Math.PI * 1.75, s > 0 ? Math.PI * 0.75 : Math.PI * 0.25, s < 0); }
  c.lineTo(x + b, y + h);
  if (!r) { const s = uit(k, 9); c.lineTo(x + b / 2 + 4, y + h); c.arc(x + b / 2, y + h - s * 3.4, m, s > 0 ? Math.PI * 0.25 : Math.PI * 1.75, s > 0 ? Math.PI * 0.75 : Math.PI * 1.25, s > 0); }
  c.lineTo(x, y + h);
  if (k) { const s = uit(k - 1, r); c.lineTo(x, y + h / 2 + 4); c.arc(x + s * 3.4, y + h / 2, m, s > 0 ? Math.PI * 0.75 : Math.PI * 0.25, s > 0 ? Math.PI * 1.25 : Math.PI * 1.75, s > 0); }
  c.closePath();
}

/** Een rij bouwsteentjes van links naar rechts, met noppen erop. (x, y) is linksonder. */
const steentjes = (p, x, y, lijst) => { for (const [b, kleur] of lijst) { for (let n = 0; n < b; n++) p.blok(kleur, x + n * 10 + 2.4, y - 12.6, 5.2, 3.6, { rond: 0.8, diep: 0.3 }); p.blok(kleur, x + 0.3, y - 10, b * 10 - 0.6, 10, { rond: 0.7, diep: 0.6 }); x += b * 10; } };

const boek = (p, x, h, b, kleur, hoek = 0) => { draai(p, x, 0, hoek, (q) => { q.blok(kleur, 0, -h, b, h, { rond: 0.8, diep: 0.7 }); q.blok("rgba(255, 255, 255, 0.55)", 1.4, -h + 5, b - 2.8, 2, PLAT); q.blok("rgba(255, 255, 255, 0.35)", 1.4, -h + 9, b - 2.8, 1, PLAT); }); };
const knijper = (p, x, y) => p.blok("#d9b27d", x - 1, y - 4, 2, 7, { rond: 0.6, diep: 0.4 });

const ei = (p, x0, y0, kleur = "#f1e2c6", m = 1) => draai(p, x0, y0, 0, () => { const [x, y] = [0, 0]; p.vorm(kleur, (c) => { c.moveTo(x, y - 20); c.bezierCurveTo(x + 9, y - 20, x + 11, y, x, y); c.bezierCurveTo(x - 11, y, x - 9, y - 20, x, y - 20); }, { diep: 0.7, rand: 0.5 }); }, m);
/** Een kuiken dat net uit het ei is, met de halve schaal nog om zich heen. */
const kuiken = (p, x0, y0, kijk = 1, m = 1) => draai(p, x0, y0, 0, () => {
  const [x, y] = [0, 0];
  p.bol("#f6cf4e", x, y - 17, 8.6, { diep: 0.7, rand: 0.5 }); for (const h of [-0.4, 0, 0.4]) draai(p, x, y - 25, h, (q) => q.lijn("#e3b03a", 1.2, [[0, 0], [0, -4]]));
  for (const d of [-1, 1]) p.bol("#2a1f1a", x + kijk * 1.6 + d * 3, y - 18.6, 1.1, PLAT); pad(p, "#e58a3c", [[x + kijk * 1.6 - 2, y - 16.4], [x + kijk * 1.6 + 2, y - 16.4], [x + kijk * 1.6, y - 13.4]], { diep: 0.2 });
  p.vorm("#f1e2c6", (c) => { c.moveTo(x - 9.6, y - 11); for (let i = 0; i < 6; i++) c.lineTo(x - 9.6 + (i + 0.5) * 3.2, y - 11 + (i % 2 ? 0 : -3.6)); c.lineTo(x + 9.6, y - 11); c.quadraticCurveTo(x + 9.6, y, x, y); c.quadraticCurveTo(x - 9.6, y, x - 9.6, y - 11); }, { diep: 0.6, rand: 0.4 });
}, m);

/** Een vuurpijl die openspat. */
const knal = (p, x, y, r, kleur, n = 12) => { glans(p, x, y, r * 1.2, kleur === "#ffffff" ? "255, 255, 255" : "255, 220, 150"); for (let i = 0; i < n; i++) { const g = (i / n) * ROND; const [k, s] = [Math.cos(g), Math.sin(g)]; p.lijn(kleur, 1.5, [[x + k * r * 0.3, y + s * r * 0.3], [x + k * r * 0.78, y + s * r * 0.78]]); p.bol(kleur, x + k * r, y + s * r, 1.4, { diep: 0.1, rand: 0 }); } p.bol("#fff6d6", x, y, 1.8, PLAT); };

/** Een stempel in het paspoort, in lijntjes. */
const stempel = (p, x, y, hoek, kleur, vorm, naam, onder) => draai(p, x, y, hoek, ({ c }) => {
  c.globalAlpha = 0.86; c.strokeStyle = c.fillStyle = kleur; c.lineWidth = 1.3; c.beginPath();
  if (vorm === "rond") { c.arc(0, 0, 13, 0, ROND); c.moveTo(10.6, 0); c.arc(0, 0, 10.6, 0, ROND); } else if (vorm === "blok") { c.roundRect(-17, -9.5, 34, 19, 1.5); c.roundRect(-15, -7.5, 30, 15, 1); } else if (vorm === "drie") { c.moveTo(0, -15); c.lineTo(16, 10); c.lineTo(-16, 10); c.closePath(); } else { for (let i = 0; i <= 6; i++) c.lineTo(Math.cos((i / 6) * ROND) * 15, Math.sin((i / 6) * ROND) * 12); c.closePath(); }
  c.stroke(); c.textAlign = "center"; c.font = "800 6px Archivo, Overpass, Arial, sans-serif"; c.fillText(naam, 0, vorm === "drie" ? 4 : 0.6, { rond: 19, drie: 17, blok: 27, zes: 22 }[vorm]); c.font = "600 3.8px Archivo, Overpass, Arial, sans-serif"; c.fillText(onder, 0, vorm === "drie" ? 8.4 : 5.6, 18); c.globalAlpha = 1;
});

export const MEER = {
  // ------------------------------------------------------------------------- een winkelwagentje dat zichzelf vult
  wagen: {
    naam: "Winkelwagentje",
    magneet: (p) => { lijnen(p, "#6f7c81", 2.2, [[[-17, -13], [-12, -13], [-7, 7], [12, 7]]]); p.veel("#b9c4c7", [[-10.6, -9], [16, -9], [12, 3], [-7.6, 3]], { diep: 1 }); lijnen(p, "#6f7c81", 1, [[[-4, -9], [-3, 3]], [[3, -9], [3, 3]], [[10, -9], [8, 3]], [[-9, -3], [14, -3]]]); p.blok("#c9503a", -19, -15, 8, 4, { rond: 2, diep: 0.5 }); for (const x of [-4, 9]) { p.bol("#33302f", x, 12, 3.4, { diep: 0.6 }); p.bol("#b9c4c7", x, 12, 1.2, PLAT); } },
    altijd: (p) => {
      el(p, "rgba(40, 30, 25, 0.18)", 106, -1, 66, 3.4, PLAT);
      p.veel("rgba(255, 255, 255, 0.2)", [[44, -92], [172, -92], [158, -42], [60, -42]], PLAT);
      lijnen(p, "#758287", 1.2, [...[60, 78, 96, 114, 132, 150, 166].map((x) => [[x, -92], [106 + (x - 106) * 0.78, -42]]), [[48, -78], [168, -78]], [[53, -62], [164, -62]]]);
    },
    voor: (p) => {
      lijnen(p, STAAL, 1.5, [...[52, 69, 87, 105, 123, 141, 158].map((x) => [[x, -91], [106 + (x - 106) * 0.8, -41]]), [[48, -76], [168, -76]], [[53, -59], [163, -59]]]);
      p.lijn("#a9b4b7", 3.2, [[43, -92], [173, -92], [158.6, -41], [59, -41], [43, -92]], { diep: 0.9 });
      p.lijn("#7c898d", 3.4, [[43, -92], [30, -106], [20, -106]], { diep: 0.7 }); p.blok("#c9503a", 12, -110, 17, 7.4, { rond: 3.6, diep: 0.8 });
      p.lijn("#7c898d", 3, [[60, -41], [54, -20], [160, -17], [156, -41]], { diep: 0.6 });
      for (const x of [62, 152]) { p.lijn("#7c898d", 2.4, [[x, -19], [x, -10]]); p.bol("#2f2c2e", x, -7.6, 7, { diep: 0.7 }); p.bol("#b9c4c7", x, -7.6, 2.6, PLAT); }
    },
    delen: [
      [1, (p) => draai(p, 72, -48, -0.16, brood)], [6, (p) => draai(p, 146, -50, 0.12, limonade)], [3, (p) => draai(p, 126, -48, 0.05, pak)], [0, (p) => draai(p, 92, -46, -0.03, melk)],
      [5, (p) => draai(p, 160, -56, 0.3, bananen, 0.95)], [8, (p) => draai(p, 104, -76, 0.03, rollen, 0.92)], [2, (p) => draai(p, 110, -46, 0.08, wortels)],
      [9, (p) => { draai(p, 62, -60, -0.3, bos, 1.15); draai(p, 136, -78, 0.1, (q) => ster(q, "#f1cd62", 0, -14, 7)); }], [7, (p) => draai(p, 146, -46, 0.04, kaas, 0.86)], [4, (p) => { draai(p, 70, -44, 0, appel, 0.94); draai(p, 84, -43, 0, (q) => appel(q, "#7fa84f"), 0.9); }],
    ],
  },
  // ------------------------------------------------------------------------- de kofferbak van de 924
  kofferbak: {
    naam: "Kofferbak van de 924",
    magneet: (p) => { p.vorm("#777a82", (c) => { c.moveTo(-20, 5); c.lineTo(-20, -1); c.quadraticCurveTo(-14, -3, -9, -4); c.quadraticCurveTo(-4, -11, 4, -11); c.quadraticCurveTo(12, -10, 19, -3); c.quadraticCurveTo(21, 1, 20, 5); c.closePath(); }, { diep: 1, rand: 0.5 }); p.veel("#cfe0e4", [[-6, -4], [-2, -9], [3, -9], [3, -4]], { diep: 0.2 }); p.veel("#cfe0e4", [[5, -4], [5, -9], [9, -8], [14, -4]], { diep: 0.2 }); for (const x of [-11, 12]) { p.bol("#24262b", x, 6, 5, { diep: 0.6 }); p.bol("#b9c4c7", x, 6, 2.4, PLAT); } p.blok("#c0302b", 17, -2, 3, 3, { diep: 0.1 }); },
    altijd: (p) => {
      el(p, "rgba(30, 22, 20, 0.25)", 100, -2, 88, 4.6, PLAT);
      // De glazen achterklep staat open
      lijnen(p, "#24262b", 2, [[[46, -58], [40, -104]], [[154, -58], [160, -104]]]);
      p.vorm("#24262b", (c) => { c.moveTo(24, -104); c.quadraticCurveTo(30, -132, 56, -134); c.lineTo(144, -134); c.quadraticCurveTo(170, -132, 176, -104); c.closePath(); }, { diep: 1 });
      p.vorm("#a9c4cb", (c) => { c.moveTo(31, -107); c.quadraticCurveTo(36, -128, 58, -129.6); c.lineTo(142, -129.6); c.quadraticCurveTo(164, -128, 169, -107); c.closePath(); }, PLAT);
      p.veel("rgba(255, 255, 255, 0.35)", [[60, -107], [82, -129.6], [96, -129.6], [74, -107]], PLAT);
      // De laadruimte
      p.vorm("#5d6067", (c) => { c.moveTo(28, -48); c.quadraticCurveTo(32, -72, 52, -76); c.lineTo(148, -76); c.quadraticCurveTo(168, -72, 172, -48); c.closePath(); }, { diep: 0.8 });
      p.vorm("#2a2426", (c) => { c.moveTo(35, -48); c.quadraticCurveTo(38, -68, 55, -71); c.lineTo(145, -71); c.quadraticCurveTo(162, -68, 165, -48); c.closePath(); }, PLAT);
    },
    voor: (p) => {
      for (const x of [30, 146]) p.blok("#1d1e22", x, -16, 24, 16, { rond: 3, diep: 0.6 });
      p.vorm("#777a82", (c) => { c.moveTo(18, -44); c.quadraticCurveTo(20, -55, 34, -55); c.lineTo(166, -55); c.quadraticCurveTo(180, -55, 182, -44); c.lineTo(180, -16); c.quadraticCurveTo(178, -11, 170, -11); c.lineTo(30, -11); c.quadraticCurveTo(22, -11, 20, -16); c.closePath(); }, { diep: 1.6, rand: 0.5 });
      p.c.fillStyle = "rgba(255, 255, 255, 0.16)"; p.c.fillRect(24, -52, 152, 3);
      for (const [x, d] of [[25, 1], [143, -1]]) { p.blok("#24262b", x - 1.4, -45, 34.8, 14, { rond: 2, diep: 0.4 }); p.blok("#b8261f", d > 0 ? x : x + 12, -43.6, 20, 11.2, PLAT); p.blok("#e58a3c", d > 0 ? x + 20 : x + 5, -43.6, 7, 11.2, PLAT); p.blok("#f1ede2", d > 0 ? x + 27 : x, -43.6, 5, 11.2, PLAT); p.c.fillStyle = "rgba(0, 0, 0, 0.16)"; for (let y = -41; y < -33; y += 2.6) p.c.fillRect(x, y, 32, 0.8); }
      p.blok("#5f6269", 70, -44, 60, 13, { rond: 1.5, diep: 0.2 }); p.tekst("924", 154, -47.2, { maat: 5.6, kleur: "#e9e6de", dik: 800 });
      p.blok("#24262b", 16, -28, 168, 10, { rond: 4, diep: 0.9 }); p.blok("#3a3d44", 18, -27, 164, 2.4, { rond: 1, ...PLAT }); p.blok("#8b979c", 128, -11, 12, 4.4, { rond: 2, diep: 0.4 });
    },
    delen: [
      [4, (p) => draai(p, 60, -52, -0.16, (q) => { q.vorm("#e58a4a", (c) => { c.moveTo(-7, 0); c.bezierCurveTo(-11, -24, -9, -46, 0, -56); c.bezierCurveTo(9, -46, 11, -24, 7, 0); c.closePath(); }, { diep: 0.8 }); q.vorm("#f6efdc", (c) => { c.moveTo(-1.6, 0); c.quadraticCurveTo(-2, -36, 0, -52); c.quadraticCurveTo(2, -36, 1.6, 0); c.closePath(); }, PLAT); })],
      [0, (p) => draai(p, 86, -52, 0, (q) => koffertje(q, "#4f86b8", 40, 28))], [1, (p) => draai(p, 128, -52, 0, (q) => koffertje(q, "#a8542f", 36, 24))],
      [3, (p) => draai(p, 130, -76, 0.04, (q) => { q.blok("#5d9b6b", -18, -11, 36, 11, { rond: 5.5, diep: 0.8 }); for (const x of [-9, 7]) q.blok("#24443a", x, -11, 2.4, 11, PLAT); })],
      [2, (p) => { p.blok("#d5523c", 142, -70, 20, 18, { rond: 2, diep: 0.8 }); p.blok("#f6f3ea", 141, -74, 22, 6, { rond: 2, diep: 0.5 }); }],
      [5, (p) => { const [x, y] = [80, -91]; p.bol("#f6f3ea", x, y, 10.6, { diep: 0.8, rand: 0.5 }); for (const [i, k] of [0, 2, 1].entries()) p.vorm(FEL[k], (c) => { const g = (i / 3) * ROND - 0.6; c.moveTo(x, y); c.arc(x, y, 10.6, g, g + ROND / 6); c.closePath(); }, PLAT); }],
      [6, (p) => { el(p, "#d9b67a", 108, -82, 18, 4); p.vorm("#e3c48c", (c) => { c.moveTo(98, -83); c.bezierCurveTo(98, -96, 118, -96, 118, -83); c.closePath(); }, { diep: 0.5 }); p.blok("#b0392e", 98, -86.4, 20, 3.4, PLAT); }],
      [7, (p) => { for (const x of [97, 111]) p.bol("#24262b", x, -62, 6.4, { diep: 0.5 }); p.lijn("#24262b", 2, [[97, -62], [111, -62]]); for (const x of [97, 111]) p.bol("#6d93a8", x, -62, 4.6, PLAT); }],
      [8, (p) => draai(p, 47, -52, -0.05, (q) => { q.blok("#f1cd62", -8, -22, 16, 22, { rond: 1.5 }); q.blok("#c9503a", -8, -15, 16, 3, PLAT); q.tekst("KAART", 0, -5, { maat: 4.4, kleur: "#5b3a1c", dik: 800 }); })],
    ],
    // Alles erin? Dan gaan de lampen aan en kan hij weg
    toe: [9, (p) => { for (const x of [35, 165]) glans(p, x, -38, 20, "255, 90, 70"); for (const [x, y, r] of [[136, -5, 4], [146, -7, 5.4], [158, -10, 6.4]]) p.bol("rgba(240, 238, 232, 0.8)", x, y, r, { diep: 0.2, rand: 0 }); ster(p, "#f1cd62", 100, -37.6, 5); }],
  },
  // ------------------------------------------------------------------------- een paspoort vol stempels
  paspoort: {
    naam: "Paspoort", hoe: "stempel",
    magneet: (p) => { p.blok("#7a2331", -12, -16, 24, 32, { rond: 2, diep: 1.1 }); p.c.strokeStyle = "#e3bd62"; p.c.lineWidth = 1.2; p.c.beginPath(); p.c.arc(0, -2, 6.6, 0, ROND); p.c.moveTo(-6.6, -2); p.c.lineTo(6.6, -2); p.c.ellipse(0, -2, 3, 6.6, 0, 0, ROND); p.c.stroke(); p.blok("#e3bd62", -7, 8.4, 14, 1.4, PLAT); p.blok("#e3bd62", -5, 11.4, 10, 1.2, PLAT); },
    altijd: (p) => {
      p.blok("#7a2331", 14, -122, 172, 114, { rond: 5, diep: 1.4 });
      for (const [x, d] of [[19, 0], [100, 1]]) { p.blok("#f4ecd8", x, -118, 81, 106, { rond: 2, diep: 0.5 }); const { c } = p; c.save(); c.beginPath(); c.rect(x, -118, 81, 106); c.clip(); c.lineWidth = 0.35; for (let k = 0; k < 13; k++) { c.strokeStyle = k % 2 ? "rgba(79, 134, 184, 0.35)" : "rgba(201, 80, 58, 0.28)"; c.beginPath(); for (let q = 0; q <= 81; q += 2) c.lineTo(x + q, -112 + k * 8 + Math.sin(q / 9 + k + d) * 4); c.stroke(); } c.restore(); }
      p.c.fillStyle = "rgba(60, 40, 20, 0.16)"; p.c.fillRect(98, -118, 4, 106);
    },
    delen: [["#3b6ea5", "rond", 42, -98, -0.2, "ROME", "12 MEI"], ["#a83a26", "blok", 74, -92, 0.14, "TOKIO", "3 APRIL"], ["#2f7a56", "zes", 38, -64, 0.12, "OSLO", "8 JULI"], ["#6b4a9a", "drie", 76, -58, -0.12, "PORTO", "1 JUNI"], ["#a83a26", "rond", 54, -32, 0.16, "PRAAG", "9 OKT"], ["#2f7a56", "blok", 126, -100, -0.12, "MILAAN", "14 MEI"], ["#3b6ea5", "drie", 160, -90, 0.2, "BERGEN", "7 AUG"], ["#a83a26", "zes", 124, -68, 0.08, "KYOTO", "5 APRIL"], ["#6b4a9a", "rond", 160, -54, -0.16, "LISSABON", "2 JUNI"], ["#3b6ea5", "blok", 128, -32, 0.1, "EDINBURGH", "30 SEP"]].map(([kleur, vorm, x, y, h, naam, onder], i) => [i, (p) => stempel(p, x, y, h, kleur, vorm, naam, onder)]),
  },
  // ------------------------------------------------------------------------- vuurwerk door het raam
  vuurwerk: {
    naam: "Vuurwerk", hoe: "aan",
    magneet: (p) => { p.lijn("#8a5f3a", 1.8, [[-3, 16], [2, 0]]); draai(p, 3, -4, 0.3, (q) => { q.blok("#d5523c", -4, -9, 8, 14, { rond: 1, diep: 1 }); q.blok("#f6f0e2", -4, -4, 8, 3, PLAT); q.veel("#4f86b8", [[-5, -9], [0, -17], [5, -9]], { diep: 0.6 }); }); for (const [x, y] of [[-12, -10], [-14, 2], [15, 6]]) ster(p, "#f1cd62", x, y, 3.6, 4); },
    altijd: (p) => {
      p.blok("#f3ecdc", 16, -130, 168, 122, { rond: 2, diep: 1.4 }); p.blok("#1b2546", 23, -123, 154, 104, PLAT);
      const { c } = p; const g = c.createLinearGradient(0, -123, 0, -19); g.addColorStop(0, "#141c3a"); g.addColorStop(1, "#3a4a7a"); c.fillStyle = g; c.fillRect(23, -123, 154, 104);
      for (const [x, y] of [[36, -112], [70, -118], [118, -114], [160, -118], [52, -92], [168, -88]]) p.bol("rgba(255, 255, 255, 0.7)", x, y, 0.6, PLAT);
      c.fillStyle = "#10162c"; c.beginPath(); c.moveTo(23, -19); for (const [x, y] of [[23, -34], [34, -42], [45, -34], [45, -38], [62, -38], [62, -30], [74, -30], [80, -56], [86, -30], [98, -30], [98, -40], [108, -48], [118, -40], [118, -34], [138, -34], [138, -44], [156, -44], [156, -36], [166, -42], [177, -34], [177, -19]]) c.lineTo(x, y); c.fill();
      c.fillStyle = "#ffd67d"; for (const [x, y] of [[33, -30], [51, -33], [56, -26], [104, -34], [111, -27], [144, -38], [150, -29], [169, -30]]) c.fillRect(x, y, 2.6, 3.6);
      p.blok("#f3ecdc", 10, -20, 180, 9, { rond: 1.5, diep: 0.9 });
    },
    delen: [[58, -88, 19, "#ff8d7a"], [134, -96, 21, "#ffe08a"], [96, -76, 15, "#9ad0ff"], [156, -68, 13, "#b9f0b0"], [40, -62, 12, "#ffe08a"], [98, -108, 13, "#ffb3d6"], [118, -58, 12, "#ffffff"], [74, -60, 11, "#c9b0ff"], [160, -106, 12, "#9ad0ff"]].map(([x, y, r, k], i) => [i, (p) => knal(p, x, y, r, k)]).concat([[9, (p) => { knal(p, 98, -86, 32, "#ffd35c", 18); knal(p, 98, -86, 19, "#fff3cf", 12); }]]),
    voor: (p) => { for (const [x, b] of [[98.4, 3.2]]) p.blok("#f3ecdc", x, -123, b, 104, { diep: 0.5 }); for (const x of [40, 160]) { p.blok("#c9503a", x - 7, -28, 14, 10, { rond: 1.5, diep: 0.7 }); for (const h of [-0.5, 0, 0.5]) blad(p, x, -27, h, 0.42, "#4f8a5b"); } },
  },
  // ------------------------------------------------------------------------- een sneeuwpop
  sneeuwpop: {
    naam: "Sneeuwpop",
    magneet: (p) => { p.bol("#fbfcff", 0, 7, 9.6, { diep: 1, rand: 0.6 }); p.bol("#fbfcff", 0, -6, 7, { diep: 0.8, rand: 0.6 }); p.blok("#2b2f38", -7, -13.6, 14, 2.4, { rond: 1, diep: 0.4 }); p.blok("#2b2f38", -4.6, -20, 9.2, 7, { diep: 0.4 }); for (const x of [-2.6, 2.6]) p.bol("#23262f", x, -7.4, 1, PLAT); p.veel("#e58a3c", [[0, -6], [0, -3.8], [6, -4.2]], { diep: 0.2 }); p.blok("#c9503a", -6, -1, 12, 3, { rond: 1.4, diep: 0.4 }); },
    altijd: (p) => { p.vorm("#eef4fb", (c) => { c.moveTo(4, 2); c.quadraticCurveTo(10, -16, 50, -15); c.quadraticCurveTo(100, -22, 150, -15); c.quadraticCurveTo(190, -16, 196, 2); c.closePath(); }, { diep: 0.9 }); },
    delen: [
      [8, (p) => { p.blok("#7a5230", 27, -30, 6, 16); for (const [h, b] of [[-26, 20], [-42, 16], [-56, 12]]) { p.veel("#3f7550", [[30 - b, h], [30, h - 25], [30 + b, h]]); p.veel("#fbfcff", [[30 - b * 0.42, h - 14], [30, h - 25], [30 + b * 0.42, h - 14], [30 + 2, h - 11], [30 - 3, h - 12]], { diep: 0.2 }); } }],
      [6, (p) => { for (const [a, b, d] of [[80, 46, -1], [128, 162, 1]]) { p.lijn("#6b4529", 2.6, [[a, -52], [b, -74]], { diep: 0.6 }); p.lijn("#6b4529", 1.8, [[b - d * -6, -70.4], [b + d * 2, -82]]); p.lijn("#6b4529", 1.8, [[b - d * 5, -70.4], [b + d * 9, -70]]); } }],
      [0, (p) => p.bol("#fbfcff", 104, -30, 27, { diep: 1.2, rand: 0.7 })], [1, (p) => p.bol("#fbfcff", 104, -64, 20, { diep: 1, rand: 0.7 })], [2, (p) => p.bol("#fbfcff", 104, -92, 14.6, { diep: 0.9, rand: 0.7 })],
      [3, (p) => { for (const x of [99, 109]) p.bol("#23262f", x, -95, 1.9, { diep: 0.2 }); for (const [x, y] of [[97, -87], [100.6, -84.6], [105, -83.8], [109, -85]]) p.bol("#23262f", x, y, 1.1, PLAT); }],
      [4, (p) => pad(p, "#e58a3c", [[104, -93], [104, -88.6], [118, -89.6]])],
      [7, (p) => { for (const y of [-70, -62, -54]) p.bol("#23262f", 105, y, 2, { diep: 0.3 }); }],
      [5, (p) => { p.vorm("#c9503a", (c) => { c.moveTo(90, -82); c.quadraticCurveTo(104, -74, 118, -82); c.lineTo(119, -76); c.quadraticCurveTo(104, -67, 89, -76); c.closePath(); }, { diep: 0.7 }); pad(p, "#b8432f", [[110, -75], [118, -76], [122, -56], [113, -55]]); lijnen(p, "#f6e6c0", 1.4, [[[112, -61], [121, -62]], [[111, -67], [119.6, -68]]]); }],
      [9, (p) => { el(p, "#2b2f38", 103, -104, 19, 3.4); p.blok("#2b2f38", 91, -126, 24, 22, { rond: 1.5 }); p.blok("#c9503a", 91, -110, 24, 5, PLAT); const r = toeval("sneeuw"); for (let i = 0; i < 26; i++) p.bol("#ffffff", r() * 200, -132 + r() * 112, 0.9 + r() * 1.3, PLAT); draai(p, 166, -84, 0, (q) => { el(q, "#c9503a", 0, 0, 5.6, 4.6); q.bol("#6b4a38", 4, -4.4, 3.2, { diep: 0.3 }); q.veel("#e3b04b", [[7, -5], [10.6, -4], [7, -3]], PLAT); q.veel("#6b4a38", [[-4, 0], [-11, -3], [-9, 1]], PLAT); q.bol("#fff", 5, -5, 0.6, PLAT); }); }],
    ],
  },
  // ------------------------------------------------------------------------- een zandkasteel aan zee
  zandkasteel: {
    naam: "Zandkasteel", hoe: "groei",
    magneet: (p) => { for (const x of [-11, 5]) { p.blok("#e3c07a", x, -5, 7, 19, { diep: 0.8 }); for (const d of [0, 2.8, 5.6]) p.blok("#e3c07a", x + d - 0.4, -8, 2, 3.4, PLAT); } p.blok("#d9b26a", -6, 1, 12, 13, { diep: 0.8 }); p.vorm("#8a6636", (c) => { c.moveTo(-2.6, 14); c.lineTo(-2.6, 8); c.arc(0, 8, 2.6, Math.PI, 0); c.lineTo(2.6, 14); c.closePath(); }, PLAT); p.lijn("#8a5f3a", 1, [[0, 1], [0, -14]]); p.veel("#d5523c", [[0, -14], [9, -11], [0, -8]], { diep: 0.4 }); },
    altijd: (p) => { p.blok("#7fbcd2", 2, -34, 196, 16, { diep: 0.4 }); lijnen(p, "rgba(255, 255, 255, 0.6)", 1.2, [[[20, -29], [38, -29]], [[88, -26], [110, -26]], [[156, -30], [176, -30]]]); p.vorm("#f0d9a0", (c) => { c.moveTo(2, 3); c.lineTo(2, -18); c.quadraticCurveTo(60, -25, 110, -20); c.quadraticCurveTo(160, -15, 198, -21); c.lineTo(198, 3); c.closePath(); }, { diep: 0.7 }); },
    delen: [
      [9, (p) => { glans(p, 166, -112, 30); p.bol("#f7d36a", 166, -112, 11, { diep: 0.5, rand: 0.5 }); p.c.strokeStyle = "#5b5a58"; p.c.lineWidth = 1.4; for (const [x, y] of [[34, -110], [56, -100]]) { p.c.beginPath(); p.c.moveTo(x - 8, y - 2); p.c.quadraticCurveTo(x - 4, y - 7, x, y); p.c.quadraticCurveTo(x + 4, y - 7, x + 8, y - 2); p.c.stroke(); } }],
      [8, (p) => { p.lijn("#f6efdc", 2.6, [[170, -8], [160, -78]], { diep: 0.5 }); for (const [i, k] of ["#c9503a", "#f6efdc", "#c9503a", "#f6efdc", "#c9503a"].entries()) p.vorm(k, (c) => { const [a, b] = [130 + i * 12, 142 + i * 12]; c.moveTo(160, -84); c.quadraticCurveTo(a + 4, -76, a, -58); c.quadraticCurveTo((a + b) / 2, -54, b, -58); c.quadraticCurveTo(b - 2, -76, 160, -84); }, { diep: 0.3, rand: 0.2 }); }],
      [3, (p) => { p.blok("#e3c07a", 72, -84, 34, 66, { diep: 0.9 }); for (const x of [71, 81.4, 91.8, 102.2]) p.blok("#e3c07a", x, -91, 6, 8, { diep: 0.5 }); }],
      [1, (p) => { p.blok("#e8c986", 42, -62, 24, 52, { diep: 0.9 }); for (const x of [41, 50.6, 60.2]) p.blok("#e8c986", x, -68, 6, 7, { diep: 0.5 }); }], [2, (p) => { p.blok("#e8c986", 112, -62, 24, 52, { diep: 0.9 }); for (const x of [111, 120.6, 130.2]) p.blok("#e8c986", x, -68, 6, 7, { diep: 0.5 }); }],
      [0, (p) => { p.blok("#dcb56c", 58, -40, 62, 32, { diep: 1 }); for (let x = 58; x < 116; x += 11.4) p.blok("#dcb56c", x, -46, 6.4, 7, { diep: 0.5 }); }],
      [4, (p) => { p.vorm("#8a6636", (c) => { c.moveTo(80, -8); c.lineTo(80, -22); c.arc(89, -22, 9, Math.PI, 0); c.lineTo(98, -8); c.closePath(); }, { diep: 0.2 }); for (const [x, y] of [[50, -46], [120, -46], [85, -70]]) p.blok("#8a6636", x, y, 8, 11, { rond: 4, ...PLAT }); }],
      [5, (p) => { p.lijn("#8a5f3a", 1.6, [[89, -88], [89, -116]]); pad(p, "#c9503a", [[89, -116], [108, -110], [89, -103]]); }],
      [6, (p) => { for (const [x, y, k] of [[66, -26, "#f6efdc"], [110, -28, "#ecb9b2"], [54, -22, "#ecb9b2"], [124, -22, "#f6efdc"]]) p.vorm(k, (c) => { c.moveTo(x - 5, y); c.quadraticCurveTo(x - 5, y - 8, x, y - 8); c.quadraticCurveTo(x + 5, y - 8, x + 5, y); c.lineTo(x, y + 2.4); c.closePath(); }, { diep: 0.4 }); }],
      [7, (p) => { pad(p, "#4f86b8", [[14, -24], [36, -24], [33, -3], [17, -3]]); p.c.strokeStyle = "#f6efdc"; p.c.lineWidth = 1.4; p.c.beginPath(); p.c.arc(25, -24, 10, Math.PI, 0); p.c.stroke(); draai(p, 140, -2, 0.5, (q) => { q.blok("#d5523c", -1.4, -30, 2.8, 20, { rond: 1 }); q.vorm("#d5523c", (c) => { c.moveTo(-5, -11); c.lineTo(5, -11); c.quadraticCurveTo(5, 0, 0, 2); c.quadraticCurveTo(-5, 0, -5, -11); }, { diep: 0.5 }); }); }],
    ],
  },
  // ------------------------------------------------------------------------- een puzzel van tien stukjes
  puzzel: {
    naam: "Puzzel",
    magneet: (p) => p.vorm("#4f86b8", (c) => { c.moveTo(-12, -9); c.lineTo(-3.6, -9); c.arc(0, -12, 4.6, Math.PI * 0.77, Math.PI * 0.23); c.lineTo(12, -9); c.lineTo(12, -1); c.arc(15, 2.4, 4.6, Math.PI * 1.27, Math.PI * 0.73); c.lineTo(12, 14); c.lineTo(3.6, 14); c.arc(0, 11, 4.6, Math.PI * 0.23, Math.PI * 0.77, true); c.lineTo(-12, 14); c.lineTo(-12, 6); c.arc(-9, 2.4, 4.6, Math.PI * 0.73, Math.PI * 1.27, true); c.closePath(); }, { diep: 1, rand: 0.5 }),
    altijd: (p) => { p.blok("#8a5f3a", 14, -122, 172, 114, { rond: 3, diep: 1.4 }); p.blok("#d9c49a", 21, -115, 158, 100, PLAT); const { c } = p; c.save(); c.translate(25, -111); c.strokeStyle = "rgba(110, 80, 40, 0.4)"; c.lineWidth = 0.8; for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { c.beginPath(); stukje(c, k, r); c.stroke(); } c.restore(); },
    delen: [[3, 1], [0, 0], [4, 0], [1, 1], [2, 0], [0, 1], [4, 1], [1, 0], [3, 0], [2, 1]].map(([k, r], i) => [i, (p) => { const { c } = p; c.save(); c.translate(25, -111); p.vorm("#8fc6df", (q) => stukje(q, k, r), { diep: 0.7, rand: 0 }); c.save(); c.beginPath(); stukje(c, k, r); c.clip(); puzzelplaat(p); c.restore(); c.strokeStyle = "rgba(255, 255, 255, 0.45)"; c.lineWidth = 0.7; c.beginPath(); stukje(c, k, r); c.stroke(); c.restore(); }]),
  },
  // ------------------------------------------------------------------------- een huis van bouwsteentjes
  blokken: {
    naam: "Bouwsteentjes",
    magneet: (p) => { steentjes(p, -15, 14, [[3, "#4f86b8"]]); steentjes(p, -15, 4, [[1, "#efb83e"], [2, "#d5523c"]]); steentjes(p, -5, -6, [[2, "#5d9b6b"]]); },
    altijd: (p) => steentjes(p, 10, 0, [[18, "#6c9d6b"]]),
    delen: [
      [0, (p) => steentjes(p, 40, -10, [[3, "#d5523c"], [2, "#efb83e"]])], [1, (p) => steentjes(p, 110, -10, [[2, "#efb83e"], [3, "#d5523c"]])],
      [2, (p) => { p.blok("#6b4529", 90.4, -39.6, 19.2, 29.6, { rond: 1, diep: 0.6 }); p.bol("#efb83e", 105, -24, 1.4, PLAT); steentjes(p, 40, -20, [[2, "#efb83e"], [3, "#d5523c"]]); steentjes(p, 110, -20, [[3, "#d5523c"], [2, "#efb83e"]]); }],
      [3, (p) => { for (const x of [50, 130]) { p.blok("#f6f3ea", x, -50, 20, 20, { diep: 0.5 }); p.blok("#9cc7d6", x + 2.4, -47.6, 15.2, 15.2, PLAT); p.blok("#f6f3ea", x + 9.2, -48, 1.6, 16, PLAT); } }],
      [4, (p) => { steentjes(p, 40, -30, [[1, "#d5523c"]]); steentjes(p, 40, -40, [[1, "#efb83e"]]); steentjes(p, 70, -30, [[2, "#efb83e"]]); steentjes(p, 70, -40, [[4, "#d5523c"]]); }],
      [5, (p) => { steentjes(p, 110, -30, [[2, "#d5523c"]]); steentjes(p, 150, -30, [[1, "#efb83e"]]); steentjes(p, 110, -40, [[2, "#efb83e"]]); steentjes(p, 150, -40, [[1, "#d5523c"]]); }],
      [6, (p) => steentjes(p, 40, -50, [[4, "#d5523c"], [4, "#efb83e"], [4, "#d5523c"]])],
      [7, (p) => { steentjes(p, 30, -60, [[14, "#3d6fa3"]]); steentjes(p, 40, -70, [[12, "#4f86b8"]]); }],
      [8, (p) => { steentjes(p, 50, -80, [[10, "#3d6fa3"]]); steentjes(p, 60, -90, [[8, "#4f86b8"]]); steentjes(p, 130, -90, [[2, "#a5503a"]]); steentjes(p, 130, -100, [[2, "#a5503a"]]); }],
      [9, (p) => { steentjes(p, 70, -100, [[6, "#3d6fa3"]]); steentjes(p, 14, -10, [[1, "#8a5f3a"]]); steentjes(p, 14, -20, [[1, "#8a5f3a"]]); steentjes(p, 9, -30, [[2, "#4f8a5b"]]); steentjes(p, 9, -40, [[2, "#4f8a5b"]]); steentjes(p, 14, -50, [[1, "#5d9b6b"]]); for (const [x, y, r] of [[142, -119, 4], [150, -127, 5.4]]) p.bol("rgba(255, 255, 255, 0.85)", x, y, r, { diep: 0.3, rand: 0 }); }],
    ],
  },
  // ------------------------------------------------------------------------- een boekenkast
  boeken: {
    naam: "Boekenkast",
    magneet: (p) => { p.blok("#4f86b8", -14, 4, 28, 8, { rond: 1, diep: 1 }); p.blok("#efb83e", -11, -4, 25, 8, { rond: 1, diep: 0.8 }); p.blok("#c9503a", -14, -12, 24, 8, { rond: 1, diep: 0.8 }); for (const [x, y] of [[8, 5.6], [8, -2.4], [4, -10.4]]) p.blok("rgba(255, 255, 255, 0.6)", x, y, 2, 5, PLAT); },
    altijd: (p) => { p.blok("#8a5f3a", 14, -128, 172, 126, { rond: 2, diep: 1.4 }); p.blok("#5e3f27", 20, -122, 160, 52, PLAT); p.blok("#5e3f27", 20, -64, 160, 54, PLAT); p.c.fillStyle = "rgba(0, 0, 0, 0.22)"; p.c.fillRect(20, -122, 160, 6); p.c.fillRect(20, -64, 160, 6); p.blok("#a27a52", 16, -70, 168, 6, { diep: 0.8 }); p.blok("#a27a52", 16, -10, 168, 6, { diep: 0.8 }); },
    delen: [
      ...[[0, 24, -70, [[34, 8, 0], [38, 9, 2], [31, 7, 1], [36, 8, 3]]], [1, 24, -10, [[38, 10, 5], [34, 8, 4], [40, 9, 2]]], [3, 60, -70, [[39, 9, 5], [33, 7, 4], [36, 10, 0]]], [4, 55, -10, [[33, 8, 1], [39, 9, 0], [35, 7, 3], [37, 8, 5]]], [6, 132, -10, [[36, 9, 2], [40, 9, 1], [33, 8, 0], [38, 9, 3]]], [7, 142, -70, [[34, 8, 3], [38, 9, 1], [31, 8, 2]]]].map(([i, x, y, rij]) => [i, (p) => { p.c.save(); p.c.translate(x, y); let bx = 0; for (const [h, b, k] of rij) { boek(p, bx, h, b, FEL[k]); bx += b + 0.6; } p.c.restore(); }]),
      [2, (p) => { pad(p, "#e9e2d2", [[93, -84], [109, -84], [106, -70], [96, -70]]); for (const [h, m] of [[-0.8, 0.8], [0.8, 0.8], [-0.3, 1.05], [0.3, 1]]) blad(p, 101, -82, h, m); }],
      [5, (p) => { p.bol("#e9e2d2", 104, -23, 11.6, { diep: 0.7, rand: 0.4 }); p.bol("#fbf7ea", 104, -23, 8.6, PLAT); lijnen(p, "#33302f", 1.3, [[[104, -23], [104, -29.6]], [[104, -23], [109, -21]]]); for (const x of [97, 111]) p.bol("#c9503a", x, -34, 3, { diep: 0.4 }); lijnen(p, "#33302f", 1.6, [[[97, -14], [95, -10.4]], [[111, -14], [113, -10.4]]]); }],
      [8, (p) => { p.c.save(); p.c.translate(118, -70); boek(p, 6, 36, 8, FEL[4], -0.24); p.c.restore(); for (const [y, b, k] of [[-10, 14, 4], [-16, 12, 1]]) p.blok(FEL[k], 118 - b / 2, y - 6, b, 6, { rond: 0.6, diep: 0.5 }); }],
      [9, (p) => { for (let x = 20; x < 184; x += 13.4) { const y = -120 + Math.sin((x / 40) * Math.PI) * 3.4; glans(p, x, y, 9); p.bol("#fff0b8", x, y, 1.7, { diep: 0.1, rand: 0 }); } }],
    ],
  },
  // ------------------------------------------------------------------------- een raket die gelanceerd wordt
  raket: {
    naam: "Raket",
    magneet: (p) => { for (const d of [-1, 1]) p.veel("#c9503a", [[d * 5, 2], [d * 11, 11], [d * 5, 10]], { diep: 0.6 }); p.vorm("#f3f1ea", (c) => { c.moveTo(-6, 10); c.bezierCurveTo(-8, -6, -4, -14, 0, -18); c.bezierCurveTo(4, -14, 8, -6, 6, 10); c.closePath(); }, { diep: 1, rand: 0.5 }); p.bol("#4f86b8", 0, -4, 3.4, { diep: 0.3 }); draai(p, 0, 11, Math.PI, (q) => vlam(q, 0, 0, 1.1)); },
    altijd: (p) => { p.blok("#7d8a8f", 40, -8, 120, 8, { diep: 0.9 }); for (let x = 46; x < 156; x += 16) p.veel("#efb83e", [[x, -8], [x + 7, -8], [x + 3, -3], [x - 4, -3]], PLAT); lijnen(p, "#8f4a34", 2.6, [[[142, -8], [142, -112]], [[156, -8], [156, -112]]]); for (let y = -8; y > -110; y -= 13) lijnen(p, "#8f4a34", 1.3, [[[142, y], [156, y - 13]], [[156, y], [142, y - 13]], [[142, y - 13], [156, y - 13]]]); },
    delen: [
      [8, (p) => { p.lijn("#8f4a34", 3, [[142, -74], [117, -74]]); p.lijn("#8f4a34", 3, [[142, -36], [120, -36]]); }],
      [3, (p) => pad(p, "#c9503a", [[82, -46], [64, -16], [82, -20]], { diep: 0.9 })], [4, (p) => pad(p, "#c9503a", [[118, -46], [136, -16], [118, -20]], { diep: 0.9 })],
      [0, (p) => pad(p, "#5f6a6e", [[88, -20], [112, -20], [117, -9], [83, -9]], { diep: 0.8 })], [1, (p) => p.blok("#f3f1ea", 81, -46, 38, 27, { diep: 1, rond: 1 })], [2, (p) => p.blok("#f3f1ea", 81, -84, 38, 40, { diep: 1, rond: 1 })],
      [6, (p) => { for (const y of [-49, -24]) p.blok("#4f86b8", 81, y, 38, 5, PLAT); p.tekst("GA!", 100, -30, { maat: 9, kleur: "#c9503a", dik: 800 }); }],
      [5, (p) => p.vorm("#c9503a", (c) => { c.moveTo(81, -83); c.bezierCurveTo(82, -104, 92, -118, 100, -126); c.bezierCurveTo(108, -118, 118, -104, 119, -83); c.closePath(); }, { diep: 1, rand: 0.4 })],
      [7, (p) => { p.bol("#8b979c", 100, -66, 10, { diep: 0.6 }); p.bol("#9fd0e4", 100, -66, 7.4, PLAT); p.vorm("rgba(255, 255, 255, 0.6)", (c) => c.ellipse(97, -69, 2.4, 1.4, -0.6, 0, ROND), PLAT); }],
      [9, (p) => { glans(p, 100, -4, 58, "255, 190, 90"); for (const [x, m] of [[91, 1.5], [109, 1.5], [100, 2.1]]) draai(p, x, -9, Math.PI, (q) => vlam(q, 0, 0, m * 0.7)); for (const [x, y, m] of [[56, -4, 1.3], [144, -4, 1.3], [78, -2, 1], [122, -2, 1], [34, -2, 0.9], [166, -2, 0.9]]) wolk(p, x, y, m, "#f6f1e6"); }],
    ],
  },
  // ------------------------------------------------------------------------- was aan de lijn
  waslijn: {
    naam: "Waslijn",
    magneet: (p) => { p.lijn("#5b4a3a", 1.2, [[-20, -11], [0, -9], [20, -11]]); p.vorm("#4f86b8", (c) => { for (const [i, q] of [[-6, -9], [-14, -4], [-11, 2], [-7, 0], [-7, 14], [7, 14], [7, 0], [11, 2], [14, -4], [6, -9]].entries()) i ? c.lineTo(...q) : c.moveTo(...q); c.quadraticCurveTo(0, -4, -6, -9); }, { diep: 1, rand: 0.4 }); for (const x of [-5, 5]) knijper(p, x, -10); },
    altijd: (p) => { p.vorm("#7ba566", (c) => { c.moveTo(2, 3); c.quadraticCurveTo(0, -10, 16, -12); c.quadraticCurveTo(100, -20, 184, -12); c.quadraticCurveTo(200, -10, 198, 3); c.closePath(); }, { diep: 0.7 }); for (const x of [12, 183]) { p.blok("#8a5f3a", x, -122, 5, 116, { rond: 1.5, diep: 0.8 }); p.blok("#8a5f3a", x - 9, -119, 23, 4.4, { rond: 1.5, diep: 0.6 }); } p.c.strokeStyle = "#f3efe4"; p.c.lineWidth = 1.2; for (const [y, d] of [[-116, 10], [-66, 9]]) { p.c.beginPath(); p.c.moveTo(14, y); p.c.quadraticCurveTo(100, y + d * 2, 186, y); p.c.stroke(); } },
    delen: [
      [0, (p) => trui(p, 42, -112, "#c9503a")], [1, (p) => { p.blok("#f3efe4", 66, -108.6, 26, 30, { diep: 0.8 }); p.c.fillStyle = "#4f86b8"; for (let y = -103; y < -80; y += 6) p.c.fillRect(66, y, 26, 2.6); for (const x of [69, 89]) knijper(p, x, -108); }],
      [2, (p) => broek(p, 113, -108)], [3, (p) => { for (const [x, k] of [[136, 1], [147, 1]]) { p.vorm(FEL[k], (c) => { c.moveTo(x - 3.4, -108); c.lineTo(x + 3.4, -108); c.lineTo(x + 3.4, -94); c.quadraticCurveTo(x + 9, -92, x + 8, -87); c.lineTo(x - 3.4, -87); c.closePath(); }, { diep: 0.6 }); knijper(p, x, -107); } }], [4, (p) => trui(p, 168, -112, "#5d9b6b", 0.8)],
      [5, (p) => { p.blok("#f1cd62", 28, -62, 38, 34, { diep: 0.8 }); for (const x of [32, 62]) knijper(p, x, -61); for (const [x, y] of [[36, -52], [48, -44], [58, -54], [40, -36], [57, -37]]) p.bol("#fff4d0", x, y, 2.2, PLAT); }], [6, (p) => { p.vorm("#a583c4", (c) => { c.moveTo(78, -59); c.lineTo(92, -59); c.lineTo(94, -44); c.lineTo(102, -20); c.lineTo(68, -20); c.lineTo(76, -44); c.closePath(); }, { diep: 0.8 }); p.blok("#8a68ab", 76, -46, 18, 3, PLAT); for (const x of [80, 90]) knijper(p, x, -58); }],
      [7, (p) => trui(p, 122, -60, "#4f86b8", 0.95)], [8, (p) => { for (const [x, k] of [[148, 0], [157, 0], [168, 4], [177, 4]]) { p.vorm(FEL[k], (c) => { c.moveTo(x - 3, -61); c.lineTo(x + 3, -61); c.lineTo(x + 3, -49); c.quadraticCurveTo(x + 7, -47, x + 6, -43); c.lineTo(x - 3, -43); c.closePath(); }, { diep: 0.5 }); knijper(p, x, -61); } }],
      [9, (p) => { p.c.strokeStyle = "#a27a52"; p.vorm("#c2905a", (c) => { c.moveTo(42, -20); c.lineTo(80, -20); c.lineTo(74, -2); c.lineTo(48, -2); c.closePath(); }, { diep: 0.8 }); for (const y of [-15, -10, -5.6]) p.lijn("rgba(90, 50, 20, 0.35)", 0.9, [[46, y], [77, y]]); draai(p, 60, -20, 0, (q) => katMetSokjes(q, q.c), 0.62); draai(p, 100, -118, 0, (q) => { el(q, "#4f86b8", 0, 0, 6.4, 5); q.bol("#4f86b8", 5, -4.6, 3.8, { diep: 0.4 }); q.veel("#e3b04b", [[8.4, -5.4], [12.4, -4.2], [8.4, -3]], PLAT); q.bol("#23262f", 6, -5.4, 0.8, PLAT); q.veel("#3d6fa3", [[-4, 0], [-13, -4], [-10, 2]], PLAT); }); }],
    ],
  },
  // ------------------------------------------------------------------------- een straatje waar de lichten aangaan
  straatje: {
    naam: "Lichtjes in de straat", hoe: "aan",
    magneet: (p) => { p.vorm("#37456b", (c) => gevel(c, [-10, 20, 12, "klok"]), { diep: 1, rand: 0.4 }); p.c.save(); p.c.translate(0, 14); p.vorm("#37456b", (c) => gevel(c, [-10, 20, 18, "klok"]), { diep: 1, rand: 0.4 }); for (const [x, y] of [[-6.4, -15], [1.6, -15]]) p.blok("#ffd67d", x, y, 5, 6, PLAT); p.blok("#ffd67d", -2.4, -24, 5, 5, { rond: 2.4, ...PLAT }); p.blok("#c9503a", -3, -7, 6, 7, PLAT); p.c.restore(); },
    altijd: (p) => {
      p.blok("#1f2a4a", 2, -132, 196, 134, { rond: 6, diep: 0.8 }); const { c } = p; const g = c.createLinearGradient(0, -132, 0, 0); g.addColorStop(0, "#1b2546"); g.addColorStop(1, "#4b5a8c"); c.fillStyle = g; c.beginPath(); c.roundRect(2, -132, 196, 134, 6); c.fill();
      for (const [i, h] of HUIZEN.entries()) p.vorm(["#35426a", "#2f3b60", "#3b4972", "#313d63", "#38456d", "#2e395c"][i], (q) => gevel(q, h), { diep: 0.8, rand: 0.2 });
      c.fillStyle = "rgba(12, 18, 40, 0.75)"; for (const [x, b, h] of HUIZEN) { const n = b > 28 ? 2 : 1; for (let y = -h + 8; y < -24; y += 17) for (let k = 0; k < n; k++) c.fillRect(x + (b * (k + 0.5)) / n - 3.5, y, 7, 10); c.fillRect(x + b / 2 - 4, -15, 8, 15); }
      p.blok("#232d4c", 2, -3, 196, 5, { diep: 0.4 });
    },
    delen: [
      [9, (p) => { glans(p, 26, -114, 22, "255, 244, 205"); p.bol("#fff3cf", 26, -114, 8, { diep: 0.3 }); for (const [x, y] of [[80, -118], [104, -124], [150, -120], [178, -112], [188, -126], [60, -126]]) ster(p, "#fff3cf", x, y, 2.6, 4, 0.1); }],
      ...[[0, 1], [3, 0], [1, 2], [4, 1], [2, 0], [5, 2], [0, 0], [3, 3], [1, 0]].map(([huis, rij], i) => [i, (p) => { const [x, b, h] = HUIZEN[huis]; const n = b > 28 ? 2 : 1; const y = Math.min(-h + 8 + rij * 17, -34); const rijY = -h + 8 + Math.round((y + h - 8) / 17) * 17; for (let k = 0; k < n; k++) lichtje(p, x + (b * (k + 0.5)) / n - 3.5, rijY); if (i % 3 === 0) { p.blok(FEL[(i / 3) % 6], x + b / 2 - 4, -15, 8, 15, { diep: 0.2 }); glans(p, x + b / 2, -18, 9); } }]),
    ],
  },
  // ------------------------------------------------------------------------- een schilderij dat ingekleurd wordt
  schilderij: {
    naam: "Schilderij", hoe: "aan",
    magneet: (p) => { p.vorm("#d9b27d", (c) => { c.moveTo(-15, 2); c.bezierCurveTo(-17, -13, 4, -17, 14, -8); c.bezierCurveTo(21, 0, 11, 5, 6, 5); c.bezierCurveTo(1, 5, 6, 13, -2, 13); c.bezierCurveTo(-9, 13, -14, 9, -15, 2); }, { diep: 1, rand: 0.5 }); for (const [x, y, k] of [[-8, -5, 0], [0, -9, 1], [8, -6, 2], [-9, 4, 3], [9, 0, 5]]) p.bol(FEL[k], x, y, 2.9, { diep: 0.3 }); },
    altijd: (p) => {
      lijnen(p, "#8a5f3a", 5, [[[64, -30], [46, 0]], [[136, -30], [154, 0]], [[100, -130], [100, -118]]]); p.blok("#a27a52", 28, -20, 144, 7, { rond: 1.5, diep: 0.9 });
      p.blok("#fbf8ef", 34, -120, 132, 100, { diep: 1.2 });
      const { c } = p; c.strokeStyle = "rgba(60, 60, 70, 0.55)"; c.lineWidth = 0.9; for (const v of Object.values(DOEK)) { c.beginPath(); v(c); c.stroke(); }
    },
    delen: [["lucht", "#a9d3e6"], ["zon", "#f7c95c"], ["ver", "#8d9fc4"], ["weide", "#8dbb6e"], ["zee", "#5c9fc0"], ["huis", "#f3ecdc"], ["dak", "#c9503a"], ["boom", "#4f8a5b"], ["bloemen", "#ec8fa0"]].map(([deel, kleur], i) => [i, (p) => { const { c } = p; c.save(); c.beginPath(); c.rect(35, -119, 130, 98); c.clip(); p.vorm(kleur, DOEK[deel], { diep: 0.25, rand: 0.2 }); const r = toeval(deel); c.beginPath(); DOEK[deel](c); c.clip(); for (let k = 0; k < 26; k++) { c.strokeStyle = `rgba(${r() < 0.6 ? "255, 255, 255" : "40, 50, 70"}, ${0.05 + r() * 0.09})`; c.lineWidth = 1.4 + r() * 2.4; const [x, y] = [35 + r() * 130, -119 + r() * 98]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9 + r() * 14, y - 3 + r() * 6); c.stroke(); } c.restore(); }])
      .concat([[9, (p) => { const { c } = p; c.strokeStyle = "#8a2f22"; c.lineWidth = 1.1; c.lineCap = "round"; c.beginPath(); c.moveTo(146, -25); c.bezierCurveTo(149, -31, 151, -23, 153, -27); c.bezierCurveTo(155, -30, 157, -24, 161, -27); c.stroke(); draai(p, 172, -16, 0.5, (q) => { q.blok("#c2905a", -1.6, -44, 3.2, 30, { rond: 1.4 }); q.blok("#aeb7b8", -2.2, -52, 4.4, 9, { diep: 0.3 }); q.vorm("#c9503a", (g) => { g.moveTo(-2.4, -52); g.quadraticCurveTo(-3.4, -60, 0, -65); g.quadraticCurveTo(3.4, -60, 2.4, -52); g.closePath(); }, { diep: 0.4 }); }); }]]),
  },
  // ------------------------------------------------------------------------- een vensterbank met katten
  katten: {
    naam: "Katten",
    magneet: (p) => { p.c.save(); p.c.translate(0, 3); p.c.scale(1.12, 1.12); kattenkop(p, p.c, true); p.c.restore(); },
    altijd: (p) => {
      p.blok("#f3ecdc", 22, -130, 156, 112, { rond: 2, diep: 1.3 }); p.blok("#a9d3e6", 29, -123, 142, 98, PLAT); p.c.save(); p.c.beginPath(); p.c.rect(29, -123, 142, 98); p.c.clip(); wolk(p, 66, -100, 1.1); wolk(p, 140, -108, 0.8); p.vorm("#8dbb6e", (c) => { c.moveTo(29, -25); c.lineTo(29, -44); c.quadraticCurveTo(80, -58, 171, -42); c.lineTo(171, -25); c.closePath(); }, PLAT); p.c.restore();
      p.blok("#f3ecdc", 98.4, -123, 3.4, 98, { diep: 0.4 }); p.blok("#fbf7ea", 8, -24, 184, 9, { rond: 2, diep: 1.1 }); p.blok("#e3d9c4", 14, -15, 172, 8, { diep: 0.5 });
    },
    delen: [
      [8, (p) => { glans(p, 150, -106, 40); p.bol("#f7d36a", 150, -106, 9, { diep: 0.4 }); }],
      [5, (p) => { p.lijn("#7a5230", 2.6, [[171, -84], [128, -78]]); for (const [x, y, h] of [[150, -81, 0.3], [138, -79, 2.9], [160, -83, 2.7]]) blad(p, x, y, h, 0.36, "#5d9150"); draai(p, 132, -79, 0, (q) => { el(q, "#c9503a", 0, -5, 6, 5); q.bol("#6b4a38", -4.6, -9, 3.6, { diep: 0.4 }); q.veel("#e3b04b", [[-8, -10], [-12, -8.6], [-8, -7.4]], PLAT); q.bol("#fff", -5.4, -9.8, 0.8, PLAT); }); }],
      [1, (p) => { pad(p, "#b5623c", [[20, -44], [38, -44], [35, -24], [23, -24]]); for (const [h, m] of [[-0.8, 0.9], [0.8, 0.9], [-0.28, 1.2], [0.32, 1.1]]) blad(p, 29, -43, h, m); }],
      [0, (p) => { p.vorm("#c9503a", (c) => { c.moveTo(50, -24); c.quadraticCurveTo(46, -35, 58, -35); c.lineTo(112, -35); c.quadraticCurveTo(124, -35, 120, -24); c.closePath(); }, { diep: 0.7 }); lijnen(p, "#f1cd62", 1.4, [[[56, -29.6], [114, -29.6]]]); }],
      [2, (p) => draai(p, 80, -33, 0, (q) => katMetBles(q, q.c), 1.12)], [3, (p) => draai(p, 142, -24, 0, (q) => katMetSokjes(q, q.c), 1.12)],
      [4, (p) => { p.bol("#a583c4", 178, -31, 7, { diep: 0.6 }); p.c.strokeStyle = "rgba(255, 255, 255, 0.5)"; p.c.lineWidth = 0.9; for (const h of [-0.7, 0, 0.7]) { p.c.beginPath(); p.c.ellipse(178, -31, 6.4, 2.6, h, 0, ROND); p.c.stroke(); } p.c.strokeStyle = "#a583c4"; p.c.lineWidth = 1.2; p.c.beginPath(); p.c.moveTo(174, -25.4); p.c.bezierCurveTo(166, -10, 186, -14, 176, 0); p.c.stroke(); }],
      [6, (p) => { p.vorm("#4f86b8", (c) => { c.moveTo(94, -24); c.lineTo(114, -24); c.lineTo(111, -31); c.lineTo(97, -31); c.closePath(); }, { diep: 0.6 }); for (const [x, y] of [[99, -32], [103, -33], [107, -32], [104, -35]]) p.bol("#a8623a", x, y, 2, { diep: 0.2 }); }],
      [7, (p) => { p.lijn("#8a5f3a", 1.8, [[14, -92], [44, -78]]); p.lijn("#f3efe4", 0.7, [[44, -78], [48, -58]]); for (const h of [-0.5, 0, 0.5]) draai(p, 48, -58, h, (q) => el(q, FEL[h ? 0 : 1], 0, 6, 2.2, 6.4, { diep: 0.3 })); }],
      [9, (p) => { for (const [x, y, m] of [[78, -88, 1], [142, -58, 0.8]]) p.vorm("#fff4d0", (c) => { for (const [a, b, r] of [[0, 0, 5]]) { c.moveTo(x + a, y + b); c.arc(x + a, y + b, r * m, 0, ROND); } }, { diep: 0.3 }); for (const [x, y] of [[78, -86], [142, -56.6]]) p.tekst("prr", x, y, { maat: 4.6, kleur: "#5b3a1c", dik: 700 }); }],
    ],
  },
  // ------------------------------------------------------------------------- eieren die uitkomen
  kuikens: {
    naam: "Kuikens",
    magneet: (p) => { p.c.save(); p.c.translate(0, 15); p.c.scale(1.15, 1.15); kuiken(p, 0, 0); p.c.restore(); },
    altijd: (p) => {
      p.blok("#b98a5b", 8, -8, 184, 8, { diep: 0.7 }); const r = toeval("nest");
      for (let i = 0; i < 90; i++) { const x = 18 + r() * 164; const h = 13 * Math.sin(((x - 18) / 164) * Math.PI); p.lijn(["#e0b967", "#cfa351", "#b98a3e"][i % 3], 1.5, [[x - 11, -9 - r() * h], [x + 11, -9 - r() * h]], { diep: 0.2 }); }
    },
    delen: [...[36, 68, 100, 132, 164].map((x, i) => [i, (p) => ei(p, x, -11 - (i % 2) * 2, i % 2 ? "#e6cfa6" : "#f3e6cc", 1.5)]), ...[68, 164, 36, 132, 100].map((x, i) => [5 + i, (p) => { kuiken(p, x, -11 - (Math.round((x - 36) / 32) % 2) * 2, i % 2 ? 1 : -1, 1.5); }])],
    voor: (p) => { const r = toeval("nestvoor"); for (let i = 0; i < 46; i++) { const x = 14 + r() * 172; p.lijn(["#e0b967", "#cfa351", "#b98a3e"][i % 3], 1.5, [[x - 10, -7 - r() * 5], [x + 10, -7 - r() * 5]], { diep: 0.25 }); } },
  },
  // ------------------------------------------------------------------------- een pizza die belegd wordt
  pizza: {
    naam: "Pizza",
    magneet: (p) => { p.vorm("#d9a35c", (c) => { c.moveTo(-14, -11); c.quadraticCurveTo(0, -19, 14, -11); c.lineTo(12, -6); c.lineTo(-12, -6); c.closePath(); }, { diep: 0.8 }); p.veel("#f4cf6a", [[-12, -8], [12, -8], [0, 17]], { diep: 1 }); for (const [x, y] of [[-4, -3], [4, 0], [-0.6, 7]]) p.bol("#c0392e", x, y, 2.8, { diep: 0.3 }); },
    altijd: (p) => { p.blok("#a27a52", 158, -72, 38, 10, { rond: 4, diep: 0.8 }); el(p, "#b98a5b", 98, -66, 66, 62, { diep: 1.2 }); el(p, "#e3bd84", 98, -67, 57, 53, { diep: 0.7, rand: 0.5 }); },
    delen: [
      [0, (p) => el(p, "#c9472f", 98, -67, 50, 46, { diep: 0.3 })],
      [1, (p) => { p.vorm("#f6dc8c", (c) => { for (let i = 0; i <= 40; i++) { const g = (i / 40) * ROND; const s = 1 + Math.sin(g * 7) * 0.05 + Math.cos(g * 11) * 0.03; c.lineTo(98 + Math.cos(g) * 46 * s, -67 + Math.sin(g) * 42 * s); } c.closePath(); }, { diep: 0.4 }); }],
      ...[[2, [[72, -84], [112, -92], [130, -64]]], [6, [[96, -66], [74, -54], [110, -44]]]].map(([i, l]) => [i, (p) => { for (const [x, y] of l) { p.bol("#b93a2c", x, y, 8, { diep: 0.5, rand: 0.4 }); for (const [a, b] of [[-3, -2], [2, 2], [3, -3]]) p.bol("#e0705a", x + a, y + b, 1.2, PLAT); } }]),
      [3, (p) => { for (const [x, y, h] of [[92, -88, 0.3], [128, -80, -0.8], [62, -68, 1.2], [92, -38, -0.4]]) draai(p, x, y, h, (q) => { q.vorm("#efe3cc", (c) => { c.moveTo(-6, -1); c.bezierCurveTo(-6, -8, 6, -8, 6, -1); c.lineTo(2.4, -1); c.lineTo(2, 5); c.lineTo(-2, 5); c.lineTo(-2.4, -1); c.closePath(); }, { diep: 0.4 }); }); }],
      [4, (p) => { for (const [x, y] of [[82, -70], [112, -76], [118, -54], [86, -96], [66, -56], [100, -50]]) { p.bol("#2f2a33", x, y, 3.4, { diep: 0.4 }); p.bol("#f0cf7a", x, y, 1.3, PLAT); } }],
      [5, (p) => { p.c.lineCap = "round"; for (const [x, y, h] of [[104, -84, 0.2], [76, -76, 2], [124, -72, 4], [88, -52, 1], [106, -60, 5]]) draai(p, x, y, h, ({ c }) => { c.strokeStyle = "#5d9b52"; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 5, 0.3, 2.6); c.stroke(); }); }],
      [7, (p) => { p.c.strokeStyle = "#a8629a"; p.c.lineWidth = 1.5; for (const [x, y] of [[84, -82], [120, -88], [116, -66], [78, -44]]) for (const r of [5.4, 3]) { p.c.beginPath(); p.c.arc(x, y, r, 0.2, 5.4); p.c.stroke(); } }],
      [8, (p) => { for (const [x, y, h] of [[98, -78, -0.4], [90, -62, 2.2], [112, -84, 0.9]]) blad(p, x, y, h, 0.5, "#3f7a45"); }],
      [9, (p) => { p.c.lineCap = "round"; for (const x of [72, 98, 124]) { p.c.strokeStyle = "rgba(255, 255, 255, 0.75)"; p.c.lineWidth = 3; p.c.beginPath(); p.c.moveTo(x, -112); p.c.bezierCurveTo(x - 7, -119, x + 7, -124, x, -133); p.c.stroke(); } draai(p, 20, -20, -0.2, (q) => glas(q, 0, 16, 1.5)); }],
    ],
  },
  // ------------------------------------------------------------------------- een ijsje dat steeds hoger wordt
  ijsje: {
    naam: "IJsje",
    magneet: (p) => { p.veel("#d9a35c", [[-8, -1], [8, -1], [0, 18]], { diep: 1 }); lijnen(p, "rgba(120, 70, 25, 0.45)", 0.9, [[[-5, -1], [2, 12]], [[5, -1], [-2, 12]]]); p.bol("#f4c1c4", -4.6, -5, 6.4, { diep: 0.8, rand: 0.5 }); p.bol("#fbf3e4", 4.6, -5, 6.4, { diep: 0.8, rand: 0.5 }); p.bol("#8a5a3a", 0, -12, 6.4, { diep: 0.8, rand: 0.5 }); },
    altijd: (p) => { el(p, "rgba(40, 30, 25, 0.16)", 100, -1, 26, 3, PLAT); pad(p, "#d9a35c", [[84, -38], [116, -38], [104, -2], [96, -2]], { diep: 1 }); p.c.save(); p.c.beginPath(); p.c.moveTo(84, -38); p.c.lineTo(116, -38); p.c.lineTo(104, -2); p.c.lineTo(96, -2); p.c.clip(); for (let i = -6; i < 9; i++) lijnen(p, "rgba(120, 70, 25, 0.4)", 1, [[[70 + i * 7, -40], [92 + i * 7, 0]], [[130 - i * 7, -40], [108 - i * 7, 0]]]); p.c.restore(); p.blok("#e3b26e", 81, -42, 38, 6, { rond: 2, diep: 0.6 }); },
    delen: [["#f4c1c4", 100, -45], ["#fbf3e4", 97, -58], ["#8a5a3a", 103, -68], ["#b9d99a", 98, -78], ["#f6dc8c", 102, -88], ["#c9b0e0", 98, -97], ["#e58a7a", 101, -106]].map(([k, x, y], i) => [i, (p) => { const r = 14.6 - i * 1.05; p.vorm(k, (c) => { c.arc(x, y, r, Math.PI, 0); for (let q = 4; q >= 0; q--) c.quadraticCurveTo(x - r + (q + 0.5) * (r * 0.4), y + r * 0.42, x - r + q * r * 0.4, y); c.closePath(); }, { diep: 0.8, rand: 0.5 }); }])
      .concat([[7, (p) => { const r = toeval("hagel"); for (let i = 0; i < 26; i++) { const y = -114 + r() * 64; const b = 8 + ((y + 114) / 64) * 5; draai(p, 100 + (r() - 0.5) * 2 * b, y, r() * 3, (q) => q.blok(FEL[i % 6], -1.8, -0.7, 3.6, 1.4, { rond: 0.7, ...PLAT })); } }], [8, (p) => { draai(p, 112, -96, 0.5, (q) => { q.blok("#e0ab62", -3.4, -26, 6.8, 28, { rond: 1.4, diep: 0.6 }); lijnen(q, "#b37a35", 0.8, [[[-1.2, -25], [-1.2, 0]], [[1.4, -25], [1.4, 0]]]); }); }], [9, (p) => { p.lijn("#5d9b52", 1.2, [[101, -120], [105, -129]]); p.bol("#cf3f3a", 101, -117.4, 4.4, { diep: 0.5, rand: 0.7 }); for (const [x, y, k] of [[60, -92, 0], [142, -84, 2], [56, -58, 3], [146, -52, 1], [66, -118, 5], [138, -118, 4]]) ster(p, FEL[k], x, y, 5); }]]),
  },
};

/** Een trui of shirt aan de lijn, met (x, y) in het midden bovenaan. */
function trui(p, x, y, kleur, m = 1) {
  draai(p, x, y, 0, (q) => {
    q.vorm(kleur, (c) => { for (const [i, w] of [[-7, 0], [-17, 7], [-13, 15], [-9, 12], [-9, 34], [9, 34], [9, 12], [13, 15], [17, 7], [7, 0]].entries()) i ? c.lineTo(...w) : c.moveTo(...w); c.quadraticCurveTo(0, 6, -7, 0); }, { diep: 0.8 });
    q.blok("rgba(255, 255, 255, 0.4)", -9, 19, 18, 3.4, PLAT);
    for (const k of [-6, 6]) knijper(q, k, 1);
  }, m);
}
function broek(p, x, y) {
  p.vorm("#3d5f8a", (c) => { c.moveTo(x - 10, y); c.lineTo(x + 10, y); c.lineTo(x + 12, y + 36); c.lineTo(x + 3, y + 36); c.lineTo(x, y + 13); c.lineTo(x - 3, y + 36); c.lineTo(x - 12, y + 36); c.closePath(); }, { diep: 0.8 });
  p.blok("#2f4a6c", x - 10, y, 20, 3.4, PLAT);
  for (const k of [-7, 7]) knijper(p, x + k, y + 1);
}

/** De vlakken van het schilderij, van achter naar voren. */
const DOEK = {
  lucht: (c) => c.rect(35, -119, 130, 62),
  zon: (c) => { c.moveTo(147, -100); c.arc(136, -100, 11, 0, ROND); },
  ver: (c) => { c.moveTo(35, -57); c.lineTo(35, -72); c.lineTo(56, -92); c.lineTo(74, -74); c.lineTo(94, -100); c.lineTo(122, -70); c.lineTo(142, -80); c.lineTo(165, -64); c.lineTo(165, -57); c.closePath(); },
  zee: (c) => { c.moveTo(96, -57); c.lineTo(165, -57); c.lineTo(165, -38); c.quadraticCurveTo(126, -36, 96, -57); c.closePath(); },
  weide: (c) => { c.moveTo(35, -57); c.lineTo(96, -57); c.quadraticCurveTo(126, -36, 165, -38); c.lineTo(165, -21); c.lineTo(35, -21); c.closePath(); },
  huis: (c) => c.rect(52, -56, 24, 20),
  dak: (c) => { c.moveTo(47, -55); c.lineTo(64, -72); c.lineTo(81, -55); c.closePath(); },
  boom: (c) => { c.moveTo(108, -30); c.lineTo(108, -44); c.bezierCurveTo(92, -46, 94, -68, 110, -70); c.bezierCurveTo(126, -70, 128, -46, 112, -44); c.lineTo(112, -30); c.closePath(); },
  bloemen: (c) => { for (const [x, y] of [[42, -28], [54, -26], [66, -30], [84, -26], [94, -30], [124, -27], [138, -30], [152, -34]]) { c.moveTo(x + 3, y); c.arc(x, y, 3, 0, ROND); } },
};
