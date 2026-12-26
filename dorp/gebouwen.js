// Alles wat er in het dorp staat, getekend in papier. Elke functie krijgt een Papier (zie papier.js)
// en tekent met de voet op y = 0. Breedtes staan in de layout (wereld.js).

import { kies, meng, toeval } from "./papier.js?v=3";
import { kapnaad } from "./kerstauto.js?v=4";

const WIT = "#f5f0e4";
const STEEN = ["#a9533f", "#8c4038", "#c2744f", "#d6a069", "#74403c", "#b8644a"];
const VERF = ["#ece4d3", "#2f5d5b", "#40566f", "#d8a746", "#d9a392", "#7b9a86"];
const LUIK = ["#2f5d4a", "#8c2f2c", "#2d4a73", null, null, null];

// ---------------------------------------------------------------------------
// Grachtenhuisjes
// ---------------------------------------------------------------------------

export function deur(p, x, h, kleur, { stoep = true, w = 13 } = {}) {
  if (stoep) {
    p.blok("#cfc6b6", x - 4, -3, w + 8, 3, { diep: 0.6 });
    p.blok("#ddd5c6", x - 2, -6, w + 4, 3, { diep: 0.6 });
  }
  const voet = stoep ? -6 : 0;
  p.blok(WIT, x - 2, voet - h - 8, w + 4, h + 8, { diep: 0.8 });
  p.blok(kleur, x, voet - h, w, h, { diep: 0.5 });
  p.raam(x + 0.5, voet - h - 6.5, w - 1, 4.5, { kolommen: 3, rijen: 1 });
  p.blok("rgba(0,0,0,0.14)", x + 2.2, voet - h + 3, w - 4.4, h * 0.36, { diep: 0, rand: 0 });
  p.blok("rgba(0,0,0,0.14)", x + 2.2, voet - h * 0.5, w - 4.4, h * 0.38, { diep: 0, rand: 0 });
  p.bol("#e2b64f", x + w - 2.4, voet - h * 0.5, 0.9, { diep: 0, rand: 0 });
}

/** Hoe een huis eruitziet, volgt uit zijn zaadje: altijd hetzelfde huis voor dezelfde naam. */
export function huisVoor(zaadje) {
  const r = toeval(`huis-${zaadje}`);
  const gevel = kies(r, ["trap", "klok", "hals", "lijst", "tuit", "trap", "klok"]);
  return {
    gevel,
    breed: 60 + Math.floor(r() * 5) * 5,
    lagen: 2 + Math.floor(r() * 2.4),
    kleur: r() < 0.68 ? kies(r, STEEN) : kies(r, VERF),
    deur: kies(r, ["#24473f", "#7e2a28", "#263c5e", "#1f2a33", "#3f6b4d"]),
    luik: kies(r, LUIK),
    winkel: r() < 0.3 ? kies(r, ["#c8452d", "#2f6f6a", "#d8a13a", "#3d5f94"]) : null,
    zaad: zaadje,
  };
}

export function huis(p, stijl) {
  const { gevel, breed: w, lagen, kleur, luik, winkel } = stijl;
  const r = toeval(`gevel-${stijl.zaad}`);
  const woon = toeval(`woonkamer-${stijl.zaad}`);
  const erin = (lijst) => (woon() < 0.62 ? kies(woon, lijst) : null);
  const laag = 31;
  const onder = 44;
  const H = onder + laag * lagen;
  const steen = STEEN.includes(kleur);
  const m = w / 2;

  // Schoorsteen achter de gevel
  p.blok("#7a4a40", w * 0.7, -H - 32, 9, 34);
  p.blok("#5e3833", w * 0.7 - 1.5, -H - 34, 12, 3.5);

  // De gevel in één stuk
  if (gevel === "trap") {
    const n = 4;
    const sx = (w - 13) / 2 / n;
    const sy = 8.6;
    const top = [];
    const kap = [];
    for (let i = 0; i < n; i++) {
      top.push([i * sx, -H - i * sy], [i * sx, -H - (i + 1) * sy]);
      kap.push([i * sx - 0.8, -H - (i + 1) * sy, sx + 2]);
    }
    const links = [...top, [n * sx, -H - n * sy], [n * sx, -H - (n + 1) * sy]];
    const rechts = links.map(([x, y]) => [w - x, y]).reverse();
    p.veel(kleur, [[0, 0], ...links, ...rechts, [w, 0]], { diep: 1.6 });
    if (steen) p.stenen(1, -H, w - 2, H, r);
    kap.push([n * sx - 0.8, -H - (n + 1) * sy, 14.6]);
    for (const [x, y, b] of kap) {
      p.blok(WIT, x, y - 1.6, b, 2.6, { diep: 0.6 });
      p.sneeuw([[x + 1, y - 1.6], [x + b - 1, y - 1.6]], 4);
      if (b < 14) {
        p.blok(WIT, w - x - b, y - 1.6, b, 2.6, { diep: 0.6 });
        p.sneeuw([[w - x - b + 1, y - 1.6], [w - x - 1, y - 1.6]], 4);
      }
    }
  } else if (gevel === "klok") {
    const pad = (c, d = 0) => {
      c.moveTo(-d, 0);
      c.lineTo(-d, -H - 2);
      c.bezierCurveTo(6 - d, -H - 6, m - 17 - d, -H - 12, m - 15 - d, -H - 32 - d);
      c.lineTo(m + 15 + d, -H - 32 - d);
      c.bezierCurveTo(m + 17 + d, -H - 12, w - 6 + d, -H - 6, w + d, -H - 2);
      c.lineTo(w + d, 0);
      c.closePath();
    };
    p.vorm(WIT, (c) => pad(c, 1.8), { diep: 1.6 });
    p.vorm(kleur, (c) => pad(c), { diep: 0.5 });
    if (steen) p.stenen(1, -H, w - 2, H, r);
    p.vorm(WIT, (c) => {
      c.moveTo(m - 18, -H - 31);
      c.lineTo(m + 18, -H - 31);
      c.quadraticCurveTo(m + 12, -H - 36, m, -H - 45);
      c.quadraticCurveTo(m - 12, -H - 36, m - 18, -H - 31);
    });
    p.sneeuw([[m - 15, -H - 34], [m, -H - 45], [m + 15, -H - 34]], 4);
    p.sneeuw([[2, -H - 4], [m - 18, -H - 13]], 3.4);
    p.sneeuw([[m + 18, -H - 13], [w - 2, -H - 4]], 3.4);
  } else if (gevel === "hals") {
    p.blok(kleur, 0, -H, w, H, { diep: 1.6 });
    p.blok(kleur, m - 15, -H - 32, 30, 34, { diep: 1 });
    if (steen) p.stenen(1, -H - 30, w - 2, H + 28, r);
    for (const k of [-1, 1])
      p.vorm(WIT, (c) => {
        c.moveTo(m + k * 15, -H - 25);
        c.bezierCurveTo(m + k * 26, -H - 22, m + k * 17, -H - 9, m * (1 + k), -H - 5);
        c.lineTo(m * (1 + k), -H + 1);
        c.lineTo(m + k * 15, -H + 1);
        c.closePath();
      });
    p.veel(WIT, [[m - 19, -H - 31], [m, -H - 42], [m + 19, -H - 31]]);
    p.sneeuw([[m - 18, -H - 32], [m, -H - 42], [m + 18, -H - 32]], 4);
    p.sneeuw([[1, -H - 6], [m - 19, -H - 14]], 3.2);
    p.sneeuw([[m + 19, -H - 14], [w - 1, -H - 6]], 3.2);
  } else if (gevel === "lijst") {
    p.veel("#4d5563", [[5, -H + 2], [15, -H - 25], [w - 15, -H - 25], [w - 5, -H + 2]], { diep: 1.4 });
    p.blok(WIT, m - 11, -H - 23, 22, 22);
    p.veel(WIT, [[m - 14, -H - 22], [m, -H - 32], [m + 14, -H - 22]]);
    p.raam(m - 7, -H - 18, 14, 15);
    p.blok(kleur, 0, -H, w, H, { diep: 1 });
    if (steen) p.stenen(1, -H, w - 2, H, r);
    p.blok(WIT, -3, -H - 4, w + 6, 6);
    p.blok(WIT, -1, -H + 2, w + 2, 3, { diep: 0.7 });
    p.sneeuw([[15, -H - 25], [m - 14, -H - 25]], 4);
    p.sneeuw([[m + 14, -H - 25], [w - 15, -H - 25]], 4);
    p.sneeuw([[m - 13, -H - 23], [m, -H - 32], [m + 13, -H - 23]], 3.4);
    p.sneeuw([[-1, -H - 4], [m - 13, -H - 4]], 3);
    p.sneeuw([[m + 13, -H - 4], [w + 1, -H - 4]], 3);
  } else {
    p.veel(kleur, [[0, 0], [0, -H], [m - 5, -H - 34], [m - 5, -H - 43], [m + 5, -H - 43], [m + 5, -H - 34], [w, -H], [w, 0]], { diep: 1.6 });
    if (steen) p.stenen(1, -H, w - 2, H, r);
    p.lijn(WIT, 2.6, [[0, -H], [m - 5, -H - 34]], { diep: 0.5 });
    p.lijn(WIT, 2.6, [[m + 5, -H - 34], [w, -H]], { diep: 0.5 });
    p.blok(WIT, m - 7, -H - 45, 14, 3.4);
    p.sneeuw([[1, -H - 2], [m - 6, -H - 35]], 4);
    p.sneeuw([[m + 6, -H - 35], [w - 1, -H - 2]], 4);
    p.sneeuw([[m - 6, -H - 45], [m + 6, -H - 45]], 3.4);
  }

  // Zolder: luikje met hijsbalk
  if (gevel !== "lijst") {
    p.raam(m - 5.5, -H - (gevel === "tuit" ? 19 : 24), 11, 14, { boog: gevel === "klok" ? 5 : 0, rijen: 2 });
    p.blok("#4a352b", m - 1.2, -H - (gevel === "tuit" ? 26 : 30), 2.4, 4, { diep: 1 });
  }

  // Verdiepingen
  const kolommen = w > 68 && !luik ? 3 : 2;
  const rb = kolommen === 3 ? 12 : luik ? 11 : 14;
  for (let v = 0; v < lagen; v++) {
    const rh = 21 - v * 1.4;
    const y = -onder - laag * (v + 1) + 7;
    for (let k = 0; k < kolommen; k++) {
      const x = (w * (k + 0.5)) / kolommen - rb / 2;
      p.raam(x, y, rb, rh, { kolommen: 2, rijen: 3, luik, inhoud: erin(["gordijn", "gordijn", "vitrage", "plant"]) });
      p.blok(WIT, x - 3, y + rh + 1.6, rb + 6, 2, { diep: 0.7 });
    }
    // Ergens een bloembak
    if (r() < 0.25) {
      const x = (w * 0.5) / kolommen - rb / 2;
      p.blok("#7a4a34", x - 2, y + rh - 1, rb + 4, 4.5);
      for (let b = 0; b < 5; b++) p.bol(kies(r, ["#d6503f", "#e8b7b0", "#5d8a4f", "#f0d9a0"]), x + b * (rb / 4), y + rh - 1.6, 2, { diep: 0.4 });
    }
  }

  // Begane grond
  p.blok("rgba(30,20,30,0.2)", 0, -8, w, 8, { diep: 0, rand: 0 });
  const deurLinks = r() < 0.5;
  const dx = deurLinks ? 7 : w - 21;
  deur(p, dx, 24, stijl.deur);
  const rx = deurLinks ? 28 : 8;
  const ruimte = w - 36;
  if (winkel) {
    p.raam(rx, -33, ruimte, 24, { kolommen: Math.max(2, Math.round(ruimte / 12)), rijen: 1 });
    // luifel met strepen
    const sb = (ruimte + 6) / 7;
    for (let i = 0; i < 7; i++)
      p.vorm(i % 2 ? WIT : winkel, (c) => {
        const x = rx - 3 + i * sb;
        c.moveTo(x, -39);
        c.lineTo(x + sb, -39);
        c.lineTo(x + sb, -29);
        c.arc(x + sb / 2, -29, sb / 2, 0, Math.PI);
        c.closePath();
      }, { diep: 0.7, rand: 0.2 });
    p.sneeuw([[rx - 2, -39], [rx + ruimte + 2, -39]], 3.4);
  } else {
    const aantal = ruimte > 32 ? 2 : 1;
    for (let k = 0; k < aantal; k++) {
      const b = 13;
      p.raam(rx + (ruimte * (k + 0.5)) / aantal - b / 2, -33, b, 23, { kolommen: 2, rijen: 2, inhoud: erin(["vazen", "vazen", "vitrage", "plant", "kat"]) });
    }
  }
}

export const huisHoogte = (stijl) => 44 + 31 * stijl.lagen + 50;

// ---------------------------------------------------------------------------
// Kerk (de wijzers en de haan draaien, die tekent beeld.js)
// ---------------------------------------------------------------------------

export const KERK = { breed: 186, hoog: 300, klok: [33, -166, 12.5], haan: [33, -292] };

export function kerk(p) {
  const r = toeval("kerk");
  const muur = "#b98e6d";
  // schip
  p.veel("#565f70", [[52, -78], [66, -116], [176, -116], [186, -78]], { diep: 1.4 });
  for (let i = 0; i < 6; i++) p.lijn("rgba(255,255,255,0.12)", 0.8, [[70 + i * 19, -114], [64 + i * 21, -80]]);
  p.sneeuw([[67, -116], [175, -116]], 5);
  p.sneeuw([[72, -108], [172, -106]], 4);
  p.blok(muur, 56, -80, 126, 80, { diep: 1.2 });
  p.stenen(57, -78, 124, 76, r);
  p.blok(WIT, 54, -82, 130, 3.4, { diep: 0.8 });
  for (let i = 0; i < 3; i++) {
    p.blok("#a87d5e", 60 + i * 40, -64, 7, 64, { diep: 1 });
    p.veel("#565f70", [[58.5 + i * 40, -62], [68.5 + i * 40, -62], [66.5 + i * 40, -70], [60.5 + i * 40, -70]], { diep: 0.6 });
    p.raam(74 + i * 40, -62, 18, 40, { kolommen: 3, rijen: 5, boog: 13, glas: "#4c6a86" });
  }
  p.blok("#a87d5e", 175, -64, 7, 64, { diep: 1 });
  // toren
  p.blok(muur, 0, -196, 66, 196, { diep: 1.8 });
  p.stenen(1, -194, 64, 190, r);
  for (const x of [-2, 60]) p.blok("#a87d5e", x, -192, 8, 192, { diep: 0.9 });
  for (const y of [-196, -140, -84]) p.blok(WIT, -4, y, 74, 4, { diep: 0.9 });
  p.bol(WIT, ...KERK.klok.slice(0, 2), KERK.klok[2] + 3);
  p.bol("#24304a", ...KERK.klok.slice(0, 2), KERK.klok[2] + 1, { diep: 0.4 });
  for (const x of [13, 37]) p.raam(x, -130, 15, 34, { kolommen: 2, rijen: 6, boog: 11, glas: "#39404f" });
  p.raam(25, -76, 16, 26, { kolommen: 2, rijen: 3, boog: 12, glas: "#4c6a86" });
  p.vorm(WIT, (c) => { c.moveTo(17, 0); c.lineTo(17, -26); c.quadraticCurveTo(18, -42, 33, -46); c.quadraticCurveTo(48, -42, 49, -26); c.lineTo(49, 0); c.closePath(); });
  p.vorm("#5b2f2a", (c) => { c.moveTo(20, 0); c.lineTo(20, -25); c.quadraticCurveTo(21, -38, 33, -42); c.quadraticCurveTo(45, -38, 46, -25); c.lineTo(46, 0); c.closePath(); }, { diep: 0.5 });
  p.lijn("rgba(0,0,0,0.35)", 0.9, [[33, 0], [33, -41]]);
  // spits
  p.veel("#4b5464", [[-3, -194], [69, -194], [54, -221], [12, -221]], { diep: 1.3 });
  p.blok(WIT, 14, -236, 38, 17, { diep: 1 });
  for (const x of [18, 29, 40]) p.raam(x, -233, 8, 13, { kolommen: 1, rijen: 1, boog: 5, glas: "#39404f" });
  p.veel("#4b5464", [[10, -236], [56, -236], [33, -284]], { diep: 1.3 });
  p.veel("rgba(255,255,255,0.09)", [[10, -236], [33, -284], [30, -236]], { diep: 0, rand: 0 });
  p.lijn("#2c2f38", 1.4, [[33, -282], [33, -296]]);
  p.sneeuw([[0, -199], [11, -219]], 4.5);
  p.sneeuw([[55, -219], [66, -199]], 4.5);
  p.sneeuw([[12, -238], [32, -281]], 4.5);
  p.sneeuw([[35, -279], [54, -238]], 3.6);
}

