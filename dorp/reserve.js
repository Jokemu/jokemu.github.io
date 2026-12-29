// De voorraad: gebouwen voor plannen die nog komen.
//
// Een plan krijgt vanzelf het gebouw dat bij de naam past (`zoek`). Past er niks, dan wordt het een
// gewoon huis. In het dorp kun je bij elk plan ook zelf een gebouw uitkiezen.
// Een nieuw gebouw toevoegen? Zet er hier een bij: naam, maat, zoekwoorden en een tekening. Staat er iets voor een
// raam? Geef dat raam dan `ervoor: true`. De grote reizen staan in plekken.js, nog meer gewone in huizen.js, en wat jullie al
// gedaan hebben in gedaan.js (met een tankstation dat groeit).

import { toeval } from "./papier.js?v=4";
import { PLEK_MAAT, PLEK_TEKENING, deur } from "./gebouwen.js?v=10";
import { PLEKKEN_ERBIJ } from "./plekken.js?v=5";
import { HUIZEN_ERBIJ } from "./huizen.js?v=4";
import { PLANNEN_ERBIJ } from "./plannen.js?v=2";
import { GEDAAN_ERBIJ } from "./gedaan.js?v=5";

const WIT = "#f5f0e4";

function den(p, x, h, kleur = "#2f5a45") {
  p.blok("#5d4632", x - 1.6, -6, 3.2, 6, { diep: 0.4 });
  for (let i = 0; i < 4; i++) {
    const b = (h * 0.24) * (1 - i * 0.2);
    const y = -4 - i * h * 0.21;
    p.veel(kleur, [[x - b, y], [x, y - h * 0.36], [x + b, y]], { diep: 0.7 });
  }
  p.sneeuw([[x - h * 0.1, -h * 0.55], [x, -h * 0.94], [x + h * 0.1, -h * 0.55]], 3);
}

