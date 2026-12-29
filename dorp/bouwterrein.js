// Het bouwterrein: alle plannen zonder datum bij elkaar, met hun namen op één groot bord. Krijgt een plan een datum of een
// seizoen, dan verhuist het naar een eigen bouwplaats (bouwplaats in gebouwen.js). Zo wordt het dorp niet eindeloos lang.

import { toeval } from "./papier.js?v=3";

const REGELS = 7; // zoveel past er op het bord
const BORD = { x: 62, breed: 116, onder: 24, regel: 9.8 };

/** Wat er op het bord staat: de eerste plannen, en hoeveel er dan nog zijn. */
function opHetBord(namen) {
  if (namen.length <= REGELS) return namen;
  return [...namen.slice(0, REGELS - 1), `en nog ${namen.length - REGELS + 1}`];
}
const bordHoog = (aantal) => 22 + aantal * BORD.regel;

export const terreinMaat = (namen) => ({ breed: 262, hoog: Math.max(84, BORD.onder + bordHoog(opHetBord(namen).length) + 6) });

/** Een bouwkeet met een trapje en een raam waar licht brandt. */
function keet(p) {
  for (const x of [6, 44]) p.blok("#6d6a66", x, -5, 7, 5, { diep: 0.4 });
  p.blok("#d9862f", 2, -40, 54, 35, { diep: 1.2 });
  for (let x = 7; x < 54; x += 5) p.lijn("rgba(90, 45, 10, 0.25)", 0.7, [[x, -39], [x, -6]]);
  p.blok("#f4ead6", 0, -43, 58, 4.4, { diep: 0.8 });
  p.blok("#7a4a1e", 8, -33, 14, 28, { diep: 0.5 });
  p.bol("#f0d38a", 19, -19, 0.9, { diep: 0, rand: 0 });
  p.raam(30, -32, 19, 13, { kolommen: 2, rijen: 1 });
  p.blok("#8b8781", 6, -3, 18, 3, { diep: 0.5 });
  p.sneeuw([[1, -43], [57, -43]], 4);
}

/** Een graafmachientje dat even stilstaat. */
function graver(p, x) {
  const geel = "#e9b230";
  p.vorm("#2e3036", (c) => c.roundRect(x + 2, -9, 36, 9, 4.5), { diep: 0.8 });
  for (let i = 0; i < 4; i++) p.bol("#83868e", x + 7.4 + i * 8.6, -4.5, 2.6, { diep: 0.2, rand: 0.2 });
  p.blok(geel, x + 4, -20, 31, 10, { rond: 2, diep: 0.9 });
  p.blok(geel, x + 6, -37, 17, 18, { rond: 2, diep: 0.8 });
  p.blok("#9cc4d2", x + 8.4, -34.4, 11.6, 10, { rond: 1, diep: 0.2 });
  p.lijn(geel, 4.2, [[x + 28, -18], [x + 45, -41], [x + 60, -25]], { diep: 0.9 });
  p.lijn("rgba(110, 74, 10, 0.4)", 0.8, [[x + 30, -19], [x + 45, -39.4]]);
  p.bol("#4a4d55", x + 45, -41, 1.8, { diep: 0.2 }); p.bol("#4a4d55", x + 60, -25, 1.6, { diep: 0.2 });
  p.vorm("#4a4d55", (c) => { c.moveTo(x + 55, -25); c.lineTo(x + 65, -25); c.lineTo(x + 63.4, -13.6); c.lineTo(x + 58, -11); c.lineTo(x + 53.6, -15); c.closePath(); }, { diep: 0.7 });
  p.sneeuw([[x + 7, -37], [x + 22, -37]], 3);
}

export function bouwterrein(p, namen) {
  const { breed } = terreinMaat(namen);
  const r = toeval("terrein");
  // Omgewoelde grond en een hoop zand
  p.vorm("#b79a70", (c) => { c.moveTo(0, 0); c.quadraticCurveTo(30, -6, 90, -4.6); c.quadraticCurveTo(180, -7, breed, 0); c.closePath(); }, { diep: 0.6 });
  keet(p);
  p.vorm("#cdb585", (c) => { c.moveTo(168, -1); c.quadraticCurveTo(178, -7, 186, -17); c.quadraticCurveTo(193, -23, 199, -16); c.quadraticCurveTo(207, -6, 216, -1); c.closePath(); }, { diep: 0.8 });
  graver(p, 192);

  // Het bord met alle namen
  const regels = opHetBord(namen);
  const [h, boven] = [bordHoog(regels.length), -BORD.onder - bordHoog(regels.length)];
  for (const x of [BORD.x + 10, BORD.x + BORD.breed - 13]) p.blok("#7a5a3a", x, boven + 6, 3.4, -boven - 6, { diep: 0.7 });
  p.blok("#fbf7ec", BORD.x, boven, BORD.breed, h, { diep: 1.3, rond: 1.5 });
  p.blok("#1f5aa6", BORD.x, boven, BORD.breed, 14, { diep: 0, rand: 0.2, rond: 1.5 });
  p.tekst("Hier komt nog", BORD.x + BORD.breed / 2, boven + 10.2, { maat: 8.6, dik: 600 });
  regels.forEach((regel, i) => {
    const rest = i === REGELS - 1 && namen.length > REGELS;
    p.tekst(regel, BORD.x + BORD.breed / 2, boven + 24.4 + i * BORD.regel, { maat: 8, kleur: rest ? "#5d6675" : "#1d2433", dik: rest ? 600 : 800, breed: BORD.breed - 10 });
  });
  p.sneeuw([[BORD.x + 1, boven], [BORD.x + BORD.breed - 1, boven]], 4);

  // Paaltjes met rood-wit lint ervoor, en wat gras
  const palen = [60, 88, 116, 144, 172];
  for (const x of palen) p.blok("#c79a5c", x, -14, 2.6, 14, { diep: 0.6 });
  for (let i = 0; i < palen.length - 1; i++) {
    const [a, b] = [palen[i] + 1.3, palen[i + 1] + 1.3];
    const op = (t) => [a + (b - a) * t, -11.4 + 9 * t * (1 - t)];
    for (let k = 0; k < 8; k++) p.lijn(k % 2 ? "#f6f1e6" : "#d0452f", 1.8, [op(k / 8), op((k + 1) / 8)], { rond: false });
  }
  for (const x of [64, 98, 133, 158, 222, 246]) for (let k = 0; k < 3; k++) p.vorm("#7d9a55", (c) => { const q = x + k * 3; c.moveTo(q, 0); c.lineTo(q + 1.4, -4 - r() * 4); c.lineTo(q + 3, 0); }, { diep: 0.4 });
}