// ---------------------------------------------------------------------------
// Tegelhuis: elke quote is een tegeltje in de gevel
// ---------------------------------------------------------------------------

export const tegelhuisMaat = (aantal) => {
  const rijen = Math.max(5, Math.ceil(aantal / 6) + 1);
  return { breed: 96, hoog: 52 + rijen * 13 + 46, rijen };
};

function tegeltje(p, x, y, maat, zaad) {
  const { c } = p;
  c.fillStyle = "#fbfaf4";
  c.fillRect(x, y, maat, maat);
  if (zaad == null) return;
  const r = toeval(`tegel-${zaad}`);
  const blauw = "#2a5aa8";
  c.save();
  c.translate(x + maat / 2, y + maat / 2);
  c.fillStyle = c.strokeStyle = blauw;
  const h = maat / 2 - 0.4;
  for (const [kx, ky] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    c.beginPath();
    c.arc(kx * h, ky * h, 2.3, 0, 7);
    c.save();
    c.clip();
    c.fillRect(-h, -h, h * 2, h * 2);
    c.restore();
  }
  c.lineWidth = 0.8;
  c.beginPath();
  const motief = Math.floor(r() * 5);
  if (motief === 0) for (let i = 0; i < 6; i++) c.ellipse(Math.cos(i * 1.047) * 2, Math.sin(i * 1.047) * 2, 1.5, 0.8, i * 1.047, 0, 7), c.closePath();
  else if (motief === 1) { c.moveTo(-3.4, 1.4); c.quadraticCurveTo(0, 4, 3.4, 1.4); c.lineTo(-3.4, 1.4); c.moveTo(0, 1); c.lineTo(0, -4); c.lineTo(2.8, 0.4); c.closePath(); }
  else if (motief === 2) { c.rect(-1.2, -0.6, 2.4, 4); c.moveTo(-3.4, -3.8); c.lineTo(3.4, 2); c.moveTo(3.4, -3.8); c.lineTo(-3.4, 2); c.stroke(); }
  else if (motief === 3) { c.moveTo(0, -3.8); c.bezierCurveTo(3, -2, 2.4, 1, 0, 1); c.bezierCurveTo(-2.4, 1, -3, -2, 0, -3.8); c.rect(-0.4, 1, 0.8, 3); }
  else { c.ellipse(-0.4, 0.4, 2.8, 1.6, 0, 0, 7); c.moveTo(2, 0); c.lineTo(4, -1.6); c.lineTo(4, 2); c.closePath(); }
  c.fill();
  c.restore();
}

export function tegelhuis(p, ids) {
  const { breed: w, rijen } = tegelhuisMaat(ids.length);
  const H = 48 + rijen * 13;
  p.veel("#5a6272", [[4, -H], [18, -H - 28], [w - 18, -H - 28], [w - 4, -H]], { diep: 1.4 });
  p.sneeuw([[18, -H - 28], [w - 18, -H - 28]], 4.6);
  p.blok("#dfe5ec", 0, -H, w, H, { diep: 1.6 });
  p.blok("#c5d0df", 7.5, -H + 7.5, 81, rijen * 13 + 3, { diep: 0.5 });
  for (let i = 0; i < rijen * 6; i++)
    tegeltje(p, 9 + (i % 6) * 13, -48 - 13 - Math.floor(i / 6) * 13 + 11, 12.2, ids[i]);
  p.blok("#2a5aa8", -3, -H - 4, w + 6, 6);
  p.blok(WIT, -1, -H + 2, w + 2, 2.4, { diep: 0.6 });
  p.sneeuw([[-1, -H - 4], [w + 1, -H - 4]], 3.4);
  deur(p, 41, 25, "#2a5aa8");
  p.raam(11, -33, 20, 23, { kolommen: 3, rijen: 3 });
  p.raam(65, -33, 20, 23, { kolommen: 3, rijen: 3 });
}

// ---------------------------------------------------------------------------
// De garage groeit mee met het aantal afgevinkte klussen
// ---------------------------------------------------------------------------

export const GARAGE_STAPPEN = [
  [0, "een schuurtje"],
  [3, "een echte garage"],
  [8, "een garage met werkplaats"],
  [15, "een garage met twee deuren"],
  [25, "een garage met een toren"],
];

export const garageStap = (klaar) => GARAGE_STAPPEN.findLastIndex(([vanaf]) => klaar >= vanaf);
export const garageMaat = (klaar) => [
  { breed: 84, hoog: 90 },
  { breed: 120, hoog: 112 },
  { breed: 124, hoog: 160 },
  { breed: 196, hoog: 160 },
  { breed: 196, hoog: 220 },
][garageStap(klaar)];

function roldeur(p, x, w, h) {
  p.blok("#2b3038", x - 2.5, -h - 2.5, w + 5, h + 2.5, { diep: 0.7 });
  for (let i = 0; i < 7; i++) p.blok(i % 2 ? "#c23a2d" : "#cf4736", x, -h + (h * i) / 7, w, h / 7, { diep: 0.25, rand: 0.2 });
  p.raam(x + 6, -h + h / 7 + 1, w - 12, h / 7 + 2, { kolommen: 4, rijen: 1, kozijn: "#2b3038" });
}

export function garage(p, klaar, allesKlaar) {
  const stap = garageStap(klaar);
  const r = toeval("garage");
  if (stap === 0) {
    p.veel("#4c4a4f", [[-5, -48], [42, -80], [89, -48]], { diep: 1.4 });
    p.sneeuw([[-3, -50], [42, -80], [87, -50]], 5);
    p.veel("#6d5442", [[2, 0], [2, -50], [42, -76], [82, -50], [82, 0]], { diep: 0.8 });
    for (let i = 1; i < 10; i++) p.lijn("rgba(0,0,0,0.2)", 0.8, [[2 + i * 8, 0], [2 + i * 8, -50 - (i < 5 ? i : 10 - i) * 5]]);
    p.blok("#4e3b2f", 16, -44, 52, 44, { diep: 0.7 });
    p.lijn("#8d6f58", 2.4, [[17, -1], [42, -43]]);
    p.lijn("#8d6f58", 2.4, [[67, -1], [42, -43]]);
    p.lijn("#2f231b", 1.2, [[42, 0], [42, -44]]);
    return;
  }
  const breed = stap >= 3 ? 196 : stap === 2 ? 124 : 120;
  const H = stap >= 2 ? 112 : 66;
  if (stap >= 4) {
    // watertoren met een gouden 924 erop, voor wie bijna klaar is
    p.lijn("#3b414d", 3, [[150, -108], [156, -164]], { diep: 1 });
    p.lijn("#3b414d", 3, [[186, -108], [180, -164]], { diep: 1 });
    p.lijn("#3b414d", 1.4, [[152, -124], [182, -150]]);
    p.lijn("#3b414d", 1.4, [[184, -124], [154, -150]]);
    p.blok("#d9d2c2", 146, -200, 44, 38, { rond: 3, diep: 1.4 });
    p.veel("#c23a2d", [[143, -200], [168, -216], [193, -200]]);
    p.sneeuw([[145, -201], [168, -216], [191, -201]], 4);
    p.tekst("924", 168, -175, { maat: 18, kleur: "#c23a2d", dik: 800 });
  }
  p.blok("#e4ddcc", 0, -H, breed, H, { diep: 1.6 });
  p.blok("#40464f", -3, -H - 5, breed + 6, 7);
  p.sneeuw([[-1, -H - 5], [breed + 1, -H - 5]], 4.6);
  p.blok("rgba(40,45,55,0.16)", 0, -9, breed, 9, { diep: 0, rand: 0 });
  // rode band met naam
  p.blok("#c23a2d", 0, -64, breed, 13, { diep: 0.7 });
  p.tekst("GARAGE", stap >= 3 ? breed / 2 : breed / 2, -54, { maat: 10.5, dik: 800 });
  roldeur(p, 12, 58, 44);
  if (stap >= 3) roldeur(p, 126, 58, 44);
  p.blok("#40464f", 82, -36, 17, 36, { diep: 0.6 });
  p.raam(84.5, -33, 12, 14, { kolommen: 1, rijen: 1 });
  if (stap >= 3) p.raam(104, -33, 14, 16, { kolommen: 2, rijen: 1 });
  if (stap >= 2)
    for (let i = 0; i < Math.floor(breed / 30); i++) p.raam(9 + i * ((breed - 12) / Math.floor(breed / 30)), -100, 20, 24, { kolommen: 3, rijen: 3, kozijn: "#40464f" });
  // stapel banden
  for (let i = 0; i < Math.min(4, 1 + Math.floor(klaar / 4)); i++) {
    p.blok("#26292f", 100 + (r() - 0.5) * 2, -7 - i * 6.4, 17, 6.2, { rond: 3, diep: 0.8 });
  }
  if (allesKlaar) {
    p.lijn("#caa03a", 1.6, [[20, -H - 4], [20, -H - 26]]);
    p.vorm("#eebf47", (c) => { c.moveTo(12, -H - 28); c.lineTo(28, -H - 28); c.lineTo(25, -H - 38); c.lineTo(15, -H - 38); c.closePath(); });
  }
}

/** Benzinepomp uit de jaren tachtig. */
export function pomp(p) {
  p.blok("#cfc6b6", -3, -3, 26, 3, { diep: 0.6 });
  p.blok("#e4ddcc", 1, -38, 18, 35, { rond: 2 });
  p.blok("#c23a2d", 1, -19, 18, 16, { diep: 0.3 });
  p.blok("#2b3038", 4, -34, 12, 9, { diep: 0.4 });
  p.tekst("1,98", 10, -27.5, { maat: 5, kleur: "#ffd98a", dik: 700 });
  p.bol("#f5f0e4", 10, -46, 8);
  p.tekst("SUPER", 10, -44.5, { maat: 4.4, kleur: "#c23a2d", dik: 800 });
  p.vorm("rgba(0,0,0,0)", () => {}, { diep: 0 });
  p.c.strokeStyle = "#22252b";
  p.c.lineWidth = 1.6;
  p.c.beginPath();
  p.c.moveTo(19, -30);
  p.c.bezierCurveTo(28, -28, 26, -6, 20, -10);
  p.c.stroke();
  p.sneeuw([[5, -52], [10, -54], [15, -52]], 3);
}

// ---------------------------------------------------------------------------
// De 924, overgetrokken van een foto recht van opzij. Neus naar rechts, dus je ziet de kant van de tankdop.
// ---------------------------------------------------------------------------

export const AUTO = { breed: 124, hoog: 40 };
export const WIELEN = [[29, -8.9], [103, -8.9]];

export function koets(k) {
  k.moveTo(2, -25);
  k.lineTo(4.4, -27.9);
  k.quadraticCurveTo(16, -28.7, 27, -30);
  k.quadraticCurveTo(30.6, -30.8, 34.8, -37.3);
  k.quadraticCurveTo(43, -38.4, 52.5, -38.3);
  k.quadraticCurveTo(59, -38.2, 62.7, -37);
  k.lineTo(79.5, -26.2);
  k.quadraticCurveTo(85, -26.6, 91.4, -25.6);
  k.quadraticCurveTo(105.4, -23.9, 114.6, -21);
  k.quadraticCurveTo(120, -18.8, 122.8, -15.7);
  k.lineTo(121, -14.6);
  k.lineTo(120.4, -9.4);
  k.lineTo(117.7, -7);
  k.lineTo(91, -7.7);
  k.lineTo(40, -7.8);
  k.lineTo(17.4, -8.5);
  k.lineTo(8.5, -10.8);
  k.lineTo(6.1, -18.7);
  k.lineTo(2, -19);
  k.closePath();
}

/** Lichtmetaal met gekruiste spaken, zwart naafdopje en vier bouten. */
function wiel(p, x, y) {
  const { c } = p;
  p.bol("#23252a", x, y, 9.6, { diep: 0.5, rand: 0.15 });
  c.strokeStyle = "rgba(255,255,255,0.09)";
  c.lineWidth = 0.5;
  c.beginPath();
  c.arc(x, y, 8, 0, 7);
  c.stroke();
  p.bol("#d6d6d0", x, y, 6.5, { diep: 0.25, rand: 0.4 });
  p.bol("#2a2c30", x, y, 5.75, { diep: 0, rand: 0 });
  c.strokeStyle = "#dedfda";
  c.lineWidth = 0.34;
  c.beginPath();
  for (let i = 0; i < 20; i++) {
    const h = (i / 20) * Math.PI * 2;
    for (const d of [0.55, -0.55]) {
      c.moveTo(x + Math.cos(h) * 2.2, y + Math.sin(h) * 2.2);
      c.lineTo(x + Math.cos(h + d) * 5.85, y + Math.sin(h + d) * 5.85);
    }
  }
  c.stroke();
  p.bol("#c6c7c2", x, y, 2.45, { diep: 0, rand: 0 });
  p.bol("#3a3b3f", x, y, 1.25, { diep: 0, rand: 0 });
  for (let i = 0; i < 4; i++) p.bol("#3a3b3f", x + Math.cos(0.8 + i * 1.571) * 1.85, y + Math.sin(0.8 + i * 1.571) * 1.85, 0.36, { diep: 0, rand: 0 });
}

/**
 * Wat hij op een feestdag aanheeft komt mee: een andere kleur lak en een patroon erop (zie verkleed.js).
 * Met `deel` teken je alleen de schaduw ("onder"), de koets ("boven") of de wielen, voor als hij staat te veren.
 */
