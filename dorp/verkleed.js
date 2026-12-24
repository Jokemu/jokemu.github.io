// De 924 verkleed voor feestdagen. Wanneer hij wat aanheeft staat in feestdagen.js (dakVan).
//
//   lak      → kleur van de koets (en van de deksels van de klaplampen)
//   verf     → patroon op de lak, valt vanzelf binnen de koets
//   teken    → wat eroverheen komt: hoeden, oren, een laken
//   leef     → wat beweegt of licht geeft, elk beeldje opnieuw
//   zweef    → zoveel hangt hij boven de straat
//   doppen   → iets op de wielen; die blijven staan als de koets veert
//   muziek   → "pop" of "techno": de radio staat aan en de auto veert mee (zie autoradio.js)
//   lampenOp → de klaplampen staan vanzelf omhoog
//
// Maten zijn die van de auto: x van 0 (achterlicht) tot 124 (neus), het dak ligt op y = -38, de grond op y = 0.
// Goede Vrijdag en Keti Koti staan er bewust niet bij. Op 4 mei hangt er alleen een vlag halfstok.

import { meng, toeval } from "./papier.js?v=2";
import { WIELEN, koets } from "./gebouwen.js?v=7";
import { katMetBles, katMetSokjes } from "./katten.js?v=1";
import { DAKEN, band, dakdragers, ster, strik } from "./kerstauto.js?v=3";

const ROND = Math.PI * 2;
const ROOD = "#b8303a";
const WIT = "#f7f3ea";
const BLAUW = "#2d4f96";
const GOUD = "#e9b63c";

// ---------------------------------------------------------------------------
// Losse onderdelen
// ---------------------------------------------------------------------------

function bloem(p, x, y, s, blad, hart = "#f0b429", n = 6) {
  for (let i = 0; i < n; i++) {
    const h = (i / n) * ROND + 0.3;
    p.vorm(blad, (c) => c.ellipse(x + Math.cos(h) * s * 0.62, y + Math.sin(h) * s * 0.62, s * 0.56, s * 0.36, h, 0, ROND), { diep: 0.22, rand: 0.25 });
  }
  p.bol(hart, x, y, s * 0.36, { diep: 0.2, rand: 0.3 });
}

/** Roos van opzij, op een steeltje. */
function roos(p, x, y, s, kleur) {
  p.bol(kleur, x, y, s, { diep: 0.35, rand: 0.25 });
  p.c.strokeStyle = meng(kleur, "#2a0a14", 0.35);
  p.c.lineWidth = s * 0.2;
  p.c.beginPath();
  p.c.arc(x + s * 0.1, y, s * 0.55, 0.4, 4.4);
  p.c.stroke();
  p.c.beginPath();
  p.c.arc(x, y - s * 0.1, s * 0.22, 0, 4);
  p.c.stroke();
}

/** Vlag aan een stok, met wapperende banen. */
function vlag(p, x, onder, hoog, { banen = [ROOD, WIT, BLAUW], w = 25, h = 16, zak = 0, wimpel = false, dik = 1 } = {}) {
  p.lijn("#e9e2d2", dik, [[x, onder], [x, onder - hoog]], { diep: 0.4 });
  p.bol(GOUD, x, onder - hoog, dik * 1.1, { diep: 0.2 });
  const top = onder - hoog + 2 + zak;
  if (wimpel)
    p.vorm("#f07a1c", (c) => {
      c.moveTo(x, top - 1.6);
      c.bezierCurveTo(x - 8, top - 6, x - 16, top + 3, x - w - 5, top - 2.6);
      c.bezierCurveTo(x - 16, top + 5, x - 8, top - 3, x, top + 0.4);
      c.closePath();
    }, { diep: 0.4 });
  const golf = (c, y, terug) => {
    if (!terug) {
      c.moveTo(x, y);
      c.bezierCurveTo(x - w * 0.33, y - 3, x - w * 0.6, y + 3, x - w, y - 0.6);
    } else {
      c.lineTo(x - w, y - 0.6);
      c.bezierCurveTo(x - w * 0.6, y + 3, x - w * 0.33, y - 3, x, y);
    }
  };
  banen.forEach((kleur, i) =>
    p.vorm(kleur, (c) => {
      golf(c, top + (h / banen.length) * i);
      golf(c, top + (h / banen.length) * (i + 1) + 0.15, true);
      c.closePath();
    }, { diep: i ? 0.15 : 0.7, rand: i ? 0 : 0.3 }));
}

function ballon(p, x, y, r, kleur, naar) {
  p.lijn("rgba(60,56,70,0.6)", 0.4, [[x, y + r * 1.2], [(x * 2 + naar[0]) / 3 + 1, (y * 2 + naar[1]) / 3 + r], naar]);
  p.vorm(kleur, (c) => {
    c.moveTo(x, y + r * 1.22);
    c.bezierCurveTo(x - r * 1.3, y + r * 0.5, x - r * 1.15, y - r * 1.1, x, y - r * 1.1);
    c.bezierCurveTo(x + r * 1.15, y - r * 1.1, x + r * 1.3, y + r * 0.5, x, y + r * 1.22);
  }, { diep: 0.7, rand: 0.3 });
  p.veel(kleur, [[x - 1.1, y + r * 1.42], [x + 1.1, y + r * 1.42], [x, y + r * 1.16]], { diep: 0, rand: 0 });
  p.vorm("rgba(255,255,255,0.5)", (c) => c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.17, r * 0.32, 0.5, 0, ROND), { diep: 0, rand: 0 });
}

function serpentine(p, kleur, x, y, w, lussen = 4) {
  const { c } = p;
  c.strokeStyle = kleur;
  c.lineWidth = 1;
  c.lineCap = "round";
  c.beginPath();
  for (let i = 0; i <= lussen * 14; i++) {
    const h = (i / 14) * ROND;
    c.lineTo(x + (i / (lussen * 14)) * w + Math.cos(h) * 2, y + Math.sin(h) * 2.3);
  }
  c.stroke();
}

const FEEST = ["#d6453a", "#f0b429", "#3f8a6a", "#3d79b8", "#e58ab0"];

function confetti(p, zaad, n, [x0, x1], [y0, y1]) {
  const r = toeval(`confetti-${zaad}`);
  const { c } = p;
  for (let i = 0; i < n; i++) {
    c.save();
    c.translate(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0));
    c.rotate(r() * 3);
    c.fillStyle = FEEST[i % 5];
    c.fillRect(-0.9, -0.5, 1.8, 1);
    c.restore();
  }
}

/** Puntmuts met pompon, `draai` is hoe scheef hij staat. */
function feestmuts(p, x, y, s, draai) {
  const { c } = p;
  c.save();
  c.translate(x, y);
  c.rotate(draai);
  c.scale(s, s);
  p.veel("#3d79b8", [[-8, 0], [0, -23], [8, 0]], { diep: 0.8 });
  c.save();
  c.beginPath();
  c.moveTo(-8, 0);
  c.lineTo(0, -23);
  c.lineTo(8, 0);
  c.clip();
  for (const [bx, by, k] of [[-4, -3, 0], [2.6, -4.4, 1], [-0.6, -10, 4], [2.4, -13.6, 0], [-2.6, -15, 1], [5.6, -1, 4], [0.4, -18.6, 1]]) p.bol(FEEST[k], bx, by, 1.5, { diep: 0, rand: 0 });
  c.restore();
  p.lijn(GOUD, 1.8, [[-8.4, 0.4], [8.4, 0.4]], { diep: 0.3 });
  for (let i = 0; i < 9; i++) p.bol(i % 2 ? "#f0b429" : "#fff2c9", Math.cos(i * 0.7) * 2, -23.6 + Math.sin(i * 0.7) * 2, 1.5, { diep: 0.2 });
  c.restore();
}

function kroon(p, x, y, s, draai) {
  const { c } = p;
  c.save();
  c.translate(x, y);
  c.rotate(draai);
  c.scale(s, s);
  p.vorm("#a3252f", (k) => { k.moveTo(-13, -5); k.bezierCurveTo(-17, -20, -8, -21, 0, -19); k.bezierCurveTo(8, -21, 17, -20, 13, -5); k.closePath(); }, { diep: 0.4 });
  p.vorm(GOUD, (k) => {
    k.moveTo(-14, -3);
    k.lineTo(-17.4, -20);
    k.lineTo(-9.6, -10.6);
    k.lineTo(-6.8, -23);
    k.lineTo(0, -11.4);
    k.lineTo(6.8, -23);
    k.lineTo(9.6, -10.6);
    k.lineTo(17.4, -20);
    k.lineTo(14, -3);
    k.closePath();
  }, { diep: 0.9, rand: 0.5 });
  for (const [bx, by] of [[-17.4, -20.6], [-6.8, -23.8], [6.8, -23.8], [17.4, -20.6]]) p.bol("#f7d774", bx, by, 1.9, { diep: 0.4, rand: 0.5 });
  p.blok("#f4f0e6", -15, -4.6, 30, 5.2, { rond: 2.4, diep: 0.6 });
  for (let i = 0; i < 7; i++) p.vorm("#2a2226", (k) => k.ellipse(-11.6 + i * 3.9, -2 + (i % 2) * 0.9, 0.5, 1.1, 0, 0, ROND), { diep: 0, rand: 0 });
  for (const [bx, k] of [[-8.6, "#2f6fa8"], [0, "#c8372c"], [8.6, "#3f8a4a"]]) p.vorm(k, (q) => q.ellipse(bx, -7.8, 1.6, 1.9, 0, 0, ROND), { diep: 0.2, rand: 0.6 });
  c.restore();
}

/** Een tekening op een kleine schaal en onder een hoek. */
function los(p, x, y, draai, teken, s = 1) {
  p.c.save();
  p.c.translate(x, y);
  p.c.rotate(draai);
  p.c.scale(s, s);
  teken();
  p.c.restore();
}

/** Het lichtsnoer van Emma: [x, y] langs de zijkant. */
const LICHTJES = Array.from({ length: 33 }, (_, i) => [2 + i * 3.7, -20.6 + Math.sin((i / 8) * Math.PI) ** 2 * 2.6]);

