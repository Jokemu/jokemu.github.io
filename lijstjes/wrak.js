// Een total loss Porsche in een schuur, die bij elk vinkje een beetje verder wordt opgeknapt. De maten zijn die van de 924
// zelf (dorp/auto.js): 124 breed, neus naar rechts, de grond op y = 0.

import { WIELEN, auto, koets, wiel } from "../dorp/auto.js?v=1";
import { klaplampen } from "../dorp/kerstauto.js?v=4";
import { toeval } from "../dorp/papier.js?v=3";
import { PLAT, ROND, blad, draai, el, glans } from "./knipsels.js?v=1";

const MAAT = 1.42;
const opAuto = (teken) => (p) => draai(p, 12, 0, 0, teken, MAAT);
const ROEST = "#96603f";

/** Dezelfde koets, maar dan met een ingezakt dak en een kreukelneus. */
function kreukel(k) {
  k.moveTo(2, -25); k.lineTo(4.4, -27.9); k.lineTo(13, -27.6); k.lineTo(18, -29.6); k.lineTo(27, -29.6);
  k.quadraticCurveTo(30.6, -30.8, 34.8, -36.4); k.lineTo(41, -36.6); k.lineTo(47.4, -33.8); k.lineTo(54, -35.8); k.lineTo(61.4, -36);
  k.lineTo(79.5, -26.2); k.lineTo(86, -27.4); k.lineTo(90.4, -23.4); k.lineTo(96.8, -26.6); k.lineTo(101, -21.6); k.lineTo(107, -22.6); k.lineTo(110.4, -17.6); k.lineTo(114.4, -17); k.lineTo(112.6, -12.8); k.lineTo(115.4, -9.6); k.lineTo(113, -7);
  k.lineTo(91, -7.7); k.lineTo(40, -7.8); k.lineTo(17.4, -8.5); k.lineTo(8.5, -10.8); k.lineTo(6.1, -18.7); k.lineTo(2, -19); k.closePath();
}
/** Rechtgezet, maar nog zonder neus. */
const zonderNeus = (k) => {
  k.moveTo(2, -25); k.lineTo(4.4, -27.9); k.quadraticCurveTo(16, -28.7, 27, -30); k.quadraticCurveTo(30.6, -30.8, 34.8, -37.3); k.quadraticCurveTo(43, -38.4, 52.5, -38.3); k.quadraticCurveTo(59, -38.2, 62.7, -37);
  k.lineTo(79.5, -26.2); k.quadraticCurveTo(85, -26.6, 91.4, -25.6); k.quadraticCurveTo(102, -24.2, 110, -22.2); k.lineTo(110.6, -7.2);
  k.lineTo(91, -7.7); k.lineTo(40, -7.8); k.lineTo(17.4, -8.5); k.lineTo(8.5, -10.8); k.lineTo(6.1, -18.7); k.lineTo(2, -19); k.closePath();
};
const zijruit = (k) => { k.moveTo(46.7, -35.9); k.lineTo(53.9, -35.9); k.quadraticCurveTo(59.4, -35.5, 64.5, -32.6); k.quadraticCurveTo(70, -29.2, 74.8, -25.5); k.lineTo(49, -25.1); k.closePath(); };
const achterzijruit = (k) => { k.moveTo(44.9, -35.9); k.lineTo(39.6, -35.8); k.quadraticCurveTo(38.2, -35.7, 37.4, -34.6); k.lineTo(33.7, -29.4); k.quadraticCurveTo(33, -28.1, 34.6, -27.7); k.lineTo(46.6, -25.5); k.closePath(); };
const achterruit = (k) => { k.moveTo(8.6, -30); k.quadraticCurveTo(21, -34.6, 34.7, -37.3); k.quadraticCurveTo(30.8, -31.4, 27, -30.6); k.lineTo(10, -29.4); k.closePath(); };
const deur = (k) => { k.moveTo(47, -25.3); k.quadraticCurveTo(45.6, -21, 46.6, -17.6); k.quadraticCurveTo(47.4, -13, 49.2, -9); k.lineTo(80.2, -8.8); k.quadraticCurveTo(82.6, -14.6, 81.2, -20.4); k.quadraticCurveTo(80.8, -23.4, 76.8, -25.5); k.closePath(); };

