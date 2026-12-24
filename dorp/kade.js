// Leven op de kade: de tostikraam, de visser en de biefstuk van drie uur 's nachts.
//
//   tostikraam  → open van 21.00 tot 04.00 uur, overdag zit het luik dicht
//   visser      → zit er van 09.00 tot 02.00 uur; na 3,5 uur zitten er 55 vissen in de emmer
//   biefstuk    → tussen 03.00 en 04.00 uur, achter de ramen van Tuinstraat 7
//
// Wat stilstaat komt op een vel (teken...), wat beweegt wordt elk beeldje getekend (leef...).

import { klem, meng, toeval, tussen } from "./papier.js?v=2";

const ROND = Math.PI * 2;

/** Is het nu tussen `van` en `tot`? Mag over middernacht heen, zoals [21, 4]. */
export function isOpen([van, tot], datum) {
  const u = datum.getHours() + datum.getMinutes() / 60;
  return van < tot ? u >= van && u < tot : u >= van || u < tot;
}

/** Wolkjes die van (x, y) omhoog kringelen. */
function damp(c, t, x, y, { hoog = 20, aantal = 3, kleur = "255,250,240", sterk = 0.5, maat = 1 } = {}) {
  for (let i = 0; i < aantal; i++) {
    const p = (t / 2600 + i / aantal) % 1;
    c.fillStyle = `rgba(${kleur},${sterk * Math.sin(p * Math.PI)})`;
    c.beginPath();
    c.arc(x + Math.sin(p * 5 + i * 2) * 1.8 * maat, y - p * hoog, (0.9 + p * 2.2) * maat, 0, ROND);
    c.fill();
  }
}

const vlak = (c, kleur, pad) => {
  c.fillStyle = kleur;
  c.beginPath();
  pad(c);
  c.fill();
};

const streep = (c, kleur, dik, ...punten) => {
  c.strokeStyle = kleur;
  c.lineWidth = dik;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};

// ---------------------------------------------------------------------------
// De tostikraam: het dak is de tosti
// ---------------------------------------------------------------------------

export const TOSTI = { breed: 84, hoog: 104, uren: [21, 4] };
const RUIT = { x: 7, y: -57, w: 60, h: 27 };

