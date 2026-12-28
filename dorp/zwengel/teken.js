// Zet een zwengelkastje op het scherm: de houten kast, het papieren toneel, de as met schijven en de figuren.
// Wat stilstaat wordt één keer getekend en bewaard. Alles in millimeters; wie tekent zorgt zelf voor de schaal.

import { doorzichtig, klem, maakVel, meng, toeval } from "../papier.js?v=3";
import { figuur } from "./figuren.js?v=1";
import { WIEL, mod, rand } from "./nok.js?v=1";
import { AS, BAK, PLEKKEN, TONEEL, TUSSEN, houding } from "./kast.js?v=1";

const RAD = Math.PI / 180;
const ROND = Math.PI * 2;
const MARGE = 9;
const B = TONEEL.breed / 2;
/** De kast van buiten: links, boven, breed, hoog. */
export const KAST = { x: -B - 11, y: -TONEEL.hoog - 20, breed: TONEEL.breed + 22, hoog: TONEEL.hoog + 20 + BAK + 22 };
export const ZWENGEL = { x: B + 21, straal: 34 };
/** Elke plek op de as heeft zijn eigen kleur verf, op de schijf en op de stok. */
export const KLEUREN = ["#d0503f", "#e3a42f", "#3f8f8a", "#3e6fb0", "#8d5a97"];
export const VERF = { rood: "#a83a32", blauw: "#2f5d8f", groen: "#2f6b58", oker: "#c08a2c", roze: "#c46a7c", zwart: "#34303c" };

// ---------------------------------------------------------------------------
// Het achterdoek
// ---------------------------------------------------------------------------

const lucht = (p, boven, onder) => {
  const { c } = p;
  const v = c.createLinearGradient(0, -TONEEL.hoog, 0, 0);
  v.addColorStop(0, boven); v.addColorStop(1, onder);
  c.fillStyle = v; c.fillRect(-2, -TONEEL.hoog - 2, TONEEL.breed + 4, TONEEL.hoog + 4);
};
const heuvel = (p, kleur, y, op, fase, diep = 0.9) => p.vorm(kleur, (c) => { c.moveTo(-4, 6); for (let x = -4; x <= 214; x += 6) c.lineTo(x, y - op * Math.sin(x / 34 + fase) - op * 0.4 * Math.sin(x / 13 + fase * 2)); c.lineTo(214, 6); c.closePath(); }, { diep, rand: 0.2 });
const wolkje = (p, x, y, s, kleur = "#ffffff") => p.vorm(kleur, (c) => { for (const [a, b, r] of [[0, 0, 7], [9, -4, 9], [19, 0, 7]]) { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, ROND); } }, { diep: 0.6, rand: 0 });