/** De kale auto: gaten waar ruiten, deur en wielen horen. */
function casco(p, vorm) {
  const { c } = p;
  p.veel("#2b2320", [[14, -9.4], [112, -9], [110, -5.2], [91, -4.7], [40, -4.8], [18, -6.4]], { diep: 0.5, rand: 0.1 });
  p.vorm(ROEST, vorm, { diep: 1.2, rand: 0.4 });
  c.save(); c.beginPath(); vorm(c); c.clip();
  // Roest in plakken, en onder de vouw is hij het ergst
  const r = toeval("roest");
  for (let i = 0; i < 70; i++) {
    const [x, y, s] = [r() * 122, -8 - r() ** 1.4 * 30, 0.8 + r() ** 2 * 4.2];
    c.fillStyle = ["rgba(94, 48, 26, 0.5)", "rgba(178, 104, 54, 0.5)", "rgba(66, 36, 24, 0.42)", "rgba(148, 152, 156, 0.5)"][Math.floor(r() * 4)];
    c.beginPath(); c.ellipse(x, y, s * 1.5, s, r() * 3, 0, ROND); c.fill();
  }
  const donker = c.createLinearGradient(0, -22, 0, -7);
  donker.addColorStop(0, "rgba(40, 20, 12, 0)"); donker.addColorStop(1, "rgba(40, 20, 12, 0.5)");
  c.fillStyle = donker; c.fillRect(0, -22, 124, 16);
  c.fillStyle = "#14100f";
  for (const [x, y] of WIELEN) { c.beginPath(); c.ellipse(x, y + 0.6, 11.4, 10.8, 0, Math.PI, 0); c.lineTo(x + 11.4, 0); c.lineTo(x - 11.4, 0); c.fill(); }
  c.restore();
  for (const [x, y] of WIELEN) { el(p, "#6f6a66", x, y, 4, 4, { diep: 0.3, rand: 0.2 }); el(p, "#3a3533", x, y, 1.6, 1.6, PLAT); }
  // Waar je naar binnen kijkt
  for (const gat of [zijruit, achterzijruit, achterruit, deur]) { p.vorm("#1c1716", gat, { diep: 0, rand: 0 }); }
  c.save(); c.beginPath(); zijruit(c); deur(c); c.clip();
  p.vorm("#6b2f3a", (k) => { k.moveTo(50, -10); k.lineTo(46, -30.6); k.quadraticCurveTo(45.6, -33.6, 48, -33.8); k.quadraticCurveTo(50.6, -33.8, 51.2, -31); k.lineTo(55, -17.6); k.lineTo(66, -16.4); k.quadraticCurveTo(68.4, -15.6, 67.6, -10); k.closePath(); }, { diep: 0.3, rand: 0.25 });
  p.lijn("#4a4644", 0.9, [[71, -20], [66.4, -27.4]]); p.lijn("#5b5654", 1.1, [[64, -26.4], [68.6, -29]]);
  c.restore();
  p.lijn("#2b2320", 0.5, [[46.8, -36], [47, -25.3]]);
}