export function auto(p, { lak = "#777a82", verf = null, zweef = 0, doppen = null } = {}, deel = null) {
  const { c } = p;
  const zwart = "#1b1d21";
  const wielen = () => {
    for (const [x, y] of WIELEN) wiel(p, x, y);
    doppen?.(p);
  };
  if (deel === "wielen") return wielen();
  // schaduw, uitlaat en de zwarte dorpel
  if (!zweef && deel !== "boven") {
    c.fillStyle = "rgba(15,14,28,0.34)";
    c.beginPath();
    c.ellipse(64, -0.4, 58, 1.7, 0, 0, 7);
    c.fill();
  }
  if (deel === "onder") return;
  p.veel("#4a4540", [[3, -12], [12, -10.4], [18, -9.4], [18, -7.6], [11, -8.6], [3, -10.2]], { diep: 0.4, rand: 0.2 });
  p.veel(zwart, [[16, -9.4], [116, -9], [113, -5.6], [91, -4.7], [40, -4.8], [18, -6.6]], { diep: 0.6, rand: 0.12 });

  // Koets, met de spiegeling van de lucht boven en het donkere stuk onder de vouw
  p.vorm(lak, koets, { diep: 1.2, rand: 0.5 });
  c.save();
  c.beginPath();
  koets(c);
  c.clip();
  verf?.(p);
  const glans = c.createLinearGradient(0, -31, 0, -7.6);
  glans.addColorStop(0, "rgba(168,184,214,0.3)");
  glans.addColorStop(0.36, "rgba(180,194,220,0.38)");
  glans.addColorStop(0.42, "rgba(236,232,236,0.5)");
  glans.addColorStop(0.5, "rgba(228,222,222,0.36)");
  glans.addColorStop(0.64, "rgba(210,206,206,0.12)");
  glans.addColorStop(0.655, "rgba(34,38,38,0.24)");
  glans.addColorStop(1, "rgba(24,28,28,0.44)");
  c.fillStyle = glans;
  c.fillRect(0, -40, 124, 34);
  // de lucht spiegelt ook in de motorkap en het voorscherm
  const kap = c.createLinearGradient(80, 0, 122, 0);
  kap.addColorStop(0, "rgba(160,180,216,0)");
  kap.addColorStop(0.35, "rgba(158,178,214,0.3)");
  kap.addColorStop(1, "rgba(130,156,204,0.42)");
  c.fillStyle = kap;
  c.beginPath();
  c.moveTo(80, -28);
  c.lineTo(126, -28);
  c.lineTo(122.6, -15.2);
  c.quadraticCurveTo(114, -19, 104, -20.4);
  c.quadraticCurveTo(92, -21.4, 80, -21.8);
  c.fill();
  // wielkasten
  c.fillStyle = "#101216";
  for (const [x, y] of WIELEN) {
    c.beginPath();
    c.ellipse(x, y + 0.6, 11.4, 10.8, 0, Math.PI, 0);
    c.lineTo(x + 11.4, 0);
    c.lineTo(x - 11.4, 0);
    c.fill();
  }
  c.restore();

  // Achterruit met zijn zwarte rubber, dat overloopt in het spoilertje
  p.vorm("#7fb0c4", (k) => { k.moveTo(8.6, -30); k.quadraticCurveTo(21, -34.6, 34.7, -37.3); k.quadraticCurveTo(30.8, -31.4, 27, -30.6); k.lineTo(10, -29.4); k.closePath(); }, { diep: 0.3, rand: 0.5 });
  c.fillStyle = "rgba(255,255,255,0.3)";
  c.beginPath();
  c.moveTo(12, -31);
  c.quadraticCurveTo(22, -34.6, 33, -36.7);
  c.lineTo(30.6, -34.6);
  c.quadraticCurveTo(20, -32.8, 12, -30.6);
  c.fill();
  p.vorm(zwart, (k) => {
    k.moveTo(1.8, -29.9);
    k.quadraticCurveTo(5.6, -30.6, 10, -30.1);
    k.lineTo(26.6, -31);
    k.quadraticCurveTo(30.2, -31.6, 34.2, -37.3);
    k.lineTo(35.3, -37.4);
    k.quadraticCurveTo(31, -30.6, 27, -29.9);
    k.lineTo(10.4, -28.3);
    k.lineTo(4.6, -27.8);
    k.quadraticCurveTo(1.9, -28.6, 1.8, -29.9);
    k.closePath();
  }, { diep: 0.5, rand: 0 });
  p.lijn("rgba(255,255,255,0.22)", 0.25, [[2.4, -29.8], [6, -30.1], [10, -29.8], [26.6, -30.7]]);
  p.lijn("rgba(0,0,0,0.6)", 0.25, [[13, -30], [13.2, -28.6]]);

  // Voorruit, wissers en de zijruiten
  p.lijn(zwart, 1.3, [[62.5, -37], [79.4, -26.4]], { rond: false });
  p.lijn("#4f6463", 0.55, [[63.6, -36.5], [78.6, -27.1]]);
  p.lijn(zwart, 0.6, [[79.6, -26.8], [84.6, -26.9]]);
  p.lijn(zwart, 0.32, [[35.4, -37], [44, -37.4], [54, -37.2], [61.6, -36.1], [70, -31], [78, -25.9]]);
  const zijruit = (k) => {
    k.moveTo(46.7, -35.9);
    k.lineTo(53.9, -35.9);
    k.quadraticCurveTo(59.4, -35.5, 64.5, -32.6);
    k.quadraticCurveTo(70, -29.2, 74.8, -25.5);
    k.lineTo(49, -25.1);
    k.closePath();
  };
  const achterzijruit = (k) => {
    k.moveTo(44.9, -35.9);
    k.lineTo(39.6, -35.8);
    k.quadraticCurveTo(38.2, -35.7, 37.4, -34.6);
    k.lineTo(33.7, -29.4);
    k.quadraticCurveTo(33, -28.1, 34.6, -27.7);
    k.lineTo(46.6, -25.5);
    k.closePath();
  };
  p.vorm(zwart, zijruit, { diep: 0.3, rand: 0 });
  p.vorm(zwart, achterzijruit, { diep: 0.3, rand: 0 });
  p.veel(zwart, [[44.8, -36.1], [46.8, -36.1], [49.2, -25], [46.4, -25.3]], { diep: 0, rand: 0 });
  const glas = (pad, mx, my, krimp) => {
    c.save();
    c.translate(mx, my);
    c.scale(krimp, krimp - 0.02);
    c.translate(-mx, -my);
    c.beginPath();
    pad(c);
    c.restore();
    c.fillStyle = "#7f9da6";
    c.fill();
    c.save();
    c.clip();
    // de wijnrode voorstoel, half achter de deurstijl, en het lage achterbankje
    c.fillStyle = "#5e2a35";
    c.beginPath();
    c.moveTo(49.6, -24);
    c.lineTo(45.4, -31.6);
    c.quadraticCurveTo(45, -33.6, 47.2, -33.8);
    c.quadraticCurveTo(49.4, -33.9, 50.2, -31.8);
    c.lineTo(54.6, -24);
    c.fill();
    c.beginPath();
    c.moveTo(33, -26);
    c.lineTo(35.6, -29);
    c.quadraticCurveTo(37.4, -29.8, 39, -28.4);
    c.lineTo(42, -25);
    c.fill();
    c.fillStyle = "rgba(225,240,245,0.26)";
    c.beginPath();
    c.moveTo(mx - 9, my + 7);
    c.lineTo(mx + 3, my - 7);
    c.lineTo(mx + 8, my - 7);
    c.lineTo(mx - 3, my + 7);
    c.fill();
    c.restore();
  };
  glas(zijruit, 57, -30, 0.93);
  glas(achterzijruit, 41, -31, 0.88);
  // stuur, net zichtbaar
  p.lijn("rgba(20,20,24,0.8)", 0.7, [[63.6, -26], [65.2, -29.4]]);

  // Deurnaad, greep, tankdop, knipperlichtje en spiegel
  const naad = "rgba(16,17,24,0.7)";
  c.strokeStyle = naad;
  c.lineWidth = 0.42;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(47, -25.3);
  c.quadraticCurveTo(45.6, -21, 46.6, -17.6);
  c.quadraticCurveTo(47.4, -13, 49.2, -9);
  c.lineTo(80.2, -8.8);
  c.quadraticCurveTo(82.6, -14.6, 81.2, -20.4);
  c.quadraticCurveTo(80.8, -23.4, 76.8, -25.5);
  c.stroke();
  c.beginPath();
  c.arc(30.6, -26.2, 1.75, 0, 7);
  c.strokeStyle = "rgba(16,17,24,0.42)";
  c.lineWidth = 0.35;
  c.stroke();
  p.blok("#2c2e34", 50, -22.7, 2.8, 2.1, { rond: 0.7, diep: 0, rand: 0 });
  p.blok(zwart, 47.6, -22, 6.8, 0.95, { rond: 0.4, diep: 0.2, rand: 0 });
  p.lijn("rgba(255,255,255,0.3)", 0.18, [[48, -21.8], [54, -21.8]]);
  p.blok("#f0941f", 87.2, -18.7, 1.9, 1.15, { rond: 0.3, diep: 0.15, rand: 0 });
  p.lijn("rgba(255,240,200,0.7)", 0.22, [[87.6, -18.4], [88.6, -18.4]]);
  p.vorm("#25272c", (k) => { k.moveTo(69.6, -25.4); k.lineTo(72.1, -25.4); k.lineTo(72, -23.5); k.quadraticCurveTo(71, -22.8, 69, -23.4); k.closePath(); }, { diep: 0.2, rand: 0 });
  p.vorm(zwart, (k) => { k.moveTo(68.9, -28.9); k.lineTo(71.4, -28.7); k.quadraticCurveTo(72.4, -28.4, 72.4, -27.4); k.lineTo(72.2, -25.1); k.lineTo(68.7, -25); k.quadraticCurveTo(67.9, -25.1, 68, -26); k.lineTo(68.2, -28.2); k.quadraticCurveTo(68.3, -28.9, 68.9, -28.9); }, { diep: 0.6, rand: 0 });
  p.lijn("rgba(255,255,255,0.35)", 0.22, [[68.8, -28.6], [71.4, -28.4], [72.1, -27.6]]);
  p.lijn("rgba(255,255,255,0.16)", 0.2, [[69.3, -28.2], [69.1, -25.3]]);

  // Achterlicht en achterbumper
  p.veel(zwart, [[1.8, -24.2], [4.8, -24.1], [7, -16.2], [1.7, -16.6]], { diep: 0.2, rand: 0 });
  p.veel("#f0911c", [[2, -23.8], [4.5, -23.8], [5.1, -21.5], [2.2, -21.5]], { diep: 0, rand: 0 });
  p.veel("#b81d2c", [[2.3, -21.2], [5.2, -21.2], [5.8, -18.9], [2.5, -18.9]], { diep: 0, rand: 0 });
  for (const [x, y] of [[2.6, -23.4], [2.9, -20.8]]) p.lijn("rgba(255,255,255,0.4)", 0.22, [[x, y], [x + 1.7, y]]);
  p.vorm(meng(lak, "#14141f", 0.1), (k) => { k.moveTo(1.7, -17.2); k.lineTo(6.8, -16.3); k.lineTo(8.3, -12); k.lineTo(2.2, -13); k.quadraticCurveTo(0.3, -13.4, 0.2, -15); k.quadraticCurveTo(0.2, -16.9, 1.7, -17.2); }, { diep: 0.5, rand: 0.3 });
  p.vorm(zwart, (k) => k.roundRect(0.1, -15.7, 6.5, 1.5, 0.7), { diep: 0.2, rand: 0 });
  p.lijn(naad, 0.45, [[6.2, -18.6], [8.5, -11.2]]);

  // Voorbumper met knipperlicht, en het lipje eronder
  p.vorm(zwart, (k) => { k.moveTo(114, -7.9); k.lineTo(117.9, -7.2); k.quadraticCurveTo(117.6, -6.2, 117.2, -5.4); k.quadraticCurveTo(116.6, -5.8, 115.4, -6.2); k.closePath(); }, { diep: 0.2, rand: 0 });
  p.vorm(zwart, (k) => {
    k.moveTo(120.4, -15);
    k.quadraticCurveTo(121.6, -15.9, 123.4, -15.7);
    k.quadraticCurveTo(125, -15.4, 124.5, -14.6);
    k.lineTo(124.1, -11.7);
    k.lineTo(120.4, -9.3);
    k.closePath();
  }, { diep: 0.5, rand: 0 });
  p.lijn("rgba(255,255,255,0.3)", 0.25, [[121, -15], [122.4, -15.3], [124.2, -15]]);
  p.veel("#e58a1f", [[121.2, -14.1], [124.1, -14], [123.8, -12], [121.2, -11.7]], { diep: 0, rand: 0 });
  p.lijn("rgba(255,235,190,0.55)", 0.25, [[121.6, -13.7], [123.7, -13.6]]);
  p.lijn("#74777d", 0.35, [[120.9, -11.2], [123.8, -11.5]]);
  kapnaad(p); // de klaplampen zelf tekent beeld.js, want die bewegen

  if (!deel) wielen();
  p.sneeuw([[37, -37.6], [58, -37.9]], 3.4);
  p.sneeuw([[86, -26], [110, -22]], 3);
  p.sneeuw([[10, -30.8], [28, -35.6]], 2.6);
}

// ---------------------------------------------------------------------------
// Gebouwen bij plannen. De rest van de voorraad staat in reserve.js; daar wordt ook gekozen.
// ---------------------------------------------------------------------------

export const PLEK_MAAT = {
  pagode: { breed: 104, hoog: 190 },
  italie: { breed: 132, hoog: 176 },
  bungalow: { breed: 128, hoog: 86 },
  brouwerij: { breed: 126, hoog: 150 },
  blokken: { breed: 96, hoog: 104 },
  bioscoop: { breed: 112, hoog: 126 },
  cafe: { breed: 100, hoog: 118 },
  vuurtoren: { breed: 74, hoog: 200 },
};

