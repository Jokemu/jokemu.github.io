// Het loket voor gevonden voorwerpen: het gebouwtje in het dorp, en de dame achter de balie.

const ROND = Math.PI * 2;

export const LOKET = { breed: 98, hoog: 104 };
const LUIK = { x: 13, y: -70, w: 72, h: 37 };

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

/** Waar ze in het gebouwtje staat, voor beeld.js. */
const DAME = [LUIK.x + 50, LUIK.y + LUIK.h];

/** `plank` zijn de laatste vondsten: die staan achter haar. */
export function loket(p, plank = []) {
  // Kozijn van groen hout, met een plint
  p.blok("#2f5d57", 0, -82, 98, 82, { diep: 1.2 });
  for (const x of [2.6, 91.6]) p.blok("#28514b", x, -80, 3.8, 78, { diep: 0.4 });
  p.blok("#234741", 0, -5, 98, 5, { diep: 0.5 });
  for (let i = 0; i < 4; i++) { p.blok("#36685f", 11 + i * 19.4, -26, 17, 18, { diep: 0.5 }); p.blok("#2b5650", 13 + i * 19.4, -24, 13, 14, { diep: 0.2, rand: 0 }); }

  // Het luik: daarachter de planken met vondsten
  p.blok("#e8dfc8", LUIK.x - 3, LUIK.y - 3, LUIK.w + 6, LUIK.h + 3, { diep: 0.7 });
  p.blok("#5b4334", LUIK.x, LUIK.y, LUIK.w, LUIK.h, { diep: 0.2, rand: 0 });
  p.c.fillStyle = "rgba(0,0,0,0.12)";
  for (let i = 1; i < 6; i++) p.c.fillRect(LUIK.x + i * 12, LUIK.y, 0.5, LUIK.h);
  const licht = { ...LUIK, kolommen: 1, rijen: 1, boog: 0, zacht: 0.5, zaad: 0.05 };
  p.vel.ramen.push(licht);
  p.onthoud(licht);
  for (const [rij, y] of [[0, LUIK.y + 15.6], [1, LUIK.y + 31]]) {
    plank.slice(rij * 3, rij * 3 + 3).forEach((ding, i) => {
      const maat = Math.min(11 / ding.breed, 11.6 / ding.hoog);
      p.c.save();
      p.c.translate(LUIK.x + 7.6 + i * 12.6 - (ding.breed * maat) / 2, y);
      p.c.scale(maat, maat);
      ding.teken(p);
      p.c.restore();
    });
    p.blok("#a5764a", LUIK.x + 0.6, y, 38, 1.7, { diep: 0.4 });
  }
  baliedame(p, ...DAME);

  // Balie met een bel en een lade voor formulieren
  p.blok("#b98a5b", LUIK.x - 6, LUIK.y + LUIK.h, LUIK.w + 12, 4.6, { rond: 0.8, diep: 1 });
  p.vorm("#d9a53a", (c) => { c.arc(LUIK.x + 27, LUIK.y + LUIK.h, 3, Math.PI, 0); c.closePath(); }, { diep: 0.4 });
  p.bol("#f0cf7a", LUIK.x + 27, LUIK.y + LUIK.h - 3.4, 0.8, { diep: 0.2 });

  // Uithangbord en kroonlijst
  p.blok("#28514b", -3, -101, 104, 20, { rond: 1, diep: 1.2 });
  p.blok("#f7f0de", 1, -98.4, 96, 14.6, { rond: 0.8, diep: 0.4 });
  p.tekst("GEVONDEN", 49, -92.4, { maat: 6.4, kleur: "#28514b", dik: 800 });
  p.tekst("VOORWERPEN", 49, -86.2, { maat: 6.4, kleur: "#28514b", dik: 800 });
  p.blok("#1f403b", -5, -104, 108, 4, { diep: 0.7 });
  p.sneeuw([[-5, -104], [103, -104]], 4);
}

/** Ze knippert en houdt in de gaten wie er langsloopt. */
export function leefLoket(c, { t, licht, stil }) {
  const tel = stil ? 0 : t / 1000;
  const kijk = stil ? 0 : Math.round(Math.sin(tel / 3.1) * 1.4);
  ogen(c, ...DAME, { kijk, dicht: !stil && tel % 5.3 < 0.13, inkt: licht("#2d2620") });
}