export const DOEKEN = {
  wei: { naam: "Weiland", teken(p) {
    lucht(p, "#8cc4de", "#e6eed8"); wolkje(p, 22, -94, 1); wolkje(p, 150, -99, 1.15); wolkje(p, 92, -78, 0.7);
    heuvel(p, "#a9c9a0", -46, 7, 0.4); heuvel(p, "#8bb981", -30, 6, 2.1);
    p.veel("#8b6a55", [[164, -40], [167, -62], [174, -62], [177, -40]], { diep: 0.5 }); p.lijn("#6d5040", 1.6, [[156, -78], [185, -47]]); p.lijn("#6d5040", 1.6, [[155, -48], [186, -77]]);
    heuvel(p, "#74a96d", -17, 4, 4.2);
  } },
  nacht: { naam: "Nacht", teken(p) {
    lucht(p, "#111a44", "#4a4a86"); const r = toeval("doek nacht");
    for (let i = 0; i < 70; i++) p.bol("#fdf3d2", r() * 210, -(r() ** 0.8) * 114 - 4, 0.35 + r() * 0.75, { diep: 0, rand: 0 });
    heuvel(p, "#2b3567", -40, 8, 1.2); heuvel(p, "#1f2852", -22, 6, 3.6);
    for (const [x, h] of [[24, 15], [38, 19], [150, 17], [164, 13]]) { p.veel("#182045", [[x, -18], [x, -18 - h], [x + 6, -24 - h], [x + 12, -18 - h], [x + 12, -18]], { diep: 0.4, rand: 0.1 }); p.blok("#ffd982", x + 3, -14 - h, 2.6, 3.4, { diep: 0, rand: 0 }); }
  } },
  gracht: { naam: "Gracht", teken(p) {
    lucht(p, "#a9cbd8", "#f1e5cc"); const r = toeval("doek gracht"); let x = -6;
    for (const k of ["#8e4a3a", "#c98f55", "#5c6f7d", "#a85a44", "#d8c6a0", "#6d4a3d", "#b8735a"]) {
      const [b, h] = [28 + r() * 8, 62 + r() * 26];
      p.veel(k, [[x, 4], [x, -h], [x + b * 0.2, -h - 4], [x + b * 0.28, -h - 15], [x + b * 0.72, -h - 15], [x + b * 0.8, -h - 4], [x + b, -h], [x + b, 4]], { diep: 0.8 });
      for (let y = -h + 8; y < -24; y += 20) for (const d of [0.17, 0.58]) { p.blok("#f1eadb", x + b * d, y, b * 0.27, 13, { diep: 0.3 }); p.blok("#54707c", x + b * d + 1.2, y + 1.2, b * 0.27 - 2.4, 10.6, { diep: 0, rand: 0 }); }
      x += b;
    }
  } },
  keuken: { naam: "Keuken", teken(p) {
    p.blok("#f0e4cd", -2, -150, 214, 156, { diep: 0, rand: 0 });
    for (let y = 0; y < 4; y++) for (let x = 0; x < 14; x++) p.blok((x * 7 + y * 3) % 11 === 0 ? "#8fb0cf" : "#fbf7ee", x * 15.6 - 3, -y * 15.6 - 15, 14.6, 14.6, { diep: 0.15, rand: 0.5 });
    p.blok("#a87446", 20, -88, 170, 5, { diep: 1 });
    for (const [x, k, h, b] of [[30, "#c8553d", 15, 13], [48, "#3f8f8a", 11, 12], [66, "#e3a42f", 17, 11], [140, "#f3ede1", 11, 20], [166, "#5b7f9f", 15, 13]]) { p.blok(k, x, -88 - h, b, h, { rond: 2, diep: 0.6 }); p.blok(meng(k, "#ffffff", 0.35), x - 0.8, -88 - h - 3, b + 1.6, 4, { rond: 1.4, diep: 0.3 }); }
    p.lijn("#6b4a33", 1.4, [[96, -83], [96, -76]]); p.vorm("#c6ccd3", (c) => { c.arc(96, -69, 8, 0, ROND); }, { diep: 0.6 }); p.lijn("#8d949e", 3, [[112, -83], [112, -62]], { diep: 0.4 });
  } },
  zee: { naam: "Zee", teken(p) {
    lucht(p, "#76b6d9", "#f7e6c4"); wolkje(p, 56, -98, 1.05); wolkje(p, 160, -92, 0.8);
    p.blok("#4b8fb3", -4, -52, 220, 60, { diep: 0.7, rand: 0.3 }); p.blok("#3d7ea3", -4, -34, 220, 42, { diep: 0.4, rand: 0.2 }); p.blok("#326d91", -4, -17, 220, 24, { diep: 0.4, rand: 0.2 });
    p.veel("#f7f2e6", [[150, -56], [150, -84], [170, -58]], { diep: 0.5 }); p.veel("#c8553d", [[148, -56], [148, -76], [136, -58]], { diep: 0.4 }); p.veel("#7a4f36", [[134, -55], [172, -55], [165, -48], [141, -48]], { diep: 0.5 });
    p.veel("#efe9db", [[26, -48], [28, -84], [38, -84], [40, -48]], { diep: 0.5 }); p.blok("#c8352b", 27.6, -76, 11, 8, { diep: 0, rand: 0 }); p.blok("#c8352b", 26.8, -60, 12.4, 7, { diep: 0, rand: 0 }); p.veel("#c8352b", [[26, -84], [33, -94], [40, -84]], { diep: 0.4 });
  } },
  garage: { naam: "Garage", teken(p) {
    p.blok("#a9705a", -2, -150, 214, 156, { diep: 0, rand: 0 }); const r = toeval("doek garage"); p.stenen(0, -148, 210, 146, r, "rgba(255,255,255,0.12)", 300); p.stenen(0, -148, 210, 146, r, "rgba(60,20,10,0.13)", 200);
    p.c.save(); p.c.translate(0, 23); p.blok("#54707c", 128, -122, 62, 44, { diep: 0.6 }); for (const x of [128, 158.4, 188]) p.blok("#efe7d6", x - 1, -123, 3, 46, { diep: 0.3 }); for (const y of [-124, -101, -80]) p.blok("#efe7d6", 127, y, 65, 3, { diep: 0.3 });
    p.blok("#c79f68", 14, -128, 92, 58, { diep: 0.8 }); const { c } = p; c.fillStyle = "rgba(70,40,20,0.35)"; for (let y = -122; y < -74; y += 7) for (let x = 19; x < 102; x += 7) { c.beginPath(); c.arc(x, y, 0.7, 0, ROND); c.fill(); }
    p.lijn("#7d8590", 3, [[28, -118], [28, -86]], { diep: 0.6 }); p.vorm("#7d8590", (q) => { q.arc(28, -120, 5, 0.6, ROND - 2.2); q.arc(28, -120, 2.2, ROND - 2.2, 0.6, true); }, { diep: 0.5 });
    p.lijn("#c8352b", 3.4, [[46, -120], [46, -104]], { diep: 0.6 }); p.lijn("#b9bec6", 1.8, [[46, -104], [46, -84]], { diep: 0.4 }); p.lijn("#b98a55", 3, [[64, -116], [64, -84]], { diep: 0.6 }); p.blok("#6b7079", 57, -121, 14, 7, { rond: 1, diep: 0.6 });
    p.lijn("#3f6fa8", 2.6, [[82, -119], [80, -100], [79, -84]], { diep: 0.5 }); p.lijn("#3f6fa8", 2.6, [[86, -119], [89, -100], [91, -84]], { diep: 0.5 }); p.bol("#7d8590", 84.6, -106, 2.4, { diep: 0.4 });
    p.c.restore(); p.blok("#8d8580", -2, -12, 214, 20, { diep: 0.5 });
  } },
  gordijn: { naam: "Rood gordijn", teken(p) {
    p.blok("#8c2130", -2, -150, 214, 156, { diep: 0, rand: 0 }); const { c } = p;
    for (let x = 0; x < 210; x += 15) { const v = c.createLinearGradient(x, 0, x + 15, 0); v.addColorStop(0, "#6b1523"); v.addColorStop(0.45, "#b23444"); v.addColorStop(1, "#74192a"); c.fillStyle = v; c.fillRect(x, -150, 15.2, 156); }
    p.blok("#d8a63f", -2, -9, 214, 3.4, { diep: 0.3 });
  } },
  papier: { naam: "Ruitjespapier", teken(p) {
    p.blok("#f6f1e2", -2, -150, 214, 156, { diep: 0, rand: 0 }); const { c } = p; c.strokeStyle = "rgba(70,120,170,0.28)"; c.lineWidth = 0.5; c.beginPath(); for (let x = 5; x < 210; x += 7) { c.moveTo(x, -150); c.lineTo(x, 4); } for (let y = -145; y < 4; y += 7) { c.moveTo(0, y); c.lineTo(210, y); } c.stroke();
  } },
};