export function tekenTosti(p, open) {
  const { c } = p;
  const r = toeval("tosti");
  p.blok("#2f5a58", 5, -29, 64, 29, { diep: 1.2 });
  for (let i = 1; i < 8; i++) p.lijn("rgba(8,24,24,0.3)", 0.6, [[5 + i * 8, -28], [5 + i * 8, -1]]);
  p.blok("#1f3f3e", 5, -3.4, 64, 3.4, { diep: 0, rand: 0 });
  p.blok("#fff4d8", 11, -23.4, 52, 14, { rond: 2, diep: 0.6 });
  p.tekst("TOSTI'S", 37, -12.8, { maat: 10.6, kleur: "#b8442a", dik: 800 });

  p.blok("#2a1c18", RUIT.x - 1, RUIT.y - 1, RUIT.w + 2, RUIT.h + 2, { diep: 0.4, rand: 0 });
  if (!open) {
    p.blok("#a9adb0", RUIT.x, RUIT.y, RUIT.w, RUIT.h, { diep: 0.3 });
    for (let y = RUIT.y + 3; y < RUIT.y + RUIT.h; y += 3.2) p.lijn("rgba(30,34,40,0.32)", 0.5, [[RUIT.x, y], [RUIT.x + RUIT.w, y]]);
    p.blok("#fbf7ec", 21, -49.6, 32, 12.4, { rond: 1, diep: 0.7 });
    p.tekst("DICHT", 37, -43.8, { maat: 5.4, kleur: "#b8442a", dik: 800 });
    p.tekst("open om 21.00", 37, -39.4, { maat: 3.7, kleur: "#3a2620", dik: 700 });
  }
  for (const x of [3.6, 67.4]) p.blok("#7a4f30", x, -62, 3, 62, { diep: 0.6 });
  p.blok("#a9713f", 0, -31, 74, 3.6, { diep: 0.9 });

  // Onderste boterham, gesmolten kaas, ham en de bovenste boterham met de strepen van het ijzer
  p.vorm("#c98f4c", (k) => k.roundRect(-1, -69, 76, 9, 3.4), { diep: 1.1 });
  p.vorm("#efd3a0", (k) => k.roundRect(1, -70, 72, 3.4, 1.6), { diep: 0, rand: 0 });
  p.vorm("#f6b73c", (k) => {
    k.moveTo(-3, -74);
    k.lineTo(77, -74);
    k.quadraticCurveTo(78.4, -71, 76, -69.4);
    for (const [x, lang] of [[70, 3], [63, 8.6], [56, 2.4], [47, 6], [39, 1.8], [31, 9.4], [24, 3], [15, 6.6], [7, 2], [0, 4.4]]) {
      k.quadraticCurveTo(x + 4.6, -69, x + 2, -69 + lang);
      k.quadraticCurveTo(x, -67.6 + lang, x - 1.6, -69 + lang);
      k.quadraticCurveTo(x - 2, -69.4, x - 3, -69.6);
    }
    k.quadraticCurveTo(-4.6, -71, -3, -74);
    k.closePath();
  }, { diep: 0.6, rand: 0.5 });
  p.vorm("#e88f88", (k) => k.roundRect(-2.6, -76, 79, 3.4, 1.7), { diep: 0.4 });
  p.vorm("#b9722f", (k) => {
    k.moveTo(0, -75);
    k.quadraticCurveTo(-4, -79, 0, -84);
    k.quadraticCurveTo(3, -88, 10, -88);
    k.lineTo(64, -88);
    k.quadraticCurveTo(71, -88, 74, -84);
    k.quadraticCurveTo(78, -79, 74, -75);
    k.closePath();
  }, { diep: 1.1, rand: 0.45 });
  c.save();
  c.beginPath();
  c.roundRect(0, -87.4, 74, 12, 5);
  c.clip();
  for (let i = -1; i < 11; i++) p.lijn("rgba(84,42,14,0.62)", 1.5, [[i * 8, -73], [i * 8 + 7, -90]]);
  c.fillStyle = "rgba(255,226,170,0.35)";
  for (let i = 0; i < 40; i++) c.fillRect(r() * 74, -87 + r() * 11, 0.7, 0.5);
  c.restore();
  // Paaltjes voor de neonletters
  for (const x of [18, 56]) p.blok("#2b2f36", x, -94, 1.2, 7, { diep: 0.2, rand: 0 });
  p.sneeuw([[4, -86.6], [12, -88], [62, -88], [70, -86.6]], 4);
  // 's Nachts brandt het bord
  if (open) p.vel.ramen.push({ x: 11, y: -23.4, w: 52, h: 14, kolommen: 1, rijen: 1, boog: 0, zacht: 0.9, kleur: "#ffdf9a", zaad: 0.02, bord: { tekst: "TOSTI'S", x: 37, y: -12.8, maat: 10.6, kleur: "#b8442a" } });
}

