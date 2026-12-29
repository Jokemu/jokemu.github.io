// Meer gebouwen voor plannen: de grote reizen, en gebouwen voor plannen die nog open staan.
//
// Een grote reis mag groot zijn. Die heeft behalve het stuk aan de kade ook een `achter`: iets wat ver achter het dorp
// staat, zoals de Fuji. `leef` tekent wat beweegt of licht geeft, elk beeldje opnieuw.
// Maten: de grond ligt op y = 0, omhoog is negatief. Zie reserve.js voor hoe een plan zijn gebouw krijgt.

import { kamerlicht, klem, meng, toeval, tussen } from "./papier.js?v=4";
import { PLEK_TEKENING, deur } from "./gebouwen.js?v=10";

const WIT = "#f5f0e4";
const ROND = Math.PI * 2;

const veelhoek = (c, punten) => {
  c.beginPath();
  punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

/** Een ander gebouw overnemen, op een andere plek en maat. */
function neem(p, naam, x, y, maat = 1) {
  p.c.save();
  p.c.translate(x, y);
  p.c.scale(maat, maat);
  PLEK_TEKENING[naam](p);
  p.c.restore();
}

// ---------------------------------------------------------------------------
// Japan
// ---------------------------------------------------------------------------

const LAK = "#c43d2b";
const DAK = "#3b4657";

function bloesem(p, x, h, zaad) {
  const r = toeval(`bloesem-${zaad}`);
  p.lijn("#4d3630", h * 0.075, [[x, 0], [x + h * 0.03, -h * 0.3], [x - h * 0.03, -h * 0.55]], { diep: 0.6 });
  p.lijn("#4d3630", h * 0.045, [[x + h * 0.02, -h * 0.3], [x + h * 0.24, -h * 0.56]], { diep: 0.4 });
  p.lijn("#4d3630", h * 0.04, [[x, -h * 0.38], [x - h * 0.26, -h * 0.6]], { diep: 0.4 });
  const wolk = [[-0.3, 0.6, 0.17], [0.28, 0.58, 0.17], [-0.13, 0.72, 0.2], [0.14, 0.75, 0.19], [0, 0.88, 0.15], [-0.4, 0.5, 0.1], [0.4, 0.47, 0.1], [0, 0.6, 0.17]];
  wolk.forEach(([dx, dy, s], i) => p.bol(["#e99fb4", "#f0b3c3", "#f5c5d1", "#efaabd"][i % 4], x + dx * h, -dy * h, s * h, { diep: 0.7, rand: 0.45 }));
  for (let i = 0; i < 34; i++) {
    const [dx, dy, s] = wolk[Math.floor(r() * wolk.length)];
    p.bol(r() < 0.6 ? "#fde3ea" : "#e08aa3", x + (dx + (r() - 0.5) * s * 1.5) * h, -(dy + (r() - 0.5) * s * 1.5) * h, h * 0.017, { diep: 0, rand: 0 });
  }
  p.sneeuw([[x - h * 0.24, -h * 0.84], [x, -h * 1.0], [x + h * 0.24, -h * 0.88]], 3.4);
}

function stenenLamp(p, x) {
  p.blok("#a8a49a", x - 5, -3, 10, 3, { diep: 0.5 });
  p.blok("#b7b3a8", x - 2, -13, 4, 10, { diep: 0.4 });
  p.blok("#a8a49a", x - 5, -15, 10, 2.4, { diep: 0.4 });
  p.raam(x - 3, -21, 6, 5.6, { kolommen: 1, rijen: 1, kozijn: "#b7b3a8", glas: "#5b5750" });
  p.vel.ramen.at(-1).altijd = true;
  p.veel("#8f8b82", [[x - 7.4, -21], [x - 2, -26.4], [x + 2, -26.4], [x + 7.4, -21]], { diep: 0.6 });
  p.bol("#8f8b82", x, -27.4, 1.7, { diep: 0.3 });
  p.sneeuw([[x - 5, -23], [x, -27], [x + 5, -23]], 2.4);
}

/** Een blikje met een schijf citroen erop. */
function blikje(p, x, y, scheef = 0) {
  p.c.save();
  p.c.translate(x, y);
  p.c.rotate(scheef);
  p.blok("#c9d0d4", -4, -19.4, 8, 2.6, { rond: 1, diep: 0.4 });
  p.blok("#f3ea9a", -5, -17.6, 10, 17, { rond: 1.6, diep: 0.8 });
  p.blok("#7fb74a", -5, -4.4, 10, 2.6, { diep: 0, rand: 0 });
  p.bol("#f7d23a", 0, -11.2, 3.9, { diep: 0.2 });
  p.bol("#fdf3b4", 0, -11.2, 3, { diep: 0, rand: 0 });
  for (let i = 0; i < 3; i++) p.lijn("#f0c437", 0.7, [[Math.cos((i * Math.PI) / 3) * -2.8, -11.2 + Math.sin((i * Math.PI) / 3) * -2.8], [Math.cos((i * Math.PI) / 3) * 2.8, -11.2 + Math.sin((i * Math.PI) / 3) * 2.8]]);
  p.lijn("rgba(255,255,255,0.7)", 1, [[-3.6, -15.6], [-3.6, -2.4]]);
  p.c.restore();
}

/** Een dak dat aan de punten opkrult: `m` is het midden, `y` de goot, `b` de halve breedte. */
function krul(p, m, y, b, h, top) {
  const vorm = (c) => {
    c.moveTo(m - b, y - 4);
    c.quadraticCurveTo(m - b * 0.72, y - 5, m - top, y - h);
    c.lineTo(m + top, y - h);
    c.quadraticCurveTo(m + b * 0.72, y - 5, m + b, y - 4);
    c.quadraticCurveTo(m + b * 0.8, y + 2.6, m + b * 0.6, y + 2.6);
    c.lineTo(m - b * 0.6, y + 2.6);
    c.quadraticCurveTo(m - b * 0.8, y + 2.6, m - b, y - 4);
  };
  p.vorm(DAK, vorm, { diep: 1.5 });
  p.c.save();
  p.c.beginPath();
  vorm(p.c);
  p.c.clip();
  for (let i = -9; i <= 9; i++) p.lijn("rgba(12,18,30,0.34)", 0.9, [[m + (i * top) / 8.4, y - h], [m + (i * b) / 9.6, y + 3]]);
  p.c.restore();
  p.lijn("#caa03a", 1.4, [[m - b * 0.62, y + 1.8], [m + b * 0.62, y + 1.8]]);
  p.sneeuw([[m - b * 0.8, y - 7], [m - top, y - h]], 4.2);
  p.sneeuw([[m + top, y - h], [m + b * 0.8, y - 7]], 4.2);
}

const TOREN = { x: 352, dek: 208, dek2: 248 };
/** Halve breedte van de Skytree op hoogte h: onderaan een driepoot, bovenaan een ronde kolom. */
const torenBreed = (h) => tussen(23, 6.6, klem(h / TOREN.dek) ** 0.62);

const REK = 84; // links staat het rek met de lampionnen, de rest schuift op

/** Een rek met lampionnen, zoals bij een tempel. Eén voor elke dag van de reis. */
function lampionnen(p) {
  for (const x of [5, 73]) p.blok("#4d3630", x - 2, -80, 4, 80, { diep: 0.9 });
  p.veel("#3b4657", [[-3, -78], [3, -86], [75, -86], [81, -78]], { diep: 1.2 });
  p.sneeuw([[-1, -80], [4, -86], [74, -86], [79, -80]], 3.6);
  for (const y of [-74, -50]) p.blok("#6b4a34", 3, y, 72, 3, { diep: 0.6 });
  for (let i = 0; i < 14; i++) {
    const [x, y] = [9.6 + (i % 7) * 9.8, i < 7 ? -61.4 : -37.4];
    p.lijn("#2b1b18", 0.7, [[x, y - 10], [x, y - 7]]);
    p.vorm("#fbf3df", (k) => k.ellipse(x, y, 4.5, 7, 0, 0, 7), { diep: 0.6 });
    p.c.save();
    p.c.beginPath();
    p.c.ellipse(x, y, 4.5, 7, 0, 0, 7);
    p.c.clip();
    p.blok("#d2412c", x - 5, y - 8, 10, 4.6, { diep: 0, rand: 0 });
    p.blok("#d2412c", x - 5, y + 3.4, 10, 5, { diep: 0, rand: 0 });
    p.c.restore();
    for (const d of [-7.6, 6.2]) p.blok("#2b1b18", x - 2.4, y + d, 4.8, 1.6, { diep: 0.1, rand: 0 });
    p.tekst(String(i + 1), x, y + 1.9, { maat: 5.4, kleur: "#2b1b18", dik: 800 });
    p.vel.ramen.push({ x: x - 4.2, y: y - 6, w: 8.4, h: 12, kolommen: 1, rijen: 1, boog: 4, zacht: 0.4, kleur: "#ffb066", zaad: 0, altijd: true });
  }
  // De koffers staan al klaar
  for (const [x, b, h, kleur, band] of [[18, 16, 20, "#d99a3a", "#a86f22"], [38, 20, 16, "#3f6f86", "#2a5064"]]) {
    p.lijn("#c9ced2", 1.6, [[x + b * 0.3, -h], [x + b * 0.3, -h - 6], [x + b * 0.7, -h - 6], [x + b * 0.7, -h]], { diep: 0.3 });
    p.blok(kleur, x, -h - 1, b, h, { rond: 2.6, diep: 1 });
    for (const k of [0.27, 0.5, 0.73]) p.lijn(band, 1, [[x + b * k, -h + 1], [x + b * k, -3]]);
    for (const k of [0.2, 0.8]) p.bol("#23262d", x + b * k, -0.8, 1.5, { diep: 0.2 });
  }
  p.bol("#f7f4ec", 26, -13, 3.2, { diep: 0.2 });
  p.bol("#d2412c", 26, -13, 1.7, { diep: 0, rand: 0 });
}

/** Bloesem die valt, en 's avonds de toren in het licht. */
function leefJapan(c, { t, nacht, gloei, stil }) {
  const { x: T, dek, dek2 } = TOREN;
  if (nacht > 0.08) {
    // 's Avonds is de toren verlicht: blauw en paars om en om, net als de echte
    const p = stil ? 0 : (Math.sin(t / 5200) + 1) / 2;
    const kleur = meng("#4fa8ff", "#a06bff", p);
    const verloop = c.createLinearGradient(0, 0, 0, -dek);
    verloop.addColorStop(0, `${kleur}22`);
    verloop.addColorStop(1, `${kleur}cc`);
    c.save();
    c.globalAlpha = nacht * 0.62;
    c.globalCompositeOperation = "lighter";
    c.fillStyle = verloop;
    c.beginPath();
    const stappen = Array.from({ length: 17 }, (_, i) => tussen(20, dek - 4, i / 16));
    c.moveTo(T - torenBreed(20), -20);
    for (const h of stappen) c.lineTo(T - torenBreed(h), -h);
    for (const h of stappen.toReversed()) c.lineTo(T + torenBreed(h), -h);
    c.fill();
    c.fillStyle = kleur;
    c.fillRect(T - 5, -dek2, 10, 30);
    c.fillRect(T - 2.4, -dek2 - 46, 4.8, 34);
    c.restore();
    gloei(kleur, T, -dek - 8, 62, nacht * 0.5);
    gloei(kleur, T, -dek2 - 8, 42, nacht * 0.4);
    gloei("#ff7a4a", 170, -33, 44, nacht * 0.5);
    if (stil || Math.sin(t / 420) > 0) gloei("#ff3a30", T, -dek2 - 74, 13, nacht);
  }
  if (stil) return;
  // Blaadjes
  for (let i = 0; i < 16; i++) {
    const s = i * 733.7;
    const p = ((t * (0.8 + (i % 4) * 0.12) + s * 11) % 9000) / 9000;
    const x = [92, 252, 300][i % 3] + ((s % 50) - 25) + p * 34 + Math.sin(p * 9 + i) * 6;
    c.save();
    c.globalAlpha = Math.min(1, p * 8, (1 - p) * 8) * (1 - nacht * 0.45);
    c.translate(x, tussen(-52, 2, p));
    c.rotate(p * 7 + i);
    c.fillStyle = i % 2 ? "#f7c3d0" : "#fbdde5";
    c.beginPath();
    c.ellipse(0, 0, 1.7, 0.9, 0, 0, ROND);
    c.fill();
    c.restore();
  }
}

const japan = {
  naam: "Japan, met Fuji en Skytree", groot: true, breed: 398 + REK, hoog: 326,
  zoek: /japan|tokyo|kyoto|osaka/,
  tekst: "Veertien lampionnen, één voor elke dag rondreizen. De Fuji staat achter het dorp.",
  teken(p) {
    const { c } = p;
    lampionnen(p);
    c.save();
    c.translate(REK, 0);
    // Skytree
    const { x: T, dek, dek2 } = TOREN;
    p.vorm("#cdd8e3", (k) => {
      k.moveTo(T - torenBreed(0), 0);
      for (let h = 0; h <= dek; h += 8) k.lineTo(T - torenBreed(h), -h);
      for (let h = dek; h >= 0; h -= 8) k.lineTo(T + torenBreed(h), -h);
      k.closePath();
    }, { diep: 1.6 });
    c.save();
    c.beginPath();
    c.moveTo(T - torenBreed(0), 0);
    for (let h = 0; h <= dek; h += 8) c.lineTo(T - torenBreed(h), -h);
    for (let h = dek; h >= 0; h -= 8) c.lineTo(T + torenBreed(h), -h);
    c.clip();
    c.fillStyle = "rgba(60,82,112,0.42)";
    c.fillRect(T - 30, -dek, 60, dek);
    for (let h = 0; h < dek; ) {
      const stap = tussen(17, 9, h / dek);
      const [a, b] = [torenBreed(h), torenBreed(h + stap)];
      for (const k of [-1, 0, 1]) {
        p.lijn("#eef3f8", 1.1, [[T + k * a - a * 0.5, -h], [T + k * b + b * 0.5, -h - stap]]);
        p.lijn("#eef3f8", 1.1, [[T + k * a + a * 0.5, -h], [T + k * b - b * 0.5, -h - stap]]);
      }
      p.lijn("#e2eaf2", 1.3, [[T - a, -h], [T + a, -h]]);
      h += stap;
    }
    c.restore();
    for (const k of [-1, 1]) p.lijn("#eef3f8", 2.2, Array.from({ length: 14 }, (_, i) => [T + k * torenBreed((i * dek) / 13), (-i * dek) / 13]));
    p.blok("#dbe4ed", T - 6, -dek2 - 4, 12, 46, { diep: 0.7 });
    for (let i = 1; i < 6; i++) p.lijn("rgba(60,82,112,0.4)", 0.8, [[T - 6, -dek - i * 6], [T + 6, -dek - i * 6]]);
    p.veel("#e9eff5", [[T - 8, -dek + 4], [T - 19, -dek - 10], [T - 18, -dek - 15], [T + 18, -dek - 15], [T + 19, -dek - 10], [T + 8, -dek + 4]], { diep: 1.2 });
    p.raam(T - 17, -dek - 13, 34, 5.4, { kolommen: 8, rijen: 1, kozijn: "#e9eff5", glas: "#5c7896" });
    p.veel("#e9eff5", [[T - 7, -dek2], [T - 14, -dek2 - 7], [T - 13, -dek2 - 12], [T + 13, -dek2 - 12], [T + 14, -dek2 - 7], [T + 7, -dek2]], { diep: 1 });
    p.raam(T - 12, -dek2 - 10.4, 24, 4, { kolommen: 6, rijen: 1, kozijn: "#e9eff5", glas: "#5c7896" });
    for (const r of p.vel.ramen.slice(-2)) r.altijd = true;
    p.veel("#dbe4ed", [[T - 4.4, -dek2 - 12], [T - 3, -dek2 - 46], [T + 3, -dek2 - 46], [T + 4.4, -dek2 - 12]], { diep: 0.7 });
    p.blok("#c6d2de", T - 4, -dek2 - 48, 8, 3, { diep: 0.4 });
    p.lijn("#dbe4ed", 2.4, [[T, -dek2 - 48], [T, -dek2 - 74]], { diep: 0.5 });
    p.sneeuw([[T - 17, -dek - 15], [T + 17, -dek - 15]], 3);
    p.sneeuw([[T - 12, -dek2 - 12], [T + 12, -dek2 - 12]], 2.6);
    // het gebouw aan zijn voet
    p.blok("#b9c5d0", T - 38, -20, 76, 20, { diep: 1.2 });
    p.blok("#8595a6", T - 40, -23, 80, 4, { diep: 0.7 });
    p.raam(T - 34, -16, 68, 11, { kolommen: 9, rijen: 1, kozijn: "#b9c5d0", glas: "#5c7896", ervoor: true });
    p.sneeuw([[T - 39, -23], [T + 39, -23]], 3.4);

    // Tempel: twee daken, rode palen en een lantaarn zo groot als een auto
    const m = 170;
    for (let i = 0; i < 3; i++) p.blok(["#b9b4a8", "#c4bfb3", "#cfcabd"][i], m - 68 + i * 5, -4 - i * 4, 136 - i * 10, 4.4, { diep: 0.6 });
    p.blok("#efe5d2", m - 48, -50, 96, 38, { diep: 0.8 });
    p.blok("#33201c", m - 17, -46, 34, 34, { diep: 0, rand: 0 });
    for (const x of [m - 42, m + 24]) p.raam(x, -42, 18, 22, { kolommen: 4, rijen: 3, kozijn: "#6b2a20", glas: "#6d6558" });
    for (const x of [-52, -22, 18, 48]) p.blok(LAK, m + x, -52, 5, 40, { diep: 0.7 });
    p.blok(LAK, m - 54, -54, 108, 5.4, { diep: 0.6 });
    krul(p, m, -54, 82, 23, 42);
    p.blok("#efe5d2", m - 34, -94, 68, 19, { diep: 0.6 });
    for (const x of [-28.8, -6, 16.8]) p.raam(m + x, -91, 12, 10, { kolommen: 3, rijen: 1, kozijn: "#6b2a20", glas: "#6d6558" });
    for (const x of [-36, -13.4, 9.4, 32]) p.blok(LAK, m + x, -95, 4, 20, { diep: 0.4 });
    krul(p, m, -95, 60, 27, 25);
    p.blok("#2c3543", m - 28, -126, 56, 5, { rond: 2, diep: 0.8 });
    for (const k of [-1, 1]) p.vorm("#caa03a", (q) => { q.moveTo(m + k * 27, -122); q.quadraticCurveTo(m + k * 32, -128, m + k * 27, -134); q.quadraticCurveTo(m + k * 22, -129, m + k * 22, -124); q.closePath(); }, { diep: 0.5 });
    p.sneeuw([[m - 26, -126], [m + 26, -126]], 3);
    p.blok("#2b1b18", m - 6, -49, 12, 3, { diep: 0.3 });
    p.vorm("#d2412c", (q) => q.ellipse(m, -34, 12.4, 13, 0, 0, 7), { diep: 1 });
    for (const y of [-41, -37, -33, -29]) p.lijn("rgba(90,14,8,0.36)", 0.7, [[m - 11.6, y], [m, y + 1.4], [m + 11.6, y]]);
    p.blok("#2b1b18", m - 7, -23, 14, 3, { diep: 0.3 });
    p.vel.ramen.push({ x: m - 9, y: -43, w: 18, h: 18, kolommen: 1, rijen: 1, boog: 9, zacht: 0.42, kleur: "#ff8a5c", zaad: 0, altijd: true, matrix: p.scheefstand() });

    // Rode boogbrug met de bloesem erbij
    p.vorm("#4f8fa8", (q) => q.ellipse(274, -1, 32, 5, 0, Math.PI, 0), { diep: 0.4 });
    p.vorm(LAK, (q) => { q.moveTo(244, 0); q.quadraticCurveTo(274, -25, 304, 0); q.lineTo(296, 0); q.quadraticCurveTo(274, -17, 252, 0); q.closePath(); }, { diep: 1 });
    p.lijn(LAK, 1.7, [[244, -11], [254, -18.4], [264, -22.6], [274, -24], [284, -22.6], [294, -18.4], [304, -11]], { diep: 0.6 });
    for (const [x, y] of [[245, 0], [255, -7], [265, -11], [274, -12.4], [283, -11], [293, -7], [303, 0]]) p.lijn(LAK, 1.7, [[x, y], [x, y - 12]], { diep: 0.3 });
    bloesem(p, 252, 74, 1);
    bloesem(p, 92, 62, 2);
    bloesem(p, 300, 58, 3);

    // Poort
    for (const x of [18, 62]) p.veel(LAK, [[x - 4, 0], [x - 3, -80], [x + 3, -80], [x + 4, 0]], { diep: 1.2 });
    for (const x of [18, 62]) p.blok("#26222a", x - 5, -6, 10, 6, { diep: 0.5 });
    p.blok(LAK, 8, -64, 64, 6, { diep: 0.9 });
    p.blok("#2c2622", 35, -76, 10, 13, { diep: 0.5 });
    p.blok("#caa03a", 37, -74, 6, 9, { diep: 0, rand: 0 });
    p.vorm(LAK, (q) => { q.moveTo(-2, -86); q.quadraticCurveTo(40, -77, 82, -86); q.lineTo(79, -77); q.quadraticCurveTo(40, -70, 1, -77); q.closePath(); }, { diep: 1.2 });
    p.vorm("#26222a", (q) => { q.moveTo(-5, -91); q.quadraticCurveTo(40, -81, 85, -91); q.lineTo(82, -85); q.quadraticCurveTo(40, -76, -2, -85); q.closePath(); }, { diep: 0.8 });
    p.sneeuw([[-2, -90], [18, -87], [40, -85.6], [62, -87], [82, -90]], 4);
    const touw = (t) => [tussen(21, 59, t), -57 + Math.sin(t * Math.PI) * 6];
    p.lijn("#d9c08a", 3, Array.from({ length: 13 }, (_, i) => touw(i / 12)), { diep: 0.6 });
    for (let i = 1; i < 16; i++) { const [x, y] = touw(i / 16); p.lijn("rgba(120,86,40,0.5)", 0.7, [[x - 1, y + 1.3], [x + 1, y - 1.3]]); }
    for (const t of [0.22, 0.5, 0.78]) { const [x, y] = touw(t); p.veel("#fdfbf5", [[x - 1.4, y + 1], [x + 1.6, y + 1], [x + 1.6, y + 4], [x + 3.4, y + 4], [x + 3.4, y + 8], [x + 5, y + 8], [x + 5, y + 12], [x + 2, y + 12], [x + 2, y + 8.6], [x + 0.2, y + 8.6], [x + 0.2, y + 4.6], [x - 1.4, y + 4.6]], { diep: 0.5 }); }
    stenenLamp(p, 4);
    stenenLamp(p, 100);

    // Drankautomaten, want die staan daar overal
    [["#d8392f", 306], ["#e9edf1", 321]].forEach(([kleur, x], i) => {
      p.blok(kleur, x - 22 + 6, -27, 13, 27, { rond: 1, diep: 0.9 });
      p.raam(x - 14, -24.6, 9, 11, { kolommen: 1, rijen: 1, kozijn: kleur, glas: "#dfeef2" });
      Object.assign(p.vel.ramen.at(-1), { kleur: "#eaf8ff", altijd: true, zacht: 0.9 });
      for (let k = 0; k < 9; k++) p.blok(["#3d7fc0", "#e0a52c", "#4c9a5a", "#d8392f"][(k + i) % 4], x - 13.4 + (k % 3) * 3, -23.6 + Math.floor(k / 3) * 3.5, 1.8, 2.6, { diep: 0, rand: 0 });
      p.blok("#2b3038", x - 13, -9, 7, 3, { diep: 0, rand: 0 });
    });
    // En een voor de avond: blikjes citroen van negen procent
    p.blok("#f0c437", 339, -33, 20, 33, { rond: 1.4, diep: 1 });
    p.raam(341.4, -30.8, 15, 12.8, { kolommen: 1, rijen: 1, kozijn: "#f0c437", glas: "#f4f8f2" });
    Object.assign(p.vel.ramen.at(-1), { kleur: "#fffbe0", altijd: true, zacht: 0.5 });
    for (let k = 0; k < 8; k++) p.blok(["#e9d23c", "#7fb74a"][Math.floor(k / 4)], 342.6 + (k % 4) * 3.4, -29.4 + Math.floor(k / 4) * 6.6, 2.4, 4.6, { rond: 0.5, diep: 0.1, rand: 0 });
    p.blok("#2b3038", 343, -10, 12, 4, { rond: 0.8, diep: 0, rand: 0 });
    p.tekst("9%", 349, -11.4, { maat: 5, kleur: "#23303a", dik: 800 });
    blikje(p, 367.6, 0);
    blikje(p, 379, 0, 0.06);
    c.restore();
  },
  leef(c, o) {
    c.save();
    c.translate(REK, 0);
    leefJapan(c, o);
    c.restore();
  },
  achter: {
    breed: 470, hoog: 236, midden: 224, bij: 258 + REK,
    info: { titel: "Mount Fuji", tekst: "3.776 meter hoog, en sinds de reis ook vanaf de kade te zien. De shinkansen komt twee keer per minuut langs, altijd op tijd." },
    teken(p) {
      const { c } = p;
      const berg = (k) => {
        k.moveTo(0, 0);
        k.bezierCurveTo(92, -30, 150, -120, 206, -222);
        k.lineTo(214, -226);
        k.lineTo(222, -222);
        k.lineTo(232, -227);
        k.lineTo(242, -221);
        k.bezierCurveTo(298, -120, 368, -28, 470, 0);
        k.closePath();
      };
      const blauw = c.createLinearGradient(0, -226, 0, 0);
      blauw.addColorStop(0, "#7387ab");
      blauw.addColorStop(0.6, "#6a7fa0");
      blauw.addColorStop(1, "#7d9196");
      p.vorm(blauw, berg, { diep: 1.6 });
      c.save();
      c.beginPath();
      berg(c);
      c.clip();
      // schaduwkant en ribbels
      c.fillStyle = "rgba(40,52,88,0.2)";
      veelhoek(c, [[226, -230], [262, -150], [252, -96], [300, 4], [480, 4], [480, -60], [250, -230]]);
      c.fill();
      for (const [x1, x2, y2] of [[212, 170, -96], [222, 214, -70], [232, 268, -84], [238, 306, -72], [206, 134, -62]]) p.lijn("rgba(38,50,84,0.2)", 2.4, [[x1, -196], [(x1 + x2) / 2 + 3, (-196 + y2) / 2], [x2, y2]]);
      // sneeuwkap
      const kap = [[150, -236], [150, -118], [165, -146], [176, -124], [186, -156], [197, -128], [207, -160], [218, -126], [229, -158], [239, -132], [250, -164], [262, -130], [272, -150], [286, -112], [300, -236]];
      p.veel("#f7f9fd", kap, { diep: 0.5, rand: 0.5 });
      c.fillStyle = "rgba(120,140,190,0.24)";
      veelhoek(c, [[228, -230], [240, -196], [234, -168], [250, -164], [262, -130], [272, -150], [286, -112], [300, -236]]);
      c.fill();
      c.restore();
      // wolkenband halverwege
      for (const [x, y, b, h] of [[120, -78, 58, 7], [156, -72, 44, 6], [318, -92, 62, 7], [356, -86, 40, 5.4]]) p.vorm("rgba(250,251,255,0.82)", (k) => k.ellipse(x, y, b, h, 0, 0, 7), { diep: 0.3, rand: 0 });
      // heuvels, bos en een kleine pagode op de helling
      p.vorm("#66875f", (k) => { k.moveTo(-6, 0); k.quadraticCurveTo(48, -56, 124, -34); k.quadraticCurveTo(190, -16, 250, 0); k.closePath(); }, { diep: 0.9 });
      neem(p, "pagode", 44, -36, 0.4);
      for (const [x, s] of [[32, 13], [96, 15], [110, 11], [22, 9], [128, 9]]) p.bol("#e8a3b6", x, -34 + Math.abs(x - 70) * 0.2, s * 0.8, { diep: 0.5 });
      p.vorm("#587a58", (k) => { k.moveTo(220, 0); k.quadraticCurveTo(300, -34, 380, -26); k.quadraticCurveTo(440, -20, 476, 0); k.closePath(); }, { diep: 0.8 });
      const r = toeval("fujibos");
      for (let i = 0; i < 54; i++) {
        const x = r() * 464;
        const h = 8 + r() * 9;
        p.veel(["#3f6349", "#48704f", "#3a5a48"][i % 3], [[x - h * 0.34, -1], [x, -h - 2], [x + h * 0.34, -1]], { diep: 0.3, rand: 0.15 });
      }
      // spoorviaduct
      for (let x = 12; x < 470; x += 38) p.blok("#b9bcc0", x, -20, 5, 20, { diep: 0.4 });
      p.blok("#cfd2d5", -4, -24, 478, 5, { diep: 0.7 });
      p.lijn("rgba(60,70,90,0.35)", 0.8, [[-4, -21], [474, -21]]);
    },
    /** De shinkansen komt twee keer per minuut langs, en natuurlijk op tijd. */
    leef(c, { t, nacht, licht, stil, op }) {
      const p = stil || op === false ? 0.5 : (t % 30000) / 4200;
      if (p > 1 || stil) return;
      const lang = 150;
      const x = tussen(-lang - 10, 480, p);
      c.save();
      c.beginPath();
      c.rect(-4, -60, 478, 60);
      c.clip();
      c.translate(x, -24);
      c.fillStyle = licht("#f4f6f8");
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -11);
      c.lineTo(lang - 26, -11);
      c.quadraticCurveTo(lang - 10, -10.6, lang, -1.6);
      c.quadraticCurveTo(lang, 0, lang - 4, 0);
      c.closePath();
      c.fill();
      c.fillStyle = licht("#2f5fae");
      c.fillRect(0, -4.6, lang - 6, 1.8);
      c.fillStyle = nacht > 0.2 ? "#ffe3a0" : licht("#44536b");
      for (let i = 0; i < 17; i++) c.fillRect(6 + i * 6.8, -8.6, 4.4, 2.6);
      c.fillStyle = licht("#44536b");
      veelhoek(c, [[lang - 23, -9.6], [lang - 14, -8.8], [lang - 9, -5.8], [lang - 21, -6.2]]);
      c.fill();
      c.fillStyle = licht("#aab3bd");
      for (const k of [42, 84]) c.fillRect(k, -11, 0.9, 11);
      c.restore();
    },
  },
};