const rij = (p, kleur, stap, vorm, opties) => { for (let x = -4; x < 214; x += stap) p.vorm(kleur, (c) => vorm(c, x), opties); };
export const RANDEN = {
  gras: { naam: "Gras", teken(p) {
    const r = toeval("rand gras");
    p.vorm("#5f9a58", (c) => { c.moveTo(-4, 6); c.lineTo(-4, -8); for (let x = -4; x < 214; x += 5) { c.lineTo(x + 2.2, -13 - r() * 5); c.lineTo(x + 5, -8 - r() * 1.6); } c.lineTo(214, 6); c.closePath(); }, { diep: 1 });
    p.vorm("#78b06c", (c) => { c.moveTo(-4, 6); c.lineTo(-4, -4); for (let x = -4; x < 214; x += 6) { c.lineTo(x + 2.6, -8 - r() * 3.6); c.lineTo(x + 6, -3.6); } c.lineTo(214, 6); c.closePath(); }, { diep: 0.6 });
    for (const [x, k] of [[18, "#f3e9f0"], [64, "#f2c93d"], [121, "#f3e9f0"], [158, "#d8604f"], [196, "#f2c93d"]]) { p.bol(k, x, -9, 2.3, { diep: 0.4 }); p.bol("#e2a13a", x, -9, 0.9, { diep: 0, rand: 0 }); }
  } },
  toonbank: { naam: "Toonbank", teken(p) { p.blok("#9a6a41", -4, -10, 218, 16, { diep: 1 }); p.blok("#c08a58", -4, -14, 218, 5.4, { diep: 0.7 }); const { c } = p; c.strokeStyle = "rgba(60,30,10,0.25)"; c.lineWidth = 0.6; c.beginPath(); for (let x = 22; x < 210; x += 31) { c.moveTo(x, -8.6); c.lineTo(x, 6); } c.stroke(); } },
  golven: { naam: "Golven", teken(p) { rij(p, "#3d7ea3", 16, (c, x) => { c.moveTo(x, 6); c.lineTo(x, -9); c.quadraticCurveTo(x + 8, -19, x + 17, -9); c.lineTo(x + 17, 6); c.closePath(); }, { diep: 0.7 }); rij(p, "#5ea3c4", 18, (c, x) => { c.moveTo(x - 8, 6); c.lineTo(x - 8, -3); c.quadraticCurveTo(x + 1, -13, x + 11, -3); c.lineTo(x + 11, 6); c.closePath(); }, { diep: 0.6 }); } },
  muur: { naam: "Muurtje", teken(p) { p.blok("#a3604c", -4, -13, 218, 19, { diep: 1 }); const { c } = p; c.strokeStyle = "rgba(255,240,220,0.5)"; c.lineWidth = 0.8; c.beginPath(); for (let y = -7; y < 5; y += 5.4) { c.moveTo(-4, y); c.lineTo(214, y); } for (let i = 0, y = -12.4; y < 5; y += 5.4, i++) for (let x = i % 2 ? -4 : 3; x < 214; x += 14) { c.moveTo(x, y); c.lineTo(x, y + 5.4); } c.stroke(); p.blok("#cfc3b0", -4, -16, 218, 4, { diep: 0.6 }); } },
  hek: { naam: "Hekje", teken(p) { p.blok("#f3ecdd", -4, -10, 218, 3.2, { diep: 0.6 }); rij(p, "#fbf6ea", 11, (c, x) => { c.moveTo(x, 6); c.lineTo(x, -12); c.lineTo(x + 3.4, -17); c.lineTo(x + 6.8, -12); c.lineTo(x + 6.8, 6); c.closePath(); }, { diep: 0.7 }); } },
  straat: { naam: "Stoep", teken(p) { p.blok("#8a8791", -4, -9, 218, 15, { diep: 1 }); p.blok("#b5b1b8", -4, -12, 218, 4.4, { diep: 0.6 }); const { c } = p; c.strokeStyle = "rgba(30,30,50,0.25)"; c.lineWidth = 0.7; c.beginPath(); for (let x = 8; x < 214; x += 19) { c.moveTo(x, -12); c.lineTo(x, -7.6); } c.stroke(); } },
  niks: { naam: "Kaal plankje", teken(p) { p.blok("#c9a06b", -4, -4, 218, 10, { diep: 0.8 }); } },
};

// ---------------------------------------------------------------------------
// De kast
// ---------------------------------------------------------------------------

/** Hout met wat nerven erin. */
function plank(p, kleur, x, y, b, h, opties = {}) {
  p.blok(kleur, x, y, b, h, { diep: 1, rond: 1.2, ...opties });
  const { c } = p;
  const r = toeval(`plank${x}${y}${b}`);
  c.save(); c.beginPath(); c.rect(x + 0.6, y + 0.6, b - 1.2, h - 1.2); c.clip();
  c.strokeStyle = "rgba(90, 50, 20, 0.16)"; c.lineWidth = 0.5;
  const staand = h > b;
  for (let i = 0; i < Math.max(3, (staand ? b : h) / 2.6); i++) {
    const [d, a, w] = [r(), r() * 9, 0.6 + r()];
    c.beginPath();
    for (let t = 0; t <= 1.001; t += 0.05) { const golf = Math.sin(t * 7 + a) * w; staand ? c.lineTo(x + d * b + golf, y + t * h) : c.lineTo(x + t * b, y + d * h + golf); }
    c.stroke();
  }
  c.restore();
}

