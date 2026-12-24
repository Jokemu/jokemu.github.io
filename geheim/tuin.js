// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Slot voor 23 juni: een potloodtekening van Emma's huis die je zelf inkleurt. Daarna groeien er
// planten waar je tikt, binnen en buiten, tot het avond wordt en alle lampjes aangaan.
// Maten hier: (0, 0) is linksboven, `k` is hoe groot alles staat.

import { klem, maakVel, meng, toeval, tussen, zetVel } from "../dorp/papier.js?v=2";
import { gloed, woordStippen } from "./licht.js?v=1";
import { tekenEmma, tekenKip } from "./poppen.js?v=1";

const LADDER = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84];
const AVOND = 24; // zoveel keer planten tot het avond is
const VERDIEPINGEN = [[-12, -116], [-124, -228], [-236, -386]]; // vloer en plafond, vanaf de voet van het huis
/** Dingen die iets terugdoen: [x, y, breed, hoog, wat, zin]. */
const PLEKJES = [
  [38, -190, 62, 60, "piano", "Nog een keer. Niemand hoort het verschil."],
  [92, -76, 42, 50, "kip", "Tok. De kip eet gewoon mee."],
];

/** De bloemen. De voet staat op (0, 0). */
const BLOEMEN = {
  zonnebloem(p, c) {
    p.lijn("#5f8f45", 3.4, [[0, 0], [1, -34], [0, -68]]);
    p.vorm("#6fa04f", (q) => q.ellipse(9, -26, 10, 4.6, -0.5, 0, 7), { diep: 0.5 });
    p.vorm("#6fa04f", (q) => q.ellipse(-9, -38, 10, 4.6, 0.5, 0, 7), { diep: 0.5 });
    for (let i = 0; i < 14; i++) {
      const h = (i / 14) * Math.PI * 2;
      p.vorm(i % 2 ? "#f6c63c" : "#f2b32c", (q) => q.ellipse(Math.cos(h) * 12, -70 + Math.sin(h) * 12, 7.5, 3.6, h, 0, 7), { diep: 0.3 });
    }
    p.bol("#6d4527", 0, -70, 8, { diep: 0.5 });
    c.fillStyle = "#8d6038";
    for (let i = 0; i < 12; i++) c.fillRect(Math.cos(i * 2.4) * (i * 0.5) - 0.6, -70.6 + Math.sin(i * 2.4) * (i * 0.5), 1.3, 1.3);
  },
  klaproos(p) {
    p.lijn("#5f8f45", 2, [[0, 0], [-2, -22], [0, -44]]);
    p.vorm("#6fa04f", (q) => q.ellipse(6, -13, 8, 3, -0.7, 0, 7), { diep: 0.4 });
    p.vorm("#d8402f", (q) => q.ellipse(-6, -47, 9, 8, -0.4, 0, 7), { diep: 0.5 });
    p.vorm("#d8402f", (q) => q.ellipse(6, -47, 9, 8, 0.4, 0, 7), { diep: 0.5 });
    p.vorm("#ea5a43", (q) => q.ellipse(0, -44, 10, 8, 0, 0, 7), { diep: 0.5 });
    p.bol("#2a2028", 0, -47, 3, { diep: 0.2, rand: 0 });
  },
  margriet(p) {
    p.lijn("#5f8f45", 1.9, [[0, 0], [2, -18], [0, -36]]);
    p.vorm("#7bab58", (q) => q.ellipse(-6, -11, 7, 2.8, 0.7, 0, 7), { diep: 0.4 });
    for (let i = 0; i < 11; i++) {
      const h = (i / 11) * Math.PI * 2;
      p.vorm("#fffdf6", (q) => q.ellipse(Math.cos(h) * 7.4, -38 + Math.sin(h) * 7.4, 5.4, 2.4, h, 0, 7), { diep: 0.25 });
    }
    p.bol("#f3b72f", 0, -38, 4, { diep: 0.3 });
  },
  lavendel(p) {
    for (const [x, h, b] of [[-5, 40, -4], [0, 50, 0], [6, 42, 5]]) {
      p.lijn("#7c9a62", 1.5, [[x * 0.4, 0], [x, -h * 0.55], [x + b * 0.4, -h]]);
      for (let i = 0; i < 6; i++) p.vorm(i % 2 ? "#9a7cc4" : "#8463b4", (q) => q.ellipse(x + b * 0.4 + (i % 2 ? 1.8 : -1.8), -h + i * 3.4, 2.7, 2.1, 0, 0, 7), { diep: 0.2, rand: 0.2 });
    }
  },
  tulp(p) {
    p.lijn("#5f8f45", 2.4, [[0, 0], [0, -34]]);
    p.vorm("#6fa04f", (q) => {
      q.moveTo(0, 0);
      q.quadraticCurveTo(12, -12, 9, -28);
      q.quadraticCurveTo(2, -16, 0, 0);
    }, { diep: 0.4 });
    p.vorm("#e9809f", (q) => {
      q.moveTo(-8.5, -50);
      q.quadraticCurveTo(-12, -34, 0, -32);
      q.quadraticCurveTo(12, -34, 8.5, -50);
      q.lineTo(4.4, -43);
      q.lineTo(0, -52);
      q.lineTo(-4.4, -43);
      q.closePath();
    }, { diep: 0.6 });
    p.vorm("#f3a3ba", (q) => q.ellipse(0, -40, 4.6, 8, 0, 0, 7), { diep: 0.2 });
  },
  vingerhoed(p) {
    p.lijn("#5f8f45", 2.2, [[0, 0], [1, -36], [0, -72]]);
    p.vorm("#6fa04f", (q) => q.ellipse(-9, -7, 10, 4, 0.4, 0, 7), { diep: 0.4 });
    p.vorm("#6fa04f", (q) => q.ellipse(9, -6, 10, 4, -0.4, 0, 7), { diep: 0.4 });
    for (let i = 0; i < 9; i++) {
      const s = 1 - i * 0.075;
      const kant = i % 2 ? 1 : -1;
      p.vorm(i % 3 ? "#d9689c" : "#c9518a", (q) => {
        q.moveTo(kant * 1, -20 - i * 5.8);
        q.lineTo(kant * 9 * s, -16 - i * 5.8);
        q.quadraticCurveTo(kant * 10 * s, -10 - i * 5.8, kant * 5 * s, -11.5 - i * 5.8);
        q.closePath();
      }, { diep: 0.35 });
    }
  },
  korenbloem(p) {
    p.lijn("#6f9a55", 1.8, [[0, 0], [-1, -20], [1, -40]]);
    for (let i = 0; i < 9; i++) {
      const h = (i / 9) * Math.PI * 2;
      p.veel(i % 2 ? "#4f74c8" : "#6a8ddb", [[1, -42], [1 + Math.cos(h - 0.3) * 10, -42 + Math.sin(h - 0.3) * 10], [1 + Math.cos(h) * 7, -42 + Math.sin(h) * 7], [1 + Math.cos(h + 0.3) * 10, -42 + Math.sin(h + 0.3) * 10]], { diep: 0.25 });
    }
    p.bol("#33417f", 1, -42, 2.8, { diep: 0.2, rand: 0 });
  },
};
const SOORTEN = Object.keys(BLOEMEN);

const blad = (p, kl, x, y, b, h, d) => {
  const { c } = p;
  c.save();
  c.translate(x, y);
  c.rotate(d);
  p.vorm(kl, (q) => {
    q.moveTo(0, 0);
    q.bezierCurveTo(-b, -h * 0.35, -b * 0.8, -h * 0.8, 0, -h);
    q.bezierCurveTo(b * 0.8, -h * 0.8, b, -h * 0.35, 0, 0);
  }, { diep: 0.4 });
  c.strokeStyle = "rgba(255,255,255,0.3)";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(0, -2);
  c.lineTo(0, -h * 0.86);
  c.stroke();
  c.restore();
};
const pot = (p, kl, b, h) => {
  p.veel(kl, [[-b, -h], [b, -h], [b * 0.76, 0], [-b * 0.76, 0]], { diep: 0.7 });
  p.blok(kl, -b - 1.4, -h - 3, b * 2 + 2.8, 4.4, { diep: 0.4 });
};

