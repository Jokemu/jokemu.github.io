// Alles wat er in het dorp kwijtraakt, en waar het ligt.
//
// Elke zondag raakt er één ding kwijt. Het ligt een week lang ergens op de site (PLEKKEN), en wie het vindt brengt het
// naar het loket. Beide lijsten gaan op volgorde rond, dus iedereen zoekt in dezelfde week hetzelfde ding op dezelfde plek.
//
// Een ding toevoegen? Zet het onderaan bij DINGEN. `teken` tekent het op de grond (y = 0), van x = 0 tot `breed`.
// `kort` is voor de kop in de krant, als het eerste woord van de naam daar gek staat.

const ROND = Math.PI * 2;

export const DINGEN = [
  {
    naam: "Een tuba", breed: 34, hoog: 38, zegt: "Hij was nog warm.",
    teken: (p) => {
      p.lijn("#b98624", 3.4, [[24, -4], [29, -10], [29, -22]], { diep: 0.6, rond: true });
      p.vorm("#d9a53a", (c) => { c.ellipse(14, -10, 12, 9.4, 0, 0, ROND); c.ellipse(14, -10, 6.6, 4.4, 0, 0, ROND, true); }, { diep: 0.9 });
      p.vorm("#e6b84e", (c) => { c.moveTo(3, -12); c.lineTo(4, -25); c.quadraticCurveTo(3.4, -31, -1, -35); c.lineTo(17, -35); c.quadraticCurveTo(11.6, -31, 11.4, -25); c.lineTo(10, -14); c.closePath(); }, { diep: 0.9 });
      p.vorm("#8a5f16", (c) => c.ellipse(8, -35, 9.4, 2.6, 0, 0, ROND), { diep: 0.4 });
      for (const x of [14, 18, 22]) { p.blok("#f0cf7a", x, -23, 2.4, 9, { rond: 1, diep: 0.4 }); p.bol("#fbf3da", x + 1.2, -23.6, 1.5, { diep: 0.3 }); }
      p.lijn("#d9a53a", 2, [[29, -22], [25, -26], [21, -26]], { diep: 0.5, rond: true });
      p.bol("#f0cf7a", 20.4, -26, 1.9, { diep: 0.4 });
    },
  },
  {
    naam: "Een kunstgebit", breed: 24, hoog: 30, zegt: "Het lachte toen het binnenkwam. Ik niet.",
    teken: (p) => {
      p.vorm("#a9cbd6", (c) => { c.moveTo(1, -28); c.lineTo(23, -28); c.lineTo(20.6, 0); c.lineTo(3.4, 0); c.closePath(); }, { diep: 0.9 });
      p.vorm("#cfe4ea", (c) => { c.moveTo(2, -22); c.lineTo(22, -22); c.lineTo(20.2, -1.6); c.lineTo(3.8, -1.6); c.closePath(); }, { diep: 0.2, rand: 0 });
      p.vorm("#e08a8a", (c) => { c.moveTo(5, -11); c.quadraticCurveTo(12, -20, 19, -11); c.quadraticCurveTo(12, -2, 5, -11); }, { diep: 0.6 });
      for (let i = 0; i < 5; i++) { p.blok("#fdfaf0", 6.4 + i * 2.35, -13.6, 2.1, 3, { rond: 0.7, diep: 0.2, rand: 0 }); p.blok("#fdfaf0", 6.4 + i * 2.35, -10, 2.1, 2.8, { rond: 0.7, diep: 0.2, rand: 0 }); }
      for (const [x, y, r] of [[8, -18, 1], [16.4, -19.6, 0.8], [18, -5, 0.9]]) p.bol("#f4fbfc", x, y, r, { diep: 0, rand: 0 });
      p.blok("rgba(255,255,255,0.55)", 4.6, -26, 1.8, 20, { rond: 0.9, diep: 0, rand: 0 });
    },
  },
  {
    naam: "Een sleutel van een halve meter", breed: 46, hoog: 18, zegt: "Nu zoeken we nog een deur.",
    teken: (p) => {
      p.vorm("#7d6a4e", (c) => { c.arc(9, -8.6, 8.4, 0, ROND); c.arc(9, -8.6, 4.2, 0, ROND, true); }, { diep: 0.9 });
      p.blok("#8b7757", 16.6, -10.6, 28, 4, { rond: 1, diep: 0.8 });
      for (const [x, h] of [[33, 7], [38, 5], [42, 8]]) p.blok("#7d6a4e", x, -7, 3, h - 0.6, { diep: 0.5 });
      p.blok("#a28d6b", 18.4, -12, 3, 6.8, { rond: 1, diep: 0.5 });
    },
  },
  {
    naam: "Een opblaasflamingo", breed: 38, hoog: 38, zegt: "Hij loopt langzaam leeg. Dat herken ik.",
    teken: (p) => {
      p.vorm("#ef8fa6", (c) => { c.ellipse(20, -7, 18, 7.4, 0, 0, ROND); }, { diep: 1 });
      p.vorm("#d8718c", (c) => c.ellipse(21, -9, 9.4, 2.8, 0, 0, ROND), { diep: 0.3 });
      p.lijn("#ef8fa6", 5.4, [[8, -9], [5.4, -17], [10, -24], [8.6, -31]], { diep: 0.9, rond: true });
      p.bol("#ef8fa6", 9.4, -32, 4.6, { diep: 0.8 });
      p.vorm("#fbf3e4", (c) => { c.moveTo(12.6, -34); c.quadraticCurveTo(18, -33, 17.4, -28.4); c.lineTo(12, -30); c.closePath(); }, { diep: 0.4 });
      p.vorm("#2d2b30", (c) => { c.moveTo(16.4, -32); c.quadraticCurveTo(18.6, -30, 17.2, -26.6); c.lineTo(15, -29.4); c.closePath(); }, { diep: 0.2, rand: 0 });
      p.bol("#2d2b30", 10.4, -33, 0.9, { diep: 0, rand: 0 });
      p.vorm("#f7b3c2", (c) => { c.moveTo(31, -11); c.quadraticCurveTo(38, -18, 37.4, -22); c.quadraticCurveTo(29, -20, 26, -12); c.closePath(); }, { diep: 0.6 });
    },
  },
  {
    naam: "Een taart met één hap eruit", breed: 38, hoog: 28, zegt: "Dat heb ik niet gedaan.",
    teken: (p) => {
      p.vorm("#f4f1ea", (c) => c.ellipse(19, -1.6, 19, 2.6, 0, 0, ROND), { diep: 0.6 });
      p.blok("#c98f56", 4, -15, 30, 13, { rond: 1.4, diep: 0.8 });
      p.blok("#fbe9dc", 4, -10, 30, 2.4, { diep: 0.2, rand: 0 });
      p.vorm("#f6d9de", (c) => { c.moveTo(3, -18); c.lineTo(35, -18); c.lineTo(35, -12); for (let i = 0; i < 6; i++) c.arc(32.4 - i * 5.3, -12, 2.65, 0, Math.PI); c.closePath(); }, { diep: 0.6 });
      for (const x of [9, 19, 29]) { p.bol("#fffaf4", x, -19.4, 2.7, { diep: 0.4 }); p.bol("#b8323c", x, -22.4, 2.1, { diep: 0.4 }); }
      p.vorm("#e9c79a", (c) => { c.moveTo(35.4, -19); c.arc(33.4, -16.4, 3, 4.6, 1.8, true); c.arc(33, -11, 3, 4.6, 1.8, true); c.arc(33.6, -5.8, 2.6, 4.6, 1.6, true); c.lineTo(35.4, -3); c.closePath(); }, { diep: 0.2, rand: 0 });
    },
  },
  {
    naam: "Een cactus met een muts", breed: 26, hoog: 40, zegt: "Hij heeft het koud, zegt hij.",
    teken: (p) => {
      p.vorm("#b96d47", (c) => { c.moveTo(5, -11); c.lineTo(21, -11); c.lineTo(19, 0); c.lineTo(7, 0); c.closePath(); }, { diep: 0.8 });
      p.blok("#c97e56", 4, -13, 18, 3.4, { diep: 0.5 });
      p.lijn("#4f8259", 4.4, [[14, -17], [21.6, -17], [21.6, -23]], { diep: 0.7, rond: true });
      p.lijn("#4f8259", 4.4, [[12, -20], [4.4, -20], [4.4, -25]], { diep: 0.7, rond: true });
      p.blok("#5c9466", 8, -31, 10, 19, { rond: 5, diep: 0.9 });
      p.c.strokeStyle = "rgba(255,255,255,0.65)"; p.c.lineWidth = 0.45;
      for (const [x, y] of [[10.4, -24], [13, -21], [15.4, -25], [11, -17], [15.6, -16.6], [21.6, -20], [4.4, -22.6]]) { p.c.beginPath(); p.c.moveTo(x - 0.9, y - 0.7); p.c.lineTo(x + 0.9, y + 0.7); p.c.moveTo(x + 0.9, y - 0.7); p.c.lineTo(x - 0.9, y + 0.7); p.c.stroke(); }
      p.vorm("#c23a2d", (c) => { c.moveTo(6.6, -28); c.quadraticCurveTo(7, -37, 13, -37); c.quadraticCurveTo(19, -37, 19.4, -28); c.closePath(); }, { diep: 0.7 });
      p.blok("#f5f0e4", 6, -30, 14, 3.6, { rond: 1.6, diep: 0.5 });
      p.bol("#f5f0e4", 13, -37.4, 2.3, { diep: 0.5 });
    },
  },
  {
    naam: "Een beker voor de tweede plaats", breed: 30, hoog: 36, zegt: "Bijna goed.",
    teken: (p) => {
      p.blok("#3c2f2a", 7, -7, 16, 7, { diep: 0.8 });
      p.blok("#e9e4d6", 10, -5.4, 10, 3.6, { diep: 0.1, rand: 0 });
      p.vorm("#c5ccd2", (c) => { c.moveTo(11, -7); c.quadraticCurveTo(14, -9, 13.6, -14); c.lineTo(16.4, -14); c.quadraticCurveTo(16, -9, 19, -7); c.closePath(); }, { diep: 0.5 });
      p.vorm("#a7b0b8", (c) => { c.ellipse(5.4, -25, 5, 5.6, 0, 0, ROND); c.ellipse(5.6, -25, 2.8, 3.4, 0, 0, ROND, true); }, { diep: 0.5 });
      p.vorm("#a7b0b8", (c) => { c.ellipse(24.6, -25, 5, 5.6, 0, 0, ROND); c.ellipse(24.4, -25, 2.8, 3.4, 0, 0, ROND, true); }, { diep: 0.5 });
      p.vorm("#d5dbe0", (c) => { c.moveTo(5.4, -34); c.lineTo(24.6, -34); c.quadraticCurveTo(24, -16, 15, -13); c.quadraticCurveTo(6, -16, 5.4, -34); }, { diep: 0.9 });
      p.vorm("#8d979f", (c) => c.ellipse(15, -34, 9.6, 1.8, 0, 0, ROND), { diep: 0.3 });
      p.tekst("2", 15, -21.4, { maat: 10, kleur: "#5b6670", dik: 800 });
    },
  },
  {
    naam: "Een paraplu die binnenstebuiten zit", breed: 38, hoog: 40, zegt: "Doet precies het omgekeerde.",
    teken: (p) => {
      p.lijn("#6b4a33", 1.8, [[19, -24], [19, -5]], { diep: 0.5 });
      p.lijn("#6b4a33", 2.2, [[19, -5], [20, -2], [23, -1.6], [24.6, -4.4]], { diep: 0.5, rond: true });
      p.vorm("#2c4f8c", (c) => { c.moveTo(19, -20); c.quadraticCurveTo(5, -22, 1, -38); c.quadraticCurveTo(7, -33, 10, -34.6); c.quadraticCurveTo(14.6, -30, 19, -33); c.quadraticCurveTo(23.4, -30, 28, -34.6); c.quadraticCurveTo(31, -33, 37, -38); c.quadraticCurveTo(33, -22, 19, -20); }, { diep: 0.9 });
      p.vorm("#4470b4", (c) => { c.moveTo(19, -20); c.quadraticCurveTo(12, -24, 10, -34.6); c.quadraticCurveTo(14.6, -30, 19, -33); c.closePath(); }, { diep: 0.3, rand: 0 });
      p.vorm("#4470b4", (c) => { c.moveTo(19, -20); c.quadraticCurveTo(31, -23, 37, -38); c.quadraticCurveTo(31, -33, 28, -34.6); c.quadraticCurveTo(26, -24, 19, -20); }, { diep: 0.3, rand: 0 });
      p.bol("#e9e4d6", 19, -19.6, 1.3, { diep: 0.3 });
    },
  },
  {
    naam: "Een tuinkabouter", breed: 24, hoog: 40, zegt: "Hij zegt dat hij hier werkt.",
    teken: (p) => {
      p.vorm("#3d3029", (c) => { c.ellipse(7.6, -1.8, 5, 2.2, 0, 0, ROND); c.ellipse(16.4, -1.8, 5, 2.2, 0, 0, ROND); }, { diep: 0.5 });
      p.vorm("#3f6ea5", (c) => { c.moveTo(4, -3); c.quadraticCurveTo(2.6, -17, 8, -20); c.lineTo(16, -20); c.quadraticCurveTo(21.4, -17, 20, -3); c.closePath(); }, { diep: 0.9 });
      p.blok("#3d3029", 3.6, -9.4, 16.8, 2.8, { diep: 0.3 });
      p.blok("#d9a53a", 10.2, -10, 3.6, 4, { diep: 0.3 });
      p.bol("#eab793", 12, -21.6, 5.2, { diep: 0.5 });
      p.vorm("#f5f0e4", (c) => { c.moveTo(6.4, -22); c.quadraticCurveTo(12, -18.4, 17.6, -22); c.quadraticCurveTo(17.4, -12.6, 12, -10.6); c.quadraticCurveTo(6.6, -12.6, 6.4, -22); }, { diep: 0.7 });
      p.bol("#dd9a78", 12, -21, 1.7, { diep: 0.3, rand: 0 });
      for (const x of [9.6, 14.4]) p.bol("#2d2b30", x, -23.6, 0.75, { diep: 0, rand: 0 });
      p.vorm("#c23a2d", (c) => { c.moveTo(5.4, -25); c.quadraticCurveTo(9, -36, 15, -39.6); c.quadraticCurveTo(16, -31, 18.6, -25); c.quadraticCurveTo(12, -27.4, 5.4, -25); }, { diep: 0.8 });
    },
  },
  {
    naam: "Een houten eend op wielen", kort: "eend", breed: 38, hoog: 30, zegt: "Kwam uit zichzelf naar binnen gerold.",
    teken: (p) => {
      p.lijn("#8d7a5c", 0.8, [[34, -5], [38, -2], [36, 0]], { diep: 0.2 });
      p.blok("#a8794a", 5, -6.6, 28, 3, { rond: 1, diep: 0.6 });
      p.vorm("#e2b13c", (c) => { c.moveTo(4, -15); c.quadraticCurveTo(12, -12, 18, -14); c.quadraticCurveTo(16.4, -19, 18, -23); c.quadraticCurveTo(21, -29.6, 27, -28); c.quadraticCurveTo(32.6, -26, 31, -20); c.quadraticCurveTo(33, -8, 22, -6.8); c.lineTo(12, -6.8); c.quadraticCurveTo(5, -8, 4, -15); }, { diep: 1 });
      p.vorm("#c4932a", (c) => { c.moveTo(12, -13.4); c.quadraticCurveTo(20, -15.6, 24, -12); c.quadraticCurveTo(20, -8, 14, -9); c.closePath(); }, { diep: 0.5 });
      p.vorm("#c8562f", (c) => { c.moveTo(30.4, -24.4); c.lineTo(37, -22.6); c.lineTo(30.6, -20.6); c.closePath(); }, { diep: 0.4 });
      p.bol("#2d2b30", 26.6, -24.4, 1.1, { diep: 0, rand: 0 });
      for (const x of [10.4, 27.6]) { p.bol("#b03a2e", x, -3.6, 3.6, { diep: 0.7 }); p.bol("#f3e3c0", x, -3.6, 1.2, { diep: 0.2, rand: 0 }); }
    },
  },
  {
    naam: "Een telefoon zonder snoer", breed: 32, hoog: 26, zegt: "Er is net gebeld. Het was voor u.",
    teken: (p) => {
      p.vorm("#2f5a4c", (c) => { c.moveTo(3, 0); c.quadraticCurveTo(4, -10, 9.6, -15); c.lineTo(22.4, -15); c.quadraticCurveTo(28, -10, 29, 0); c.closePath(); }, { diep: 0.9 });
      p.bol("#f2ead4", 16, -7, 5.8, { diep: 0.5 });
      for (let i = 0; i < 9; i++) { const h = 0.7 + i * 0.6; p.bol("#4c5a55", 16 + Math.cos(h) * 4, -7 + Math.sin(h) * 4, 0.85, { diep: 0, rand: 0 }); }
      p.bol("#2f5a4c", 16, -7, 1.9, { diep: 0.2, rand: 0 });
      for (const x of [9, 21]) p.blok("#24463b", x, -18, 2.4, 4, { diep: 0.3 });
      p.vorm("#397060", (c) => { c.moveTo(1, -15); c.quadraticCurveTo(0.6, -24, 9, -24); c.lineTo(23, -24); c.quadraticCurveTo(31.4, -24, 31, -15); c.lineTo(24, -15.6); c.quadraticCurveTo(24, -19.6, 21, -19.6); c.lineTo(11, -19.6); c.quadraticCurveTo(8, -19.6, 8, -15.6); c.closePath(); }, { diep: 0.8 });
    },
  },
  {
    naam: "Een kaas op wieltjes", breed: 34, hoog: 26, zegt: "Op de vlucht, denk ik.",
    teken: (p) => {
      p.vorm("#eebb3e", (c) => { c.moveTo(1, -8); c.lineTo(31, -24); c.quadraticCurveTo(34, -18, 33, -8); c.closePath(); }, { diep: 0.8 });
      p.blok("#f5cc5c", 1, -12.6, 32, 9, { rond: 0.6, diep: 0.8 });
      for (const [x, y, r] of [[8, -8.4, 2], [15.4, -6.6, 1.4], [23, -9, 2.4], [29.4, -6.4, 1.3], [22, -16, 1.6], [28.4, -18, 1.3]]) p.bol("#d79b26", x, y, r, { diep: 0, rand: 0 });
      p.blok("#c8562f", 31, -23, 2.2, 19.6, { diep: 0.3 });
      for (const x of [7, 26]) { p.bol("#4a4f57", x, -2.4, 2.5, { diep: 0.6 }); p.bol("#c5ccd2", x, -2.4, 0.9, { diep: 0, rand: 0 }); }
    },
  },
  {
    naam: "Een verkeerspion", breed: 26, hoog: 34, zegt: "Ergens is nu een gat in de weg waar niemand van weet.",
    teken: (p) => {
      p.blok("#c94f20", 0, -4, 26, 4, { rond: 1, diep: 0.8 });
      p.vorm("#e2622c", (c) => { c.moveTo(4.4, -4); c.lineTo(11, -32); c.quadraticCurveTo(13, -34, 15, -32); c.lineTo(21.6, -4); c.closePath(); }, { diep: 0.9 });
      p.vorm("#f8f4ea", (c) => { c.moveTo(6.8, -14); c.lineTo(8.5, -21); c.lineTo(17.5, -21); c.lineTo(19.2, -14); c.closePath(); }, { diep: 0.3 });
      p.vorm("#f8f4ea", (c) => { c.moveTo(9.6, -26); c.lineTo(10.4, -29.4); c.lineTo(15.6, -29.4); c.lineTo(16.4, -26); c.closePath(); }, { diep: 0.3 });
    },
  },
  {
    naam: "Een theepot met twee tuiten", breed: 42, hoog: 30, zegt: "Voor wie haast heeft.",
    teken: (p) => {
      p.vorm("#5d86b8", (c) => { c.moveTo(10, -9); c.quadraticCurveTo(4, -11, 1, -20); c.lineTo(5, -21); c.quadraticCurveTo(8, -15, 12, -16); c.closePath(); }, { diep: 0.7 });
      p.vorm("#5d86b8", (c) => { c.moveTo(32, -9); c.quadraticCurveTo(38, -11, 41, -20); c.lineTo(37, -21); c.quadraticCurveTo(34, -15, 30, -16); c.closePath(); }, { diep: 0.7 });
      p.vorm("#fdfcf8", (c) => c.ellipse(21, -11, 13, 11, 0, 0, ROND), { diep: 1 });
      p.vorm("#fdfcf8", (c) => { c.moveTo(13, -20.4); c.quadraticCurveTo(21, -27, 29, -20.4); c.closePath(); }, { diep: 0.6 });
      p.bol("#1f5aa6", 21, -26, 2, { diep: 0.4 });
      p.lijn("#1f5aa6", 0.7, [[9.4, -16.6], [32.6, -16.6]]);
      for (let i = 0; i < 5; i++) { const h = (i / 5) * ROND - 1.57; p.bol("#1f5aa6", 21 + Math.cos(h) * 3.2, -9.4 + Math.sin(h) * 3.2, 1.7, { diep: 0, rand: 0 }); }
      p.bol("#fdfcf8", 21, -9.4, 1.4, { diep: 0, rand: 0 });
      p.blok("#e4e0d4", 14, -1.6, 14, 1.6, { diep: 0.3 });
    },
  },
  {
    naam: "Een glazen bol", breed: 28, hoog: 32, zegt: "Hij wist al dat hij hier zou eindigen.",
    teken: (p) => {
      p.vorm("#6d4a34", (c) => { c.moveTo(4, 0); c.quadraticCurveTo(9, -3, 7, -8); c.lineTo(21, -8); c.quadraticCurveTo(19, -3, 24, 0); c.closePath(); }, { diep: 0.8 });
      p.bol("#9a8fc9", 14, -18, 12, { diep: 1 });
      p.vorm("#c4bbe6", (c) => { c.moveTo(4, -15); c.quadraticCurveTo(10, -21, 14, -15); c.quadraticCurveTo(19, -9, 24.4, -14); c.quadraticCurveTo(22, -6.4, 14, -6.4); c.quadraticCurveTo(6, -6.4, 4, -15); }, { diep: 0, rand: 0 });
      p.vorm("rgba(255,255,255,0.75)", (c) => c.ellipse(9.4, -23, 2.8, 4.4, 0.6, 0, ROND), { diep: 0, rand: 0 });
      for (const [x, y] of [[18, -22], [14, -26], [20.6, -17.6]]) p.bol("#fff6d8", x, y, 0.8, { diep: 0, rand: 0 });
    },
  },
  {
    naam: "Een ruimtehelm", breed: 32, hoog: 32, zegt: "Ik ga niet uitzoeken van wie.",
    teken: (p) => {
      p.blok("#c9ced4", 4, -5, 24, 5, { rond: 2, diep: 0.7 });
      p.bol("#f4f4f0", 16, -17, 14, { diep: 1 });
      p.vorm("#2b3a55", (c) => c.roundRect(6, -26, 20, 15, 7), { diep: 0.7 });
      p.vorm("#e0a045", (c) => c.roundRect(7.4, -24.6, 17.2, 12.2, 6), { diep: 0, rand: 0 });
      p.vorm("rgba(255,255,255,0.6)", (c) => { c.moveTo(10, -22); c.quadraticCurveTo(13, -24, 17, -23.4); c.lineTo(13, -15); c.quadraticCurveTo(9.4, -17, 10, -22); }, { diep: 0, rand: 0 });
      p.blok("#c23a2d", 1, -19, 2.8, 6, { rond: 1, diep: 0.4 });
      p.lijn("#8d979f", 1, [[29, -21], [31, -28]], { diep: 0.3 });
      p.bol("#c23a2d", 31, -28.6, 1.3, { diep: 0.3 });
    },
  },
  {
    naam: "Een laars met een plant erin", breed: 30, hoog: 44, zegt: "Ik geef hem geen water. Goed dan.",
    teken: (p) => {
      for (const [x, y, h] of [[8, -38, -0.6], [17, -40, 0.5], [12.6, -43, 0], [4.4, -32, -1.1], [21, -33, 1.1]]) {
        p.lijn("#55794a", 1, [[12, -22], [(12 + x) / 2, (y - 20) / 2], [x, y + 4]], { diep: 0.2, rond: true });
        p.vorm("#74a05c", (c) => c.ellipse(x, y + 2, 2.9, 5, h, 0, ROND), { diep: 0.5 });
      }
      p.vorm("#3e7a5c", (c) => { c.moveTo(5, -24); c.lineTo(19, -24); c.lineTo(18.4, -11); c.quadraticCurveTo(28.4, -10, 29, -3); c.lineTo(5, -3); c.closePath(); }, { diep: 1 });
      p.blok("#2f6049", 4, -25, 16, 4, { rond: 1, diep: 0.5 });
      p.blok("#2a3b34", 4.4, -3, 25, 3, { rond: 1, diep: 0.5 });
    },
  },
  {
    naam: "Een veel te groot bouwsteentje", kort: "bouwsteentje", breed: 40, hoog: 24, zegt: "Al in mijn voet gehad.",
    teken: (p) => {
      for (const x of [4, 13, 22, 31]) p.blok("#b3322b", x, -22, 6, 6, { rond: 1, diep: 0.6 });
      p.blok("#c93b32", 0, -18, 40, 18, { rond: 1, diep: 1 });
      p.blok("rgba(255,255,255,0.16)", 1.4, -17, 37, 2.6, { diep: 0, rand: 0 });
    },
  },
  {
    naam: "Het laatste stukje van een puzzel", kort: "puzzelstukje", breed: 28, hoog: 30, zegt: "Iemand is nu heel boos.",
    teken: (p) => {
      p.vorm("#7fa9c4", (c) => {
        c.moveTo(3, -22); c.lineTo(9, -22); c.bezierCurveTo(7, -31, 18, -31, 16, -22); c.lineTo(22, -22);
        c.lineTo(22, -15); c.bezierCurveTo(30, -17.4, 30, -6, 22, -8); c.lineTo(22, -1); c.lineTo(3, -1);
        c.lineTo(3, -7.6); c.bezierCurveTo(10, -5.4, 10, -17, 3, -15); c.closePath();
      }, { diep: 1.1 });
      p.vorm("#f3e9cf", (c) => { c.moveTo(3, -1); c.lineTo(3, -7); c.quadraticCurveTo(12, -12, 22, -7.6); c.lineTo(22, -1); c.closePath(); }, { diep: 0, rand: 0 });
      p.vorm("#a8584a", (c) => { c.moveTo(12.4, -9); c.lineTo(12.4, -15); c.lineTo(15.4, -18.4); c.lineTo(18.4, -15); c.lineTo(18.4, -8.4); c.closePath(); }, { diep: 0.3 });
    },
  },
  {
    naam: "Een hoge hoed", breed: 34, hoog: 30, zegt: "Er zit geen konijn in. Ik heb gekeken.",
    teken: (p) => {
      p.vorm("#3a2d3f", (c) => { c.moveTo(8, -4); c.quadraticCurveTo(9.4, -16, 6.4, -28); c.lineTo(27.6, -28); c.quadraticCurveTo(24.6, -16, 26, -4); c.closePath(); }, { diep: 1 });
      p.vorm("#4d3d53", (c) => c.ellipse(17, -28, 10.6, 1.8, 0, 0, ROND), { diep: 0.3 });
      p.vorm("#3a2d3f", (c) => { c.moveTo(0, -5); c.quadraticCurveTo(17, -1, 34, -5); c.quadraticCurveTo(31, 0, 17, 0); c.quadraticCurveTo(3, 0, 0, -5); }, { diep: 0.8 });
      p.vorm("#2f7d7a", (c) => { c.moveTo(8, -4.6); c.lineTo(8.6, -10.6); c.quadraticCurveTo(17, -8.6, 25.4, -10.6); c.lineTo(26, -4.6); c.quadraticCurveTo(17, -2.6, 8, -4.6); }, { diep: 0.4 });
    },
  },
  {
    naam: "Een snor", breed: 34, hoog: 20, zegt: "Geknipt en geschoren. Wie loopt er nu kaal rond?",
    teken: (p) => {
      p.vorm("#8c2f3a", (c) => { c.moveTo(2, -2); c.quadraticCurveTo(-1, -5, 2, -10); c.quadraticCurveTo(17, -13, 32, -10); c.quadraticCurveTo(35, -5, 32, -2); c.quadraticCurveTo(17, 1.6, 2, -2); }, { diep: 1 });
      for (const [x, y] of [[2, -2], [2, -10], [32, -2], [32, -10]]) p.bol("#d9a53a", x, y, 1.6, { diep: 0.4 });
      p.vorm("#4a2f22", (c) => { c.moveTo(17, -12); c.quadraticCurveTo(11, -16.6, 7.4, -11); c.quadraticCurveTo(5.6, -8.6, 3.4, -11.4); c.quadraticCurveTo(5, -4.4, 11, -6); c.quadraticCurveTo(15.6, -6.6, 17, -9); c.quadraticCurveTo(18.4, -6.6, 23, -6); c.quadraticCurveTo(29, -4.4, 30.6, -11.4); c.quadraticCurveTo(28.4, -8.6, 26.6, -11); c.quadraticCurveTo(23, -16.6, 17, -12); }, { diep: 0.7 });
    },
  },
  {
    naam: "Een koekoeksklok zonder koekoek", breed: 30, hoog: 42, zegt: "Eindelijk stil hier.",
    teken: (p) => {
      p.lijn("#8d7a5c", 0.7, [[11, -10], [11, -3]]); p.lijn("#8d7a5c", 0.7, [[19, -10], [19, -6]]);
      p.vorm("#7b5a34", (c) => { c.ellipse(11, -2.6, 1.7, 2.6, 0, 0, ROND); c.ellipse(19, -5.4, 1.7, 2.6, 0, 0, ROND); }, { diep: 0.4 });
      p.blok("#7a4f31", 5, -31, 20, 21, { diep: 0.9 });
      p.vorm("#4f7a45", (c) => { c.moveTo(0, -28); c.lineTo(15, -41); c.lineTo(30, -28); c.lineTo(27, -25.4); c.lineTo(15, -35.6); c.lineTo(3, -25.4); c.closePath(); }, { diep: 0.9 });
      p.blok("#2f2119", 12, -32, 6, 5.6, { diep: 0.2, rand: 0 });
      p.lijn("#c5ccd2", 0.8, [[15, -28], [18, -26], [16, -25], [20, -23.6]], { diep: 0.2 });
      p.bol("#f5ecd2", 15, -18, 5.8, { diep: 0.5 });
      p.lijn("#2d2b30", 0.8, [[15, -18], [15, -22]]); p.lijn("#2d2b30", 0.8, [[15, -18], [18, -16.6]]);
    },
  },
  {
    naam: "Eén bowlingkegel", breed: 16, hoog: 38, zegt: "Niet omgevallen. Daar hou ik van.",
    teken: (p) => {
      p.vorm("#fbf8ef", (c) => { c.moveTo(4, 0); c.quadraticCurveTo(-1.4, -12, 5, -21); c.quadraticCurveTo(7, -25, 5, -29); c.quadraticCurveTo(3, -37, 8, -37); c.quadraticCurveTo(13, -37, 11, -29); c.quadraticCurveTo(9, -25, 11, -21); c.quadraticCurveTo(17.4, -12, 12, 0); c.closePath(); }, { diep: 1 });
      p.blok("#c23a2d", 5.4, -26.4, 5.2, 1.6, { diep: 0, rand: 0 });
      p.blok("#c23a2d", 5.2, -23.6, 5.6, 1.6, { diep: 0, rand: 0 });
    },
  },
  {
    naam: "Een houten been", breed: 20, hoog: 36, zegt: "Hij kan niet ver zijn.",
    teken: (p) => {
      p.vorm("#8a5a36", (c) => { c.moveTo(4, -34); c.lineTo(17, -34); c.quadraticCurveTo(17, -22, 13, -18); c.lineTo(12.4, 0); c.lineTo(8.6, 0); c.lineTo(8, -18); c.quadraticCurveTo(4, -22, 4, -34); }, { diep: 1 });
      p.vorm("#5e3d26", (c) => c.ellipse(10.5, -34, 6.6, 1.8, 0, 0, ROND), { diep: 0.3 });
      p.blok("#3c2a1f", 3.6, -29.4, 13.6, 2.4, { diep: 0.4 });
      p.blok("#d9a53a", 9, -30, 3, 3.6, { diep: 0.3 });
      p.blok("#4a4f57", 8.2, -2.6, 4.6, 2.6, { diep: 0.3 });
    },
  },
  {
    naam: "Een pot wind", breed: 24, hoog: 34, zegt: "Niet openmaken. De molenaar heeft er al naar gevraagd.",
    teken: (p) => {
      p.vorm("#c4dde2", (c) => c.roundRect(2, -26, 20, 26, 4), { diep: 1 });
      p.c.strokeStyle = "#fdfefe"; p.c.lineWidth = 1.1; p.c.lineCap = "round";
      for (const y of [-21, -17]) { p.c.beginPath(); p.c.moveTo(5, y); p.c.quadraticCurveTo(12, y - 3, 17, y); p.c.arc(17, y - 1.6, 1.6, 1.4, -2.6, true); p.c.stroke(); }
      p.blok("#fbf6e6", 4.4, -13, 15.2, 8, { diep: 0.4 });
      p.tekst("WIND", 12, -7, { maat: 5.4, kleur: "#2a3b52", dik: 800 });
      p.blok("#c23a2d", 1, -30.6, 22, 5, { rond: 1.4, diep: 0.7 });
      p.blok("rgba(255,255,255,0.6)", 3.6, -24, 1.6, 9, { rond: 0.8, diep: 0, rand: 0 });
    },
  },
  {
    naam: "Een skippybal", breed: 32, hoog: 40, zegt: "Kwam zelf binnen. Drie keer.",
    teken: (p) => {
      p.lijn("#d9642c", 2.8, [[11, -29], [8, -37]], { diep: 0.6, rond: true });
      p.lijn("#d9642c", 2.8, [[21, -29], [24, -37]], { diep: 0.6, rond: true });
      for (const x of [7.6, 24.4]) p.bol("#e8773a", x, -37.4, 1.9, { diep: 0.4 });
      p.bol("#e8773a", 16, -15.6, 15.4, { diep: 1.1 });
      for (const x of [11, 21]) { p.vorm("#fdfaf0", (c) => c.ellipse(x, -19, 2.4, 3.2, 0, 0, ROND), { diep: 0, rand: 0 }); p.bol("#2d2b30", x + 0.5, -18.4, 1.2, { diep: 0, rand: 0 }); }
      p.c.strokeStyle = "#7c2f12"; p.c.lineWidth = 1.2; p.c.beginPath(); p.c.arc(16, -13, 5.4, 0.3, Math.PI - 0.3); p.c.stroke();
    },
  },
];