export const PLEK_TEKENING = {
  pagode(p) {
    p.blok("#cfc6b6", 4, -7, 96, 7);
    let y = -7;
    for (let i = 0; i < 4; i++) {
      const w = 62 - i * 11;
      const h = 27 - i * 2;
      const x = 52 - w / 2;
      p.blok("#f0e7d6", x, y - h, w, h, { diep: 0.9 });
      for (let k = 0; k <= 4; k++) p.blok("#a5352b", x + (k * (w - 3)) / 4, y - h, 3, h, { diep: 0.4 });
      for (let k = 0; k < 4; k++) if (i || k !== 1) p.raam(x + 5 + (k * (w - 3)) / 4, y - h + 7, (w - 3) / 4 - 7, h - 13, { kolommen: 2, rijen: 3, kozijn: "#5b2620", glas: "#51606a" });
      y -= h;
      const d = w / 2 + 17 - i * 1.4;
      p.vorm("#39485c", (c) => {
        c.moveTo(52 - d, y - 1);
        c.quadraticCurveTo(52 - w / 2 + 3, y - 3, 52 - w / 2 + 5, y - 13);
        c.lineTo(52 + w / 2 - 5, y - 13);
        c.quadraticCurveTo(52 + w / 2 - 3, y - 3, 52 + d, y - 1);
        c.quadraticCurveTo(52, y + 5, 52 - d, y - 1);
      }, { diep: 1.4 });
      p.sneeuw([[52 - d + 5, y - 3], [52 - w / 2 + 4, y - 11]], 3.6);
      p.sneeuw([[52 + w / 2 - 4, y - 11], [52 + d - 5, y - 3]], 3.6);
      y -= 11;
    }
    p.lijn("#caa03a", 1.8, [[52, y], [52, y - 22]], { diep: 0.6 });
    for (let i = 0; i < 4; i++) p.lijn("#caa03a", 1.4, [[48 + i * 0.6, y - 5 - i * 4], [56 - i * 0.6, y - 5 - i * 4]]);
  },

  italie(p) {
    const r = toeval("italie");
    // scheve campanile
    p.c.save();
    p.c.rotate(0.055);
    p.blok("#efe3cb", 6, -128, 34, 130, { diep: 1.5 });
    for (let i = 0; i < 5; i++) {
      p.blok("#fbf5e6", 3, -128 + i * 25, 40, 3, { diep: 0.7 });
      if (i < 4) for (let k = 0; k < 3; k++) p.raam(9.5 + k * 10, -120 + i * 25, 7, 14, { kolommen: 1, rijen: 1, boog: 5, kozijn: "#fbf5e6", glas: "#6b5a56" });
    }
    p.blok("#efe3cb", 11, -146, 24, 18);
    p.raam(18, -143, 10, 13, { kolommen: 1, rijen: 1, boog: 6, glas: "#6b5a56" });
    p.veel("#c2694a", [[8, -146], [23, -160], [38, -146]]);
    p.sneeuw([[10, -147], [23, -160], [36, -147]], 3.6);
    p.c.restore();
    // trattoria
    p.veel("#c2694a", [[46, -58], [54, -74], [126, -74], [134, -58]], { diep: 1.3 });
    for (let i = 0; i < 9; i++) p.lijn("rgba(80,30,20,0.3)", 0.9, [[56 + i * 8.4, -73], [51 + i * 9.4, -59]]);
    p.sneeuw([[55, -74], [125, -74]], 4.4);
    p.blok("#e3ae6b", 50, -59, 80, 59, { diep: 1.2 });
    p.stenen(51, -57, 78, 20, r, "rgba(255,255,255,0.12)", 14);
    for (const x of [57, 106]) p.raam(x, -52, 11, 15, { luik: "#3f6b4d", rijen: 2 });
    p.tekst("TRATTORIA", 90, -29.5, { maat: 8, kleur: "#6b2a22", dik: 700 });
    for (let i = 0; i < 3; i++) p.raam(56 + i * 25, -24, 18, 24, { kolommen: 2, rijen: 1, boog: 10 });
    for (const x of [48, 132]) { p.lijn("#4a3a2c", 2, [[x, 0], [x, -10]]); p.vorm("#38593f", (c) => c.ellipse(x, -30, 5.5, 22, 0, 0, 7)); }
  },

  bungalow(p) {
    // glazen koepel met palmboom
    p.vorm("rgba(166,205,204,0.55)", (c) => { c.arc(92, -8, 34, Math.PI, 0); c.closePath(); }, { diep: 1 });
    p.lijn("#6b4a33", 3, [[92, -8], [94, -22], [91, -33]], { diep: 0.6 });
    for (const [dx, dy] of [[-15, 3], [-11, -7], [0, -9], [12, -6], [15, 4]])
      p.vorm("#4c7f4c", (c) => { c.moveTo(91, -33); c.quadraticCurveTo(91 + dx * 0.6, -36 + dy, 91 + dx, -30 + dy); c.quadraticCurveTo(91 + dx * 0.5, -32 + dy * 0.6, 91, -33); }, { diep: 0.6 });
    p.c.strokeStyle = "rgba(255,255,255,0.8)";
    p.c.lineWidth = 1;
    p.c.beginPath();
    for (const k of [0.25, 0.55, 0.82]) p.c.ellipse(92, -8, 34 * k, 34, 0, Math.PI, 0);
    p.c.moveTo(61, -24); p.c.lineTo(123, -24);
    p.c.stroke();
    p.vel.ramen.push({ x: 70, y: -30, w: 44, h: 20, kolommen: 1, rijen: 1, boog: 0, zacht: 0, zaad: 0.3 });
    p.sneeuw([[72, -35], [82, -41], [92, -42.5], [102, -41], [112, -35]], 3.4);
    p.blok("#8e6b4b", 54, -8, 74, 8, { diep: 0.7 });
    // huisje
    p.veel("#7a4437", [[-6, -30], [30, -62], [66, -30]], { diep: 1.5 });
    p.sneeuw([[-4, -32], [30, -62], [64, -32]], 5);
    p.veel("#b98a5c", [[2, 0], [2, -31], [30, -56], [58, -31], [58, 0]], { diep: 0.8 });
    for (let i = 1; i < 6; i++) p.lijn("rgba(60,30,15,0.22)", 0.8, [[2, -i * 6], [58, -i * 6]]);
    p.raam(8, -27, 22, 18, { kolommen: 2, rijen: 1 });
    p.raam(24.5, -45, 11, 9, { kolommen: 2, rijen: 1 });
    deur(p, 39, 20, "#3f6b4d", { stoep: false, w: 12 });
  },

  brouwerij(p) {
    const r = toeval("bier");
    p.blok("#7c3f35", 96, -140, 13, 142, { diep: 1.3 });
    p.blok(WIT, 94, -144, 17, 5);
    p.tekst("B", 102.5, -127, { maat: 9, kleur: WIT, dik: 800 });
    p.tekst("I", 102.5, -118, { maat: 9, kleur: WIT, dik: 800 });
    p.tekst("E", 102.5, -109, { maat: 9, kleur: WIT, dik: 800 });
    p.tekst("R", 102.5, -100, { maat: 9, kleur: WIT, dik: 800 });
    for (let i = 0; i < 3; i++) p.veel("#59606c", [[i * 40 - 1, -78], [i * 40 + 27, -98], [i * 40 + 41, -78]], { diep: 1 });
    for (let i = 0; i < 3; i++) p.sneeuw([[i * 40 + 1, -80], [i * 40 + 27, -98]], 4);
    p.blok("#a5503d", 0, -79, 122, 79, { diep: 1.3 });
    p.stenen(1, -78, 120, 76, r);
    p.blok(WIT, -2, -81, 126, 3.6, { diep: 0.7 });
    p.raam(10, -62, 52, 50, { kolommen: 5, rijen: 4, boog: 18, glas: "#8a6a3e", ervoor: true });
    // koperen ketel achter het raam
    p.vorm("#d58a4a", (c) => { c.moveTo(20, -13); c.lineTo(20, -32); c.quadraticCurveTo(22, -44, 36, -47); c.quadraticCurveTo(50, -44, 52, -32); c.lineTo(52, -13); c.closePath(); }, { diep: 0.6 });
    p.roeden(p.c, 10, -62, 52, 50, 5, 4, "rgba(245,240,228,0.85)");
    deur(p, 74, 27, "#24473f", { w: 16 });
    p.raam(100, -34, 13, 22, { rijen: 3 });
    for (let i = 0; i < 3; i++) p.raam(72 + i * 16, -68, 9, 14, { rijen: 2, kolommen: 1, boog: 6 });
  },

  blokken(p) {
    // huis van blokjes
    const m = 12;
    const kleuren = { d: "#5d4632", h: "#a7814f", s: "#8b8e91", g: "#9cc4c4", r: "#7a3f30", b: "#6f9a4c", l: "#c49c62" };
    const plan = ["...rr...", "..rrrr..", ".rrrrrr.", "rrhhhhrr", ".hghhgh.", ".hghhgh.", ".shddhs.", "bssddssb"];
    plan.forEach((rij, y) =>
      [...rij].forEach((blok, x) => {
        if (blok === ".") return;
        const [px, py] = [x * m, -(plan.length - y) * m];
        if (blok === "g") p.raam(px + 1, py + 1, m - 2, m - 2, { kolommen: 2, rijen: 2, kozijn: "#5d4632" });
        else {
          p.blok(kleuren[blok], px, py, m, m, { diep: 0.7, rand: 0.35 });
          const r = toeval(`${x}-${y}`);
          for (let i = 0; i < 4; i++) {
            p.c.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.13)" : "rgba(0,0,0,0.13)";
            p.c.fillRect(px + Math.floor(r() * 4) * 3, py + Math.floor(r() * 4) * 3, 3, 3);
          }
        }
        if (blok === "r" && (y === 0 || plan[y - 1][x] === ".")) p.sneeuw([[px + 1.5, py], [px + m - 1.5, py]], 4);
      }),
    );
  },

  bioscoop(p, naam) {
    p.blok("#39435c", 0, -100, 112, 100, { diep: 1.5 });
    p.veel("#465273", [[20, -100], [20, -112], [92, -112], [92, -100]], { diep: 1 });
    p.sneeuw([[21, -112], [91, -112]], 4);
    p.sneeuw([[1, -100], [18, -100]], 4);
    p.sneeuw([[94, -100], [111, -100]], 4);
    for (let i = 0; i < 5; i++) p.blok("#d8a746", 26 + i * 14, -108, 3, 42, { diep: 0.6 });
    // verticale lichtbak
    p.blok("#c23a2d", 96, -122, 14, 68, { diep: 1.3 });
    [..."BIOS"].forEach((l, i) => p.tekst(l, 103, -107 + i * 14, { maat: 11, dik: 800, kleur: "#ffe9bd" }));
    // luifel met wat er draait
    p.blok("#d8a746", -4, -64, 104, 4);
    p.blok("#fff6df", -2, -60, 100, 19);
    p.blok("#d8a746", -4, -41, 104, 4);
    p.tekst("VANAVOND", 48, -53.4, { maat: 5, kleur: "#c23a2d", dik: 700 });
    p.tekst(String(naam).toUpperCase(), 48, -44.4, { maat: 8, kleur: "#23283a", dik: 800, breed: 94 });
    p.vel.ramen.push({ x: -2, y: -60, w: 100, h: 19, kolommen: 1, rijen: 1, boog: 0, zacht: 0.22, zaad: 0.1 });
    for (const x of [8, 78]) p.raam(x, -30, 18, 22, { kolommen: 1, rijen: 1, kozijn: "#d8a746" });
    p.blok("#23283a", 34, -34, 34, 34, { diep: 0.6 });
    p.raam(36, -31, 14, 30, { kolommen: 1, rijen: 2, kozijn: "#c23a2d" });
    p.raam(53, -31, 14, 30, { kolommen: 1, rijen: 2, kozijn: "#c23a2d" });
  },

  cafe(p, naam) {
    const r = toeval("cafe");
    p.veel("#4d5563", [[-3, -80], [12, -108], [88, -108], [103, -80]], { diep: 1.4 });
    p.sneeuw([[12, -108], [88, -108]], 4.6);
    p.blok("#2f5d4a", 0, -81, 100, 81, { diep: 1.2 });
    p.stenen(1, -80, 98, 30, r, "rgba(255,255,255,0.08)", 12);
    p.blok(WIT, -2, -83, 104, 4);
    for (let i = 0; i < 3; i++) p.raam(12 + i * 30, -74, 16, 21, { rijen: 3 });
    p.blok("#1f3d32", 4, -47, 92, 10, { diep: 0.8 });
    p.tekst("CAFÉ", 50, -39.2, { maat: 8.6, kleur: "#ecc56a", dik: 700 });
    p.raam(7, -33, 26, 25, { kolommen: 4, rijen: 2, ervoor: true });
    p.raam(67, -33, 26, 25, { kolommen: 4, rijen: 2, ervoor: true });
    deur(p, 43, 24, "#6b2a22");
    // terras
    for (const x of [16, 80]) {
      p.lijn("#3a3a40", 1.3, [[x, 0], [x, -10]]);
      p.blok("#e7ddc9", x - 7, -11.6, 14, 2.2, { diep: 0.6 });
      p.blok("#d8a746", x - 3, -16, 3, 4.6, { diep: 0.3 });
      p.blok("#fff8e6", x - 3, -17, 3, 1.4, { diep: 0 });
    }
  },

  vuurtoren(p) {
    p.vorm("#d6c08e", (c) => { c.moveTo(-6, 0); c.quadraticCurveTo(12, -12, 37, -13); c.quadraticCurveTo(62, -12, 80, 0); c.closePath(); });
    for (let i = 0; i < 6; i++) {
      const b = (y) => 19 - (y / 150) * 7;
      const [y1, y2] = [10 + i * 24, 10 + (i + 1) * 24];
      p.veel(i % 2 ? WIT : "#c23a2d", [[37 - b(y1), -y1], [37 - b(y2), -y2], [37 + b(y2), -y2], [37 + b(y1), -y1]], { diep: i ? 0.3 : 1.2 });
    }
    for (const y of [-48, -92, -130]) p.raam(33.5, y, 7, 11, { kolommen: 1, rijen: 2, boog: 4 });
    p.blok("#2b3038", 21, -159, 32, 5);
    p.blok("#f3e2ae", 28, -176, 18, 17, { diep: 0.7 });
    p.vel.ramen.push({ x: 28, y: -176, w: 18, h: 17, kolommen: 3, rijen: 1, boog: 0, zaad: 0, altijd: true });
    p.vorm("#c23a2d", (c) => { c.moveTo(25, -176); c.quadraticCurveTo(28, -188, 37, -191); c.quadraticCurveTo(46, -188, 49, -176); c.closePath(); });
    p.sneeuw([[28, -181], [37, -191], [46, -181]], 3.6);
    deur(p, 31, 20, "#24473f", { stoep: false, w: 12 });
  },
};

// ---------------------------------------------------------------------------
// Bouwplaats: een plan dat nog moet komen
// ---------------------------------------------------------------------------

export const BOUW = { breed: 104, hoog: 150 };

function regels(tekst, max) {
  const uit = [""];
  for (const woord of String(tekst).split(/\s+/)) {
    if ((uit.at(-1) + " " + woord).trim().length > max && uit.at(-1)) uit.push("");
    uit[uit.length - 1] = (uit.at(-1) + " " + woord).trim();
  }
  return uit.slice(0, 2);
}

