// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Slot voor 19 januari: een doorgesneden huis in de sneeuw, met in elke kamer iets waar Jochem
// graag mee bezig is. Tik een kamer aan en het licht gaat aan. Brandt alles, dan gaat het dak open.
//
// Het huis staat met zijn voet op (0, 0). Een kamer is 156 breed en 104 hoog, met de vloer op y = 0.

import { klem, maakVel, meng, toeval, tussen, zetVel } from "../dorp/papier.js?v=2";
import { gloed, lampionVel, sushiVel, woordStippen } from "./licht.js?v=1";
import { tekenJochem } from "./poppen.js?v=1";

const LADDER = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81];
const [KB, KH] = [156, 104];
const NOK = -500;

const plank = (p, x, y, b) => p.blok("#8a5a38", x, y, b, 4, { diep: 0.7 });
function muur(p, c, kleur, streep) {
  p.blok(kleur, 0, -KH, KB, KH, { diep: 0, rand: 0 });
  c.strokeStyle = streep;
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 13; x < KB; x += 13) {
    c.moveTo(x, -KH);
    c.lineTo(x, 0);
  }
  c.stroke();
  p.blok("#a9764a", 0, -6, KB, 6, { diep: 0, rand: 0.2 });
}
const blikje = (p, x, y, s = 1) => {
  p.blok("#23262d", x, y - 11 * s, 6 * s, 11 * s, { diep: 0.4, rond: 1.2 * s });
  p.lijn("#8fe04a", 1.5 * s, [[x + 2 * s, y - 8.5 * s], [x + 3.4 * s, y - 5 * s], [x + 2.4 * s, y - 2.4 * s]]);
};
function boekenrij(p, x, y, b, zaad) {
  const r = toeval(zaad);
  const kleur = ["#b8402f", "#2f6f8f", "#d9a441", "#4f7f4c", "#7a4c8c", "#e2d6bd", "#33477f"];
  for (let i = x; i < x + b - 4; ) {
    const [w, h] = [3.6 + r() * 3.4, 12 + r() * 7];
    p.blok(kleur[Math.floor(r() * kleur.length)], i, y - h, w, h, { diep: 0.25, rand: 0.25 });
    i += w + 0.5;
  }
}
const VACHT = "#7d6c5c";
const STREEP = "#3d342e";
/** Hun kop van voren: gestreept, met groene ogen. Met `bles` loopt er wit tussen de ogen omhoog. */
function kattenkop(p, c, bles) {
  for (const k of [-1, 1]) {
    p.veel(VACHT, [[k * 10, -4], [k * 12.6, -16], [k * 3.4, -9]], { diep: 0.5 });
    p.veel("#c99c8a", [[k * 9, -6], [k * 11, -13], [k * 5.4, -8.6]], { diep: 0, rand: 0 });
  }
  const kop = (q) => q.ellipse(0, 0, 11, 9.4, 0, 0, 7);
  p.vorm(VACHT, kop, { diep: 0.6 });
  c.save();
  c.beginPath();
  kop(c);
  c.clip();
  c.strokeStyle = STREEP;
  c.lineWidth = 1.2;
  c.beginPath();
  for (const x of [-4.4, -1.5, 1.5, 4.4]) {
    c.moveTo(x, -10);
    c.lineTo(x * 0.8, -5);
  }
  for (const k of [-1, 1]) {
    c.moveTo(k * 7, 0);
    c.lineTo(k * 12, -1.4);
    c.moveTo(k * 6.4, 2.6);
    c.lineTo(k * 12, 3);
  }
  c.stroke();
  c.fillStyle = "#f8f3ea";
  c.beginPath();
  c.ellipse(0, 6, bles ? 6.6 : 4.6, bles ? 5 : 3.2, 0, 0, 7);
  if (bles) {
    c.moveTo(-3.6, 5);
    c.quadraticCurveTo(-1.6, -3, -1, -8.4);
    c.lineTo(1.4, -8.4);
    c.quadraticCurveTo(1.8, -3, 3.6, 5);
  }
  c.fill();
  c.restore();
  for (const k of [-1, 1]) {
    c.fillStyle = "#c3cc7a";
    c.beginPath();
    c.ellipse(k * 4.6, -0.8, 2.5, 2.1, 0, 0, 7);
    c.fill();
    c.fillStyle = "#1d1a1c";
    c.beginPath();
    c.ellipse(k * 4.6, -0.8, bles ? 1.6 : 0.8, 1.9, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = "#d98a80";
  c.beginPath();
  c.moveTo(-1.5, 2.8);
  c.lineTo(1.5, 2.8);
  c.lineTo(0, 4.6);
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.75)";
  c.lineWidth = 0.5;
  c.beginPath();
  for (const k of [-1, 1]) for (const y of [3.4, 5]) {
    c.moveTo(k * 4, y);
    c.lineTo(k * 14, y + (y - 4) * 1.6);
  }
  c.stroke();
}
function strepen(c, lijst) {
  c.strokeStyle = STREEP;
  c.lineWidth = 1.7;
  c.lineCap = "round";
  c.beginPath();
  for (const [x, y, x2, y2] of lijst) {
    c.moveTo(x, y);
    c.lineTo(x2, y2);
  }
  c.stroke();
}
/** Zittend, met een witte bles, borst en poten. */
function katMetBles(p, c) {
  p.lijn(VACHT, 4, [[10, -3], [19, -2], [24, -8]], { diep: 0.4 });
  p.vorm(VACHT, (q) => {
    q.moveTo(-9, 0);
    q.bezierCurveTo(-13, -16, -8, -25, 1, -25);
    q.bezierCurveTo(13, -23, 17, -9, 14, 0);
    q.closePath();
  }, { diep: 0.6 });
  strepen(c, [[9, -20, 6, -15], [12.6, -14, 8, -11], [14, -8, 9.4, -6]]);
  p.vorm("#f8f3ea", (q) => {
    q.moveTo(-8, 0);
    q.bezierCurveTo(-11, -14, -7, -22, -2, -22);
    q.bezierCurveTo(4, -18, 4, -8, 2, 0);
    q.closePath();
  }, { diep: 0.3 });
  p.blok("#f8f3ea", -8.6, -5, 5, 5.4, { diep: 0.4, rond: 2 });
  p.blok("#f8f3ea", -2.6, -5, 5, 5.4, { diep: 0.4, rond: 2 });
  c.save();
  c.translate(-2, -30);
  c.rotate(-0.12);
  kattenkop(p, c, true);
  c.restore();
}
/** Liggend, gestreept, met witte sokjes. */
function katMetSokjes(p, c) {
  p.lijn(VACHT, 4.4, [[15, -4], [25, -3], [29, -7]], { diep: 0.4 });
  strepen(c, [[21, -5.6, 20.6, -1.4], [25, -5, 25.4, -1]]);
  p.vorm(VACHT, (q) => {
    q.moveTo(-10, 0);
    q.bezierCurveTo(-12, -14, 2, -18, 11, -15);
    q.bezierCurveTo(20, -12, 20, -2, 17, 0);
    q.closePath();
  }, { diep: 0.6 });
  strepen(c, [[7, -15, 8, -9], [11.4, -14, 12.4, -8], [15.4, -11, 15.6, -6]]);
  p.vorm("#f8f3ea", (q) => q.ellipse(-4, -5, 5.6, 5, 0, 0, 7), { diep: 0.2 });
  p.blok("#f8f3ea", -10.6, -3.6, 6.4, 4, { diep: 0.4, rond: 2 });
  p.blok("#f8f3ea", -3.6, -3.6, 6.4, 4, { diep: 0.4, rond: 2 });
  c.save();
  c.translate(-4, -14);
  kattenkop(p, c, false);
  c.restore();
}

/**
 * De kamers. `achter` staat achter hem, `voor` staat voor hem, `leef` beweegt zolang het licht aan is
 * (t telt vanaf het moment dat je tikte). `pop` is waar hij staat: [x, y, schaal, houding].
 */
const KAMERS = [
  {
    id: "code",
    plek: [-160, -350],
    regel: "Eén haakje vergeten. Het is altijd één haakje.",
    achter(p) {
      p.blok("#3d4a78", 74, -64, 24, 15, { diep: 0.5 });
      p.tekst("404", 86, -53, { maat: 9.5, dik: 800, kleur: "#f2a13c" });
      p.vorm("#f6d58a", (q) => q.arc(137, -96, 8, 0, 7), { diep: 0.5 });
      p.vorm("#2c3a6b", (q) => q.arc(137, -96, 6, 0, 7), { diep: 0 });
      // doosjes onder het schuine dak
      p.blok("#b98a55", 26, -21, 24, 17, { diep: 0.7 });
      p.blok("#a87646", 34, -36, 18, 15, { diep: 0.7 });
    },
    pop: [118, -22, 0.58, { links: [[-34, -26], [-24, -8]], rechts: [[34, -26], [24, -8]], hoed: false, thuis: true }],
    voor(p) {
      p.blok("#7d5233", 58, -26, 96, 6, { diep: 0.9 });
      p.blok("#6a432a", 63, -20, 6, 20, { diep: 0.4 });
      p.blok("#6a432a", 144, -20, 6, 20, { diep: 0.4 });
      p.blok("#1d2030", 62, -53, 38, 23, { diep: 0.7, rond: 2 });
      p.blok("#2b3150", 64, -51, 34, 19, { diep: 0, rand: 0 });
      p.blok("#1d2030", 77, -31, 8, 5, { diep: 0.2 });
      p.blok("#e8e6e0", 106, -29, 24, 3.4, { diep: 0.4, rond: 1 });
      blikje(p, 136, -26);
      blikje(p, 144, -26);
    },
    leef(c, t) {
      const r = toeval("code");
      const kleur = ["#8fe0a0", "#f2a13c", "#9fc4ff", "#f3a3ba", "#e8e6f0"];
      c.save();
      c.beginPath();
      c.rect(64, -51, 34, 19);
      c.clip();
      const schuif = (t * 7) % 70;
      for (let i = 0; i < 34; i++) {
        c.fillStyle = kleur[Math.floor(r() * 5)];
        c.fillRect(66 + Math.floor(r() * 4) * 3, -36 + i * 3.4 - schuif, 6 + r() * 16, 1.6);
      }
      c.restore();
    },
  },
  {
    id: "blokjes",
    plek: [4, -350],
    regel: "Nog acht zakjes te gaan. Hij staat er al even.",
    achter(p) {
      p.blok("#fff3cf", 62, -58, 28, 21, { diep: 0.6 });
      p.vorm("#c8372c", (q) => {
        q.moveTo(66, -44);
        q.quadraticCurveTo(70, -52, 77, -51);
        q.lineTo(86, -46);
        q.lineTo(86, -43);
        q.lineTo(66, -43);
        q.closePath();
      }, { diep: 0 });
      p.vorm("#f6d58a", (q) => q.arc(19, -96, 8, 0, 7), { diep: 0.5 });
      p.vorm("#2c3a6b", (q) => q.arc(19, -96, 6, 0, 7), { diep: 0 });
      // de doos
      p.blok("#e8604c", 98, -25, 34, 21, { diep: 0.8 });
      p.blok("#fbe6a8", 102, -21, 26, 9, { diep: 0, rand: 0 });
    },
    pop: [36, -10, 0.58, { links: [[-34, -22], [-20, -8]], rechts: [[34, -26], [30, -34]], hoed: false, thuis: true }],
    voor(p) {
      const blok = (kl, x, y, n, h = 6) => {
        p.blok(kl, x, y - h, n * 5, h, { diep: 0.4, rand: 0.4 });
        for (let i = 0; i < n; i++) p.blok(kl, x + 1.2 + i * 5, y - h - 1.7, 2.6, 2, { diep: 0, rand: 0.4 });
      };
      // een half afgebouwde auto
      p.bol("#23262d", 65, -8, 5, { diep: 0.4 });
      p.bol("#23262d", 90, -8, 5, { diep: 0.4 });
      p.bol("#d9d9de", 65, -8, 2, { diep: 0 });
      p.bol("#d9d9de", 90, -8, 2, { diep: 0 });
      blok("#c8372c", 57, -10, 8);
      blok("#c8372c", 62, -16, 5);
      blok("#dff0f2", 67, -22, 2);
      // losse blokjes
      for (const [kl, x, n, y] of [["#f6c945", 8, 2, -4], ["#2f6f8f", 20, 3, -4], ["#6fa86a", 38, 2, -4], ["#f3ead8", 104, 2, -4], ["#f6c945", 116, 1, -4], ["#33477f", 10, 1, -11.7], ["#e8604c", 27, 2, -11.7], ["#2f6f8f", 126, 2, -4]]) blok(kl, x, y, n);
    },
    leef(c, t) {
      // steeds een blokje erbij, tot hij af is en weer opnieuw begint
      const u = t % 9;
      const stukjes = [["#c8372c", 77, -22, 10, 6], ["#c8372c", 67, -29, 15, 5], ["#fbe6a8", 95, -14, 4, 4], ["#fbe6a8", 55, -14, 3, 4], ["#23262d", 71, -33, 8, 3]];
      stukjes.forEach(([kl, x, y, b, h], i) => {
        const op = klem((u - 0.8 - i * 1.2) / 0.5);
        if (!op) return;
        c.globalAlpha *= op;
        c.fillStyle = kl;
        c.fillRect(x, y - (1 - op) * 16, b, h);
        c.fillStyle = "rgba(255,255,255,0.35)";
        c.fillRect(x, y - (1 - op) * 16, b, 1);
        c.globalAlpha = 1;
      });
    },
  },
  {
    id: "platen",
    plek: [-160, -238],
    regel: "Kant B. Niet aan de naald zitten.",
    achter(p, c) {
      muur(p, c, "#a4573f", "rgba(70, 20, 10, 0.16)");
      for (const [x, y, a, b] of [[14, -92, "#f2a13c", "#33477f"], [40, -92, "#f3ead8", "#b8402f"], [14, -66, "#2f7d86", "#fbe6a8"], [118, -92, "#e8604c", "#23262d"]]) {
        p.blok(a, x, y, 22, 22, { diep: 0.6 });
        p.bol(b, x + 11, y + 11, 6.4, { diep: 0, rand: 0 });
      }
      p.lijn("#4a2a1c", 2, [[136, 0], [136, -52]], { diep: 0.4 });
      p.veel("#fbe6a8", [[128, -52], [144, -52], [140, -64], [132, -64]], { diep: 0.6 });
    },
    pop: [84, -30, 0.6, { links: [[-38, -28], [-34, -52]], rechts: [[34, -24], [22, -6]], thuis: true, hoed: false }],
    voor(p, c) {
      p.blok("#7a4a2c", 12, -36, 116, 30, { diep: 1 });
      p.blok("#5f371f", 16, -32, 52, 22, { diep: 0, rand: 0 });
      p.blok("#5f371f", 72, -32, 52, 22, { diep: 0, rand: 0 });
      const r = toeval("lp");
      for (const x of [17, 73]) for (let i = 0; i < 17; i++) p.blok(["#b8402f", "#2f6f8f", "#d9a441", "#e2d6bd", "#4f7f4c", "#23262d"][Math.floor(r() * 6)], x + i * 2.9, -30 + r() * 2, 2.3, 19, { diep: 0, rand: 0.3 });
      p.blok("#23262d", 16, -43, 46, 7, { diep: 0.6, rond: 1.4 });
      p.vorm("#141419", (q) => q.ellipse(36, -43.6, 18, 3.8, 0, 0, 7), { diep: 0.2 });
      p.blok("#3b3f4c", 100, -58, 20, 22, { diep: 0.7, rond: 2 });
      p.bol("#1b1d26", 110, -44, 6.4, { diep: 0 });
      p.bol("#1b1d26", 110, -53, 2.6, { diep: 0 });
    },
    vast(p, c) {
      c.save();
      c.translate(66, -66);
      c.rotate(-0.12);
      p.blok("#e8604c", -10, -10, 20, 20, { diep: 0.6 });
      p.vorm("#33477f", (q) => q.rect(-10, 1, 20, 9), { diep: 0, rand: 0 });
      c.restore();
    },
    leef(c, t) {
      c.strokeStyle = "rgba(255,255,255,0.4)";
      c.lineWidth = 0.8;
      for (const m of [0.92, 0.62]) {
        c.beginPath();
        c.ellipse(36, -43.8, 18 * m, 3.8 * m, 0, t * 4, t * 4 + 0.9);
        c.stroke();
      }
      c.fillStyle = "#e8604c";
      c.beginPath();
      c.ellipse(36, -43.8, 5, 1.2, 0, 0, 7);
      c.fill();
      c.strokeStyle = "#d9d9de";
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(58, -48);
      c.lineTo(48 + Math.sin(t * 2) * 0.4, -44.6);
      c.stroke();
      noten(c, t, 110, -60, "#fff3cf");
    },
  },
  {
    id: "anime",
    plek: [4, -238],
    regel: "Nog één aflevering. Echt de laatste.",
    achter(p, c) {
      muur(p, c, "#4b3f74", "rgba(20, 10, 50, 0.18)");
      p.blok("#efeaf6", 12, -96, 76, 46, { diep: 0.7 });
      p.blok("#1c1a38", 14, -94, 72, 42, { diep: 0, rand: 0 });
      p.lijn("#2c2748", 2, [[108, -104], [108, -92]]);
      p.blok("#2c2748", 100, -92, 17, 9, { diep: 0.5, rond: 2 });
    },
    pop: [112, -16, 0.58, { links: [[-34, -22], [-20, -8]], rechts: [[34, -22], [20, -8]], thuis: true, hoed: false }],
    voor(p) {
      p.blok("#6a432a", 70, -14, 80, 10, { diep: 0.8, rond: 2 });
      p.blok("#6a432a", 143, -42, 7, 38, { diep: 0.8, rond: 2 });
      p.vorm("#e8e2f0", (q) => q.roundRect(74, -19, 68, 9, 4), { diep: 0.5 });
      p.vorm("#e9809f", (q) => {
        q.moveTo(72, -6);
        q.quadraticCurveTo(74, -30, 100, -27);
        q.quadraticCurveTo(120, -20, 142, -26);
        q.lineTo(143, -6);
        q.closePath();
      }, { diep: 0.8 });
      p.vorm("#f3a3ba", (q) => {
        q.moveTo(92, -26);
        q.quadraticCurveTo(120, -18, 142, -26);
        q.lineTo(142, -19);
        q.quadraticCurveTo(120, -12, 91, -19);
        q.closePath();
      }, { diep: 0.3 });
      // een kom ramen op het nachtkastje
      p.blok("#7d5233", 44, -20, 22, 16, { diep: 0.7 });
      p.vorm("#c8372c", (q) => {
        q.moveTo(45, -29);
        q.lineTo(65, -29);
        q.quadraticCurveTo(63, -20, 55, -20);
        q.quadraticCurveTo(47, -20, 45, -29);
      }, { diep: 0.5 });
      p.vorm("#f6d58a", (q) => q.ellipse(55, -29, 10, 2.4, 0, 0, 7), { diep: 0 });
      p.lijn("#e2c79a", 1.3, [[58, -29], [67, -41]]);
      p.lijn("#e2c79a", 1.3, [[60, -29], [70, -40]]);
    },
    leef(c, t) {
      c.save();
      c.beginPath();
      c.rect(14, -94, 72, 42);
      c.clip();
      const scene = Math.floor(t / 5) % 2;
      if (!scene) {
        // een neonstad die voorbijschuift
        const g = c.createLinearGradient(0, -94, 0, -52);
        g.addColorStop(0, "#2a1458");
        g.addColorStop(1, "#ff5f9e");
        c.fillStyle = g;
        c.fillRect(14, -94, 72, 42);
        c.fillStyle = "#ffe36b";
        c.beginPath();
        c.arc(50, -70, 11, 0, 7);
        c.fill();
        for (const [laag, v, kl] of [[0, 5, "#5b2a86"], [1, 12, "#1f1140"]]) {
          const r = toeval(`stad${laag}`);
          for (let i = 0; i < 16; i++) {
            const [b, h] = [7 + r() * 6, 12 + r() * (laag ? 14 : 24)];
            const x = 14 + ((((i * 11 - t * v) % 132) + 132) % 132) - 14;
            c.fillStyle = kl;
            c.fillRect(x, -52 - h, b, h);
            c.fillStyle = laag ? "#6bf0ff" : "#ff9ecb";
            for (let j = 0; j < 3; j++) c.fillRect(x + 1.6 + (j % 2) * 3, -50 - h + 3 + j * 4, 1.6, 1.6);
          }
        }
      } else {
        // en een kookpot boven een vuurtje, diep in een kelder
        c.fillStyle = "#2c3a3a";
        c.fillRect(14, -94, 72, 42);
        c.fillStyle = "#3e5050";
        for (let i = 0; i < 24; i++) c.fillRect(14 + (i % 6) * 13 + (Math.floor(i / 6) % 2) * 6, -92 + Math.floor(i / 6) * 9, 11, 7);
        c.fillStyle = "#ff9a3c";
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.ellipse(42 + i * 4, -55, 3, 6 + Math.sin(t * 11 + i * 2) * 2, 0, 0, 7);
          c.fill();
        }
        c.fillStyle = "#191d22";
        c.beginPath();
        c.ellipse(50, -66, 15, 9, 0, 0, 7);
        c.fill();
        c.fillStyle = "#e9c25a";
        c.beginPath();
        c.ellipse(50, -72, 13, 3, 0, 0, 7);
        c.fill();
        stoom(c, t, 50, -75, 3);
      }
      c.restore();
      c.fillStyle = "rgba(200, 180, 255, 0.1)";
      c.beginPath();
      c.moveTo(101, -88);
      c.lineTo(86, -94);
      c.lineTo(86, -52);
      c.fill();
      stoom(c, t, 55, -32, 2);
    },
  },
  {
    id: "lezen",
    plek: [-160, -126],
    regel: "Een hoofdstuk nog. De stapel wacht wel.",
    achter(p, c) {
      muur(p, c, "#4f7a5e", "rgba(10, 40, 20, 0.16)");
      p.blok("#6a432a", 8, -98, 52, 94, { diep: 0.9 });
      p.blok("#4d2f1c", 11, -95, 46, 88, { diep: 0, rand: 0 });
      for (let i = 0; i < 4; i++) {
        boekenrij(p, 12, -76 + i * 22, 44, `boek${i}`);
        plank(p, 11, -76 + i * 22, 46);
      }
      p.lijn("#3c2a20", 2.2, [[142, 0], [142, -74], [132, -82]], { diep: 0.4 });
      p.veel("#fbe6a8", [[120, -72], [138, -76], [133, -90], [125, -88]], { diep: 0.6 });
      p.vorm("#7d2f3a", (q) => q.roundRect(70, -62, 58, 58, 12), { diep: 1 });
    },
    pop: [99, -13, 0.58, { links: [[-32, -28], [-11, -32]], rechts: [[32, -28], [11, -32]], thuis: true, hoed: false, lach: 0.6 }],
    voor(p, c) {
      p.vorm("#943a46", (q) => q.roundRect(76, -20, 46, 14, 5), { diep: 0.7 });
      p.vorm("#7d2f3a", (q) => q.roundRect(64, -32, 15, 28, 6), { diep: 0.8 });
      p.vorm("#7d2f3a", (q) => q.roundRect(119, -32, 15, 28, 6), { diep: 0.8 });
      // opengeslagen boek
      p.veel("#2b3a5c", [[84, -42], [99, -39], [114, -42], [114, -26], [99, -23], [84, -26]], { diep: 0.7 });
      c.fillStyle = "#d9a441";
      for (const [x, y] of [[90, -35], [94, -31], [105, -33], [109, -37]]) {
        c.beginPath();
        c.arc(x, y, 1, 0, 7);
        c.fill();
      }
      // stapel naast de stoel
      [["#b8402f", 24], ["#e2d6bd", 21], ["#2f6f8f", 23], ["#d9a441", 19]].forEach(([kl, b], i) => p.blok(kl, 139 - b / 2 + (i % 2), -10 - i * 5, b - 6, 4.6, { diep: 0.4 }));
    },
    leef(c, t) {
      for (let i = 0; i < 7; i++) {
        const u = (t * 0.22 + i / 7) % 1;
        c.fillStyle = `rgba(255, 226, 150, ${0.9 * Math.sin(u * Math.PI)})`;
        ster(c, 99 + Math.sin(i * 2.4 + t * 0.6) * (6 + u * 22), -44 - u * 44, 2.4);
      }
    },
  },
  {
    id: "puzzel",
    plek: [4, -126],
    regel: "Raadsel 042. Of je voelt je slim, of juist helemaal niet.",
    achter(p, c) {
      muur(p, c, "#39799b", "rgba(5, 30, 60, 0.16)");
      p.blok("#6a432a", 8, -22, 72, 16, { diep: 0.8 });
      // twee schermen boven elkaar
      p.blok("#e6e3dc", 16, -99, 56, 38, { diep: 0.9, rond: 3 });
      p.blok("#e6e3dc", 16, -60, 56, 38, { diep: 0.9, rond: 3 });
      p.blok("#fbf0d2", 22, -95, 44, 30, { diep: 0, rand: 0 });
      p.blok("#fbf0d2", 22, -56, 44, 30, { diep: 0, rand: 0 });
      p.tekst("Raadsel", 44, -83, { maat: 8, dik: 800, kleur: "#6d4527" });
      p.tekst("042", 44, -70, { maat: 13, dik: 800, kleur: "#b8402f" });
      c.save();
      c.translate(122, -84);
      for (const [x, y, kl] of [[-14, 0, "#f6c945"], [4, 0, "#e8604c"], [-14, 18, "#6fa86a"]]) stukje(p, x, y, kl);
      c.restore();
    },
    pop: [114, -14, 0.58, { links: [[-32, -22], [-11, -18]], rechts: [[32, -22], [11, -18]], thuis: true, hoed: false, lach: 0.8 }],
    voor(p) {
      p.vorm("#f2a13c", (q) => {
        q.moveTo(82, -4);
        q.bezierCurveTo(72, -30, 92, -26, 114, -18);
        q.bezierCurveTo(136, -26, 158, -30, 148, -4);
        q.closePath();
      }, { diep: 1 });
      p.vorm("#2b2d38", (q) => q.roundRect(103, -30, 22, 11, 5), { diep: 0.6 });
      p.bol("#8a8d9a", 108, -25, 2, { diep: 0 });
      p.bol("#e8604c", 119, -26, 1.5, { diep: 0, rand: 0 });
      p.bol("#6fd0a0", 121, -23, 1.5, { diep: 0, rand: 0 });
      // een houten schuifpuzzel naast hem
      p.blok("#a87646", 52, -31, 20, 9, { diep: 0.5, rond: 1 });
      for (const [x, b, kl] of [[53.4, 5, "#e8604c"], [59, 5, "#f6c945"], [65, 5, "#6a8ddb"]]) p.blok(kl, x, -29.6, b, 6, { diep: 0.2, rand: 0.4 });
    },
    leef(c, t) {
      // van zeven lucifers drie vierkantjes maken: één lucifer moet verhuizen
      const u = t % 8;
      const op = klem((u - 3) / 0.9);
      const zacht = op * op * (3 - 2 * op);
      const lucifer = (x, y, h) => {
        c.save();
        c.translate(x, y);
        c.rotate(h);
        c.fillStyle = "#c9995a";
        c.fillRect(-0.8, -6, 1.6, 12);
        c.fillStyle = "#c8372c";
        c.beginPath();
        c.arc(0, -6, 1.6, 0, 7);
        c.fill();
        c.restore();
      };
      const Q = Math.PI / 2;
      for (const [x, y, h] of [[31, -48, Q], [44, -48, Q], [31, -35, Q], [44, -35, Q], [24.6, -41.5, 0], [37.5, -41.5, 0], [50.4, -41.5, 0], [57, -48, Q], [57, -35, Q]]) lucifer(x, y, h);
      lucifer(tussen(44, 63.4, zacht), tussen(-29, -41.5, zacht) - Math.sin(zacht * Math.PI) * 5, tussen(Q, Math.PI * 2, zacht));
      if (u > 4.4) {
        c.globalAlpha *= klem((u - 4.4) * 4);
        c.save();
        c.translate(44, -41);
        c.rotate(-0.16);
        c.strokeStyle = "#4f8a4a";
        c.lineWidth = 4.4;
        c.lineCap = c.lineJoin = "round";
        c.beginPath();
        c.moveTo(-9, 0);
        c.lineTo(-2, 7);
        c.lineTo(11, -8);
        c.stroke();
        c.restore();
        c.globalAlpha = 1;
      }
    },
  },
  {
    id: "keuken",
    plek: [-160, -14],
    regel: "Carrot cake. Verwacht een erg lekkere, of niet.",
    achter(p, c) {
      muur(p, c, "#d9b26a", "rgba(120, 80, 10, 0.14)");
      c.fillStyle = "rgba(255, 255, 255, 0.35)";
      for (let i = 0; i < 24; i++) c.fillRect(2 + (i % 12) * 13, -52 + Math.floor(i / 12) * 11, 11.6, 9.6);
      p.blok("#f3ead8", 8, -96, 46, 24, { diep: 0.8 });
      p.lijn("#c9b893", 1, [[31, -95], [31, -73]]);
      plank(p, 92, -78, 54);
      for (const [x, kl] of [[96, "#b8402f"], [108, "#6fa86a"], [120, "#33477f"], [132, "#f3ead8"]]) p.blok(kl, x, -89, 9, 11, { diep: 0.4, rond: 2 });
      p.blok("#e6e8ea", 104, -44, 40, 40, { diep: 0.8, rond: 2 });
      p.blok("#3a3532", 109, -33, 30, 20, { diep: 0.2, rond: 2 });
    },
    pop: [66, -26, 0.6, { links: [[-36, -26], [-30, -10]], rechts: [[34, -24], [26, -8]], thuis: true, hoed: false }],
    voor(p) {
      p.blok("#f3ead8", 8, -28, 90, 24, { diep: 0.9 });
      p.blok("#a9764a", 5, -32, 96, 5, { diep: 0.7 });
      p.lijn("#c9b893", 1, [[38, -26], [38, -5]]);
      p.lijn("#c9b893", 1, [[68, -26], [68, -5]]);
      // de cake, met worteltjes van marsepein
      p.vorm("#e4e9ea", (q) => q.ellipse(32, -33, 19, 2.8, 0, 0, 7), { diep: 0.4 });
      p.blok("#c07a3c", 17, -47, 30, 13, { diep: 0.5, rond: 2 });
      p.blok("#fbf4e2", 17, -42, 30, 2.4, { diep: 0, rand: 0 });
      p.vorm("#fffaf0", (q) => q.roundRect(16, -51, 32, 6, 3), { diep: 0.4 });
      for (const x of [21, 32, 43]) {
        p.veel("#ee7d2c", [[x - 1.8, -55], [x + 1.8, -55], [x, -49.6]], { diep: 0.2 });
        p.lijn("#6fa86a", 1.2, [[x - 1.6, -58], [x, -55], [x + 1.6, -58]]);
      }
    },
    leef(c, t) {
      c.fillStyle = `rgba(255, 150, 50, ${0.7 + 0.12 * Math.sin(t * 5)})`;
      c.fillRect(110, -32, 28, 18);
      c.fillStyle = "#7d4a22";
      c.beginPath();
      c.ellipse(124, -16, 10, Math.min(8, 2 + t * 1.6), 0, Math.PI, 0);
      c.fill();
      stoom(c, t, 124, -46, 3);
    },
  },
  {
    id: "bonsai",
    plek: [4, -14],
    regel: "Eén keer per week water. Hij leeft nog.",
    achter(p, c) {
      muur(p, c, "#cfd8c4", "rgba(60, 90, 50, 0.14)");
      p.blok("#f3ead8", 92, -92, 48, 54, { diep: 0.7 });
      p.blok("#2c3a6b", 95, -89, 42, 48, { diep: 0, rand: 0 });
      p.lijn("#f3ead8", 2, [[116, -89], [116, -41]]);
      p.lijn("#f3ead8", 2, [[95, -66], [137, -66]]);
      p.lijn("#8a5a38", 1.2, [[70, -104], [70, -88]]);
      p.veel("#b5623c", [[61, -88], [79, -88], [76, -78], [64, -78]], { diep: 0.5 });
      for (const [x, y, d] of [[60, -74, 0.7], [66, -68, 0.2], [76, -70, -0.4], [81, -77, -0.9], [71, -90, 0]]) {
        c.save();
        c.translate(x, y);
        c.rotate(d);
        p.vorm("#5f9152", (q) => q.ellipse(0, 0, 3.6, 9, 0, 0, 7), { diep: 0.4 });
        c.restore();
      }
    },
    pop: [104, -24, 0.6, { links: [[-38, -30], [-46, -44]], rechts: [[34, -24], [24, -6]], thuis: true, hoed: false }],
    voor(p) {
      p.blok("#7d5233", 12, -30, 132, 6, { diep: 0.9 });
      p.blok("#6a432a", 20, -24, 6, 20, { diep: 0.4 });
      p.blok("#6a432a", 130, -24, 6, 20, { diep: 0.4 });
      // bonsai
      p.blok("#33477f", 18, -40, 36, 10, { diep: 0.7, rond: 2 });
      p.vorm("#6b4a30", (q) => {
        q.moveTo(31, -40);
        q.bezierCurveTo(28, -50, 40, -52, 34, -62);
        q.lineTo(39, -63);
        q.bezierCurveTo(46, -52, 36, -50, 41, -40);
        q.closePath();
      }, { diep: 0.6 });
      p.lijn("#6b4a30", 3, [[37, -54], [24, -58]]);
      p.lijn("#6b4a30", 3, [[38, -52], [50, -58]]);
      for (const [x, y, b, h, kl] of [[23, -61, 13, 6.5, "#4f8a4a"], [51, -61, 12, 6, "#4f8a4a"], [37, -70, 17, 9, "#5f9d55"], [33, -78, 11, 6.4, "#6fae62"]]) p.vorm(kl, (q) => q.ellipse(x, y, b, h, 0, 0, 7), { diep: 0.8 });
    },
    vast(p) {
      p.vorm("#c98f4a", (q) => q.roundRect(66, -60, 17, 14, 3), { diep: 0.6 });
      p.lijn("#c98f4a", 3, [[67, -50], [56, -61]], { diep: 0.4 });
      p.lijn("#c98f4a", 2, [[82, -58], [88, -54], [82, -48]]);
    },
    leef(c, t, thuis) {
      c.strokeStyle = "rgba(150, 205, 235, 0.95)";
      c.lineWidth = 1.2;
      c.lineCap = "round";
      c.beginPath();
      if (thuis && t % 6 < 2.6)
        for (let i = 0; i < 6; i++) {
          const u = (t * 1.8 + i / 6) % 1;
          const x = 55 - u * 7 - (i % 3) * 2.4;
          c.moveTo(x, -61 + u * 21);
          c.lineTo(x - 0.5, -58 + u * 21);
        }
      c.stroke();
      // hij bloeit ervan op
      const bloei = klem((t - 1) / 3);
      for (let i = 0; i < 14; i++) {
        const [a, m] = [i * 2.4, 3 + (i % 4) * 3.4];
        c.fillStyle = i % 2 ? "#f7b6cb" : "#fbe0e8";
        c.beginPath();
        c.arc(37 + Math.cos(a) * m * 1.7, -68 + Math.sin(a) * m * 0.8, 2 * klem(bloei * 14 - i), 0, 7);
        c.fill();
      }
    },
  },
];