/** Kamerplanten, zoals ze bij haar staan. De pot staat op (0, 0); de hangers hangen eraan. */
const KAMERPLANTEN = {
  monstera(p, c) {
    for (const [x, y, d, m] of [[-3, -20, -0.95, 30], [3, -20, 0.9, 31], [-1, -22, -0.35, 38], [2, -22, 0.4, 36], [0, -20, 0.02, 44]]) {
      blad(p, d > 0.3 ? "#3f7f4b" : "#357043", x, y, 12, m, d);
      c.save();
      c.translate(x, y);
      c.rotate(d);
      c.fillStyle = "rgba(230, 240, 215, 0.55)";
      for (const k of [-1, 1]) for (const v of [0.42, 0.6]) {
        c.beginPath();
        c.ellipse(k * 4.6, -m * v, 2.6, 1.2, k * 0.5, 0, 7);
        c.fill();
      }
      c.restore();
    }
    pot(p, "#d8d3c8", 11, 17);
  },
  goudpot(p) {
    for (const [d, m] of [[-1.05, 26], [1.05, 27], [-0.62, 36], [0.66, 35], [-0.2, 45], [0.28, 42]]) blad(p, m > 40 ? "#8fbe5f" : "#5f9a4a", d * 3, -18, 7.4, m, d);
    pot(p, "#b99146", 12, 17);
  },
  sansevieria(p) {
    for (const [x, m, d] of [[-6, 38, -0.16], [6, 40, 0.14], [-2, 52, -0.05], [3, 47, 0.06]]) {
      blad(p, "#4f8456", x, -12, 4.2, m, d);
      p.lijn("#d9d98a", 0.9, [[x - 2, -14], [x - 2 + d * 20, -12 - m * 0.7]]);
    }
    pot(p, "#e9809f", 10, 14);
  },
  palm(p) {
    p.lijn("#8a6a48", 3.4, [[0, -14], [1, -34], [0, -46]]);
    for (const d of [-1.5, -1, -0.45, 0.05, 0.5, 1.05, 1.5]) blad(p, Math.abs(d) > 0.8 ? "#4f8f4e" : "#66a85a", 0, -44, 4.6, 27, d);
    pot(p, "#33343d", 10, 15);
  },
  cactus(p, c) {
    p.vorm("#5b9a62", (q) => q.roundRect(-6.5, -46, 13, 36, 6.5), { diep: 0.6 });
    p.vorm("#5b9a62", (q) => q.roundRect(-17, -37, 7, 15, 3.5), { diep: 0.5 });
    p.lijn("#5b9a62", 5, [[-13.6, -25], [-6, -25]]);
    p.vorm("#5b9a62", (q) => q.roundRect(10, -41, 7, 14, 3.5), { diep: 0.5 });
    p.lijn("#5b9a62", 5, [[13.4, -30], [6, -30]]);
    c.fillStyle = "#e9f2d8";
    for (let i = 0; i < 12; i++) c.fillRect(-4 + (i % 3) * 3.6, -42 + Math.floor(i / 3) * 7, 1.1, 1.8);
    p.bol("#e9809f", 0, -47, 4, { diep: 0.4 });
    pot(p, "#c8693f", 9.5, 13);
  },
};
const HANGERS = {
  klimop(p) {
    p.lijn("#8a7a68", 1, [[0, 0], [-8, 16]]);
    p.lijn("#8a7a68", 1, [[0, 0], [8, 16]]);
    for (const [x, n, w] of [[-9, 5, -1], [-3, 8, 0], [4, 6, 0.6], [9, 7, 1.2]]) {
      p.lijn("#4f7f4c", 1.2, [[x, 18], [x + w * 2, 24 + n * 5]]);
      for (let i = 0; i < n; i++) p.vorm(i % 2 ? "#6fae62" : "#4f8f4e", (q) => q.ellipse(x + w * (i / 2) + (i % 2 ? 3 : -3), 24 + i * 5, 3.6, 2.6, i % 2 ? 0.5 : -0.5, 0, 7), { diep: 0.3 });
    }
    p.veel("#f3ead8", [[-11, 15], [11, 15], [8, 26], [-8, 26]], { diep: 0.7 });
  },
  varen(p) {
    p.lijn("#8a7a68", 1, [[0, 0], [-7, 14]]);
    p.lijn("#8a7a68", 1, [[0, 0], [7, 14]]);
    for (const d of [-2.3, -1.9, -1.5, -1.1, 1.1, 1.5, 1.9, 2.3]) blad(p, Math.abs(d) > 1.6 ? "#4a8a48" : "#77b35d", d * 2, 16, 4, 26, d);
    p.veel("#c8693f", [[-9, 13], [9, 13], [6.5, 23], [-6.5, 23]], { diep: 0.7 });
  },
};

/** Maakt van een gekleurd vel een potloodtekening. */
function schets(bron) {
  const [w, h] = [Math.round(bron.width / 1.5), Math.round(bron.height / 1.5)];
  const d = document.createElement("canvas");
  [d.width, d.height] = [w, h];
  const c = d.getContext("2d", { willReadFrequently: true });
  c.drawImage(bron, 0, 0, w, h);
  const beeld = c.getImageData(0, 0, w, h);
  const a = beeld.data;
  const l = new Float32Array(w * h);
  for (let i = 0; i < l.length; i++) l[i] = (a[i * 4] * 0.35 + a[i * 4 + 1] * 0.45 + a[i * 4 + 2] * 0.2) / 255;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const [x1, x2, y1, y2] = [x ? i - 1 : i, x < w - 1 ? i + 1 : i, y ? i - w : i, y < h - 1 ? i + w : i];
      let rand = Math.hypot(l[x2] - l[x1], l[y2] - l[y1]);
      rand = rand < 0.05 ? 0 : Math.min(1, (rand - 0.05) * 4.2);
      // donkere stukken krijgen een paar schuine streepjes
      const arceer = l[i] < 0.46 && (x + y) % 6 < 1 ? 0.3 : 0;
      const korrel = 0.75 + 0.25 * Math.sin(x * 12.9898 + y * 78.233);
      const s = Math.min(0.88, (rand + arceer) * korrel);
      a[i * 4] = 249 - s * 170;
      a[i * 4 + 1] = 245 - s * 168;
      a[i * 4 + 2] = 234 - s * 146;
      a[i * 4 + 3] = 255;
    }
  c.putImageData(beeld, 0, 0);
  return d;
}

const kopie = (bron, doe) => {
  const d = document.createElement("canvas");
  [d.width, d.height] = [bron.width, bron.height];
  const c = d.getContext("2d");
  c.drawImage(bron, 0, 0);
  doe?.(c, d);
  return d;
};

