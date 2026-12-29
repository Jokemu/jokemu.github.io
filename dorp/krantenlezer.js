// De krantenlezer: zit op zijn eigen bankje op het plein met De Bebouwde Bode wijd open.
//
//   standVan(datum, weer)  "lezen", "regen" (krant als dakje) of "slapen" (krant als dekentje)
//   tekenLezer(p, stand, kort)   de papieren tekening, met de grote kop van deze week op de voorkant
//   leefLezer(c, ...)            wat beweegt: ogen, een blad omslaan, druppels, ademhalen

import { klem } from "./papier.js?v=4";

export const LEZER = { breed: 56, hoog: 46 };
const ROND = Math.PI * 2;
const KLEUR = {
  jas: "#3d4f63", jasDonker: "#2f3e50", broek: "#6a6f78", broekDonker: "#565b64", schoen: "#3a2a22", huid: "#eec3a0", haar: "#e9e6df",
  pet: "#7d6850", petDonker: "#64523e", sjaal: "#a8412f", hout: "#9b7755", houtDonker: "#8e6b4b", ijzer: "#23352f",
  papier: "#f6f1e3", papierDonker: "#e6decb", inkt: "#2a2c36",
};

export function standVan(datum, weer) {
  const u = datum.getHours() + datum.getMinutes() / 60;
  if (u >= 23 || u < 6.5) return "slapen";
  return weer.regen > 0 || weer.onweer ? "regen" : "lezen";
}

function bank(p) {
  for (const x of [8, 45]) p.blok(KLEUR.ijzer, x, -10, 2.6, 10, { diep: 0.6 });
  p.blok(KLEUR.hout, 3, -25, 50, 3);
  p.blok(KLEUR.hout, 3, -20, 50, 3);
  p.sneeuw([[4, -25], [16, -25]], 2.4);
  p.sneeuw([[40, -25], [52, -25]], 2.4);
}
const zitting = (p) => p.blok(KLEUR.houtDonker, 3, -12, 50, 3.2);

function hoofd(p, x, y, { ogen = true, snor = 0 } = {}) {
  p.bol(KLEUR.haar, x - 3.7, y + 0.4, 1.7, { diep: 0, rand: 0 });
  p.bol(KLEUR.haar, x + 3.7, y + 0.4, 1.7, { diep: 0, rand: 0 });
  p.bol(KLEUR.huid, x, y, 4.1, { diep: 0.5, rand: 0 });
  // Pet met klep
  p.vorm(KLEUR.pet, (c) => { c.moveTo(x - 4.9, y - 1.3); c.quadraticCurveTo(x - 5.2, y - 6, x, y - 6.2); c.quadraticCurveTo(x + 5.2, y - 6, x + 4.9, y - 1.3); c.quadraticCurveTo(x, y - 2.8, x - 4.9, y - 1.3); }, { diep: 0.5 });
  p.vorm(KLEUR.petDonker, (c) => { c.moveTo(x - 4.6, y - 1.5); c.quadraticCurveTo(x, y - 3.4, x + 4.6, y - 1.5); c.quadraticCurveTo(x, y - 0.7, x - 4.6, y - 1.5); }, { diep: 0.3, rand: 0 });
  p.bol(KLEUR.petDonker, x, y - 6.2, 0.6, { diep: 0, rand: 0 });
  if (ogen) {
    p.c.strokeStyle = "#4a3a2c";
    p.c.lineWidth = 0.42;
    for (const d of [-1.65, 1.65]) { p.c.beginPath(); p.c.arc(x + d, y + 0.5, 1.25, 0, ROND); p.c.stroke(); }
    p.c.beginPath(); p.c.moveTo(x - 0.4, y + 0.4); p.c.lineTo(x + 0.4, y + 0.4); p.c.stroke();
  }
  p.bol("#e0a884", x, y + 1.7, 0.8, { diep: 0, rand: 0 });
  p.vorm(KLEUR.haar, (c) => { c.moveTo(x, y + 2); c.quadraticCurveTo(x - 3, y + 1.9, x - 3.5, y + 3.5 + snor); c.quadraticCurveTo(x - 1.6, y + 3.9, x, y + 3); c.quadraticCurveTo(x + 1.6, y + 3.9, x + 3.5, y + 3.5 + snor); c.quadraticCurveTo(x + 3, y + 1.9, x, y + 2); }, { diep: 0.25, rand: 0 });
}