// ---------------------------------------------------------------------------
// Italië
// ---------------------------------------------------------------------------

function cipres(p, x, h, y = 0) {
  p.lijn("#4a3a2c", h * 0.05, [[x, y], [x, y - h * 0.2]]);
  p.vorm("#38593f", (c) => { c.moveTo(x, y - h); c.bezierCurveTo(x + h * 0.17, y - h * 0.55, x + h * 0.14, y - h * 0.12, x, y - h * 0.1); c.bezierCurveTo(x - h * 0.14, y - h * 0.12, x - h * 0.17, y - h * 0.55, x, y - h); }, { diep: 0.7 });
}

/** Een bol glas spritz met ijs, een schijf sinaasappel en een rietje. */
function spritz(p, x, y) {
  p.blok("#e6eef0", x - 5, y - 1.6, 10, 1.8, { rond: 0.8, diep: 0.3 });
  p.blok("#e6eef0", x - 0.8, y - 10, 1.6, 9, { diep: 0.2 });
  p.lijn("#3f8a5c", 1.3, [[x - 1, y - 14], [x - 6, y - 36]], { diep: 0.3 });
  p.bol("#f39a2d", x + 7, y - 29, 5.6, { diep: 0.5 });
  p.bol("#fbd79a", x + 7, y - 29, 4.4, { diep: 0, rand: 0 });
  for (let i = 0; i < 4; i++) p.lijn("#f39a2d", 0.9, [[x + 7 - Math.cos((i * Math.PI) / 4) * 4.2, y - 29 - Math.sin((i * Math.PI) / 4) * 4.2], [x + 7 + Math.cos((i * Math.PI) / 4) * 4.2, y - 29 + Math.sin((i * Math.PI) / 4) * 4.2]]);
  const kelk = (k) => { k.moveTo(x - 7, y - 30); k.quadraticCurveTo(x - 11.4, y - 12, x, y - 9.4); k.quadraticCurveTo(x + 11.4, y - 12, x + 7, y - 30); k.closePath(); };
  p.vorm("rgba(232,242,244,0.55)", kelk, { diep: 0.5, rand: 0.8 });
  p.c.save();
  p.c.beginPath();
  kelk(p.c);
  p.c.clip();
  p.blok("#f0602a", x - 12, y - 26, 24, 18, { diep: 0, rand: 0 });
  p.blok("rgba(255,196,84,0.55)", x - 12, y - 15, 24, 8, { diep: 0, rand: 0 });
  for (const [dx, dy, a] of [[-4.4, -25, 0.3], [2.6, -24, -0.2], [-1, -19, 0.7]]) { p.c.save(); p.c.translate(x + dx, y + dy); p.c.rotate(a); p.blok("rgba(255,244,230,0.55)", -2.6, -2.6, 5.2, 5.2, { rond: 1, diep: 0, rand: 0.6 }); p.c.restore(); }
  p.c.restore();
  p.lijn("rgba(255,255,255,0.7)", 1.2, [[x - 6.6, y - 24], [x - 6.8, y - 17]]);
}