const NIEUW = {
  reuzenrad: {
    naam: "Reuzenrad", breed: 132, hoog: 152, soort: "reuzenrad",
    zoek: /pretpark|efteling|walibi|slagharen|attractie|kermis|toverland|duinrell|disney/,
    teken(p) {
      for (const k of [-1, 1]) p.lijn("#d9d2c2", 4.4, [[66 + k * 30, 0], [66, -84]], { diep: 1.2 });
      p.blok("#a5352b", 40, -7, 52, 7, { diep: 1 });
      p.blok("#e6ae3c", 2, -26, 24, 26, { diep: 1 });
      p.raam(7, -20, 14, 9, { kolommen: 1, rijen: 1 });
      for (let i = 0; i < 4; i++) p.veel(i % 2 ? WIT : "#c23a2d", [[-1 + i * 7.5, -26], [6.5 + i * 7.5, -26], [14, -38]], { diep: 0.5 });
    },
    // Het rad draait en wordt door beeld.js getekend; in de keuzelijst staat het stil
    schets({ c }) {
      c.strokeStyle = "#efe6d2";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(66, -84, 54, 0, 7);
      for (let k = 0; k < 6; k++) c.moveTo(66 + Math.cos(k * 0.5236) * 54, -84 + Math.sin(k * 0.5236) * 54), c.lineTo(66 - Math.cos(k * 0.5236) * 54, -84 - Math.sin(k * 0.5236) * 54);
      c.stroke();
      ["#c23a2d", "#e6ae3c", "#3d6f94", "#5d8a4f"].forEach((kleur, i) => {
        c.fillStyle = kleur;
        for (let k = i; k < 12; k += 4) c.beginPath(), c.arc(66 + Math.cos(k * 0.5236) * 54, -80 + Math.sin(k * 0.5236) * 54, 6, 0, 7), c.fill();
      });
    },
  },

  museum: {
    naam: "Museum", breed: 136, hoog: 104,
    zoek: /museum|tentoonstelling|expo|galerie|kunst/,
    teken(p) {
      for (let i = 0; i < 3; i++) p.blok("#cfc6b6", i * 4, -4 - i * 4, 136 - i * 8, 4.4, { diep: 0.7 });
      p.blok("#e3d8c2", 14, -66, 108, 54, { diep: 1 });
      p.blok("#4a3b38", 58, -48, 20, 36, { diep: 0.4 });
      for (const x of [30, 88]) p.raam(x, -52, 14, 24, { kolommen: 2, rijen: 3, boog: 9, ervoor: true });
      for (const x of [16, 46, 80, 110]) {
        p.blok("#f3ead7", x, -64, 9, 50, { diep: 1 });
        p.blok("#f3ead7", x - 2, -66, 13, 4, { diep: 0.6 });
        p.blok("#f3ead7", x - 2, -16, 13, 4, { diep: 0.6 });
        for (const k of [2.5, 5, 7.5]) p.lijn("rgba(90,70,50,0.18)", 0.7, [[x + k - 0.4, -62], [x + k - 0.4, -17]]);
      }
      p.blok("#f3ead7", 8, -74, 120, 9, { diep: 1.1 });
      p.veel("#f3ead7", [[6, -74], [68, -100], [130, -74]], { diep: 1.2 });
      p.veel("#d5c8ae", [[24, -77], [68, -95], [112, -77]], { diep: 0, rand: 0 });
      p.blok("#c23a2d", 34, -62, 8, 30, { diep: 0.8 });
      p.blok("#2f5d5b", 94, -62, 8, 30, { diep: 0.8 });
      p.sneeuw([[8, -76], [68, -100], [128, -76]], 4.4);
    },
  },

  tent: {
    naam: "Camping", breed: 124, hoog: 84, gloei: [62, -5, 34, "#ff9a3d"],
    zoek: /kamper|camping|\btent/,
    teken(p) {
      den(p, 15, 78);
      den(p, 116, 66, "#386650");
      p.veel("#d9862f", [[10, 0], [38, -40], [60, 0]], { diep: 1.4 });
      p.veel("#b96b20", [[38, -40], [60, 0], [70, -5], [46, -40]], { diep: 0.6 });
      p.veel("#3b2a20", [[28, 0], [38, -34], [46, 0]], { diep: 0, rand: 0 });
      p.veel("#efae66", [[28, 0], [38, -34], [33, 0]], { diep: 0.4 });
      p.vorm("#4a7f86", (c) => { c.moveTo(74, 0); c.quadraticCurveTo(78, -30, 94, -30); c.quadraticCurveTo(110, -30, 114, 0); c.closePath(); }, { diep: 1.4 });
      p.vorm("#223d44", (c) => { c.moveTo(86, 0); c.quadraticCurveTo(88, -20, 94, -20); c.quadraticCurveTo(100, -20, 102, 0); c.closePath(); }, { diep: 0, rand: 0 });
      p.lijn("#5d4632", 2.6, [[55, -1], [69, -4]]);
      p.lijn("#5d4632", 2.6, [[69, -1], [55, -4]]);
      p.vorm("#f08a2c", (c) => { c.moveTo(57, -4); c.quadraticCurveTo(56, -12, 61, -18); c.quadraticCurveTo(68, -11, 67, -4); c.closePath(); }, { diep: 0, rand: 0 });
      p.vorm("#ffd86b", (c) => { c.moveTo(59.6, -4); c.quadraticCurveTo(59, -9, 62, -12); c.quadraticCurveTo(65.4, -8, 64.6, -4); c.closePath(); }, { diep: 0, rand: 0 });
      p.sneeuw([[20, -14], [38, -40], [50, -18]], 3);
    },
  },

  chalet: {
    naam: "Berghut", breed: 140, hoog: 148,
    zoek: /oostenrijk|zwitserland|\bski|snowboard|wintersport|bergen|alpen|tirol/,
    teken(p) {
      p.veel("#7d8aa3", [[0, 0], [52, -138], [70, -108], [90, -124], [140, 0]], { diep: 1.2 });
      p.veel("#f4f6fb", [[37, -100], [52, -138], [66, -114], [60, -100], [54, -108], [47, -95]], { diep: 0.3 });
      p.veel("#f4f6fb", [[80, -116], [90, -124], [101, -98], [94, -102], [88, -94]], { diep: 0.3 });
      den(p, 12, 52);
      den(p, 130, 60);
      p.blok("#d8cbb4", 34, -24, 74, 24, { diep: 1.2 });
      p.blok("#8a5a38", 32, -52, 78, 29, { diep: 0.8 });
      for (let i = 1; i < 5; i++) p.lijn("rgba(40,20,10,0.25)", 0.8, [[32, -24 - i * 5.6], [110, -24 - i * 5.6]]);
      p.veel("#5d4434", [[20, -48], [71, -84], [122, -48], [114, -45], [71, -75], [28, -45]], { diep: 1.4 });
      p.veel("#8a5a38", [[35, -50], [71, -75], [107, -50]], { diep: 0 });
      p.raam(64, -65, 14, 12);
      p.blok("#6b4329", 28, -34, 86, 3, { diep: 0.9 });
      for (let x = 30; x < 113; x += 5) p.blok("#6b4329", x, -33, 1.8, 10, { diep: 0.3 });
      p.blok("#6b4329", 28, -24, 86, 2.4, { diep: 0.6 });
      for (const x of [41, 64, 87]) p.raam(x, -48, 12, 12, { luik: null });
      p.raam(42, -18, 14, 12);
      p.raam(88, -18, 14, 12);
      deur(p, 65, 18, "#a5352b", { stoep: false, w: 12 });
      p.sneeuw([[22, -50], [71, -84], [120, -50]], 6);
    },
  },

  ijzerentoren: {
    naam: "IJzeren toren", breed: 96, hoog: 214,
    zoek: /parijs|paris|frankrijk/,
    teken(p) {
      const ijzer = "#7a5a45";
      const vak = (y1, b1, y2, b2, n) => {
        for (const k of [-1, 1]) {
          p.lijn(ijzer, 3.4, [[48 + k * b1, y1], [48 + k * b2, y2]], { diep: 0.9 });
          p.lijn(ijzer, 2.4, [[48 + k * b1 * 0.55, y1], [48 + k * b2 * 0.5, y2]]);
          for (let i = 0; i < n; i++) {
            const t = i / n;
            const u = (i + 1) / n;
            const [ya, yb] = [y1 + (y2 - y1) * t, y1 + (y2 - y1) * u];
            const [ba, bb] = [b1 + (b2 - b1) * t, b1 + (b2 - b1) * u];
            p.lijn(ijzer, 0.9, [[48 + k * ba, ya], [48 + k * bb * 0.52, yb]]);
            p.lijn(ijzer, 0.9, [[48 + k * ba * 0.54, ya], [48 + k * bb, yb]]);
          }
        }
      };
      p.vorm("rgba(0,0,0,0)", (c) => c.rect(0, 0, 1, 1), { diep: 0, rand: 0 });
      vak(0, 44, -58, 25, 4);
      p.c.strokeStyle = ijzer;
      p.c.lineWidth = 3;
      p.c.beginPath();
      p.c.arc(48, -20, 25, Math.PI * 1.06, Math.PI * 1.94);
      p.c.stroke();
      p.blok(ijzer, 19, -63, 58, 6, { diep: 1 });
      vak(-63, 21, -112, 11, 4);
      p.blok(ijzer, 34, -116, 28, 5, { diep: 1 });
      vak(-116, 9, -188, 2.4, 8);
      p.blok(ijzer, 43, -194, 10, 7, { diep: 0.7 });
      p.lijn(ijzer, 1.6, [[48, -194], [48, -210]]);
      p.vel.ramen.push({ x: 22, y: -61.6, w: 52, h: 3, kolommen: 9, rijen: 1, boog: 0, zaad: 0.1 }, { x: 36, y: -114.6, w: 24, h: 2.4, kolommen: 5, rijen: 1, boog: 0, zaad: 0.2 });
      p.sneeuw([[20, -63], [76, -63]], 3);
      p.sneeuw([[35, -116], [61, -116]], 2.6);
    },
  },

  londen: {
    naam: "Klokkentoren", breed: 82, hoog: 204,
    zoek: /londen|london|engeland|schotland|ierland|harry potter/,
    teken(p) {
      p.blok("#c9a56c", 6, -136, 42, 136, { diep: 1.6 });
      for (const x of [6, 19.4, 33, 44.4]) p.blok("#b38f58", x, -134, 3.6, 134, { diep: 0.5 });
      for (let i = 0; i < 4; i++) for (const x of [11.5, 24.8, 38]) p.raam(x, -128 + i * 32, 5.6, 20, { kolommen: 1, rijen: 3, boog: 3, kozijn: "#e6cd9d" });
      p.blok("#d8b880", 2, -168, 50, 34, { diep: 1.2 });
      p.bol("#f7f1df", 27, -151, 13.4, { diep: 0.7 });
      p.lijn("#2b2f38", 1.4, [[27, -151], [27, -160]]);
      p.lijn("#2b2f38", 1.8, [[27, -151], [33, -148]]);
      for (let i = 0; i < 12; i++) p.bol("#2b2f38", 27 + Math.sin(i * 0.5236) * 11, -151 - Math.cos(i * 0.5236) * 11, 0.8, { diep: 0, rand: 0 });
      p.vel.ramen.push({ x: 14, y: -164, w: 26, h: 26, kolommen: 1, rijen: 1, boog: 0, zacht: 0, zaad: 0 });
      p.veel("#4b5a55", [[2, -168], [27, -198], [52, -168]], { diep: 1.2 });
      p.lijn("#caa03a", 1.4, [[27, -196], [27, -206]]);
      p.sneeuw([[4, -170], [27, -198], [50, -170]], 4);
      p.blok("#c22f28", 59, -44, 21, 44, { diep: 1.2 });
      p.blok("#a82720", 57, -47, 25, 5, { diep: 0.7 });
      p.raam(62.5, -36, 14, 29, { kolommen: 3, rijen: 5, kozijn: "#c22f28" });
      p.sneeuw([[58, -47], [81, -47]], 3);
    },
  },

  wolkenkrabbers: {
    naam: "Wolkenkrabbers", breed: 132, hoog: 236,
    zoek: /new york|amerika|\busa\b|chicago|dubai|miami|los angeles/,
    teken(p) {
      const flat = (x, w, h, kleur, kol) => {
        p.blok(kleur, x, -h, w, h, { diep: 1.4 });
        const n = Math.floor((h - 26) / 13);
        for (let i = 0; i < n; i++) for (let k = 0; k < kol; k++) p.raam(x + 4 + (k * (w - 6)) / kol, -h + 8 + i * 13, (w - 6) / kol - 3, 8, { kolommen: 1, rijen: 1, kozijn: kleur });
        p.sneeuw([[x + 1, -h], [x + w - 1, -h]], 4);
      };
      flat(86, 42, 150, "#7f8fa3", 4);
      flat(4, 40, 128, "#a3705a", 4);
      flat(38, 50, 176, "#56677f", 5);
      p.blok("#56677f", 46, -192, 34, 17, { diep: 0.8 });
      p.blok("#56677f", 54, -204, 18, 13, { diep: 0.8 });
      p.lijn("#c9ced6", 2, [[63, -204], [63, -232]], { diep: 0.6 });
      p.sneeuw([[47, -192], [54, -192]], 3);
      p.sneeuw([[55, -204], [71, -204]], 3);
      // houten watertank op het dak
      p.blok("#7a5a3a", 12, -146, 15, 13, { diep: 0.8 });
      p.veel("#5d4434", [[10, -146], [19.5, -155], [29, -146]], { diep: 0.6 });
      for (const x of [13, 25]) p.lijn("#5d4434", 1.4, [[x, -133], [x, -128]]);
      p.blok("#2b3340", 56, -20, 14, 20, { diep: 0.5 });
    },
  },

  grieks: {
    naam: "Wit huis met koepel", breed: 134, hoog: 98,
    zoek: /griek|kreta|santorini|athene|rhodos|kos\b|korfoe/,
    teken(p) {
      p.vorm("#2f6db3", (c) => { c.arc(98, -54, 21, Math.PI, 0); c.closePath(); }, { diep: 1.3 });
      p.lijn(WIT, 1.6, [[98, -74], [98, -86]]);
      p.lijn(WIT, 1.6, [[94, -81.6], [102, -81.6]]);
      p.blok("#fbf9f3", 72, -55, 54, 55, { diep: 1.3 });
      p.blok("#f1ede2", 34, -74, 34, 74, { diep: 1.2 });
      p.blok("#fbf9f3", 4, -42, 52, 42, { diep: 1.3 });
      p.raam(44, -64, 12, 15, { luik: null, kozijn: "#2f6db3" });
      p.raam(12, -31, 11, 14, { kozijn: "#2f6db3" });
      p.raam(82, -44, 10, 13, { kozijn: "#2f6db3", boog: 5 });
      p.raam(105, -44, 10, 13, { kozijn: "#2f6db3", boog: 5 });
      p.blok("#2f6db3", 33, -23, 13, 23, { diep: 0.5 });
      p.blok("#2f6db3", 92, -25, 14, 25, { diep: 0.5 });
      const r = toeval("bougainville");
      for (let i = 0; i < 26; i++) p.bol(["#c4437f", "#d8659a", "#5d8a4f"][i % 3], 58 + r() * 15, -8 - r() * 36, 2.4 + r() * 2.2, { diep: 0.4, rand: 0.2 });
      p.sneeuw([[5, -42], [32, -42]], 3.6);
      p.sneeuw([[35, -74], [67, -74]], 3.6);
      p.sneeuw([[82, -67], [98, -75], [114, -67]], 3.6);
    },
  },

  blokhut: {
    naam: "Rode hut in het noorden", breed: 126, hoog: 88,
    zoek: /noorwegen|noorse|zweden|zweedse|finland|lapland|noordkaap|ijsland|denemarken|scandinavi/,
    teken(p) {
      den(p, 10, 74);
      den(p, 114, 84, "#2a5240");
      den(p, 100, 58, "#386650");
      p.blok("#9b2f28", 22, -34, 72, 34, { diep: 1.2 });
      for (let x = 28; x < 92; x += 6) p.lijn("rgba(0,0,0,0.16)", 0.8, [[x, -33], [x, 0]]);
      p.veel("#6f8a4c", [[14, -32], [26, -58], [90, -58], [102, -32]], { diep: 1.4 });
      const r = toeval("grasdak");
      for (let i = 0; i < 30; i++) { const x = 26 + r() * 64; p.lijn("#86a35c", 1, [[x, -57], [x + (r() - 0.5) * 3, -61 - r() * 4]]); }
      p.sneeuw([[25, -58], [91, -58]], 6);
      p.sneeuw([[17, -36], [99, -36]], 4);
      for (const x of [22, 91]) p.blok(WIT, x, -34, 3, 34, { diep: 0.5 });
      p.raam(32, -25, 14, 14, { kolommen: 2, rijen: 2 });
      p.raam(71, -25, 14, 14, { kolommen: 2, rijen: 2 });
      deur(p, 52, 21, "#f0e7d6", { stoep: false, w: 12 });
    },
  },

  kasteel: {
    naam: "Kasteel", breed: 148, hoog: 158,
    zoek: /kasteel|burcht|ridder|middeleeuw/,
    teken(p) {
      const muur = "#a79c8d";
      const r = toeval("kasteel");
      const kantelen = (x, w, y) => {
        const n = Math.round(w / 9);
        for (let i = 0; i < n; i += 1) if (i % 2 === 0) { p.blok(muur, x + (i * w) / n, y - 6, w / n, 7, { diep: 0.5 }); p.sneeuw([[x + (i * w) / n + 1, y - 6], [x + ((i + 1) * w) / n - 1, y - 6]], 3); }
      };
      p.blok("#978c7d", 40, -92, 70, 92, { diep: 1.3 });
      kantelen(40, 70, -92);
      p.raam(58, -80, 9, 16, { boog: 6, kolommen: 1 });
      p.raam(84, -80, 9, 16, { boog: 6, kolommen: 1 });
      p.blok(muur, 20, -54, 108, 54, { diep: 1.2 });
      p.stenen(21, -52, 106, 50, r);
      kantelen(20, 108, -54);
      for (const [x, h] of [[4, 104], [116, 118]]) {
        p.blok(muur, x, -h, 28, h, { diep: 1.5 });
        p.stenen(x + 1, -h + 2, 26, h - 4, r);
        p.blok("#8b8071", x - 2, -h - 3, 32, 6, { diep: 0.8 });
        p.veel("#5a3f4f", [[x - 3, -h - 3], [x + 14, -h - 36], [x + 31, -h - 3]], { diep: 1.1 });
        p.sneeuw([[x - 1, -h - 5], [x + 14, -h - 36], [x + 29, -h - 5]], 4);
        p.raam(x + 10, -h + 16, 8, 14, { boog: 5, kolommen: 1 });
        p.raam(x + 10, -h + 50, 8, 14, { boog: 5, kolommen: 1 });
      }
      p.vorm("#3a2c26", (c) => { c.moveTo(61, 0); c.lineTo(61, -24); c.arc(74, -24, 13, Math.PI, 0); c.lineTo(87, 0); c.closePath(); }, { diep: 0.5 });
      for (let i = 1; i < 5; i++) p.lijn("#8a7a66", 1.1, [[61 + i * 5.2, 0], [61 + i * 5.2, -34]]);
      for (let i = 1; i < 5; i++) p.lijn("#8a7a66", 1.1, [[61, -i * 7], [87, -i * 7]]);
      p.lijn("#5d4632", 1.2, [[75, -98], [75, -120]]);
      p.veel("#c23a2d", [[75, -120], [92, -115], [75, -110]], { diep: 0.6 });
    },
  },

  podium: {
    naam: "Podium", breed: 146, hoog: 112,
    zoek: /concert|festival|optreden|pinkpop|lowlands|paaspop|muziek|\bdj\b/,
    teken(p) {
      p.blok("#2a2c38", 14, -84, 118, 84, { diep: 1.2 });
      p.vorm("#c8553d", (c) => { c.moveTo(4, -76); c.quadraticCurveTo(73, -122, 142, -76); c.lineTo(134, -70); c.quadraticCurveTo(73, -108, 12, -70); c.closePath(); }, { diep: 1.5 });
      p.sneeuw([[12, -81], [44, -95], [73, -99], [102, -95], [134, -81]], 4.6);
      for (const x of [10, 130]) { p.lijn("#8c9097", 1.6, [[x, 0], [x, -74]]); p.lijn("#8c9097", 1.6, [[x + 6, 0], [x + 6, -74]]); for (let i = 0; i < 9; i++) p.lijn("#8c9097", 0.8, [[x, -i * 8], [x + 6, -(i + 1) * 8]]); }
      ["#ffd36b", "#ff7d9c", "#8fd0ff", "#b6f29a"].forEach((k, i) => {
        p.c.fillStyle = k + "55";
        p.c.beginPath();
        p.c.moveTo(36 + i * 25, -78);
        p.c.lineTo(22 + i * 25, -16);
        p.c.lineTo(50 + i * 25, -16);
        p.c.fill();
        p.bol(k, 36 + i * 25, -79, 3, { diep: 0.5 });
      });
      p.blok("#4b4d5c", 12, -16, 122, 16, { diep: 0.9 });
      for (const x of [20, 110]) for (let i = 0; i < 3; i++) { p.blok("#17181f", x, -34 - i * 13, 16, 13, { diep: 0.7 }); p.bol("#4b4d5c", x + 8, -27.5 - i * 13, 4.4, { diep: 0 }); }
      p.bol("#b9b2a6", 73, -25, 8, { diep: 0.7 });
      p.bol("#c23a2d", 62, -22, 5, { diep: 0.5 });
      p.bol("#c23a2d", 85, -22, 5, { diep: 0.5 });
      p.lijn("#caa03a", 1.2, [[54, -16], [54, -36]]);
      p.lijn("#caa03a", 2, [[50, -36], [58, -37]]);
      p.lijn("#8c9097", 1.2, [[98, -16], [98, -34], [94, -37]]);
      p.vel.ramen.push({ x: 26, y: -78, w: 94, h: 60, kolommen: 1, rijen: 1, boog: 0, zacht: 0.12, zaad: 0.02 });
    },
  },

  sporthal: {
    naam: "Sporthal", breed: 146, hoog: 86,
    zoek: /sport|volleybal|korfbal|voetbal|padel|tennis|klimmen|boulder|bowlen|schaatsen/,
    teken(p) {
      p.vorm("#4f6b8c", (c) => { c.moveTo(-2, -50); c.quadraticCurveTo(58, -86, 118, -50); c.closePath(); }, { diep: 1.4 });
      p.sneeuw([[6, -55], [32, -66], [58, -70], [84, -66], [110, -55]], 5);
      p.blok("#e4ddcc", 2, -51, 112, 51, { diep: 1.2 });
      p.blok("#d8762f", 2, -51, 112, 9, { diep: 0, rand: 0.2 });
      p.tekst("SPORTHAL", 58, -44, { maat: 7.4, dik: 800 });
      for (let i = 0; i < 5; i++) p.raam(9 + i * 14, -37, 11, 12, { kolommen: 1, rijen: 1 });
      p.blok("#40464f", 82, -32, 26, 32, { diep: 0.6 });
      p.raam(84, -29, 10.4, 29, { kolommen: 1, rijen: 1, kozijn: "#40464f" });
      p.raam(96, -29, 10.4, 29, { kolommen: 1, rijen: 1, kozijn: "#40464f" });
      // korf op een paal
      p.lijn("#8c9097", 2, [[134, 0], [134, -62]], { diep: 0.6 });
      p.veel("#e6b93c", [[125, -60], [143, -60], [141, -49], [127, -49]], { diep: 0.8 });
      p.lijn("#b98a22", 0.8, [[126, -56], [142, -56]]);
      p.lijn("#b98a22", 0.8, [[126.6, -52.6], [141.4, -52.6]]);
      p.bol("#e4853a", 126, -4.6, 4.6, { diep: 0.7 });
    },
  },

  zwembad: {
    naam: "Zwembad", breed: 138, hoog: 92,
    zoek: /zwem|sauna|wellness|thermen|\bspa\b/,
    teken(p) {
      // glijbaan
      p.lijn("#8c9097", 2, [[116, 0], [116, -76]]);
      p.lijn("#8c9097", 2, [[130, 0], [130, -76]]);
      for (let i = 1; i < 9; i++) p.lijn("#8c9097", 1, [[116, -i * 8], [130, -i * 8]]);
      p.blok("#e6b93c", 112, -82, 22, 6, { diep: 0.7 });
      p.c.lineCap = "round";
      for (const [k, d] of [["#b8443a", 11], ["#e2685a", 7]]) {
        p.c.strokeStyle = k;
        p.c.lineWidth = d;
        p.c.beginPath();
        p.c.moveTo(114, -76);
        p.c.bezierCurveTo(82, -76, 132, -48, 100, -44);
        p.c.bezierCurveTo(78, -42, 112, -20, 90, -14);
        p.c.stroke();
      }
      p.blok("#dfe9ea", 0, -46, 88, 46, { diep: 1.3 });
      p.blok("#3f8fa3", -2, -52, 92, 8, { diep: 0.8 });
      p.sneeuw([[-1, -52], [89, -52]], 4);
      p.tekst("ZWEMBAD", 44, -45.8, { maat: 6.4, dik: 800 });
      p.raam(6, -38, 52, 24, { kolommen: 5, rijen: 1, glas: "#6fb4c4" });
      deur(p, 66, 24, "#3f8fa3", { stoep: false, w: 14 });
      p.vorm("#58a9bd", (c) => c.ellipse(100, -2, 34, 6, 0, Math.PI, 0), { diep: 0.7 });
    },
  },

  dierentuin: {
    naam: "Dierentuin", breed: 144, hoog: 132,
    zoek: /dieren|\bzoo\b|artis|blijdorp|aquarium|safari|olifant/,
    teken(p) {
      // giraffe kijkt over de poort
      p.lijn("#dba94f", 9, [[104, 0], [98, -56], [92, -100]], { diep: 1 });
      const r = toeval("giraffe");
      for (let i = 0; i < 15; i++) { const t = r(); p.blok("#9a6230", 101 - t * 9 + (r() - 0.5) * 4 - 1.6, -6 - t * 92, 3.6, 4.4, { diep: 0, rand: 0, rond: 1 }); }
      p.vorm("#dba94f", (c) => { c.moveTo(97, -108); c.quadraticCurveTo(88, -112, 74, -102); c.quadraticCurveTo(73, -96, 80, -96); c.quadraticCurveTo(90, -94, 98, -98); c.closePath(); }, { diep: 1 });
      for (const x of [90, 95]) { p.lijn("#9a6230", 1.6, [[x, -107], [x - 1, -115]]); p.bol("#6b4322", x - 1, -115.6, 1.8, { diep: 0.3 }); }
      p.bol("#2a2018", 87, -104, 1.3, { diep: 0, rand: 0 });
      p.veel("#c98f3c", [[97, -107], [105, -111], [100, -102]], { diep: 0.4 });
      // palm en poort
      p.lijn("#7a5a3a", 3.6, [[20, 0], [23, -40], [19, -66]], { diep: 0.7 });
      for (const [dx, dy] of [[-20, 6], [-15, -8], [0, -13], [15, -8], [20, 6]]) p.vorm("#4c7f4c", (c) => { c.moveTo(19, -66); c.quadraticCurveTo(19 + dx * 0.6, -72 + dy, 19 + dx, -62 + dy); c.quadraticCurveTo(19 + dx * 0.5, -66 + dy * 0.6, 19, -66); }, { diep: 0.7 });
      for (const x of [6, 124]) { p.blok("#8b8071", x, -44, 15, 44, { diep: 1.2 }); p.blok("#a79c8d", x - 2, -48, 19, 6, { diep: 0.7 }); p.sneeuw([[x - 1, -48], [x + 16, -48]], 3.4); }
      p.vorm("#3c6b45", (c) => { c.moveTo(12, -46); c.quadraticCurveTo(72, -82, 132, -46); c.lineTo(132, -34); c.quadraticCurveTo(72, -68, 12, -34); c.closePath(); }, { diep: 1.2 });
      p.tekst("DIERENTUIN", 72, -55, { maat: 10, dik: 800, kleur: "#f7efda" });
      for (let x = 24; x < 122; x += 7) p.lijn("#2b3a30", 1.6, [[x, 0], [x, -28]]);
      p.lijn("#2b3a30", 1.8, [[21, -26], [123, -26]]);
    },
  },

  circuit: {
    naam: "Circuit", breed: 150, hoog: 98,
    zoek: /race|circuit|zandvoort|\bkart|n[uü]rburgring|francorchamps|formule|oldtimer|automeeting/,
    teken(p) {
      p.blok("#d9d7d0", 6, -42, 92, 42, { diep: 1.3 });
      p.blok("#40464f", 4, -48, 96, 8, { diep: 0.8 });
      p.sneeuw([[5, -48], [99, -48]], 4);
      for (let i = 0; i < 3; i++) { p.blok("#2b3038", 12 + i * 29, -30, 23, 30, { diep: 0.6 }); p.tekst(["9", "2", "4"][i], 23.5 + i * 29, -33, { maat: 7, kleur: "#c23a2d", dik: 800 }); p.vel.ramen.push({ x: 12 + i * 29, y: -30, w: 23, h: 30, kolommen: 1, rijen: 1, boog: 0, zacht: 0.6, zaad: 0.1 * i }); }
      p.blok("#a5b4bd", 10, -68, 84, 20, { diep: 0.9 });
      p.raam(14, -64, 76, 12, { kolommen: 7, rijen: 1 });
      // finishboog met blokjesvlag
      for (const x of [106, 142]) p.blok("#c23a2d", x, -84, 4.6, 84, { diep: 0.9 });
      for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) p.blok((i + k) % 2 ? "#1d1f26" : "#f5f2ea", 105 + i * 4.3, -92 + k * 4.3, 4.4, 4.4, { diep: 0, rand: 0 });
      p.blok("rgba(0,0,0,0)", 105, -92, 43, 13, { diep: 0, rand: 0.4 });
      for (let i = 0; i < 4; i++) p.blok(i % 2 ? WIT : "#c23a2d", 106 + i * 10, -5, 10, 5, { diep: 0.4 });
    },
  },

  markt: {
    naam: "Markt", breed: 142, hoog: 58,
    zoek: /markt|shoppen|winkelen|outlet|\bstad\b/,
    teken(p) {
      [["#c23a2d", 0], ["#3c6b45", 48], ["#3d5f94", 96]].forEach(([kleur, x], n) => {
        for (const k of [2, 40]) p.lijn("#8c9097", 1.6, [[x + k, 0], [x + k, -40]]);
        for (let i = 0; i < 6; i++) p.vorm(i % 2 ? WIT : kleur, (c) => { const a = x - 1 + i * 7.4; c.moveTo(a + 1.4, -50); c.lineTo(a + 7, -50); c.lineTo(a + 7.4, -36); c.arc(a + 3.7, -36, 3.7, 0, Math.PI); c.closePath(); }, { diep: 0.7, rand: 0.2 });
        p.sneeuw([[x + 1, -50], [x + 43, -50]], 3.6);
        p.blok("#9b7755", x + 1, -19, 42, 4, { diep: 0.7 });
        p.blok("#7a5a3a", x + 3, -15, 38, 15, { diep: 0.4 });
        const r = toeval(`kraam-${n}`);
        for (let i = 0; i < 12; i++) p.bol([["#e0a52c", "#d06a2c", "#c23a2d"], ["#e8c46a", "#f0dba0", "#d9a94a"], ["#d8659a", "#f2c14a", "#e8e2ef"]][n][i % 3], x + 5 + (i % 6) * 6.6 + r(), -21.4 - Math.floor(i / 6) * 4.6, 2.9, { diep: 0.4 });
        p.vel.ramen.push({ x: x + 2, y: -36, w: 40, h: 16, kolommen: 1, rijen: 1, boog: 0, zacht: 0.3, zaad: 0.04 });
      });
    },
  },
};