function romp(p, x) {
  p.vorm(KLEUR.jas, (c) => { c.moveTo(x - 8, -10); c.quadraticCurveTo(x - 9.4, -24, x - 5.4, -28); c.quadraticCurveTo(x, -30, x + 5.4, -28); c.quadraticCurveTo(x + 9.4, -24, x + 8, -10); c.closePath(); }, { diep: 0.9 });
  p.lijn(KLEUR.jasDonker, 0.6, [[x, -26], [x, -11]]);
  p.vorm(KLEUR.sjaal, (c) => c.roundRect(x - 4, -29.4, 8, 3, 1.4), { diep: 0.4 });
}

function benen(p, x) {
  // Het ene been over het andere
  p.lijn(KLEUR.broekDonker, 4, [[x - 3.6, -10.4], [x - 4.4, -2.6]], { diep: 0.5, rond: true });
  p.vorm(KLEUR.schoen, (c) => c.ellipse(x - 5.6, -1.4, 3.4, 1.5, 0, 0, ROND), { diep: 0.4, rand: 0 });
  p.lijn(KLEUR.broek, 4, [[x + 4, -10.6], [x - 2.6, -8.4], [x + 5.4, -4.2]], { diep: 0.6, rond: true });
  p.vorm(KLEUR.schoen, (c) => c.ellipse(x + 8, -3.8, 3.3, 1.5, 0.35, 0, ROND), { diep: 0.4, rand: 0 });
}

/** Grote letters die altijd passen. */
function kopregel(p, woorden, x, y, breed, maat) {
  p.c.font = `800 ${maat}px Overpass, "Helvetica Neue", Arial, sans-serif`;
  const past = Math.min(maat, (maat * breed) / Math.max(1, p.c.measureText(woorden).width));
  p.tekst(woorden, x, y, { maat: past, kleur: KLEUR.inkt, dik: 800 });
}

function regels(p, x, y, breed, aantal) {
  p.c.fillStyle = "rgba(42,44,54,0.34)";
  for (let i = 0; i < aantal; i++) p.c.fillRect(x, y + i * 1.25, breed * (i % 3 === 2 ? 0.72 : 1), 0.55);
}

function krantOpen(p, x, kort) {
  // Twee helften, met de vouw in het midden
  p.vorm(KLEUR.papierDonker, (c) => { c.moveTo(x - 20, -31.4); c.lineTo(x, -30); c.lineTo(x, -7.6); c.lineTo(x - 20, -9); c.closePath(); }, { diep: 1 });
  p.vorm(KLEUR.papier, (c) => { c.moveTo(x + 20, -31.4); c.lineTo(x, -30); c.lineTo(x, -7.6); c.lineTo(x + 20, -9); c.closePath(); }, { diep: 1 });
  p.c.fillStyle = "rgba(255,255,255,0.35)";
  p.c.fillRect(x - 19.4, -29.6, 19, 19.6);
  p.tekst("DE BEBOUWDE BODE", x, -27, { maat: 2.7, kleur: KLEUR.inkt, dik: 700, breed: 30 });
  p.c.fillStyle = KLEUR.inkt;
  p.c.fillRect(x - 17.6, -26, 35.2, 0.4);
  const [een, twee] = kort;
  kopregel(p, een || "", x, twee ? -20 : -17.6, 34, 6.4);
  if (twee) kopregel(p, twee, x, -14.2, 34, 6.4);
  regels(p, x - 17.4, -12.8, 10.4, 2);
  regels(p, x - 5.2, -12.8, 10.4, 2);
  regels(p, x + 7, -12.8, 10.4, 2);
  p.c.fillStyle = "rgba(60,50,30,0.12)";
  p.c.fillRect(x - 0.3, -30, 0.7, 22.2);
  // Mouwen en duimen
  for (const d of [-1, 1]) {
    p.lijn(KLEUR.jas, 3.6, [[x + d * 9, -14], [x + d * 18.8, -17.4]].slice(1).concat([[x + d * 21.4, -14.6]]), { diep: 0.4, rond: true });
    p.bol(KLEUR.huid, x + d * 19.4, -18.4, 1.7, { diep: 0.3, rand: 0 });
  }
}