/** Bogen geluid die op elke tel uit de open ramen komen. */
function geluid(c, tel, kleur, ver) {
  c.lineCap = "round";
  for (const [x, y, h] of [[27, -41, -2.2], [74, -40, -0.94]])
    for (let i = 0; i < 3; i++) {
      const u = (tel / 2 + i / 3) % 1;
      c.globalAlpha = Math.sin(u * Math.PI) * 0.85;
      c.strokeStyle = kleur;
      c.lineWidth = 1.5 - u * 0.6;
      c.beginPath();
      c.arc(x, y, 5 + u * ver, h - 0.52, h + 0.52);
      c.stroke();
    }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// De verkleedkist
// ---------------------------------------------------------------------------

export const VERKLEED = {
  /** 19 januari */
  jochem: {
    naam: "Jochem is jarig",
    zin: "Trui aan, katten mee, en de jaren 80 op tien.",
    muziek: "pop",
    lak: "#7a2536",
    verf(p) {
      const { c } = p;
      // boord onderlangs, naden en de buidel van zijn trui
      p.blok("#5a1826", 0, -12.4, 124, 9, { diep: 0, rand: 0 });
      c.strokeStyle = "rgba(255,255,255,0.1)";
      c.lineWidth = 0.7;
      c.beginPath();
      for (let x = 2; x < 124; x += 2.4) {
        c.moveTo(x, -12);
        c.lineTo(x, -3);
      }
      c.stroke();
      p.vorm("#8f3448", (k) => {
        k.moveTo(48, -24.6);
        k.lineTo(73, -24.6);
        k.quadraticCurveTo(76, -18, 81, -13);
        k.lineTo(40, -13);
        k.quadraticCurveTo(45, -18, 48, -24.6);
      }, { diep: 0.7, rand: 0.35 });
      c.strokeStyle = "rgba(255, 226, 220, 0.75)";
      c.setLineDash([1.6, 1.3]);
      c.beginPath();
      c.moveTo(48.8, -23.4);
      c.lineTo(72.4, -23.4);
      c.stroke();
      c.setLineDash([]);
    },
    doppen(p) {
      const { c } = p;
      // langspeelplaten als wieldoppen: een lichte rand om de band, groeven, glans en een groot label
      WIELEN.forEach(([x, y], i) => {
        p.bol("#c9c4b8", x, y, 8.1, { diep: 0.3, rand: 0.4 });
        p.bol("#101116", x, y, 7.5, { diep: 0.2, rand: 0 });
        c.save();
        c.beginPath();
        c.arc(x, y, 7.5, 0, ROND);
        c.clip();
        c.fillStyle = "rgba(255,255,255,0.26)";
        for (const h of [-0.75, 2.4]) {
          c.beginPath();
          c.moveTo(x, y);
          c.arc(x, y, 8, h - 0.27, h + 0.27);
          c.fill();
        }
        c.restore();
        c.strokeStyle = "rgba(255,255,255,0.34)";
        c.lineWidth = 0.28;
        for (const m of [4.1, 4.9, 5.7, 6.5]) {
          c.beginPath();
          c.arc(x, y, m, 0, ROND);
          c.stroke();
        }
        p.bol(i ? "#f2a13c" : "#3aa0ab", x, y, 3.3, { diep: 0.1, rand: 0.5 });
        c.fillStyle = "rgba(255,255,255,0.8)";
        c.fillRect(x - 1.7, y - 1.9, 3.4, 0.5);
        c.fillRect(x - 1.2, y + 1.4, 2.4, 0.4);
        p.bol("#101116", x, y, 0.6, { diep: 0, rand: 0 });
      });
    },
    teken(p) {
      const { c } = p;
      // capuchon om de achterruit, met touwtjes
      p.vorm("#6a1e2e", (k) => {
        k.moveTo(26, -29);
        k.bezierCurveTo(25, -38, 31, -43, 40, -41.6);
        k.bezierCurveTo(35, -38, 33, -33, 34, -28.4);
        k.closePath();
      }, { diep: 0.9, rand: 0.4 });
      for (const [x, l] of [[79, 12], [84, 9.6]]) {
        p.lijn("#efe6d8", 0.9, [[x, -29], [x + 0.8, -29 + l * 0.5], [x + 0.3, -29 + l]], { diep: 0.3 });
        p.blok("#d8cdbb", x - 0.5, -29.4 + l, 1.6, 2.6, { rond: 0.5, diep: 0.2 });
      }
      // bonsai achterop
      p.blok("#33477f", 5, -33.6, 17, 5, { diep: 0.6, rond: 1 });
      p.vorm("#6b4a30", (k) => {
        k.moveTo(11, -33.6);
        k.bezierCurveTo(9, -39, 16, -40, 12.6, -46);
        k.lineTo(15.4, -46.4);
        k.bezierCurveTo(19, -40, 13.4, -39, 16.4, -33.6);
        k.closePath();
      }, { diep: 0.5 });
      p.lijn("#6b4a30", 1.4, [[14, -41], [7, -43.4]]);
      for (const [x, y, b, h, kl] of [[5.6, -45, 6.6, 3.4, "#4f8a4a"], [21, -45.4, 6, 3.2, "#4f8a4a"], [13.6, -50, 8.6, 4.6, "#5f9d55"], [12, -54.4, 5.6, 3.4, "#6fae62"]]) p.vorm(kl, (k) => k.ellipse(x, y, b, h, 0, 0, ROND), { diep: 0.6 });
      for (const [x, y] of [[3, -45.6], [8, -46], [11, -51], [17, -50], [21, -46.4], [13, -55], [24, -45]]) p.bol("#f7b6cb", x, y, 0.9, { diep: 0.1, rand: 0.3 });
      // de kat met de bles op het dak
      los(p, 48, -38.2, 0, () => katMetBles(p, c), 0.72);
      feestmuts(p, 47.4, -65.2, 0.5, -0.12);
      // en die met de sokjes op de motorkap
      los(p, 91, -28.4, 0.1, () => katMetSokjes(p, c), 0.6);
    },
    leef(c, { t, op, tel, stil, licht }) {
      // zijn bril, om de lampen heen
      const y = -23 - op * 5.4;
      c.strokeStyle = licht("#8a5a3a");
      c.lineWidth = 1.2;
      c.fillStyle = "rgba(255,255,255,0.2)";
      for (const [x, dy] of [[117.4, -1], [108.6, 0]]) {
        c.beginPath();
        c.ellipse(x, y + dy, 4.3, 4.6, 0, 0, ROND);
        c.fill();
        c.stroke();
      }
      c.beginPath();
      c.moveTo(112.6, y - 1.4);
      c.lineTo(113.6, y - 1.8);
      c.moveTo(104.4, y - 0.6);
      c.lineTo(97, y - 2);
      c.stroke();
      if (stil) return;
      geluid(c, tel, "#fbe6a8", 15);
      for (let i = 0; i < 4; i++) {
        const q = (t / 3000 + i / 4) % 1;
        const x = (i % 2 ? 84 : 17) + Math.sin(q * 6 + i) * 3.4;
        const h = -48 - q * 26;
        c.globalAlpha = Math.sin(q * Math.PI) * 0.9;
        c.fillStyle = c.strokeStyle = ["#f2a13c", "#fbe6a8"][i >> 1];
        c.lineWidth = 0.8;
        c.beginPath();
        c.ellipse(x, h, 1.8, 1.35, -0.4, 0, ROND);
        c.fill();
        c.beginPath();
        c.moveTo(x + 1.6, h);
        c.lineTo(x + 1.6, h - 5.6);
        c.lineTo(x + 3.8, h - 4.4);
        c.stroke();
      }
      c.globalAlpha = 1;
    },
  },

  /** 23 juni: haar rode coltrui met een donkere broek, een riem en een zwarte tas */
  emma: {
    naam: "Emma is jarig",
    zin: "Rode coltrui aan, planten mee, techno op standje buren.",
    lak: "#b5232b",
    muziek: "techno",
    verf(p) {
      const { c } = p;
      // gebreide steken, en ribbels langs de zoom en de boorden
      c.lineWidth = 0.55;
      c.lineCap = "round";
      for (const [kleur, dx] of [["rgba(255, 176, 160, 0.3)", 0], ["rgba(70, 4, 10, 0.34)", 0.7]]) {
        c.strokeStyle = kleur;
        c.beginPath();
        for (let y = -31; y < -17; y += 2.1)
          for (let x = 8; x < 113; x += 2.8) {
            c.moveTo(x + dx, y);
            c.lineTo(x + 0.95 + dx, y + 1.5);
            c.lineTo(x + 1.9 + dx, y);
          }
        c.stroke();
      }
      const ribbel = (x, y, b, h) => {
        p.blok("#a11d25", x, y, b, h, { diep: 0.25, rand: 0 });
        c.strokeStyle = "rgba(60, 2, 8, 0.5)";
        c.lineWidth = 0.6;
        c.beginPath();
        for (let i = x + 1; i < x + b; i += 1.9) {
          c.moveTo(i, y + 0.3);
          c.lineTo(i, y + h);
        }
        c.stroke();
      };
      ribbel(0, -17.4, 124, 3.6);
      ribbel(0, -30, 7.6, 13);
      ribbel(113.6, -24, 11, 8);
      // broek met een riem en een zilveren gesp
      p.blok("#34353b", 0, -13.8, 124, 12, { diep: 0, rand: 0 });
      c.fillStyle = "rgba(255,255,255,0.05)";
      for (const x of [44, 58, 76, 90]) c.fillRect(x, -12, 3, 10);
      p.blok("#121317", 0, -14.2, 124, 2.5, { diep: 0.3, rand: 0.2 });
      p.blok("#dfe2e6", 61, -14.9, 5.6, 3.9, { rond: 0.8, diep: 0.4, rand: 0.6 });
      p.blok("#121317", 62.4, -13.9, 2.8, 1.9, { diep: 0, rand: 0 });
    },
    doppen(p) {
      // madeliefjes
      for (const [x, y] of WIELEN) {
        p.bol("#7ea86a", x, y, 6.4, { diep: 0.2, rand: 0.2 });
        bloem(p, x, y, 6, "#fffdf6", "#f3b72f", 8);
      }
    },
    teken(p) {
      const { c } = p;
      // planten achterop, met een rank langs het achterlicht
      const bladeren = (x, y, lijst) => {
        for (const [d, m, b, kl] of lijst)
          los(p, x, y, d, () => p.vorm(kl, (k) => {
            k.moveTo(0, 0);
            k.bezierCurveTo(-b, -m * 0.35, -b * 0.8, -m * 0.8, 0, -m);
            k.bezierCurveTo(b * 0.8, -m * 0.8, b, -m * 0.35, 0, 0);
          }, { diep: 0.4 }));
      };
      bladeren(18, -36, [[-0.9, 16, 5.6, "#357043"], [0.8, 14, 5, "#3f7f4b"], [-0.35, 22, 6, "#357043"], [0.34, 20, 6, "#3f7f4b"], [0, 25, 6, "#4b8f55"]]);
      p.veel("#b99146", [[12, -38], [24, -38], [22, -28.6], [14, -28.6]], { diep: 0.7 });
      p.blok("#caa256", 11, -39.4, 14, 2.6, { diep: 0.3 });
      bladeren(5, -34, [[-0.7, 13, 2.6, "#5f9a4a"], [0.6, 12, 2.6, "#5f9a4a"], [-0.2, 19, 2.8, "#8fbe5f"], [0.24, 16, 2.8, "#77b35d"]]);
      p.veel("#e9809f", [[0.6, -35.6], [9.4, -35.6], [8, -28], [2, -28]], { diep: 0.6 });
      for (let i = 0; i < 7; i++) p.vorm(i % 2 ? "#6fae62" : "#4f8f4e", (k) => k.ellipse(0.8 - (i % 2) * 2.4, -31 + i * 3, 1.9, 1.3, i % 2 ? 0.5 : -0.5, 0, ROND), { diep: 0.3 });

      // haar haar: honingblond over het dak, met een grote zwaai en krullen langs de achterste stijl
      p.vorm("#7f5a35", (k) => {
        k.moveTo(65, -36.6);
        k.bezierCurveTo(62, -47, 40, -49, 31, -40.6);
        k.bezierCurveTo(24, -35, 29, -30, 23, -25);
        k.bezierCurveTo(19, -21, 24, -18, 20.6, -13.4);
        k.bezierCurveTo(25, -9.6, 27, -13.6, 31, -12.6);
        k.bezierCurveTo(37, -15, 32.6, -20, 35.6, -24);
        k.bezierCurveTo(38.6, -28, 35.6, -31, 39, -35);
        k.bezierCurveTo(46, -40.4, 56, -40.6, 65, -36.6);
      }, { diep: 1.1, rand: 0.4 });
      p.vorm("#9d7244", (k) => {
        k.moveTo(60, -40);
        k.bezierCurveTo(52, -46.6, 38, -46, 32.4, -39);
        k.bezierCurveTo(27.6, -33, 31.6, -29, 26.4, -24.4);
        k.bezierCurveTo(23, -21, 27, -18, 24, -14.6);
        k.bezierCurveTo(28.6, -13, 30, -16.6, 29.4, -19.4);
        k.bezierCurveTo(29.4, -23.6, 35, -26, 34.6, -31);
        k.bezierCurveTo(36, -38, 46, -42.4, 60, -40);
      }, { diep: 0.3, rand: 0.3 });
      for (const [kleur, dik, lijst] of [
        ["#bd9059", 1.2, [[58, -41, 48, -45, 37, -43, 33, -37], [33, -37, 29, -31, 33, -28, 27.6, -23.4], [27.6, -23.4, 24.6, -20, 28, -18, 25.8, -14.4], [54, -39.8, 46, -42, 38, -39.4, 36.4, -34]]],
        ["#dcb27a", 0.6, [[54, -42.4, 46, -44.6, 37.4, -42.4, 34, -37.4], [31.4, -33, 30, -29.6, 32, -27, 28.8, -24], [34.6, -29, 33, -25.6, 29.6, -22.6, 31, -17]]],
      ]) {
        c.strokeStyle = kleur;
        c.lineWidth = dik;
        c.lineCap = "round";
        c.beginPath();
        for (const [x, y, ...rest] of lijst) {
          c.moveTo(x, y);
          c.bezierCurveTo(...rest);
        }
        c.stroke();
      }
      c.strokeStyle = "#9d7244";
      c.lineWidth = 1.3;
      for (const [x, y, van] of [[21.4, -12.6, 0.6], [30, -12, 5.6]]) {
        c.beginPath();
        c.arc(x, y, 1.9, van, van + 4.2);
        c.stroke();
      }

      // de rol van haar col, om de onderkant van de cabine heen
      const col = (k) => {
        k.moveTo(38, -26.8);
        k.quadraticCurveTo(58, -27.6, 80, -27);
        k.quadraticCurveTo(83.8, -25.4, 81.6, -22.8);
        k.quadraticCurveTo(60, -21, 39, -21.8);
        k.quadraticCurveTo(35, -24, 38, -26.8);
      };
      p.vorm("#c12a32", col, { diep: 1.2, rand: 0.5 });
      c.save();
      c.beginPath();
      col(c);
      c.clip();
      c.strokeStyle = "rgba(70, 4, 10, 0.5)";
      c.lineWidth = 0.75;
      c.beginPath();
      for (let x = 36; x < 85; x += 2.3) {
        c.moveTo(x, -31);
        c.quadraticCurveTo(x + 0.9, -26, x - 0.2, -21);
      }
      c.stroke();
      c.restore();

      // zwarte tas aan een riem over het dak
      p.lijn("#17181d", 1.8, [[59.6, -39.6], [58, -31], [53, -14]], { diep: 0.5 });
      p.vorm("#17181d", (k) => k.roundRect(43.6, -16, 16, 11, 2.4), { diep: 1, rand: 0.3 });
      p.vorm("#25262d", (k) => {
        k.moveTo(43.6, -15);
        k.lineTo(59.6, -15);
        k.lineTo(58.4, -10.4);
        k.quadraticCurveTo(51.6, -8, 44.8, -10.4);
        k.closePath();
      }, { diep: 0.3, rand: 0.35 });
      p.bol("#e0b04a", 51.6, -10, 0.95, { diep: 0.2 });

      // dun oorbelletje aan de spiegel
      p.lijn("#d9dbe0", 0.6, [[73.4, -24.6], [73.6, -18]]);
      ster(p, 73.6, -16.8, 1.8, -Math.PI / 2);

      // op de motorkap: haar houten vogel en twee potten verf
      los(p, 87, -26.6, 0.1, () => {
        p.vorm("#c98f56", (k) => {
          k.moveTo(0, 0);
          k.bezierCurveTo(-1, -8, 6, -9.6, 8, -12.6);
          k.bezierCurveTo(11.6, -14.8, 13.8, -11.4, 15.4, -9.8);
          k.lineTo(13.2, -9.2);
          k.bezierCurveTo(13.8, -3.4, 10.4, 0, 0, 0);
        }, { diep: 0.7 });
        c.strokeStyle = "rgba(96, 58, 26, 0.6)";
        c.lineWidth = 0.6;
        c.beginPath();
        c.arc(5, -3.4, 3.4, -1.2, 1.2);
        c.stroke();
        p.bol("#3c2614", 11.2, -11.4, 0.6, { diep: 0, rand: 0 });
        feestmuts(p, 9.6, -13.6, 0.32, -0.1);
      });
      for (const [x, y, kl] of [[102, -24.4, "#e9809f"], [108.6, -22.8, "#4f74c8"]]) {
        p.blok("#e6e8ea", x, y - 5.4, 5.6, 5.8, { diep: 0.6 });
        p.vorm(kl, (k) => k.ellipse(x + 2.8, y - 5.4, 2.8, 1, 0, 0, ROND), { diep: 0.1, rand: 0.3 });
        p.lijn(kl, 1.2, [[x + 1.2, y - 5], [x + 1.2, y - 1.8]]);
      }
      p.lijn("#c98f4a", 1.2, [[105.4, -29.6], [109, -40]], { diep: 0.3 });
      p.lijn("#e9809f", 1.9, [[109, -40], [110, -43]]);
      // lichtsnoer langs de zoom van de trui
      p.lijn("#3a2a2a", 0.5, LICHTJES.map(([x, y]) => [x, y - 0.8]));
    },
    leef(c, { t, tel, nacht, gloei, stil, licht }) {
      // lampjes: overdag gebroken wit, 's avonds aan, en ze knipperen op de tel
      LICHTJES.forEach(([x, y], i) => {
        if (i % 2 === 0) return;
        const aan = stil || (i >> 1) % 2 === Math.floor(tel) % 2;
        c.fillStyle = nacht > 0.4 ? (aan ? "#ffe9a8" : "#a88b5c") : "#fff6dc";
        c.beginPath();
        c.arc(x, y, 1, 0, ROND);
        c.fill();
        if (nacht > 0.2 && aan) gloei("#ffd27a", x, y, 7, nacht * 0.55);
      });
      if (stil) return;
      // lasers uit het dak als het donker is
      if (nacht > 0.35) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.lineCap = "round";
        for (let i = 0; i < 6; i++) {
          const h = -Math.PI / 2 + (i - 2.5) * 0.3 + Math.sin(tel * 0.8 + i) * 0.24;
          const [x2, y2] = [50 + Math.cos(h) * 118, -41 + Math.sin(h) * 118];
          const g = c.createLinearGradient(50, -41, x2, y2);
          const kleur = i % 2 ? "255, 70, 150" : "90, 255, 150";
          const hard = nacht * (0.35 + 0.65 * (1 - (tel % 1))) * (Math.floor(tel * 2 + i) % 3 ? 1 : 0.25);
          g.addColorStop(0, `rgba(${kleur}, ${0.85 * hard})`);
          g.addColorStop(1, `rgba(${kleur}, 0)`);
          c.strokeStyle = g;
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(50, -41);
          c.lineTo(x2, y2);
          c.stroke();
        }
        c.restore();
      }
      geluid(c, tel * 2, "#ffd9e4", 24);
      // een libelle die zich van al dat lawaai niks aantrekt
      const [x, h] = [40 + Math.sin(t / 2100) * 34, -70 + Math.sin(t / 900) * 5];
      const k = Math.cos(t / 2100) < 0 ? -1 : 1;
      c.save();
      c.translate(x, h);
      c.scale(k * 0.62, 0.62);
      c.fillStyle = "rgba(226, 244, 250, 0.75)";
      const slag = Math.sin(t / 22) * 0.28;
      for (const [d, m] of [[-1.25 + slag, 19], [-1.75 + slag, 17], [1.2 - slag, 14]]) {
        c.beginPath();
        c.ellipse(4 + Math.cos(d) * m * 0.52, Math.sin(d) * m * 0.52, m * 0.54, 3, d, 0, ROND);
        c.fill();
      }
      c.strokeStyle = licht("#2f9aa8");
      c.lineCap = "round";
      c.lineWidth = 3.4;
      c.beginPath();
      c.moveTo(6, 0);
      c.lineTo(-19, 2.4);
      c.stroke();
      c.fillStyle = licht("#1e5f69");
      c.beginPath();
      c.arc(10, 0, 3.6, 0, ROND);
      c.fill();
      c.restore();
    },
  },

  /** 31 oktober: alleen een laken, met de klaplampen erdoor. Jochem en Emma staan er zelf ook onder. */
  halloween: {
    naam: "Halloween",
    zin: "Drie lakens. Eén ervan heeft klaplampen.",
    lampenOp: true,
    teken(p) {
      const { c } = p;
      const WITTE = "#f4f5f9";
      /** Plooi van boven naar beneden, die onderaan breder wordt. */
      const plooi = (x1, y1, x2, y2, bol, b = 2, kleur = "rgba(98,106,144,0.24)") =>
        p.vorm(kleur, (k) => {
          k.moveTo(x1, y1);
          k.quadraticCurveTo((x1 + x2) / 2 + bol, (y1 + y2) / 2, x2 - b, y2);
          k.lineTo(x2 + b, y2);
          k.quadraticCurveTo((x1 + x2) / 2 + bol + b * 0.6, (y1 + y2) / 2, x1, y1);
        }, { diep: 0, rand: 0 });

      // het laken ligt strak over de 924, en je ziet hem er nog doorheen
      const laken = (k) => {
        k.moveTo(-2.6, -3);
        k.bezierCurveTo(-3, -14, -1.6, -24, 0.6, -29.4);
        k.quadraticCurveTo(1.6, -31.4, 6, -32);
        k.quadraticCurveTo(20, -36, 35.4, -39.2);
        k.quadraticCurveTo(45, -40.6, 55, -40.2);
        k.quadraticCurveTo(61, -39.8, 65, -37.8);
        k.quadraticCurveTo(73, -32, 80.6, -28);
        k.quadraticCurveTo(92, -27.6, 104, -25.2);
        k.quadraticCurveTo(116, -22.4, 122.6, -18.4);
        k.quadraticCurveTo(127, -15, 126.6, -9);
        k.lineTo(127.4, -2.6);
        const zoom = [[119, -5.4], [111, -2.2], [101, -5.6], [91, -2], [80, -5], [69, -1.8], [58, -5.2], [47, -2], [37, -5.4], [26, -1.8], [15, -5.2], [6, -2.2], [-2.6, -3]];
        let vorige = [127.4, -2.6];
        for (const q of zoom) {
          k.quadraticCurveTo((vorige[0] + q[0]) / 2, Math.max(vorige[1], q[1]) + 0.9, q[0], q[1]);
          vorige = q;
        }
        k.closePath();
      };
      /** Iemand onder een laken. `hoog` is hoe lang, `x` is het midden. */
      const spook = (x, hoog, breed, schoen, zij) => {
        for (const k of [-1, 1]) p.blok(schoen, x + k * 3.6 - 2.6, -3.4, 5.4, 3.4, { rond: 1.2, diep: 0.4 });
        const vorm = (k) => {
          k.moveTo(x - breed, -1.6);
          k.bezierCurveTo(x - breed * 0.95, -hoog * 0.4, x - breed * 0.86, -hoog * 0.6, x - breed * 0.72, -hoog * 0.76);
          k.bezierCurveTo(x - 7.4, -hoog * 0.84, x - 7.6, -hoog, x, -hoog);
          k.bezierCurveTo(x + 7.6, -hoog, x + 7.4, -hoog * 0.84, x + breed * 0.72, -hoog * 0.76);
          k.bezierCurveTo(x + breed * 0.86, -hoog * 0.6, x + breed * 0.95, -hoog * 0.4, x + breed, -1.6);
          const n = 5;
          for (let i = 0; i < n; i++) {
            const nx = x + breed - ((i + 1) / n) * breed * 2;
            k.quadraticCurveTo(nx + breed / n, i % 2 ? 1 : -4.4, nx, i === n - 1 ? -1.6 : i % 2 ? -4 : -1.4);
          }
          k.closePath();
        };
        p.vorm(WITTE, vorm, { diep: 1.4, rand: 0.6 });
        c.save();
        c.beginPath();
        vorm(c);
        c.clip();
        for (const [a, b, bol] of [[-6.4, -0.86, -1.6], [-3, -0.42, -1], [3.4, 0.36, 1], [6.6, 0.84, 1.6]]) plooi(x + a, -hoog * 0.72, x + b * breed, 0, bol, 1.7);
        p.lijn("rgba(255,255,255,0.8)", 0.7, [[x + zij, -hoog * 0.7], [x + zij * 1.7, -2]]);
        c.restore();
      };
      c.save();
      c.beginPath();
      c.rect(-40, -120, 220, 140);
      laken(c);
      c.clip("evenodd");
      c.translate(0, -6);
      // Emma staat achter de motorkap, met haar grote roze zonnebril
      spook(92, 58, 10.6, "#1e1f26", -1);
      p.lijn("#c99a3f", 0.8, [[85, -51.4], [99, -51.4]]);
      for (const k of [-1, 1])
        p.vorm("rgba(222, 92, 112, 0.92)", (q) => {
          const x = 92 + k * 3.7;
          q.moveTo(x - 3.2, -52.4);
          q.quadraticCurveTo(x, -53.8, x + 3.2, -52.4);
          q.quadraticCurveTo(x + 3.2, -47.4, x, -46.8);
          q.quadraticCurveTo(x - 3.2, -47.4, x - 3.2, -52.4);
        }, { diep: 0.4, rand: 0.6 });
      c.restore();

      p.vorm("rgba(244, 245, 249, 0.9)", laken, { diep: 1.5, rand: 0.6 });
      c.save();
      c.beginPath();
      laken(c);
      c.clip();
      const schaduw = c.createLinearGradient(0, -40, 0, 0);
      schaduw.addColorStop(0, "rgba(255,255,255,0.25)");
      schaduw.addColorStop(0.5, "rgba(140,146,176,0.04)");
      schaduw.addColorStop(1, "rgba(98,106,144,0.32)");
      c.fillStyle = schaduw;
      c.fillRect(-10, -50, 150, 52);
      for (const [a, b, x2, y2, k] of [[1.6, -29, 4, -3, -1.4], [15, -33, 17, -3, -2], [27, -35, 28, -3, -2], [36, -38, 44, -3, -2], [49, -40, 56, -3, -1], [64, -38, 70, -3, 3], [80, -28, 86, -3, 2], [97, -26, 101, -3, 2], [114, -22, 115, -3, 2]]) plooi(a, b, x2, y2, k);
      for (const [a, b, x2, y2] of [[8, -31, 10, -2], [34, -38, 36, -2], [56, -40, 63, -2], [72, -32, 78, -2], [105, -25, 108, -2], [121, -18, 122, -2]]) p.lijn("rgba(255,255,255,0.75)", 0.8, [[a, b], [(a + x2) / 2 - 0.6, (b + y2) / 2], [x2, y2]]);
      // de vouwen van de 924 zelf: dakrand, achterklep, vouw in de flank en de wielkasten
      c.strokeStyle = "rgba(90, 98, 136, 0.42)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(3, -29.6);
      c.quadraticCurveTo(18, -31.4, 29, -31.4);
      c.moveTo(34, -31);
      c.quadraticCurveTo(35, -36, 40, -37);
      c.quadraticCurveTo(56, -37.6, 62, -35);
      c.quadraticCurveTo(71, -29, 78, -25.4);
      c.moveTo(6, -17.6);
      c.quadraticCurveTo(60, -15.4, 122, -15.4);
      for (const [x, y] of WIELEN) {
        c.moveTo(x - 12, y + 3);
        c.arc(x, y + 1, 12, Math.PI, 0);
      }
      c.stroke();
      // gespannen stof rond de lampen
      p.lijn("rgba(80,88,126,0.55)", 0.9, [[107.4, -24], [111, -21.6], [121, -17]]);
      for (const [x, y] of [[100, -21], [103, -17.4], [111, -14.4]]) p.lijn("rgba(98,106,144,0.4)", 0.6, [[110.6, -21.4], [x, y]]);
      c.restore();

      // Jochem bij de achterkant, met zijn ronde bril en zijn koptelefoon om
      spook(-15, 63, 11.6, "#e9e4d8", 1);
      p.lijn("#1b1c22", 2.4, Array.from({ length: 15 }, (_, i) => [-15 + Math.cos(Math.PI * (1 + i / 14)) * 8.2, -56 + Math.sin(Math.PI * (1 + i / 14)) * 9]), { diep: 0.6 });
      for (const k of [-1, 1]) p.vorm("#1b1c22", (q) => q.ellipse(-15 + k * 8.2, -54.6, 2.8, 4.4, 0, 0, ROND), { diep: 0.7, rand: 0.4 });
      c.strokeStyle = "#7a4c30";
      c.lineWidth = 1;
      for (const k of [-1, 1]) {
        p.bol("#2b2b36", -15 + k * 3.2, -54.6, 1.3, { diep: 0, rand: 0 });
        c.beginPath();
        c.arc(-15 + k * 3.2, -54.6, 2.7, 0, ROND);
        c.stroke();
      }
      p.lijn("#7a4c30", 0.9, [[-15.6, -55], [-14.4, -55]]);
    },
  },

  /** 1 januari */
  nieuwjaar: {
    naam: "Nieuwjaarsdag",
    zin: "Een beetje brak van gisteren. Graag zachtjes praten.",
    verf(p) {
      confetti(p, "brak", 70, [4, 118], [-36, -9]);
    },
    teken(p) {
      // IJszak op het dak
      p.vorm("#7fb4d6", (c) => {
        c.moveTo(34, -39);
        c.bezierCurveTo(28, -46, 34, -55, 45, -55.5);
        c.bezierCurveTo(50, -58, 54, -56, 57, -53);
        c.bezierCurveTo(68, -52, 70, -42, 63, -38.6);
        c.quadraticCurveTo(48, -36.4, 34, -39);
      }, { diep: 1, rand: 0.5 });
      for (const [x, y, w, k] of [[37, -43, 8, 0.5], [47, -45, 9, 0.62], [57, -43, 6, 0.5]]) p.vorm(`rgba(255,255,255,${k * 0.5})`, (c) => c.roundRect(x, y - 4, w, 6, 1.4), { diep: 0, rand: 0 });
      for (const [x, y] of [[36, -47], [44, -50], [60, -47], [53, -41]]) p.lijn("rgba(30,60,100,0.35)", 0.6, [[x, y], [x + 3, y - 2], [x + 5, y - 1]]);
      p.vorm("#e9e4d8", (c) => c.ellipse(49, -56.6, 7, 3, 0, 0, ROND), { diep: 0.6 });
      p.vorm("#c8372c", (c) => c.ellipse(49, -57.8, 4.6, 1.9, 0, 0, ROND), { diep: 0.3 });
      // Zonnebril over de lampen
      p.lijn("#17181c", 1.4, [[92, -29.6], [108, -26.4]], { diep: 0.4 });
      los(p, 113, -23, 0.34, () => {
        p.blok("#17181c", -8.6, -4.8, 17, 9.6, { rond: 3.6, diep: 0.8, rand: 0.25 });
        p.vorm("rgba(255,255,255,0.35)", (c) => { c.moveTo(-5, 3); c.lineTo(-1, -3.4); c.lineTo(1.4, -3.4); c.lineTo(-2.6, 3); c.closePath(); }, { diep: 0, rand: 0 });
      });
      // Restanten
      serpentine(p, "#e58ab0", 6, -31.6, 24, 4);
      serpentine(p, "#f0b429", 78, -27.6, 16, 3);
      feestmuts(p, 14, -31, 0.62, -0.5);
      confetti(p, "straat", 60, [-18, 146], [-1.5, 1.6]);
      los(p, 133, -2.4, 0, () => {
        p.vorm("#2f5a3a", (c) => { c.roundRect(-11, -3, 14, 5.4, 1.6); }, { diep: 0.6 });
        p.vorm("#2f5a3a", (c) => { c.moveTo(3, -2.4); c.lineTo(9, -1.4); c.lineTo(9, 0.8); c.lineTo(3, 1.8); c.closePath(); }, { diep: 0.2 });
        p.blok("#f2e3b8", -8.6, -2.6, 6.4, 4.6, { diep: 0, rand: 0 });
        p.blok(GOUD, 7, -1.5, 3, 2.4, { diep: 0, rand: 0.3 });
      });
    },
  },

  /** Zondag tot en met dinsdag */
  carnaval: {
    naam: "Carnaval",
    zin: "Alaaf! Hij gaat als clown.",
    lak: "#f3eee2",
    verf(p) {
      [[8, -25], [19, -26], [14, -15], [40, -21], [48, -13], [55, -21.4], [64, -14.6], [73, -21.6], [79, -12.4], [88, -22], [97, -22], [107, -20], [115, -17], [115.6, -10], [87, -11.6], [40, -11.4], [30, -28.4], [56, -37.6], [44, -37.4]]
        .forEach(([x, y], i) => p.bol(FEEST[i % 5], x, y, 2.3, { diep: 0.2, rand: 0.2 }));
    },
    teken(p) {
      const r = toeval("pruik");
      const haar = ["#d6453a", "#ef8a2c", "#f0c83c", "#4f9a5a", "#3d79b8", "#8a5fa8"];
      for (let i = 0; i < 130; i++) {
        const deel = r();
        const h = Math.PI * (1 + deel);
        const d = Math.sqrt(0.02 + r() * 0.98);
        const x = Math.cos(h) * 20 * d;
        p.bol(haar[Math.min(5, Math.floor(((x + 20) / 40) * 6))], 48.6 + x, -40.4 + Math.sin(h) * 17 * d, 3.4 + r() * 1.7, { diep: 0.4, rand: 0.25 });
      }
      los(p, 49, -57, 0.14, () => {
        p.vorm("#2f3a44", (c) => c.ellipse(0, 0, 11, 2.2, 0, 0, ROND), { diep: 0.7 });
        p.vorm("#2f3a44", (c) => { c.moveTo(-7, -0.6); c.bezierCurveTo(-7.4, -10, -4, -11, 0, -11); c.bezierCurveTo(4, -11, 7.4, -10, 7, -0.6); c.closePath(); }, { diep: 0.5 });
        p.blok("#d6453a", -7, -3.6, 14, 2.6, { diep: 0, rand: 0.2 });
        p.lijn("#3f8a4a", 0.7, [[5, -3], [8.4, -9.6]]);
        bloem(p, 8.8, -11.2, 3, "#f7f3ea", "#f0b429");
      });
      // Kraag rond de voorruit
      for (let i = 0; i < 7; i++) p.vorm(FEEST[i % 5], (c) => { const [x, y] = [77.6 + i * 1.6, -30.6 + i * 3.6]; c.ellipse(x, y, 5.2, 2.9, 0.5 + i * 0.12, 0, ROND); }, { diep: 0.5, rand: 0.45 });
      // Lach en neus
      p.c.strokeStyle = "#c8372c";
      p.c.lineWidth = 1.9;
      p.c.lineCap = "round";
      p.c.beginPath();
      p.c.moveTo(107, -9.6);
      p.c.quadraticCurveTo(114.6, -5.4, 120, -9);
      p.c.stroke();
      p.bol("#d62f26", 125, -14, 4.8, { diep: 0.8, rand: 0.2 });
      p.vorm("rgba(255,255,255,0.8)", (c) => c.ellipse(123.4, -15.8, 1.3, 0.8, -0.6, 0, ROND), { diep: 0, rand: 0 });
      confetti(p, "optocht", 90, [-20, 146], [-2, 1.6]);
      serpentine(p, "#3d79b8", 2, -31.4, 22, 4);
    },
  },

  /** Eerste en tweede paasdag */
  pasen: {
    naam: "Pasen",
    zin: "Dit jaar brengt hij de eieren.",
    lak: "#f2dc93",
    verf(p) {
      const zigzag = (kleur, y, hoog, dik) => p.lijn(kleur, dik, Array.from({ length: 34 }, (_, i) => [i * 4 - 4, y + (i % 2) * hoog]), { rond: false });
      p.blok("#ec9fb4", 0, -24.6, 124, 5.6, { diep: 0, rand: 0 });
      zigzag("#fff8e8", -23.4, 3.2, 1.3);
      for (let i = 0; i < 26; i++) p.bol(i % 2 ? "#6fb3a4" : "#e58a5a", 4 + i * 4.8, -16.8, 1.15, { diep: 0, rand: 0 });
      p.blok("#8fc7b8", 0, -14, 124, 4, { diep: 0, rand: 0 });
      zigzag("#fff8e8", -13.2, 2.4, 1);
    },
    teken(p) {
      // Nestje met eieren achter op het dak
      for (const [x, y, k, h] of [[30, -40.4, "#e58a5a", -0.2], [36, -42, "#8fc7b8", 0.1], [33, -44, "#b89ad0", -0.4]]) p.vorm(k, (c) => c.ellipse(x, y, 2.7, 3.6, h, 0, ROND), { diep: 0.4, rand: 0.4 });
      const r = toeval("nest");
      for (let i = 0; i < 46; i++) { const x = 25 + r() * 16; p.lijn(["#b98d52", "#d9b26a", "#8f6a3a"][i % 3], 0.55, [[x, -38.6 + r() * 2 - (x - 25) * 0.03], [x + 4 - r() * 8, -40.6 + r() * 3]]); }
      // Oren, het achterste hangt
      const oor = (x, y, draai, knik) => los(p, x, y, draai, () => {
        for (const [kleur, d, diep] of [["#fbf7f0", 0, 0.9], ["#f0a9b8", 1.9, 0]])
          p.vorm(kleur, (c) => {
            c.moveTo(-3.4 + d, 0);
            c.bezierCurveTo(-7.4 + d, -14, -6 + d, -27, knik - 1 + d * 0.3, -36 + d * 2);
            c.bezierCurveTo(6.6 - d + knik * 0.5, -27, 7 - d, -13, 3.4 - d, 0);
            c.closePath();
          }, { diep, rand: d ? 0 : 0.5 });
      });
      oor(46, -37.4, -0.34, 0);
      oor(56, -37.2, 0.12, 0);
      // Staart, neus, snorharen en tanden
      for (let i = 0; i < 16; i++) p.bol(i % 3 ? "#fbf7f0" : "#ece4d8", -1.6 + Math.cos(i * 2.4) * (i * 0.26), -21 + Math.sin(i * 2.4) * (i * 0.26), 3.1, { diep: 0.35, rand: 0.35 });
      for (const [y, k] of [[-13.4, -4], [-12, -0.4], [-10.6, 3]]) p.lijn("#4a4038", 0.5, [[117, y], [104, y + k]]);
      p.veel("#fbf7f0", [[117.6, -8.6], [120.2, -9.4], [120.4, -4.4], [118, -4]], { diep: 0.3 });
      p.veel("#fbf7f0", [[120.5, -9.5], [123, -10.4], [123, -5], [120.8, -4.5]], { diep: 0.3 });
      p.vorm("#e8798f", (c) => { c.moveTo(121.4, -17); c.quadraticCurveTo(127.4, -18.4, 128, -15.6); c.quadraticCurveTo(127, -12.6, 124.6, -12); c.quadraticCurveTo(121.6, -13.4, 121.4, -17); }, { diep: 0.6, rand: 0.5 });
      for (const [x, k] of [[-16, "#8fc7b8"], [136, "#e58a5a"], [143, "#b89ad0"]]) p.vorm(k, (c) => c.ellipse(x, -3.4, 3, 3.9, 0.1, 0, ROND), { diep: 0.5, rand: 0.45 });
    },
  },

  koningsdag: {
    naam: "Koningsdag",
    zin: "Voor één dag oranje, met kroon.",
    lak: "#ee7a17",
    verf(p) {
      [[ROOD, -15.6], [WIT, -13.8], [BLAUW, -12]].forEach(([k, y]) => p.blok(k, 0, y, 124, 1.85, { diep: 0, rand: 0 }));
    },
    teken(p) {
      vlag(p, 12, -29, 46, { wimpel: true });
      kroon(p, 50, -37.6, 1.02, 0.07);
      // Oranje boa langs de ramen
      const r = toeval("boa");
      for (let i = 0; i < 62; i++) {
        const q = i / 61;
        const x = 31 + q * 47;
        p.bol(["#ff9a3c", "#f07a1c", "#ffb35c"][i % 3], x + (r() - 0.5) * 2, -23.6 + Math.sin(q * Math.PI) * 2.6 + (r() - 0.5) * 2, 1.5 + r() * 0.9, { diep: 0.25, rand: 0.25 });
      }
      los(p, 116, -10.4, 0, () => strik(p, 5, -3, 3.2, "#f07a1c"));
    },
  },

  /** 4 mei: niets erop, alleen de vlag. */
  herdenking: {
    naam: "Dodenherdenking",
    zin: "De vlag hangt halfstok.",
    teken(p) {
      vlag(p, 12, -29, 58, { zak: 17 });
    },
  },

  bevrijding: {
    naam: "Bevrijdingsdag",
    zin: "Rood, wit en blauw, met het vuur op het dak.",
    lak: WIT,
    verf(p) {
      p.vorm(ROOD, (c) => { c.moveTo(-2, -42); c.lineTo(128, -42); c.lineTo(128, -18.6); c.bezierCurveTo(90, -25, 50, -18, -2, -23.4); c.closePath(); }, { diep: 0, rand: 0 });
      p.vorm(BLAUW, (c) => { c.moveTo(-2, -4); c.lineTo(128, -4); c.lineTo(128, -12); c.bezierCurveTo(90, -18, 50, -11, -2, -16); c.closePath(); }, { diep: 0, rand: 0 });
    },
    teken(p) {
      // Fakkelschaal
      p.veel("#6b7078", [[43, -38], [55, -38], [52.4, -45], [45.6, -45]], { diep: 0.6 });
      p.vorm("#8d939b", (c) => { c.moveTo(37, -53); c.lineTo(61, -53); c.quadraticCurveTo(58, -44.4, 49, -44.4); c.quadraticCurveTo(40, -44.4, 37, -53); }, { diep: 0.8 });
      p.lijn("#b9bec4", 1.4, [[36, -53], [62, -53]], { diep: 0.3 });
      // Vredesduif op de spoiler
      p.vorm("#fbfaf5", (c) => { c.moveTo(0, -32); c.quadraticCurveTo(-7, -31, -10, -35); c.quadraticCurveTo(-3, -35, 1, -38); c.bezierCurveTo(4, -41, 9, -41, 9.6, -37.6); c.quadraticCurveTo(10, -31, 0, -32); }, { diep: 0.7 });
      p.vorm("#e9ecf2", (c) => { c.moveTo(1, -36); c.quadraticCurveTo(-1, -45, -9, -47); c.quadraticCurveTo(-4, -38, 4, -33.6); c.closePath(); }, { diep: 0.5 });
      p.veel("#e8a23a", [[9.4, -38.4], [12.4, -37.4], [9.6, -36.6]], { diep: 0, rand: 0 });
      p.bol("#22242a", 7.6, -38.4, 0.5, { diep: 0, rand: 0 });
      p.lijn("#4f7f4c", 0.6, [[12, -37.2], [17, -39.6]]);
      for (const [x, y] of [[14, -39.4], [15.6, -37.4], [17, -40.6]]) p.vorm("#5d8a4f", (c) => c.ellipse(x, y, 1.5, 0.7, -0.6, 0, ROND), { diep: 0, rand: 0 });
      vlag(p, 96, -25, 30, { w: 17, h: 11, dik: 0.8 });
    },
    leef(c, { t, nacht, gloei, stil }) {
      gloei("#ff9a3c", 49, -62, 34, 0.45 + nacht * 0.4);
      for (const [kleur, s, k] of [["#e8572a", 1, 0], ["#f79a2e", 0.7, 1.3], ["#ffe08a", 0.4, 2.1]]) {
        const w = stil ? 0 : Math.sin(t / 130 + k) * 1.6;
        const h = stil ? 0 : Math.sin(t / 90 + k * 2) * 2;
        c.fillStyle = kleur;
        c.beginPath();
        c.moveTo(49 - 11 * s, -53);
        c.bezierCurveTo(49 - 14 * s, -62, 49 - 5 * s + w, -64 * s - 56 * (1 - s), 49 - 2 * s + w * 1.4, -53 - (25 + h) * s);
        c.bezierCurveTo(49 + 3 * s + w, -53 - 15 * s, 49 + 7 * s, -53 - 18 * s, 49 + 7 * s + w, -53 - 21 * s);
        c.bezierCurveTo(49 + 14 * s, -53 - 11 * s, 49 + 12 * s, -53 - 4 * s, 49 + 11 * s, -53);
        c.closePath();
        c.fill();
      }
    },
  },

  hemelvaart: {
    naam: "Hemelvaartsdag",
    zin: "Hij gaat vandaag even omhoog.",
    zweef: 26,
    teken(p) {
      dakdragers(p);
      const knoop = [48, -42];
      [[14, -78, 8.6, 3], [30, -92, 9.4, 0], [49, -99, 10, 1], [68, -91, 9.4, 4], [83, -77, 8.4, 2], [27, -69, 8.6, 1], [45, -78, 9.6, 4], [64, -72, 9, 3], [54, -62, 7.6, 0]].forEach(([x, y, r, k]) => ballon(p, x, y, r, FEEST[k], knoop));
      p.lijn("#8a6a4a", 1, [[37, -39], [48, -43], [56, -39]]);
      // Wolkjes onder de wielen
      for (const [x, y] of [[29, 4], [103, 4]]) for (const [dx, dy, r] of [[-13, 1, 4.6], [-6, -1.4, 6], [2, 0.6, 6.6], [9, -0.6, 5.4], [15, 1.4, 4]]) p.bol("#f8fafd", x + dx, y + dy, r, { diep: 0.35, rand: 0.4 });
    },
  },

  moederdag: {
    naam: "Moederdag",
    zin: "Met een strik eromheen en ontbijt op de motorkap.",
    lak: "#e6a0b4",
    verf(p) {
      p.blok("#c23a5a", 0, -17.4, 124, 4.6, { diep: 0.3, rand: 0.3 });
      for (const [x, y, s] of [[14, -24, 1], [32, -23, 0.8], [90, -21.6, 0.9], [112, -19, 0.7]])
        p.vorm("rgba(255,255,255,0.75)", (c) => { c.moveTo(x, y + 3 * s); c.bezierCurveTo(x - 6 * s, y - 1 * s, x - 2.6 * s, y - 4.4 * s, x, y - 1.4 * s); c.bezierCurveTo(x + 2.6 * s, y - 4.4 * s, x + 6 * s, y - 1 * s, x, y + 3 * s); }, { diep: 0, rand: 0 });
    },
    teken(p) {
      // Lint over het dak en de deur, met een grote strik
      p.veel("#c23a5a", [[51.4, -38.6], [57, -38.6], [61, -8.6], [55, -8.6]], { diep: 0.4, rand: 0.35 });
      p.c.save();
      p.c.translate(54, -43);
      const lus = (k) => p.vorm("#c23a5a", (c) => { c.moveTo(0, 0); c.bezierCurveTo(k * 6, -17, k * 25, -16, k * 21, -3); c.bezierCurveTo(k * 20, 6, k * 8, 6, 0, 0); }, { diep: 1, rand: 0.4 });
      p.veel("#a52c4a", [[0, 0], [-15, 8], [-9.6, 9.4], [-10, 13], [1, 2]], { diep: 0.5 });
      p.veel("#a52c4a", [[0, 0], [17, 7], [12, 9], [13, 12.6], [-1, 2]], { diep: 0.5 });
      lus(-1);
      lus(1);
      for (const k of [-1, 1]) p.vorm("rgba(90,10,34,0.35)", (c) => { c.moveTo(k * 3, -1); c.bezierCurveTo(k * 8, -9, k * 17, -9, k * 16, -3); c.bezierCurveTo(k * 14, 1.6, k * 8, 2, k * 3, -1); }, { diep: 0, rand: 0 });
      p.bol("#d2496a", 0, -1, 4, { diep: 0.7, rand: 0.4 });
      p.c.restore();
      // Bos rozen achterop
      for (const [x, y] of [[14, -40], [20, -43], [25, -40], [9, -37]]) p.lijn("#4f7f4c", 1, [[x, y], [20, -31]]);
      for (const [x, y] of [[11, -36], [24, -36.6], [17, -36]]) p.vorm("#5d8a4f", (c) => c.ellipse(x, y, 4, 1.9, x > 18 ? 0.5 : -0.4, 0, ROND), { diep: 0.3 });
      for (const [x, y, k] of [[8, -40, "#d6453a"], [14, -44, "#f3c9d4"], [20.6, -46.6, "#d6453a"], [27, -43.4, "#f3c9d4"], [17.4, -40, "#c23a5a"], [24, -39.6, "#d6453a"]]) roos(p, x, y, 3.6, k);
      p.veel("#fbf7ec", [[10, -36.4], [27, -36.6], [22, -29.4], [15.6, -29.4]], { diep: 0.5 });
      // Ontbijt op de motorkap
      los(p, 98, -25, 0.12, () => {
        p.blok("#a9713f", -13, -2.4, 27, 2.2, { rond: 0.9, diep: 0.7 });
        p.vorm("#fbf7ec", (c) => { c.moveTo(-10, -9.6); c.lineTo(-2.6, -9.6); c.quadraticCurveTo(-3, -2.6, -6.3, -2.4); c.quadraticCurveTo(-9.6, -2.6, -10, -9.6); }, { diep: 0.5 });
        p.c.strokeStyle = "#fbf7ec";
        p.c.lineWidth = 1;
        p.c.beginPath();
        p.c.arc(-2.4, -6.6, 1.7, -1.4, 1.5);
        p.c.stroke();
        p.vorm("#7a4a2a", (c) => c.ellipse(-6.3, -9.5, 3.3, 0.8, 0, 0, ROND), { diep: 0, rand: 0 });
        p.vorm("#fbf7ec", (c) => c.ellipse(6, -3, 6, 1.1, 0, 0, ROND), { diep: 0.3 });
        p.blok("#c98f4c", 1.6, -5.8, 8.6, 2.2, { rond: 0.8, diep: 0.3 });
        p.blok("#4b2a1d", 2, -6.8, 7.8, 1.2, { rond: 0.5, diep: 0, rand: 0 });
        p.lijn("#4f7f4c", 0.6, [[12, -2.4], [12.6, -10]]);
        roos(p, 12.8, -11.4, 2, "#d6453a");
      });
    },
    leef(c, { t, stil }) {
      if (stil) return;
      for (let i = 0; i < 3; i++) {
        const q = (t / 2400 + i / 3) % 1;
        c.fillStyle = `rgba(255,255,255,${0.4 * Math.sin(q * Math.PI)})`;
        c.beginPath();
        c.arc(93 + Math.sin(q * 5 + i) * 1.4, -36 - q * 12, 0.9 + q * 1.6, 0, ROND);
        c.fill();
      }
    },
  },

  /** Eerste en tweede pinksterdag */
  pinksteren: {
    naam: "Pinksteren",
    zin: "Tent op het dak, klaar voor een festival.",
    lak: "#3f9c98",
    verf(p) {
      p.vorm("#f3ead6", (c) => { c.moveTo(-2, -4); c.lineTo(128, -4); c.lineTo(128, -13); c.bezierCurveTo(98, -21, 84, -10, 62, -14); c.bezierCurveTo(40, -18.6, 22, -13, -2, -18); c.closePath(); }, { diep: 0.3, rand: 0.3 });
      [[13, -24.6, 4, "#f7f3ea", "#f0b429"], [39, -21.6, 3.6, "#f0b429", "#8a4b2a"], [56, -17, 5, "#e8798f", "#f7f3ea"], [70, -20.4, 3.4, "#f7f3ea", "#f0b429"], [89, -21, 3.8, "#ef8a2c", "#f7f3ea"], [111, -17.6, 3.2, "#f7f3ea", "#e8798f"], [66, -11.6, 2.6, "#8a5fa8", "#f0b429"], [44, -11.4, 2.6, "#ef8a2c", "#f7f3ea"], [87, -11.4, 2.8, "#3d79b8", "#f0b429"], [115, -9.6, 2.2, "#e8798f", "#f0b429"], [12, -13.4, 2.8, "#8a5fa8", "#f7f3ea"]]
        .forEach(([x, y, s, k, h]) => bloem(p, x, y, s, k, h));
    },
    teken(p) {
      dakdragers(p);
      p.blok("#8a6a4a", 30, -43.6, 38, 2, { diep: 0.6 });
      // Tentje
      p.veel("#c9662a", [[31, -43.4], [43, -68], [68, -43.4]], { diep: 0.9 });
      p.veel("#ef8a2c", [[31, -43.4], [43, -68], [55, -43.4]], { diep: 0.7 });
      p.veel("#5b2c14", [[38.4, -43.4], [43, -60], [47.6, -43.4]], { diep: 0, rand: 0 });
      p.veel("#f7b36a", [[38.4, -43.4], [43, -60], [41, -43.4]], { diep: 0.3, rand: 0.2 });
      p.lijn("#e9e2d2", 0.5, [[43, -67.6], [27, -43]]);
      p.lijn("#e9e2d2", 0.5, [[43, -67.6], [72, -43]]);
      p.lijn("#e9e2d2", 0.8, [[43, -67], [43, -74]]);
      p.veel("#e8798f", [[43, -74], [51, -71.6], [43, -69.4]], { diep: 0.4 });
      // Slaapmatje, gitaar en vlaggetjes
      p.blok("#3d79b8", 17, -40, 13, 6.4, { rond: 3.2, diep: 0.6 });
      p.bol("#7fb0dc", 20.2, -36.8, 2, { diep: 0, rand: 0.3 });
      los(p, 90, -27.6, 1.5, () => {
        p.blok("#6b4326", -1, -25, 2, 17, { diep: 0.4 });
        p.blok("#4a2c18", -1.7, -28.4, 3.4, 4, { rond: 0.6, diep: 0.3 });
        p.bol("#c98a45", 0, -8, 4.1, { diep: 0.7 });
        p.bol("#c98a45", 0, -1.6, 5.4, { diep: 0.5 });
        p.bol("#3a2214", 0, -5.4, 1.6, { diep: 0, rand: 0 });
        p.lijn("#efe6d2", 0.3, [[0, -26], [0, 1]]);
      }, 0.72);
      bloem(p, 29, -8.9, 4.4, "#f7f3ea", "#f0b429", 8);
      bloem(p, 103, -8.9, 4.4, "#f7f3ea", "#f0b429", 8);
    },
  },

  vaderdag: {
    naam: "Vaderdag",
    zin: "Met hoed, snor en een stropdas die hij nooit gaat dragen.",
    lak: "#4d6a86",
    verf(p) {
      for (let x = -6; x < 130; x += 9) p.lijn("rgba(255,255,255,0.2)", 0.7, [[x, -40], [x, -4]], { rond: false });
      for (let y = -36; y < -6; y += 9) p.lijn("rgba(20,30,44,0.22)", 1, [[0, y], [124, y]], { rond: false });
    },
    teken(p) {
      // Hoed
      los(p, 49, -38.4, 0.05, () => {
        p.vorm("#5a4230", (c) => { c.moveTo(-14.6, -2); c.bezierCurveTo(-15, -17, -9, -20.6, -2.6, -17.6); c.quadraticCurveTo(0, -16.4, 2.6, -18); c.bezierCurveTo(10, -21, 15, -15, 14.6, -2); c.closePath(); }, { diep: 0.9 });
        p.blok("#2f2018", -14.7, -6.6, 29.4, 4.4, { diep: 0, rand: 0.2 });
        p.vorm("#6b4f3a", (c) => { c.moveTo(-25, -3.4); c.quadraticCurveTo(-12, 0.4, 0, -1); c.quadraticCurveTo(14, -2, 27, -1.6); c.quadraticCurveTo(14, 3, 0, 2); c.quadraticCurveTo(-16, 2.4, -25, -3.4); }, { diep: 0.9 });
        p.vorm("#d6453a", (c) => { c.moveTo(-12, -4); c.quadraticCurveTo(-18, -12, -15, -17); c.quadraticCurveTo(-10, -11, -10.4, -4); c.closePath(); }, { diep: 0.4 });
      });
      // Snor en stropdas
      p.vorm("#3a2719", (c) => {
        c.moveTo(127.4, -17);
        c.bezierCurveTo(123, -19.6, 117.4, -17.6, 114.6, -14);
        c.bezierCurveTo(112.4, -11.4, 109, -11.6, 108.4, -15);
        c.bezierCurveTo(104.6, -9.4, 109.6, -6.6, 114.6, -8.2);
        c.bezierCurveTo(119, -9.4, 123, -10.6, 128.6, -11);
        c.quadraticCurveTo(130, -14.6, 127.4, -17);
      }, { diep: 0.8, rand: 0.25 });
      for (const [a, b2] of [[125, -16.4], [121.6, -15.8], [118.4, -14]]) p.lijn("rgba(255,220,180,0.25)", 0.4, [[a, b2], [a - 4, b2 + 4]]);
      p.lijn("#fbf7ec", 3.2, [[78, -26.4], [87, -22.6]], { diep: 0.4 });
      p.veel("#c23a2d", [[80.8, -25.4], [86.4, -24], [85.6, -19.6], [81.6, -20.4]], { diep: 0.6 });
      p.veel("#c23a2d", [[81.8, -20.2], [85.4, -19.5], [87.6, -5.4], [82.6, -0.6], [78.4, -6.2]], { diep: 0.8 });
      for (const y of [-16.4, -12, -7.6]) p.lijn("#f0c75c", 1.1, [[80.4 - (y + 16.4) * 0.16, y + 1.4], [86 + (y + 16.4) * 0.14, y - 1.4]], { rond: false });
      // Mok op de motorkap
      los(p, 99, -24.4, 0.12, () => {
        p.blok("#fbf7ec", -5.4, -10, 10.4, 10, { rond: 1.2, diep: 0.8 });
        p.c.strokeStyle = "#fbf7ec";
        p.c.lineWidth = 1.5;
        p.c.beginPath();
        p.c.arc(-5.6, -5, 2.6, 1.7, 4.6);
        p.c.stroke();
        p.tekst("BESTE", -0.2, -5.6, { maat: 3.2, kleur: "#c23a2d", dik: 800 });
        p.tekst("PA", -0.2, -1.8, { maat: 3.8, kleur: "#c23a2d", dik: 800 });
      });
    },
  },

  prinsjesdag: {
    naam: "Prinsjesdag",
    zin: "Hoedje op en het koffertje mee.",
    lak: "#27406e",
    verf(p) {
      p.lijn(GOUD, 0.9, [[0, -16.6], [124, -16.6]]);
      p.lijn(GOUD, 0.5, [[0, -14.8], [124, -14.8]]);
      const { c } = p;
      c.strokeStyle = GOUD;
      c.lineWidth = 0.8;
      c.lineCap = "round";
      const krul = (x, y, k) => {
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + 5 * k, y - 5, x + 11 * k, y - 4, x + 10 * k, y);
        c.bezierCurveTo(x + 9.4 * k, y + 2.4, x + 6.4 * k, y + 1.4, x + 7.4 * k, y - 0.8);
        c.stroke();
      };
      for (const x of [14, 58, 112]) { krul(x, -20, 1); krul(x, -20, -1); p.bol(GOUD, x, -20.4, 1.1, { diep: 0, rand: 0.4 }); }
      for (const x of [55, 72]) { krul(x, -11, 0.7); krul(x, -11, -0.7); }
    },
    teken(p) {
      // De hoed
      los(p, 49, -39, -0.06, () => {
        const veer = (x, y, h, lang, kleur) => los(p, x, y, h, () => {
          p.vorm(kleur, (c) => { c.moveTo(0, 0); c.bezierCurveTo(-7, -lang * 0.35, -6, -lang * 0.8, 3, -lang); c.bezierCurveTo(9, -lang * 0.86, 7, -lang * 0.35, 0, 0); }, { diep: 0.6, rand: 0.35 });
          p.lijn("rgba(255,255,255,0.55)", 0.5, [[0, 0], [1, -lang * 0.5], [2.6, -lang * 0.92]]);
          for (let i = 2; i < 9; i++) p.lijn("rgba(60,10,30,0.18)", 0.4, [[0.6 + i * 0.16, -lang * i * 0.1], [5.4, -lang * i * 0.1 - 3]]);
        });
        veer(-8, -8, -0.95, 32, "#f3c9d4");
        veer(-7, -9, -0.45, 36, "#e8798f");
        veer(-5, -9, 0.02, 30, "#f7e3ea");
        p.vorm("#b8375a", (c) => { c.moveTo(-13, -2); c.bezierCurveTo(-13, -14, -6, -15, 0, -15); c.bezierCurveTo(7, -15, 13, -13, 13, -2); c.closePath(); }, { diep: 0.8 });
        p.vorm("#cf4a70", (c) => { c.moveTo(-30, 0); c.bezierCurveTo(-20, -7, 20, -8, 33, -5); c.bezierCurveTo(24, 3.4, -14, 5.4, -30, 0); }, { diep: 1, rand: 0.45 });
        p.vorm("#8f2444", (c) => { c.moveTo(-13.2, -3.4); c.quadraticCurveTo(0, -6, 13.2, -3.6); c.lineTo(13, -7); c.quadraticCurveTo(0, -9.6, -13, -6.8); c.closePath(); }, { diep: 0, rand: 0.2 });
        for (const [x, y, s, k] of [[-10, -8, 4.4, "#f7f3ea"], [-3.6, -9.8, 3.6, "#f0b429"], [-15, -5.6, 3.2, "#f3c9d4"]]) roos(p, x, y, s, k);
      });
      // Het koffertje
      los(p, 100, -24.4, 0.12, () => {
        p.c.strokeStyle = "#8a6a3a";
        p.c.lineWidth = 1.4;
        p.c.beginPath();
        p.c.arc(0, -16, 3.6, Math.PI, 0);
        p.c.stroke();
        p.blok("#e6d3a4", -15, -16, 30, 16, { rond: 1.4, diep: 1 });
        p.lijn("rgba(90,60,20,0.4)", 0.5, [[-15, -13], [15, -13]]);
        for (const x of [-9, 9]) p.blok(GOUD, x - 1.2, -14.4, 2.4, 2.8, { rond: 0.4, diep: 0.2 });
        p.tekst("Derde dinsdag", 0, -7.4, { maat: 3.5, kleur: "#3a2a16", dik: 700 });
        p.tekst("in september", 0, -3, { maat: 3.5, kleur: "#3a2a16", dik: 700 });
      });
      vlag(p, 10, -29, 30, { w: 16, h: 11, wimpel: true, dik: 0.8 });
    },
  },

  dierendag: {
    naam: "Dierendag",
    zin: "Tok tok. Hij gaat als kip.",
    lak: "#f3ead8",
    verf(p) {
      for (let rij = 0; rij < 7; rij++)
        for (let i = -1; i < 22; i++) {
          const [x, y] = [i * 6 + (rij % 2) * 3, -36 + rij * 4.6];
          p.c.strokeStyle = "rgba(168,128,84,0.42)";
          p.c.lineWidth = 0.6;
          p.c.beginPath();
          p.c.arc(x, y, 3.3, 0.2, Math.PI - 0.2);
          p.c.stroke();
        }
    },
    teken(p) {
      // Staartveren
      for (const [h, lang, k] of [[-1.25, 26, "#d8c4a0"], [-0.95, 32, "#f3ead8"], [-0.62, 35, "#e4d2b0"], [-0.3, 32, "#f7f1e3"]])
        los(p, 7, -27, h, () => p.vorm(k, (c) => { c.moveTo(-2.4, 2); c.bezierCurveTo(-8, -lang * 0.4, -6, -lang * 0.9, 1, -lang); c.bezierCurveTo(7, -lang * 0.8, 6, -lang * 0.3, 2.4, 2); c.closePath(); }, { diep: 0.7, rand: 0.45 }));
      // Kam
      p.vorm("#cf3527", (c) => {
        c.moveTo(36, -37);
        c.bezierCurveTo(32, -46, 36, -52, 41, -47);
        c.bezierCurveTo(41, -58, 51, -59, 51, -49);
        c.bezierCurveTo(53, -58, 63, -57, 61.6, -47);
        c.bezierCurveTo(67, -49, 69.6, -42, 63, -36.4);
        c.quadraticCurveTo(50, -39.4, 36, -37);
      }, { diep: 1, rand: 0.35 });
      // Vleugel over de deur
      for (const [dx, dy, k, s] of [[0, 0, "#e4d2b0", 1], [2, -1.6, "#efe2c6", 0.82], [4, -3, "#f7f1e3", 0.62]])
        p.vorm(k, (c) => {
          const x = 76 + dx * 0.4;
          const y = -21 + dy;
          c.moveTo(x, y);
          c.bezierCurveTo(x - 8 * s, y - 5 * s, x - 30 * s, y - 4 * s, x - 42 * s, y + 5 * s);
          c.quadraticCurveTo(x - 35 * s, y + 6 * s, x - 36 * s, y + 9 * s);
          c.quadraticCurveTo(x - 28 * s, y + 8.4 * s, x - 28 * s, y + 12 * s);
          c.quadraticCurveTo(x - 20 * s, y + 10 * s, x - 18 * s, y + 12.6 * s);
          c.bezierCurveTo(x - 6 * s, y + 12 * s, x + 2, y + 7 * s, x, y);
        }, { diep: 0.6, rand: 0.5 });
      // Snavel, lel en oog
      p.vorm("#cf3527", (c) => { c.moveTo(119, -10); c.bezierCurveTo(115.6, -4, 117.6, 0.6, 120.6, 0.4); c.bezierCurveTo(124, 0, 124.6, -5, 122.6, -10); c.closePath(); }, { diep: 0.6 });
      p.vorm("#f0a02c", (c) => { c.moveTo(119.6, -19); c.quadraticCurveTo(130, -19.6, 137, -12.4); c.quadraticCurveTo(128, -11, 119.6, -12.4); c.closePath(); }, { diep: 0.8 });
      p.vorm("#d98a1c", (c) => { c.moveTo(119.6, -12.6); c.quadraticCurveTo(127, -11.4, 132, -11.6); c.quadraticCurveTo(127, -8, 119.8, -8.8); c.closePath(); }, { diep: 0.3 });
      p.bol("#fffdf6", 109.4, -21, 3.6, { diep: 0.4, rand: 0 });
      p.bol("#1c1712", 110.4, -20.8, 1.9, { diep: 0, rand: 0 });
      p.bol("#ffffff", 111, -21.6, 0.6, { diep: 0, rand: 0 });
      // Een ei achtergelaten
      p.vorm("#f3e2c6", (c) => c.ellipse(-9, -4, 3.2, 4.2, 0.1, 0, ROND), { diep: 0.6, rand: 0.5 });
      p.lijn("#c9a05a", 0.8, [[-16, -0.4], [-2, -0.4]]);
      for (const x of [-15, -11, -6, -3]) p.lijn("#d9b26a", 0.7, [[x, 0], [x - 2, -2.6]]);
    },
  },

  sintmaarten: {
    naam: "Sint-Maarten",
    zin: "Vanavond is hij een lampion.",
    lak: "#e2632b",
    verf(p) {
      for (let x = -2; x < 128; x += 5) {
        p.lijn("rgba(120,30,10,0.32)", 0.8, [[x, -42], [x, -4]], { rond: false });
        p.lijn("rgba(255,220,150,0.32)", 0.8, [[x + 1.4, -42], [x + 1.4, -4]], { rond: false });
      }
      p.blok("#f0b429", 0, -29.6, 124, 1.6, { diep: 0, rand: 0 });
      p.blok("#f0b429", 0, -11, 124, 1.6, { diep: 0, rand: 0 });
    },
    teken(p) {
      // Stok met touwtje
      p.lijn("#8a6238", 1.8, [[-24, -52], [49, -75]], { diep: 0.7 });
      p.lijn("#e9e2d2", 0.5, [[49, -75], [36, -39]]);
      p.lijn("#e9e2d2", 0.5, [[49, -75], [61, -38]]);
      // Suikerbiet met een gezicht op de motorkap
      los(p, 97, -25.4, 0.12, () => {
        for (const [h, k] of [[-0.6, "#5d8a4f"], [0, "#4f7f4c"], [0.6, "#6a9a58"]]) los(p, 0, -14, h, () => p.vorm(k, (c) => { c.moveTo(-1, 0); c.bezierCurveTo(-4, -6, -2, -10, 0.4, -12); c.bezierCurveTo(4, -9, 3, -4, 1, 0); c.closePath(); }, { diep: 0.4 }));
        p.vorm("#ead9b4", (c) => { c.moveTo(-9, -10); c.bezierCurveTo(-8, -17, 8, -17, 9, -10); c.bezierCurveTo(9.4, -3, 4, 0, 0, 0); c.bezierCurveTo(-4, 0, -9.4, -3, -9, -10); }, { diep: 0.8 });
      });
      for (let i = 0; i < 7; i++) p.lijn(FEEST[i % 5], 1, [[6 + i * 1.6, -29], [3 + i * 2, -20 + (i % 2) * 2]], { rond: false });
    },
    leef(c, { nacht, gloei }) {
      this.gloed(c, { nacht, gloei });
      const licht = 0.55 + nacht * 0.45;
      const gat = (pad) => { c.fillStyle = `rgba(255,240,170,${licht})`; c.beginPath(); pad(); c.fill(); };
      const sterretje = (x, y, s) => gat(() => { for (let i = 0; i < 10; i++) { const h = -Math.PI / 2 + (i / 10) * ROND; const d = i % 2 ? s * 0.44 : s; c.lineTo(x + Math.cos(h) * d, y + Math.sin(h) * d); } });
      sterretje(14, -20, 3.8);
      sterretje(63, -17, 4.8);
      sterretje(52, -20.6, 2.4);
      sterretje(75, -20, 2.6);
      sterretje(113, -16.4, 2.8);
      gat(() => { c.arc(89.6, -17.4, 4, 0.9, 5.4); c.arc(91.6, -18.6, 3.3, 5, 1.2, true); });
      // Biet
      c.save();
      c.translate(97, -25.4);
      c.rotate(0.12);
      gat(() => { c.moveTo(-5.4, -8); c.lineTo(-3.4, -11); c.lineTo(-1.4, -8); });
      gat(() => { c.moveTo(1.6, -8); c.lineTo(3.6, -11); c.lineTo(5.6, -8); });
      gat(() => { c.moveTo(-5, -5.6); c.lineTo(-2, -4.8); c.lineTo(0, -5.8); c.lineTo(2, -4.8); c.lineTo(5, -5.6); c.quadraticCurveTo(0, 0, -5, -5.6); });
      c.restore();
    },
    /** 's Avonds brandt er licht in de lampion zelf, dus de lak licht op. */
    gloed(c, { nacht, gloei }) {
      if (nacht < 0.1) return;
      gloei("#ff9a3c", 46, -20, 74, nacht * 0.55);
      gloei("#ff9a3c", 98, -18, 52, nacht * 0.5);
      c.save();
      c.beginPath();
      koets(c);
      c.clip();
      c.beginPath();
      c.rect(-4, -44, 134, 46);
      for (const [x, y] of WIELEN) {
        c.moveTo(x + 11.4, y);
        c.arc(x, y + 0.6, 11.4, 0, ROND);
      }
      c.clip("evenodd"); // de wielen lichten niet op
      c.globalCompositeOperation = "lighter";
      for (const [x, y, r, k] of [[40, -17, 50, "255,130,30"], [96, -15, 40, "255,125,25"]]) {
        const v = c.createRadialGradient(x, y, 0, x, y, r);
        v.addColorStop(0, `rgba(${k},${nacht * 0.6})`);
        v.addColorStop(1, `rgba(${k},0)`);
        c.fillStyle = v;
        c.fillRect(-2, -42, 130, 40);
      }
      c.restore();
    },
  },

  pakjesavond: {
    naam: "Pakjesavond",
    zin: "Hij heeft het heerlijk druk vanavond.",
    lak: "#a3242c",
    verf(p) {
      p.lijn(GOUD, 1.5, [[0, -12.4], [124, -12.4]], { rond: false });
      for (let i = 0; i < 32; i++) p.bol("#f7d774", i * 4, -15.2, 0.75, { diep: 0, rand: 0 });
    },
    teken(p) {
      // Zak met cadeaus achterop
      for (const [x, y, w, h, k, l] of [[4, -47, 11, 11, "#3d79b8", "#f0c75c"], [14, -51, 9, 12, "#3f8a6a", "#f7f3ea"], [-3, -42, 9, 9, "#e58ab0", "#c8372c"]]) {
        p.blok(k, x, y, w, h, { diep: 0.6 });
        p.blok(l, x + w / 2 - 0.9, y, 1.8, h, { diep: 0, rand: 0 });
        p.blok(l, x, y + h / 2 - 0.9, w, 1.8, { diep: 0, rand: 0 });
      }
      p.vorm("#b98d58", (c) => { c.moveTo(-6, -38); c.quadraticCurveTo(8, -41.6, 25, -39); c.bezierCurveTo(29, -32, 28, -27.6, 22, -27); c.bezierCurveTo(12, -25, 0, -25, -5, -27.4); c.bezierCurveTo(-9.6, -30, -9, -34, -6, -38); }, { diep: 1 });
      p.lijn("#8a6238", 1.3, [[-6, -37], [8, -39.6], [25, -37.6]]);
      p.blok("#d0ab74", 5, -34.6, 8, 5.6, { diep: 0.2, rand: 0.2 });
      // Mijter
      los(p, 50, -38, 0.06, () => {
        p.vorm("#a3242c", (c) => { c.moveTo(-12, 0); c.bezierCurveTo(-17, -13, -13, -24, 0, -36); c.bezierCurveTo(13, -24, 17, -13, 12, 0); c.closePath(); }, { diep: 1.1, rand: 0.35 });
        p.c.strokeStyle = GOUD;
        p.c.lineWidth = 1.9;
        p.c.beginPath();
        p.c.moveTo(-12, -1);
        p.c.bezierCurveTo(-17, -13, -13, -24, 0, -35.4);
        p.c.bezierCurveTo(13, -24, 17, -13, 12, -1);
        p.c.stroke();
        p.blok(GOUD, -13, -5, 26, 5, { rond: 1, diep: 0.5 });
        for (const x of [-8, 0, 8]) p.bol(x ? "#2f6fa8" : "#c8372c", x, -2.5, 1.2, { diep: 0, rand: 0.6 });
        p.blok(GOUD, -1.7, -27, 3.4, 20, { diep: 0.3 });
        p.blok(GOUD, -7, -20, 14, 3.4, { diep: 0.3 });
      });
      // Staf
      p.lijn(GOUD, 1.9, [[30, -30.6], [92, -30]], { diep: 0.7 });
      p.c.strokeStyle = GOUD;
      p.c.lineWidth = 1.9;
      p.c.lineCap = "round";
      p.c.beginPath();
      p.c.moveTo(92, -30);
      p.c.bezierCurveTo(100, -30, 106, -35, 103, -40);
      p.c.bezierCurveTo(100, -44.6, 92.6, -42.6, 93.6, -38);
      p.c.bezierCurveTo(94.4, -35, 98.6, -35.4, 98.4, -38);
      p.c.stroke();
      // Baard en snor
      p.vorm("#f1efea", (c) => {
        c.moveTo(127.6, -15);
        c.bezierCurveTo(131, -10, 131.6, -5, 128, -3.6);
        c.quadraticCurveTo(127.4, 0, 123.4, -0.8);
        c.quadraticCurveTo(120.4, 1.8, 117.4, -0.8);
        c.quadraticCurveTo(113, -0.4, 113, -4.4);
        c.bezierCurveTo(109.6, -6.4, 110, -11, 113, -14);
        c.closePath();
      }, { diep: 0.9, rand: 0.5 });
      p.c.strokeStyle = "rgba(120,120,140,0.4)";
      p.c.lineWidth = 0.6;
      for (const [x, y] of [[126, -9], [122.6, -7.4], [118.8, -7], [115, -8.6]]) {
        p.c.beginPath();
        p.c.moveTo(x + 0.6, y);
        p.c.bezierCurveTo(x + 2, y + 2.4, x - 1.8, y + 3.4, x - 0.2, y + 5.6);
        p.c.stroke();
      }
      p.vorm("#ffffff", (c) => { c.moveTo(128.4, -16.6); c.bezierCurveTo(122, -19.6, 115.6, -16.6, 113, -12.6); c.quadraticCurveTo(110.6, -10.2, 107.4, -12); c.bezierCurveTo(109, -6.6, 116, -7.4, 120, -10.2); c.quadraticCurveTo(125, -12.2, 129.4, -12.4); c.quadraticCurveTo(130.2, -15, 128.4, -16.6); }, { diep: 0.7, rand: 0 });
      for (const [x, y] of [[136, -1.4], [141, -0.8], [-14, -1], [131.6, -0.6]]) p.bol("#9a5a28", x, y, 1.5, { diep: 0.3, rand: 0.3 });
    },
  },

  oudjaar: {
    naam: "Oudjaarsdag",
    zin: "Met een vuurpijl op het dak. Even afstand houden.",
    lak: "#232b52",
    verf(p) {
      const r = toeval("glitter");
      for (let i = 0; i < 150; i++) p.bol(["#f7d774", "#ffffff", "#e58ab0", "#8fd0ff"][i % 4], r() * 124, -37 + r() * 30, 0.25 + r() * 0.5, { diep: 0, rand: 0 });
      for (const [x, y, s] of [[14, -21, 2.6], [40, -20, 2], [60, -17, 3], [74, -21, 1.8], [91, -21, 2.4], [113, -17, 2]]) ster(p, x, y, s, -Math.PI / 2);
    },
    teken(p) {
      dakdragers(p);
      // Kleine pijlen achter, de grote ervoor
      const pijl = (x, y, lang, dik, kleur, punt, streepkleur) => {
        p.lijn("#c9a06a", dik * 0.16, [[x - lang * 0.95, y + dik * 0.3], [x, y + dik * 0.3]], { diep: 0.4 });
        p.blok(kleur, x - lang * 0.1, y - dik / 2, lang, dik, { rond: 0.8, diep: 0.9 });
        for (let i = 0; i < 4; i++) p.veel(streepkleur, [[x + lang * (0.02 + i * 0.22), y + dik / 2], [x + lang * (0.12 + i * 0.22), y + dik / 2], [x + lang * (0.2 + i * 0.22), y - dik / 2], [x + lang * (0.1 + i * 0.22), y - dik / 2]], { diep: 0, rand: 0 });
        p.veel(punt, [[x + lang * 0.88, y - dik * 0.68], [x + lang * 0.88 + dik * 1.3, y], [x + lang * 0.88, y + dik * 0.68]], { diep: 0.7 });
        p.veel(punt, [[x - lang * 0.1, y - dik * 0.5], [x - lang * 0.24, y - dik], [x + lang * 0.06, y - dik * 0.5]], { diep: 0.3 });
        p.veel(punt, [[x - lang * 0.1, y + dik * 0.5], [x - lang * 0.24, y + dik], [x + lang * 0.06, y + dik * 0.5]], { diep: 0.3 });
      };
      pijl(33, -57.4, 28, 6, "#3f8a6a", "#f0b429", "#f7f3ea");
      pijl(36, -48, 42, 11, "#c8372c", "#f0b429", "#f7f3ea");
      band(p, 38.4, -54.6, -40.6, "#e2882e");
      band(p, 56.4, -54.6, -40.6, "#e2882e");
      feestmuts(p, 90, -25.6, 0.72, 0.16);
      serpentine(p, "#e58ab0", 100, -24.4, 15, 3);
      // Champagne naast de auto
      los(p, 139, -0.4, 0, () => {
        p.blok("#2f5a3a", -3.4, -14, 6.8, 14, { rond: 1.6, diep: 0.7 });
        p.veel("#2f5a3a", [[-3, -13], [-1.4, -20], [1.4, -20], [3, -13]], { diep: 0.2 });
        p.blok(GOUD, -1.7, -23, 3.4, 4, { rond: 0.6, diep: 0.3 });
        p.blok("#f2e3b8", -3, -10, 6, 5.6, { diep: 0, rand: 0 });
      });
    },
    leef(c, { t, gloei, stil }) {
      // De lont brandt
      const [x, y] = [27.4, -48];
      c.strokeStyle = "#e9e2d2";
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(32, -48);
      c.quadraticCurveTo(29, -50.4, x, y);
      c.stroke();
      gloei("#ffd36b", x, y, 17, 0.8);
      const r = toeval(stil ? "vonk" : `vonk-${Math.floor(t / 70)}`);
      c.strokeStyle = "#fff0b8";
      c.lineWidth = 0.5;
      c.beginPath();
      for (let i = 0; i < 11; i++) {
        const h = r() * ROND;
        const d = 2 + r() * 5.4;
        c.moveTo(x + Math.cos(h) * 0.8, y + Math.sin(h) * 0.8);
        c.lineTo(x + Math.cos(h) * d, y + Math.sin(h) * d);
      }
      c.stroke();
    },
  },
};

/** Alles wat hij aan kan hebben: de verkleedkist en de drie kerstdagen. */
export const PAKKEN = { ...DAKEN, ...VERKLEED };
