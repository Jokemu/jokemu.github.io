// De schacht van de mol: hier gaat het naar beneden. Op het bord staat hoe diep hij al is.

export const SCHACHT = { breed: 54, hoog: 70 };

export function schacht(p, meters) {
  const { c } = p;
  // Hoop aarde naast het gat
  p.vorm("#7a5a44", (q) => { q.moveTo(-2, 0); q.quadraticCurveTo(4, -12, 14, -11); q.quadraticCurveTo(22, -10, 25, 0); q.closePath(); }, { diep: 0.9 });
  for (const [x, y, m] of [[6, -5, 1.4], [13, -8, 1.8], [18, -4, 1.2]]) p.bol("#957258", x, y, m, { diep: 0.3 });
  // Donkere opening met planken eromheen
  p.blok("#1d1418", 16, -13, 26, 13, { diep: 0.2, rand: 0 });
  for (const x of [13, 41]) p.blok("#9a6f46", x, -52, 4, 52, { diep: 1 });
  p.blok("#8a6140", 11, -14.6, 36, 3.6, { diep: 0.8 });
  // Haspel met touw en een emmer
  p.lijn("#7a4e2f", 3.4, [[14, -42], [45, -42]], { diep: 0.6 });
  p.lijn("#c9b48c", 3, [[24, -42], [34, -42]]);
  p.lijn("#4a4d55", 1.4, [[45, -42], [49, -42], [49, -36], [52, -36]], { diep: 0.3 });
  p.lijn("#c9b48c", 0.7, [[29, -41], [29, -22]]);
  p.vorm("#8b9299", (q) => { q.moveTo(24.6, -22); q.lineTo(33.4, -22); q.lineTo(32, -13); q.lineTo(26, -13); q.closePath(); }, { diep: 0.7 });
  // Afdak
  p.veel("#2f5d57", [[7, -50], [29, -64], [51, -50], [51, -46.6], [29, -60], [7, -46.6]], { diep: 1.1 });
  // Bordje met de diepte
  c.save();
  c.translate(3, -26);
  c.rotate(-0.06);
  p.blok("#8a6442", 7, 0, 2, 26, { diep: 0.4 });
  p.blok("#f0d24c", -3, -11, 21, 12, { rond: 0.8, diep: 0.7 });
  p.tekst(`${meters} m`, 7.6, -2, { maat: 8, kleur: "#3a2a20", dik: 800, breed: 18 });
  c.restore();
  // Zijn reservehelm hangt aan de paal
  p.vorm("#efb52f", (q) => { q.moveTo(38, -26); q.quadraticCurveTo(38.6, -33, 43.4, -33); q.quadraticCurveTo(48, -33, 48.6, -26); q.closePath(); }, { diep: 0.7 });
  p.blok("#cf9620", 36.6, -26.8, 13.4, 1.8, { rond: 0.8, diep: 0.3 });
  p.sneeuw([[7, -50], [29, -64]], 3);
  p.sneeuw([[29, -64], [51, -50]], 3);
}