/** `stap` 0: alleen een bord. 1: fundering en stenen (er is een idee wanneer). 2: steigers en een kraan (datum geprikt). */
export function bouwplaats(p, { naam, stap, wanneer }) {
  const r = toeval(`bouw-${naam}`);
  p.vorm("#b79a70", (c) => { c.moveTo(2, 0); c.quadraticCurveTo(20, -5, 50, -4); c.quadraticCurveTo(86, -6, 103, 0); c.closePath(); }, { diep: 0.6 });
  if (stap === 2) {
    // hijskraan
    p.lijn("#dda52f", 3.4, [[90, 0], [90, -138]], { diep: 1 });
    for (let i = 0; i < 12; i++) p.lijn("#8e6718", 0.8, [[88.4, -i * 11], [91.6, -(i + 1) * 11]]);
    p.lijn("#dda52f", 2.8, [[104, -132], [16, -132]], { diep: 1 });
    p.lijn("#6b5a30", 0.8, [[90, -146], [24, -132]]);
    p.lijn("#6b5a30", 0.8, [[90, -146], [103, -132]]);
    p.lijn("#6b5a30", 0.8, [[34, -132], [34, -104]]);
    p.blok("#a9533f", 27, -104, 14, 7);
    p.blok("#40464f", 86, -128, 8, 9);
    // half huis in de steigers
    p.blok("#b8644a", 34, -62, 50, 62, { diep: 1.2 });
    p.stenen(35, -60, 48, 58, r);
    for (const [x, y] of [[41, -52], [63, -52], [41, -27], [63, -27]]) p.blok("#2f2b38", x, y, 13, 17, { diep: 0, rand: 0 });
    for (const x of [30, 58, 88]) p.lijn("#9aa0a8", 1.2, [[x, 0], [x, -74]], { diep: 0.7 });
    for (const y of [-24, -48, -70]) p.blok("#c79a5c", 28, y, 62, 2.4, { diep: 0.8 });
  } else if (stap === 1) {
    p.blok("#a9a7a2", 32, -7, 66, 7);
    for (let rij = 0; rij < 3; rij++) for (let k = 0; k < 4; k++) p.blok(kies(r, STEEN), 66 + k * 7.4, -13.6 - rij * 5.6, 7, 5.2, { diep: 0.4 });
    p.vorm("#cdb585", (c) => { c.moveTo(34, -6); c.quadraticCurveTo(46, -24, 60, -6); c.closePath(); });
    p.lijn("#7a5a3a", 1.8, [[49, -12], [55, -30]], { diep: 0.5 });
  } else {
    for (const x of [44, 70, 96]) p.blok("#c79a5c", x, -13, 2.6, 13, { diep: 0.6 });
    p.lijn("#d0452f", 1.4, [[45, -10.5], [58, -8.5], [71, -10.5], [84, -8.5], [97, -10.5]]);
    for (let i = 0; i < 6; i++) p.vorm("#7d9a55", (c) => { const x = 50 + i * 9; c.moveTo(x, 0); c.lineTo(x + 1.4, -5 - r() * 5); c.lineTo(x + 3, 0); }, { diep: 0.4 });
  }
  // het bord
  const tekst = regels(naam, 13);
  const h = 27 + tekst.length * 9 + (wanneer ? 8 : 0);
  p.lijn("#7a5a3a", 2.4, [[7, 0], [7, -h + 4]], { diep: 0.6 });
  p.lijn("#7a5a3a", 2.4, [[55, 0], [55, -h + 4]], { diep: 0.6 });
  p.blok("#fbf7ec", 0, -h - 10, 62, h - 4, { diep: 1.3, rond: 1.5 });
  p.blok("#1f5aa6", 0, -h - 10, 62, 11, { diep: 0, rand: 0.2, rond: 1.5 });
  p.tekst("Hier komt", 31, -h - 2, { maat: 7, dik: 600 });
  tekst.forEach((regel, i) => p.tekst(regel, 31, -h + 10.5 + i * 9, { maat: 8.6, kleur: "#1d2433", dik: 800, breed: 57 }));
  if (wanneer) p.tekst(wanneer, 31, -h + 10 + tekst.length * 9, { maat: 5.8, kleur: "#5d6675", dik: 600, breed: 57 });
  p.sneeuw([[1, -h - 10], [61, -h - 10]], 4);
}

// ---------------------------------------------------------------------------
// Kippenhok, hek en andere kleine dingen
// ---------------------------------------------------------------------------

export const HOK = { breed: 88, hoog: 84 };

export function kippenhok(p) {
  for (const x of [10, 74]) p.blok("#5d4632", x, -16, 4, 16);
  p.veel("#a83a2e", [[4, -15], [4, -50], [44, -74], [84, -50], [84, -15]], { diep: 1.4 });
  for (let i = 1; i < 10; i++) p.lijn("rgba(0,0,0,0.16)", 0.8, [[4 + i * 8, -15], [4 + i * 8, -50 - (i < 5 ? i : 10 - i) * 4.6]]);
  p.lijn("#4c4a4f", 5, [[-2, -47], [44, -76], [90, -47]], { diep: 1 });
  p.sneeuw([[-1, -50], [44, -79], [89, -50]], 5);
  p.blok(WIT, 14, -42, 20, 27, { diep: 0.7 });
  p.vorm("#2b2024", (c) => { c.moveTo(17, -15); c.lineTo(17, -31); c.arc(24, -31, 7, Math.PI, 0); c.lineTo(31, -15); c.closePath(); }, { diep: 0 });
  p.raam(48, -40, 22, 15, { kolommen: 3, rijen: 2 });
  p.vorm(WIT, (c) => { c.moveTo(44, -54); c.bezierCurveTo(36, -60, 40, -66, 44, -62); c.bezierCurveTo(48, -66, 52, -60, 44, -54); });
  // loopplank
  p.veel("#8e6b4b", [[18, -15], [30, -15], [14, 0], [0, 0]], { diep: 0.8 });
  for (let i = 1; i < 5; i++) p.lijn("#5d4632", 1, [[18 - i * 3.6, -15 + i * 3], [30 - i * 3.2, -15 + i * 3]]);
}

export function hek(p, w) {
  for (const y of [-9, -17]) p.blok("#efe8d8", 0, y, w, 2.8, { diep: 0.7 });
  for (let x = 2; x < w; x += 9) p.veel("#f7f1e3", [[x, 0], [x, -20], [x + 2.4, -23.4], [x + 4.8, -20], [x + 4.8, 0]], { diep: 0.7 });
  p.sneeuw([[1, -18], [w - 1, -18]], 2.4);
}

export function plaatsnaambord(p, naam, einde = false) {
  for (const x of [10, 74]) p.blok("#8c9097", x, -56, 3, 56, { diep: 0.7 });
  p.blok("#fbfaf6", 0, -62, 87, 25, { rond: 3, diep: 1.2 });
  p.blok("#1f5aa6", 1.6, -60.4, 83.8, 21.8, { rond: 2.2, diep: 0, rand: 0.15 });
  p.tekst(naam, 43.5, -45.4, { maat: 13, dik: 700, breed: 78 });
  if (einde) p.lijn("#d0302c", 3, [[4, -40.5], [83, -58.5]], { rond: false });
  p.sneeuw([[2, -62], [85, -62]], 4);
}

export function hectometerpaal(p, km) {
  p.blok("#f3f1ea", 0, -25, 13, 25, { rond: 1.4 });
  p.blok("#2f7a4c", 1.4, -23.5, 10.2, 13, { diep: 0, rand: 0.2, rond: 1 });
  p.tekst(String(km), 6.5, -14.6, { maat: 5.4, dik: 700, breed: 9.4 });
  p.sneeuw([[1, -25], [12, -25]], 2.6);
}

export function lantaarn(p) {
  p.blok("#23352f", 5, -5, 8, 5);
  p.blok("#23352f", 7.6, -62, 2.8, 58);
  p.blok("#23352f", 6, -40, 6, 2, { diep: 0.4 });
  p.veel("#23352f", [[3, -64], [15, -64], [13, -61], [5, -61]]);
  p.veel("#e8dcae", [[4.4, -64], [13.6, -64], [15.4, -76], [2.6, -76]], { diep: 0.4 });
  p.lijn("#23352f", 0.8, [[9, -64], [9, -76]]);
  p.veel("#23352f", [[1, -76], [17, -76], [9, -84]]);
  p.sneeuw([[3, -78], [9, -84], [15, -78]], 3);
}

export function bank(p) {
  for (const x of [4, 32]) p.blok("#23352f", x, -10, 2.6, 10, { diep: 0.6 });
  p.blok("#8e6b4b", 0, -12, 39, 3.2);
  p.blok("#9b7755", 0, -20, 39, 3);
  p.blok("#9b7755", 0, -25, 39, 3);
  p.sneeuw([[1, -25], [38, -25]], 2.8);
}

export function fiets(p, kleur) {
  const { c } = p;
  c.lineCap = "round";
  for (const x of [8, 32]) {
    c.strokeStyle = "#22242b";
    c.lineWidth = 1.5;
    c.beginPath();
    c.arc(x, -8, 7.2, 0, 7);
    c.stroke();
    c.lineWidth = 0.3;
    c.beginPath();
    for (let i = 0; i < 8; i++) c.moveTo(x, -8), c.lineTo(x + Math.cos(i * 0.785) * 7, -8 + Math.sin(i * 0.785) * 7);
    c.stroke();
  }
  p.lijn(kleur, 1.7, [[8, -8], [18, -8], [29, -19], [14, -18], [18, -8]], { diep: 0.6 });
  p.lijn(kleur, 1.7, [[8, -8], [14, -18]]);
  p.lijn(kleur, 1.7, [[32, -8], [28.5, -21]]);
  p.lijn("#22242b", 1.5, [[28.5, -21], [26, -24], [22.6, -23]]);
  p.lijn("#22242b", 2.4, [[11, -21], [16, -21]]);
  p.lijn(kleur, 1.4, [[14, -18], [13.4, -21]]);
  p.blok("#8e6b4b", 3, -20, 8, 1.6, { diep: 0.3 });
}

/** De rode knop waar je niet op moet drukken. */
export function knopPaal(p) {
  p.blok("#40464f", 9, -26, 4, 26);
  p.blok("#e8b83a", 2, -44, 18, 19, { rond: 2 });
  p.bol("#8f1f18", 11, -33.4, 6.6, { diep: 0.5 });
  p.bol("#e0342a", 11, -34.6, 6, { diep: 0.7, rand: 0.6 });
  p.lijn("#7a5a3a", 2, [[32, 0], [32, -34]], { diep: 0.5 });
  p.blok("#fbf7ec", 21, -42, 40, 15, { rond: 1.4 });
  p.tekst("Niet op", 41, -35.6, { maat: 6, kleur: "#1d2433", dik: 700 });
  p.tekst("drukken", 41, -29.6, { maat: 6, kleur: "#1d2433", dik: 700 });
  p.sneeuw([[3, -44], [19, -44]], 2.6);
  p.sneeuw([[22, -42], [60, -42]], 2.6);
}

export function kerstboom(p) {
  p.blok("#5d4632", 27, -12, 6, 12);
  for (let i = 0; i < 5; i++) {
    const b = 29 - i * 5;
    const y = -9 - i * 18;
    p.vorm(i % 2 ? "#2c5a43" : "#25503b", (c) => {
      c.moveTo(30 - b, y);
      for (let k = 0; k < 6; k++) c.quadraticCurveTo(30 - b + ((k + 0.5) * b) / 3, y + 5, 30 - b + ((k + 1) * b) / 3, y);
      c.lineTo(30, y - 31);
      c.closePath();
    }, { diep: 1 });
    p.sneeuw([[30 - b * 0.7, y - 7], [30 - b * 0.25, y - 20]], 3.2);
    p.sneeuw([[30 + b * 0.3, y - 18], [30 + b * 0.75, y - 6]], 3.2);
  }
  p.vorm("#f3c64f", (c) => { for (let i = 0; i < 10; i++) { const h = (i / 10) * Math.PI * 2 - Math.PI / 2; const s = i % 2 ? 2.6 : 6.4; c.lineTo(30 + Math.cos(h) * s, -114 + Math.sin(h) * s); } c.closePath(); });
}
/** Lampjes in de kerstboom: [x, y, kleur]. */
export const KERSTLAMPJES = (() => {
  const r = toeval("lampjes");
  return Array.from({ length: 30 }, (_, i) => {
    const y = 10 + r() * 92;
    const b = 26 * (1 - y / 118);
    return [30 + (r() * 2 - 1) * b, -y, ["#ffd36b", "#ff7d5c", "#8fd0ff", "#fff1c9"][i % 4]];
  });
})();

export function oliebollenkraam(p) {
  p.blok("#c23a2d", 0, -26, 74, 26, { diep: 1.2 });
  for (let i = 0; i < 6; i++) p.blok("#f5f0e4", 3 + i * 12.4, -26, 5, 26, { diep: 0.2, rand: 0 });
  p.blok("#3a2620", 3, -48, 68, 22, { diep: 0.4 });
  p.vel.ramen.push({ x: 3, y: -48, w: 68, h: 22, kolommen: 1, rijen: 1, boog: 0, zacht: 0.55, zaad: 0.05 });
  p.blok("#8e6b4b", -2, -28, 78, 3.4);
  for (let i = 0; i < 9; i++) p.bol("#b47a3c", 11 + (i % 5) * 7 + Math.floor(i / 5) * 3.5, -31 - Math.floor(i / 5) * 4.4, 3.3, { diep: 0.4 });
  for (let i = 0; i < 8; i++)
    p.vorm(i % 2 ? "#f5f0e4" : "#c23a2d", (c) => { const x = -3 + i * 10; c.moveTo(x, -60); c.lineTo(x + 10, -60); c.lineTo(x + 10, -47); c.arc(x + 5, -47, 5, 0, Math.PI); c.closePath(); }, { diep: 0.7, rand: 0.2 });
  p.blok("#fbf7ec", 9, -73, 56, 12, { rond: 2 });
  p.tekst("OLIEBOLLEN", 37, -64.4, { maat: 8, kleur: "#c23a2d", dik: 800 });
  p.sneeuw([[-1, -60], [75, -60]], 4);
}

// ---------------------------------------------------------------------------
// Bomen
// ---------------------------------------------------------------------------

const BLAD = {
  lente: ["#a9c26a", "#bfd183", "#98b65c"],
  zomer: ["#5f8a4c", "#6f9a55", "#4f7a45"],
  herfst: ["#d08a3a", "#c2632f", "#dba94a"],
};

function takken(p, x, y, hoek, lengte, dikte, r, uiteinden) {
  const [nx, ny] = [x + Math.cos(hoek) * lengte, y + Math.sin(hoek) * lengte];
  p.lijn("#4d3b33", dikte, [[x, y], [nx, ny]], { diep: dikte > 1.6 ? 0.5 : 0 });
  if (dikte < 0.75 || lengte < 5) return uiteinden.push([nx, ny]);
  const n = r() < 0.35 ? 3 : 2;
  for (let i = 0; i < n; i++)
    takken(p, nx, ny, hoek + (i - (n - 1) / 2) * (0.5 + r() * 0.35) + (r() - 0.5) * 0.25, lengte * (0.68 + r() * 0.14), dikte * 0.68, r, uiteinden);
}

/** Rondere boom voor op het plein. De stam staat op LINDE.stam; ruim vel, want de takken gaan alle kanten op. */
export const LINDE = { breed: 140, hoog: 132, stam: 70 };
export function linde(p, zaad, seizoen) {
  const r = toeval(`linde-${zaad}`);
  const uit = [];
  takken(p, LINDE.stam, 0, -Math.PI / 2, 27, 4.4, r, uit);
  if (seizoen !== "winter")
    for (let i = 0; i < 3; i++)
      for (const [x, y] of uit) if (r() < 0.62) p.bol(kies(r, BLAD[seizoen]), x + (r() - 0.5) * 10, y + (r() - 0.5) * 9, 4.5 + r() * 5.5, { diep: 0.8, rand: 0.2 });
  p.sneeuw(uit.filter((_, i) => i % 4 === 0).slice(0, 1).flatMap(([x, y]) => [[x, y], [x + 1, y]]), 2);
}