const BESTAAND = {
  pagode: ["Pagode", /japan|tokyo|kyoto|osaka|china|zuid-korea/],
  italie: ["Scheve toren met trattoria", /itali|rome\b|pisa|toscane|veneti|napels|milaan|gardameer/],
  bungalow: ["Vakantiehuisje", /center ?parcs|landal|huisje|bungalow|weekend|roompot/],
  brouwerij: ["Brouwerij", /brouw/],
  blokken: ["Huis van blokjes", /minecraft|gamen|playstation|\bgame|xbox|nintendo/],
  bioscoop: ["Bioscoop", /film|kijken|bios|gentlemen|serie/],
  cafe: ["Café", /drink|caf[eé]|kroeg|borrel|eten\b|restaurant|sushi|pannenkoek/],
  vuurtoren: ["Vuurtoren", /\bzee|strand|eiland|texel|domburg|renesse|terschelling|vlieland|ameland|zeeland/],
};

/** Alle gebouwen voor plannen: sleutel → { naam, breed, hoog, zoek, teken, soort?, gloei?, leef?, achter? }. */
export const PLEKGEBOUWEN = {
  ...PLEKKEN_ERBIJ,
  ...GEDAAN_ERBIJ,
  ...HUIZEN_ERBIJ,
  ...PLANNEN_ERBIJ,
  ...NIEUW,
  ...Object.fromEntries(Object.entries(BESTAAND).map(([k, [naam, zoek]]) => [k, { naam, zoek, ...PLEK_MAAT[k], teken: PLEK_TEKENING[k] }])),
};
// Wat het meest zegt over een plan gaat voor: een biermuseum is eerder een brouwerij dan een museum
const VOLGORDE = ["ophalen", "motorpak", "ballet", "kostuumfilm", "kookwinkel", "tafel", "heer", "bierpul", "brouwerij", "curry", "sushi", "katten", "karaoke", "pool", "bowling", "steentjes", "italiereis", "japan", "noorwegen", "rotterdam", "vakantiepark", "pizza", "pannenkoek", "ijs", "boeken", "sterrenwacht", "rageroom", "kerstshow", "tanken", "escaperoom", "camera", "carrotcake", "platenzaak", "theater", "popcorn", "blokken", "podium", "bioscoop", "reuzenrad", "dierentuin", "plantenkas", "circuit", "tent", "kasteel", "museum", "chalet", "blokhut", "ijzerentoren", "londen", "wolkenkrabbers", "grieks", "italie", "pagode", "sporthal", "zwembad", "hotel", "bungalow", "vuurtoren", "feest", "cafe", "markt"];

/** Welk gebouw hoort bij dit plan? Zelf gekozen gaat voor; anders past de naam; anders een gewoon huis. */
export function gebouwVoor(plek) {
  if (plek.gebouw === "huis" || PLEKGEBOUWEN[plek.gebouw]) return plek.gebouw;
  const naam = String(plek.naam || "").toLowerCase();
  return VOLGORDE.find((k) => PLEKGEBOUWEN[k].zoek.test(naam)) || "huis";
}