const italiereis = {
  naam: "Italië, met Colosseum en Toscane", groot: true, breed: 430, hoog: 178,
  zoek: /roadtrip.*itali|itali.*(reis|roadtrip|rondreis|trip)/,
  tekst: "Met een nieuwe auto. Wat, waar, wanneer en hoe kwam onderweg vanzelf.",
  teken(p) {
    // Colosseum: de bogen worden naar de zijkanten smaller, dan lijkt hij rond
    const [m, B] = [80, 78];
    const zand = "#d9bd90";
    const rand = (u) => m + Math.sin(u) * B;
    p.veel("#c4a578", [[2, 0], [2, -78], [28, -80], [28, -100], [98, -100], [98, -88], [112, -86], [120, -72], [140, -68], [158, -60], [158, 0]], { diep: 1.8 });
    for (const [y, h] of [[0, 28], [-28, 27], [-55, 24]]) {
      const n = 11;
      for (let i = 0; i < n; i++) {
        const [a, b] = [-1.42 + (i * 2.84) / n, -1.42 + ((i + 1) * 2.84) / n];
        const [x1, x2] = [rand(a), rand(b)];
        if (y === -55 && i > 7) continue; // hier is hij ingestort
        const w = x2 - x1;
        p.blok(zand, x1, y - h, w + 0.4, h, { diep: 0.3, rand: 0.2 });
        if (w > 5) p.raam(x1 + w * 0.2, y - h + 6, w * 0.6, h - 8, { kolommen: 1, rijen: 1, boog: Math.min(8, w * 0.4), kozijn: "#e8d2ab", glas: "#5b4638", ervoor: true });
      }
    }
    for (const y of [-27, -54]) p.blok("#ead6b1", 1, y - 2, 157, 3.6, { diep: 0.6 });
    p.blok("#ead6b1", 1, -80, 111, 3.6, { diep: 0.6 });
    for (let i = 0; i < 6; i++) p.blok("#8a6c4c", 34 + i * 11, -93, 4.4, 5.4, { diep: 0, rand: 0 });
    const r = toeval("colosseum");
    p.stenen(30, -98, 66, 17, r, "rgba(120,86,50,0.22)", 18);
    p.stenen(4, -76, 104, 74, r, "rgba(120,86,50,0.16)", 40);
    p.sneeuw([[29, -100], [97, -100]], 4);
    p.sneeuw([[121, -72], [140, -68], [156, -61]], 3.4);
    for (const [x, w] of [[146, 10], [158, 7]]) p.blok("#cbae82", x, -5, w, 5, { diep: 0.5 });
    cipres(p, 182, 84);
    cipres(p, 191, 62);
    neem(p, "italie", 196, 0);
    // Onderaan de toren: blinde bogen en een deur. Hij staat scheef, dus dit ook.
    p.c.save();
    p.c.translate(196, 0);
    p.c.rotate(0.055);
    for (let k = 0; k < 3; k++) {
      const x = 8 + k * 10.4;
      p.vorm("#fbf5e6", (q) => { q.moveTo(x, -3); q.lineTo(x, -17); q.arc(x + 4.8, -17, 4.8, Math.PI, 0); q.lineTo(x + 9.6, -3); q.closePath(); }, { diep: 0.4 });
      p.vorm(k === 1 ? "#7a4a2c" : "#dccbaa", (q) => { q.moveTo(x + 1.4, -3); q.lineTo(x + 1.4, -16.6); q.arc(x + 4.8, -16.6, 3.4, Math.PI, 0); q.lineTo(x + 8.2, -3); q.closePath(); }, { diep: 0, rand: 0 });
    }
    p.lijn("rgba(40,20,8,0.5)", 0.6, [[23.2, -19], [23.2, -3]]);
    p.blok("#d9ccb0", 4, -3.4, 38, 4.4, { diep: 0.5 });
    p.c.restore();
    // Bloembakken en een menubord bij de trattoria
    for (const x of [252, 301]) {
      p.blok("#b9603f", x - 1.4, -38.6, 13.8, 2.6, { rond: 0.6, diep: 0.4 });
      for (let i = 0; i < 5; i++) { p.bol("#4f8a55", x + 0.4 + i * 2.6, -39, 1.6, { diep: 0.2 }); p.bol(["#d8433a", "#f5f0e4", "#d8659a"][i % 3], x + 0.4 + i * 2.6, -40.2, 1.1, { diep: 0.2 }); }
    }
    // De nieuwe auto: welke het wordt weet nog niemand, dus er zit een hoes over
    p.c.save();
    p.c.translate(10, 0);
    p.c.scale(0.98, 0.98);
    const hoes = (k) => {
      k.moveTo(1, -10);
      k.bezierCurveTo(0, -22, 6, -26, 18, -27);
      k.bezierCurveTo(30, -36, 38, -42, 50, -42.6);
      k.bezierCurveTo(66, -43, 74, -40, 84, -30);
      k.bezierCurveTo(100, -28, 118, -25, 122, -18);
      k.quadraticCurveTo(125, -12, 122.6, -9);
      for (let i = 0; i < 7; i++) k.quadraticCurveTo(114 - i * 17.4, -5, 105.2 - i * 17.4, -9.4);
      k.closePath();
    };
    for (const x of [28, 98]) p.bol("#23252b", x, -8.4, 9, { diep: 0.6 }), p.bol("#b9bfc5", x, -8.4, 5, { diep: 0.2 });
    p.vorm("#c8412f", hoes, { diep: 1.5 });
    p.c.save();
    p.c.beginPath();
    hoes(p.c);
    p.c.clip();
    p.c.lineCap = "round";
    for (const [x1, y1, x2, y2, bol, dik] of [[17, -26, 13, -5, -5, 1.6], [31, -35, 38, -6, 7, 1.8], [50, -42, 47, -28, -3, 1.2], [84, -30, 78, -5, 5, 1.8], [97, -28, 101, -6, 5, 1.4], [112, -25, 110, -6, -4, 1.4]]) {
      p.c.strokeStyle = "rgba(90,14,8,0.24)";
      p.c.lineWidth = dik;
      p.c.beginPath();
      p.c.moveTo(x1, y1);
      p.c.quadraticCurveTo((x1 + x2) / 2 + bol, (y1 + y2) / 2, x2, y2);
      p.c.stroke();
    }
    p.vorm("rgba(255,255,255,0.2)", (k) => { k.moveTo(26, -30); k.bezierCurveTo(38, -39, 62, -43, 80, -31); k.bezierCurveTo(62, -38, 40, -35, 26, -30); }, { diep: 0, rand: 0 });
    p.c.restore();
    p.tekst("?", 62, -11, { maat: 25, kleur: "#fbf3e2", dik: 800 });
    p.sneeuw([[36, -39], [52, -43], [70, -41]], 3.4);
    p.c.restore();
    // Een wegwijzer die het ook niet weet
    p.lijn("#6b5138", 3, [[170, 0], [170, -62]], { diep: 0.8 });
    for (const [y, kant, tekst, kleur] of [[-60, 1, "ROMA?", "#2f7a52"], [-49, -1, "MARE?", "#2f6fa8"], [-38, 1, "PIZZA!", "#c8412f"]]) {
      const [a, b] = kant > 0 ? [164, 198] : [144, 176];
      p.veel(kleur, kant > 0 ? [[a, y], [b - 5, y], [b, y + 4.6], [b - 5, y + 9.2], [a, y + 9.2]] : [[a + 5, y], [b, y], [b, y + 9.2], [a + 5, y + 9.2], [a, y + 4.6]], { diep: 0.8 });
      p.tekst(tekst, (a + b) / 2 - kant * 1.4, y + 7, { maat: 6.6, kleur: "#fbf3e2", dik: 800, breed: 24 });
    }
    // IJscokar
    p.lijn("#8c6a45", 2, [[352, -18], [352, -62]], { diep: 0.5 });
    for (let i = 0; i < 6; i++) p.vorm(i % 2 ? WIT : "#3f8a5c", (k) => { k.moveTo(352, -70); k.quadraticCurveTo(331 + i * 7, -66, 330 + i * 7.4, -54); k.lineTo(337.4 + i * 7.4, -54); k.quadraticCurveTo(338 + i * 7, -66, 352, -70); }, { diep: 0.5 });
    p.sneeuw([[334, -58], [352, -70], [370, -58]], 3);
    p.blok("#f2d9c4", 336, -21, 32, 17, { rond: 2, diep: 1 });
    p.tekst("GELATO", 352, -10, { maat: 7, kleur: "#b03a48", dik: 800 });
    for (const [x, kleur] of [[342, "#f3a6b4"], [350, "#f6e7b4"], [358, "#9fd0b0"]]) p.bol(kleur, x + 2, -23, 4, { diep: 0.4 });
    p.blok("#caa27c", 334, -23, 36, 3, { diep: 0.5 });
    for (const x of [343, 361]) p.bol("#3a3230", x, -4, 4.4, { diep: 0.5 }), p.bol("#cfc6b6", x, -4, 1.8, { diep: 0 });
    // Een tafeltje met spritz
    p.blok("#e3d3b0", 381, -21, 44, 3, { rond: 1.4, diep: 0.9 });
    p.lijn("#4b4f55", 2.2, [[403, -18], [403, -3]], { diep: 0.4 });
    p.lijn("#4b4f55", 2, [[394, 0], [403, -4], [412, 0]], { diep: 0.4 });
    spritz(p, 392, -21);
    spritz(p, 413, -21);
    for (const [x, y] of [[401, -22.4], [404.4, -22.4], [402.8, -25]]) p.bol("#6f8f3c", x, y, 1.7, { diep: 0.3 });
  },
  achter: {
    breed: 460, hoog: 142, midden: 230, bij: 188,
    info: { titel: "Toscane", tekst: "Met de Vesuvius erachter. Aardrijkskundig klopt daar niks van, maar het staat mooi." },
    teken(p) {
      // De Vesuvius, met Toscane ervoor
      p.vorm("#8d8fa0", (c) => { c.moveTo(20, 0); c.bezierCurveTo(90, -40, 116, -90, 140, -132); c.lineTo(152, -126); c.lineTo(166, -128); c.lineTo(176, -122); c.bezierCurveTo(206, -80, 240, -40, 320, 0); c.closePath(); }, { diep: 1.4 });
      for (const [a, b] of [[146, 112], [158, 156], [170, 212]]) p.lijn("rgba(50,46,70,0.2)", 2, [[a, -116], [b, -46]]);
      p.vorm("#c9b566", (c) => { c.moveTo(-6, 0); c.quadraticCurveTo(70, -58, 170, -34); c.quadraticCurveTo(240, -18, 300, 0); c.closePath(); }, { diep: 0.9 });
      p.vorm("#9aa75c", (c) => { c.moveTo(150, 0); c.quadraticCurveTo(270, -74, 380, -50); c.quadraticCurveTo(440, -36, 470, 0); c.closePath(); }, { diep: 0.9 });
      p.vorm("#b9b45f", (c) => { c.moveTo(60, 0); c.quadraticCurveTo(180, -36, 290, -20); c.quadraticCurveTo(350, -12, 400, 0); c.closePath(); }, { diep: 0.8 });
      // wijngaard en weg
      for (let i = 0; i < 8; i++) p.lijn("rgba(70,86,40,0.5)", 1.6, [[196 + i * 12, -5 - i * 0.6], [214 + i * 10, -18 - i * 0.2]]);
      p.lijn("#efe2c0", 3.4, [[440, 0], [404, -12], [420, -24], [380, -36], [366, -48]], { diep: 0.2 });
      for (const [x, y, h] of [[398, -14, 26], [412, -20, 23], [402, -30, 21], [386, -34, 19], [374, -42, 17], [430, -6, 28]]) cipres(p, x, h, y);
      p.blok("#e6b578", 336, -66, 30, 17, { diep: 0.8 });
      p.blok("#e0aa6a", 322, -60, 16, 11, { diep: 0.6 });
      p.veel("#b9603f", [[333, -66], [340, -74], [362, -74], [369, -66]], { diep: 0.7 });
      p.veel("#b9603f", [[319, -60], [330, -66], [340, -60]], { diep: 0.5 });
      for (const x of [341, 350, 359]) p.raam(x, -62, 4, 6, { kolommen: 1, rijen: 1, kozijn: "#e6b578" });
    },
    leef(c, { t, stil, licht }) {
      if (stil) return;
      c.fillStyle = licht("#d9d6dc");
      for (let k = 0; k < 5; k++) {
        const p = ((t + k * 1700) % 8500) / 8500;
        c.globalAlpha = 0.42 * Math.sin(p * Math.PI);
        c.beginPath();
        c.arc(160 + p * 40 + Math.sin(p * 7 + k) * 3, -128 - p * 46, 4 + p * 12, 0, ROND);
        c.fill();
      }
      c.globalAlpha = 1;
    },
  },
};

