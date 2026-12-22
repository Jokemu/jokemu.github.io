// De moederkip achter de rode knop: van papier, met poten, en ze kijkt over de daken.

import { klem, toeval, tussen } from "./papier.js?v=2";

const VEER = "#f7efdc";
const VEER2 = "#eadfc4";
const VEER3 = "#d9c9a6";
const ROOD = "#c8372c";
const POOT = "#e39a2f";

const LIJF = { breed: 262, hoog: 176 };
const KOP = { breed: 116, hoog: 152 };

function lijf(p) {
  // Staart: brede veren die uitwaaieren
  [[8, -164, 52, -70, VEER3], [22, -174, 62, -64, VEER2], [44, -170, 74, -62, VEER3], [0, -138, 46, -60, VEER2], [6, -108, 48, -46, VEER]].forEach(([x, y, bx, by, kleur]) =>
    p.vorm(kleur, (c) => {
      c.moveTo(bx + 24, by + 14);
      c.quadraticCurveTo(x - 10, y + 44, x + 2, y + 6);
      c.quadraticCurveTo(x + 10, y - 8, x + 20, y + 6);
      c.quadraticCurveTo(x + 30, y + 46, bx + 44, by - 14);
      c.closePath();
    }, { diep: 1.2 }));
  // Romp: rond van onderen, borst vooruit
  p.vorm(VEER, (c) => {
    c.moveTo(38, -84);
    c.bezierCurveTo(60, -112, 116, -104, 156, -118);
    c.bezierCurveTo(196, -134, 236, -132, 246, -98);
    c.bezierCurveTo(258, -52, 222, -8, 146, -4);
    c.bezierCurveTo(80, 0, 34, -26, 38, -84);
  }, { diep: 1.6 });
  // Broek: pluizig randje onderaan
  p.vorm(VEER2, (c) => {
    c.moveTo(86, -26);
    for (let i = 0; i < 8; i++) c.quadraticCurveTo(92 + i * 14, 2 + (i % 2) * 3, 100 + i * 14, -20);
    c.quadraticCurveTo(150, -40, 86, -26);
  }, { diep: 0.7 });
  // Borstveren als dakpannen
  const r = toeval("borst");
  for (let rij = 0; rij < 4; rij++)
    for (let k = 0; k < 4 - (rij % 2); k++) {
      const [x, y] = [196 + k * 13 - rij * 5 + (rij % 2) * 6, -96 + rij * 17 + k * 3];
      p.vorm(rij % 2 ? VEER2 : "#f1e7cf", (c) => { c.moveTo(x - 7, y - 6); c.quadraticCurveTo(x - 6 + r() * 2, y + 7, x, y + 9); c.quadraticCurveTo(x + 7, y + 6, x + 7, y - 6); c.closePath(); }, { diep: 0.35 });
    }
  // Vleugel in drie lagen
  [[62, -92, 124, 70, VEER3], [70, -96, 108, 56, VEER2], [82, -98, 84, 42, "#f3ead3"]].forEach(([x, y, w, h, kleur]) =>
    p.vorm(kleur, (c) => {
      c.moveTo(x + w, y + 10);
      c.quadraticCurveTo(x + w * 0.62, y - 14, x + w * 0.2, y + 4);
      const n = 4;
      for (let i = 0; i < n; i++) {
        const t = (i + 1) / n;
        c.quadraticCurveTo(x - 12 + i * w * 0.14, y + h * (0.42 + t * 0.5), x + w * (0.06 + t * 0.62), y + h * (0.6 + t * 0.34));
      }
      c.quadraticCurveTo(x + w * 1.04, y + h * 0.7, x + w, y + 10);
    }, { diep: 0.9 }));
}

function kop(p) {
  // Kam
  p.vorm(ROOD, (c) => {
    c.moveTo(34, -112);
    c.quadraticCurveTo(20, -134, 34, -138);
    c.quadraticCurveTo(42, -138, 45, -126);
    c.quadraticCurveTo(44, -150, 57, -150);
    c.quadraticCurveTo(68, -149, 67, -128);
    c.quadraticCurveTo(74, -142, 84, -136);
    c.quadraticCurveTo(92, -128, 78, -108);
    c.closePath();
  }, { diep: 0.9 });
  // Hals en kop uit één stuk, met een kraag van veren
  p.vorm(VEER, (c) => {
    c.moveTo(2, 0);
    c.quadraticCurveTo(18, -52, 26, -92);
    c.bezierCurveTo(30, -124, 88, -128, 92, -88);
    c.bezierCurveTo(94, -66, 82, -58, 80, -46);
    c.quadraticCurveTo(80, -22, 92, 4);
    c.closePath();
  }, { diep: 1.2 });
  for (let rij = 0; rij < 3; rij++)
    for (let k = 0; k < 5 + rij; k++) {
      const [x, y] = [20 - rij * 6 + k * 13, -36 + rij * 14];
      p.vorm(rij % 2 ? VEER2 : "#f1e7cf", (c) => { c.moveTo(x - 6, y - 8); c.lineTo(x + 1, y + 12); c.lineTo(x + 8, y - 8); c.closePath(); }, { diep: 0.35 });
    }
  // Lel, snavel, wang
  p.vorm(ROOD, (c) => { c.moveTo(78, -72); c.quadraticCurveTo(70, -48, 80, -44); c.quadraticCurveTo(92, -48, 88, -72); c.closePath(); }, { diep: 0.8 });
  p.vorm("#cf8526", (c) => { c.moveTo(86, -84); c.lineTo(110, -76); c.quadraticCurveTo(98, -68, 86, -70); c.closePath(); }, { diep: 0.6 });
  p.vorm("#efae3f", (c) => { c.moveTo(84, -96); c.quadraticCurveTo(102, -94, 113, -78); c.quadraticCurveTo(98, -80, 84, -78); c.closePath(); }, { diep: 0.6 });
  p.bol("#efc7ae", 60, -72, 7.5, { diep: 0, rand: 0 });
}