export function maakTuin({ geluid, zeg, felicitatie, rustig }) {
  const warm = gloed("#ffd27a");
  const glim = gloed("#d8ff8a", 24);
  let [W, H, k, hy, D] = [0, 0, 1, 0, 1]; // hy: hier begint de tuin, en staat het huis
  let kleur, tekening, verf, verfC, dab, avondbeeld;
  let vellen = {};
  let bloemen = [];
  let blaadjes = [];
  let vakjes = new Set();
  let stand = "tekening"; // tekening, af, tuin
  let klok = 0;
  let onthul = 0;
  let avond = 0;
  let geplant = 0;
  let letters = null;
  let lampjes = [];
  let t = 0;
  const [KOL, RIJ] = [14, 24];
  const r = toeval("tuin");
  const libellen = Array.from({ length: 4 }, (_, i) => ({ f: r() * 50, x: r(), y: 0.28 + r() * 0.34, v: 0.5 + r() * 0.5, kleur: ["#2f9aa8", "#4f74c8", "#d9689c", "#3f9e6b"][i] }));
  const vlinders = Array.from({ length: 5 }, (_, i) => ({ f: r() * 50, x: r(), y: 0.5 + r() * 0.35, v: 0.4 + r() * 0.5, kleur: ["#f6c63c", "#f2a58a", "#fffdf6", "#e9809f", "#9a7cc4"][i] }));
  const vuurvliegen = Array.from({ length: 40 }, () => [r(), 0.42 + r() * 0.56, r() * 7, 0.6 + r()]);

  function maat(w, h, d) {
    [W, H, D] = [w, h, d];
    k = klem(Math.min(W / 372, H / 680), 0.58, 1.7);
    hy = Math.round(H - klem(H * 0.19, 92, 175));
    const vel = maakVel(W, H, landschap, { onder: 0, res: D });
    // alleen het beeld zelf, zonder de marge van het vel
    kleur = document.createElement("canvas");
    kleur.width = W * D;
    kleur.height = H * D;
    kleur.getContext("2d").drawImage(vel.basis, -9 * D, -9 * D);
    tekening = schets(kleur);
    avondbeeld = kopie(kleur, (c, q) => {
      c.globalCompositeOperation = "multiply";
      const g = c.createLinearGradient(0, 0, 0, q.height);
      g.addColorStop(0, "#4b569f");
      g.addColorStop(0.5, "#c58a9c");
      g.addColorStop(0.72, "#a87f9c");
      g.addColorStop(1, "#4d5788");
      c.fillStyle = g;
      // buiten wordt het blauw, binnen warm en schemerig
      c.save();
      c.beginPath();
      c.rect(0, 0, q.width, q.height);
      binnen(c, D);
      c.fill("evenodd");
      c.beginPath();
      binnen(c, D);
      c.fillStyle = "#b08d78";
      c.fill();
      c.restore();
    });
    verf = document.createElement("canvas");
    [verf.width, verf.height] = [kleur.width, kleur.height];
    verfC = verf.getContext("2d");
    if (stand !== "tekening") verfC.drawImage(kleur, 0, 0);
    else vakjes = new Set();
    vellen = {};
    for (const [s, teken] of Object.entries({ ...BLOEMEN, ...KAMERPLANTEN, ...HANGERS })) {
      const hangt = s in HANGERS;
      const v = maakVel(64, hangt ? 4 : 92, (p, c) => {
        c.translate(32, 0);
        teken(p, c);
      }, { res: Math.min(3, D * k * 1.1), onder: hangt ? 74 : 4 });
      v.avond = kopie(v.basis, (c, q) => {
        c.globalCompositeOperation = "source-atop";
        c.fillStyle = s in BLOEMEN ? "rgba(58, 52, 110, 0.5)" : "rgba(84, 50, 34, 0.42)"; // binnen is het licht warmer
        c.fillRect(0, 0, q.width, q.height);
      });
      vellen[s] = v;
    }
    maakKwast();
  }

  /** Een kwast met losse haren, zodat de rand van een streek rafelt. */
  function maakKwast() {
    const s = 46 * k * D;
    dab = document.createElement("canvas");
    dab.width = dab.height = Math.ceil(s * 2);
    const c = dab.getContext("2d");
    const q = toeval("kwast");
    for (let i = 0; i < 150; i++) {
      const [h, a] = [q() * 7, s * 0.86 * Math.sqrt(q())];
      c.fillStyle = `rgba(0,0,0,${0.35 + q() * 0.65})`;
      c.beginPath();
      c.arc(s + Math.cos(h) * a, s + Math.sin(h) * a, s * (0.05 + q() * 0.13), 0, 7);
      c.fill();
    }
  }

  /** Het pad van alle kamers samen, in pixels van het doek. */
  function binnen(c, d) {
    const pt = (x, y) => [(W / 2 + x * k) * d, (hy + y * k) * d];
    for (const [vloer, plafond] of VERDIEPINGEN.slice(0, 2)) c.rect(...pt(-164, plafond), 328 * k * d, (vloer - plafond) * k * d);
    c.moveTo(...pt(-164, -236));
    c.lineTo(...pt(0, -378));
    c.lineTo(...pt(164, -236));
    c.closePath();
  }

  function landschap(p, c) {
    c.translate(0, -H);
    const kim = hy - 84 * k;
    let g = c.createLinearGradient(0, 0, 0, kim);
    g.addColorStop(0, "#7fc1dc");
    g.addColorStop(0.6, "#c9e3dc");
    g.addColorStop(1, "#fbdcae");
    c.fillStyle = g;
    c.fillRect(-9, -9, W + 18, kim + 20);
    // zon en wolken
    const [zx, zy] = [W * 0.15, hy - 372 * k];
    g = c.createRadialGradient(zx, zy, 10 * k, zx, zy, 150 * k);
    g.addColorStop(0, "rgba(255, 236, 170, 0.9)");
    g.addColorStop(1, "rgba(255, 236, 170, 0)");
    c.fillStyle = g;
    c.fillRect(-9, -9, W + 18, kim);
    p.bol("#ffd766", zx, zy, 30 * k, { diep: 0.6 });
    const wolk = (x, y, s, kl) => p.vorm(kl, (q) => {
      for (const [a, b, m] of [[-30, 0, 15], [-12, -9, 20], [12, -11, 22], [32, -1, 15], [0, 4, 20]]) {
        q.moveTo(x + (a + m) * s, y + b * s);
        q.arc(x + a * s, y + b * s, m * s, 0, 7);
      }
    }, { diep: 1.2, rand: 0 });
    wolk(W * 0.8, hy - 440 * k, k, "#ffffff");
    wolk(W * 0.97, hy - 330 * k, k * 0.8, "#fff3e6");
    wolk(W * 0.3, 40 * k, k * 0.6, "#fff8ef");
    // verte: heuvels, molen en populieren
    const heuvel = (kl, x, breed, hoog) =>
      p.vorm(kl, (q) => {
        q.moveTo(x - breed, kim + 30 * k);
        q.bezierCurveTo(x - breed * 0.45, kim + 20 * k - hoog, x + breed * 0.4, kim + 20 * k - hoog, x + breed, kim + 30 * k);
        q.closePath();
      }, { diep: 1 });
    heuvel("#b7d3a4", W * 0.16, Math.max(250 * k, W * 0.5), 82 * k);
    heuvel("#a2c78c", W * 0.9, Math.max(230 * k, W * 0.46), 100 * k);
    const q0 = toeval("bomen");
    for (let x = 6 * k; x < W; x += (20 + q0() * 26) * k) p.vorm(q0() < 0.5 ? "#6f9f63" : "#7eac6d", (q) => q.ellipse(x, kim + 2 * k, 7 * k, (22 + q0() * 14) * k, 0, 0, 7), { diep: 0.7 });
    // gras
    const laag = (kl, y, golf, f) =>
      p.vorm(kl, (q) => {
        q.moveTo(-9, H + 9);
        q.lineTo(-9, y);
        for (let x = -9; x <= W + 20; x += 12) q.lineTo(x, y + Math.sin((x / W) * 5 + f) * golf);
        q.lineTo(W + 20, H + 9);
        q.closePath();
      }, { diep: 1.2 });
    laag("#9cc674", kim + 26 * k, 6 * k, 0.6);
    laag("#83b65f", hy - 6 * k, 3 * k, 2.4);
    c.strokeStyle = "rgba(60, 110, 50, 0.28)";
    c.lineWidth = 1.4 * k;
    c.beginPath();
    for (let i = 0; i < 90; i++) {
      const [x, y] = [q0() * W, hy + 14 * k + q0() * (H - hy)];
      c.moveTo(x, y);
      c.lineTo(x + 2 * k, y - 7 * k);
      c.moveTo(x + 4 * k, y);
      c.lineTo(x + 7 * k, y - 6 * k);
    }
    c.stroke();

    lampjes = [];
    c.save();
    c.translate(W / 2, hy);
    c.scale(k, k);
    huisje(p, c);
    c.restore();

    // een paar bloemen staan er al
    const q2 = toeval("voorgrond");
    const n = Math.max(7, Math.round(W / (50 * k)));
    for (let i = 0; i < n; i++) {
      c.save();
      c.translate(((i + 0.5) / n) * W + (q2() - 0.5) * 20 * k, H - (6 + q2() * 16) * k);
      c.scale(k, k);
      BLOEMEN[SOORTEN[i % SOORTEN.length]](p, c);
      c.restore();
    }
  }

  /** Een snoer met lampjes langs een reeks punten. */
  function snoer(p, punten, tussenruimte = 8) {
    p.lijn("#4a5148", 0.9, punten);
    let over = tussenruimte / 2;
    for (let i = 1; i < punten.length; i++) {
      const [[x1, y1], [x2, y2]] = [punten[i - 1], punten[i]];
      const l = Math.hypot(x2 - x1, y2 - y1);
      for (; over < l; over += tussenruimte) {
        const [x, y] = [tussen(x1, x2, over / l), tussen(y1, y2, over / l)];
        p.bol("#fff0bd", x, y + 1, 1.5, { diep: 0.25, rand: 0 });
        lampjes.push([W / 2 + x * k, hy + (y + 1) * k]);
      }
      over -= l;
    }
  }

  const poppetje = (p, x, y, s, teken) => {
    p.c.save();
    p.c.translate(x, y);
    p.c.scale(s, s);
    teken();
    p.c.restore();
  };

  /** Haar huis, opengesneden: keuken, woonkamer en onder het dak het atelier. */
  function huisje(p, c) {
    const r1 = toeval("emmahuis");
    // muren en dak
    p.blok("#b5694e", -170, -240, 340, 240, { diep: 1.6 });
    p.stenen(-170, -240, 340, 236, r1, "rgba(255,255,255,0.14)", 260);
    p.veel("#b5694e", [[-170, -236], [170, -236], [0, -384]], { diep: 1.2 });
    p.blok("#fbf6ea", -167, -232, 334, 224, { diep: 0.5 });
    p.blok("#8d8378", -174, -9, 348, 10, { diep: 0.8 });

    // ---------- Atelier ----------
    c.save();
    c.beginPath();
    c.moveTo(-164, -236);
    c.lineTo(0, -378);
    c.lineTo(164, -236);
    c.closePath();
    c.fillStyle = "#f1e6cf";
    c.fill();
    c.clip();
    c.strokeStyle = "rgba(150, 110, 60, 0.18)";
    c.lineWidth = 1;
    c.beginPath();
    for (let x = -160; x < 164; x += 13) {
      c.moveTo(x, -380);
      c.lineTo(x, -236);
    }
    c.stroke();
    p.blok("#c39a68", -170, -241, 340, 7, { diep: 0, rand: 0.2 });
    // rond raam
    p.bol("#fbf6ea", 0, -342, 13, { diep: 0.6 });
    p.bol("#a9d6e6", 0, -342, 10.4, { diep: 0, rand: 0 });
    p.lijn("#fbf6ea", 1.8, [[-11, -342], [11, -342]]);
    p.lijn("#fbf6ea", 1.8, [[0, -353], [0, -331]]);
    c.restore();
    // tekeningen aan de muur
    const vel = (x, y, d, teken) => {
      c.save();
      c.translate(x, y);
      c.rotate(d);
      p.blok("#fffdf6", -10, -12, 20, 24, { diep: 0.5 });
      c.strokeStyle = "#4a4650";
      c.lineWidth = 0.9;
      c.beginPath();
      teken();
      c.stroke();
      c.restore();
    };
    vel(-32, -306, -0.06, () => {
      c.moveTo(0, 8);
      c.lineTo(0, -5);
      for (const [a, b] of [[-6, -6], [6, -6], [-5, 0], [5, 0]]) {
        c.moveTo(0, -3);
        c.ellipse(a * 0.7, b * 0.7 - 2, 4, 1.6, a * b > 0 ? 0.6 : -0.6, 0, 7);
      }
    });
    vel(32, -306, 0.07, () => {
      for (let i = 0; i < 5; i++) {
        const h = i * 1.257 - 1.57;
        c.moveTo(Math.cos(h) * 4 + 3, Math.sin(h) * 4 - 3);
        c.arc(Math.cos(h) * 4, Math.sin(h) * 4 - 3, 3, 0, 7);
      }
      c.moveTo(0, 1);
      c.lineTo(0, 9);
    });
    // ezel met haar tekening van de 924
    p.lijn("#a87646", 2.8, [[-104, -240], [-92, -297]], { diep: 0.5 });
    p.lijn("#a87646", 2.8, [[-74, -240], [-86, -297]], { diep: 0.5 });
    p.blok("#fffdf4", -111, -286, 44, 32, { diep: 0.8 });
    c.strokeStyle = "#5a5560";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-106, -262);
    c.lineTo(-105, -266);
    c.quadraticCurveTo(-99, -274, -91, -272);
    c.lineTo(-86, -268);
    c.lineTo(-73, -265.6);
    c.lineTo(-72, -262);
    c.closePath();
    c.moveTo(-95, -262);
    c.arc(-98, -262, 3, 0, 7);
    c.moveTo(-77, -262);
    c.arc(-80, -262, 3, 0, 7);
    c.stroke();
    c.fillStyle = "rgba(195, 32, 44, 0.75)";
    c.beginPath();
    c.moveTo(-105, -263);
    c.quadraticCurveTo(-98, -271, -91, -270);
    c.lineTo(-86, -267);
    c.lineTo(-90, -263);
    c.fill();
    p.blok("#a87646", -113, -254, 48, 3.4, { diep: 0.5 });
    // Emma, met een potlood
    poppetje(p, -34, -258, 0.6, () => {
      tekenEmma(p, { thuis: true, links: [[-38, -34], [-50, -48]], rechts: [[32, -24], [22, -6]] });
      p.lijn("#f0b43a", 3, [[-52, -48], [-66, -56]], { diep: 0.3 });
      p.lijn("#4a4650", 2, [[-66, -56], [-69, -57.6]]);
    });
    // werkbank met wat ze uit hout maakt
    p.blok("#8a5a38", -58, -262, 164, 6, { diep: 0.9 });
    for (const x of [-52, 40, 96]) p.blok("#74492c", x, -256, 6, 20, { diep: 0.4 });
    p.blok("#74492c", -46, -246, 142, 3.4, { diep: 0.3 });
    p.blok("#5b6470", 96, -266, 13, 9, { diep: 0.5, rond: 1 }); // bankschroef
    p.lijn("#8b929c", 2, [[109, -261], [117, -261]]);
    // potloden
    p.vorm("#7fb2bd", (q) => q.roundRect(-10, -274, 10, 12, 1.6), { diep: 0.5 });
    [["#e9809f", -8, -3], ["#f6c945", -5, 0], ["#6fa86a", -2.4, 2.6]].forEach(([kl, x, d]) => p.lijn(kl, 1.7, [[x, -273], [x + d, -284]]));
    // houten vogel
    p.vorm("#c98f56", (q) => {
      q.moveTo(8, -262);
      q.bezierCurveTo(6, -276, 18, -279, 22, -284);
      q.bezierCurveTo(28, -288, 32, -282, 35, -279);
      q.lineTo(31, -278);
      q.bezierCurveTo(32, -268, 26, -262, 8, -262);
    }, { diep: 0.6 });
    c.strokeStyle = "rgba(96, 58, 26, 0.6)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.arc(17, -268, 6, -1.2, 1.2);
    c.moveTo(28.6, -282);
    c.arc(27.8, -282, 0.8, 0, 7);
    c.stroke();
    // schaaf met krullen
    p.blok("#a87646", 46, -268, 24, 6, { diep: 0.5, rond: 1 });
    p.vorm("#74492c", (q) => q.roundRect(50, -274, 6, 7, 2), { diep: 0.3 });
    p.lijn("#8b929c", 2, [[60, -267], [64, -275]]);
    c.strokeStyle = "#e6c18a";
    c.lineWidth = 1.5;
    for (const [x, y, m] of [[76, -265, 3], [83, -264.5, 2.4], [40, -264.6, 2.4], [70, -240, 2.6], [81, -240, 3], [61, -240, 2.2]]) {
      c.beginPath();
      c.arc(x, y, m, 0.4, 5.4);
      c.stroke();
    }
    // gereedschap en gegraveerde glazen
    p.lijn("#8a5a38", 2, [[56, -298], [98, -298]], { rond: false });
    p.veel("#c5ccd2", [[60, -296], [64, -296], [66, -281], [58, -283]], { diep: 0.3 });
    p.lijn("#c8372c", 3, [[74, -296], [74, -289]]);
    p.lijn("#c5ccd2", 1.6, [[74, -289], [74, -280]]);
    p.lijn("#f0b43a", 3, [[82, -296], [82, -289]]);
    p.lijn("#c5ccd2", 1.6, [[82, -289], [82, -281]]);
    p.blok("#a87646", 112, -247, 34, 3, { diep: 0.4 });
    for (const x of [116, 127, 138]) {
      p.vorm("rgba(214, 236, 242, 0.9)", (q) => q.roundRect(x - 3.6, -260, 8, 13, 1.6), { diep: 0.4, rand: 0.8 });
      c.strokeStyle = "rgba(90, 130, 150, 0.8)";
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(x - 1.6, -254);
      c.lineTo(x + 2.4, -254);
      c.moveTo(x + 0.4, -257);
      c.lineTo(x + 0.4, -250);
      c.stroke();
    }
    snoer(p, [[-150, -248], [-76, -312], [-4, -371], [4, -371], [76, -312], [150, -248]], 9);

    // ---------- Woonkamer ----------
    c.save();
    c.beginPath();
    c.rect(-164, -228, 328, 104);
    c.clip();
    p.blok("#7d8474", -164, -228, 328, 104, { diep: 0, rand: 0 });
    p.blok("#b58a5c", -164, -131, 328, 8, { diep: 0, rand: 0.2 });
    // gordijnen met lampjes eromheen
    p.blok("#a9d6e6", -152, -216, 50, 62, { diep: 0, rand: 0 });
    for (let i = 0; i < 11; i++) p.blok(i % 2 ? "#cbbfa4" : "#d8cdb4", -158 + i * 5.6, -222, 6.4, 90, { diep: 0.25, rand: 0.2 });
    c.restore();
    snoer(p, [[-161, -134], [-161, -224], [-94, -224], [-94, -134]], 7);
    // monstera voor het gordijn
    poppetje(p, -138, -127, 0.92, () => KAMERPLANTEN.monstera(p, c));
    // bank met kussens en een roestbruin kleed
    p.vorm("#cdbfa8", (q) => q.roundRect(-112, -160, 72, 24, 7), { diep: 0.9 });
    p.vorm("#d9ccb6", (q) => q.roundRect(-116, -146, 80, 17, 6), { diep: 0.8 });
    p.veel("#b3a58c", [[-108, -163], [-92, -165], [-90, -148], [-106, -147]], { diep: 0.5 });
    p.vorm("#9a4a35", (q) => q.roundRect(-58, -161, 20, 29, 4), { diep: 0.7 });
    // schedel met een snoer eroverheen
    p.vorm("#efe7d6", (q) => {
      q.moveTo(-79, -200);
      q.quadraticCurveTo(-72, -206, -65, -200);
      q.lineTo(-69, -184);
      q.lineTo(-75, -184);
      q.closePath();
    }, { diep: 0.7 });
    c.fillStyle = "#4a4640";
    c.beginPath();
    c.ellipse(-75, -196, 1.8, 2.4, 0.3, 0, 7);
    c.ellipse(-69, -196, 1.8, 2.4, -0.3, 0, 7);
    c.fill();
    p.lijn("#cbb998", 1.6, [[-76, -202], [-82, -211], [-80, -217]]);
    p.lijn("#cbb998", 1.6, [[-68, -202], [-62, -211], [-64, -217]]);
    snoer(p, [[-92, -206], [-80, -209], [-72, -213], [-58, -207], [-44, -210], [-34, -205]], 6);
    // boekenkast vol kleur
    p.blok("#fbf8f0", -32, -222, 62, 92, { diep: 0.9 });
    p.blok("#e2dccf", -29, -219, 56, 86, { diep: 0, rand: 0 });
    const kl = ["#e8604c", "#2f6f8f", "#f0a83c", "#6a8ddb", "#e9809f", "#4f7f4c", "#33343d", "#f3ead8", "#7a4c8c"];
    for (let rij = 0; rij < 4; rij++) {
      const y = -199 + rij * 21.6;
      for (let x = -28; x < 22; ) {
        const [w, h] = [2.8 + r1() * 3, 11 + r1() * 6];
        p.blok(kl[Math.floor(r1() * kl.length)], x, y - h, w, h, { diep: 0.2, rand: 0.25 });
        x += w + 0.4;
      }
      p.blok("#fbf8f0", -30, y, 58, 2.6, { diep: 0.3 });
    }
    snoer(p, [[-31, -132], [-31, -221], [30, -221], [30, -132]], 8);
    // piano, met haar balletschoenen erboven
    p.lijn("#e9b7bd", 1, [[66, -222], [60, -206]]);
    p.lijn("#e9b7bd", 1, [[66, -222], [72, -205]]);
    p.vorm("#f3c3c6", (q) => q.ellipse(59, -201, 3.6, 8, 0.25, 0, 7), { diep: 0.5 });
    p.vorm("#f3c3c6", (q) => q.ellipse(73, -200, 3.6, 8, -0.2, 0, 7), { diep: 0.5 });
    p.blok("#33272a", 40, -182, 58, 50, { diep: 1 });
    p.blok("#453437", 43, -179, 52, 16, { diep: 0, rand: 0.3 });
    p.blok("#fffdf6", 60, -178, 18, 13, { diep: 0.3 });
    p.blok("#33272a", 37, -161, 64, 5, { diep: 0.7 });
    p.blok("#fffdf6", 39, -160, 60, 3.2, { diep: 0, rand: 0 });
    c.fillStyle = "#1f1a1c";
    for (let i = 0; i < 17; i++) if (![2, 6, 9, 13].includes(i)) c.fillRect(41.6 + i * 3.4, -160, 1.7, 1.9);
    p.blok("#33272a", 39, -156, 5, 26, { diep: 0.3 });
    p.blok("#33272a", 94, -156, 5, 26, { diep: 0.3 });
    p.blok("#7a4b2e", 56, -142, 26, 5, { diep: 0.6, rond: 2 });
    p.lijn("#7a4b2e", 2.4, [[60, -138], [59, -130]]);
    p.lijn("#7a4b2e", 2.4, [[78, -138], [79, -130]]);
    // tafeltje met een halve legpuzzel en een kaars
    p.blok("#a87646", 108, -148, 50, 4.4, { diep: 0.7 });
    p.lijn("#8a5a38", 3, [[113, -144], [112, -130]]);
    p.lijn("#8a5a38", 3, [[153, -144], [154, -130]]);
    p.blok("#bfe0e4", 113, -169, 27, 20, { diep: 0.5 });
    c.fillStyle = "#83b65f";
    c.fillRect(113, -156, 27, 7);
    c.strokeStyle = "rgba(60, 80, 90, 0.5)";
    c.lineWidth = 0.6;
    c.beginPath();
    for (let i = 1; i < 4; i++) {
      c.moveTo(113 + i * 6.75, -169);
      c.lineTo(113 + i * 6.75, -149);
    }
    for (let i = 1; i < 3; i++) {
      c.moveTo(113, -169 + i * 6.7);
      c.lineTo(140, -169 + i * 6.7);
    }
    c.stroke();
    c.fillStyle = "#7d8474";
    c.fillRect(133.2, -169.6, 7.6, 7.2);
    p.blok("#fbdcae", 143, -153, 5.4, 4.6, { diep: 0.3 });
    p.lijn("#efe7d6", 3, [[152, -148], [152, -160]]);
    p.vorm("#f8b83a", (q) => q.ellipse(152, -163.4, 1.5, 3, 0, 0, 7), { diep: 0, rand: 0 });
    lampjes.push([W / 2 + 152 * k, hy - 163 * k]);
    // plank met bloemen in een fles
    p.blok("#33343d", 112, -196, 34, 3, { diep: 0.6 });
    p.vorm("#5b7a52", (q) => q.roundRect(118, -211, 7, 15, 2), { diep: 0.4 });
    for (const [x, y] of [[116, -219], [122, -222], [127, -217]]) p.bol("#c8372c", x, y, 3.2, { diep: 0.3 });
    p.vorm("#6fa86a", (q) => q.ellipse(138, -201, 7, 5, 0, 0, 7), { diep: 0.4 });

    // ---------- Keuken ----------
    c.save();
    c.beginPath();
    c.rect(-164, -116, 328, 104);
    c.clip();
    p.blok("#8c918a", -164, -116, 328, 104, { diep: 0, rand: 0 });
    p.blok("#b58a5c", -164, -19, 328, 8, { diep: 0, rand: 0.2 });
    c.restore();
    // schorten aan de muur
    for (const [x, a] of [[-157, "#f3ead8"], [-147, "#6e2331"]]) {
      p.bol("#fbf8f0", x, -96, 1.8, { diep: 0.2 });
      p.veel(a, [[x - 2, -95], [x + 2, -95], [x + 5, -58], [x - 5, -58]], { diep: 0.5 });
    }
    c.fillStyle = "#4a62a8";
    for (let i = 0; i < 9; i++) c.fillRect(-160 + (i % 3) * 2.6, -88 + i * 3.2, 1.3, 1.3);
    // koelkast met stickers
    p.blok("#fbf8f0", -136, -64, 34, 47, { diep: 0.9, rond: 3 });
    p.lijn("#b9b4a8", 1.4, [[-131, -56], [-131, -46]]);
    const st = ["#e9809f", "#f6c945", "#6a8ddb", "#6fa86a", "#e8604c", "#9a7cc4"];
    for (let i = 0; i < 13; i++) {
      const [x, y] = [-126 + (i % 4) * 6.4 + r1() * 2, -58 + Math.floor(i / 4) * 10.6 + r1() * 3];
      if (i % 3 === 0) p.bol(st[i % 6], x, y, 2.4, { diep: 0.2 });
      else if (i % 3 === 1) p.blok(st[i % 6], x - 2, y - 2, 4.4, 4.4, { diep: 0.2, rond: 1 });
      else p.veel(st[i % 6], [[x - 2.6, y + 2], [x + 2.6, y + 2], [x, y - 2.8]], { diep: 0.2 });
    }
    // haar tosti-ijzer erbovenop
    p.vorm("#33343d", (q) => q.roundRect(-131, -75, 24, 10, 3), { diep: 0.5 });
    p.blok("#e0a55c", -129, -71.4, 20, 2.6, { diep: 0, rand: 0 });
    p.lijn("#33343d", 2.4, [[-107, -71], [-101, -73]]);
    // aanrecht en kastjes
    p.blok("#fbf8f0", -100, -44, 108, 27, { diep: 0.9 });
    p.blok("#26272e", -102, -48, 112, 5, { diep: 0.6 });
    p.blok("#fbf8f0", -100, -108, 108, 30, { diep: 0.9 });
    c.strokeStyle = "rgba(120, 112, 98, 0.45)";
    c.lineWidth = 0.9;
    c.beginPath();
    for (const x of [-64, -28]) {
      c.moveTo(x, -108);
      c.lineTo(x, -78);
      c.moveTo(x, -43);
      c.lineTo(x, -18);
    }
    c.stroke();
    for (const x of [-88, -52, -16]) {
      p.lijn("#8d8a82", 1.2, [[x, -82], [x + 12, -82]]);
      p.lijn("#8d8a82", 1.2, [[x, -38], [x + 12, -38]]);
    }
    for (let i = 0; i < 12; i++) p.bol(st[(i * 5) % 6], -95 + i * 8.6, -110, 2 + (i % 3) * 0.7, { diep: 0.3 });
    snoer(p, [[-99, -75], [8, -75]], 7);
    // ketel, snijplank, houten speaker en een versgebakken brood
    p.vorm("#7c8d9c", (q) => q.ellipse(-86, -54, 8, 6.6, 0, 0, 7), { diep: 0.5 });
    c.strokeStyle = "#33343d";
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(-86, -57, 7, Math.PI, 0);
    c.stroke();
    p.blok("#a87646", -70, -68, 12, 20, { diep: 0.4, rond: 2 });
    p.blok("#d9ad63", -52, -57, 24, 9, { diep: 0.5, rond: 3 });
    p.bol("#33343d", -46, -52.4, 2.6, { diep: 0 });
    p.bol("#33343d", -34, -52.4, 2.6, { diep: 0 });
    p.vorm("#c5803c", (q) => q.roundRect(-20, -59, 24, 11, 6), { diep: 0.5 });
    for (const x of [-14, -8, -2]) p.lijn("#f0cd94", 1.4, [[x, -57], [x + 2.4, -53]]);
    // de kip als gast
    poppetje(p, 112, -37, 0.44, () => tekenKip(p));
    // stoel en tafel met het bloemenkleed
    p.blok("#7a4b2e", 146, -58, 5, 41, { diep: 0.6 });
    p.blok("#7a4b2e", 137, -36, 14, 4, { diep: 0.5 });
    p.lijn("#7a4b2e", 3, [[139, -33], [138, -18]]);
    p.vorm("#fffaf0", (q) => {
      q.moveTo(26, -44);
      q.lineTo(134, -44);
      q.lineTo(137, -24);
      for (let i = 0; i < 9; i++) q.quadraticCurveTo(137 - (i + 0.5) * 12.7, -18, 137 - (i + 1) * 12.7, -24);
      q.closePath();
    }, { diep: 1 });
    for (let i = 0; i < 13; i++) {
      const [x, y] = [32 + i * 8, i % 2 ? -30 : -38];
      c.fillStyle = "#6fa04f";
      c.beginPath();
      c.ellipse(x + 2.6, y + 1.6, 2.2, 1, 0.6, 0, 7);
      c.fill();
      c.fillStyle = "#d8402f";
      for (let j = 0; j < 5; j++) {
        c.beginPath();
        c.arc(x + Math.cos(j * 1.26) * 1.4, y + Math.sin(j * 1.26) * 1.4, 1.2, 0, 7);
        c.fill();
      }
    }
    poppetje(p, 42, -44, 0.86, () => KAMERPLANTEN.goudpot(p, c));
    // taart, tosti's en koffie
    p.vorm("#e4e9ea", (q) => q.ellipse(76, -44, 14, 2, 0, 0, 7), { diep: 0.4 });
    p.blok("#f2a58a", 65, -55, 22, 11, { diep: 0.4, rond: 2 });
    p.blok("#fffaf0", 64.4, -57, 23, 4, { diep: 0.3, rond: 2 });
    for (const x of [69, 76, 83]) {
      p.lijn("#6a8ddb", 1.4, [[x, -57], [x, -63]]);
      p.vorm("#f8b83a", (q) => q.ellipse(x, -65.4, 1.1, 2, 0, 0, 7), { diep: 0, rand: 0 });
      lampjes.push([W / 2 + x * k, hy - 65 * k]);
    }
    for (let i = 0; i < 4; i++) p.blok(i % 2 ? "#c98a4b" : "#e0a55c", 95 + (i % 2), -47 - i * 2.8, 14, 2.5, { diep: 0.2, rond: 1 });
    p.vorm("#fbf8f0", (q) => q.roundRect(121, -51, 7, 7, 1.6), { diep: 0.3 });
    // hanglamp van ijzerdraad
    p.lijn("#33343d", 0.9, [[80, -116], [80, -106]]);
    c.strokeStyle = "#33343d";
    c.lineWidth = 1.1;
    c.beginPath();
    for (const [a, b] of [[[80, -106], [68, -92]], [[80, -106], [92, -92]], [[80, -106], [80, -90]], [[68, -92], [80, -90]], [[80, -90], [92, -92]], [[68, -92], [80, -80]], [[92, -92], [80, -80]], [[80, -90], [80, -80]]]) {
      c.moveTo(...a);
      c.lineTo(...b);
    }
    c.stroke();
    p.bol("#ffe9a8", 80, -92, 3, { diep: 0.2 });
    lampjes.push([W / 2 + 80 * k, hy - 92 * k]);

    // dakpannen
    for (const kant of [-1, 1]) {
      p.veel("#a34a34", [[kant * 184, -230], [kant * 178, -220], [0, -378], [0, -395]], { diep: 1.2 });
      c.strokeStyle = "rgba(70, 20, 10, 0.35)";
      c.lineWidth = 1.2;
      c.beginPath();
      for (let i = 1; i < 16; i++) {
        const u = i / 16;
        c.moveTo(tussen(kant * 184, 0, u), tussen(-230, -395, u));
        c.lineTo(tussen(kant * 178, 0, u), tussen(-220, -378, u));
      }
      c.stroke();
    }
  }

  function verven(x, y) {
    const s = dab.width / 2;
    const [px, py] = [Math.round(x * D - s), Math.round(y * D - s)];
    const stuk = document.createElement("canvas");
    stuk.width = stuk.height = dab.width;
    const c = stuk.getContext("2d");
    c.translate(s, s);
    c.rotate(Math.random() * 7);
    c.drawImage(dab, -s, -s);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.drawImage(kleur, -px, -py);
    verfC.drawImage(stuk, px, py);
    const straal = 34 * k;
    for (let i = Math.floor(((x - straal) / W) * KOL); i <= (x + straal) / W * KOL; i++)
      for (let j = Math.floor(((y - straal) / H) * RIJ); j <= (y + straal) / H * RIJ; j++)
        if (i >= 0 && j >= 0 && i < KOL && j < RIJ && Math.hypot(((i + 0.5) / KOL) * W - x, ((j + 0.5) / RIJ) * H - y) < straal * 1.05) vakjes.add(j * KOL + i);
  }

  let laatste = 0;
  function veeg(x, y, vx, vy) {
    if (stand !== "tekening") return;
    const ver = Math.hypot(x - vx, y - vy);
    const n = Math.max(1, Math.ceil(ver / (15 * k)));
    for (let i = 1; i <= n; i++) verven(tussen(vx, x, i / n), tussen(vy, y, i / n));
    if (t - laatste > 0.16) {
      laatste = t;
      geluid.tik(LADDER[Math.floor((1 - y / H) * (LADDER.length - 0.01))], { hard: 0.1, lang: 1.6 });
      geluid.ruis({ hard: 0.05, lang: 0.18, hoog: 1800, soort: "bandpass" });
    }
    const deel = vakjes.size / (KOL * RIJ);
    if (deel > 0.3 && !gezegd) {
      gezegd = true;
      zeg("Mooi. Ga door tot het af is.");
    }
    if (deel > 0.66) {
      stand = "af";
      klok = 0;
      onthul = 0.001;
      midden = [x, y];
      geluid.lied();
      zeg(felicitatie);
    }
  }
  let gezegd = false;
  let midden = [0, 0];

  /** Op welke verdieping getikt is: [vloer, plafond], of niets als het buiten was. */
  function verdieping(x, y) {
    const [a, v] = [(x - W / 2) / k, (y - hy) / k];
    if (Math.abs(a) > 164) return null;
    for (const [vloer, plafond] of VERDIEPINGEN) if (v < vloer + 6 && v > plafond - 4) return [vloer, plafond];
    return v < VERDIEPINGEN[2][0] + 6 && Math.abs(a) < 164 + (v - VERDIEPINGEN[2][0]) * 1.1 ? VERDIEPINGEN[2] : null;
  }

  function plant(x, y) {
    let thuis = verdieping(x, y);
    // elke verdieping heeft plek voor zeven potten en vijf hangers, daarna gaat het buiten verder
    const vol = thuis && bloemen.filter((b) => b.thuis === thuis).length;
    if (vol > 11) {
      thuis = null;
      y = hy + (20 + Math.random() * 60) * k;
    }
    const kiesUit = (lijst) => lijst[Math.floor(Math.random() * lijst.length)];
    if (thuis) {
      const [vloer, plafond] = thuis;
      const potten = bloemen.filter((b) => b.thuis === thuis && !b.hangt).length;
      const hoog = thuis !== VERDIEPINGEN[2] && ((y - hy) / k < plafond + 36 || potten > 6);
      if (thuis === VERDIEPINGEN[2] && potten > 6) return;
      bloemen.push({ x, y: hy + (hoog ? plafond : vloer + Math.random() * 5) * k, s: k * (hoog ? 0.56 : 0.46 + Math.random() * 0.22), soort: kiesUit(Object.keys(hoog ? HANGERS : KAMERPLANTEN)), t: 0, f: Math.random() * 7, hangt: hoog, thuis });
    } else {
      const d = klem((y - hy) / (H - hy));
      bloemen.push({ x, y, s: k * tussen(0.62, 1.2, d), soort: kiesUit(SOORTEN), t: 0, f: Math.random() * 7 });
    }
    bloemen.sort((a, b) => a.y - b.y);
    if (bloemen.length > 130) bloemen.shift();
  }

  function tik(x, y) {
    if (stand === "tekening") return veeg(x, y, x, y);
    if (stand === "af") return;
    const [a, v] = [(x - W / 2) / k, (y - hy) / k];
    const raak = PLEKJES.find(([x1, y1, b, h]) => a > x1 && a < x1 + b && v > y1 && v < y1 + h);
    if (raak) {
      if (raak[4] === "piano") {
        [64, 67, 71, 74, 71, 67].forEach((n, i) => geluid.tik(n + [0, 5, -2][pianoBeurt % 3], { over: i * 0.2, hard: 0.2, lang: 2.4 }));
        pianoBeurt++;
        for (let i = 0; i < 5; i++) noten.push({ x: x + (Math.random() - 0.5) * 40 * k, y, t: -i * 0.18 });
      } else {
        for (const [i, n] of [[0, 81], [1, 79], [2, 88]]) geluid.tik(n, { over: i * 0.09, hard: 0.12, lang: 0.16 });
        blaas(x, y, 6);
      }
      return zeg(raak[5]);
    }
    if (!verdieping(x, y) && y < hy + 8 * k) {
      blaas(x, y, 14);
      geluid.tik(LADDER[6 + Math.floor(Math.random() * 5)], { hard: 0.12 });
      return;
    }
    plant(x, y);
    if (geplant > 3) for (let i = 0; i < 2; i++) plant(klem(x + (Math.random() - 0.5) * 110 * k, 8, W - 8), y > hy ? klem(y + (Math.random() - 0.5) * 50 * k, hy + 14 * k, H - 4) : y);
    geplant++;
    geluid.tik(LADDER[geplant % LADDER.length], { hard: 0.2, lang: 2 });
    if (geplant === 1) zeg("Er kan altijd nog een plant bij.");
    if (geplant === Math.round(AVOND * 0.45)) zeg("Dit begint op je eigen huis te lijken.");
    if (geplant === AVOND) {
      zeg("Zo. Lampjes aan.");
      geluid.lied();
    }
  }
  let pianoBeurt = 0;
  let noten = [];

  function blaas(x, y, n) {
    for (let i = 0; i < n; i++) blaadjes.push({ x, y, vx: (Math.random() - 0.3) * 70 * k, vy: (Math.random() - 0.7) * 60 * k, d: Math.random() * 7, leeft: 4 + Math.random() * 3, kleur: ["#fffdf6", "#f3a3ba", "#ffd9c4"][i % 3] });
  }

  function vlieger(c, v, libel) {
    v.f += 0.016 * v.v;
    const x = (0.5 + 0.56 * Math.sin(v.f * 0.7 + v.x * 6)) * W;
    const y = v.y * H + Math.sin(v.f * 1.9) * 26 * k + (libel ? 0 : Math.sin(t * 6 + v.f) * 5 * k);
    const naar = Math.cos(v.f * 0.7 + v.x * 6) < 0 ? -1 : 1;
    c.save();
    c.translate(x, y);
    c.scale(naar * k * 0.68, k * 0.68);
    if (libel) {
      c.rotate(-0.12);
      c.fillStyle = `rgba(232, 246, 250, ${0.62 + 0.2 * Math.sin(t * 60)})`;
      c.strokeStyle = "rgba(70, 110, 130, 0.5)";
      c.lineWidth = 0.7;
      const slag = Math.sin(t * 46 + v.x * 9) * 0.28;
      for (const [h, m] of [[-1.25 + slag, 19], [-1.75 + slag, 17], [1.2 - slag, 15]]) {
        c.beginPath();
        c.ellipse(4 + Math.cos(h) * m * 0.52, Math.sin(h) * m * 0.52, m * 0.54, 3.2, h, 0, 7);
        c.fill();
        c.stroke();
      }
      c.strokeStyle = v.kleur;
      c.lineCap = "round";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(4, 0);
      c.lineTo(-20, 2.4);
      c.stroke();
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(5, 0);
      c.lineTo(1, 0.4);
      c.stroke();
      c.fillStyle = meng(v.kleur, "#1c1a30", 0.45);
      c.beginPath();
      c.arc(10.4, 0, 3.4, 0, 7);
      c.fill();
    } else {
      const slag = 0.35 + 0.65 * Math.abs(Math.sin(t * 9 + v.x * 9));
      c.fillStyle = v.kleur;
      c.strokeStyle = "rgba(60, 40, 40, 0.35)";
      c.lineWidth = 0.7;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(s * 5 * slag, -3.4, 5.6 * slag, 6, s * 0.5, 0, 7);
        c.ellipse(s * 4 * slag, 4, 4 * slag, 4.4, -s * 0.4, 0, 7);
        c.fill();
        c.stroke();
      }
      c.fillStyle = "#3c2c2c";
      c.fillRect(-0.9, -6, 1.8, 12);
    }
    c.restore();
  }

  function teken(c, dt) {
    t += dt;
    klok += dt;
    if (stand === "tekening") {
      c.drawImage(tekening, 0, 0, W, H);
      c.drawImage(verf, 0, 0, W, H);
      return;
    }
    geluid.getingel(LADDER, dt);
    avond += (klem((geplant - AVOND * 0.35) / (AVOND * 0.65)) - avond) * Math.min(1, dt * 0.9);
    if (stand === "af") {
      // de rest loopt vanzelf vol, vanaf je laatste streek
      onthul += dt / 1.6;
      const ver = Math.hypot(W, H) * onthul ** 1.5;
      c.drawImage(tekening, 0, 0, W, H);
      c.drawImage(verf, 0, 0, W, H);
      c.save();
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const h = (i / 60) * Math.PI * 2;
        const m = ver * (1 + 0.06 * Math.sin(i * 2.1) + 0.04 * Math.sin(i * 5.3));
        c.lineTo(midden[0] + Math.cos(h) * m, midden[1] + Math.sin(h) * m);
      }
      c.clip();
      c.drawImage(kleur, 0, 0, W, H);
      c.restore();
      if (klok > 1.8 && !letters) {
        const breed = Math.min(W * 0.72, 440);
        const punten = woordStippen("EMMA", breed, klem(breed / 40, 6, 10));
        letters = punten.map(([x, y]) => ({ x: x + W / 2, y: y + klem((hy - 390 * k) * 0.52, 70, 240), sx: -40 - Math.random() * W * 0.6, sy: hy * (0.2 + Math.random() * 1.1), d: Math.random() * 1.4, f: Math.random() * 7 }));
      }
      if (klok > 11) {
        stand = "tuin";
        letters = null;
        zeg("Tik eens in het huis, of in de tuin.");
      }
    } else {
      c.drawImage(kleur, 0, 0, W, H);
      if (avond > 0.004) {
        c.globalAlpha = avond;
        c.drawImage(avondbeeld, 0, 0, W, H);
        c.globalAlpha = 1;
      }
    }

    // bloemen die je zelf geplant hebt
    for (const b of bloemen) {
      b.t += dt;
      const op = klem(b.t / 0.8);
      const groei = op < 1 ? 1 - Math.cos(op * Math.PI * 1.35) * (1 - op) * 1 - (1 - op) * 0 : 1;
      const v = vellen[b.soort];
      c.save();
      c.translate(b.x, b.y);
      c.rotate((rustig ? 0 : Math.sin(t * 1.1 + b.f + b.x * 0.01) * 0.05) + (1 - op) * 0.2);
      c.scale(b.s * Math.min(1, op * 1.6), b.s * Math.max(0.02, groei));
      zetVel(c, v, v.basis, -32, 0);
      if (avond > 0.01) {
        c.globalAlpha = avond;
        zetVel(c, v, v.avond, -32, 0);
      }
      c.restore();
    }

    for (const n of noten) {
      n.t += dt;
      if (n.t < 0) continue;
      const u = n.t / 1.8;
      const [nx, ny] = [n.x + Math.sin(n.t * 4) * 8 * k, n.y - u * 70 * k];
      c.globalAlpha = Math.sin(klem(u) * Math.PI);
      c.fillStyle = c.strokeStyle = avond > 0.5 ? "#fff3cf" : "#33343d";
      c.lineWidth = 1.7 * k;
      c.beginPath();
      c.ellipse(nx, ny, 3.6 * k, 2.7 * k, -0.4, 0, 7);
      c.fill();
      c.beginPath();
      c.moveTo(nx + 3.2 * k, ny);
      c.lineTo(nx + 3.2 * k, ny - 12 * k);
      c.lineTo(nx + 8 * k, ny - 9 * k);
      c.stroke();
    }
    c.globalAlpha = 1;
    noten = noten.filter((n) => n.t < 1.8);

    if (klok > 1.4 || stand === "tuin") {
      vlinders.forEach((v) => vlieger(c, v, false));
      libellen.forEach((v) => vlieger(c, v, true));
    }

    // pluisjes die haar naam vormen
    if (letters) {
      const u0 = klok - 1.8;
      for (const l of letters) {
        const op = klem((u0 - l.d) / 1.9);
        const u = op * op * (3 - 2 * op);
        const weg = Math.max(0, u0 - 6.4 - l.d * 0.7);
        const x = tussen(l.sx, l.x, u) + weg * weg * 60 * k + Math.sin(t * 2 + l.f) * (1.2 + (1 - u) * 14);
        const y = tussen(l.sy, l.y, u) - weg * 26 * k + Math.cos(t * 1.7 + l.f) * (1.2 + (1 - u) * 16);
        const m = (Math.min(W * 0.72, 440) / 40) * 0.62;
        c.globalAlpha = klem(op * 3) * klem(1.6 - weg * 0.6);
        c.strokeStyle = "rgba(255, 255, 255, 0.95)";
        c.lineWidth = 1.3;
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const h = l.f + (i / 6) * Math.PI * 2 + t * 0.3;
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(h) * m, y + Math.sin(h) * m);
        }
        c.stroke();
        c.fillStyle = "#e9809f";
        c.beginPath();
        c.arc(x, y, m * 0.36, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }

    for (const b of blaadjes) {
      b.leeft -= dt;
      b.d += dt * 1.6;
      b.vy += (22 * k - b.vy) * dt;
      b.vx += (26 * k - b.vx) * dt * 0.6;
      b.x += (b.vx + Math.sin(b.d) * 22 * k) * dt;
      b.y += b.vy * dt;
      c.save();
      c.globalAlpha = klem(b.leeft);
      c.translate(b.x, b.y);
      c.rotate(b.d);
      c.fillStyle = b.kleur;
      c.beginPath();
      c.ellipse(0, 0, 4.4 * k, 2.4 * k, 0, 0, 7);
      c.fill();
      c.restore();
    }
    blaadjes = blaadjes.filter((b) => b.leeft > 0);

    // avond: lampjes en vuurvliegjes
    if (avond > 0.05) {
      c.globalCompositeOperation = "lighter";
      for (const [x, y] of lampjes) {
        c.globalAlpha = avond * (0.3 + 0.06 * Math.sin(t * 3 + x));
        c.drawImage(warm, x - 17 * k, y - 17 * k, 34 * k, 34 * k);
        c.globalAlpha = avond * (0.86 + 0.14 * Math.sin(t * 2.4 + x * 7));
        c.drawImage(warm, x - 4.4 * k, y - 4.4 * k, 8.8 * k, 8.8 * k);
      }
      c.globalAlpha = avond * 0.3;
      c.drawImage(warm, W / 2 - 260 * k, hy - 330 * k, 520 * k, 440 * k);
      for (const [x, y, f, v] of vuurvliegen) {
        c.globalAlpha = avond * klem(Math.sin(t * v * 1.6 + f) * 1.2);
        const [px, py] = [x * W + Math.sin(t * 0.4 * v + f) * 26 * k, y * H + Math.cos(t * 0.5 * v + f) * 16 * k];
        c.drawImage(glim, px - 9 * k, py - 9 * k, 18 * k, 18 * k);
      }
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
    }
  }

  return { begin: "Dit is nog niet af. Veeg met je vinger over het papier.", maat, teken, tik, veeg };
}