function tekenAchter(p, kast) {
  const { c } = p;
  c.save();
  c.translate(-KAST.x, 0);
  // Achterwand van de bak met de schijven
  const v = c.createLinearGradient(0, 0, 0, BAK);
  v.addColorStop(0, "#2f2019"); v.addColorStop(0.5, "#5a3f2c"); v.addColorStop(1, "#3b2a1f");
  p.blok("#4a3324", -B - 4, -2, TONEEL.breed + 8, BAK + 4, { diep: 0, rand: 0 });
  c.fillStyle = v; c.fillRect(-B - 4, -2, TONEEL.breed + 8, BAK + 4);
  c.strokeStyle = "rgba(0,0,0,0.22)"; c.lineWidth = 0.8; c.beginPath(); for (let x = -B + 24; x < B; x += 42) { c.moveTo(x, 0); c.lineTo(x, BAK); } c.stroke();
  // Het toneel
  c.save(); c.translate(-B, 0); c.beginPath(); c.rect(-1, -TONEEL.hoog - 1, TONEEL.breed + 2, TONEEL.hoog + 6); c.clip();
  (DOEKEN[kast.doek] || DOEKEN.wei).teken(p);
  c.restore();
  // Schaduw van de kast op het doek
  for (const [x1, x2] of [[-B, -B + 16], [B, B - 12]]) { const s = c.createLinearGradient(x1, 0, x2, 0); s.addColorStop(0, "rgba(25,15,30,0.42)"); s.addColorStop(1, "rgba(25,15,30,0)"); c.fillStyle = s; c.fillRect(Math.min(x1, x2), -TONEEL.hoog, Math.abs(x2 - x1), TONEEL.hoog + BAK); }
  const s = c.createLinearGradient(0, -TONEEL.hoog, 0, -TONEEL.hoog + 26); s.addColorStop(0, "rgba(25,15,30,0.5)"); s.addColorStop(1, "rgba(25,15,30,0)"); c.fillStyle = s; c.fillRect(-B, -TONEEL.hoog, TONEEL.breed, 26);
  c.restore();
}

function tekenVoor(p, kast) {
  const { c } = p;
  c.save();
  c.translate(-KAST.x, 0);
  const verf = VERF[kast.verf] || VERF.rood;
  c.save(); c.translate(-B, 0); c.beginPath(); c.rect(0, -40, TONEEL.breed, 46); c.clip(); (RANDEN[kast.rand] || RANDEN.gras).teken(p); c.restore();
  // Balk tussen toneel en bak, zijstijlen, bodem
  plank(p, "#d9b37d", -B - 2, 3, TONEEL.breed + 4, 9);
  for (const x of [-B - 11, B]) { plank(p, "#dcb782", x, -TONEEL.hoog - 6, 11, TONEEL.hoog + BAK + 8); }
  plank(p, "#d2a96f", -B - 11, BAK - 2, TONEEL.breed + 22, 22);
  // Boven: een geverfde lijst met een schulprand
  p.vorm(meng(verf, "#000000", 0.22), (q) => { q.moveTo(-B, -TONEEL.hoog - 4); for (let i = 0; i < 14; i++) q.arc(-B + 7.5 + i * 15, -TONEEL.hoog + 1, 7.5, Math.PI, 0, true); q.lineTo(B, -TONEEL.hoog - 6); q.lineTo(-B, -TONEEL.hoog - 6); q.closePath(); }, { diep: 1.2 });
  p.vorm(verf, (q) => { q.moveTo(-B - 14, -TONEEL.hoog - 4); q.lineTo(-B - 14, -TONEEL.hoog - 13); q.quadraticCurveTo(-B + 30, -TONEEL.hoog - 15, -36, -TONEEL.hoog - 19); q.quadraticCurveTo(0, -TONEEL.hoog - 25, 36, -TONEEL.hoog - 19); q.quadraticCurveTo(B - 30, -TONEEL.hoog - 15, B + 14, -TONEEL.hoog - 13); q.lineTo(B + 14, -TONEEL.hoog - 4); q.closePath(); }, { diep: 1.2 });
  p.lijn("#e8c36a", 1, [[-B - 11, -TONEEL.hoog - 7], [B + 11, -TONEEL.hoog - 7]]);
  c.restore();
}

/** Het bordje met de naam. Apart van de kast, anders wordt die bij elke letter die je typt opnieuw getekend. */
function tekenNaam(c, naam) {
  c.save();
  c.font = '700 9.4px Overpass, "Helvetica Neue", Arial, sans-serif';
  c.textAlign = "center";
  const lang = Math.min(150, c.measureText(naam).width);
  c.fillStyle = "rgba(60, 35, 15, 0.3)"; c.beginPath(); c.roundRect(-lang / 2 - 7.6, BAK + 3, lang + 16, 14, 1.8); c.fill();
  c.fillStyle = "#f7efdc"; c.beginPath(); c.roundRect(-lang / 2 - 8, BAK + 2, lang + 16, 14, 1.6); c.fill();
  c.fillStyle = "#b58a35"; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * (lang / 2 + 5), BAK + 9, 0.9, 0, ROND); c.fill(); }
  c.fillStyle = "#3a2a1e"; c.fillText(naam, 0, BAK + 12.4, 150);
  c.restore();
}

// ---------------------------------------------------------------------------
// Bewaarde vellen
// ---------------------------------------------------------------------------