// ---------------------------------------------------------------------------
// Rotterdam
// ---------------------------------------------------------------------------

const rotterdam = {
  naam: "Rotterdam", groot: true, breed: 336, hoog: 236,
  zoek: /roffa|rotterdam|\brdam\b|euromast|markthal|erasmus/,
  tekst: "Eerst shoppen, dan drinken. De watertaxi was voor de tassen.",
  teken(p) {
    const beton = "#c9ccd0";
    // Euromast
    p.veel(beton, [[17, 0], [19, -136], [31, -136], [33, 0]], { diep: 1.5 });
    for (let i = 1; i < 12; i++) p.lijn("rgba(70,76,90,0.2)", 0.8, [[17.8 + i * 0.16, -i * 11], [32.2 - i * 0.16, -i * 11]]);
    p.vorm("rgba(60,66,84,0.16)", (k) => { k.moveTo(27, -12); k.lineTo(27, -136); k.lineTo(31, -136); k.lineTo(33, -12); k.closePath(); }, { diep: 0, rand: 0 });
    p.raam(15, -9.6, 20, 6, { kolommen: 4, rijen: 1, kozijn: "#dfe2e5", glas: "#54697c" });
    p.blok("#aeb3ba", 8, -12, 34, 12, { diep: 0.8 });
    p.veel("#dfe2e5", [[15, -132], [2, -141], [2, -146], [48, -146], [48, -141], [35, -132]], { diep: 1.3 });
    p.raam(3, -154, 44, 7, { kolommen: 11, rijen: 1, kozijn: "#dfe2e5", glas: "#54697c" });
    p.blok("#dfe2e5", 1, -157, 48, 4, { diep: 0.8 });
    p.raam(9, -163, 32, 5, { kolommen: 8, rijen: 1, kozijn: "#dfe2e5", glas: "#54697c" });
    p.blok("#dfe2e5", 7, -166, 36, 3.6, { diep: 0.6 });
    for (const q of p.vel.ramen.slice(-2)) q.altijd = true;
    p.veel("#dfe2e5", [[20, -166], [22, -222], [28, -222], [30, -166]], { diep: 0.9 });
    p.blok("#c8402c", 19, -194, 12, 8, { rond: 2, diep: 0.8 });
    p.lijn("#8c9097", 1.6, [[25, -222], [25, -234]]);
    p.sneeuw([[2, -157], [48, -157]], 3);

    const tas = (x, y, b, h, kleur, streep, scheef = 0) => {
      p.c.save();
      p.c.translate(x + b / 2, y);
      p.c.rotate(scheef);
      p.lijn("#3a3230", 1, [[-b * 0.22, -h], [-b * 0.2, -h - 5], [b * 0.2, -h - 5], [b * 0.22, -h]]);
      p.blok(kleur, -b / 2, -h, b, h, { diep: 0.9 });
      p.blok("rgba(0,0,0,0.12)", b / 2 - b * 0.2, -h, b * 0.2, h, { diep: 0, rand: 0 });
      p.blok(streep, -b / 2, -h * 0.62, b * 0.8, h * 0.2, { diep: 0, rand: 0 });
      p.c.restore();
    };
    // De stad erachter, in de verte
    for (const [x, b, h, kleur] of [[60, 17, 62, "#b4bfcb"], [79, 12, 80, "#a7b4c2"], [146, 20, 66, "#a7b4c2"], [164, 15, 94, "#b4bfcb"], [181, 22, 78, "#9dabba"], [205, 14, 58, "#b4bfcb"], [221, 13, 74, "#a7b4c2"]]) {
      p.blok(kleur, x, -h, b, h - 10, { diep: 0.3, rand: 0.2 });
      for (let y = -h + 5; y < -38; y += 5) for (let k = 0; k < Math.floor(b / 4); k++) p.blok("rgba(255,255,255,0.3)", x + 2 + k * 4, y, 2, 2.6, { diep: 0, rand: 0 });
    }
    // Erasmusbrug
    const wit = "#e6eef3";
    p.blok("#3f7f9c", 56, -11, 176, 11, { diep: 0.3, rand: 0 });
    p.blok("rgba(255,255,255,0.18)", 56, -11, 176, 1.6, { diep: 0, rand: 0 });
    for (const x of [48, 230]) { p.blok("#8d9198", x, -14, 10, 14, { diep: 0.7 }); p.blok("#aeb3ba", x - 1, -15.4, 12, 2.6, { diep: 0.4 }); }
    const r = toeval("maas");
    for (let i = 0; i < 22; i++) { const [x, y] = [60 + r() * 158, -2 - r() * 7]; p.lijn("rgba(230,244,250,0.5)", 0.9, [[x, y], [x + 5 + r() * 8, y]]); }
    p.veel("#b9c4cc", [[104, 0], [109, -26], [129, -26], [134, 0]], { diep: 0.9 });
    const top = [[118, -110], [121, -124], [124.4, -140], [127.6, -156], [130.6, -172], [133.4, -188], [135.4, -200]];
    const naar = [146, 160, 174, 188, 202, 216, 230];
    top.forEach(([x, y], i) => { p.lijn("#f2f7fa", 1.1, [[x, y], [naar[i], -27]]); });
    for (const x of [58, 64]) p.lijn("#f2f7fa", 2, [[134, -200], [x, -27]]);
    p.vorm(wit, (c) => {
      c.moveTo(110, -26);
      c.quadraticCurveTo(110, -72, 107, -106);
      c.lineTo(130, -206);
      c.lineTo(140, -206);
      c.lineTo(122, -110);
      c.quadraticCurveTo(127, -70, 128, -26);
      c.lineTo(122, -26);
      c.quadraticCurveTo(120, -66, 116, -84);
      c.quadraticCurveTo(116, -60, 116, -26);
      c.closePath();
    }, { diep: 1.6 });
    p.blok("#d3dde4", 48, -31, 190, 6, { diep: 1.2 });
    p.blok("rgba(60,80,100,0.22)", 48, -26.6, 190, 1.6, { diep: 0, rand: 0 });
    p.lijn("#8fa0ac", 1, [[48, -35], [238, -35]]);
    for (let x = 50; x < 238; x += 7) p.lijn("#8fa0ac", 0.7, [[x, -35], [x, -31]]);
    p.sneeuw([[49, -36], [106, -36]], 3);
    p.sneeuw([[132, -36], [236, -36]], 3);
    p.sneeuw([[130, -206], [140, -206]], 2.6);
    // tram
    p.blok("#f1f3f4", 168, -47, 50, 14, { rond: 3, diep: 0.9 });
    p.blok("#2f8a4f", 168, -37, 50, 4, { rond: 1.4, diep: 0, rand: 0 });
    p.raam(171, -44.6, 44, 5.4, { kolommen: 7, rijen: 1, kozijn: "#f1f3f4", glas: "#4d5f6e" });
    for (const x of [174, 183, 201, 210]) p.bol("#2b2e36", x, -32.4, 1.5, { diep: 0.2 });
    p.lijn("#5b626c", 0.8, [[188, -47], [192, -51], [197, -51], [193, -47]]);

    // De watertaxi, vol met tassen
    tas(146, -9, 9, 11, "#e8a5b4", "#fbf3e2", -0.08);
    tas(155, -9, 11, 13, "#2b2e36", "#e9c25a");
    tas(166, -9, 9, 10, "#fbf3e2", "#2f8a4f", 0.1);
    p.vorm("#23262d", (k) => { k.moveTo(134, -10); k.lineTo(212, -10); k.quadraticCurveTo(208, 1, 196, 2); k.lineTo(146, 2); k.quadraticCurveTo(138, 0, 134, -10); }, { diep: 0.9 });
    p.blok("#f1c232", 136, -8.6, 74, 3, { diep: 0, rand: 0 });
    p.veel("#f1c232", [[180, -10], [183, -19], [200, -19], [205, -10]], { diep: 0.6 });
    p.raam(184.6, -17, 13, 5.4, { kolommen: 2, rijen: 1, kozijn: "#f1c232", glas: "#54697c" });
    p.tekst("WATERTAXI", 163, -1, { maat: 4.4, kleur: "#f7f3e6", dik: 800 });
    for (const x of [140, 206]) p.bol("#23262d", x, -4, 2, { diep: 0.3 }), p.bol("#8d9198", x, -4, 0.8, { diep: 0, rand: 0 });
    p.lijn("rgba(230,244,250,0.7)", 1, [[126, -1], [134, -0.4]]);
    p.lijn("rgba(230,244,250,0.7)", 1, [[213, -1.4], [221, -0.6]]);

    // Kubuswoningen
    const kubus = (x, y, s) => {
      p.veel("#a9adb2", [[x - 5, 0], [x - 5, y + s * 0.7], [x + 5, y + s * 0.7], [x + 5, 0]], { diep: 0.8 });
      const [w, h] = [s * 0.95, s];
      p.veel("#f0c23a", [[x, y - h], [x + w, y - h * 0.46], [x + w, y + h * 0.42], [x, y + h], [x - w, y + h * 0.42], [x - w, y - h * 0.46]], { diep: 1.4 });
      p.veel("#d9a326", [[x, y + h * 0.06], [x + w, y - h * 0.46], [x + w, y + h * 0.42], [x, y + h]], { diep: 0, rand: 0 });
      p.veel("#f8dc7d", [[x, y - h], [x + w, y - h * 0.46], [x, y + h * 0.06], [x - w, y - h * 0.46]], { diep: 0, rand: 0.3 });
      p.veel("#6d6f72", [[x, y - h * 0.78], [x + w * 0.56, y - h * 0.46], [x, y - h * 0.14], [x - w * 0.56, y - h * 0.46]], { diep: 0, rand: 0 });
      p.raam(x - w * 0.72, y - h * 0.08, w * 0.42, h * 0.4, { kolommen: 1, rijen: 2, kozijn: WIT, ervoor: true });
      p.raam(x + w * 0.3, y - h * 0.08, w * 0.42, h * 0.4, { kolommen: 1, rijen: 2, kozijn: WIT, ervoor: true });
      p.sneeuw([[x - w * 0.9, y - h * 0.5], [x, y - h], [x + w * 0.9, y - h * 0.5]], 3.4);
    };
    kubus(256, -48, 21);
    kubus(316, -48, 21);
    kubus(286, -54, 23);
    // Op de kade: een terras met twee glazen, en nog meer tassen
    p.lijn("#e9e2d2", 1.8, [[262, 0], [262, -30]], { diep: 0.4 });
    for (let i = 0; i < 4; i++) p.vorm(i % 2 ? WIT : "#c8402c", (k) => { k.moveTo(262, -38); k.quadraticCurveTo(247 + i * 7.5, -36, 243 + i * 9.5, -28); k.lineTo(252.5 + i * 9.5, -28); k.quadraticCurveTo(254.5 + i * 7.5, -36, 262, -38); }, { diep: 0.6 });
    p.sneeuw([[246, -31], [262, -38], [278, -31]], 2.6);
    p.blok("#8a5f3c", 246, -14, 32, 2.6, { rond: 1, diep: 0.6 });
    for (const [a, b] of [[250, 248], [274, 276]]) p.lijn("#5d4632", 1.6, [[a, -12], [b, 0]]);
    p.blok("#8d9198", 257.6, -1.4, 8.8, 1.8, { rond: 0.8, diep: 0.3 });
    p.vorm("#e8c48c", (k) => { k.moveTo(258.6, -16.4); k.lineTo(265.4, -16.4); k.lineTo(264.4, -14); k.lineTo(259.6, -14); k.closePath(); }, { diep: 0.3 });
    for (const [x, y] of [[260, -17], [262.4, -17.8], [264.4, -17]]) p.bol("#b9703a", x, y, 1.3, { diep: 0.2 });
    for (const x of [253, 270]) {
      p.veel("#e6a52c", [[x - 3, -22], [x + 3, -22], [x + 2.2, -14], [x - 2.2, -14]], { diep: 0.4 });
      p.blok("#fffaf0", x - 3.4, -24.4, 6.8, 3.4, { rond: 1.4, diep: 0.2 });
      p.lijn("rgba(255,255,255,0.55)", 0.8, [[x - 1.7, -20], [x - 1.4, -16]]);
    }
    tas(290, 0, 14, 18, "#d98aa0", "#fbf3e2", -0.04);
    tas(301, 0, 12, 14, "#2f7f8f", "#e9c25a", 0.06);
    tas(321, 0, 13, 17, "#fbf3e2", "#c8402c", 0.03);
  },
  leef(c, { nacht, gloei }) {
    if (nacht < 0.08) return;
    // De pyloon wordt van onderen aangelicht
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = nacht * 0.4;
    c.fillStyle = "#bfe0ff";
    veelhoek(c, [[110, -30], [107, -106], [130, -206], [140, -206], [122, -110], [128, -30]]);
    c.fill();
    c.restore();
    gloei("#9fd0ff", 118, -60, 60, nacht * 0.4);
    gloei("#ff3a30", 25, -234, 12, nacht);
  },
};

