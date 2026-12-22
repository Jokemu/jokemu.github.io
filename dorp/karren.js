// Een losgeslagen rij winkelwagentjes. De laatste haalt de bocht niet.

import { klem } from "./papier.js?v=2";

export const KAR = { breed: 34, hoog: 32 };
const AANTAL = 9;
const LOS = 0.5; // vanaf hier gaat de laatste zijn eigen weg

export function kar(p) {
  const { c } = p;
  p.lijn("#59616b", 1.3, [[6, -6], [27, -6]]);
  p.lijn("#59616b", 1.2, [[8, -6], [5, -25]]);
  for (const x of [8, 26]) {
    p.bol("#23262c", x, -2.6, 2.6, { diep: 0.4, rand: 0 });
    p.bol("#8a939d", x, -2.6, 1, { diep: 0, rand: 0 });
  }
  // Mand van draad
  p.vorm("rgba(214,222,230,0.4)", (k) => { k.moveTo(5, -25); k.lineTo(32, -22); k.lineTo(28, -10); k.lineTo(8, -9); k.closePath(); }, { diep: 0.7, rand: 0 });
  c.strokeStyle = "#a9b3bd";
  c.lineWidth = 0.75;
  c.beginPath();
  for (let i = 0; i <= 6; i++) c.moveTo(5 + i * 4.5, -25 + i * 0.5), c.lineTo(8 + i * 3.33, -9 - i * 0.16);
  for (let i = 0; i <= 3; i++) c.moveTo(5 + i, -25 + i * 5.3), c.lineTo(32 - i * 1.33, -22 + i * 4);
  c.stroke();
  p.lijn("#8a939d", 1.3, [[5, -25], [32, -22], [28, -10], [8, -9], [5, -25]]);
  p.lijn("#8a939d", 1.4, [[5, -25], [1.6, -28]]);
  p.lijn("#2f86c4", 2.8, [[-0.4, -28.6], [4.6, -28.2]], { diep: 0.4 });
}

const kopX = (t, b) => b.links - 60 + (t / 0.78) ** 1.15 * (b.breed + 420);

/** Waar is de laatste kar nadat hij losschoot? Geeft { x, y, draai, nat }. */
function dwaler(t, b) {
  // Hij laat los als hij goed in beeld is
  const los = Math.min(LOS, ((0.52 * b.breed + 60 + AANTAL * 12) / (b.breed + 420)) ** (1 / 1.15) * 0.78);
  if (t < los) return null;
  const s = (t - los) * 11; // seconden
  const x0 = kopX(los, b) - (AANTAL - 1) * 12 - 34;
  const v = 150;
  const af = klem(s / 0.7);
  const val = Math.max(0, s - 0.7);
  return { x: x0 + v * (s < 0.7 ? s : 0.7 + (1 - Math.exp(-val * 2.4)) / 2.4), y: 17 + af * 6 + val * val * 210, draai: af * 0.14 + val * 2.1, val, x1: x0 + v * (0.7 + 0.24), plons: val > 0.36 ? val - 0.36 : -1 };
}

export function tekenKarren(c, t, beeld) {
  const kop = kopX(t, beeld);
  const los = dwaler(t, beeld);
  for (let i = (los ? AANTAL - 1 : AANTAL) - 1; i >= 0; i--) {
    const x = kop - i * 12 - 34;
    if (x < beeld.links - 60 || x > beeld.links + beeld.breed + 60) continue;
    beeld.zetPlaat("kar", KAR, kar, x, 17 - Math.abs(Math.sin(t * 190 + i * 2.1)) * 1.7, { draai: Math.sin(t * 150 + i) * 0.022 });
  }
  // Vonkjes bij de voorste wieltjes
  if (kop < beeld.links + beeld.breed + 40) for (let k = 0; k < 3; k++) beeld.gloei("#ffd36b", kop - 8 - k * 5, 15 - ((t * 700 + k * 5) % 6), 5, 0.5);
  if (los && los.plons < 0.25) beeld.zetPlaat("kar", KAR, kar, los.x, los.y, { draai: los.draai });
}

/** In het water: plons, en daarna steekt alleen het handvat er nog uit. */
export function tekenPlons(c, t, beeld, diep) {
  const los = dwaler(t, beeld);
  if (!los || los.plons < 0) return;
  const s = los.plons;
  const y = Math.min(20, diep * 0.2);
  const x = los.x1 + 10;
  const ijs = beeld.weer.vorst;
  c.strokeStyle = "rgba(255,255,255,0.75)";
  c.lineWidth = 1.2;
  for (let k = 0; k < 3; k++) {
    const p = (s - k * 0.28) / 1.7;
    if (p <= 0 || p >= 1 || ijs) continue;
    c.globalAlpha = 1 - p;
    c.beginPath();
    c.ellipse(x, y, 8 + p * 74, 2 + p * 13, 0, 0, 7);
    c.stroke();
  }
  c.fillStyle = "rgba(235,246,255,0.92)";
  if (s < 0.9 && !ijs)
    for (let k = 0; k < 16; k++) {
      const h = -Math.PI * (0.16 + 0.68 * (k / 15));
      const v = 62 + ((k * 37) % 40);
      c.globalAlpha = klem((0.9 - s) * 2.4);
      c.beginPath();
      c.arc(x + Math.cos(h) * v * s, y + Math.sin(h) * v * s * 1.5 + 175 * s * s, 1.3 + (k % 3) * 0.8, 0, 7);
      c.fill();
    }
  c.globalAlpha = 1;
  // Blijft dobberen, half gezonken
  const zicht = klem((s - 0.35) * 3) * klem((1 - t) / 0.05);
  if (!zicht) return;
  c.save();
  c.globalAlpha = zicht;
  c.beginPath();
  c.rect(x - 60, y - 60, 120, ijs ? 80 : 60);
  c.clip();
  c.translate(x - 12, y + (ijs ? 0 : 15 + Math.sin(s * 2.6) * 1.4));
  c.rotate(ijs ? 0.06 : -0.42 + Math.sin(s * 2.1) * 0.05);
  beeld.zetPlaat("kar", KAR, kar, 0, 0, { op: c });
  c.restore();
  c.globalAlpha = 1;
}