/** Opgekrulde grassprieten vanaf de grond. */
const gras = (p, x, m, tinten = ["#4f7a43", "#6d9a52", "#3f6539"]) => { for (const [i, [h, l]] of [[-0.6, 9], [-0.32, 14], [-0.08, 17], [0.18, 13], [0.42, 15], [0.7, 9]].entries()) draai(p, x + (i - 2.5) * 1.4 * m, 0, h, (q) => q.vorm(tinten[i % 3], (c) => { c.moveTo(-1.3, 0); c.quadraticCurveTo(-1.2, -l * 0.6, 1.6, -l); c.quadraticCurveTo(1.6, -l * 0.5, 1.3, 0); c.closePath(); }, { diep: 0.3, rand: 0.2 }), m); };
const stenen = (p, x) => { for (const [i, [d, k]] of [[0, "#a9533f"], [0.8, "#b8644a"], [-0.5, "#8c4038"]].entries()) p.blok(k, x - 6.4 + d, -2.6 * (i + 1), 12.8, 2.5, { rond: 0.3, diep: 0.35, rand: 0.3 }); };
const kip = (p) => {
  p.lijn("#d9912f", 0.7, [[-1.2, 0], [-1, -3]]); p.lijn("#d9912f", 0.7, [[1.2, 0], [1, -3]]);
  p.vorm("#f4ecdc", (c) => { c.moveTo(-7.4, -10.6); c.quadraticCurveTo(-3.4, -8, 0, -8.4); c.quadraticCurveTo(2.4, -9, 2.8, -13); c.quadraticCurveTo(5.4, -15.4, 7, -12.4); c.quadraticCurveTo(7.4, -2.2, 0.2, -2.2); c.quadraticCurveTo(-6.4, -2.2, -7.4, -10.6); }, { diep: 0.6, rand: 0.5 });
  p.vorm("#e0d3bb", (c) => { c.moveTo(-3.6, -7); c.quadraticCurveTo(0, -8, 2.4, -5.6); c.quadraticCurveTo(-0.4, -3.4, -3.6, -7); }, PLAT);
  p.vorm("#d5402f", (c) => { c.moveTo(3, -13.4); c.quadraticCurveTo(3, -16, 4.2, -15); c.quadraticCurveTo(5, -16.8, 5.8, -14.8); c.quadraticCurveTo(7, -15.4, 6.6, -13); c.closePath(); }, { diep: 0.2, rand: 0 });
  p.veel("#e6a22e", [[6.9, -12.6], [9.2, -11.6], [6.8, -10.8]], { diep: 0.2, rand: 0 }); el(p, "#d5402f", 6.5, -9.7, 0.8, 1.2, PLAT); el(p, "#26211e", 5.3, -12.3, 0.55, 0.55, PLAT);
};
const schitter = (p, x, y, m) => p.vorm("#fffdf2", (c) => { for (let i = 0; i < 8; i++) { const [h, l] = [(i * Math.PI) / 4, i % 2 ? 0.9 : 4.4]; c[i ? "lineTo" : "moveTo"](x + Math.sin(h) * l * m, y - Math.cos(h) * l * m); } c.closePath(); }, { diep: 0.15, rand: 0 });