/** Populier langs de polderweg. `groei` van 0 (net geplant) tot 1 (volgroeid). */
export function populier(p, zaad, seizoen, groei) {
  const r = toeval(`populier-${zaad}`);
  const h = 26 + groei * 92;
  const x = 20;
  if (groei < 0.45) {
    p.lijn("#a88657", 1.8, [[x - 5, 0], [x - 5, -h * 0.55]], { diep: 0.5 });
    p.lijn("#d9c9a0", 1.2, [[x - 5, -h * 0.48], [x, -h * 0.5]]);
  }
  p.lijn("#54443b", 1.4 + groei * 2.6, [[x, 0], [x, -h * 0.92]], { diep: 0.6 });
  const n = Math.round(8 + groei * 16);
  for (let i = 0; i < n; i++) {
    const t = 0.22 + (0.74 * i) / n;
    const kant = i % 2 ? 1 : -1;
    const lang = (1 - t) * (9 + groei * 13) + 3.5;
    const [ex, ey] = [x + kant * lang * 0.52, -h * t - lang * 0.98];
    p.lijn("#54443b", 0.6 + groei * 0.5, [[x, -h * t], [x + kant * lang * 0.36, -h * t - lang * 0.42], [ex, ey]]);
    if (seizoen !== "winter") for (let b = 0; b < 2; b++) p.vorm(kies(r, BLAD[seizoen]), (c) => c.ellipse(ex - kant * b * 3, ey + b * 4, 3.4 + groei * 2.6, 5.2 + groei * 4, kant * 0.35, 0, 7), { diep: 0.6, rand: 0.2 });
  }
}

/** Knotwilg aan de waterkant. */
export function knotwilg(p, zaad, seizoen) {
  const r = toeval(`wilg-${zaad}`);
  p.c.translate(16, 0); // ruimte aan de zijkant voor de takken
  p.vorm("#5c4a3d", (c) => { c.moveTo(20, 0); c.quadraticCurveTo(25, -14, 21, -27); c.quadraticCurveTo(20, -35, 30, -35); c.quadraticCurveTo(40, -35, 38, -26); c.quadraticCurveTo(34, -14, 40, 0); c.closePath(); });
  for (let i = 0; i < 19; i++) {
    const h = -Math.PI * (0.08 + (0.84 * i) / 18) + (r() - 0.5) * 0.12;
    const l = 20 + r() * 14;
    const [x, y] = [30 + Math.cos(h) * 8, -33 + Math.sin(h) * 3];
    p.lijn("#7a5f48", 1.1, [[x, y], [x + Math.cos(h) * l, y + Math.sin(h) * l]]);
    if (seizoen !== "winter") for (let b = 1; b < 5; b++) p.vorm(kies(r, BLAD[seizoen]), (c) => c.ellipse(x + (Math.cos(h) * l * b) / 4, y + (Math.sin(h) * l * b) / 4, 4, 2, h, 0, 7), { diep: 0.4, rand: 0.15 });
  }
  p.sneeuw([[23, -35], [37, -35]], 3.6);
}

// ---------------------------------------------------------------------------
// Verder weg: molen, boerderij, bomenrij, kerkje
// ---------------------------------------------------------------------------

export const MOLEN = { breed: 96, hoog: 150, as: [48, -112] };

export function molen(p) {
  p.veel("#7c4a3c", [[20, 0], [24, -44], [72, -44], [76, 0]], { diep: 1 });
  p.stenen(22, -42, 52, 40, toeval("molen"));
  p.raam(30, -32, 10, 15);
  p.raam(56, -32, 10, 15);
  p.blok("#4f3e33", 43, -24, 11, 24, { diep: 0.4 });
  p.veel("#6a5a48", [[27, -46], [35, -104], [61, -104], [69, -46]], { diep: 1.3 });
  p.lijn("rgba(0,0,0,0.18)", 1, [[42, -46], [44, -104]]);
  p.lijn("rgba(0,0,0,0.18)", 1, [[55, -46], [53, -104]]);
  p.raam(44, -78, 8, 10);
  p.blok("#e9e1cf", 12, -49, 72, 3.4, { diep: 1.2 });
  for (let x = 13; x < 84; x += 7) p.lijn("#e9e1cf", 0.9, [[x, -49], [x, -57]]);
  p.lijn("#e9e1cf", 1.2, [[12, -57], [84, -57]]);
  p.vorm("#4d3f36", (c) => { c.moveTo(31, -102); c.quadraticCurveTo(32, -124, 48, -127); c.quadraticCurveTo(65, -124, 65, -102); c.closePath(); }, { diep: 1.2 });
  p.sneeuw([[34, -114], [48, -127], [62, -114]], 4);
}

export function boerderij(p) {
  p.veel("#8a5a44", [[-4, -22], [22, -58], [104, -58], [128, -22]], { diep: 1.2 });
  p.sneeuw([[-2, -25], [22, -58], [104, -58], [126, -25]], 4.4);
  p.blok("#a9533f", 6, -24, 112, 24, { diep: 0.6 });
  for (const x of [18, 44, 86]) p.raam(x, -18, 11, 12);
  p.blok("#2f5d4a", 64, -19, 13, 19, { diep: 0.4 });
}

export function bomenrij(p, zaad, seizoen) {
  const r = toeval(`rij-${zaad}`);
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 17 + r() * 6;
    const h = 30 + r() * 24;
    if (seizoen === "winter") {
      for (let k = -3; k <= 3; k++) p.lijn("#6a5b56", 1, [[x, 0], [x, -h * 0.4], [x + k * 3.2, -h + Math.abs(k) * 3.5]]);
    } else p.vorm(kies(r, BLAD[seizoen]), (c) => c.ellipse(x, -h * 0.55, 8 + r() * 4, h * 0.5, 0, 0, 7), { diep: 0.6 });
  }
}

export function windmolens(p) {
  for (const [x, h] of [[20, 78], [62, 64], [100, 72]]) p.veel("#dfe3e6", [[x - 1.3, 0], [x - 0.7, -h], [x + 0.7, -h], [x + 1.3, 0]], { diep: 0.3 });
}
export const WIEKEN_VER = [[20, -78], [62, -64], [100, -72]];

export function kerkjeVer(p) {
  p.blok("#8d8791", 0, -34, 16, 34, { diep: 0.4 });
  p.veel("#6f6b78", [[-2, -34], [8, -62], [18, -34]], { diep: 0.4 });
  p.blok("#8d8791", 16, -20, 34, 20, { diep: 0.4 });
  p.veel("#6f6b78", [[14, -20], [22, -32], [46, -32], [52, -20]], { diep: 0.4 });
}

// ---------------------------------------------------------------------------
// Lucht en water
// ---------------------------------------------------------------------------

export function luchtballon(p, kleur) {
  p.vorm(kleur, (c) => { c.moveTo(26, -22); c.bezierCurveTo(20, -36, 2, -44, 2, -64); c.arc(30, -66, 28, Math.PI, 0); c.bezierCurveTo(58, -44, 40, -36, 34, -22); c.closePath(); }, { diep: 1.6 });
  const { c } = p;
  c.save();
  c.beginPath();
  c.moveTo(26, -22);
  c.bezierCurveTo(20, -36, 2, -44, 2, -64);
  c.arc(30, -66, 28, Math.PI, 0);
  c.bezierCurveTo(58, -44, 40, -36, 34, -22);
  c.clip();
  c.fillStyle = "rgba(255,255,255,0.5)";
  for (const [x, b] of [[9, 6], [25, 10], [45, 6]]) {
    c.beginPath();
    c.moveTo(30, -96);
    c.quadraticCurveTo(x - 3, -66, 28 + (x - 30) * 0.12, -20);
    c.lineTo(30 + (x - 30) * 0.12 + 1, -20);
    c.quadraticCurveTo(x + b, -66, 30, -96);
    c.fill();
  }
  c.restore();
  p.lijn("#5d4632", 0.7, [[26, -22], [25, -11]]);
  p.lijn("#5d4632", 0.7, [[34, -22], [35, -11]]);
  p.blok("#9b7244", 24, -11, 12, 9, { rond: 1.6 });
  p.lijn("#6b4a2c", 0.8, [[24, -7], [36, -7]]);
}

export function sloep(p) {
  p.vorm("#efe8d8", (c) => { c.moveTo(0, -12); c.quadraticCurveTo(30, -7, 66, -13); c.quadraticCurveTo(62, 0, 50, 2); c.lineTo(14, 2); c.quadraticCurveTo(3, 0, 0, -12); });
  p.vorm("#2d4a73", (c) => { c.moveTo(3.4, -5); c.quadraticCurveTo(30, -1, 62.6, -5); c.quadraticCurveTo(58, 1, 50, 2); c.lineTo(14, 2); c.quadraticCurveTo(6, 1, 3.4, -5); }, { diep: 0.3 });
  p.blok("#8e6b4b", 22, -12, 9, 2, { diep: 0.4 });
  p.blok("#8e6b4b", 40, -12, 9, 2, { diep: 0.4 });
}

export function eend(p, soort) {
  const lijf = soort === "zwaan" ? "#f7f5ee" : soort === "woerd" ? "#b9b2a6" : "#a1805a";
  if (soort === "zwaan") {
    p.vorm(lijf, (c) => { c.moveTo(4, -2); c.quadraticCurveTo(0, -14, 12, -13); c.quadraticCurveTo(24, -12, 27, -4); c.quadraticCurveTo(16, 3, 4, -2); });
    p.lijn(lijf, 3.2, [[25, -5], [29, -11], [27, -17], [28.5, -22]], { diep: 0.5 });
    p.bol(lijf, 29.5, -23, 2.7, { diep: 0.4 });
    p.veel("#e08a2c", [[31.6, -24], [36, -22], [31.6, -21.4]], { diep: 0 });
    return;
  }
  p.vorm(lijf, (c) => { c.moveTo(1, -7); c.quadraticCurveTo(5, -4, 9, -7); c.quadraticCurveTo(16, -9, 19, -3); c.quadraticCurveTo(10, 2, 4, -1); c.closePath(); });
  p.bol(soort === "woerd" ? "#2c6a52" : "#8a6a48", 18.4, -8.6, 3, { diep: 0.4 });
  p.veel("#e3a93a", [[20.8, -9.4], [24.6, -8], [20.8, -7]], { diep: 0 });
}

/** Paneel van de kade of de wal, 120 breed. Loopt aan beide kanten door. */
export function kade(p) {
  p.blok("#b7a591", -1, 0, 122, 26, { diep: 0, rand: 0 });
  const { c } = p;
  c.fillStyle = "rgba(70,50,40,0.13)";
  for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) if ((x + y) % 2) c.fillRect(x * 10 - (y % 2) * 5, 1 + y * 5, 9.2, 4.2);
  p.blok("#e2dac9", -1, 24, 122, 4, { diep: 0, rand: 0.4 });
  p.blok("#7f4a3f", -1, 28, 122, 18, { diep: 0, rand: 0 });
  c.fillStyle = "rgba(255,255,255,0.1)";
  for (let y = 0; y < 4; y++) for (let x = 0; x < 13; x++) c.fillRect(x * 10 - (y % 2) * 5, 29 + y * 4.4, 8.8, 3.2);
  c.fillStyle = "rgba(20,15,30,0.28)";
  c.fillRect(-1, 28, 122, 2.4);
}

export function wal(p, zaad, seizoen) {
  const r = toeval(`wal-${zaad}`);
  const gras = { winter: "#8f9a66", lente: "#8fb05c", zomer: "#7fa050", herfst: "#a39a55" }[seizoen];
  p.blok(gras, -1, 0, 122, 30, { diep: 0, rand: 0 });
  p.blok("#a7a29b", -1, 8, 122, 13, { diep: 0, rand: 0.25 });
  const { c } = p;
  c.fillStyle = "rgba(255,255,255,0.75)";
  for (let x = 8; x < 120; x += 30) c.fillRect(x, 13.8, 14, 1.4);
  c.fillStyle = "rgba(30,50,20,0.14)";
  c.fillRect(-1, 30, 122, 16);
  p.blok("#6f7a49", -1, 29, 122, 17, { diep: 0, rand: 0.2 });
  for (let i = 0; i < 26; i++) {
    const x = r() * 118;
    const h = 5 + r() * 10;
    p.lijn(seizoen === "winter" || seizoen === "herfst" ? "#b99d61" : "#5c7d43", 1, [[x, 46], [x + (r() - 0.5) * 3, 46 - h]]);
    if (r() < 0.3) p.lijn("#5b3d2a", 1.8, [[x, 46 - h], [x, 43 - h]]);
  }
}
/** Dezelfde panelen met sneeuw erop. */
/** Einde van de kademuur: een gemetselde hoek met een deksteen. */
export function kadeHoek(p) {
  p.blok("#7f4a3f", 2, 20, 16, 27, { diep: 1.2 });
  p.stenen(3, 24, 14, 20, toeval("hoek"));
  p.blok("#e2dac9", 0, 16, 20, 6, { diep: 0.8 });
  p.sneeuw([[2, 16], [18, 16]], 3);
}

export function sneeuwKade(p) {
  p.blok("#eef2fa", -1, 0, 122, 25, { diep: 0, rand: 0 });
  const { c } = p;
  c.fillStyle = "rgba(120,135,175,0.2)";
  for (let i = 0; i < 9; i++) c.fillRect(4 + i * 13.4, 8 + (i % 3) * 5, 8, 1.6);
  p.blok("#ffffff", -1, 23, 122, 5, { diep: 0, rand: 0 });
}

// ---------------------------------------------------------------------------
// De supermarkt
// ---------------------------------------------------------------------------

export const SUPER = { breed: 214, hoog: 112 };