/** Binnen is het altijd licht, dus dit kleurt niet mee met het uur van de dag. */
export function leefTosti(c, { t, open, licht, nacht, gloei, stil }) {
  const neon = open ? "#ffd9ec" : licht("#8b8790");
  const flikker = stil || !open ? 1 : Math.sin(t / 900) > 0.985 ? 0.35 : 1;
  c.save();
  c.font = "700 19px Caveat, cursive";
  c.textAlign = "center";
  if (open) {
    gloei("#ff4f9a", 37, -97, 40, (0.35 + nacht * 0.45) * flikker);
    c.lineJoin = "round";
    c.lineWidth = 2.6;
    c.strokeStyle = `rgba(255,70,150,${0.75 * flikker})`;
    c.strokeText("late night", 37, -93.4);
  }
  c.globalAlpha = open ? 0.35 + 0.65 * flikker : 1;
  c.fillStyle = neon;
  c.fillText("late night", 37, -93.4);
  c.restore();
  if (!open) return;

  const { x, y, w, h } = RUIT;
  gloei("#ffb14d", 37, -36, 70, nacht * 0.3); // eerst de gloed, anders verbleekt wie er staat
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  const muur = c.createLinearGradient(0, y, 0, y + h);
  muur.addColorStop(0, "#ffe3a3");
  muur.addColorStop(1, "#eeb566");
  c.fillStyle = muur;
  c.fillRect(x, y, w, h);
  // Lampje, plank met potjes en het menubord
  streep(c, "#7a4f30", 0.9, [10, -47], [27, -47]);
  ["#c8372c", "#f0c14b", "#5d8a4f", "#c8372c"].forEach((kleur, i) => vlak(c, kleur, () => c.roundRect(11 + i * 4, -51.4, 2.7, 4, 0.7)));
  vlak(c, "#2c3a37", () => c.roundRect(50, -54.4, 15, 13.4, 0.8));
  c.fillStyle = "#fbf7ec";
  c.font = "700 3.5px Overpass, Arial, sans-serif";
  c.textAlign = "center";
  c.fillText("HAM KAAS", 57.5, -50, 13);
  c.fillText("EXTRA KAAS", 57.5, -45.6, 13);
  c.textAlign = "start";

  // Wie er bakt
  const wieg = stil ? 0 : Math.sin(t / 700) * 0.5;
  vlak(c, "#5a3a26", () => c.ellipse(34.6 + wieg, -45.4, 3.5, 5.4, 0.1, 0, ROND));
  vlak(c, "#3f7a8a", () => c.roundRect(31, -42, 10, 14, 3));
  vlak(c, "#fbf7ec", () => c.roundRect(33.4, -39.6, 5.6, 12, 1));
  vlak(c, "#eab48c", () => c.arc(36.2 + wieg, -46, 3, 0, ROND));
  vlak(c, "#5a3a26", () => c.arc(35.6 + wieg, -47, 3.2, Math.PI * 0.9, Math.PI * 1.98));
  vlak(c, "#3a2620", () => c.arc(37.8 + wieg, -46, 0.4, 0, ROND));
  streep(c, "#b8442a", 0.5, [36.8 + wieg, -44.6], [37.6 + wieg, -44.4], [38.2 + wieg, -44.8]);

  // Het tosti-ijzer gaat elke paar seconden even open
  const p = stil ? 0 : (t % 6400) / 6400;
  const op = klem(Math.min((p - 0.62) / 0.06, (0.94 - p) / 0.06));
  streep(c, "#3f7a8a", 2.1, [39.6, -39], [43.6, -35.4 - op * 4]);
  vlak(c, "#eab48c", () => c.arc(44, -35.6 - op * 4, 1.1, 0, ROND));
  vlak(c, "#26282d", () => c.roundRect(44, -33.6, 15, 2.8, 0.9));
  if (op > 0.1) {
    vlak(c, "#c98f4c", () => c.roundRect(46, -35.4, 11, 2, 0.8));
    vlak(c, "#f6b73c", () => c.rect(46.4, -34.7, 10.4, 0.6));
  }
  c.save();
  c.translate(58.6, -33.8);
  c.rotate(op * 0.62);
  vlak(c, "#3a3d44", () => c.roundRect(-14.6, -2.8, 15, 2.8, 0.9));
  streep(c, "#d9dbe0", 0.7, [-15.6, -1.6], [-13.8, -1.6]);
  c.restore();
  // Stapeltje voor wie zo komt
  for (let i = 0; i < 3; i++) {
    vlak(c, "#b9722f", () => c.roundRect(14, -33 - i * 2.6, 12, 2, 0.8));
    vlak(c, "#f6b73c", () => c.rect(14.3, -31.4 - i * 2.6, 11.4, 0.6));
  }
  if (!stil) damp(c, t, 51, -36, { hoog: 16, sterk: 0.35 + op * 0.4 });
  c.restore();
}

// ---------------------------------------------------------------------------
// De visser
// ---------------------------------------------------------------------------

export const VISSER = { breed: 36, hoog: 30, uren: [9, 2], vangst: 55, duur: 3.5, dobber: 76 };

/** Hoeveel er al in de emmer zitten: om negen uur begonnen, na 3,5 uur is hij vol. */
export function gevangen(datum) {
  const u = datum.getHours() + datum.getMinutes() / 60 + datum.getSeconds() / 3600;
  const bezig = u < VISSER.uren[1] ? 24 : u - VISSER.uren[0];
  return Math.floor(klem(bezig / VISSER.duur) * VISSER.vangst);
}