const vellen = new Map();
const RUIMTE = 14e6; // zoveel pixels aan vellen bewaren we hooguit, dat is een kleine 60 MB
let vol = 0;
/** Een vel op deze scherpte. Wat het langst niet gebruikt is gaat er als eerste uit. */
function velVan(sleutel, maak) {
  let vel = vellen.get(sleutel);
  if (vel) vellen.delete(sleutel);
  else {
    vel = maak();
    vel.sneeuw.width = vel.sneeuw.height = 0; // binnen sneeuwt het niet
    vel.pixels = vel.basis.width * vel.basis.height;
    vol += vel.pixels;
  }
  vellen.set(sleutel, vel);
  for (const [oud, v] of vellen) {
    if (vol < RUIMTE || oud === sleutel) break;
    vol -= v.pixels;
    vellen.delete(oud);
  }
  return vel;
}
export const vergeetVellen = () => { vellen.clear(); vol = 0; };
export function figuurVel(naam, res) {
  const f = figuur(naam);
  return velVan(`f|${naam}|${res}`, () => {
    const vel = maakVel(f.breed, f.hoog, f.teken, { res, onder: 8 });
    // Zijn schaduw op het achterdoek
    const s = document.createElement("canvas");
    const k = 0.5;
    s.width = Math.ceil(vel.basis.width * k); s.height = Math.ceil(vel.basis.height * k);
    const c = s.getContext("2d");
    c.filter = `blur(${1.3 * res * k}px)`;
    c.drawImage(vel.basis, 0, 0, s.width, s.height);
    c.filter = "none";
    c.globalCompositeOperation = "source-in"; c.fillStyle = "#1d1430"; c.fillRect(0, 0, s.width, s.height);
    vel.schaduw = s;
    return vel;
  });
}

/** Het achterdoek en de voorrand los, voor op papier. */
export const doekVel = (naam, res) => maakVel(TONEEL.breed, TONEEL.hoog, (p) => { p.c.beginPath(); p.c.rect(0, -TONEEL.hoog, TONEEL.breed, TONEEL.hoog); p.c.clip(); (DOEKEN[naam] || DOEKEN.wei).teken(p); }, { res, onder: 0 });
export const randVel = (naam, res) => maakVel(TONEEL.breed, 24, (p) => { p.c.beginPath(); p.c.rect(0, -30, TONEEL.breed, 36); p.c.clip(); (RANDEN[naam] || RANDEN.gras).teken(p); }, { res, onder: 8 });

// ---------------------------------------------------------------------------
// De as en de schijven
// ---------------------------------------------------------------------------

/** De figuren zijn op het toneel (en op papier) iets groter dan getekend. */
export const GROOT = 1.22;
const DIK = 7;
const DIEP = 0.42; // zo ver zie je de schijven schuin
/** Een punt op de schijf: `g` graden vanaf de bovenkant naar voren, op afstand `r`. */
const schuin = (x, y, g, r) => [x - Math.sin(g * RAD) * r * DIEP, y - Math.cos(g * RAD) * r + Math.sin(g * RAD) * r * 0.1];

/** Een schijf op de as, schuin van opzij gezien. */
function schijf(c, r, f, x, y, kleur, { hout = "#dcb884", oplichten = 0 } = {}) {
  const punten = [];
  for (let g = 0; g < 360; g += 4) punten.push(schuin(0, 0, f - g, r[g]));
  const pad = (dx) => { c.beginPath(); punten.forEach(([a, b], i) => (i ? c.lineTo(x + dx + a, y + b) : c.moveTo(x + dx + a, y + b))); c.closePath(); };
  c.fillStyle = meng(hout, "#4a2c14", 0.5);
  for (let d = -DIK; d < 0; d += 1.1) { pad(d); c.fill(); }
  c.fillStyle = hout; pad(0); c.fill();
  c.strokeStyle = "rgba(255,245,220,0.55)"; c.lineWidth = 0.7; c.stroke();
  // Geverfde ring, en een streep zodat je hem ziet draaien
  c.strokeStyle = kleur; c.lineWidth = 2.2;
  c.beginPath(); for (let g = 0; g <= 360; g += 12) { const q = schuin(x, y, g, 10.5); g ? c.lineTo(...q) : c.moveTo(...q); } c.stroke();
  c.lineWidth = 2; c.beginPath(); c.moveTo(...schuin(x, y, f, 10.5)); c.lineTo(...schuin(x, y, f, r[0] - 2.4)); c.stroke();
  if (oplichten) { c.strokeStyle = doorzichtig("#fff3c4", oplichten); c.lineWidth = 2.4; pad(0); c.stroke(); }
}

const wiel = (c, x, y, r) => { c.beginPath(); for (let g = 0; g < 360; g += 20) { const q = schuin(x, y, g, r); g ? c.lineTo(...q) : c.moveTo(...q); } c.closePath(); c.fill(); };

/**
 * De schijf op de werkbank. `plat` loopt van DIEP (schuin, zoals in de kast) naar 1 (recht van voren).
 *   klem    graden waar het wieltje tegenop klemt (rood)
 *   smal    graden waar het wieltje niet bij kan (oranje)
 *   potlood een vorm om na te volgen
 */