// ---------------------------------------------------------------------------
// Vakantiepark
// ---------------------------------------------------------------------------

function huisjeAanHetMeer(p, x, kleur) {
  p.veel("#6d4238", [[x - 4, -26], [x + 21, -48], [x + 46, -26]], { diep: 1.2 });
  p.veel(kleur, [[x, 0], [x, -26], [x + 21, -43], [x + 42, -26], [x + 42, 0]], { diep: 0.7 });
  for (let i = 1; i < 5; i++) p.lijn("rgba(60,30,15,0.2)", 0.7, [[x, -i * 5.4], [x + 42, -i * 5.4]]);
  p.raam(x + 5, -21, 15, 14, { kolommen: 2, rijen: 1 });
  p.raam(x + 16.4, -36, 9, 7.4, { kolommen: 2, rijen: 1 });
  deur(p, x + 27, 17, "#3f6b4d", { stoep: false, w: 10 });
  p.sneeuw([[x - 2, -28], [x + 21, -48], [x + 44, -28]], 4.4);
}

const spar = (p, x, h, kleur = "#2f5a45") => {
  p.blok("#5d4632", x - 1.6, -6, 3.2, 6, { diep: 0.4 });
  for (let i = 0; i < 4; i++) p.veel(kleur, [[x - h * 0.24 * (1 - i * 0.2), -4 - i * h * 0.21], [x, -4 - i * h * 0.21 - h * 0.36], [x + h * 0.24 * (1 - i * 0.2), -4 - i * h * 0.21]], { diep: 0.7 });
  p.sneeuw([[x - h * 0.1, -h * 0.55], [x, -h * 0.94], [x + h * 0.1, -h * 0.55]], 3);
};

const HUISJE = 112; // links staat het huisje, het park schuift op
const KAMER = [[10, -5], [10, -48], [55, -79], [100, -48], [100, -5]];