export const wrak = {
  naam: "Total loss Porsche",
  magneet: (p) => draai(p, -21, 11, 0, (q) => {
    casco(q, kreukel);
    q.vorm("#4f86b8", deur, { diep: 0.4 });
    wiel(q, ...WIELEN[0]); stenen(q, WIELEN[1][0]);
  }, 0.345),
  altijd: (p) => {
    const { c } = p;
    // De schuur: planken, een balk, een raampje en een lamp
    p.blok("#8b7358", 12, -120, 176, 116, { diep: 1 });
    const r = toeval("schuur");
    for (let x = 12; x < 186; x += 14.7) { c.fillStyle = `rgba(${r() < 0.5 ? "50, 32, 18" : "240, 214, 170"}, ${0.05 + r() * 0.1})`; c.fillRect(x, -119, 14.7, 114); c.fillStyle = "rgba(48, 32, 20, 0.5)"; c.fillRect(x, -119, 0.8, 114); for (let k = 0; k < 2; k++) { c.fillStyle = "rgba(50, 32, 18, 0.28)"; c.beginPath(); c.ellipse(x + 3 + r() * 8, -110 + r() * 90, 1, 1.9, 0, 0, ROND); c.fill(); } }
    p.veel("#5f4a36", [[4, -118], [196, -118], [190, -128], [10, -128]], { diep: 0.9 });
    p.blok("#efe6d2", 24, -104, 32, 25, { rond: 0.6, diep: 0.7 }); p.blok("#a9cbd8", 26.4, -101.6, 27.2, 20.2, PLAT); c.fillStyle = "rgba(255, 255, 255, 0.4)"; c.beginPath(); c.moveTo(29, -81.4); c.lineTo(41, -101.6); c.lineTo(47, -101.6); c.lineTo(35, -81.4); c.fill(); p.blok("#efe6d2", 39.2, -101.6, 1.7, 20.2, PLAT); p.blok("#efe6d2", 26.4, -92.4, 27.2, 1.7, PLAT);
    // Plank met blikken, en gereedschap eronder
    p.blok("#5f4a36", 134, -88, 44, 3, { diep: 0.6 });
    for (const [x, b, h, k] of [[137, 9, 12, "#c23a2d"], [148, 7, 9, "#efb83e"], [157, 10, 14, "#4f86b8"], [169, 7, 10, "#e9e2d2"]]) { p.blok(k, x, -88 - h, b, h, { rond: 0.8, diep: 0.5 }); c.fillStyle = "rgba(255, 255, 255, 0.35)"; c.fillRect(x, -88 - h * 0.66, b, h * 0.3); }
    p.lijn("#3a3c42", 2.2, [[142, -82], [142, -70]]); el(p, "#3a3c42", 142, -68.6, 2.8, 2.8, { diep: 0.3 }); p.lijn("#3a3c42", 1.6, [[168, -83], [168, -72]]); p.blok("#c23a2d", 166.2, -84, 3.6, 7, { rond: 1.4, diep: 0.4 });
    p.lijn("#3a3029", 0.9, [[96, -119], [96, -108]]); glans(p, 96, -99, 30, "255, 226, 160"); p.vorm("#3f6b5c", (k) => { k.moveTo(86, -101); k.quadraticCurveTo(88, -109, 96, -109); k.quadraticCurveTo(104, -109, 106, -101); k.closePath(); }, { diep: 0.6 }); el(p, "#fff3cf", 96, -100.4, 3.4, 2.6, PLAT);
    // De betonnen vloer
    p.veel("#b5aea2", [[2, 0], [198, 0], [188, -9], [12, -9]], { diep: 0.5 }); el(p, "rgba(20, 16, 24, 0.3)", 102, -1, 88, 3.2, PLAT); el(p, "rgba(30, 26, 40, 0.28)", 156, -4.4, 11, 1.8, PLAT);
  },
  delen: [
    // De koets, van kreukel tot lak. Elke laag gaat over de vorige heen
    [-1, opAuto((p) => {
      casco(p, kreukel);
      p.lijn("rgba(40, 20, 12, 0.6)", 0.5, [[86, -27.2], [92, -18], [89, -12]]); p.lijn("rgba(40, 20, 12, 0.6)", 0.5, [[97, -26], [99, -19]]); p.lijn("rgba(255, 220, 190, 0.3)", 0.5, [[90.6, -23], [95, -15]]); p.lijn("rgba(40, 20, 12, 0.55)", 0.5, [[42, -36.2], [47.4, -33.6], [53, -35.6]]);
      // Een koplamp aan zijn draadje
      p.lijn("#26211e", 0.5, [[111, -17], [114.6, -16], [116.8, -12.6], [116.6, -9.8]]); el(p, "#d8d4c6", 116.8, -8, 2.3, 2.3, { diep: 0.4 }); el(p, "#f2efe2", 116.4, -8.4, 1.2, 1.2, PLAT);
    }), { tot: 1 }],
    [1, opAuto((p) => { casco(p, zonderNeus); p.blok("#2b2320", 107.6, -21, 3, 12, { rond: 0.6, diep: 0.2 }); }), { hoe: "klop", tot: 7 }],
    // Een deur van een andere auto
    [2, opAuto((p) => { p.vorm("#4f86b8", deur, { diep: 0.9, rand: 0.5 }); p.c.save(); p.c.beginPath(); deur(p.c); p.c.clip(); p.c.fillStyle = "rgba(255, 255, 255, 0.22)"; p.c.fillRect(44, -26, 40, 5); p.c.fillStyle = "rgba(20, 30, 50, 0.2)"; p.c.fillRect(44, -16.4, 40, 9); p.c.restore(); p.blok("#1b1d21", 47.8, -22, 6.6, 1, { rond: 0.4, diep: 0.2, rand: 0 }); }), { tot: 7 }],
    // Ruiten
    [5, opAuto((p) => { for (const ruit of [achterruit, achterzijruit, zijruit]) { p.vorm("rgba(160, 202, 216, 0.72)", ruit, { diep: 0.3, rand: 0.7 }); p.c.save(); p.c.beginPath(); ruit(p.c); p.c.clip(); p.c.fillStyle = "rgba(255, 255, 255, 0.42)"; for (const x of [16, 38, 56]) { p.c.beginPath(); p.c.moveTo(x, -24); p.c.lineTo(x + 8, -39); p.c.lineTo(x + 12, -39); p.c.lineTo(x + 4, -24); p.c.fill(); } p.c.restore(); } p.lijn("#1b1d21", 1.3, [[62.5, -37], [79.4, -26.4]], { rond: false }); }), { hoe: "aan", tot: 7 }],
    // Een rode neus, ook ergens gevonden
    [6, opAuto((p) => { const { c } = p; c.save(); c.beginPath(); c.rect(107, -40, 30, 44); c.clip(); p.vorm("#c8412f", koets, { diep: 0.8, rand: 0.5 }); c.restore(); p.lijn("rgba(40, 14, 10, 0.55)", 0.5, [[107.2, -22.8], [107.4, -7.4]]); p.vorm("#1b1d21", (k) => { k.moveTo(120.4, -15); k.quadraticCurveTo(121.6, -15.9, 123.4, -15.7); k.quadraticCurveTo(125, -15.4, 124.5, -14.6); k.lineTo(124.1, -11.7); k.lineTo(120.4, -9.3); k.closePath(); }, { diep: 0.4, rand: 0 }); p.veel("#e58a1f", [[121.2, -14.1], [124.1, -14], [123.8, -12], [121.2, -11.7]], PLAT); }), { tot: 7 }],
    // In de grondverf, met krant op de ruiten
    [7, opAuto((p) => {
      auto(p, { lak: "#c2bcb0", verf: (q) => { q.c.fillStyle = "rgba(214, 206, 190, 0.5)"; q.c.fillRect(0, -40, 124, 40); } }, "boven");
      for (const ruit of [achterruit, achterzijruit, zijruit]) { p.vorm("#efe8d6", ruit, { diep: 0.3, rand: 0.3 }); p.c.save(); p.c.beginPath(); ruit(p.c); p.c.clip(); p.c.fillStyle = "rgba(50, 46, 42, 0.4)"; for (let y = -37; y < -24; y += 1.5) for (let x = 8; x < 78; x += 9) p.c.fillRect(x + (y % 2), y, 7.4, 0.55); p.c.restore(); p.c.beginPath(); ruit(p.c); p.c.strokeStyle = "#4f8fc4"; p.c.lineWidth = 0.9; p.c.stroke(); }
    }), { hoe: "verf", tot: 8 }],
    [8, opAuto((p) => auto(p, {}, "boven")), { hoe: "verf" }],
    // Op stenen, tot de wielen er zijn
    [-1, opAuto((p) => stenen(p, WIELEN[0][0])), { tot: 3 }], [-1, opAuto((p) => stenen(p, WIELEN[1][0])), { tot: 4 }],
    [3, opAuto((p) => wiel(p, ...WIELEN[0]))], [4, opAuto((p) => wiel(p, ...WIELEN[1]))],
    // Klaplampen open, en glimmen
    [9, opAuto((p) => {
      klaplampen(p.c, 1, { licht: (k) => k, nacht: 0.75, kleur: "#777a82", gloei: (_, x, y, s) => glans(p, x, y, s) });
      // De lichtbundel laten uitdoven voor de rand van het plaatje
      const { c } = p;
      const rand = c.createLinearGradient(125.4, 0, 138, 0);
      rand.addColorStop(0, "rgba(0, 0, 0, 0)"); rand.addColorStop(1, "#000");
      c.save(); c.globalCompositeOperation = "destination-out"; c.fillStyle = rand; c.fillRect(125.4, -60, 20, 53); c.restore();
      for (const [x, y, m] of [[90, -23.4, 1], [56, -37.6, 0.8], [20, -26, 0.7]]) schitter(p, x, y, m);
    }), { hoe: "aan" }],
    // Wat er in al die jaren op en omheen is gaan wonen
    [-1, (p) => { for (const [x, m] of [[20, 1], [36, 0.8], [78, 1.1], [104, 0.8], [128, 1], [178, 1.15], [189, 0.8]]) gras(p, x, m); draai(p, 134, -34, 0.1, (q) => { q.lijn("#6b4a30", 1.4, [[0, 4], [0.6, -14]]); for (const [x, y, h] of [[0, -4, -1.1], [0.4, -8, 1], [0.6, -13, -0.5], [0.6, -14, 0.5]]) blad(q, x, y, h, 0.5, "#5f9150"); }); }, { tot: 0, weg: "weg" }],
    [-1, (p) => draai(p, 78, -48.4, 0, kip, 1.15), { tot: 0, weg: "vlieg" }],
  ],
};