export function tekenSchijfGroot(c, r, f, kleur, { plat = 1, klem: rood = [], smal = [], potlood = null, vast = false } = {}) {
  // Van rechts gezien, net als in de kast: vooruit draaien is tegen de klok in
  const punt = (g, straal) => { const a = (f - g) * RAD; return [-Math.sin(a) * straal * plat, -Math.cos(a) * straal]; };
  const pad = (rij, extra = 0, dx = 0, dy = 0) => { c.beginPath(); for (let g = 0; g < 360; g += 2) { const [x, y] = punt(g, rij[g] + extra); g ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy); } c.closePath(); };
  const hout = vast ? "#b4ada4" : "#dfbd8a";
  c.save();
  c.shadowColor = "rgba(10, 25, 20, 0.5)"; c.shadowBlur = 22; c.shadowOffsetY = 9;
  c.fillStyle = meng(hout, "#4a2c14", 0.5); pad(r, 0, 0, 2.4); c.fill();
  c.restore();
  c.fillStyle = meng(hout, "#4a2c14", 0.42); pad(r, 0, 0, 1.4); c.fill();
  c.fillStyle = hout; pad(r); c.fill();
  // Nerven, die meedraaien met het hout
  c.save(); pad(r); c.clip(); c.scale(plat, 1); c.rotate(-f * RAD);
  c.strokeStyle = "rgba(120, 72, 30, 0.2)"; c.lineWidth = 0.55;
  for (let y = -46; y < 46; y += 3.1) { c.beginPath(); for (let x = -46; x <= 46; x += 4) c.lineTo(x, y + Math.sin(x / 11 + y * 0.7) * 1.3 + Math.sin(y * 3) * 1.1); c.stroke(); }
  const glans = c.createRadialGradient(-14, -18, 4, 0, 0, 52); glans.addColorStop(0, "rgba(255,248,225,0.42)"); glans.addColorStop(1, "rgba(120,70,30,0.12)"); c.fillStyle = glans; c.fillRect(-50, -50, 100, 100);
  c.restore();
  c.strokeStyle = "rgba(255,246,222,0.8)"; c.lineWidth = 0.7; pad(r, -0.4); c.stroke();
  const stuk = (graden, k, dik) => { const set = new Set(graden); c.strokeStyle = k; c.lineWidth = dik; c.lineCap = "round"; c.beginPath(); for (const g of graden) { const h = (g + 1) % 360; if (!set.has(h) && graden.length > 1) continue; c.moveTo(...punt(g, r[g] - 0.7)); c.lineTo(...punt(h, r[h] - 0.7)); } c.stroke(); };
  if (smal.length) stuk(smal, "#e08a2c", 2);
  if (rood.length) stuk(rood, "#d0342c", 2.6);
  // Verf, gat en streep
  c.strokeStyle = kleur; c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, 0, 10.5 * plat, 10.5, 0, 0, ROND); c.stroke();
  c.lineWidth = 2; c.beginPath(); c.moveTo(...punt(0, 10.5)); c.lineTo(...punt(0, Math.max(11, r[0] - 3))); c.stroke();
  c.fillStyle = "#8a5c33"; c.beginPath(); c.ellipse(0, 0, 4 * plat, 4, 0, 0, ROND); c.fill(); c.strokeStyle = "rgba(50,25,8,0.6)"; c.lineWidth = 0.8; c.stroke();
  if (potlood) { c.setLineDash([2.4, 1.8]); c.strokeStyle = "rgba(45, 45, 60, 0.85)"; c.lineWidth = 0.8; pad(potlood); c.stroke(); c.setLineDash([]); }
}

/** Een ronde stok van links naar rechts, met een lichtstreep. */
function ronde(c, x1, x2, y, dik, kleur) {
  const v = c.createLinearGradient(0, y - dik / 2, 0, y + dik / 2);
  v.addColorStop(0, meng(kleur, "#ffffff", 0.25)); v.addColorStop(0.4, kleur); v.addColorStop(1, meng(kleur, "#2a160a", 0.5));
  c.fillStyle = v; c.fillRect(x1, y - dik / 2, x2 - x1, dik);
}
function staand(c, x, y1, y2, dik, kleur) {
  const v = c.createLinearGradient(x - dik / 2, 0, x + dik / 2, 0);
  v.addColorStop(0, meng(kleur, "#ffffff", 0.2)); v.addColorStop(0.4, kleur); v.addColorStop(1, meng(kleur, "#2a160a", 0.45));
  c.fillStyle = v; c.fillRect(x - dik / 2, y1, dik, y2 - y1);
}

const HOUT = "#c69058";

/** Alles in de bak: as, schijven, wieltjes en het onderste stuk van de stokken. */
function tekenWerk(c, loop, { kies = -1 } = {}) {
  const { f } = loop;
  ronde(c, -B - 2, ZWENGEL.x - 6, AS, 8, "#a87445");
  // Kerven in de as, dan zie je hem draaien
  c.fillStyle = "rgba(60,30,10,0.4)";
  for (let g = 0; g < 360; g += 60) { const a = mod(f + g, 360); if (Math.cos((a - 90) * RAD) > 0) for (const x of [-95, -57, -19, 19, 57, 95]) c.fillRect(x - 3, AS - Math.cos(a * RAD) * 3.6 - 0.4, 6, 0.8); }
  loop.kast.delen.forEach((deel, d) => {
    if (deel.beweger === "draai") return tekenPennenwiel(c, PLEKKEN[deel.plek], f * (deel.keer || 1), KLEUREN[deel.plek]);
  });
  loop.stokken.forEach((s, i) => {
    const x = PLEKKEN[s.plek];
    const top = AS - (s.h + 14 + WIEL);
    s.rand ||= rand(s.nok);
    // Stok, met een vlagje verf in de kleur van zijn schijf
    staand(c, x - DIK / 2, 0, top, 4.4, HOUT);
    c.fillStyle = KLEUREN[s.plek]; c.fillRect(x - DIK / 2 - 2.2, top - 9, 4.4, 4);
    schijf(c, s.rand, f, x, AS, KLEUREN[s.plek], { oplichten: i === kies ? 0.95 : 0, hout: s.deel.vast ? "#a9a29a" : "#dcb884" });
    // Het wieltje, in een vorkje onder aan de stok
    const wx = x - DIK / 2;
    c.fillStyle = "#6d4526"; wiel(c, wx - 2.6, top, WIEL); c.fillRect(wx - 2.6, top - 0.2, 4, 0.4);
    c.fillStyle = "#8a5a33"; for (let d = -1.8; d < 1.6; d += 0.8) wiel(c, wx + d, top, WIEL);
    c.fillStyle = "#e9c795"; wiel(c, wx + 1.8, top, WIEL);
    c.strokeStyle = "rgba(90,50,20,0.5)"; c.lineWidth = 0.7; c.stroke();
    staand(c, wx + 2.6, top - 8.6, top + 1.4, 2.6, "#9a6b3f");
    c.fillStyle = "#d5d8de"; c.beginPath(); c.arc(wx + 2.8, top, 1.1, 0, ROND); c.fill();
  });
}