function stukje(p, x, y, kl) {
  p.vorm(kl, (q) => {
    q.moveTo(x, y);
    q.lineTo(x + 5, y);
    q.arc(x + 8, y - 1, 3, Math.PI, 0);
    q.lineTo(x + 16, y);
    q.lineTo(x + 16, y + 5);
    q.arc(x + 17, y + 8, 3, -Math.PI / 2, Math.PI / 2);
    q.lineTo(x + 16, y + 16);
    q.lineTo(x, y + 16);
    q.closePath();
  }, { diep: 0.6 });
}
function ster(c, x, y, m, kleur) {
  if (kleur) c.fillStyle = kleur;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const [h, r] = [(i * Math.PI) / 4, i % 2 ? m * 0.36 : m];
    c.lineTo(x + Math.sin(h) * r, y - Math.cos(h) * r);
  }
  c.fill();
}
function stoom(c, t, x, y, n) {
  c.strokeStyle = "rgba(255,255,255,0.5)";
  c.lineWidth = 1.6;
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const u = (t * 0.45 + i / n) % 1;
    c.globalAlpha = Math.sin(u * Math.PI) * 0.8;
    const sx = x + (i - (n - 1) / 2) * 5;
    c.beginPath();
    c.moveTo(sx, y - u * 14);
    c.quadraticCurveTo(sx + 3 * Math.sin(t * 2 + i), y - 5 - u * 14, sx, y - 10 - u * 14);
    c.stroke();
  }
  c.globalAlpha = 1;
}
function noten(c, t, x, y, kleur) {
  c.fillStyle = c.strokeStyle = kleur;
  c.lineWidth = 1.3;
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.3 + i / 4) % 1;
    c.globalAlpha = Math.sin(u * Math.PI);
    const [nx, ny] = [x + Math.sin(u * 6 + i * 2) * 9, y - u * 34];
    c.beginPath();
    c.ellipse(nx, ny, 2.5, 1.9, -0.4, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo(nx + 2.2, ny);
    c.lineTo(nx + 2.2, ny - 8);
    c.lineTo(nx + 5.4, ny - 6.4);
    c.stroke();
  }
  c.globalAlpha = 1;
}