/** Eén poot: `fase` 0..1 is een hele stap. `heupY` is hoe hoog hij aan het lijf zit. */
function poot(c, kleur, x, heupY, fase) {
  const zwaait = fase < 0.5;
  const q = zwaait ? fase / 0.5 : (fase - 0.5) / 0.5;
  const dx = zwaait ? tussen(-30, 30, q * q * (3 - 2 * q)) : tussen(30, -30, q);
  const op = zwaait ? Math.sin(q * Math.PI) * 20 : 0;
  const [vx, vy] = [x + dx, -op];
  const [kx, ky] = [x + dx * 0.36 + 10, heupY * 0.5 - op * 0.45];
  c.strokeStyle = c.fillStyle = kleur;
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(x, heupY);
  c.lineTo(kx, ky);
  c.lineTo(vx, vy - 4);
  c.stroke();
  c.lineWidth = 6;
  c.beginPath();
  const krul = zwaait ? Math.sin(q * Math.PI) * 8 : 0;
  for (const [tx, ty] of [[26, 0], [18, 5], [-14, 1]]) c.moveTo(vx, vy - 4), c.lineTo(vx + tx, vy + ty - 2 + krul);
  c.stroke();
}

const zacht = (t) => t * t * (3 - 2 * t);

/** Waar is ze, en wat doet ze? Ze loopt binnen, blijft staan, kijkt rond, en loopt door. */
function stand(t, beeld) {
  const halte = beeld.links + beeld.breed * 0.44;
  const [van, naar] = [beeld.links - 260, beeld.links + beeld.breed + 260];
  if (t < 0.36) return { x: tussen(van, halte, t / 0.36), loopt: 1 };
  if (t < 0.68) return { x: halte, loopt: 0, kijk: (t - 0.36) / 0.32 };
  return { x: tussen(halte, naar, (t - 0.68) / 0.32), loopt: 1 };
}

export function tekenMoederkip(c, t, beeld) {
  const { x, loopt, kijk } = stand(t, beeld);
  const stap = loopt ? (x / 96) % 1 : 0;
  const fase = ((stap % 1) + 1) % 1;
  const deint = loopt ? Math.abs(Math.sin(fase * Math.PI * 2)) * 7 : 0;
  const heup = -96;
  // Rondkijken: buigt over de daken, kijkt, en gaat weer rechtop
  const buk = kijk == null ? 0 : zacht(klem(Math.min(kijk, 1 - kijk) / 0.22));
  // Kippen houden hun kop stil en trekken hem dan ineens bij
  const kopstoot = loopt ? Math.sin(fase * Math.PI * 4) * 7 : 0;

  c.save();
  c.translate(x, 24);
  poot(c, beeld.inLicht("#c27f22"), 18, heup - 8, (fase + 0.5) % 1);
  beeld.zetPlaat("moeder-lijf", LIJF, lijf, -LIJF.breed / 2 - 6, heup + 26 - deint);
  poot(c, beeld.inLicht(POOT), -4, heup + 4, fase);

  c.translate(LIJF.breed / 2 - 92 + kopstoot * 0.6, heup - 62 - deint + buk * 16);
  c.rotate(buk * 0.3 + (kijk == null ? 0 : Math.sin(kijk * 19) * 0.05 * buk));
  beeld.zetPlaat("moeder-kop", KOP, kop, 0, 0);
  // Oog
  const knipper = kijk != null && [0.34, 0.4, 0.72].some((k) => Math.abs(kijk - k) < 0.018);
  c.fillStyle = beeld.inLicht("#fffaf0");
  c.beginPath();
  c.arc(68, -94, 9.6, 0, 7);
  c.fill();
  c.strokeStyle = beeld.inLicht("#d9b46a");
  c.lineWidth = 1.6;
  c.stroke();
  if (knipper) {
    c.fillStyle = beeld.inLicht(VEER2);
    c.beginPath();
    c.arc(68, -94, 10.2, 0, 7);
    c.fill();
    c.strokeStyle = beeld.inLicht("#5a4630");
    c.lineWidth = 2;
    c.beginPath();
    c.arc(68, -97, 8, 0.4, Math.PI - 0.4);
    c.stroke();
  } else {
    const [px, py] = kijk == null ? [2.6, 0] : [Math.sin(kijk * 12) * 4.2, 3 * buk];
    c.fillStyle = "#1c1814";
    c.beginPath();
    c.arc(68 + px, -94 + py, 5.4, 0, 7);
    c.fill();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(70 + px, -96 + py, 1.8, 0, 7);
    c.fill();
  }
  c.restore();
}

/** Bij elke stap dreunt het een beetje. */
export const dreun = (t, beeld) => {
  const { x, loopt } = stand(t, beeld);
  return loopt && x > beeld.links - 60 && x < beeld.links + beeld.breed + 60 ? Math.max(0, Math.cos((x / 48) * Math.PI * 2)) ** 8 * 3.2 : 0;
};

/** De kuikens springen op zodra ze haar zien. */
export const blijeKuikens = (item, t) =>
  item.soort === "kuiken" && t > 0.4 && t < 0.72 ? { y: -Math.abs(Math.sin(t * 90 + item.nummer * 1.3)) * 13 } : null;