/** Twee schijven met pennen die in elkaar grijpen: zo wordt een liggende as een staande. */
function tekenPennenwiel(c, x, f, kleur) {
  const y = AS - 25;
  staand(c, x + 7, 0, y, 4.4, HOUT);
  schijf(c, Array(360).fill(17), f, x - 6, AS, kleur);
  c.fillStyle = "#8a5c33"; for (let g = 0; g < 360; g += 45) { const [a, b] = schuin(x - 6, AS, f + g, 14); c.fillRect(a, b - 1.2, 8, 2.4); }
  // Het liggende wiel
  c.fillStyle = "#8d6238"; c.beginPath(); c.ellipse(x + 7, y + 3, 17, 4.4, 0, 0, ROND); c.fill();
  c.fillStyle = "#dcb884"; c.beginPath(); c.ellipse(x + 7, y, 17, 4.4, 0, 0, ROND); c.fill();
  for (let g = 0; g < 360; g += 45) { const a = (f + g + 22) * RAD; if (Math.cos(a) > -0.3) { c.fillStyle = "#8a5c33"; c.fillRect(x + 7 + Math.sin(a) * 13.6 - 1.2, y + 2 + Math.cos(a) * 3.2, 2.4, 7); } }
  c.strokeStyle = kleur; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 7, y); c.lineTo(x + 7 + Math.sin(f * RAD) * 16, y + Math.cos(f * RAD) * 4); c.stroke();
}

/** De zwengel rechts. `warm` als je hem vast hebt. */
export function zwengelKnop(f) {
  const [x, y] = [ZWENGEL.x, AS];
  const a = f * RAD;
  return [x - Math.sin(a) * ZWENGEL.straal * 0.55, y - Math.cos(a) * ZWENGEL.straal + Math.sin(a) * ZWENGEL.straal * 0.1];
}
function tekenZwengel(c, f, warm) {
  const [kx, ky] = zwengelKnop(f);
  const [x, y] = [ZWENGEL.x, AS];
  ronde(c, B + 11, x, y, 8, "#a87445");
  c.lineCap = "round";
  for (const [dx, dy, k, d] of [[1.4, 2.4, "rgba(20,10,20,0.28)", 11], [0, 0, "#8a5c33", 10], [-0.7, -0.7, "#c08a55", 7.4]]) { c.strokeStyle = k; c.lineWidth = d; c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(kx + dx, ky + dy); c.stroke(); }
  c.fillStyle = "#6b4526"; c.beginPath(); c.arc(x, y, 4, 0, ROND); c.fill();
  // Handvat, dat naar je toe steekt
  const v = c.createLinearGradient(0, ky - 7, 0, ky + 7); v.addColorStop(0, "#e2685a"); v.addColorStop(0.5, "#c8453a"); v.addColorStop(1, "#8c2a24");
  c.fillStyle = "rgba(20,10,20,0.25)"; c.beginPath(); c.roundRect(kx - 1, ky - 4, 24, 13, 6); c.fill();
  c.fillStyle = v; c.beginPath(); c.roundRect(kx - 3, ky - 6.4, 24, 12.8, 6); c.fill();
  c.fillStyle = warm ? "#ffd9a0" : "#f0a597"; c.beginPath(); c.ellipse(kx + 18.4, ky, 2.4, 5.2, 0, 0, ROND); c.fill();
}

// ---------------------------------------------------------------------------
// Het geheel
// ---------------------------------------------------------------------------

/** Een figuur neerzetten in zijn houding. `schaduw` eerst apart, dan ligt hij onder alles. */
function zetFiguur(c, naam, q, res, { groot = 1, schaduw = false, spiegel = false, sterk = 0.3 } = {}) {
  const f = figuur(naam);
  const vel = figuurVel(naam, res);
  const [sx, sy] = f.spil || [f.breed / 2, 0];
  c.save();
  c.translate(q.x + (schaduw ? 3 : 0), q.y + (schaduw ? 3.4 : 0));
  if (q.hoek) c.rotate(q.hoek * RAD);
  const breed = Math.sign(q.sx || 1) * Math.max(0.05, Math.abs(q.sx)) * (spiegel ? -1 : 1);
  c.scale(breed * groot * GROOT, groot * GROOT);
  if (schaduw) c.globalAlpha = sterk;
  const doek = schaduw ? vel.schaduw : vel.basis;
  c.drawImage(doek, -sx - MARGE, -f.hoog - MARGE - sy, vel.basis.width / res, vel.basis.height / res);
  c.restore();
}

/**
 * Tekent het hele kastje. (0, 0) is het midden van de toneelvloer, `res` de scherpte (schermpixels per mm).
 *   kies   welke schijf oplicht, -1 is geen
 *   warm   of je de zwengel vast hebt
 *   na     een tweede kastje dat als schaduw op het doek te zien is
 */