export function tekenVisser(p) {
  const trui = "#6d2431";
  // Vouwkrukje
  p.lijn("#3a3d44", 0.9, [[13, -8.4], [20, 0]]);
  p.lijn("#3a3d44", 0.9, [[20, -8.4], [13, 0]]);
  p.lijn("#2f5a58", 1.8, [[12.4, -8.6], [20.6, -8.6]], { rond: true });
  // Benen, schoenen, trui met capuchon
  p.lijn("#4a6382", 3, [[17, -9.8], [24, -10.4], [24.6, -2]], { diep: 0.4 });
  p.lijn("#5b7799", 3, [[17, -9.6], [22.6, -9.6], [22.6, -1.8]], { diep: 0.4 });
  p.vorm("#22242a", (c) => c.roundRect(21, -2.2, 5.4, 2.2, 0.9), { diep: 0.3, rand: 0 });
  p.vorm(trui, (c) => {
    c.moveTo(12.8, -8);
    c.quadraticCurveTo(12, -15, 14.6, -18.6);
    c.quadraticCurveTo(17, -20.6, 19.6, -18.6);
    c.quadraticCurveTo(21, -14, 20.4, -8);
    c.closePath();
  }, { diep: 0.6 });
  p.vorm("#551a26", (c) => c.ellipse(15, -18.8, 2.6, 2.1, -0.5, 0, ROND), { diep: 0.2, rand: 0 });
  // Hoofd, haar en bril
  p.bol("#f0c9a8", 18, -22, 2.9, { diep: 0.3, rand: 0 });
  p.vorm("#6b4a2e", (c) => { c.moveTo(15, -21.2); c.quadraticCurveTo(14, -26, 18.4, -25.8); c.quadraticCurveTo(21.6, -25.6, 20.8, -23.2); c.quadraticCurveTo(18.6, -24.2, 17, -23); c.quadraticCurveTo(16.8, -21.6, 15, -21.2); }, { diep: 0.2, rand: 0.2 });
  p.lijn("#a5622f", 0.4, [[17, -22.4], [18.8, -22.4]]);
  p.vorm("rgba(255,255,255,0.35)", (c) => c.arc(19.8, -22.2, 0.95, 0, ROND), { diep: 0, rand: 0 });
  p.c.strokeStyle = "#a5622f";
  p.c.lineWidth = 0.4;
  p.c.beginPath();
  p.c.arc(19.8, -22.2, 0.95, 0, ROND);
  p.c.stroke();
  // Lantaarntje
  p.blok("#2b2f36", 30, -1, 4.6, 1, { diep: 0.3, rand: 0 });
  p.blok("#f2d9a0", 30.6, -5.4, 3.4, 4.4, { diep: 0, rand: 0 });
  p.blok("#2b2f36", 30, -6.4, 4.6, 1.2, { diep: 0, rand: 0, rond: 0.4 });
  p.lijn("#2b2f36", 0.4, [[30.8, -6.4], [32.3, -8.2], [33.8, -6.4]]);
}

function vis(c, x, y, draai, maat, kleur, licht) {
  c.save();
  c.translate(x, y);
  c.rotate(draai);
  c.scale(maat, maat);
  vlak(c, licht(kleur), () => c.ellipse(0, 0, 3.4, 1.35, 0, 0, ROND));
  vlak(c, licht(kleur), () => { c.moveTo(-2.8, 0); c.lineTo(-5, -1.6); c.lineTo(-4.4, 0); c.lineTo(-5, 1.6); });
  vlak(c, licht(meng(kleur, "#ffffff", 0.45)), () => c.ellipse(0.3, 0.5, 2.6, 0.6, 0, 0, ROND));
  vlak(c, "#14161c", () => c.arc(2.1, -0.3, 0.32, 0, ROND));
  c.restore();
}