export function tekenLezer(p, stand, kort) {
  const x = 28;
  bank(p);
  if (stand === "slapen") {
    zitting(p);
    // Languit: jas als kussen, benen gestrekt, sokken over de rand
    p.vorm("#7a4b42", (c) => c.ellipse(9, -13.6, 5.4, 2.4, -0.08, 0, ROND), { diep: 0.5 });
    p.lijn(KLEUR.broekDonker, 4.2, [[30, -13.9], [47, -14]], { diep: 0.5, rond: true });
    p.lijn(KLEUR.broek, 4.2, [[29, -15.4], [46.4, -16]], { diep: 0.5, rond: true });
    p.vorm(KLEUR.sjaal, (c) => c.ellipse(49.6, -16.6, 1.7, 2.7, 0.15, 0, ROND), { diep: 0.4 });
    p.vorm("#c9b48d", (c) => c.ellipse(50.4, -14.2, 1.6, 2.6, 0.15, 0, ROND), { diep: 0.4 });
    p.vorm(KLEUR.jas, (c) => { c.moveTo(14, -12.4); c.quadraticCurveTo(15, -21, 23, -20.4); c.quadraticCurveTo(31, -20, 32, -12.4); c.closePath(); }, { diep: 0.7 });
    // Hoofd achterover, pet over de ogen
    p.bol(KLEUR.huid, 11.6, -18.2, 4, { diep: 0.5, rand: 0 });
    p.vorm(KLEUR.haar, (c) => { c.moveTo(13.4, -20.4); c.quadraticCurveTo(17, -20.8, 17, -17.8); c.quadraticCurveTo(15, -17.6, 13.4, -20.4); }, { diep: 0.2, rand: 0 });
    p.vorm(KLEUR.pet, (c) => { c.moveTo(7, -18.4); c.quadraticCurveTo(6.8, -24, 11.6, -23.4); c.quadraticCurveTo(14.6, -23, 14.4, -20.6); c.quadraticCurveTo(10.6, -20.6, 7, -18.4); }, { diep: 0.5 });
    // Schoenen netjes onder de bank
    for (const sx of [38, 43.6]) p.vorm(KLEUR.schoen, (c) => c.ellipse(sx, -1.4, 2.9, 1.4, 0, 0, ROND), { diep: 0.4, rand: 0 });
    return;
  }
  zitting(p);
  romp(p, x);
  benen(p, x);
  if (stand === "regen") {
    for (const d of [-1, 1]) p.lijn(KLEUR.jas, 3.4, [[x + d * 7, -25], [x + d * 13.4, -29], [x + d * 13, -36]], { diep: 0.5, rond: true });
    hoofd(p, x, -33, { snor: 0.8 });
    p.vorm(KLEUR.papierDonker, (c) => { c.moveTo(x - 20, -34.4); c.lineTo(x, -42.6); c.lineTo(x + 20, -34.4); c.lineTo(x + 19, -32.4); c.lineTo(x, -40); c.lineTo(x - 19, -32.4); c.closePath(); }, { diep: 0.8 });
    p.vorm(KLEUR.papier, (c) => { c.moveTo(x - 20, -34.4); c.lineTo(x, -42.6); c.lineTo(x + 20, -34.4); c.lineTo(x, -40.8); c.closePath(); }, { diep: 0.2, rand: 0 });
    for (const d of [-1, 1]) p.bol(KLEUR.huid, x + d * 13, -36.4, 1.6, { diep: 0.3, rand: 0 });
    return;
  }
  hoofd(p, x, -34);
  krantOpen(p, x, kort);
}

