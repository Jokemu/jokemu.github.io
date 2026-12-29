// Het Zwengelwerk van buiten: een houten werkplaats met een etalage waar altijd een kastje draait.
// Het molentje op het dak drijft hem aan, dus hoe harder het echt waait, hoe sneller het gaat.

import { toeval } from "./papier.js?v=3";

const ROND = Math.PI * 2;
/** Staat het Zwengelwerk in het dorp? Op false is het gebouw weg; alles eromheen en wat er bewaard is blijft bestaan. */
export const ZWENGELWERK_OPEN = false;
export const ZWENGELHUIS = { breed: 112, hoog: 152 };
/** Het glas van de etalage, en de as van het molentje. */
const RUIT = { x: 9, y: -66, w: 58, h: 60 };
const MOLEN = [56, -135];
const HOUT = "#3f6079";
const LIJST = "#f4ead2";
const ROOD = "#b8402f";

export function zwengelhuis(p) {
  const { c } = p;
  // Dak met pannen, en de voet van het molentje
  p.lijn("#5a4433", 2.2, [[50, -112], [56, -134], [62, -112]], { diep: 0.7 });
  p.lijn("#5a4433", 1.4, [[52.6, -122], [59.4, -122]], { diep: 0.4 });
  p.veel("#a84c35", [[-3, -86], [115, -86], [88, -116], [24, -116]], { diep: 1.3 });
  c.save();
  c.beginPath(); c.moveTo(-3, -86); c.lineTo(115, -86); c.lineTo(88, -116); c.lineTo(24, -116); c.closePath(); c.clip();
  c.fillStyle = "rgba(60, 15, 5, 0.17)";
  for (let y = -112, r = 0; y < -86; y += 5, r++) for (let x = 20 - r * 4.4 + (r % 2) * 3; x < 92 + r * 4.4; x += 6) { c.beginPath(); c.arc(x, y, 3, 0, Math.PI); c.fill(); }
  c.restore();
  p.blok("#8b3b28", 22, -118, 68, 3, { rond: 1, diep: 0.6 });

  // Gepotdekselde gevel: liggende planken
  p.blok(HOUT, 2, -86, 108, 86, { diep: 1.4 });
  for (let y = -82; y < -6; y += 5.4) { c.fillStyle = "rgba(15, 25, 40, 0.2)"; c.fillRect(2, y, 108, 1); c.fillStyle = "rgba(255, 255, 255, 0.09)"; c.fillRect(2, y + 1, 108, 0.7); }
  p.blok("#8d5a48", 2, -6, 108, 6, { diep: 0.5 });
  p.stenen(2, -6, 108, 6, toeval("zwengelhuis-voet"), "rgba(255,235,215,0.2)", 18);
  for (const x of [1, 106.4]) p.blok(LIJST, x, -86, 4.6, 86, { diep: 0.5 });
  p.blok(LIJST, -2, -88.6, 116, 4, { diep: 0.9 });

  // Dakkapel met een rond raam, waar een tandwiel voor zit
  p.veel(HOUT, [[42, -88], [42, -100], [56, -112], [70, -100], [70, -88]], { diep: 1 });
  p.lijn(LIJST, 2.4, [[39.4, -98.6], [56, -113], [72.6, -98.6]], { diep: 0.8 });
  p.raam(49.6, -102.6, 12.8, 12.8, { kolommen: 2, rijen: 2, boog: 6, kozijn: LIJST });

  // Naambord
  p.blok(ROOD, 7, -82, 98, 12, { rond: 1, diep: 1 });
  for (const y of [-80.6, -71.9]) p.blok("rgba(255, 240, 210, 0.6)", 8.6, y, 94.8, 0.5, { diep: 0, rand: 0 });
  p.tekst("ZWENGELWERK", 56, -73.6, { maat: 8, kleur: "#fbf0d6", dik: 800, breed: 88 });

  // De etalage. Het kastje zelf tekent `leefZwengelhuis`; zolang dat er nog niet is, hangt er een doek
  p.blok(LIJST, RUIT.x - 2.6, RUIT.y - 2.6, RUIT.w + 5.2, RUIT.h + 5.2, { diep: 0.9 });
  p.blok("#3a2a22", RUIT.x, RUIT.y, RUIT.w, RUIT.h, { diep: 0, rand: 0 });
  for (let x = 0; x < RUIT.w; x += 7.25) { const v = c.createLinearGradient(RUIT.x + x, 0, RUIT.x + x + 7.25, 0); v.addColorStop(0, "#6e3a30"); v.addColorStop(0.5, "#8f4f40"); v.addColorStop(1, "#64342b"); c.fillStyle = v; c.fillRect(RUIT.x + x, RUIT.y, 7.3, RUIT.h); }
  const licht = { ...RUIT, kolommen: 1, rijen: 1, boog: 0, zacht: 0.45, zaad: 0.05 };
  p.vel.ramen.push(licht);
  p.blok(LIJST, RUIT.x - 4, RUIT.y + RUIT.h + 1.4, RUIT.w + 8, 2.6, { diep: 0.7 });

  // Deur
  p.blok(LIJST, 79, -43, 20, 43, { diep: 0.6 });
  p.blok(ROOD, 81.2, -40.6, 15.6, 40.6, { diep: 0.4 });
  p.raam(83.2, -38, 11.6, 14, { kolommen: 2, rijen: 2, kozijn: LIJST });
  p.blok("#a03627", 83.4, -20.4, 11.2, 16, { rond: 0.5, diep: 0.25 });
  p.bol("#e3b54a", 94.2, -19.6, 0.9, { diep: 0.3 });
  p.blok("#c9bda2", 77.4, -2.4, 23.2, 3.4, { diep: 0.7 });

  // Wat hout tegen de gevel, en een krul zaagsel
  for (const [x, h, k, s] of [[71.6, 27, "#c99a63", 0.09], [74, 22, "#b98350", 0.06], [75.4, 31, "#d9ae78", 0.1]]) { c.save(); c.translate(x, 0); c.rotate(s); p.blok(k, 0, -h, 1.8, h, { diep: 0.5 }); c.restore(); }
  p.vorm("#e3c08d", (q) => { q.moveTo(68, 0.6); q.quadraticCurveTo(74, -3.4, 80, 0.6); q.closePath(); }, { diep: 0.3 });
  p.sneeuw([[24, -118], [88, -118]], 3.4);
  p.sneeuw([[-2, -88.6], [38, -88.6]], 3);
  p.sneeuw([[74, -88.6], [114, -88.6]], 3);
}