/** Het huisje zelf, met de voorgevel eraf: links de openhaard, rechts een bad vol schuim. */
function huisjeMetBad(p) {
  const { c } = p;
  p.blok("#8b8078", 19, -100, 16, 48, { diep: 1.1 });
  p.stenen(20, -98, 15, 40, toeval("schoorsteen"), "rgba(255,255,255,0.2)", 12);
  p.blok("#6d645d", 17, -103, 20, 4.6, { diep: 0.6 });
  p.sneeuw([[18, -103], [36, -103]], 3);
  p.veel("#8f5f3a", [[4, 0], [4, -50], [55, -86], [106, -50], [106, 0]], { diep: 1.5 });
  p.veel("#ecd2a2", KAMER, { diep: 0.3 });
  c.save();
  c.beginPath();
  KAMER.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.clip();
  for (let y = -76; y < -6; y += 7) p.lijn("rgba(130,80,30,0.2)", 0.8, [[8, y], [102, y]]);
  p.lijn("rgba(70,40,20,0.2)", 6, [[8, -47], [55, -79], [102, -47]]);
  p.blok("#a87646", 10, -9, 90, 5, { diep: 0.3 });
  for (let x = 18; x < 100; x += 12) p.lijn("rgba(60,30,10,0.3)", 0.5, [[x, -9], [x - 1, -4]]);
  c.restore();
  // Openhaard van natuursteen
  p.blok("#a39a90", 14, -56, 26, 47, { diep: 0.8 });
  p.stenen(15, -54, 25, 44, toeval("haard"), "rgba(255,255,255,0.24)", 22);
  p.blok("#6b4428", 11, -37, 32, 4, { diep: 0.7 });
  for (const [x, h, k] of [[15, 7, "#f5f0e4"], [19, 5, "#f5f0e4"]]) p.blok(k, x, -37 - h, 2.6, h, { diep: 0.3 }), p.bol("#ffd66b", x + 1.3, -38.6 - h, 1.2, { diep: 0, rand: 0 });
  p.vorm("#4f8a55", (k) => { k.moveTo(33, -41); k.quadraticCurveTo(28, -50, 32, -54); k.quadraticCurveTo(35, -50, 35, -44); k.quadraticCurveTo(38, -51, 41, -50); k.quadraticCurveTo(41, -44, 36, -40); k.closePath(); }, { diep: 0.3 });
  p.blok("#d98f5c", 31.6, -42, 6, 5, { diep: 0.3 });
  p.vorm("#1f1a18", (k) => { k.moveTo(18, -9); k.lineTo(18, -22); k.quadraticCurveTo(27, -32, 36, -22); k.lineTo(36, -9); k.closePath(); }, { diep: 0.3 });
  p.lijn("#7a4a2c", 3, [[21, -11], [33, -13]]);
  p.lijn("#8f5a36", 3, [[21, -13], [33, -11]]);
  for (const [x, b, h, k] of [[27, 6, 15, "#e8622c"], [24.4, 3.6, 10, "#f28a34"], [30, 3.6, 10.6, "#f28a34"], [27, 3.4, 9, "#ffd25e"]]) p.vorm(k, (q) => { q.moveTo(x, -13 - h); q.quadraticCurveTo(x + b, -13 - h * 0.4, x + b * 0.7, -13); q.lineTo(x - b * 0.7, -13); q.quadraticCurveTo(x - b, -13 - h * 0.4, x, -13 - h); }, { diep: 0, rand: 0 });
  // Een vloerkleed, een raampje, een handdoek die klaarhangt en het bad op pootjes
  p.vorm("#c8402c", (k) => k.ellipse(43, -6.2, 7, 1.5, 0, 0, 7), { diep: 0.2 });
  p.raam(62, -57, 15, 12, { kolommen: 2, rijen: 1, inhoud: "gordijn" });
  p.lijn("#d9b45a", 1.2, [[84, -50], [97, -50]], { diep: 0.3 });
  p.blok("#7fb3bd", 86, -50, 8.6, 13, { rond: 0.8, diep: 0.5 });
  for (const y of [-41.6, -39.6]) p.lijn("#f5f0e4", 0.8, [[86.4, y], [94.2, y]]);
  // Lamp aan de nok
  p.lijn("#4b372c", 0.7, [[50, -75], [50, -66]]);
  p.vorm("#e9c25a", (k) => { k.moveTo(48.4, -66); k.lineTo(51.6, -66); k.lineTo(55, -61); k.lineTo(45, -61); k.closePath(); }, { diep: 0.5 });
  p.vel.ramen.push({ x: 46.4, y: -61.4, w: 7.2, h: 1.8, kolommen: 1, rijen: 1, boog: 0, kleur: "#ffe9ae", zaad: 0, altijd: true });
  p.c.fillStyle = "rgba(60,30,10,0.22)";
  p.c.beginPath();
  p.c.ellipse(73, -5.8, 26, 1.8, 0, 0, 7);
  p.c.fill();
  for (const x of [58, 88]) p.lijn("#d9b45a", 2.4, [[x, -10], [x - (x > 70 ? -2 : 2), -5.6]], { diep: 0.3 });
  p.vorm("#fbf9f2", (k) => { k.moveTo(48, -28); k.quadraticCurveTo(50, -9, 62, -8.6); k.lineTo(84, -8.6); k.quadraticCurveTo(96, -9, 98, -30); k.quadraticCurveTo(97, -32, 94, -28); k.closePath(); }, { diep: 1 });
  p.vorm("rgba(150,146,130,0.2)", (k) => { k.moveTo(52, -20); k.quadraticCurveTo(54, -9, 62, -8.6); k.lineTo(84, -8.6); k.quadraticCurveTo(93, -9, 96, -20); k.quadraticCurveTo(90, -13, 73, -13); k.quadraticCurveTo(58, -13, 52, -20); }, { diep: 0, rand: 0 });
  p.lijn("#ffffff", 1.6, [[49.4, -28], [96, -28.4]], { diep: 0.3 });
  p.lijn("#d9b45a", 1.8, [[52, -26], [52, -38], [58, -38], [58, -34]], { diep: 0.4 });
  for (const [x, y, r] of [[60, -29, 5], [67, -31, 6], [75, -30, 5.6], [82, -31.4, 6], [89, -29.6, 4.6], [71, -35, 4], [79, -36, 4.4], [86, -35, 3]]) p.bol("#fffefb", x, y, r, { diep: 0.4, rand: 0.6 });
  for (const [x, y, r] of [[70, -41.4, 1.6], [81, -43, 2], [58, -46, 1.2]]) { c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 0.7; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  p.vorm("#f4c430", (k) => k.ellipse(64, -37, 4, 2.7, 0, 0, 7), { diep: 0.4 });
  p.bol("#f4c430", 61.4, -40.2, 2.2, { diep: 0.3 });
  p.veel("#e8772e", [[59.6, -40.6], [57, -39.8], [59.6, -39]], { diep: 0, rand: 0 });
  p.bol("#2a2018", 61, -40.8, 0.5, { diep: 0, rand: 0 });
  // Dak, en hout voor de haard
  const dak = (k) => { k.moveTo(-3, -45); k.lineTo(55, -90.4); k.lineTo(113, -45); k.lineTo(109, -41.6); k.lineTo(55, -81.6); k.lineTo(1, -41.6); k.closePath(); };
  p.vorm("#4a5a4e", dak, { diep: 1.4 });
  for (let i = 1; i < 14; i++) for (const k of [-1, 1]) { const [x, y] = [55 + k * i * 4.1, -90.4 + i * 3.2]; p.lijn("rgba(10,24,18,0.3)", 0.8, [[x, y + 0.6], [x - k * 0.4, y + 7.6]]); }
  p.blok("#8d8279", 2, -3, 108, 3, { diep: 0.4 });
  p.sneeuw([[-1, -47], [55, -91], [111, -47]], 4.6);
  for (const [x, y] of [[111, -3.4], [118, -3.4], [125, -3.4], [114.5, -9.4], [121.5, -9.4], [118, -15.4]]) p.bol("#8f5f3a", x, y, 3.5, { diep: 0.6 }), p.bol("#dcae74", x, y, 2.3, { diep: 0, rand: 0 });
}

const vakantiepark = {
  naam: "Vakantiehuisje met openhaard en bad", groot: true, breed: 262 + HUISJE, hoog: 112, rook: [27, -101],
  zoek: /center ?parcs|landal|vakantiepark|bungalowpark|roompot|de eemhof|zwemparadijs/,
  tekst: "De openhaard brandt en het bad is vol. De koepel is voor wie daar nog uit wil komen.",
  teken(p) {
    const { c } = p;
    c.save();
    c.translate(HUISJE, 0);
    spar(p, 14, 74);
    spar(p, 250, 82, "#2a5240");
    spar(p, 236, 60, "#386650");
    // Koepel
    const [m, b, h] = [132, 70, 94];
    const boog = (k) => { k.ellipse(m, -7, b, h, 0, Math.PI, 0); k.closePath(); };
    p.vorm("#a9d3d0", boog, { diep: 1.6 });
    c.save();
    c.beginPath();
    boog(c);
    c.clip();
    const warm = c.createLinearGradient(0, -100, 0, 0);
    warm.addColorStop(0, "rgba(240,250,246,0.55)");
    warm.addColorStop(1, "rgba(250,226,160,0.5)");
    c.fillStyle = warm;
    c.fillRect(m - b, -h - 7, b * 2, h + 7);
    // Rotsen met een waterval
    p.vorm("#a08d78", (k) => { k.moveTo(66, -4); k.quadraticCurveTo(72, -44, 90, -46); k.quadraticCurveTo(106, -44, 112, -4); k.closePath(); }, { diep: 0.7 });
    p.vorm("#e9f7fb", (k) => { k.moveTo(86, -44); k.lineTo(95, -44); k.quadraticCurveTo(98, -20, 101, -4); k.lineTo(82, -4); k.quadraticCurveTo(84, -24, 86, -44); k.closePath(); }, { diep: 0.2, rand: 0 });
    for (const [x, y, s] of [[122, -46, 1], [80, -62, 0.8], [178, -40, 0.86]]) {
      p.lijn("#7a5636", 3 * s, [[x, -6], [x + 3, y / 2], [x, y]], { diep: 0.5 });
      for (const [dx, dy] of [[-19, 5], [-14, -8], [0, -12], [14, -8], [19, 5]]) p.vorm("#3f7d4a", (k) => { k.moveTo(x, y); k.quadraticCurveTo(x + dx * 0.6 * s, y - 4 + dy * s, x + dx * s, y + 3 + dy * s); k.quadraticCurveTo(x + dx * 0.5 * s, y + 1 + dy * 0.5 * s, x, y); }, { diep: 0.5 });
    }
    // Glijbaan
    p.lijn("#8f9aa0", 1.8, [[156, -4], [156, -60]]);
    p.lijn("#8f9aa0", 1.8, [[166, -4], [166, -60]]);
    p.blok("#e6b93c", 150, -66, 22, 6, { diep: 0.5 });
    for (const [kleur, dik] of [["#b8443a", 9], ["#e2685a", 5.4]]) {
      c.strokeStyle = kleur;
      c.lineWidth = dik;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(154, -61);
      c.bezierCurveTo(122, -60, 176, -38, 142, -34);
      c.bezierCurveTo(118, -31, 152, -16, 134, -10);
      c.stroke();
    }
    p.vorm("#4fb0c6", (k) => k.ellipse(m, -3, 58, 7, 0, 0, 7), { diep: 0.4 });
    for (const [x, kleur] of [[112, "#f4d03f"], [124, "#e2685a"]]) p.bol(kleur, x, -6, 3.6, { diep: 0.3 }), p.bol("#4fb0c6", x, -6, 1.5, { diep: 0, rand: 0 });
    c.restore();
    c.strokeStyle = "rgba(255,255,255,0.85)";
    c.lineWidth = 1.3;
    c.beginPath();
    for (const k of [0.2, 0.52, 0.8, 1]) { c.moveTo(m - b * k, -7); c.ellipse(m, -7, b * k, h, 0, Math.PI, 0); }
    for (const k of [0.32, 0.62, 0.86]) { const w = b * Math.sqrt(1 - k * k); c.moveTo(m - w, -7 - h * k); c.lineTo(m + w, -7 - h * k); }
    c.stroke();
    p.sneeuw([[92, -84], [112, -96], [132, -100], [152, -96], [172, -84]], 4);
    p.blok("#8e6b4b", 58, -8, 148, 8, { diep: 0.9 });
    huisjeAanHetMeer(p, 26, "#b98a5c");
    huisjeAanHetMeer(p, 196, "#a9784c");
    // Kano op het gras
    for (let x = 72; x < 194; x += 11) p.lijn("rgba(50,28,10,0.3)", 0.7, [[x, -7.4], [x, -0.6]]);
    p.vorm("#c8402c", (k) => { k.moveTo(97, -10); k.quadraticCurveTo(122, -3, 149, -10); k.quadraticCurveTo(147, 1.4, 136, 1.6); k.lineTo(110, 1.6); k.quadraticCurveTo(99, 1.4, 97, -10); }, { diep: 0.8 });
    p.lijn("#f5f0e4", 1, [[101, -4.4], [122, -0.6], [145, -4.4]]);
    p.lijn("#caa27c", 1.5, [[106, -12], [142, -2]], { diep: 0.5 });
    for (const [x, y] of [[103.6, -12.8], [144.4, -1.2]]) p.vorm("#caa27c", (k) => k.ellipse(x, y, 4, 1.9, 0.27, 0, 7), { diep: 0.4 });
    c.restore();
    huisjeMetBad(p);
  },
  leef(c, { t, nacht, gloei, stil, uur }) {
    kamerlicht(c, KAMER, nacht, uur);
    // Het vuur flakkert
    const vuur = stil ? 0.5 : 0.5 + 0.22 * Math.sin(t / 130) + 0.16 * Math.sin(t / 57);
    gloei("#ff9a3c", 27, -18, 15 + vuur * 7, 0.18 + vuur * 0.16 + nacht * 0.26);
    if (nacht < 0.08) return;
    // De hele koepel gloeit, als een lampion in het bos
    const licht = c.createRadialGradient(132, -14, 6, 132, -20, 96);
    licht.addColorStop(0, "rgba(255,214,130,0.44)");
    licht.addColorStop(0.7, "rgba(255,190,110,0.24)");
    licht.addColorStop(1, "rgba(255,180,100,0.12)");
    c.save();
    c.translate(HUISJE, 0);
    c.globalAlpha = nacht;
    c.fillStyle = licht;
    c.beginPath();
    c.ellipse(132, -8, 69, 92, 0, Math.PI, 0);
    c.fill();
    c.restore();
  },
};

// ---------------------------------------------------------------------------
// Noorwegen
// ---------------------------------------------------------------------------

function rodeHut(p) {
  spar(p, 8, 78);
  p.blok("#9b2f28", 16, -34, 62, 34, { diep: 1.2 });
  for (let x = 22; x < 76; x += 6) p.lijn("rgba(0,0,0,0.16)", 0.8, [[x, -33], [x, 0]]);
  p.veel("#6f8a4c", [[8, -32], [20, -57], [74, -57], [86, -32]], { diep: 1.4 });
  const r = toeval("grasdak-2");
  for (let i = 0; i < 28; i++) {
    const x = 20 + r() * 54;
    p.lijn("#86a35c", 1, [[x, -56], [x + (r() - 0.5) * 3, -60 - r() * 4]]);
  }
  // Op zo'n dak kan best een geit staan
  p.vorm("#f3f0e8", (c) => c.ellipse(52, -66, 7, 4.2, 0, 0, 7), { diep: 0.7 });
  for (const x of [47, 50, 54, 57]) p.lijn("#d8d3c6", 1.2, [[x, -63], [x, -57]]);
  p.vorm("#f3f0e8", (c) => c.ellipse(60.6, -71, 3.6, 2.6, 0.5, 0, 7), { diep: 0.5 });
  p.lijn("#8b8071", 1, [[59, -73], [56, -77]]);
  p.lijn("#8b8071", 1, [[60.6, -73.4], [58.6, -78]]);
  p.lijn("#d8d3c6", 1.1, [[62.6, -69], [62.4, -66]]);
  p.bol("#2a2018", 61.6, -71.6, 0.6, { diep: 0, rand: 0 });
  p.sneeuw([[19, -57], [44, -57]], 5);
  for (const x of [16, 75]) p.blok(WIT, x, -34, 3, 34, { diep: 0.5 });
  p.raam(23, -25, 13, 14);
  p.raam(60, -25, 13, 14);
  deur(p, 42, 21, "#f0e7d6", { stoep: false, w: 12 });
}

const noorwegen = {
  naam: "Noorwegen, met fjord", groot: true, breed: 268, hoog: 92,
  zoek: /noorwegen|noorse|noorsche|fjord|lofoten|bergen\b/,
  tekst: "Het fjord ligt achter het dorp. Bereik heb je hier niet, dat hoort zo.",
  teken(p) {
    p.c.save();
    p.c.translate(138, 0);
    ((q) => {
      // Pakhuizen aan het water, elk een andere kleur
      [["#b23a2e", 0, 58], ["#d99a35", 38, 66], ["#e9e2d0", 76, 54]].forEach(([kleur, x, h], i) => {
        q.blok(kleur, x, -h + 18, 36, h - 24, { diep: 1.2 });
        for (let k = 1; k < 7; k++) q.lijn("rgba(0,0,0,0.13)", 0.8, [[x + k * 5.2, -h + 19], [x + k * 5.2, -7]]);
        q.veel(kleur, [[x - 1, -h + 19], [x + 18, -h], [x + 37, -h + 19]], { diep: 0.8 });
        q.lijn("#3a3f4b", 3, [[x - 3, -h + 20.5], [x + 18, -h - 1], [x + 39, -h + 20.5]], { diep: 0.8 });
        q.raam(x + 13, -h + 7, 10, 9, { kolommen: 2, rijen: 1 });
        for (const k of [0, 1]) q.raam(x + 5 + k * 16, -h + 25, 10, 12, { kolommen: 2, rijen: 2 });
        q.sneeuw([[x - 1, -h + 18], [x + 18, -h], [x + 37, -h + 18]], 4);
        for (const k of [3, 17, 31]) q.lijn("#5d4632", 2.4, [[x + k, -7], [x + k, 0]]);
        if (i === 1) q.lijn("#5d4632", 1.6, [[x + 18, -h + 5], [x + 18, -h - 7], [x + 27, -h - 7]], { diep: 0.4 });
      });
      q.blok("#8a6a4a", -4, -9, 122, 3.4, { diep: 0.9 });
    })(p);
    p.c.restore();
    rodeHut(p);
    // Een drakenschip op het droge
    const c0 = "#7a4a2c";
    p.vorm(c0, (c) => { c.moveTo(82, -12); c.quadraticCurveTo(88, 1, 112, 2); c.lineTo(150, 2); c.quadraticCurveTo(174, 1, 180, -14); c.quadraticCurveTo(150, -5, 131, -5); c.quadraticCurveTo(104, -5, 82, -12); }, { diep: 1.3 });
    p.lijn(c0, 3.4, [[84, -10], [79, -22], [82, -31]], { diep: 0.8 });
    p.vorm(c0, (c) => { c.moveTo(78, -30); c.quadraticCurveTo(76, -39, 84, -39); c.lineTo(94, -35); c.lineTo(86, -32); c.lineTo(84, -29); c.closePath(); }, { diep: 0.7 });
    p.bol("#f1c232", 83, -36, 1.1, { diep: 0, rand: 0 });
    p.lijn("#c8402c", 1.2, [[91, -34], [97, -32], [100, -34]]);
    for (const [x, y] of [[80, -39], [77.6, -36], [77, -32]]) p.veel("#c8402c", [[x, y], [x - 4, y - 3], [x + 2, y - 3]], { diep: 0.3 });
    p.lijn(c0, 3, [[178, -13], [184, -22], [181, -29]], { diep: 0.8 });
    ["#c8402c", "#e9e2d0", "#3d6f94", "#e0a52c", "#c8402c", "#e9e2d0"].forEach((k, i) => p.bol(k, 101 + i * 12.6, -6.4 + Math.abs(i - 2.5) * -0.6, 4.7, { diep: 0.7 }));
  },
  achter: {
    breed: 480, hoog: 196, midden: 240, bij: 134,
    info: { titel: "Het fjord", tekst: "Steile wanden, een waterval, en geen streepje bereik." },
    teken(p) {
      const wand = (punten, kleur, diep = 1.3) => p.veel(kleur, punten, { diep });
      wand([[120, 0], [150, -84], [196, -124], [232, -92], [262, -118], [306, -78], [340, 0]], "#8fa0b4", 0.8);
      p.veel("#eef2f8", [[176, -106], [196, -124], [214, -107], [206, -100], [197, -108], [188, -98]], { diep: 0.3 });
      p.veel("#eef2f8", [[246, -104], [262, -118], [280, -102], [270, -98], [262, -104], [254, -96]], { diep: 0.3 });
      wand([[-6, 0], [6, -120], [44, -178], [78, -192], [112, -150], [150, -122], [168, -66], [196, 0]], "#5f7388");
      wand([[486, 0], [478, -132], [440, -184], [396, -170], [362, -128], [322, -104], [300, -48], [282, 0]], "#667a8c");
      p.veel("#f2f5fa", [[24, -148], [44, -178], [78, -192], [104, -160], [92, -150], [82, -166], [66, -146], [52, -160], [38, -138]], { diep: 0.4 });
      p.veel("#f2f5fa", [[372, -139], [396, -170], [440, -184], [462, -155], [450, -146], [434, -162], [420, -142], [402, -154], [388, -134]], { diep: 0.4 });
      for (const [x1, y1, x2, y2] of [[88, -146, 110, -60], [52, -130, 60, -40], [140, -108, 160, -40], [404, -140, 380, -50], [440, -140, 446, -46], [340, -100, 324, -44]]) p.lijn("rgba(30,42,62,0.2)", 2.4, [[x1, y1], [(x1 + x2) / 2 + 5, (y1 + y2) / 2], [x2, y2]]);
      for (const [links, x, b] of [[1, 0, 190], [0, 292, 190]]) p.vorm(links ? "#4f7356" : "#557a5a", (c) => { c.moveTo(x, 0); c.quadraticCurveTo(x + b * (links ? 0.2 : 0.8), -58, x + b, 0); c.closePath(); }, { diep: 0.7 });
      p.vorm("#4a86a0", (c) => c.ellipse(240, 0, 118, 15, 0, Math.PI, 0), { diep: 0.3 });
      // Veerboot
      p.veel("#f4f3ee", [[222, -10], [260, -10], [256, -4], [226, -4]], { diep: 0.5 });
      p.blok("#f4f3ee", 231, -16, 20, 6, { diep: 0.4 });
      p.blok("#c8402c", 239, -21, 5, 5, { diep: 0.3 });
      const r = toeval("fjord");
      for (let i = 0; i < 40; i++) {
        const x = i % 2 ? r() * 130 : 350 + r() * 126;
        const h = 9 + r() * 12;
        p.veel(["#2f5a45", "#386650", "#2a5240"][i % 3], [[x - h * 0.33, -1], [x, -h - 3], [x + h * 0.33, -1]], { diep: 0.3, rand: 0.15 });
      }
      p.blok("#b23a2e", 156, -13, 13, 10, { diep: 0.4 });
      p.veel("#3a3f4b", [[154, -13], [162.5, -20], [171, -13]], { diep: 0.4 });
      p.raam(160, -10, 4, 4, { kolommen: 1, rijen: 1 });
    },
    leef(c, { t, licht, stil }) {
      // De waterval
      c.lineCap = "round";
      c.strokeStyle = licht("#eaf5fb");
      c.lineWidth = 4.4;
      c.beginPath();
      c.moveTo(352, -120);
      c.quadraticCurveTo(347, -100, 346, -14);
      c.stroke();
      c.strokeStyle = licht("#b9d6e4");
      c.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const p = stil ? i / 9 : (t / 1500 + i / 9) % 1;
        const y = tussen(-116, -18, p);
        c.beginPath();
        c.moveTo(346 + (i % 3) * 1.3 + (1 - p) * 3, y);
        c.lineTo(345.6 + (i % 3) * 1.3 + (1 - p) * 2.6, y + 7);
        c.stroke();
      }
      c.fillStyle = "rgba(240,248,252,0.4)";
      for (let i = 0; i < 4; i++) c.beginPath(), c.arc(341 + i * 4, -11 - (stil ? 0 : Math.sin(t / 260 + i * 2) * 2), 5, 0, ROND), c.fill();
    },
  },
};