/** Emmer, hengel en dobber. `water` is hoe ver het water onder zijn voeten ligt. */
export function leefVisser(c, { t, datum, licht, gloei, nacht, water, stil }) {
  const n = gevangen(datum);
  const p = stil ? 0 : (t % 13000) / 13000;
  const beet = p > 0.68 && p < 0.76 ? Math.abs(Math.sin(p * 190)) : 0;
  const zacht = (a, b) => { const q = klem((p - a) / (b - a)); return q * q * (3 - 2 * q); };
  const op = zacht(0.76, 0.84) - zacht(0.92, 0.99);

  // De emmer, met steeds meer staarten erboven
  const berg = Math.ceil((n / VISSER.vangst) * 11);
  const r = toeval("emmer");
  for (let i = 0; i < berg; i++) {
    const rij = i < 5 ? 0 : i < 9 ? 1 : 2;
    const plek = [i, i - 5, i - 9][rij];
    vis(c, 3.4 + rij * 1.1 + plek * 1.75, -9.6 - rij * 1.9, -1.2 + r() * 2.4 + (r() < 0.5 ? Math.PI : 0), 0.72, ["#8fa3b8", "#a9b9c4", "#7f98a0", "#b5a98c"][i % 4], licht);
  }
  vlak(c, licht("#9aa1a8"), () => { c.moveTo(0.8, -9.2); c.lineTo(12.6, -9.2); c.lineTo(11.4, 0); c.lineTo(2, 0); });
  vlak(c, licht("#7f878f"), () => { c.moveTo(9.4, -9.2); c.lineTo(12.6, -9.2); c.lineTo(11.4, 0); c.lineTo(8.8, 0); });
  streep(c, licht("#c9ced3"), 0.8, [0.6, -9.2], [12.8, -9.2]);
  vlak(c, licht("#fbf7ec"), () => c.roundRect(3, -7, 7.4, 5, 0.6));
  c.fillStyle = licht("#23303a");
  c.font = "800 4.8px Overpass, Arial, sans-serif";
  c.textAlign = "center";
  c.fillText(n, 6.7, -2.9);
  c.textAlign = "start";

  // Hengel: bij beet buigt hij, daarna zwaait hij de vis naar de emmer
  const [hx, hy] = [25, -13.4];
  const hoek = tussen(-0.3, -1.86, op);
  const lang = 49;
  const buig = 3 + beet * 5 + op * 5;
  const [tx, ty] = [hx + Math.cos(hoek) * lang, hy + Math.sin(hoek) * lang + beet * 3];
  streep(c, licht("#6d2431"), 2.2, [17.6, -16.6], [21.4, -12.6], [hx - 0.6, hy + 0.3]);
  c.strokeStyle = licht("#3b2a20");
  c.lineWidth = 0.95;
  c.beginPath();
  c.moveTo(hx - 4 * Math.cos(hoek), hy - 4 * Math.sin(hoek));
  c.quadraticCurveTo(hx + Math.cos(hoek) * lang * 0.6 + Math.sin(hoek) * buig * 0.5, hy + Math.sin(hoek) * lang * 0.6 - Math.cos(hoek) * buig, tx, ty);
  c.stroke();
  vlak(c, licht("#f0c9a8"), () => c.arc(hx, hy, 1.15, 0, ROND));

  // Lijn met dobber, of met een vis eraan
  const deining = stil ? 0 : Math.sin(t / 620) * 0.5;
  const [dx, dy] = [VISSER.dobber, water - 0.6 + deining + beet * 1.8];
  const [ex, ey] = [tussen(dx, 6.6, op), tussen(dy, -17, op) - Math.sin(op * Math.PI) * 16];
  c.strokeStyle = nacht > 0.5 ? "rgba(235,240,255,0.55)" : "rgba(40,44,56,0.6)";
  c.lineWidth = 0.3;
  c.beginPath();
  c.moveTo(tx, ty);
  c.quadraticCurveTo((tx + ex) / 2 + 1.5 * (1 - op), (ty + ey) / 2 + 3 * (1 - op), ex, ey);
  c.stroke();
  if (op > 0.02 && p < 0.9) vis(c, ex, ey + 2.6, Math.PI * -0.5 + Math.sin(t / 60) * 0.35, 1, "#a9b9c4", licht);
  else if (op <= 0.02) {
    vlak(c, licht("#f5f0e4"), () => c.arc(ex, ey, 1.25, 0, ROND));
    vlak(c, licht("#d0402f"), () => c.arc(ex, ey, 1.25, Math.PI, 0));
    streep(c, licht("#d0402f"), 0.5, [ex, ey - 1], [ex, ey - 2.6]);
  }
  if (nacht > 0.1) gloei("#ffcf7d", 32.3, -3.4, 24, nacht * 0.75);
}

