// Het loket voor gevonden voorwerpen: het gebouwtje in het dorp, en de dame achter de balie.

import { toeval } from "./papier.js?v=3";

const ROND = Math.PI * 2;

export const LOKET = { breed: 92, hoog: 154 };
const LUIK = { x: 28, y: -37, w: 36, h: 23.6 };
const GROEN = "#2f5d57";
const GROEN_DIEP = "#264c47";

const HAAR = "#c9c5bd";
const VEST = "#c08a34";

/**
 * De dame van het loket, van de balie af omhoog. (x, y) is het midden van haar op de rand van de balie.
 * De ogen tekent `ogen` los, dan kan ze knipperen.
 */
export function baliedame(p, x, y) {
  // Vest en armen over elkaar op de balie
  p.vorm(VEST, (c) => { c.moveTo(x - 14, y); c.quadraticCurveTo(x - 14.6, y - 11, x - 6, y - 13.6); c.lineTo(x + 6, y - 13.6); c.quadraticCurveTo(x + 14.6, y - 11, x + 14, y); c.closePath(); }, { diep: 0.8 });
  p.vorm("#f3ecdc", (c) => { c.moveTo(x - 4, y - 14); c.lineTo(x, y - 6); c.lineTo(x + 4, y - 14); c.closePath(); }, { diep: 0.3 });
  p.blok("#e2ad8a", x - 2.2, y - 16, 4.4, 4, { rond: 1.4, diep: 0.2, rand: 0 });
  p.lijn("#a87428", 4.6, [[x - 12, y - 4], [x + 5, y - 2.6]], { diep: 0.7, rond: true });
  p.lijn("#b47e2d", 4.6, [[x + 12, y - 4], [x - 5, y - 1.8]], { diep: 0.7, rond: true });
  p.bol("#e7b592", x - 7.6, y - 2, 2, { diep: 0.3 });
  p.bol("#e7b592", x + 7.4, y - 2.8, 1.8, { diep: 0.3 });
  // Knot met een potlood erdoor
  p.lijn("#e0a02c", 0.9, [[x - 6, y - 33.6], [x + 7, y - 30.4]], { diep: 0.3 });
  p.bol(HAAR, x + 0.6, y - 32.4, 3.7, { diep: 0.6 });
  p.vorm(HAAR, (c) => c.ellipse(x, y - 23, 8, 8.4, 0, 0, ROND), { diep: 0.7 });
  p.vorm("#edbd9b", (c) => { c.moveTo(x - 6.2, y - 24); c.quadraticCurveTo(x - 4, y - 29.4, x + 1, y - 28.6); c.quadraticCurveTo(x + 5.6, y - 28, x + 6.2, y - 24); c.quadraticCurveTo(x + 6.4, y - 15.6, x, y - 14.8); c.quadraticCurveTo(x - 6.4, y - 15.6, x - 6.2, y - 24); }, { diep: 0.4 });
  for (const d of [-1, 1]) p.bol("#d9a53a", x + d * 7, y - 19.6, 0.9, { diep: 0.2 });
  // Gezicht: bril laag op de neus, mond naar beneden
  p.vorm("#de9f7f", (c) => { c.moveTo(x - 0.7, y - 22); c.quadraticCurveTo(x - 1.8, y - 18.4, x, y - 18.4); c.quadraticCurveTo(x + 1.8, y - 18.4, x + 0.7, y - 22); c.closePath(); }, { diep: 0.2, rand: 0 });
  const { c } = p;
  c.lineCap = "round";
  c.strokeStyle = "#8f3f3a";
  c.lineWidth = 0.85;
  c.beginPath(); c.moveTo(x - 2.4, y - 15.8); c.quadraticCurveTo(x, y - 17.4, x + 2.4, y - 15.8); c.stroke();
  c.strokeStyle = "#7d2b3d";
  c.lineWidth = 0.75;
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(x + d * 0.9, y - 21.4); c.lineTo(x + d * 5.6, y - 22.8); c.quadraticCurveTo(x + d * 5, y - 18.6, x + d * 2.8, y - 18.8); c.quadraticCurveTo(x + d * 1, y - 19, x + d * 0.9, y - 21.4); c.stroke();
  }
  c.beginPath(); c.moveTo(x - 0.9, y - 21.2); c.lineTo(x + 0.9, y - 21.2); c.stroke();
}