// ---------------------------------------------------------------------------
// Alvast voor later
// ---------------------------------------------------------------------------

const PLAAT = { x: 55, y: -96, r: 25 };
const platenzaak = {
  naam: "Platenzaak", breed: 114, hoog: 124,
  zoek: /\bplaten|vinyl|\blp'?s?\b/,
  teken(p) {
    p.blok("#33363f", 53.4, -76, 3.2, 14, { diep: 0.4 });
    p.blok("#c06a45", 4, -66, 104, 66, { diep: 1.5 });
    p.stenen(5, -64, 102, 20, toeval("platen"), "rgba(255,235,210,0.16)", 26);
    p.blok("#4a2f3f", 1, -70, 110, 6, { diep: 0.8 });
    p.sneeuw([[2, -70], [32, -70]], 4);
    p.sneeuw([[80, -70], [110, -70]], 4);
    p.blok("#2c4a52", 8, -58, 96, 14, { diep: 0.7 });
    p.tekst("PLATEN", 56, -47.6, { maat: 11, kleur: "#f6e3b0", dik: 800 });
    p.raam(10, -40, 52, 30, { kolommen: 2, rijen: 1, glas: "#6d7f86", ervoor: true });
    // hoezen in de etalage
    [["#e0a52c", 14], ["#c8402c", 26], ["#3d7f8f", 40], ["#8a5a94", 52]].forEach(([k, x]) => {
      p.blok(k, x - 1, -26, 9.4, 9.4, { diep: 0.4 });
      p.bol("rgba(255,255,255,0.6)", x + 3.7, -21.3, 2.4, { diep: 0, rand: 0 });
    });
    deur(p, 74, 32, "#2c4a52", { stoep: false, w: 18 });
    // bakken op de stoep
    for (const x of [8, 36]) {
      for (let i = 0; i < 8; i++) p.blok(["#e9e2d2", "#c8402c", "#3d6f94", "#e0a52c", "#5d8a4f", "#2b2e36"][(i + x) % 6], x + 2 + i * 2.8, -15 - (i % 3), 2.4, 9, { diep: 0.3 });
      p.blok("#a9713f", x, -9, 26, 9, { diep: 0.8 });
    }
  },
  schets: ({ c }) => tekenPlaat(c, 0, (k) => k),
  /** De grote plaat op het dak draait, op 33 toeren gedeeld door tien. */
  leef: (c, { t, licht, stil }) => tekenPlaat(c, stil ? 0 : (t / 60000) * 3.33 * ROND, licht),
};

function tekenPlaat(c, hoek, licht) {
  const { x, y, r } = PLAAT;
  c.save();
  c.translate(x, y);
  c.shadowColor = "rgba(22,18,44,0.4)";
  c.shadowBlur = 4;
  c.shadowOffsetY = 2;
  c.fillStyle = licht("#1d1e24");
  c.beginPath();
  c.arc(0, 0, r, 0, ROND);
  c.fill();
  c.shadowColor = "transparent";
  c.strokeStyle = licht("#4a4d58");
  c.lineWidth = 0.6;
  for (const s of [22.4, 19.6, 17, 14.4, 11.8]) c.beginPath(), c.arc(0, 0, s, 0, ROND), c.stroke();
  c.rotate(hoek);
  c.fillStyle = "rgba(255,255,255,0.14)";
  for (const k of [0, Math.PI]) c.beginPath(), c.moveTo(0, 0), c.arc(0, 0, r - 1, k - 0.3, k + 0.3), c.fill();
  c.fillStyle = licht("#e2703a");
  c.beginPath();
  c.arc(0, 0, 9, 0, ROND);
  c.fill();
  c.fillStyle = licht("#f6e3b0");
  c.fillRect(-5, -5.4, 10, 1.6);
  c.fillRect(-3.4, 3.6, 6.8, 1.2);
  c.fillStyle = licht("#1d1e24");
  c.beginPath();
  c.arc(0, 0, 1.3, 0, ROND);
  c.fill();
  c.restore();
}

