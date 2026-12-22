// De Elfstedentocht: het water vriest dicht en er komt een sliert schaatsers langs.

import { klem, toeval } from "./papier.js?v=2";

const zacht = (t) => t * t * (3 - 2 * t);
const JASSEN = ["#2f5f9e", "#c23a2d", "#3f7a55", "#e08a2c", "#5d4a86", "#2d3340", "#b83f6c"];
const AANTAL = 15;

/** Hoe hard het vriest: 0 = open water, 1 = dicht. */
export const ijsdikte = (t) => zacht(klem(Math.min(t / 0.11, (1 - t) / 0.08)));

/** Een schaatser, `fase` loopt door. Voeten op y = 0, kijkt naar rechts. */
function schaatser(c, licht, jas, muts, nummer, fase) {
  const slag = Math.sin(fase);
  c.lineCap = c.lineJoin = "round";
  const lijn = (kleur, dik, punten) => {
    c.strokeStyle = licht(kleur);
    c.lineWidth = dik;
    c.beginPath();
    punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };
  // Achterste been zet af, voorste glijdt
  const af = Math.max(0, slag);
  const af2 = Math.max(0, -slag);
  for (const [a, dx, kleur] of [[af2, 1.2, "#1b1e28"], [af, 0, "#262a37"]]) {
    const [vx, vy] = [dx + 1 - a * 9, -a * 2.4];
    lijn(kleur, 2.7, [[-1, -10], [3.4 - a * 3, -5.6], [vx, vy - 1]]);
    lijn("#c9d2dc", 0.9, [[vx - 2.4, vy], [vx + 4, vy]]);
  }
  // Romp diep voorover, arm op de rug
  lijn(jas, 6, [[-1.4, -11.4], [6, -15.6]]);
  c.fillStyle = "rgba(255,255,255,0.92)";
  c.save();
  c.translate(1.6, -14.6);
  c.rotate(-0.5);
  c.fillRect(-2, -1.8, 4.4, 3.4);
  c.fillStyle = "#22242b";
  c.font = "700 2.8px Overpass, sans-serif";
  c.textAlign = "center";
  c.fillText(nummer, 0.2, 0.9);
  c.textAlign = "start";
  c.restore();
  lijn(jas, 2.3, [[5, -15.4], [5 + slag * 4.6, -10.6], [6 + slag * 8, -8.6]]);
  lijn(jas, 2.1, [[4, -16.2], [-0.6, -16.4]]);
  c.fillStyle = licht("#e8bd9b");
  c.beginPath();
  c.arc(9.4, -18.4, 2.7, 0, 7);
  c.fill();
  c.fillStyle = licht(muts);
  c.beginPath();
  c.arc(9.2, -19, 2.9, Math.PI * 0.86, Math.PI * 1.98);
  c.fill();
  c.beginPath();
  c.arc(7.2, -21.6, 1.1, 0, 7);
  c.fill();
}

function koekEnZopie(c, licht, t) {
  c.fillStyle = licht("#7a5638");
  c.fillRect(-20, -15, 40, 15);
  c.fillStyle = licht("#8f6847");
  for (let i = 0; i < 5; i++) c.fillRect(-19 + i * 8, -14, 6.8, 13);
  c.fillStyle = licht("#5d4632");
  c.fillRect(-20, -34, 2, 20);
  c.fillRect(18, -34, 2, 20);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = licht(i % 2 ? "#fbf7ec" : "#ef7d1f");
    c.beginPath();
    c.moveTo(-24 + i * 8, -34);
    c.lineTo(-16 + i * 8, -34);
    c.lineTo(-16 + i * 8, -28);
    c.arc(-20 + i * 8, -28, 4, 0, Math.PI);
    c.fill();
  }
  c.fillStyle = licht("#fbf7ec");
  c.fillRect(-22, -43, 44, 9);
  c.fillStyle = "#1d2433";
  c.font = "700 6px Overpass, sans-serif";
  c.textAlign = "center";
  c.fillText("Koek en zopie", 0, -36.6);
  c.textAlign = "start";
  c.fillStyle = licht("#3b4048");
  c.beginPath();
  c.roundRect(4, -23, 11, 8, 2);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.6)";
  for (let k = 0; k < 3; k++) {
    const p = (t * 9 + k / 3) % 1;
    c.globalAlpha = Math.sin(p * Math.PI) * 0.6;
    c.beginPath();
    c.arc(9.5 + Math.sin(p * 8 + k) * 1.6, -25 - p * 13, 1.4 + p * 2.6, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

/** Op het ijs: (0, 0) ligt op de waterlijn, `diep` is hoe ver het ijs naar beneden loopt. */
export function tekenTocht(c, t, beeld, diep) {
  const licht = beeld.inLicht;
  const spoor = (n) => diep * (0.3 + 0.2 * Math.sin(n * 0.9)) + 12;
  const groot = klem(diep / 62, 1, 1.65);

  const op = zacht(klem(Math.min((t - 0.1) / 0.06, (0.95 - t) / 0.05)));
  if (op > 0) {
    c.save();
    c.translate(beeld.links + beeld.breed * 0.74, diep * 0.26 + 10);
    c.scale(groot * 0.92, groot * 0.92 * op);
    c.fillStyle = "rgba(30,44,80,0.16)";
    c.beginPath();
    c.ellipse(0, 1, 26, 3, 0, 0, 7);
    c.fill();
    koekEnZopie(c, licht, t);
    c.restore();
  }

  const q = (t - 0.14) / 0.72;
  if (q < 0 || q > 1) return;
  const baan = beeld.breed + 560;
  const r = toeval("elfsteden");
  const rijders = Array.from({ length: AANTAL }, (_, i) => {
    const kop = i < 2 ? 40 : 0; // twee koplopers, een peloton, en een eenling achteraan
    const achter = i === AANTAL - 1 ? 70 : 0;
    return { i, x: beeld.links - 30 + q * baan * 1.05 - i * 27 - (i > 1 ? 34 : 0) + kop * 0.2 - achter - r() * 8, y: spoor(i + r()), jas: JASSEN[Math.floor(r() * JASSEN.length)], muts: i % 3 ? JASSEN[Math.floor(r() * JASSEN.length)] : "#ef7d1f", nr: 1 + Math.floor(r() * 99), f: r() * 6 };
  }).sort((a, b) => a.y - b.y);
  for (const s of rijders) {
    if (s.x < beeld.links - 60 || s.x > beeld.links + beeld.breed + 60) continue;
    // De laatste gaat halverwege onderuit en glijdt op zijn buik verder
    const val = s.i === AANTAL - 1 ? klem((s.x - (beeld.links + beeld.breed * 0.4)) / 26) : 0;
    c.save();
    c.translate(s.x, s.y);
    c.scale(groot, groot);
    c.fillStyle = "rgba(30,44,80,0.2)";
    c.beginPath();
    c.ellipse(2, 0.8, 10, 1.5, 0, 0, 7);
    c.fill();
    if (val) {
      c.translate(0, -3.4 * val);
      c.rotate(val * 1.22);
    }
    schaatser(c, licht, s.jas, s.muts, s.nr, val ? 1.2 : t * 130 + s.f);
    c.restore();
  }
}