/** De omtrek van een kamer. De twee op zolder lopen schuin toe. */
const ZOLDER = { code: 1, blokjes: -1 };
function omtrek(c, kamer) {
  c.beginPath();
  const kant = ZOLDER[kamer.id];
  if (!kant) return c.rect(0, -KH, KB, KH);
  const [laag, hoog] = kant > 0 ? [4, KB] : [KB - 4, 0];
  c.moveTo(laag, 0);
  c.lineTo(hoog, -135);
  c.lineTo(hoog, 0);
  c.closePath();
}

function huisVel(res) {
  return maakVel(360, 512, (p, c) => {
    c.translate(180, 0);
    // schoorsteen
    p.blok("#8b4a3a", 84, -492, 26, 70, { diep: 1 });
    p.stenen(84, -492, 26, 60, toeval("steen"));
    p.blok("#6d3a2e", 81, -497, 32, 7, { diep: 0.6 });
    // gevel
    p.blok("#a3342b", -168, -352, 336, 352, { diep: 1.6 });
    p.veel("#a3342b", [[-168, -350], [168, -350], [0, NOK]], { diep: 1.2 });
    c.strokeStyle = "rgba(60, 10, 8, 0.28)";
    c.lineWidth = 1;
    c.beginPath();
    for (let y = -340; y < -4; y += 9) {
      c.moveTo(-168, y);
      c.lineTo(168, y);
    }
    c.stroke();
    // binnenkant: balken tussen de kamers
    p.blok("#f3ead8", -164, -350, 328, 340, { diep: 0.5 });
    p.blok("#6b5f58", -172, -12, 344, 12, { diep: 0.8 });
    // zolderwanden
    p.veel("#f3ead8", [[-164, -346], [164, -346], [0, -492]], { diep: 0.5 });
    for (const [kamer, kl] of [[KAMERS[0], "#57679f"], [KAMERS[1], "#c98a4b"]]) {
      c.save();
      c.translate(...kamer.plek);
      omtrek(c, kamer);
      c.fillStyle = kl;
      c.fill();
      c.clip();
      c.strokeStyle = "rgba(20, 24, 60, 0.18)";
      c.beginPath();
      for (let y = -132; y < 0; y += 11) {
        c.moveTo(-10, y);
        c.lineTo(170, y);
      }
      c.stroke();
      c.fillStyle = "#a9764a";
      c.fillRect(-10, -5, 180, 6);
      c.restore();
    }
  }, { res, onder: 6 });
}

