// De sterrenhemel: de melkweg schuin over het dorp. Alles wat stilstaat wordt één keer getekend en bewaard,
// daarna twinkelen alleen de helderste sterren nog. Schermpixels: (0, 0) linksboven, de horizon ligt op `boven`.

import { doorzichtig, klem, meng, toeval, tussen } from "./papier.js?v=3";

const ROND = Math.PI * 2;

// ---------------------------------------------------------------------------
// Ruis: zachte wolkerige vlekken
// ---------------------------------------------------------------------------

const ROOSTER = (() => { const r = toeval("nevel"); return Float32Array.from({ length: 4096 }, r); })();
const korrel = (x, y) => ROOSTER[((x & 63) + ((y & 63) << 6)) & 4095];
function ruis(x, y) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [x - i, y - j];
  const [u, v] = [a * a * (3 - 2 * a), b * b * (3 - 2 * b)];
  return tussen(tussen(korrel(i, j), korrel(i + 1, j), u), tussen(korrel(i, j + 1), korrel(i + 1, j + 1), u), v);
}
function wolk(x, y, lagen = 5) {
  let [som, sterk, tot] = [0, 0.5, 0];
  for (let i = 0; i < lagen; i++) { som += ruis(x, y) * sterk; tot += sterk; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; sterk *= 0.52; }
  return som / tot;
}
const stap = (a, b, x) => { const t = klem((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Een plaatje per pixel, klein uitgerekend en daarna zacht uitgerekt. `kleur(X, Y, uit)` met Y van 0 tot 1. */
function vlek(verhouding, kleur) {
  const H = verhouding < 1 ? 230 : 280;
  const W = Math.round(H * verhouding);
  const doek = document.createElement("canvas");
  doek.width = W;
  doek.height = H;
  const c = doek.getContext("2d");
  const beeld = c.createImageData(W, H);
  const uit = [0, 0, 0];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    kleur((x / W) * verhouding, y / H, uit);
    // een beetje ruis tegen strepen in het verloop
    const k = (korrel(x * 7 + y, y * 5 + x * 3) - 0.5) * 3;
    beeld.data[i] = uit[0] + k; beeld.data[i + 1] = uit[1] + k; beeld.data[i + 2] = uit[2] + k; beeld.data[i + 3] = 255;
  }
  c.putImageData(beeld, 0, 0);
  return doek;
}

// ---------------------------------------------------------------------------
// Sterren
// ---------------------------------------------------------------------------

const TINTEN = ["#ffffff", "#dfe8ff", "#c3d6ff", "#fff4df", "#ffe2bd", "#ffd0b0"];
const GLOED = new Map();
export function gloedje(kleur) {
  if (!GLOED.has(kleur)) {
    const doek = document.createElement("canvas");
    doek.width = doek.height = 96;
    const c = doek.getContext("2d");
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, doorzichtig(kleur, 0.9 * (1 - i / 10) ** 3));
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
    GLOED.set(kleur, doek);
  }
  return GLOED.get(kleur);
}

/** Eén ster. Boven de anderhalve pixel krijgt hij een gloed, en de grootste ook vier stralen. */
export function ster(c, x, y, m, kleur, sterk, { stralen = 0 } = {}) {
  if (m > 1.1) {
    const g = m * 5.2;
    c.globalAlpha = sterk * 0.62;
    c.drawImage(gloedje(kleur), x - g, y - g, g * 2, g * 2);
  }
  if (stralen) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = sterk * 0.85;
    for (const [dx, dy, l] of [[1, 0, stralen], [0, 1, stralen]]) {
      const v = c.createLinearGradient(-dx * l, -dy * l, dx * l, dy * l);
      v.addColorStop(0, doorzichtig(kleur, 0)); v.addColorStop(0.5, doorzichtig("#ffffff", 0.95)); v.addColorStop(1, doorzichtig(kleur, 0));
      c.fillStyle = v;
      c.beginPath();
      c.moveTo(-dx * l, -dy * l); c.lineTo(dy * m * 0.42, dx * m * 0.42); c.lineTo(dx * l, dy * l); c.lineTo(-dy * m * 0.42, -dx * m * 0.42);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  c.globalAlpha = sterk;
  c.fillStyle = m > 1.1 ? meng(kleur, "#ffffff", 0.6) : kleur;
  c.beginPath();
  c.arc(x, y, m * 0.72, 0, ROND);
  c.fill();
}

/** Strooit sterren. `dicht(X, Y)` zegt hoe vol het daar mag zijn, van 0 tot 1. Geeft de twinkelaars terug. */
function strooi(c, { B, boven, zaad, per = 430, dicht = () => 0.6, groot = 1, stralend = 7 }) {
  const r = toeval(zaad);
  const twinkel = [];
  const aantal = Math.min(2600, (B * boven) / per);
  for (let i = 0; i < aantal; i++) {
    const [x, y, kans, m0, k] = [r() * B, r() ** 1.12 * boven, r(), r(), r()];
    if (kans > dicht((x / boven), y / boven)) continue;
    const laag = 1 - stap(0.74, 1, y / boven) * 0.85; // bij de horizon verbleken ze
    const m = (0.34 + m0 ** 9 * 1.5 + m0 * 0.34) * groot;
    const kleur = TINTEN[Math.floor(k * k * TINTEN.length)];
    if (m0 > 0.9 && twinkel.length < 70) { twinkel.push({ x, y, m, kleur, sterk: laag * 0.95, los: r() * 7 }); continue; }
    ster(c, x, y, m, kleur, laag * (0.35 + m0 * 0.6));
  }
  // Een paar hele heldere, netjes verspreid
  for (let i = 0; i < stralend; i++) {
    const [x, y] = [B * ((i + 0.2 + r() * 0.6) / stralend), boven * (0.06 + r() * 0.56)];
    twinkel.push({ x, y, m: (1.5 + r() * 0.8) * groot, kleur: TINTEN[Math.floor(r() * 5)], sterk: 1, los: r() * 7, stralen: (9 + r() * 9) * groot });
  }
  c.globalAlpha = 1;
  return twinkel;
}

/** Het rekenwerk van de band bewaren: schuift de adresbalk van je telefoon weg, dan rekt hij gewoon een stukje mee. */
let nevel = null;
function nevelVan(verhouding, kleur) {
  if (!nevel || Math.abs(nevel.verhouding / verhouding - 1) > 0.18) nevel = { verhouding, doek: vlek(verhouding, kleur) };
  return nevel.doek;
}

const lucht = (c, B, boven, hoog, stops) => {
  const v = c.createLinearGradient(0, 0, 0, boven);
  for (const [p, k] of stops) v.addColorStop(p, k);
  c.fillStyle = v;
  c.fillRect(0, 0, B, hoog);
};

// ---------------------------------------------------------------------------
// De melkweg
// ---------------------------------------------------------------------------

/** Waar loopt de melkweg? Afstand tot het midden, en hoe ver je langs de band bent. */
function band(X, Y, verhouding) {
  const [ax, ay, bx, by] = verhouding < 1 ? [-0.12, 0.98, verhouding + 0.16, -0.16] : [verhouding * 0.1, 1.05, verhouding * 0.86, -0.25];
  const [dx, dy] = [bx - ax, by - ay];
  const l = Math.hypot(dx, dy);
  return [((X - ax) * dy - (Y - ay) * dx) / l, ((X - ax) * dx + (Y - ay) * dy) / (l * l)];
}

/** Tekent de hele lucht en geeft de sterren terug die moeten twinkelen. */
function melkweg(c, { B, boven, hoog }) {
  lucht(c, B, boven, hoog, [[0, "#060a22"], [0.34, "#0c1539"], [0.62, "#1c2357"], [0.84, "#3a3570"], [1, "#6b4c7e"]]);
  const v = B / boven;
  const breed = v < 1 ? 0.15 : 0.19;
  const veld = (X, Y) => {
    const krom = (wolk(X * 1.7 + 3, Y * 1.7) - 0.5) * 0.2;
    const [d0, s] = band(X, Y, v);
    const d = d0 + krom;
    const w = breed * (0.82 + 0.5 * Math.exp(-(((s - 0.42) / 0.2) ** 2)));
    return [d, s, w, Math.exp(-((d / w) ** 2))];
  };
  const doek = nevelVan(v, (X, Y, uit) => {
    const [d, s, w, dik] = veld(X, Y);
    const vol = dik * (0.22 + 1.15 * wolk(X * 4.6 + 11, Y * 4.6 + 5) ** 1.7);
    // Donkere stofbanen door het midden
    const stof = stap(0.44, 0.62, wolk(X * 3.4 + 40, Y * 3.4 + 21, 6)) * Math.exp(-(((d + 0.012) / (w * 0.5)) ** 2));
    const kern = Math.exp(-(((s - 0.42) / 0.24) ** 2)) * Math.exp(-((d / (w * 0.62)) ** 2));
    const a = vol * (1 - stof * 0.86) * (1 - stap(0.72, 1, Y) * 0.7);
    uit[0] = a * (92 + kern * 168); uit[1] = a * (104 + kern * 104); uit[2] = a * (196 + kern * 26);
  });
  c.globalCompositeOperation = "screen";
  c.imageSmoothingQuality = "high";
  c.drawImage(doek, 0, 0, B, boven);
  c.globalCompositeOperation = "source-over";
  return strooi(c, { B, boven, zaad: "melkweg", per: 150, dicht: (X, Y) => { const [, , , dik] = veld(X, Y); return 0.2 + dik * 0.8; }, stralend: B < 700 ? 5 : 9 });
}

let vast = null;

/** `sterk` loopt van 0 (schemer) naar 1 (helemaal donker). */
export function tekenNachtlucht(c, { B, boven, hoog, t, sterk, dpr }) {
  const maat = B > 1000 ? Math.min(dpr, 1.5) : Math.min(dpr, 2.5);
  const sleutel = [B, boven, hoog, maat].join("|");
  if (vast?.sleutel !== sleutel) {
    const doek = document.createElement("canvas");
    doek.width = Math.round(B * maat);
    doek.height = Math.round(hoog * maat);
    const l = doek.getContext("2d");
    l.scale(maat, maat);
    vast = { sleutel, doek, twinkel: melkweg(l, { B, boven, hoog }) };
  }
  c.save();
  c.globalAlpha = sterk;
  c.drawImage(vast.doek, 0, 0, B, hoog);
  for (const s of vast.twinkel) {
    const v = 0.72 + 0.28 * Math.sin(t / (520 + s.los * 90) + s.los * 3);
    ster(c, s.x, s.y, s.m, s.kleur, sterk * s.sterk * v, { stralen: s.stralen ? s.stralen * (0.8 + v * 0.25) : 0 });
  }
  c.restore();
}