/** Kringen op het water, rond de dobber. */
export function kringen(c, x, y, zoom, t, kleur) {
  c.strokeStyle = kleur;
  c.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) {
    const p = (t / 3600 + i / 3) % 1;
    c.globalAlpha = 0.5 * (1 - p);
    c.beginPath();
    c.ellipse(x, y, (2 + p * 11) * zoom, (0.6 + p * 2.4) * zoom, 0, 0, Math.PI);
    c.stroke();
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------------------
// Drie uur 's nachts, Tuinstraat 7
// ---------------------------------------------------------------------------

export const BIEFSTUK = [3, 4];

/** De keuken loopt achter de twee ramen beneden door: links de kok, rechts de pan. */
export function leefBiefstuk(c, ramen, { t, gloei, stil }) {
  const [links, rechts] = ramen.filter((r) => r.y > -40 && r.h > 15).sort((a, b) => a.x - b.x);
  if (!rechts) return;
  const p = stil ? 0.2 : (t % 3400) / 3400;
  const gooi = klem(p / 0.42);
  const hoogte = gooi < 1 ? Math.sin(gooi * Math.PI) : 0;
  const vloer = links.y + links.h;
  for (const r of [links, rechts]) gloei("#ffb14d", r.x + r.w / 2, r.y + r.h / 2, 40, 0.5);
  c.save();
  c.beginPath();
  for (const r of [links, rechts]) c.rect(r.x, r.y, r.w, r.h);
  c.clip();
  const muur = c.createLinearGradient(0, links.y, 0, vloer);
  muur.addColorStop(0, "#ffe6a4");
  muur.addColorStop(1, "#f7b75c");
  c.fillStyle = muur;
  c.fillRect(links.x, links.y, rechts.x + rechts.w - links.x, links.h);

  // De kok, in pyjama
  const kx = links.x + 5.6;
  vlak(c, "#5f7fa8", () => c.roundRect(kx - 4.2, vloer - 13.6, 8.4, 15, 3));
  for (const y of [11, 8, 5]) vlak(c, "#e9eef8", () => c.arc(kx + 1.4, vloer - y, 0.45, 0, ROND));
  streep(c, "#6d8fb8", 2.4, [kx + 1.6, vloer - 11.4], [kx + 5, vloer - 7.6 - hoogte], [kx + 12, vloer - 8 - hoogte]);
  vlak(c, "#eab48c", () => c.arc(kx + 0.5, vloer - 16.4, 3, 0, ROND));
  vlak(c, "#5a3a26", () => { c.arc(kx, vloer - 17.2, 3.3, Math.PI * 0.86, Math.PI * 1.94); });
  for (const d of [-2, 0.2, 2]) streep(c, "#5a3a26", 0.9, [kx + d, vloer - 19.6], [kx + d * 1.5, vloer - 21.6]);
  vlak(c, "#2a1c18", () => c.arc(kx + 2, vloer - 16.4, 0.4, 0, ROND));

  // Fornuis, pan en de biefstuk die een salto maakt
  const px = rechts.x + 6.4;
  vlak(c, "#e9e4d8", () => c.rect(rechts.x, vloer - 5.4, rechts.w, 6));
  vlak(c, "#8f959c", () => c.rect(rechts.x, vloer - 6.2, rechts.w, 1));
  for (const d of [-2.4, 0, 2.4]) vlak(c, "#ff8a2a", () => c.ellipse(px + d, vloer - 6.6, 0.8, 0.9 + (stil ? 0 : Math.sin(t / 60 + d) * 0.25), 0, 0, ROND));
  streep(c, "#26282d", 1.3, [rechts.x - 6, vloer - 8.4], [px - 4, vloer - 8]);
  vlak(c, "#26282d", () => { c.moveTo(px - 5, vloer - 9); c.lineTo(px + 5, vloer - 9); c.lineTo(px + 4, vloer - 7); c.lineTo(px - 4, vloer - 7); });
  c.save();
  c.translate(px, vloer - 9.8 - hoogte * 8);
  c.rotate(gooi * ROND);
  vlak(c, "#7a2f22", () => c.ellipse(0, 0, 3.6, 1.5, 0, 0, ROND));
  vlak(c, "#b5533c", () => c.ellipse(-0.4, -0.3, 2.5, 0.7, 0, 0, ROND));
  streep(c, "#f3d9b8", 0.6, [2.6, -0.9], [3.5, 0], [2.7, 0.9]);
  c.restore();
  if (!stil) damp(c, t, px + 1.5, vloer - 11, { hoog: 12, sterk: 0.55 });
  c.restore();

  // Kozijnen weer over het licht heen
  c.fillStyle = "rgba(120,60,20,0.5)";
  for (const r of [links, rechts]) {
    c.fillRect(r.x + r.w / 2 - 0.35, r.y, 0.7, r.h * 0.34);
    c.fillRect(r.x, r.y + r.h * 0.34 - 0.35, r.w, 0.7);
  }
  if (!stil) damp(c, t * 0.8, rechts.x + 9, rechts.y - 1, { hoog: 34, aantal: 4, sterk: 0.28, maat: 1.5 });
}