/** Eén helft van het dak, draaiend om de goot. (0, 0) is de goot, de nok ligt rechtsboven. */
function dakVel(res) {
  return maakVel(210, 186, (p) => {
    const [x, y] = [178, -160];
    p.veel("#3b3f55", [[0, 4], [-6, -6], [x, y - 12], [x + 2, y + 3]], { diep: 1.3 });
    p.vorm("#f4f7fd", (q) => {
      q.moveTo(-10, -5);
      q.quadraticCurveTo(-12, -18, 4, -20);
      q.lineTo(x + 1, y - 25);
      q.lineTo(x + 1, y - 8);
      for (let i = 0; i < 9; i++) {
        const u = 1 - (i + 1) / 9;
        q.quadraticCurveTo(x * (u + 0.06) + 3, y * (u + 0.06) + 3, x * u, y * u - 6);
      }
      q.closePath();
    }, { diep: 0.7, rand: 0 });
  }, { res, onder: 10 });
}

export function maakHuis({ geluid, zeg, felicitatie, rustig }) {
  const lamp = lampionVel();
  const warm = gloed("#ffcf80");
  const sterlicht = gloed("#bff5d8", 32);
  const r = toeval("noord");
  const sterren = Array.from({ length: 150 }, () => [r(), r() ** 1.3, 0.5 + r() * 1.2, r() * 7]);
  const stand = KAMERS.map(() => ({ aan: 0, wil: 0, t: 0 }));
  const vlokken = Array.from({ length: 70 }, () => [r(), r(), 0.6 + r() * 1.5, r() * 7]);
  let [W, H, k, hx, hy, D] = [0, 0, 1, 0, 0, 1];
  let achter, huis, dak, sushi, kamers, katten, licht, lichtC;
  let waar = -1; // in welke kamer hij is
  let wip = 0;
  let open = 0; // het dak
  let noord = 0; // het noorderlicht
  let fase = "donker"; // donker, dak, naam, klaar
  let klok = 0;
  let t = 0;
  let letters = null;
  let sushiX = null;
  let lampen = [];
  let sneeuwval = [];
  let vallers = [];

  function maat(w, h, d) {
    [W, H, D] = [w, h, d];
    k = klem(Math.min(W / 372, H / 700), 0.6, 1.7);
    [hx, hy] = [W / 2, H - klem(H * 0.07, 34, 70)];
    const res = Math.min(3, D * k);
    huis = huisVel(res);
    dak = dakVel(res);
    sushi = sushiVel(res);
    katten = [katMetBles, katMetSokjes].map((teken) =>
      maakVel(60, 48, (p, c) => {
        c.translate(24, 0);
        teken(p, c);
      }, { res, onder: 3 }));
    kamers = KAMERS.map((kamer) => {
            const vel = (teken) => maakVel(KB, KH + 34, teken, { res, onder: 0 });
      const [px, py, s, houding] = kamer.pop;
      return {
        achter: vel(kamer.achter),
        pop: vel((p, c) => {
          c.translate(px, py);
          c.scale(s, s);
          tekenJochem(p, houding);
        }),
        voor: vel(kamer.voor),
        vast: kamer.vast && vel(kamer.vast),
      };
    });
    achter = maakVel(W, H, landschap, { onder: 0, res: D });
    licht = document.createElement("canvas");
    [licht.width, licht.height] = [90, 48];
    lichtC = licht.getContext("2d");
  }

  function landschap(p, c) {
    c.translate(0, -H);
    const kim = hy - 96 * k;
    let g = c.createLinearGradient(0, 0, 0, kim);
    g.addColorStop(0, "#0b1233");
    g.addColorStop(0.7, "#22356b");
    g.addColorStop(1, "#4d6699");
    c.fillStyle = g;
    c.fillRect(-9, -9, W + 18, kim + 20);
    const q0 = toeval("bergen");
    const berg = (x, b, h, kl, sneeuw) => {
      const punten = [[x - b, kim + 8]];
      for (let i = 1; i < 8; i++) punten.push([x - b + (b * 2 * i) / 8, kim - h * (1 - Math.abs(i - 4) / 4) - (i === 4 ? 0 : q0() * h * 0.18)]);
      punten.push([x + b, kim + 8]);
      p.veel(kl, punten, { diep: 1.4 });
      const top = punten.slice(3, 6);
      p.veel(sneeuw, [...top, [top[2][0] - b * 0.06, top[2][1] + h * 0.16], [x + b * 0.06, top[1][1] + h * 0.26], [x - b * 0.05, top[1][1] + h * 0.4], [top[0][0] + b * 0.05, top[0][1] + h * 0.18]], { diep: 0.6 });
    };
    const n = Math.max(3, Math.round(W / 190));
    for (let i = 0; i <= n; i++) berg((i / n) * W + (q0() - 0.5) * 60 * k, (105 + q0() * 40) * k, (150 + q0() * 90) * k, i % 2 ? "#33477a" : "#2b3d6c", "#dfe8f7");
    // fjord
    g = c.createLinearGradient(0, kim, 0, hy - 40 * k);
    g.addColorStop(0, "#3b5488");
    g.addColorStop(1, "#1f3160");
    c.fillStyle = g;
    c.fillRect(-9, kim, W + 18, 70 * k);
    c.fillStyle = "rgba(200, 220, 255, 0.2)";
    for (let i = 0; i < 40; i++) c.fillRect(q0() * W, kim + q0() * 50 * k, (8 + q0() * 30) * k, 1.2 * k);
    // sneeuw en dennen
    const wal = (y, golf, kl, f) => p.vorm(kl, (q) => {
      q.moveTo(-9, H + 9);
      for (let x = -9; x <= W + 20; x += 14) q.lineTo(x, y + Math.sin((x / W) * 6 + f) * golf);
      q.lineTo(W + 20, H + 9);
      q.closePath();
    }, { diep: 1.2, rand: 0.5 });
    wal(hy - 46 * k, 9 * k, "#b9c9e6", 0.4);
    const den = (x, y, s) => {
      p.blok("#4a3324", x - 2.4 * s, y - 10 * s, 4.8 * s, 12 * s, { diep: 0.4 });
      for (let i = 0; i < 4; i++) {
        const [b, by] = [(22 - i * 4.4) * s, y - (8 + i * 14) * s];
        p.veel(i % 2 ? "#2c5a4c" : "#264f44", [[x - b, by], [x + b, by], [x, by - 24 * s]], { diep: 0.6 });
        p.veel("#eef4fc", [[x - b * 0.62, by - 9 * s], [x - b * 0.2, by - 6 * s], [x + b * 0.1, by - 10 * s], [x + b * 0.5, by - 11.5 * s], [x, by - 24 * s]], { diep: 0.2 });
      }
    };
    const kant = Math.max(0, W / 2 - 176 * k);
    for (let x = 8 * k; x < W; x += (30 + q0() * 26) * k) if (Math.abs(x - W / 2) > 190 * k) den(x, hy - (34 - q0() * 26) * k, (0.8 + q0() * 0.7) * k);
    if (kant < 30 * k) for (const x of [2 * k, W - 2 * k]) den(x, hy - 30 * k, 1.1 * k);
    wal(hy - 4 * k, 3 * k, "#e6eefa", 1.8);
  }

  const naarHuis = (x, y) => [(x - hx) / k, (y - hy) / k];
  function kamerOp(x, y) {
    const [a, b] = naarHuis(x, y);
    return KAMERS.findIndex(({ id, plek: [px, py] }) => {
      const [u, v] = [a - px, b - py];
      if (u < -4 || u > KB + 4 || v > 4) return false;
      if (!ZOLDER[id]) return v > -KH - 4;
      return v > -((ZOLDER[id] > 0 ? u : KB - u) * 0.88 + 16);
    });
  }

  function tik(x, y) {
    const i = kamerOp(x, y);
    if (i < 0) {
      if (fase === "klaar") {
        if (y < H * 0.4) vallers.push({ x, y, t: 0 });
        else lampen.push({ x, y, groot: 0.5 + Math.random() * 0.4, fase: Math.random() * 7, aan: 0 });
        geluid.tik(LADDER[5 + Math.floor(Math.random() * 6)], { hard: 0.16, lang: 2.4 });
      }
      return;
    }
    const s = stand[i];
    const nieuw = !s.wil;
    s.wil = 1;
    s.t = 0;
    if (waar !== i) wip = 0;
    waar = i;
    geluid.ruis({ hard: 0.14, lang: 0.05, hoog: 2600 });
    const aantal = stand.filter((q) => q.wil).length;
    [0, 4, 7].forEach((d, j) => geluid.tik(57 + [0, 2, 3, 5, 7, 10, 12, 14][i] + d, { over: 0.05 + j * 0.09, hard: 0.16, lang: 2 }));
    zeg(KAMERS[i].regel);
    if (nieuw && aantal === KAMERS.length) {
      fase = "dak";
      klok = 0;
    }
  }

  function teken(c, dt) {
    t += dt;
    klok += dt;
    if (fase !== "donker") geluid.getingel(LADDER, dt);
    if (fase === "dak") {
      if (klok > 2.6 && klok - dt <= 2.6) {
        zeg("Alles brandt. Kijk eens naar boven.");
        geluid.ruis({ hard: 0.3, lang: 0.9, hoog: 500, naar: 120 });
        for (let i = 0; i < 46; i++) sneeuwval.push({ x: (Math.random() - 0.5) * 340, y: -360 - Math.random() * 130, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 30, m: 2 + Math.random() * 5 });
      }
      if (klok > 5.2) {
        fase = "naam";
        klok = 0;
        const breed = Math.min(W * 0.84, 560);
        letters = woordStippen("JOCHEM", breed, klem(breed / 62, 4.6, 8)).map(([x, y]) => ({ x: x + W / 2, y: y + naamHoogte(), van: sterren[Math.floor(Math.random() * sterren.length)], d: Math.random() * 0.9, f: Math.random() * 7 }));
        geluid.lied();
        zeg(felicitatie);
      }
    }
    if (fase === "naam" && klok > 12) {
      fase = "klaar";
      klok = 0;
      sushiX = W + 150 * k;
      zeg("Het eten komt eraan.");
    }
    if (fase === "klaar" && klok > 9 && klok - dt <= 9) zeg("");
    if (fase === "dak" ? klok > 2.6 : fase !== "donker") {
      open += (1 - open) * Math.min(1, dt * 1.3);
      noord += (1 - noord) * Math.min(1, dt * 0.55);
      if (lampen.length < 16 && Math.random() < dt * 1.1) lampen.push({ x: hx + (Math.random() - 0.5) * 90 * k, y: hy - 420 * k, groot: 0.3 + Math.random() * 0.45, fase: Math.random() * 7, aan: 0 });
    }

    zetVel(c, achter, achter.basis, 0, H);
    for (const [sx, sy, m, f] of sterren) {
      c.globalAlpha = klem(0.4 + 0.5 * Math.sin(t * 1.3 + f));
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(sx * W, sy * (hy - 300 * k), m, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    if (noord > 0.01) noorderlicht(c);
    if (letters) naam(c);

    // sterretjes die vallen als je in de lucht tikt
    for (const v of vallers) {
      v.t += dt;
      const u = v.t / 0.9;
      const g = c.createLinearGradient(v.x + u * 150 * k, v.y + u * 70 * k, v.x + (u - 0.5) * 150 * k, v.y + (u - 0.5) * 70 * k);
      g.addColorStop(0, `rgba(255,255,255,${1 - u})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.strokeStyle = g;
      c.lineWidth = 2 * k;
      c.beginPath();
      c.moveTo(v.x + u * 150 * k, v.y + u * 70 * k);
      c.lineTo(v.x + (u - 0.5) * 150 * k, v.y + (u - 0.5) * 70 * k);
      c.stroke();
    }
    vallers = vallers.filter((v) => v.t < 0.9);

    for (const l of lampen) {
      l.aan = Math.min(1, l.aan + dt * 1.4);
      l.fase += dt;
      l.y -= (16 + l.groot * 12) * k * dt;
      l.x += Math.sin(l.fase * 0.5) * 7 * dt * k;
      const g = l.groot * k;
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.5 * l.aan;
      c.drawImage(warm, l.x - 60 * g, l.y - 86 * g, 120 * g, 120 * g);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = l.aan;
      c.save();
      c.translate(l.x, l.y);
      c.rotate(Math.sin(l.fase * 0.8) * 0.08);
      c.scale(g, g);
      zetVel(c, lamp, lamp.basis, -19, 0);
      c.restore();
    }
    c.globalAlpha = 1;
    lampen = lampen.filter((l) => l.y > -70 * k);

    if (sushiX !== null) {
      sushiX -= 30 * k * dt;
      if (sushiX < -160 * k) sushiX = W + 220 * k;
      const y = hy - 560 * k + (rustig ? 0 : Math.sin(t * 1.1) * 6 * k);
      c.save();
      c.translate(sushiX, Math.max(y, 150 * k));
      c.rotate(rustig ? 0 : Math.sin(t * 0.8) * 0.04);
      c.scale(0.74 * k, 0.74 * k);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.45;
      c.drawImage(sterlicht, -150, -50, 300, 90);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
      zetVel(c, sushi, sushi.basis, -125, 0);
      c.restore();
    }

    // het sneeuwt een beetje
    c.fillStyle = "rgba(255,255,255,0.8)";
    for (const v of vlokken) {
      if (!rustig) {
        v[1] = (v[1] + (dt * (16 + v[2] * 14)) / H) % 1;
        v[0] = (v[0] + (Math.sin(t * 0.7 + v[3]) * dt * 9) / W + 1) % 1;
      }
      c.beginPath();
      c.arc(v[0] * W, v[1] * H, v[2], 0, 7);
      c.fill();
    }

    // ---------- Het huis ----------
    c.save();
    c.translate(hx, hy);
    c.scale(k, k);
    c.fillStyle = "rgba(40, 60, 110, 0.28)";
    c.beginPath();
    c.ellipse(0, 3, 190, 9, 0, 0, 7);
    c.fill();
    zetVel(c, huis, huis.basis, -180, 0);
    wip = Math.min(1, wip + dt * 3.4);
    KAMERS.forEach((kamer, i) => {
      const s = stand[i];
      s.t += dt;
      s.aan += (s.wil - s.aan) * Math.min(1, dt * 5);
      // de lamp knippert even bij het aangaan
      const aan = s.wil && s.t < 0.35 && s.aan < 0.95 ? s.aan * (Math.floor(s.t * 24) % 2 ? 0.4 : 1) : s.aan;
      c.save();
      c.translate(...kamer.plek);
      c.save();
      omtrek(c, kamer);
      c.clip();
      zetVel(c, kamers[i].achter, kamers[i].achter.basis, 0, 0);
      if (waar === i) {
        const op = wip < 1 ? 1 - Math.cos(wip * Math.PI * 1.3) * (1 - wip) - (1 - wip) * 0 : 1;
        c.save();
        c.translate(0, (1 - Math.min(1.06, op)) * 70);
        zetVel(c, kamers[i].pop, kamers[i].pop.basis, 0, (rustig ? 0 : Math.sin(t * 2.2) * 0.5));
        c.restore();
      }
      zetVel(c, kamers[i].voor, kamers[i].voor.basis, 0, 0);
      if (kamers[i].vast && waar === i && wip > 0.6) zetVel(c, kamers[i].vast, kamers[i].vast.basis, 0, 0);
      if (kamer.id === "lezen") zetVel(c, katten[0], katten[0].basis, 40, 0);
      if (kamer.id === "anime") zetVel(c, katten[1], katten[1].basis, 60, -25);
      if (s.wil) {
        c.globalAlpha = klem(s.aan);
        kamer.leef(c, s.t, waar === i);
        c.globalAlpha = 1;
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.16 * aan;
        c.drawImage(warm, KB / 2 - 110, -KH - 40, 220, 190);
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
      }
      c.fillStyle = `rgba(9, 13, 38, ${0.86 * (1 - aan)})`;
      c.fillRect(-100, -170, 380, 190);
      c.restore();
      c.restore();
    });
    // dak: twee helften die om de goot openklappen
    for (const kant of [-1, 1]) {
      c.save();
      c.translate(kant * 176, -348);
      c.scale(-kant, 1);
      c.rotate(-open * 0.86);
      zetVel(c, dak, dak.basis, 0, 0);
      c.restore();
    }
    for (const q of sneeuwval) {
      q.vy += 240 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      c.fillStyle = "#f4f7fd";
      c.beginPath();
      c.arc(q.x, q.y, q.m, 0, 7);
      c.fill();
    }
    sneeuwval = sneeuwval.filter((q) => q.y < 6);
    // sneeuw tegen de gevel en rook uit de schoorsteen
    c.fillStyle = "#eef4fc";
    c.beginPath();
    c.moveTo(-190, 8);
    c.quadraticCurveTo(-166, -14, -128, -3);
    c.quadraticCurveTo(-20, -10, 40, -3);
    c.quadraticCurveTo(130, -4, 152, -12);
    c.quadraticCurveTo(178, -14, 192, 8);
    c.fill();
    const brandt = stand.filter((s) => s.wil).length;
    // hoe meer licht, hoe meer het naar buiten schijnt
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 0.05 * brandt;
    c.drawImage(warm, -330, -480, 660, 620);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    if (brandt && open < 0.5) {
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.12 + i / 6) % 1;
        c.fillStyle = `rgba(214, 222, 240, ${0.3 * Math.sin(u * Math.PI)})`;
        c.beginPath();
        c.arc(97 + u * 34 + Math.sin(t + i) * 4, -500 - u * 80, 5 + u * 13, 0, 7);
        c.fill();
      }
    }
    c.restore();
  }

  const naamHoogte = () => klem((hy - 500 * k) * 0.5, 76, 260);

  function noorderlicht(c) {
    const [b, h] = [licht.width, licht.height];
    lichtC.clearRect(0, 0, b, h);
    for (let laag = 0; laag < 3; laag++) {
      for (let x = 0; x < b; x++) {
        const u = x / b;
        const golf = Math.sin(u * 5 + t * 0.22 + laag * 2) * 0.5 + Math.sin(u * 11 - t * 0.31 + laag) * 0.25;
        const sterk = klem(0.5 + 0.5 * Math.sin(u * 23 + t * 0.9 + laag * 3) * Math.sin(u * 7 - t * 0.5 + laag)) * (0.75 - laag * 0.16);
        const voet = h * (0.7 - laag * 0.14 + golf * 0.17);
        const top = voet - h * (0.36 + 0.2 * sterk);
        const g = lichtC.createLinearGradient(0, top, 0, voet);
        const [een, twee] = [["70, 240, 170", "150, 110, 255"], ["90, 230, 210", "230, 110, 220"], ["120, 250, 150", "100, 150, 255"]][laag];
        g.addColorStop(0, `rgba(${twee}, 0)`);
        g.addColorStop(0.4, `rgba(${twee}, ${0.26 * sterk})`);
        g.addColorStop(0.88, `rgba(${een}, ${0.62 * sterk})`);
        g.addColorStop(1, `rgba(${een}, 0)`);
        lichtC.fillStyle = g;
        lichtC.fillRect(x, top, 1.2, voet - top);
      }
    }
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = noord;
    c.imageSmoothingQuality = "high";
    c.drawImage(licht, -W * 0.05, -H * 0.02, W * 1.1, H * 0.62);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  function naam(c) {
    const m = Math.min(W * 0.84, 560) / 62;
    for (const l of letters) {
      const op = klem((klok + (fase === "klaar" ? 12 : 0) - l.d) / 1.5);
      const u = op * op * (3 - 2 * op);
      const x = tussen(l.van[0] * W, l.x, u);
      const y = tussen(l.van[1] * (hy - 300 * k), l.y, u) + Math.sin(t * 1.1 + l.x * 0.02) * 3 * k * u;
      const a = 0.72 + 0.28 * Math.sin(t * 4 + l.f);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.55 * a;
      c.drawImage(sterlicht, x - m * 1.5, y - m * 1.5, m * 3, m * 3);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = a;
      c.fillStyle = l.f > 4.6 ? "#ffffff" : meng("#d8fff0", "#ffe9b0", l.f / 5);
      c.beginPath();
      c.arc(x, y, m * 0.34, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  return { begin: "Het licht is uit. Tik op een kamer.", maat, teken, tik };
}