// `pagina` is de map waar het ligt. Op een gewone pagina komt het in `in`, op de plek van `stijl` (css), op de onderrand
// van `op`, of op de kaart op een van de lege plekken naast de weg (`leeg`: 0 is bovenaan, 1 is onderaan).
// In het dorp zoekt wereld.js er een plek voor: `bij` welk gebouw, en hoe ver ernaast en erboven. Of `onder`: op die
// diepte onder de grond (onder.js).
// `waar` staat op het kaartje, `hint` is wat ze er bij het loket over kwijt wil.
export const PLEKKEN = [
  { pagina: "kip", in: ".weide", stijl: "right: 15%; bottom: 44px", waar: "op het erf", hint: "ergens waar de hele dag gekakeld wordt" },
  { pagina: "dorp", bij: "super", dx: 128, dy: -108, waar: "op het dak van de supermarkt", hint: "hoog en droog, boven het brood" },
  { pagina: "logboek", in: "main", stijl: "position: relative; width: fit-content; margin: 46px 0 104px 9%", waar: "onder het logboek", hint: "ergens waar het naar benzine ruikt" },
  { pagina: "kaart", in: "#spelden", leeg: 0.32, waar: "langs de route", hint: "ergens onderweg, een stukje van het pad af" },
  { pagina: "bord", in: "#bord", stijl: "left: 26px; bottom: calc(env(safe-area-inset-bottom) + 30px)", waar: "onder het prikbord", hint: "ergens tussen kurk en punaises" },
  { pagina: "dorp", bij: "wilg-1", dx: -14, dy: 3, waar: "bij de ingang van het dorp", hint: "helemaal vooraan, waar niemand ooit stopt" },
  { pagina: "quotes", in: "#pagina", stijl: "left: 26px; bottom: 26px", waar: "onder de tegeltjes", hint: "ergens waar de muur praatjes heeft" },
  { pagina: "kip", in: ".nestkant", op: ".raam", waar: "in de vensterbank van de schuur", hint: "in de zon, met uitzicht op iemand die broedt" },
  { pagina: "dorp", bij: "garage", dx: 24, dy: 9, waar: "naast de garage", hint: "vlak bij iemand met zwarte handen" },
  { pagina: "kaart", in: "#spelden", leeg: 0.8, waar: "ver weg op de kaart", hint: "voorbij alles wat al geweest is" },
  { pagina: "dorp", bij: "kerk", dx: 84, dy: 9, waar: "naast de kerk", hint: "binnen gehoorsafstand van de klok" },
  { pagina: "dorp", onder: 2, dx: 60, waar: "op 2 meter, bij de winterslaper", hint: "een stuk dieper dan je denkt, bij iemand die snurkt" },
];

// ---------------------------------------------------------------------------
// Welke week is het?
// ---------------------------------------------------------------------------

const EERSTE = new Date(2026, 11, 27);

/** De zondag van deze week, als "2026-12-27". */
export function weekSleutel(ms = Date.now()) {
  const d = new Date(ms);
  d.setDate(d.getDate() - d.getDay());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Het hoeveelste verloren ding is dit? De allereerste week is 0, daarvoor raakte er niks kwijt. */
export const nummerVan = (sleutel) => Math.round((new Date(`${sleutel}T12:00`) - EERSTE) / (7 * 86400000));

/** Wat er die week kwijt is en waar het ligt: { ding, plek, nummer }, of null. */
export function kwijtIn(sleutel) {
  const nummer = nummerVan(sleutel);
  return nummer >= 0 ? { nummer, ding: DINGEN[nummer % DINGEN.length], plek: PLEKKEN[nummer % PLEKKEN.length] } : null;
}

/** "Een tuba" midden in een zin. */
export const middenin = (naam) => naam[0].toLowerCase() + naam.slice(1);