/** Ogen en wenkbrauwen. `kijk` van -1 (links) tot 1 (rechts), `dicht` als ze knippert. */
export function ogen(c, x, y, { kijk = 0, dicht = false, inkt = "#2d2620", boos = 0 } = {}) {
  c.strokeStyle = inkt;
  c.fillStyle = inkt;
  c.lineCap = "round";
  c.lineWidth = 0.7;
  for (const d of [-1, 1]) {
    if (dicht) { c.beginPath(); c.moveTo(x + d * 2, y - 20.6); c.lineTo(x + d * 4, y - 20.6); c.stroke(); }
    else { c.beginPath(); c.arc(x + d * 3 + kijk * 0.7, y - 20.7, 0.75, 0, ROND); c.fill(); }
    c.beginPath(); c.moveTo(x + d * 1.5, y - 24 + boos * 0.7); c.lineTo(x + d * 5, y - 25.2 - boos * 0.5); c.stroke();
  }
}

/** Waar ze in het pand staat, en hoe groot: net zo groot als de mensen op de kade. */
const DAME = { x: LUIK.x + 25, y: LUIK.y + LUIK.h, maat: 0.46 };

/** Tekent iets op een andere maat, met schaduwen die meekrimpen. */
function opMaat(p, x, y, maat, teken) {
  const { c, res } = p;
  c.save();
  c.translate(x, y);
  c.scale(maat, maat);
  p.res = res * maat;
  teken();
  p.res = res;
  c.restore();
}
const zetNeer = (p, ding, x, y, hoogst, breedst) => {
  const maat = Math.min(hoogst / ding.hoog, breedst / ding.breed);
  opMaat(p, x - (ding.breed * maat) / 2, y, maat, () => ding.teken(p));
};