/**
 * Het molentje op het dak en het kastje achter het glas.
 *   etalage   { teken(c, t, wind) } uit zwengel/etalage.js, of null zolang die er nog niet is
 */
export function leefZwengelhuis(c, { t, licht, nacht, wind = 3, etalage = null, stil }) {
  const f = stil ? 0.3 : draaiing(t, wind);
  if (etalage) {
    c.save();
    c.beginPath(); c.rect(RUIT.x, RUIT.y, RUIT.w, RUIT.h); c.clip();
    c.fillStyle = licht("#c7ab86", 0.4); c.fillRect(RUIT.x, RUIT.y, RUIT.w, RUIT.h);
    c.save();
    c.translate(RUIT.x + RUIT.w / 2, RUIT.y + 32);
    c.scale(0.206, 0.206);
    etalage.teken(c, stil ? 0 : t, wind);
    c.restore();
    // Overdag valt er wat schaduw naar binnen, 's avonds brandt de lamp
    c.fillStyle = `rgba(30, 28, 50, ${0.1 * (1 - nacht)})`; c.fillRect(RUIT.x, RUIT.y, RUIT.w, RUIT.h);
    c.fillStyle = "rgba(255, 255, 255, 0.13)"; c.beginPath(); c.moveTo(RUIT.x, RUIT.y + 26); c.lineTo(RUIT.x + 24, RUIT.y); c.lineTo(RUIT.x + 34, RUIT.y); c.lineTo(RUIT.x, RUIT.y + 37); c.fill();
    c.restore();
  }
  // Molentje
  const [x, y] = MOLEN;
  c.save();
  c.translate(x, y);
  c.rotate(f);
  for (let i = 0; i < 8; i++) { c.rotate(ROND / 8); c.fillStyle = licht(i % 2 ? "#f4ead2" : "#c8453a"); c.beginPath(); c.moveTo(1, -2.4); c.lineTo(4.6, -14.6); c.lineTo(-1.4, -15.2); c.closePath(); c.fill(); }
  c.fillStyle = licht("#5a4433"); c.beginPath(); c.arc(0, 0, 2.5, 0, ROND); c.fill();
  c.fillStyle = licht("#e3b54a"); c.beginPath(); c.arc(0, 0, 1.1, 0, ROND); c.fill();
  c.restore();
  // De houten schijf boven de deur draait mee
  c.save();
  c.translate(89, -56);
  c.rotate(f * 0.4);
  for (const [k, d] of [["rgba(10, 20, 35, 0.35)", 0.9], [licht("#dfbd8a"), 0]]) { c.fillStyle = k; c.beginPath(); for (let g = 0; g < 360; g += 12) { const r = 5.8 + 2 * Math.cos((g * Math.PI) / 180); c.lineTo(Math.sin((g * Math.PI) / 180) * r + d * Math.sin(f * 0.4), -Math.cos((g * Math.PI) / 180) * r + d * Math.cos(f * 0.4)); } c.closePath(); c.fill(); }
  c.strokeStyle = licht("#c8453a"); c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 2.4, 0, ROND); c.stroke();
  c.fillStyle = licht("#5a4433"); c.beginPath(); c.arc(0, 0, 0.9, 0, ROND); c.fill();
  c.restore();
}
/** Loopt vloeiend door, ook als de wind tussendoor verandert. */
let stand = { t: 0, f: 0 };
function draaiing(t, wind) {
  const dt = Math.min(0.1, Math.max(0, (t - stand.t) / 1000));
  stand = { t, f: (stand.f + dt * (0.25 + wind * 0.2)) % (ROND * 5) };
  return stand.f;
}