const plantenkas = {
  naam: "Plantenkas", breed: 142, hoog: 104,
  zoek: /plant|tuincentrum|\bkas\b|hortus|bloemen|keukenhof|intratuin/,
  teken(p) {
    const { c } = p;
    const vormen = [
      (k) => { k.moveTo(4, -6); k.lineTo(4, -44); k.quadraticCurveTo(6, -62, 38, -66); k.lineTo(104, -66); k.quadraticCurveTo(136, -62, 138, -44); k.lineTo(138, -6); k.closePath(); },
      (k) => { k.moveTo(42, -64); k.lineTo(42, -72); k.quadraticCurveTo(48, -92, 71, -94); k.quadraticCurveTo(94, -92, 100, -72); k.lineTo(100, -64); k.closePath(); },
    ];
    for (const v of vormen.toReversed()) p.vorm("#bcdcd3", v, { diep: 1.5 });
    c.save();
    c.beginPath();
    vormen[0](c);
    vormen[1](c);
    c.clip();
    // Oerwoud binnen
    const r = toeval("kas");
    for (let i = 0; i < 16; i++) {
      const [x, h] = [10 + (i / 16) * 124 + r() * 6, 14 + r() * 20];
      const kleur = ["#3f7d4a", "#5a9a5c", "#2f6a45", "#79ad5c"][i % 4];
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) p.vorm(kleur, (k) => { const [tx, ty] = [x + Math.sin(a) * h * 0.8, -8 - Math.cos(a) * h]; k.moveTo(x, -6); k.quadraticCurveTo((x + tx) / 2 - 5, ty * 0.6, tx, ty); k.quadraticCurveTo((x + tx) / 2 + 5, ty * 0.5, x, -6); }, { diep: 0.4, rand: 0.25 });
    }
    p.lijn("#6b4a33", 4, [[71, -6], [73, -40], [70, -62]], { diep: 0.5 });
    for (const [dx, dy] of [[-30, 6], [-22, -10], [0, -18], [22, -10], [30, 6]]) p.vorm("#3f7d4a", (k) => { k.moveTo(70, -62); k.quadraticCurveTo(70 + dx * 0.6, -68 + dy, 70 + dx, -57 + dy); k.quadraticCurveTo(70 + dx * 0.5, -60 + dy * 0.5, 70, -62); }, { diep: 0.6 });
    for (let i = 0; i < 9; i++) p.bol(["#e2685a", "#f0c14b", "#d8659a"][i % 3], 14 + r() * 114, -12 - r() * 22, 2.4, { diep: 0.3 });
    c.fillStyle = "rgba(255,255,255,0.2)";
    for (const x of [20, 96]) veelhoek(c, [[x, -70], [x + 16, -70], [x - 8, 0], [x - 24, 0]]), c.fill();
    c.restore();
    const ijzer = "#f4f3ec";
    c.strokeStyle = ijzer;
    c.lineWidth = 1.5;
    for (const v of vormen) c.beginPath(), v(c), c.stroke();
    for (let x = 17; x < 136; x += 13.5) p.lijn(ijzer, 1.1, [[x, -6], [x, x < 38 || x > 104 ? -57 : -66]]);
    for (const x of [52, 61.6, 71, 80.6, 90]) p.lijn(ijzer, 1, [[x, -66], [71 + (x - 71) * 0.62, -92 + Math.abs(x - 71) * 0.28]]);
    for (const y of [-26, -46]) p.lijn(ijzer, 1.1, [[4, y], [138, y]]);
    p.lijn(ijzer, 1.8, [[71, -94], [71, -103]]);
    p.bol(ijzer, 71, -103, 1.8, { diep: 0.3 });
    p.vel.ramen.push({ x: 6, y: -44, w: 130, h: 36, kolommen: 1, rijen: 1, boog: 0, zacht: 0.26, kleur: "#ffe6a6", zaad: 0.04 });
    p.blok("#a5644a", 2, -9, 138, 9, { diep: 0.9 });
    p.blok("#2f6a45", 62, -32, 18, 32, { diep: 0.7 });
    p.raam(64.4, -29, 13, 16, { kolommen: 2, rijen: 2, kozijn: "#2f6a45", glas: "#bcdcd3" });
    p.sneeuw([[10, -58], [38, -66]], 3.6);
    p.sneeuw([[104, -66], [132, -58]], 3.6);
    p.sneeuw([[50, -84], [71, -94], [92, -84]], 3.6);
    for (const [x, s] of [[14, 9], [28, 7], [116, 8], [130, 10]]) p.veel("#b5623c", [[x - s * 0.6, -s], [x + s * 0.6, -s], [x + s * 0.42, 0], [x - s * 0.42, 0]], { diep: 0.6 }), p.bol(["#5a9a5c", "#3f7d4a"][x % 2], x, -s - 4, s * 0.62, { diep: 0.5 });
  },
};

const escaperoom = {
  naam: "Escaperoom", breed: 110, hoog: 128,
  zoek: /escape|puzzel|raadsel|speurtocht|layton/,
  teken(p) {
    const { c } = p;
    // Alles staat net niet recht
    p.veel("#4f6577", [[8, 0], [4, -84], [100, -78], [104, 0]], { diep: 1.6 });
    p.stenen(9, -76, 88, 74, toeval("escape"), "rgba(255,255,255,0.09)", 50);
    p.veel("#5b3b52", [[-4, -80], [38, -122], [62, -118], [112, -76], [104, -73], [54, -76], [4, -76]], { diep: 1.6 });
    for (let i = 0; i < 9; i++) p.lijn("rgba(255,255,255,0.1)", 1, [[42 + i * 2.4, -118], [4 + i * 12.4, -80]]);
    p.sneeuw([[0, -84], [38, -122], [62, -118], [108, -79]], 5);
    // Puzzelstuk dat uit de muur valt
    const stuk = (k) => {
      k.moveTo(0, 0);
      k.lineTo(7, 0);
      k.bezierCurveTo(4, -7, 16, -7, 13, 0);
      k.lineTo(20, 0);
      k.lineTo(20, 7);
      k.bezierCurveTo(27, 4, 27, 16, 20, 13);
      k.lineTo(20, 20);
      k.lineTo(0, 20);
      k.closePath();
    };
    c.save();
    c.translate(70, -66);
    p.vorm("#27323c", stuk, { diep: 0, rand: 0 });
    c.restore();
    p.vel.ramen.push({ x: 71, y: -65, w: 18, h: 18, kolommen: 1, rijen: 1, boog: 0, zacht: 0.7, kleur: "#ffd07a", zaad: 0.1 });
    c.save();
    c.translate(82, -21);
    c.rotate(0.32);
    p.vorm("#4f6577", stuk, { diep: 1.4 });
    c.restore();
    // Raam met een vraagteken en een klok die achterloopt
    p.raam(14, -66, 26, 26, { kolommen: 1, rijen: 1, boog: 12, ervoor: true });
    p.tekst("?", 27, -46, { maat: 22, kleur: "#f1c232", dik: 800 });
    p.bol("#e9dcc0", 50, -96, 9, { diep: 0.8 });
    p.lijn("#2b2f38", 1.3, [[50, -96], [50, -102]]);
    p.lijn("#2b2f38", 1.3, [[50, -96], [45.6, -93.6]]);
    // Deur met een sleutelgat waar je doorheen past
    p.vorm("#8a5a38", (k) => { k.moveTo(40, 0); k.lineTo(40, -28); k.arc(55, -28, 15, Math.PI, 0); k.lineTo(70, 0); k.closePath(); }, { diep: 0.9 });
    for (const x of [47, 55, 63]) p.lijn("rgba(40,18,8,0.35)", 0.9, [[x, 0], [x, -40]]);
    p.vorm("#1c1719", (k) => { k.moveTo(50.4, -4); k.lineTo(53, -19); k.arc(55, -23, 5.4, Math.PI * 0.72, Math.PI * 2.28); k.lineTo(59.6, -4); k.closePath(); }, { diep: 0, rand: 0 });
    p.vel.ramen.push({ x: 51.6, y: -27, w: 6.8, h: 22, kolommen: 1, rijen: 1, boog: 3.4, zacht: 0.9, kleur: "#ffd07a", zaad: 0 });
    // Bord
    c.save();
    c.translate(24, -22);
    c.rotate(-0.05);
    p.blok("#f1c232", -15, -8, 30, 15, { diep: 0.8 });
    p.tekst("ESCAPE", 0, -1.4, { maat: 6.4, kleur: "#2b2f38", dik: 800 });
    p.tekst("ROOM", 0, 4.6, { maat: 6.4, kleur: "#2b2f38", dik: 800 });
    c.restore();
    p.lijn("#e4b94f", 1.8, [[14, -3], [24, -3]], { diep: 0.4 });
    p.c.strokeStyle = "#e4b94f";
    p.c.lineWidth = 1.8;
    p.c.beginPath();
    p.c.arc(11, -3, 3, 0, 7);
    p.c.stroke();
    p.lijn("#e4b94f", 1.6, [[22, -3], [22, 0]]);
  },
};

const theater = {
  naam: "Theater", breed: 146, hoog: 122,
  zoek: /theater|ballet|voorstelling|opera|musical|cabaret|\bdans/,
  teken(p) {
    const { c } = p;
    p.blok("#cfc6b6", 0, -4, 146, 4.4, { diep: 0.6 });
    p.blok("#cfc6b6", 4, -8, 138, 4.4, { diep: 0.6 });
    p.blok("#e9dcc6", 8, -84, 130, 76, { diep: 1.5 });
    p.veel("#e9dcc6", [[6, -88], [73, -116], [140, -88]], { diep: 1.3 });
    p.veel("#d9c8aa", [[24, -91], [73, -111], [122, -91]], { diep: 0, rand: 0 });
    p.blok("#f3ead7", 4, -90, 138, 7, { diep: 1 });
    p.sneeuw([[8, -90], [73, -116], [138, -90]], 4.6);
    // Danseres in de gevel
    p.bol("#b98d5e", 73, -106, 1.9, { diep: 0.2, rand: 0 });
    p.lijn("#b98d5e", 1.3, [[73, -104], [73, -98]]);
    p.lijn("#b98d5e", 1.1, [[73, -103], [66, -107]]);
    p.lijn("#b98d5e", 1.1, [[73, -103], [80, -107]]);
    p.vorm("#b98d5e", (k) => k.ellipse(73, -98, 6, 1.6, 0, 0, 7), { diep: 0, rand: 0 });
    p.lijn("#b98d5e", 1.1, [[73, -98], [73, -92]]);
    p.lijn("#b98d5e", 1.1, [[73, -98], [80, -95]]);
    // Toneel met open doek
    p.blok("#3a1f28", 34, -66, 78, 58, { diep: 0.5 });
    p.vel.ramen.push({ x: 36, y: -64, w: 74, h: 54, kolommen: 1, rijen: 1, boog: 0, zacht: 0.42, kleur: "#ffdca0", zaad: 0.02 });
    c.fillStyle = "rgba(255,232,180,0.24)";
    veelhoek(c, [[70, -66], [76, -66], [96, -12], [50, -12]]);
    c.fill();
    p.blok("#a8693c", 34, -15, 78, 7, { diep: 0.4 });
    for (const k of [-1, 1]) {
      p.vorm("#a82a34", (q) => { q.moveTo(73 + k * 39, -68); q.lineTo(73 + k * 4, -68); q.quadraticCurveTo(73 + k * 12, -40, 73 + k * 33, -30); q.quadraticCurveTo(73 + k * 27, -18, 73 + k * 29, -8); q.lineTo(73 + k * 39, -8); q.closePath(); }, { diep: 0.9 });
      for (const [a, b] of [[14, 30], [23, 33], [31, 36]]) p.lijn("rgba(60,6,14,0.36)", 1.1, [[73 + k * a, -66], [73 + k * (a + 6), -46], [73 + k * b, -31]]);
      p.lijn("#e4b94f", 2, [[73 + k * 28, -31], [73 + k * 39, -28]], { diep: 0.3 });
    }
    p.vorm("#c23a42", (q) => { q.moveTo(32, -70); q.lineTo(114, -70); q.lineTo(114, -62); for (let i = 0; i < 6; i++) q.quadraticCurveTo(107 - i * 13.6, -53, 100.4 - i * 13.6, -62); q.lineTo(32, -62); q.closePath(); }, { diep: 0.9 });
    // Spitzen op het toneel
    for (const x of [66, 74]) p.vorm("#f0b8bf", (q) => { q.moveTo(x, -15); q.quadraticCurveTo(x - 1, -23, x + 2, -25); q.quadraticCurveTo(x + 6, -23, x + 5, -15); q.closePath(); }, { diep: 0.5 });
    p.lijn("#f0b8bf", 0.8, [[68, -25], [71, -30], [76, -25]]);
    for (const x of [12, 118]) {
      p.blok("#f3ead7", x, -82, 5, 74, { diep: 0.8 });
      p.blok("#f3ead7", x + 11, -82, 5, 74, { diep: 0.8 });
      p.raam(x + 4.4, -34, 7.6, 25, { kolommen: 1, rijen: 3, boog: 4 });
    }
    p.blok("#7a2230", 44, -83, 58, 13, { diep: 1 });
    p.tekst("THEATER", 73, -73.4, { maat: 9.6, kleur: "#f6e3b0", dik: 800 });
    for (let i = 0; i < 9; i++) p.bol("#ffe08a", 47 + i * 6.5, -84.6, 1.2, { diep: 0.2, rand: 0 });
  },
};

export const PLEKKEN_ERBIJ = { japan, italiereis, noorwegen, rotterdam, vakantiepark, platenzaak, plantenkas, escaperoom, theater };
