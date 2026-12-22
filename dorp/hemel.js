// Wat er aan de hemel staat: sterren, maan, zon, verduisteringen, vallende sterren, regenboog en noorderlicht.
// Alles in schermpixels: (0, 0) linksboven, de horizon ligt op `grond`.

import { doorzichtig, klem, meng, toeval, tussen } from "./papier.js?v=2";

const STERREN = (() => {
  const r = toeval("sterren");
  return Array.from({ length: 110 }, () => [r(), r() ** 1.4 * 0.75, 0.5 + r() * 0.9, r() * 6]);
})();

export function tekenSterren(c, { B, grond, t, sterk }) {
  c.fillStyle = "#fff6df";
  for (const [x, y, s, f] of STERREN) {
    c.globalAlpha = sterk * (0.55 + 0.35 * Math.sin(t / 900 + f));
    c.beginPath();
    c.arc(x * B, y * grond, s, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

/** Vallende sterren: `perMinuut` zoveel, allemaal ongeveer dezelfde kant op. */
export function tekenVallend(c, { B, grond, t, sterk, perMinuut }) {
  const beurt = 60000 / perMinuut;
  const duur = 900;
  // Kijk ook naar de vorige beurt, anders verdwijnt een late ster halverwege
  for (const nr of [Math.floor(t / beurt), Math.floor(t / beurt) - 1]) {
    const r = toeval(`vallend-${nr}`);
    const p = (t - nr * beurt - r() * Math.max(0, beurt - duur) * 0.9) / duur;
    if (p <= 0 || p >= 1) continue;
    const [x0, y0] = [B * (0.12 + r() * 0.9), grond * (0.04 + r() * 0.34)];
    const hoek = Math.PI * (0.78 + r() * 0.09);
    const lang = Math.min(B * 0.4, 130 + r() * 150);
    const kop = 1 - (1 - p) ** 2;
    const staart = Math.max(0, kop - 0.42);
    const punt = (q) => [x0 + Math.cos(hoek) * lang * q, y0 + Math.sin(hoek) * lang * q];
    const [[x1, y1], [x2, y2]] = [punt(staart), punt(kop)];
    const verloop = c.createLinearGradient(x1, y1, x2, y2);
    verloop.addColorStop(0, "rgba(255,246,223,0)");
    verloop.addColorStop(1, "rgba(255,250,235,1)");
    c.globalAlpha = sterk * Math.sin(Math.min(1, (1 - p) * 1.8) * (Math.PI / 2));
    c.strokeStyle = verloop;
    c.lineWidth = 2;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    c.fillStyle = "#fffaf0";
    c.beginPath();
    c.arc(x2, y2, 1.7, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

function planeet(c, gloed, x, y, { kleur, maat }, schaal, sterk) {
  c.globalAlpha = sterk * 0.75;
  const g = maat * 7 * schaal;
  c.drawImage(gloed(kleur), x - g, y - g, g * 2, g * 2);
  c.globalAlpha = sterk;
  c.fillStyle = kleur;
  c.beginPath();
  c.arc(x, y, maat * schaal, 0, 7);
  c.fill();
}

/** Een of twee planeten die extra te zien zijn. */
export function tekenPlaneten(c, { B, grond, gloed, paar, sterk, schaal }) {
  const [x, y] = [B * (B < 700 ? 0.76 : 0.6), grond * (B < 700 ? 0.5 : 0.3)];
  for (const p of paar) planeet(c, gloed, x + p.dx * 46 * schaal, y + p.dy * 46 * schaal, p, schaal, sterk);
  c.globalAlpha = 1;
}

export function tekenMaan(c, { x, y, r, fase, gloed, sterk, hemel = {} }) {
  const { schaduw, buur, dichtbij, vol } = hemel;
  if (dichtbij) r *= 1.22;
  const rood = schaduw?.rood || 0;
  c.globalAlpha = sterk * (1 - rood * 0.5);
  const g = r * (dichtbij ? 5 : 4);
  c.drawImage(gloed(rood > 0.5 ? "#ff9a62" : "#fff0cf"), x - g, y - g, g * 2, g * 2);
  c.globalAlpha = sterk;
  c.fillStyle = "rgba(255,244,218,0.13)";
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
  c.fillStyle = "#fbf1d9";
  c.beginPath();
  if (vol || schaduw) c.arc(x, y, r, 0, 7);
  else {
    const wassend = fase < 0.5;
    const k = Math.cos(fase * Math.PI * 2);
    c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, !wassend);
    c.ellipse(x, y, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, wassend ? k > 0 : k < 0);
  }
  c.fill();
  if (vol || schaduw) {
    // Vlekken op de volle maan
    c.fillStyle = "rgba(196,176,134,0.3)";
    for (const [dx, dy, s] of [[-0.36, -0.28, 0.27], [0.12, -0.4, 0.19], [0.34, -0.02, 0.22], [-0.2, 0.24, 0.2], [0.18, 0.46, 0.14]]) {
      c.beginPath();
      c.arc(x + dx * r, y + dy * r, s * r, 0, 7);
      c.fill();
    }
  }
  if (schaduw) {
    c.save();
    c.beginPath();
    c.arc(x, y, r + 0.4, 0, 7);
    c.clip();
    if (schaduw.waas) {
      c.fillStyle = `rgba(52,48,66,${schaduw.waas * 2.4})`;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    } else {
      const [sx, sy, sr] = [x + schaduw.x * r, y + schaduw.y * r, schaduw.straal * r];
      const verloop = c.createRadialGradient(sx, sy, sr * 0.2, sx, sy, sr);
      verloop.addColorStop(0, doorzichtig(meng("#241a26", "#8e2f1f", rood), 0.95));
      verloop.addColorStop(0.86, doorzichtig(meng("#2b2130", "#c65a35", rood), 0.92));
      verloop.addColorStop(1, doorzichtig(meng("#3a3040", "#eb9a62", rood), 0.7));
      c.fillStyle = verloop;
      c.beginPath();
      c.arc(sx, sy, sr, 0, 7);
      c.fill();
    }
    c.restore();
  }
  if (buur) {
    // In het echt een paar graden ernaast; hier iets dichterbij, zodat hij in beeld blijft
    const ver = Math.hypot(buur.dx, buur.dy) || 1;
    const afstand = r * tussen(2.1, 4.4, klem(ver / 4.2));
    planeet(c, gloed, x + (buur.dx / ver) * afstand, y + (buur.dy / ver) * afstand, buur, r / 21, sterk);
  }
  c.globalAlpha = 1;
}

/** Papieren schijf met ringen eromheen. `hap` = de maan die ervoor hangt. */
export function tekenZon(c, { x, y, r, kleur, gloed, sterk, hap, lucht }) {
  c.globalAlpha = sterk;
  c.drawImage(gloed(kleur), x - r * 6, y - r * 6, r * 12, r * 12);
  for (const [f, a] of [[2.1, 0.12], [1.55, 0.18], [1, 1]]) {
    c.fillStyle = doorzichtig(kleur, a);
    c.beginPath();
    c.arc(x, y, r * f, 0, 7);
    c.fill();
  }
  if (hap) {
    c.save();
    c.beginPath();
    c.arc(x, y, r + 0.5, 0, 7);
    c.clip();
    c.fillStyle = meng(lucht, "#20304e", 0.5);
    c.beginPath();
    c.arc(x + hap.x * r, y + hap.y * r, hap.straal * r, 0, 7);
    c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
}

const BOOG = ["#d8483f", "#ee8b35", "#f3cf48", "#69ad5d", "#3f86c2", "#6a55a6"];

/**
 * Regenboog, in zes stroken papier. Hij staat altijd tegenover de zon, en hoe hoger de zon,
 * hoe lager de boog: boven de 42 graden is er geen regenboog meer te zien.
 */
export function tekenRegenboog(c, { B, grond, zon, sterk }) {
  const zicht = sterk * klem((zon.hoogte - 0.5) / 2.5) * klem((42 - zon.hoogte) / 5);
  if (zicht <= 0) return;
  const straal = klem(B * 0.46, 250, grond * 0.86);
  const dik = straal * 0.026;
  const x = B * tussen(0.16, 0.84, 1 - klem((zon.deel - 0.2) / 0.6));
  const y = grond + straal * (klem(zon.hoogte / 42) * 0.78 - 0.04);
  c.save();
  // Binnen de boog is de lucht altijd iets lichter
  const binnen = c.createRadialGradient(x, y, straal * 0.2, x, y, straal);
  binnen.addColorStop(0, "rgba(255,255,255,0.02)");
  binnen.addColorStop(1, "rgba(255,255,255,0.17)");
  c.globalAlpha = zicht;
  c.fillStyle = binnen;
  c.beginPath();
  c.arc(x, y, straal - dik * 5, Math.PI, 0);
  c.fill();
  c.lineCap = "butt";
  const boog = (r, kleur, alfa, w) => {
    c.globalAlpha = zicht * alfa;
    c.strokeStyle = kleur;
    c.lineWidth = w;
    c.beginPath();
    c.arc(x, y, r, Math.PI * 0.98, Math.PI * 2.02);
    c.stroke();
  };
  BOOG.forEach((kleur, i) => {
    boog(straal - i * dik, kleur, 0.56, dik + 0.6);
    boog(straal - (i - 0.42) * dik, "#ffffff", 0.2, 0.9); // het randje van het papier
  });
  // De tweede, zwakke boog heeft zijn kleuren andersom
  [...BOOG].reverse().forEach((kleur, i) => boog(straal * 1.27 - i * dik * 0.9, kleur, 0.11, dik));
  c.restore();
}

let gordijn = null;

/** Noorderlicht: gordijnen die langzaam golven. Groen van onderen, paars erboven. */
export function tekenNoorderlicht(c, { B, grond, t, sterk }) {
  if (sterk <= 0.02) return;
  // Klein getekend en dan uitgerekt: dat geeft vanzelf de zachte overgangen
  const [W, H] = [220, 110];
  if (!gordijn) {
    gordijn = document.createElement("canvas");
    gordijn.width = W;
    gordijn.height = H;
  }
  const g = gordijn.getContext("2d");
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = "lighter";
  const wijd = Math.max(0.75, B / 700);
  for (const [nr, voet, hoog, snel] of [[0, 0.66, 0.5, 1], [1, 0.5, 0.44, -0.7], [2, 0.8, 0.32, 0.6]]) {
    for (let x = 0; x < W; x++) {
      const u = (x / W) * wijd;
      const s = (t / 9000) * snel + nr * 2.1;
      const golf = Math.sin(u * 5.2 + s) * 0.07 + Math.sin(u * 11.7 - s * 1.6) * 0.03;
      const plooi = 0.5 + 0.5 * Math.sin(u * 33 + Math.sin(u * 7 + s * 1.3) * 5 + s * 2.2);
      const veld = klem(0.62 + 0.6 * Math.sin(u * 3.1 - s * 0.7 + nr));
      const a = veld * (0.16 + 0.36 * plooi);
      if (a < 0.01) continue;
      const y1 = H * (voet + golf);
      const y0 = y1 - H * hoog * (0.7 + 0.3 * plooi);
      const v = g.createLinearGradient(0, y0, 0, y1);
      v.addColorStop(0, "rgba(150,70,190,0)");
      v.addColorStop(0.3, `rgba(140,78,190,${a * 0.42})`);
      v.addColorStop(0.72, `rgba(62,220,142,${a * 0.86})`);
      v.addColorStop(0.92, `rgba(130,255,176,${a})`);
      v.addColorStop(1, "rgba(120,255,170,0)");
      g.fillStyle = v;
      g.fillRect(x, y0, 1, y1 - y0);
    }
  }
  c.save();
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = sterk;
  c.drawImage(gordijn, 0, 0, B, grond * 0.92);
  c.restore();
}