/** Alles wat beweegt. `licht(kleur)` maakt een kleur zo donker als het buiten is. */
export function leefLezer(c, { stand, t, licht, kort, stil, kou }) {
  const x = 28;
  const vlak = (kleur, teken) => { c.fillStyle = licht(kleur); c.beginPath(); teken(); c.fill(); };
  c.lineCap = "round";
  if (stand === "slapen") {
    const adem = stil ? 0 : Math.sin(t / 1300) * 0.75;
    // De krant als dekentje, met de vouw over zijn buik
    vlak(KLEUR.papierDonker, () => { c.moveTo(13.6, -12); c.quadraticCurveTo(15, -21.6 - adem, 23.6, -22 - adem); c.lineTo(24.6, -12); });
    vlak(KLEUR.papier, () => { c.moveTo(23.6, -22 - adem); c.quadraticCurveTo(32, -21.4 - adem, 35.4, -12.4); c.lineTo(24.6, -12); });
    c.fillStyle = licht(KLEUR.inkt);
    c.font = "800 2.8px Overpass, Arial, sans-serif";
    c.textAlign = "center";
    c.save(); c.translate(27.8, -16.4 - adem * 0.7); c.rotate(0.14); c.fillText("BODE", 0, 0); c.restore();
    c.textAlign = "start";
    if (stil) return;
    for (let i = 0; i < 3; i++) {
      const q = (t / 3600 + i / 3) % 1;
      c.globalAlpha = Math.sin(q * Math.PI) * 0.85;
      c.fillStyle = "#dfe5f7";
      c.font = `700 ${3 + q * 3}px Overpass, Arial, sans-serif`;
      c.fillText("z", 8 - q * 5 + Math.sin(q * 7 + i) * 1.4, -26 - q * 17);
    }
    c.globalAlpha = 1;
    return;
  }

  const y = stand === "regen" ? -33 : -34;
  // Ogen achter het brilletje: ze lezen mee van links naar rechts, en knipperen af en toe
  const lees = stil ? 0 : ((t / 2600) % 1) * 1.1 - 0.55;
  const dicht = !stil && t % 4700 < 130;
  for (const d of [-1.65, 1.65]) {
    if (dicht) vlak("#4a3a2c", () => c.rect(x + d - 0.8, y + 0.45, 1.6, 0.35));
    else vlak("#23252c", () => c.arc(x + d + (stand === "regen" ? 0 : lees * 0.7), y + (stand === "regen" ? 0.1 : 0.9), 0.5, 0, ROND));
  }
  if (stil) return;

  if (stand === "regen") {
    // Het drupt van de randen
    c.fillStyle = "rgba(196,216,238,0.85)";
    for (const [i, dx] of [-19.4, 19.4, -16, 17].entries()) {
      const q = (t / 900 + i * 0.37) % 1;
      if (q < 0.75) { c.beginPath(); c.ellipse(x + dx, -32 + q * q * 52, 0.42, 0.95, 0, 0, ROND); c.fill(); }
    }
    return;
  }
  if (kou) {
    // Wolkjes adem boven de krant
    const q = (t / 3400) % 1;
    c.globalAlpha = Math.sin(q * Math.PI) * 0.4;
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(x + 5 + q * 7, y - q * 6, 1.4 + q * 2.6, 0, ROND); c.fill();
    c.globalAlpha = 1;
  }
  // Om de zoveel tijd slaat hij een blad om. Dat gebeurt aan zijn kant, dus wij zien alleen de bovenrand van het blad
  // achter de voorpagina langskomen.
  const p = klem(((t % 11000) - 9000) / 1700);
  if (p <= 0 || p >= 1) return;
  const zacht = p * p * (3 - 2 * p);
  const rand = x - Math.cos(zacht * Math.PI) * 19; // van zijn rechterhand naar zijn linker
  const op = Math.sin(zacht * Math.PI) * 7.4;
  const slap = Math.sin(zacht * Math.PI * 2) * 2.4; // het papier loopt een beetje achter
  const blad = (dy) => { c.moveTo(x, -29.6 + dy); c.quadraticCurveTo((x + rand) / 2 - slap, -31.4 - op * 0.72 + dy, rand, -31 - op + dy); };
  c.save();
  c.beginPath();
  c.moveTo(x - 26, -60); c.lineTo(x + 26, -60); c.lineTo(x + 20, -31.5); c.lineTo(x, -30.1); c.lineTo(x - 20, -31.5);
  c.closePath();
  c.clip();
  vlak(KLEUR.papierDonker, () => { blad(0); c.lineTo(rand, -8); c.lineTo(x, -7.6); });
  c.strokeStyle = "rgba(42,44,54,0.3)";
  c.lineWidth = 0.5;
  for (let i = 1; i < 5; i++) { c.beginPath(); blad(i * 1.9); c.stroke(); }
  c.strokeStyle = "rgba(255,255,255,0.75)";
  c.lineWidth = 0.4;
  c.beginPath(); blad(0.1); c.stroke();
  c.restore();
}