export function supermarkt(p) {
  const { c } = p;
  const r = toeval("schappen");
  const B = SUPER.breed;
  const LIJST = "#b9bfc0";

  // Lichte baksteen boven de winkel, met een donkere luifel eronder
  p.blok("#bba588", 0, -106, B, 106, { diep: 1.6 });
  p.stenen(1, -104, B - 2, 26, r, "rgba(255,245,225,0.26)", 120);
  p.stenen(1, -104, B - 2, 26, r, "rgba(80,55,35,0.16)", 110);
  p.blok("#6d6660", -2, -109, B + 4, 4, { diep: 0.8 });
  p.sneeuw([[0, -109], [B, -109]], 5);

  // Glazen pui over de hele breedte, vijf vakken met de schuifdeuren in het midden
  p.blok("#3a3e44", 0, -74, B, 74, { diep: 0.4 });
  const vak = B / 5;
  for (let i = 0; i < 5; i++) {
    const x = i * vak + 2.4;
    const w = vak - 4.8;
    const deur = i === 2;
    p.raam(x, -70, w, deur ? 24 : 68, { kolommen: deur ? 1 : 2, rijen: 1, kozijn: LIJST, glas: "#b9c6c4" });
    p.vel.ramen.at(-1).zacht = 0.34;
    // lampjes in het plafond
    for (let k = 0; k < 4; k++) p.bol("#fff6dc", x + 5 + (k * (w - 10)) / 3, -66.4, 1.1, { diep: 0, rand: 0 });
    if (deur) {
      for (const k of [0, 1]) {
        p.raam(x + (k * w) / 2 + 0.8, -43, w / 2 - 1.6, 43, { kolommen: 1, rijen: 1, kozijn: LIJST, glas: "#a9babb" });
        p.vel.ramen.at(-1).zacht = 0.5;
      }
      continue;
    }
    for (let rij = 0; rij < 4; rij++) {
      for (let k = x + 1.5; k < x + w - 3; k += 3.9) {
        c.fillStyle = kies(r, ["#c23a2d", "#e2a02e", "#3d6f94", "#5d8a4f", "#efe6d2", "#7a4a78", "#d8762f"]);
        const h = 4 + r() * 3;
        if (r() < 0.9) c.fillRect(k, -6 - rij * 9.4 - h, 2.9, h);
      }
      c.fillStyle = "#8d8a80";
      c.fillRect(x, -6 - rij * 9.4, w, 1);
    }
    p.roeden(c, x, -70, w, 68, 2, 1, LIJST);
  }
  p.blok("#33363c", -4, -80, B + 8, 7, { diep: 1.3 });
  p.sneeuw([[-3, -80], [B + 3, -80]], 3);

  // Blauwe lichtlijn langs de hele pui, en het naambord boven de deur
  p.blok("#8fcbe8", 2, -48.4, B - 4, 2.2, { diep: 0.4, rand: 0 });
  p.vel.ramen.push({ x: 2, y: -48.4, w: B - 4, h: 2.2, kolommen: 1, rijen: 1, boog: 0, zacht: 1, kleur: "#a5dcf7", zaad: 0.02 });
  p.blok("#9ccbe0", B / 2 - 54, -70, 108, 19, { diep: 1, rond: 2 });
  p.tekst("SUPERMARKT", B / 2, -56, { maat: 13.6, kleur: "#1f3a52", dik: 800 });
  // 's Avonds is het bord zelf verlicht, dus dan komt de tekst er opnieuw overheen
  p.vel.ramen.push({ x: B / 2 - 53, y: -69, w: 106, h: 17, kolommen: 1, rijen: 1, boog: 0, zacht: 0.96, kleur: "#b4def0", zaad: 0.02, bord: { tekst: "SUPERMARKT", x: B / 2, y: -56, maat: 13.6, kleur: "#1f3a52" } });
}

// ---------------------------------------------------------------------------
// De bakkerij: de gevel is een snee brood met hagelslag
// ---------------------------------------------------------------------------

export const BAKKERIJ = { breed: 92, hoog: 128 };

function bruinbrood(p, x, y, w, h, kleur, sneden = 3) {
  p.vorm(kleur, (c) => {
    c.moveTo(x, y);
    c.quadraticCurveTo(x - 0.8, y - h, x + w * 0.2, y - h);
    c.lineTo(x + w * 0.8, y - h);
    c.quadraticCurveTo(x + w + 0.8, y - h, x + w, y);
    c.closePath();
  }, { diep: 0.4, rand: 0.35 });
  for (let i = 1; i <= sneden; i++) p.lijn("rgba(255,240,205,0.75)", 0.6, [[x + (w * i) / (sneden + 1) - 0.8, y - h + 0.9], [x + (w * i) / (sneden + 1) + 0.8, y - h * 0.5]]);
}

export function bakkerij(p) {
  const { c } = p;
  const r = toeval("hagelslag");
  // Schoorsteen
  p.blok("#8c4038", 65, -126, 11, 44);
  p.stenen(66, -124, 9, 30, r);
  p.blok("#5e3833", 63.4, -128, 14.2, 3.6);
  p.sneeuw([[64, -128], [77, -128]], 3);

  // De snee brood: korst, kruim en een laag hagelslag met een rand die uitloopt
  const snee = (k, d) => {
    k.moveTo(7 + d, 0);
    k.lineTo(7 + d, -70);
    k.bezierCurveTo(-3 + d, -74, -4 + d, -108 + d, 22, -112 + d);
    k.bezierCurveTo(36, -116 + d, 56, -116 + d, 70, -112 + d);
    k.bezierCurveTo(96 - d, -108 + d, 95 - d, -74, 85 - d, -70);
    k.lineTo(85 - d, 0);
    k.closePath();
  };
  p.vorm("#a8662f", (k) => snee(k, 0), { diep: 1.6 });
  p.vorm("#f1dcae", (k) => snee(k, 3.4), { diep: 0.3 });
  c.fillStyle = "rgba(190,140,80,0.35)";
  for (let i = 0; i < 46; i++) {
    c.beginPath();
    c.ellipse(13 + r() * 66, -46 - r() * 60, 0.5 + r() * 0.9, 0.4 + r() * 0.5, r() * 3, 0, 7);
    c.fill();
  }
  c.save();
  c.beginPath();
  snee(c, 5);
  c.clip();
  // boter
  p.vorm("#f6e08e", (k) => {
    k.moveTo(-4, -120);
    k.lineTo(96, -120);
    k.lineTo(96, -82);
    for (const [bx, by] of [[84, -74], [70, -83], [58, -75], [45, -84], [32, -76], [18, -83], [6, -75]]) k.quadraticCurveTo(bx + 7, by, bx, by - 3);
    k.lineTo(-4, -80);
    k.closePath();
  }, { diep: 0.5 });
  const korrels = ["#3a2119", "#4b2a1d", "#5d3524", "#2c1812"];
  c.lineCap = "round";
  for (let i = 0; i < 470; i++) {
    const [x, y, h] = [6 + r() * 80, -112 + r() ** 0.9 * 31, r() * 3.1];
    c.strokeStyle = korrels[i % 4];
    c.lineWidth = 1.05;
    c.beginPath();
    c.moveTo(x - Math.cos(h) * 1.3, y - Math.sin(h) * 1.3);
    c.lineTo(x + Math.cos(h) * 1.3, y + Math.sin(h) * 1.3);
    c.stroke();
    if (i % 3 === 0) {
      c.strokeStyle = "rgba(255,225,190,0.3)";
      c.lineWidth = 0.3;
      c.beginPath();
      c.moveTo(x - Math.cos(h) * 0.9, y - Math.sin(h) * 0.9 - 0.3);
      c.lineTo(x + Math.cos(h) * 0.9, y + Math.sin(h) * 0.9 - 0.3);
      c.stroke();
    }
  }
  c.restore();
  p.sneeuw([[9, -106], [22, -112], [45, -115], [64, -113]], 4.4);
  p.sneeuw([[79, -109], [87, -102]], 3.6);

  // Zolderraam in de hagelslag, en een bord
  p.raam(39, -103, 14, 14, { boog: 6, rijen: 2 });
  p.blok("#fbf7ec", 16, -66, 60, 12.5, { rond: 2.4 });
  p.tekst("BAKKERIJ", 46, -56.6, { maat: 9.4, kleur: "#7a3f1c", dik: 800 });

  // Etalage met brood
  p.blok("#7a3f1c", 11, -45, 43, 39, { diep: 0.7 });
  p.blok("#5b3a28", 13.4, -42.6, 38.2, 33, { diep: 0, rand: 0 });
  p.blok("#a87446", 13.4, -28.6, 38.2, 1.8, { diep: 0.5 });
  p.blok("#a87446", 13.4, -11.6, 38.2, 2.2, { diep: 0.5 });
  bruinbrood(p, 15.4, -28.6, 10.6, 6.4, "#c07c3c");
  bruinbrood(p, 27.6, -28.6, 10.6, 6.4, "#a3602b");
  p.bol("#cf914a", 44.6, -31.6, 3.5, { diep: 0.4 });
  p.lijn("rgba(255,240,205,0.75)", 0.6, [[42.8, -33], [46.4, -30.4]]);
  p.lijn("rgba(255,240,205,0.75)", 0.6, [[46.4, -33], [42.8, -30.4]]);
  // boterhammen met hagelslag, op een bordje
  for (const x of [16, 28.4]) {
    p.vorm("#b9763a", (k) => { k.moveTo(x, -12); k.lineTo(x, -19); k.quadraticCurveTo(x - 1.6, -23.6, x + 5, -23.6); k.quadraticCurveTo(x + 11.6, -23.6, x + 10, -19); k.lineTo(x + 10, -12); k.closePath(); }, { diep: 0.5 });
    p.vorm("#f1dcae", (k) => { k.moveTo(x + 1, -12.6); k.lineTo(x + 1, -19); k.quadraticCurveTo(x, -22.6, x + 5, -22.6); k.quadraticCurveTo(x + 10, -22.6, x + 9, -19); k.lineTo(x + 9, -12.6); k.closePath(); }, { diep: 0, rand: 0 });
    c.strokeStyle = "#3f241a";
    c.lineWidth = 0.75;
    for (let i = 0; i < 34; i++) {
      const [bx, by, h] = [x + 1.9 + r() * 6.2, -21.2 + r() * 7.8, r() * 3.1];
      c.beginPath();
      c.moveTo(bx - Math.cos(h) * 0.6, by - Math.sin(h) * 0.6);
      c.lineTo(bx + Math.cos(h) * 0.6, by + Math.sin(h) * 0.6);
      c.stroke();
    }
  }
  // stokbroden in een mand
  for (const [dx, h] of [[0, -0.2], [2.6, 0], [5.2, 0.18]]) p.lijn("#c98a45", 2, [[43.4 + dx, -13], [43.4 + dx + h * 14, -25.6]], { diep: 0.4 });
  p.veel("#8a5f3a", [[41.4, -18], [51, -18], [49.8, -11.8], [42.6, -11.8]], { diep: 0.4 });
  c.fillStyle = "rgba(255,255,255,0.13)";
  c.beginPath();
  c.moveTo(13.4, -20);
  c.lineTo(33, -42.6);
  c.lineTo(22, -42.6);
  c.lineTo(13.4, -32);
  c.fill();
  p.vel.ramen.push({ x: 13.4, y: -42.6, w: 38.2, h: 33, kolommen: 1, rijen: 1, boog: 0, zacht: 0.34, zaad: 0.05 });

  deur(p, 63, 27, "#7a3f1c", { w: 14 });

  // Luifel
  for (let i = 0; i < 8; i++)
    p.vorm(i % 2 ? WIT : "#c98a45", (k) => {
      const x = 6.4 + i * 6.4;
      k.moveTo(x, -50);
      k.lineTo(x + 6.4, -50);
      k.lineTo(x + 6.4, -40);
      k.arc(x + 3.2, -40, 3.2, 0, Math.PI);
      k.closePath();
    }, { diep: 0.7, rand: 0.25 });
  p.sneeuw([[7, -50], [57, -50]], 3);

  // Krakeling aan een stang, zoals dat hoort bij een bakker
  p.lijn("#2b2320", 1.2, [[85, -60], [98, -60]]);
  p.lijn("#2b2320", 0.8, [[94, -60], [94, -56]]);
  c.save();
  c.translate(94, -49.4);
  for (const [kleur, dik] of [["#8a4f1f", 3], ["#e0a245", 2]]) {
    c.strokeStyle = kleur;
    c.lineWidth = dik;
    c.beginPath();
    c.moveTo(-3.6, 5.2);
    c.bezierCurveTo(7, -1, 7.4, -7, 3.4, -6.6);
    c.bezierCurveTo(1, -6.4, 0.2, -4, 0, -3);
    c.bezierCurveTo(-0.2, -4, -1, -6.4, -3.4, -6.6);
    c.bezierCurveTo(-7.4, -7, -7, -1, 3.6, 5.2);
    c.stroke();
  }
  c.restore();
}

/** Betonnen bak met struiken voor de winkel. */
export function plantenbak(p, seizoen) {
  const r = toeval("plantenbak");
  const groen = { winter: ["#6b5a48", "#7d6a52", "#5d6a48"], lente: ["#6f9a4c", "#8fb05c", "#5d8a4f"], zomer: ["#4f7a45", "#5f8a4c", "#6f9a55"], herfst: ["#a5702f", "#8a6a3a", "#6f7a45"] }[seizoen];
  for (let i = 0; i < 74; i++) {
    const x = 4 + r() * 84;
    const h = 5 + r() * 9;
    p.lijn(kies(r, groen), 1.1, [[x, -11], [x + (r() - 0.5) * 3, -11 - h * 0.6], [x + (r() - 0.5) * 7, -11 - h]]);
  }
  p.blok("#a8a59e", 0, -13, 92, 13, { diep: 1.1 });
  p.blok("#bcb9b1", -1, -14.6, 94, 3, { diep: 0.6 });
  for (const x of [31, 61]) p.lijn("rgba(40,40,50,0.22)", 0.7, [[x, -11], [x, 0]]);
  p.sneeuw([[1, -14.6], [91, -14.6]], 3.4);
}

// ---------------------------------------------------------------------------
// Straatmeubilair en feestversiering
// ---------------------------------------------------------------------------

export function klikos(p) {
  for (const [x, kl] of [[0, "#4c5157"], [15, "#3f6f4a"]]) {
    p.veel(kl, [[x, -20], [x + 12.5, -20], [x + 11.4, -2], [x + 1.4, -2]], { diep: 0.8 });
    p.veel(kl, [[x - 1, -20], [x + 13.6, -20], [x + 12.4, -23.4], [x + 0.4, -23]], { diep: 0.6 });
    p.bol("#1d1f24", x + 2.6, -2, 2, { diep: 0 });
  }
  p.sneeuw([[1, -23], [12, -23]], 2.6);
  p.sneeuw([[16, -23], [27, -23]], 2.6);
}

export function graffiti(p) {
  const { c } = p;
  c.save();
  c.rotate(-0.04);
  c.globalAlpha = 0.72;
  c.font = "700 11px Caveat, 'Comic Sans MS', cursive";
  c.fillStyle = "#e9e4d6";
  c.fillText("kip was hier", 2, 38);
  c.restore();
}

export function mast(p) {
  p.blok("#e9e4d8", 2, -126, 2.6, 126, { diep: 0.8 });
  p.bol("#eebf47", 3.3, -128, 2.6, { diep: 0.5 });
  p.blok("#b7b0a2", -2, -4, 11, 4, { diep: 0.6 });
}