export function tekenKast(c, loop, { res = 3, kies = -1, warm = false, na = null, zwengel = true } = {}) {
  const { kast, f } = loop;
  const sleutel = [kast.doek, kast.rand, kast.verf, res].join("|");
  const achter = velVan(`a|${sleutel}`, () => maakVel(KAST.breed, TONEEL.hoog + 20, (p) => tekenAchter(p, kast), { res, onder: BAK + 24 }));
  const voor = velVan(`v|${sleutel}`, () => maakVel(KAST.breed, TONEEL.hoog + 30, (p) => tekenVoor(p, kast), { res, onder: BAK + 24 }));
  const zet = (vel) => c.drawImage(vel.basis, KAST.x - MARGE, -vel.h - MARGE, vel.basis.width / vel.res, vel.basis.height / vel.res);
  zet(achter);
  c.save();
  c.beginPath(); c.rect(-B - 2, 0, TONEEL.breed + 4, BAK); c.clip();
  tekenWerk(c, loop, { kies });
  c.restore();

  // Het toneel: eerst wat achterlangs gaat, dan de rest op volgorde, dan wat voorlangs gaat
  c.save();
  c.beginPath(); c.rect(-B, -TONEEL.hoog, TONEEL.breed, TONEEL.hoog + 6); c.clip();
  const staan = kast.delen.map((deel, d) => ({ deel, d, q: houding(deel, loop.stokken.filter((s) => s.d === d).map((s) => s.h), f) }));
  if (loop.tril) for (const s of staan) s.q.hoek += loop.tril[s.d] || 0; // een bel die net geraakt is
  const orde = [...staan].sort((a, b) => laagVan(a) - laagVan(b));
  if (na) for (const [i, deel] of na.kast.delen.entries()) {
    const q = houding(deel, na.stokken.filter((s) => s.d === i).map((s) => s.h), f);
    zetFiguur(c, deel.figuur, { ...q, x: q.x + 9, y: q.y - 7 }, res, { schaduw: true, sterk: 0.62, groot: 1.1 });
  }
  for (const s of orde) zetFiguur(c, s.deel.figuur, s.q, res, { groot: s.deel.groot, spiegel: s.deel.spiegel, schaduw: true });
  for (const s of orde) {
    tekenStok(c, s, loop);
    zetFiguur(c, s.deel.figuur, s.q, res, { groot: s.deel.groot, spiegel: s.deel.spiegel });
    if (s.deel.beweger === "spijker") { c.fillStyle = "#6b7079"; c.beginPath(); c.arc(s.q.x, s.q.y, 1.7, 0, ROND); c.fill(); c.fillStyle = "#d5d8de"; c.beginPath(); c.arc(s.q.x - 0.4, s.q.y - 0.5, 0.7, 0, ROND); c.fill(); }
  }
  c.restore();
  zet(voor);
  tekenNaam(c, kast.naam || "Zonder naam");
  if (zwengel) tekenZwengel(c, f, warm);
}
const laagVan = ({ deel, d, q }) => (deel.laag || 0) * 100 + (Math.abs(q.diep) > 0.02 ? Math.sign(q.diep) * 50 : 0) + d;

/** Het stuk van de stok dat boven de vloer uitkomt. */
function tekenStok(c, { deel, q }, loop) {
  const kleur = "#b98350";
  const draad = (punten) => { for (const [k, dik] of [["rgba(25,15,35,0.35)", 2.6], ["#b9bdc6", 1.5]]) { c.strokeStyle = k; c.lineWidth = dik; c.lineJoin = c.lineCap = "round"; c.beginPath(); punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } };
  const d = loop.kast.delen.indexOf(deel);
  const mijn = loop.stokken.filter((s) => s.d === d);
  if (deel.beweger === "stok") {
    const x = PLEKKEN[deel.plek] - DIK / 2;
    if (deel.hoog > 24) return draad([[x, 6], [x, Math.min(0, q.y + 20)], [q.x, Math.min(-6, q.y + 8)], [q.x, q.y - 4]]);
    if (Math.abs(q.x - DIK / 2 - x) < 7) return staand(c, x, q.y - 3, 6, 3.6, kleur);
    staand(c, x, q.y + 6, 6, 3.6, kleur);
    return draad([[x, q.y + 9], [q.x, q.y + 9], [q.x, q.y - 4]]);
  }
  if (deel.beweger === "twee") {
    const [dx, dy] = [Math.cos(q.hoek * RAD) * 22, Math.sin(q.hoek * RAD) * 22];
    for (const [k, dik] of [["rgba(40,20,10,0.35)", 5.4], ["#8a5c33", 4.4], ["#c99a63", 2.6]]) { c.strokeStyle = k; c.lineWidth = dik; c.lineCap = "round"; c.beginPath(); c.moveTo(q.x - dx - DIK / 2, q.y - dy - 1); c.lineTo(q.x + dx - DIK / 2, q.y + dy - 1); c.stroke(); }
  }
  if (deel.beweger === "twee") mijn.forEach((s, i) => staand(c, PLEKKEN[s.plek] - DIK / 2, q.y + (i ? -1 : 1) * Math.sin(-q.hoek * RAD) * TUSSEN / 2 - 2, 6, 3.6, kleur));
  else if (deel.beweger === "spijker") {
    const y = -(mijn[0]?.h ?? 0) + 10 - (deel.hoog || 0);
    staand(c, PLEKKEN[deel.plek] - DIK / 2, y, 6, 3.6, kleur);
    staand(c, q.x, q.y, 6, 3, "#8a5c33");
  } else if (deel.beweger === "wip") {
    const h = mijn[0]?.h ?? 0;
    const [x1, x2] = [PLEKKEN[deel.plek] - DIK / 2, q.x];
    const [y1, y2] = [-h, q.y];
    staand(c, x1, y1, 6, 3.6, kleur);
    c.strokeStyle = "#8a5c33"; c.lineWidth = 4.4; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = "#c99a63"; c.lineWidth = 2.4; c.stroke();
    staand(c, (x1 + x2) / 2, (y1 + y2) / 2, 6, 3.4, "#8a5c33");
    c.fillStyle = "#d5d8de"; c.beginPath(); c.arc((x1 + x2) / 2, (y1 + y2) / 2, 1.4, 0, ROND); c.fill();
  } else if (deel.beweger === "draai") {
    const x = PLEKKEN[deel.plek] + (deel.dx || 0);
    if (deel.arm) draad([[x, 6], [x, q.y + 4], [q.x, q.y + 4 + q.diep * 1.5], [q.x, q.y - 2]]);
    else if (deel.hoog > 24) draad([[x, 6], [x, q.y - 2]]);
    else staand(c, x, q.y + 2, 6, 3.6, kleur);
  }
}
export { DIEP, klem };
