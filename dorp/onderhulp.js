// Gereedschap voor onder de grond: aarde, uitgehakte holtes, een ladder, gloed en kleine bewegende dingen.
// Maten als in papier.js: de onderkant van een laag is y = 0, omhoog is negatief. Een tafereel is 200 breed.

import { klem, meng, toeval } from "./papier.js?v=3";

export const ROND = Math.PI * 2;
/** Zoveel aarde zit er tussen twee holtes. Daar staat de naam van de laag op. */
export const BAND = 50;

export const vlak = (c, kleur, pad) => {
  c.fillStyle = kleur;
  c.beginPath();
  pad(c);
  c.fill();
};
export const streep = (c, kleur, dik, ...punten) => {
  c.strokeStyle = kleur;
  c.lineWidth = dik;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
export function verloop(c, van, tot, ...kleuren) {
  const g = c.createLinearGradient(...van, ...tot);
  kleuren.forEach((k, i) => g.addColorStop(i / (kleuren.length - 1), k));
  return g;
}
/** Een zachte lichtvlek. `kleur` als "255,220,150". */
export function gloed(c, x, y, r, kleur, sterk) {
  if (sterk <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${kleur},${sterk})`);
  g.addColorStop(0.45, `rgba(${kleur},${sterk * 0.38})`);
  g.addColorStop(1, `rgba(${kleur},0)`);
  c.save();
  c.globalCompositeOperation = "lighter";
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
export const flakker = (t, los = 0) => 0.86 + 0.14 * Math.sin(t / 170 + los * 9) * Math.sin(t / 73 + los * 4);

/** Een kaarsvlam op (x, y), met zijn licht. */
export function vlam(c, t, x, y, { maat = 1, licht = 26, los = 0 } = {}) {
  const f = flakker(t, los);
  gloed(c, x, y - 2 * maat, licht * maat, "255,190,95", 0.5 * f);
  const wieg = Math.sin(t / 260 + los * 7) * 0.5 * maat;
  vlak(c, "#ff9d3c", (q) => { q.moveTo(x - 1.3 * maat, y); q.quadraticCurveTo(x - 1.7 * maat, y - 2.4 * maat, x + wieg, y - 5.4 * maat * f); q.quadraticCurveTo(x + 1.7 * maat, y - 2.4 * maat, x + 1.3 * maat, y); q.closePath(); });
  vlak(c, "#fff0b8", (q) => { q.moveTo(x - 0.7 * maat, y); q.quadraticCurveTo(x - 0.8 * maat, y - 1.6 * maat, x + wieg * 0.5, y - 3 * maat * f); q.quadraticCurveTo(x + 0.8 * maat, y - 1.6 * maat, x + 0.7 * maat, y); q.closePath(); });
}

/** Zzz, omhoog vanaf (x, y). */
export function snurk(c, t, x, y, kleur = "255,255,255") {
  c.textAlign = "center";
  for (let i = 0; i < 3; i++) {
    const v = (t / 3600 + i / 3) % 1;
    c.fillStyle = `rgba(${kleur},${Math.sin(v * Math.PI) * 0.85})`;
    c.font = `700 ${3.4 + v * 4}px Overpass, Arial, sans-serif`;
    c.fillText("z", x + v * 9 + Math.sin(v * 7) * 1.5, y - v * 18);
  }
}

/** Een holte: je kijkt door een gat in het papier naar wat erachter zit. */
export function hol(p, pad, vul, { diep = 1, rand = 0.16 } = {}) {
  const { c, res } = p;
  c.save();
  c.beginPath();
  pad(c);
  c.fillStyle = vul;
  c.fill();
  c.clip();
  c.shadowColor = "rgba(8, 5, 18, 0.72)";
  c.shadowBlur = 9 * diep * res;
  c.shadowOffsetX = 1.4 * diep * res;
  c.shadowOffsetY = 3.4 * diep * res;
  c.beginPath();
  c.rect(-420, -340, 1040, 400); // groot genoeg voor een breed scherm, maar niet groter: een schaduw kost tijd
  pad(c);
  c.fillStyle = "#000";
  c.fill("evenodd");
  c.restore();
  // De snijrand vangt onderaan een beetje licht
  c.save();
  c.beginPath();
  pad(c);
  c.strokeStyle = `rgba(255, 236, 205, ${rand})`;
  c.lineWidth = 0.8;
  c.stroke();
  c.restore();
}

/** Een onregelmatige holte tussen links, rechts, boven en onder. */
export function grot(x0, x1, y0, y1, zaad, ruw = 5) {
  const r = toeval(`grot-${zaad}`);
  const punten = [];
  const lijn = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const t = i / n; punten.push([ax + (bx - ax) * t + (r() - 0.5) * ruw, ay + (by - ay) * t + (r() - 0.5) * ruw]); } };
  const h = Math.min(16, (y1 - y0) / 3);
  lijn(x0 + h, y0, x1 - h, y0, 7);
  lijn(x1 - h * 0.3, y0 + h * 0.3, x1, y1 - 6, 4);
  punten.push([x1 - 3, y1], [x0 + 3, y1]);
  lijn(x0, y1 - 6, x0 + h * 0.3, y0 + h * 0.3, 4);
  return (c) => {
    const [a, b] = [punten.at(-1), punten[0]];
    c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    punten.forEach((q, i) => { const n = punten[(i + 1) % punten.length]; c.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); });
    c.closePath();
  };
}

/** De aarde zelf, van rand tot rand: gescheurde stroken papier met stenen en worteltjes erin. */
export function aarde(p, { L, R, H, kleur, boven, zaad, stenen = 1, diepte = 0 }) {
  const { c } = p;
  const r = toeval(`aarde-${zaad}`);
  c.fillStyle = kleur;
  c.fillRect(L, -H, R - L, H);
  const golf = (y, hoog, stap) => {
    const punten = [];
    for (let x = L - 10; x <= R + stap; x += stap) punten.push([x, y + (r() - 0.5) * hoog]);
    return punten;
  };
  const strook = (tint, y, hoog) => {
    const lijn = golf(y, hoog, 17);
    p.vorm(tint, (q) => {
      q.moveTo(L - 12, 40);
      q.lineTo(L - 12, y);
      lijn.forEach((a, i) => { const b = lijn[i + 1] || a; q.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); });
      q.lineTo(R + 40, 40);
      q.closePath();
    }, { diep: 1.5, rand: 0.09 });
  };
  strook(meng(kleur, "#ffe9c8", 0.07), -H * 0.8, 7);
  strook(meng(kleur, "#1a1020", 0.1), -H * 0.5, 9);
  strook(meng(kleur, "#ffe9c8", 0.03), -H * 0.22, 7);
  // De laag erboven steekt er met een gescheurde rand overheen
  if (boven) {
    const rand = golf(-H + 7, 6, 13);
    p.vorm(boven, (q) => {
      q.moveTo(R + 40, -H - 30);
      q.lineTo(L - 12, -H - 30);
      q.lineTo(L - 12, -H + 7);
      rand.forEach((a, i) => { const b = rand[i + 1] || a; q.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); });
      q.closePath();
    }, { diep: 1.6, rand: 0.1 });
  }
  const aantal = ((R - L) * H) / 900 * stenen;
  for (let i = 0; i < aantal; i++) {
    const [x, y, m, h] = [L + r() * (R - L), -H + 14 + r() * (H - 18), 1.2 + r() * r() * 5, r() * 3];
    const tint = meng(kleur, r() < 0.55 ? "#efe2cc" : "#120c18", 0.16 + r() * 0.16);
    p.vorm(tint, (q) => { q.ellipse(x, y, m * 1.3, m, h, 0, ROND); }, { diep: 0.35, rand: 0.12 });
  }
  if (diepte < 3)
    for (let i = 0; i < ((R - L) / 60) * (3 - diepte); i++) {
      const [x, y] = [L + r() * (R - L), -H + 8 + r() * 20];
      p.lijn(meng(kleur, "#e8cfa4", 0.4), 0.7, [[x, y], [x + (r() - 0.5) * 9, y + 7], [x + (r() - 0.5) * 16, y + 15]], { diep: 0.2 });
    }
}

export const LADDER = { x: 172, b: 15 };

/** Het gat waar de ladder doorheen gaat, van de laag erboven tot in de holte. */
export function doorgang(p, H, tot) {
  hol(p, (c) => c.rect(LADDER.x - 3, -H - 20, LADDER.b + 6, H + 20 + tot), "#1d1418", { diep: 0.8, rand: 0.1 });
}
export function ladder(p, van, tot) {
  const { x, b } = LADDER;
  for (let y = Math.ceil((van + 4) / 7.5) * 7.5; y < tot - 2; y += 7.5) p.blok("#a97c4e", x + 0.6, y, b - 1.2, 1.8, { diep: 0.5 });
  for (const lx of [x, x + b - 2.2]) p.blok("#c0905c", lx, van, 2.2, tot - van, { diep: 0.7 });
}

/** Een bordje op een paaltje of aan de muur. */
export function bordje(p, x, y, b, tekst, { maat = 5, kleur = "#f4ead2", inkt = "#3a2a20", paal = 0, scheef = 0 } = {}) {
  const regels = [].concat(tekst);
  const h = regels.length * (maat + 1.4) + 3.4;
  p.c.save();
  p.c.translate(x + b / 2, y);
  p.c.rotate(scheef);
  if (paal) p.blok("#8a6442", -1.2, 0, 2.4, paal, { diep: 0.4 });
  p.blok(kleur, -b / 2, -h, b, h, { rond: 0.8, diep: 0.7 });
  regels.forEach((r, i) => p.tekst(r, 0, -h + 1.2 + (i + 1) * (maat + 1.2), { maat, kleur: inkt, dik: 800, breed: b - 3 }));
  p.c.restore();
}

export { klem, meng, toeval };