export function kleedje(p, n) {
  const r = toeval(`vrijmarkt-${n}`);
  p.veel(["#c96a4a", "#4f7f94", "#8a9a5a"][n % 3], [[0, 0], [8, -9], [66, -9], [58, 0]], { diep: 0.7 });
  for (let i = 0; i < 9; i++) {
    const x = 9 + i * 5.4 + r() * 2;
    const y = -2.4 - r() * 5;
    const wat = Math.floor(r() * 4);
    const kl = kies(r, ["#e2a02e", "#efe6d2", "#7a4a78", "#3d6f94", "#c23a2d", "#5d8a4f"]);
    if (wat === 0) p.blok(kl, x, y - 7, 2.6, 7, { diep: 0.4 });
    else if (wat === 1) p.bol(kl, x + 2, y - 2.6, 2.6, { diep: 0.4 });
    else if (wat === 2) p.veel(kl, [[x, y], [x + 1, y - 5], [x + 4, y - 5], [x + 5, y]], { diep: 0.4 });
    else p.blok(kl, x, y - 3, 6, 3, { diep: 0.4 });
  }
  p.lijn("#7a5a3a", 1, [[62, -1], [62, -20]]);
  p.blok("#fbf7ec", 54, -25, 17, 9, { diep: 0.6 });
  p.tekst(["€ 1", "2,50", "gratis"][n % 3], 62.5, -18.4, { maat: 5.6, kleur: "#1d2433", dik: 700 });
}

export function paasei(p, n) {
  const [a, b] = [["#e58aa0", "#fbe9ec"], ["#6fa8c9", "#f7e08e"], ["#f2c14a", "#c8563d"], ["#8fb06a", "#fdf6e0"], ["#a78bc4", "#f4e3f7"]][n % 5];
  const vorm = (c) => { c.moveTo(8, -21); c.bezierCurveTo(14, -21, 16.4, -10, 16, -7); c.bezierCurveTo(15.6, -1, 12, 0, 8, 0); c.bezierCurveTo(4, 0, 0.4, -1, 0, -7); c.bezierCurveTo(-0.4, -10, 2, -21, 8, -21); };
  p.vorm(a, vorm, { diep: 1 });
  const { c } = p;
  c.save();
  c.beginPath();
  vorm(c);
  c.clip();
  c.fillStyle = c.strokeStyle = b;
  if (n % 2) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(2 + (i % 3) * 6 + (Math.floor(i / 3) % 2) * 3, -4 - Math.floor(i / 3) * 6, 1.5, 0, 7); c.fill(); }
  else { c.lineWidth = 2; for (const y of [-7, -13]) { c.beginPath(); for (let x = -1; x <= 18; x += 3) c.lineTo(x, y + ((x / 3) % 2 ? 1.6 : -1.6)); c.stroke(); } }
  c.restore();
}

export function haas(p) {
  p.vorm("#a5805a", (c) => { c.moveTo(4, 0); c.quadraticCurveTo(0, -14, 12, -18); c.quadraticCurveTo(24, -20, 26, -10); c.quadraticCurveTo(27, -2, 24, 0); c.closePath(); }, { diep: 1 });
  p.vorm("#a5805a", (c) => c.ellipse(27, -23, 7, 6, -0.2, 0, 7), { diep: 0.7 });
  for (const [x, h] of [[25, -0.12], [29, 0.14]]) p.vorm("#a5805a", (c) => c.ellipse(x + h * 30, -36, 2.4, 9, h, 0, 7), { diep: 0.6 });
  p.bol("#f7f2e6", 4, -5, 3.6, { diep: 0.5 });
  p.bol("#241a14", 29.4, -24, 1.1, { diep: 0, rand: 0 });
}

export function pakjes(p, n = 0) {
  const r = toeval(`pakjes-${n}`);
  for (const [x, y, w, h] of [[0, 0, 17, 13], [15, 0, 14, 17], [27, 0, 15, 10], [7, -13, 13, 9]]) {
    const [k, l] = kies(r, [["#c23a2d", "#f2e3b4"], ["#3d6f94", "#f5f0e4"], ["#e2a02e", "#8c2f2c"], ["#5d8a4f", "#f2e3b4"], ["#7a4a78", "#f0c4d4"]]);
    p.blok(k, x, y - h, w, h, { diep: 0.8 });
    p.blok(l, x + w / 2 - 1, y - h, 2, h, { diep: 0, rand: 0 });
    p.bol(l, x + w / 2 - 2, y - h - 1.4, 2, { diep: 0.3 });
    p.bol(l, x + w / 2 + 2, y - h - 1.4, 2, { diep: 0.3 });
  }
}

export function schoen(p, n = 0) {
  const kl = ["#6b4329", "#2d4a73", "#8c2f2c", "#3f6b4d"][n % 4];
  p.lijn("#e07a2c", 3, [[4, -7], [1, -17]]);
  p.lijn("#5d8a4f", 1.2, [[1, -17], [-1.4, -22]]);
  p.lijn("#5d8a4f", 1.2, [[1, -17], [2, -23]]);
  p.vorm(kl, (c) => { c.moveTo(0, 0); c.lineTo(0, -8); c.quadraticCurveTo(4, -9, 7, -8); c.quadraticCurveTo(9, -4, 16, -3.6); c.quadraticCurveTo(18, -2, 17, 0); c.closePath(); }, { diep: 0.8 });
  p.blok("#2a1c12", -0.4, -1.2, 17.8, 1.4, { diep: 0, rand: 0 });
}

export function pompoen(p) {
  for (const [x, w] of [[3, 7], [15, 7], [9.5, 8.6]]) p.vorm(x === 9.5 ? "#e8822c" : "#d26d1c", (c) => c.ellipse(x + 1.4, -8, w * 0.72, 8, 0, 0, 7), { diep: 0.8 });
  p.lijn("#5d7a3a", 2.4, [[11, -15], [12.4, -19]]);
  const { c } = p;
  c.fillStyle = "#4a2208";
  c.beginPath();
  c.moveTo(5, -9); c.lineTo(9, -9); c.lineTo(7, -12.4);
  c.moveTo(13, -9); c.lineTo(17, -9); c.lineTo(15, -12.4);
  c.moveTo(4.6, -6); c.quadraticCurveTo(11, -0.6, 17.4, -6); c.quadraticCurveTo(11, -3.6, 4.6, -6);
  c.fill();
}

export function lampion(p, n = 0) {
  p.lijn("#5d4632", 1.4, [[0, -20], [11, -24]]);
  p.lijn("#3a3a40", 0.7, [[11, -24], [11, -17]]);
  const kl = ["#f2a23a", "#e0607a", "#6fa8c9", "#8fb06a"][n % 4];
  p.bol(kl, 11, -10, 7.4, { diep: 0.7 });
  const { c } = p;
  c.strokeStyle = "rgba(60,30,10,0.35)";
  c.lineWidth = 0.6;
  c.beginPath();
  for (const d of [-4.4, 0, 4.4]) c.ellipse(11, -10 + d, Math.sqrt(54 - d * d), 1.2, 0, 0, 7), c.closePath();
  c.stroke();
  c.fillStyle = "#4a2208";
  c.beginPath();
  c.arc(8.6, -11, 0.9, 0, 7);
  c.arc(13.4, -11, 0.9, 0, 7);
  c.fill();
}

export function snippers(p) {
  const r = toeval("rotjes");
  const { c } = p;
  for (let i = 0; i < 90; i++) {
    c.fillStyle = kies(r, ["#c23a2d", "#a82d22", "#d95a48", "#e8d9c0"]);
    c.save();
    c.translate(r() * 150, r() * 14 - 6);
    c.rotate(r() * 3);
    c.fillRect(0, 0, 2 + r() * 2.4, 1.2 + r());
    c.restore();
  }
}

/** De stoomboot met pakjes, van de intocht tot en met 5 december. */
export function pakjesboot(p) {
  p.blok("#c9a24a", 106, -86, 15, 48, { diep: 1.2 });
  p.blok("#1f2328", 105, -89, 17, 7, { diep: 0.6 });
  p.blok("#c23a2d", 106, -74, 15, 6, { diep: 0 });
  p.blok("#f3ead7", 54, -46, 84, 26, { diep: 1.1 });
  p.blok("#f3ead7", 64, -62, 34, 17, { diep: 1 });
  p.raam(69, -58, 24, 9, { kolommen: 3, rijen: 1 });
  for (let i = 0; i < 5; i++) p.raam(60 + i * 15, -39, 8, 8, { kolommen: 1, rijen: 1 });
  p.vorm("#7e2a28", (c) => { c.moveTo(-6, -30); c.lineTo(20, -22); c.lineTo(168, -22); c.lineTo(180, -28); c.quadraticCurveTo(176, -6, 164, 4); c.lineTo(16, 4); c.quadraticCurveTo(4, -8, -6, -30); }, { diep: 1.5 });
  p.lijn("#f3ead7", 1.8, [[4, -17], [174, -17]]);
  p.blok("#2b3038", 10, -4, 158, 8, { diep: 0, rand: 0 });
  p.c.save();
  p.c.translate(16, -23);
  pakjes(p, 3);
  p.c.translate(124, 0);
  p.c.scale(0.7, 0.7);
  pakjes(p, 5);
  p.c.restore();
  p.lijn("#8d8a80", 1.2, [[6, -28], [6, -96], [113, -92], [172, -28]]);
  ["#c23a2d", "#e2a02e", "#3d6f94", "#5d8a4f", "#c23a2d", "#e2a02e", "#3d6f94", "#5d8a4f", "#c23a2d"].forEach((k, i) => p.veel(k, [[12 + i * 11.4, -95.6 + i * 0.4], [20 + i * 11.4, -95.3 + i * 0.4], [16 + i * 11.4, -87 + i * 0.4]], { diep: 0.4 }));
}

/** Modder en opspattend vuil op de 924, van 0 (net gepoetst) tot 1 (schaam je). */
export function vuil(p, hoeveel) {
  const { c } = p;
  const r = toeval("modder");
  c.save();
  c.globalCompositeOperation = "source-atop";
  const waas = c.createLinearGradient(0, -34, 0, -6);
  waas.addColorStop(0, `rgba(134, 108, 74, ${hoeveel * 0.12})`);
  waas.addColorStop(1, `rgba(112, 84, 52, ${hoeveel * 0.8})`);
  c.fillStyle = waas;
  c.fillRect(-4, -42, 136, 40);
  for (let i = 0; i < 190 * hoeveel; i++) {
    c.fillStyle = r() < 0.6 ? "rgba(98, 72, 44, 0.6)" : "rgba(150, 122, 84, 0.55)";
    c.beginPath();
    c.arc(r() * 124, -4 - r() ** 1.7 * 32, 0.4 + r() ** 3 * 2, 0, 7);
    c.fill();
  }
  if (hoeveel > 0.55) {
    // en natuurlijk een vogel
    c.fillStyle = "#f6f4ec";
    for (const [x, y, s] of [[51, -38.2, 2.6], [88, -24.6, 2.1], [18, -31.6, 1.7]]) {
      c.beginPath();
      c.ellipse(x, y, s * 1.5, s, 0.2, 0, 7);
      c.ellipse(x + 1, y + s * 1.3, s * 0.45, s * 1.4, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = "rgba(90, 100, 80, 0.7)";
    c.beginPath();
    c.arc(51, -38.2, 1, 0, 7);
    c.arc(88, -24.6, 0.8, 0, 7);
    c.fill();
  }
  c.restore();
}

/** De vrachtwagen die elke ochtend de winkel komt bevoorraden. Rijdt naar links. */
export const VRACHTWAGEN = { breed: 132, hoog: 58 };
export function vrachtwagen(p) {
  p.blok("#3a3f47", 6, -12, 120, 5, { diep: 0.6 });
  // Laadbak
  p.blok("#f4f1e8", 36, -56, 93, 45);
  p.blok("#a5dcf0", 36, -30, 93, 8, { diep: 0 });
  p.c.fillStyle = "rgba(30,40,60,0.1)";
  for (let i = 1; i < 6; i++) p.c.fillRect(36 + i * 15.5, -55, 0.7, 43);
  p.tekst("AH", 82, -38, { maat: 11, kleur: "#1f3a52", dik: 800 });
  p.blok("#cfd6da", 127, -54, 3, 42, { diep: 0.5 });
  // Cabine
  p.vorm("#4f9fc9", (c) => {
    c.moveTo(34, -11);
    c.lineTo(34, -47);
    c.lineTo(15, -47);
    c.quadraticCurveTo(8, -46, 6, -30);
    c.lineTo(3, -26);
    c.lineTo(3, -11);
    c.closePath();
  });
  p.vorm("#3f5866", (c) => { c.moveTo(29, -43); c.lineTo(17, -43); c.quadraticCurveTo(12, -42, 10, -29); c.lineTo(29, -29); c.closePath(); }, { diep: 0.3 });
  p.c.fillStyle = "rgba(255,255,255,0.22)";
  p.c.beginPath();
  p.c.moveTo(12, -31);
  p.c.lineTo(20, -42);
  p.c.lineTo(24, -42);
  p.c.lineTo(15, -30);
  p.c.fill();
  p.blok("#2a2f38", 1, -14, 34, 4, { diep: 0.5 });
  p.bol("#fff3c9", 5.4, -20, 2.4, { diep: 0.3 });
  p.blok("#1f242c", 7, -43, 3, 8, { diep: 0.4 });
  for (const x of [20, 98, 114]) {
    p.bol("#1c1e24", x, -8, 8, { diep: 0.8, rand: 0 });
    p.bol("#9aa3ab", x, -8, 3.6, { diep: 0, rand: 0.4 });
    p.bol("#4a5058", x, -8, 1.3, { diep: 0, rand: 0 });
  }
  p.sneeuw([[37, -56], [128, -56]], 4);
  p.sneeuw([[15, -47], [33, -47]], 3);
}

export function rolcontainer(p) {
  for (const x of [3, 13]) p.bol("#23262c", x, -1.6, 1.6, { diep: 0.3, rand: 0 });
  p.lijn("#8a939d", 1, [[1, -3], [1, -22], [15, -22], [15, -3], [1, -3]], { diep: 0.4 });
  [["#c98f4a", 2, -9, 6, 6], ["#7fb06a", 8.4, -8, 6, 5], ["#d9b25a", 2, -15, 7, 5.4], ["#c4574a", 9.4, -14.6, 5, 6], ["#6d9fc4", 3, -20.6, 10, 5]].forEach(([k, x, y, w, h]) => p.blok(k, x, y, w, h, { diep: 0.3 }));
}

/** Een sterrenkijker op een statief, buiten de lantaarns waar het donker is. */
export const TELESCOOP = { breed: 46, hoog: 52 };
export function telescoop(p) {
  p.lijn("#7a5a3a", 2.2, [[22, -26], [10, 0]], { diep: 0.6 });
  p.lijn("#8b6844", 2.2, [[22, -26], [34, 0]], { diep: 0.6 });
  p.lijn("#6a4d30", 2.2, [[22, -26], [23, -1]], { diep: 0.4 });
  p.lijn("#8b6844", 1.2, [[15, -11], [29, -11]]);
  p.bol("#2b313c", 22, -27, 3.4, { diep: 0.6 });
  p.veel("#2f4f86", [[10, -24], [13.6, -17.8], [41, -35.4], [36, -44]]);
  p.veel("#e3c06a", [[36, -44], [41, -35.4], [44, -37.2], [39, -45.9]], { diep: 0.5 });
  p.veel("#e3c06a", [[7.4, -22], [10, -17.4], [13.4, -19.4], [10.8, -24]], { diep: 0.5 });
  p.lijn("#23262c", 2.4, [[6.4, -18.4], [9, -19.8]]);
  p.lijn("#1d2f52", 2, [[17, -31], [29, -39]], { diep: 0.4 });
}