/** Het pand. `plank` zijn de laatste vondsten: twee in de etalage, de rest achter haar. */
export function loket(p, plank = []) {
  const { c } = p;
  // Schoorsteen en leien dak
  p.blok("#a5563f", 70, -146, 9, 22, { diep: 0.9 });
  p.stenen(70, -146, 9, 22, toeval("loket-schoorsteen"), "rgba(255,235,215,0.22)", 7);
  p.blok("#e9dfc6", 68.6, -148, 11.8, 3, { diep: 0.6 });
  p.veel("#4c566b", [[-1, -105], [93, -105], [83, -134], [9, -134]], { diep: 1.2 });
  for (let i = 0; i < 5; i++) p.lijn("rgba(255,255,255,0.08)", 0.7, [[2 + i * 2, -110 - i * 5], [90 - i * 2, -110 - i * 5]]);
  p.blok("#3c4558", 8, -135.6, 76, 2.4, { diep: 0.4 });

  // Gepleisterde gevel met een bakstenen voet en hoekstenen
  p.blok("#ead9b2", 3, -104, 86, 104, { diep: 1.4 });
  for (let i = 0; i < 9; i++) for (const x of [3, i % 2 ? 83.4 : 81.4]) p.blok("#f6ecd2", x, -101 + i * 10.6, i % 2 ? 5.6 : 7.6, 6.4, { rond: 0.4, diep: 0.25, rand: 0.2 });
  p.blok("#9b5a45", 3, -7, 86, 7, { diep: 0.4 });
  p.stenen(3, -7, 86, 7, toeval("loket-voet"), "rgba(255,235,215,0.2)", 16);
  p.blok("#f8f1de", -1, -107, 94, 4.6, { diep: 1 });
  for (let i = 0; i < 16; i++) p.blok("#e3d3a9", 3.4 + i * 5.5, -102.4, 2.6, 2.4, { diep: 0.2, rand: 0 });

  // Dakkapel met het wapen: een vergeten paraplu
  p.blok("#ead9b2", 34, -124, 24, 18, { diep: 1 });
  p.veel("#f8f1de", [[30, -123], [46, -137], [62, -123], [62, -120.6], [30, -120.6]], { diep: 0.9 });
  p.vorm(GROEN, (q) => q.ellipse(46, -113.4, 7.6, 6, 0, 0, ROND), { diep: 0.5 });
  p.vorm("#f8f1de", (q) => { q.moveTo(41, -113.4); q.quadraticCurveTo(41.6, -118, 46, -118); q.quadraticCurveTo(50.4, -118, 51, -113.4); q.quadraticCurveTo(49.4, -114.8, 47.7, -113.4); q.quadraticCurveTo(46, -114.8, 44.3, -113.4); q.quadraticCurveTo(42.6, -114.8, 41, -113.4); }, { diep: 0, rand: 0 });
  p.lijn("#f8f1de", 0.6, [[46, -113.6], [46, -109.8], [47.2, -109.2], [47.8, -110.2]]);
  // De windvaan is een sleutel
  p.lijn("#3a3d45", 0.8, [[46, -136], [46, -148]]);
  p.lijn("#d9a53a", 1.1, [[42, -146.6], [53, -146.6]], { diep: 0.4 });
  p.vorm("#d9a53a", (q) => { q.arc(40, -146.6, 2.7, 0, ROND); q.arc(40, -146.6, 1.3, 0, ROND, true); q.rect(49.4, -146.6, 1.2, 3); q.rect(51.8, -146.6, 1.2, 2.2); }, { diep: 0.4 });

  // Bovenverdieping, met wat er niet meer op de planken past
  for (const [i, x] of [12.6, 41, 69.4].entries()) {
    p.raam(x, -95, 10, 24, { kolommen: 2, rijen: 3, luik: GROEN, kozijn: "#f8f1de" });
    p.blok("#f8f1de", x - 1.6, -70.4, 13.2, 2, { diep: 0.4 });
    c.fillStyle = "rgba(30,38,46,0.34)";
    c.beginPath();
    if (i === 0) { c.rect(x + 1.4, -76.6, 7, 5); c.rect(x + 3.6, -78, 2.6, 1.6); c.rect(x + 2, -80.6, 5, 2.4); }
    else if (i === 1) { c.arc(x + 5, -76.4, 3.4, 0, ROND); c.rect(x + 3.4, -73, 3.2, 1.6); }
    else { c.rect(x + 4.4, -82, 1, 10.6); c.moveTo(x + 1.6, -81); c.lineTo(x + 3.4, -86); c.lineTo(x + 6.6, -86); c.lineTo(x + 8.4, -81); }
    c.fill();
  }

  // Naambord over de hele breedte
  p.blok(GROEN_DIEP, 6, -63, 80, 12, { rond: 0.8, diep: 1 });
  p.blok("rgba(248,241,222,0.55)", 7.4, -61.6, 77.2, 0.5, { diep: 0, rand: 0 });
  p.blok("rgba(248,241,222,0.55)", 7.4, -52.9, 77.2, 0.5, { diep: 0, rand: 0 });
  p.tekst("GEVONDEN VOORWERPEN", 46, -54.9, { maat: 5.9, kleur: "#f8f1de", dik: 800, breed: 74 });

  // Deur met een stoepje en een bovenlicht
  p.blok("#f8f1de", 8, -39, 15.6, 39, { diep: 0.6 });
  p.blok(GROEN, 10, -29.6, 11.6, 29.6, { diep: 0.4 });
  p.raam(10.6, -37, 10.4, 6, { kolommen: 3, rijen: 1, kozijn: "#f8f1de" });
  for (const [y, h] of [[-27, 11], [-13.4, 9]]) p.blok("#3a7067", 12, y, 7.6, h, { rond: 0.4, diep: 0.25 });
  p.bol("#d9a53a", 20, -14.6, 0.8, { diep: 0.3 });
  p.blok("#c9bda2", 6.6, -2.4, 18.4, 3.4, { diep: 0.7 });

  // Het loket zelf: een open luik met daarachter de planken
  p.blok("#f8f1de", LUIK.x - 2.4, LUIK.y - 2.4, LUIK.w + 4.8, LUIK.h + 3, { diep: 0.7 });
  p.blok("#5b4334", LUIK.x, LUIK.y, LUIK.w, LUIK.h, { diep: 0.2, rand: 0 });
  const licht = { ...LUIK, kolommen: 1, rijen: 1, boog: 0, zacht: 0.5, zaad: 0.05 };
  p.vel.ramen.push(licht);
  p.onthoud(licht);
  for (const [rij, y] of [LUIK.y + 11.4, LUIK.y + 21].entries()) {
    plank.slice(2 + rij * 2, 4 + rij * 2).forEach((ding, i) => zetNeer(p, ding, LUIK.x + 4.8 + i * 8, y, 7.4, 7.2));
    p.blok("#a5764a", LUIK.x + 0.4, y, 17.4, 1.1, { diep: 0.35 });
  }
  opMaat(p, DAME.x, DAME.y, DAME.maat, () => baliedame(p, 0, 0));
  p.blok("#b98a5b", LUIK.x - 4, LUIK.y + LUIK.h, LUIK.w + 8, 2.6, { rond: 0.5, diep: 0.8 });
  p.vorm("#d9a53a", (q) => { q.arc(LUIK.x + 14.4, LUIK.y + LUIK.h, 1.5, Math.PI, 0); q.closePath(); }, { diep: 0.3 });
  p.blok(GROEN, LUIK.x - 1.6, LUIK.y + LUIK.h + 2.6, LUIK.w + 3.2, 11, { diep: 0.5 });
  for (let i = 0; i < 3; i++) p.blok("#3a7067", LUIK.x + 0.8 + i * 12, LUIK.y + LUIK.h + 4.2, 10.4, 7.4, { rond: 0.4, diep: 0.25 });
  // Zonneschermpje
  for (let i = 0; i < 8; i++) p.vorm(i % 2 ? "#f8f1de" : GROEN, (q) => { const x = LUIK.x - 4 + i * 5.5; q.moveTo(x + 0.6, -45); q.lineTo(x + 4.9, -45); q.lineTo(x + 5.5, -36.6); q.arc(x + 2.75, -36.6, 2.75, 0, Math.PI); q.closePath(); }, { diep: 0.55, rand: 0.2 });
  p.blok("#f8f1de", LUIK.x - 4.6, -46.2, 45.2, 1.8, { diep: 0.5 });

  // Etalage met de laatste twee vondsten
  p.blok("#f8f1de", 69, -39, 16.4, 27, { diep: 0.6 });
  p.blok("#4d5f66", 70.6, -37.4, 13.2, 23.4, { diep: 0.1, rand: 0 });
  const etalage = { x: 70.6, y: -37.4, w: 13.2, h: 23.4, kolommen: 1, rijen: 1, boog: 0, zacht: 0.6, zaad: 0.12 };
  p.vel.ramen.push(etalage);
  p.onthoud(etalage);
  for (const [i, y] of [-26.4, -14].entries()) { if (plank[i]) zetNeer(p, plank[i], 77.2, y, 10, 11.4); p.blok("#a5764a", 70.6, y, 13.2, 1, { diep: 0.3 }); }
  p.blok("#f8f1de", 68, -13, 18.4, 2.2, { diep: 0.5 });
  p.lijn("rgba(255,255,255,0.3)", 1.2, [[72.4, -28], [76.4, -36]]);

  // Paraplubak bij de deur, en een laars die op zijn eigenaar wacht
  for (const [x, k, h] of [[25.6, "#c8553d", 0.12], [27.4, "#2c4f8c", -0.04], [29, "#e0a02c", -0.2]]) { c.save(); c.translate(x, -4); c.rotate(h); p.lijn("#6b4a33", 0.7, [[0, -6], [0, -13], [-1.4, -14], [-2.2, -12.8]]); p.vorm(k, (q) => { q.moveTo(-1.3, 0); q.lineTo(-0.9, -10); q.lineTo(0.9, -10); q.lineTo(1.3, 0); q.closePath(); }, { diep: 0.3 }); c.restore(); }
  p.vorm("#6d757c", (q) => { q.moveTo(23.8, -6.4); q.lineTo(31, -6.4); q.lineTo(30.2, 1); q.lineTo(24.6, 1); q.closePath(); }, { diep: 0.6 });
  p.vorm("#3e7a5c", (q) => { q.moveTo(75, 1); q.lineTo(75, -6.4); q.lineTo(78.4, -6.4); q.lineTo(78.4, -2.8); q.quadraticCurveTo(82, -2.6, 82, 1); q.closePath(); }, { diep: 0.5 });
  // Lantaarn naast de deur
  p.lijn("#2a3436", 0.7, [[25.8, -42], [25.8, -45], [23.6, -45]]);
  p.blok("#ffe7a8", 24.4, -42, 2.8, 4, { rond: 0.6, diep: 0.4 });
  p.sneeuw([[-1, -107], [93, -107]], 3);
  p.sneeuw([[30, -123], [46, -137]], 2.4);
  p.sneeuw([[46, -137], [62, -123]], 2.4);
}

/** Ze knippert en houdt in de gaten wie er langsloopt. */
export function leefLoket(c, { t, licht, stil }) {
  const tel = stil ? 0 : t / 1000;
  const kijk = stil ? 0 : Math.round(Math.sin(tel / 3.1) * 1.4);
  c.save();
  c.translate(DAME.x, DAME.y);
  c.scale(DAME.maat, DAME.maat);
  ogen(c, 0, 0, { kijk, dicht: !stil && tel % 5.3 < 0.13, inkt: licht("#2d2620") });
  c.restore();
}
