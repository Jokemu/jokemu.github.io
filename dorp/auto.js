import { kapnaad } from "./kerstauto.js?v=4";
import { meng } from "./papier.js?v=3";

// ---------------------------------------------------------------------------
// De 924, overgetrokken van een foto recht van opzij. Neus naar rechts, dus je ziet de kant van de tankdop.
// ---------------------------------------------------------------------------

export const AUTO = { breed: 124, hoog: 40 };
export const WIELEN = [[29, -8.9], [103, -8.9]];

export function koets(k) {
  k.moveTo(2, -25);
  k.lineTo(4.4, -27.9);
  k.quadraticCurveTo(16, -28.7, 27, -30);
  k.quadraticCurveTo(30.6, -30.8, 34.8, -37.3);
  k.quadraticCurveTo(43, -38.4, 52.5, -38.3);
  k.quadraticCurveTo(59, -38.2, 62.7, -37);
  k.lineTo(79.5, -26.2);
  k.quadraticCurveTo(85, -26.6, 91.4, -25.6);
  k.quadraticCurveTo(105.4, -23.9, 114.6, -21);
  k.quadraticCurveTo(120, -18.8, 122.8, -15.7);
  k.lineTo(121, -14.6);
  k.lineTo(120.4, -9.4);
  k.lineTo(117.7, -7);
  k.lineTo(91, -7.7);
  k.lineTo(40, -7.8);
  k.lineTo(17.4, -8.5);
  k.lineTo(8.5, -10.8);
  k.lineTo(6.1, -18.7);
  k.lineTo(2, -19);
  k.closePath();
}

/** Lichtmetaal met gekruiste spaken, zwart naafdopje en vier bouten. */
export function wiel(p, x, y) {
  const { c } = p;
  p.bol("#23252a", x, y, 9.6, { diep: 0.5, rand: 0.15 });
  c.strokeStyle = "rgba(255,255,255,0.09)";
  c.lineWidth = 0.5;
  c.beginPath();
  c.arc(x, y, 8, 0, 7);
  c.stroke();
  p.bol("#d6d6d0", x, y, 6.5, { diep: 0.25, rand: 0.4 });
  p.bol("#2a2c30", x, y, 5.75, { diep: 0, rand: 0 });
  c.strokeStyle = "#dedfda";
  c.lineWidth = 0.34;
  c.beginPath();
  for (let i = 0; i < 20; i++) {
    const h = (i / 20) * Math.PI * 2;
    for (const d of [0.55, -0.55]) {
      c.moveTo(x + Math.cos(h) * 2.2, y + Math.sin(h) * 2.2);
      c.lineTo(x + Math.cos(h + d) * 5.85, y + Math.sin(h + d) * 5.85);
    }
  }
  c.stroke();
  p.bol("#c6c7c2", x, y, 2.45, { diep: 0, rand: 0 });
  p.bol("#3a3b3f", x, y, 1.25, { diep: 0, rand: 0 });
  for (let i = 0; i < 4; i++) p.bol("#3a3b3f", x + Math.cos(0.8 + i * 1.571) * 1.85, y + Math.sin(0.8 + i * 1.571) * 1.85, 0.36, { diep: 0, rand: 0 });
}

/**
 * Wat hij op een feestdag aanheeft komt mee: een andere kleur lak en een patroon erop (zie verkleed.js).
 * Met `deel` teken je alleen de schaduw ("onder"), de koets ("boven") of de wielen, voor als hij staat te veren.
 */
export function auto(p, { lak = "#777a82", verf = null, zweef = 0, doppen = null } = {}, deel = null) {
  const { c } = p;
  const zwart = "#1b1d21";
  const wielen = () => {
    for (const [x, y] of WIELEN) wiel(p, x, y);
    doppen?.(p);
  };
  if (deel === "wielen") return wielen();
  // schaduw, uitlaat en de zwarte dorpel
  if (!zweef && deel !== "boven") {
    c.fillStyle = "rgba(15,14,28,0.34)";
    c.beginPath();
    c.ellipse(64, -0.4, 58, 1.7, 0, 0, 7);
    c.fill();
  }
  if (deel === "onder") return;
  p.veel("#4a4540", [[3, -12], [12, -10.4], [18, -9.4], [18, -7.6], [11, -8.6], [3, -10.2]], { diep: 0.4, rand: 0.2 });
  p.veel(zwart, [[16, -9.4], [116, -9], [113, -5.6], [91, -4.7], [40, -4.8], [18, -6.6]], { diep: 0.6, rand: 0.12 });

  // Koets, met de spiegeling van de lucht boven en het donkere stuk onder de vouw
  p.vorm(lak, koets, { diep: 1.2, rand: 0.5 });
  c.save();
  c.beginPath();
  koets(c);
  c.clip();
  verf?.(p);
  const glans = c.createLinearGradient(0, -31, 0, -7.6);
  glans.addColorStop(0, "rgba(168,184,214,0.3)");
  glans.addColorStop(0.36, "rgba(180,194,220,0.38)");
  glans.addColorStop(0.42, "rgba(236,232,236,0.5)");
  glans.addColorStop(0.5, "rgba(228,222,222,0.36)");
  glans.addColorStop(0.64, "rgba(210,206,206,0.12)");
  glans.addColorStop(0.655, "rgba(34,38,38,0.24)");
  glans.addColorStop(1, "rgba(24,28,28,0.44)");
  c.fillStyle = glans;
  c.fillRect(0, -40, 124, 34);
  // de lucht spiegelt ook in de motorkap en het voorscherm
  const kap = c.createLinearGradient(80, 0, 122, 0);
  kap.addColorStop(0, "rgba(160,180,216,0)");
  kap.addColorStop(0.35, "rgba(158,178,214,0.3)");
  kap.addColorStop(1, "rgba(130,156,204,0.42)");
  c.fillStyle = kap;
  c.beginPath();
  c.moveTo(80, -28);
  c.lineTo(126, -28);
  c.lineTo(122.6, -15.2);
  c.quadraticCurveTo(114, -19, 104, -20.4);
  c.quadraticCurveTo(92, -21.4, 80, -21.8);
  c.fill();
  // wielkasten
  c.fillStyle = "#101216";
  for (const [x, y] of WIELEN) {
    c.beginPath();
    c.ellipse(x, y + 0.6, 11.4, 10.8, 0, Math.PI, 0);
    c.lineTo(x + 11.4, 0);
    c.lineTo(x - 11.4, 0);
    c.fill();
  }
  c.restore();

  // Achterruit met zijn zwarte rubber, dat overloopt in het spoilertje
  p.vorm("#7fb0c4", (k) => { k.moveTo(8.6, -30); k.quadraticCurveTo(21, -34.6, 34.7, -37.3); k.quadraticCurveTo(30.8, -31.4, 27, -30.6); k.lineTo(10, -29.4); k.closePath(); }, { diep: 0.3, rand: 0.5 });
  c.fillStyle = "rgba(255,255,255,0.3)";
  c.beginPath();
  c.moveTo(12, -31);
  c.quadraticCurveTo(22, -34.6, 33, -36.7);
  c.lineTo(30.6, -34.6);
  c.quadraticCurveTo(20, -32.8, 12, -30.6);
  c.fill();
  p.vorm(zwart, (k) => {
    k.moveTo(1.8, -29.9);
    k.quadraticCurveTo(5.6, -30.6, 10, -30.1);
    k.lineTo(26.6, -31);
    k.quadraticCurveTo(30.2, -31.6, 34.2, -37.3);
    k.lineTo(35.3, -37.4);
    k.quadraticCurveTo(31, -30.6, 27, -29.9);
    k.lineTo(10.4, -28.3);
    k.lineTo(4.6, -27.8);
    k.quadraticCurveTo(1.9, -28.6, 1.8, -29.9);
    k.closePath();
  }, { diep: 0.5, rand: 0 });
  p.lijn("rgba(255,255,255,0.22)", 0.25, [[2.4, -29.8], [6, -30.1], [10, -29.8], [26.6, -30.7]]);
  p.lijn("rgba(0,0,0,0.6)", 0.25, [[13, -30], [13.2, -28.6]]);

  // Voorruit, wissers en de zijruiten
  p.lijn(zwart, 1.3, [[62.5, -37], [79.4, -26.4]], { rond: false });
  p.lijn("#4f6463", 0.55, [[63.6, -36.5], [78.6, -27.1]]);
  p.lijn(zwart, 0.6, [[79.6, -26.8], [84.6, -26.9]]);
  p.lijn(zwart, 0.32, [[35.4, -37], [44, -37.4], [54, -37.2], [61.6, -36.1], [70, -31], [78, -25.9]]);
  const zijruit = (k) => {
    k.moveTo(46.7, -35.9);
    k.lineTo(53.9, -35.9);
    k.quadraticCurveTo(59.4, -35.5, 64.5, -32.6);
    k.quadraticCurveTo(70, -29.2, 74.8, -25.5);
    k.lineTo(49, -25.1);
    k.closePath();
  };
  const achterzijruit = (k) => {
    k.moveTo(44.9, -35.9);
    k.lineTo(39.6, -35.8);
    k.quadraticCurveTo(38.2, -35.7, 37.4, -34.6);
    k.lineTo(33.7, -29.4);
    k.quadraticCurveTo(33, -28.1, 34.6, -27.7);
    k.lineTo(46.6, -25.5);
    k.closePath();
  };
  p.vorm(zwart, zijruit, { diep: 0.3, rand: 0 });
  p.vorm(zwart, achterzijruit, { diep: 0.3, rand: 0 });
  p.veel(zwart, [[44.8, -36.1], [46.8, -36.1], [49.2, -25], [46.4, -25.3]], { diep: 0, rand: 0 });
  const glas = (pad, mx, my, krimp) => {
    c.save();
    c.translate(mx, my);
    c.scale(krimp, krimp - 0.02);
    c.translate(-mx, -my);
    c.beginPath();
    pad(c);
    c.restore();
    c.fillStyle = "#7f9da6";
    c.fill();
    c.save();
    c.clip();
    // de wijnrode voorstoel, half achter de deurstijl, en het lage achterbankje
    c.fillStyle = "#5e2a35";
    c.beginPath();
    c.moveTo(49.6, -24);
    c.lineTo(45.4, -31.6);
    c.quadraticCurveTo(45, -33.6, 47.2, -33.8);
    c.quadraticCurveTo(49.4, -33.9, 50.2, -31.8);
    c.lineTo(54.6, -24);
    c.fill();
    c.beginPath();
    c.moveTo(33, -26);
    c.lineTo(35.6, -29);
    c.quadraticCurveTo(37.4, -29.8, 39, -28.4);
    c.lineTo(42, -25);
    c.fill();
    c.fillStyle = "rgba(225,240,245,0.26)";
    c.beginPath();
    c.moveTo(mx - 9, my + 7);
    c.lineTo(mx + 3, my - 7);
    c.lineTo(mx + 8, my - 7);
    c.lineTo(mx - 3, my + 7);
    c.fill();
    c.restore();
  };
  glas(zijruit, 57, -30, 0.93);
  glas(achterzijruit, 41, -31, 0.88);
  // stuur, net zichtbaar
  p.lijn("rgba(20,20,24,0.8)", 0.7, [[63.6, -26], [65.2, -29.4]]);

  // Deurnaad, greep, tankdop, knipperlichtje en spiegel
  const naad = "rgba(16,17,24,0.7)";
  c.strokeStyle = naad;
  c.lineWidth = 0.42;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(47, -25.3);
  c.quadraticCurveTo(45.6, -21, 46.6, -17.6);
  c.quadraticCurveTo(47.4, -13, 49.2, -9);
  c.lineTo(80.2, -8.8);
  c.quadraticCurveTo(82.6, -14.6, 81.2, -20.4);
  c.quadraticCurveTo(80.8, -23.4, 76.8, -25.5);
  c.stroke();
  c.beginPath();
  c.arc(30.6, -26.2, 1.75, 0, 7);
  c.strokeStyle = "rgba(16,17,24,0.42)";
  c.lineWidth = 0.35;
  c.stroke();
  p.blok("#2c2e34", 50, -22.7, 2.8, 2.1, { rond: 0.7, diep: 0, rand: 0 });
  p.blok(zwart, 47.6, -22, 6.8, 0.95, { rond: 0.4, diep: 0.2, rand: 0 });
  p.lijn("rgba(255,255,255,0.3)", 0.18, [[48, -21.8], [54, -21.8]]);
  p.blok("#f0941f", 87.2, -18.7, 1.9, 1.15, { rond: 0.3, diep: 0.15, rand: 0 });
  p.lijn("rgba(255,240,200,0.7)", 0.22, [[87.6, -18.4], [88.6, -18.4]]);
  p.vorm("#25272c", (k) => { k.moveTo(69.6, -25.4); k.lineTo(72.1, -25.4); k.lineTo(72, -23.5); k.quadraticCurveTo(71, -22.8, 69, -23.4); k.closePath(); }, { diep: 0.2, rand: 0 });
  p.vorm(zwart, (k) => { k.moveTo(68.9, -28.9); k.lineTo(71.4, -28.7); k.quadraticCurveTo(72.4, -28.4, 72.4, -27.4); k.lineTo(72.2, -25.1); k.lineTo(68.7, -25); k.quadraticCurveTo(67.9, -25.1, 68, -26); k.lineTo(68.2, -28.2); k.quadraticCurveTo(68.3, -28.9, 68.9, -28.9); }, { diep: 0.6, rand: 0 });
  p.lijn("rgba(255,255,255,0.35)", 0.22, [[68.8, -28.6], [71.4, -28.4], [72.1, -27.6]]);
  p.lijn("rgba(255,255,255,0.16)", 0.2, [[69.3, -28.2], [69.1, -25.3]]);

  // Achterlicht en achterbumper
  p.veel(zwart, [[1.8, -24.2], [4.8, -24.1], [7, -16.2], [1.7, -16.6]], { diep: 0.2, rand: 0 });
  p.veel("#f0911c", [[2, -23.8], [4.5, -23.8], [5.1, -21.5], [2.2, -21.5]], { diep: 0, rand: 0 });
  p.veel("#b81d2c", [[2.3, -21.2], [5.2, -21.2], [5.8, -18.9], [2.5, -18.9]], { diep: 0, rand: 0 });
  for (const [x, y] of [[2.6, -23.4], [2.9, -20.8]]) p.lijn("rgba(255,255,255,0.4)", 0.22, [[x, y], [x + 1.7, y]]);
  p.vorm(meng(lak, "#14141f", 0.1), (k) => { k.moveTo(1.7, -17.2); k.lineTo(6.8, -16.3); k.lineTo(8.3, -12); k.lineTo(2.2, -13); k.quadraticCurveTo(0.3, -13.4, 0.2, -15); k.quadraticCurveTo(0.2, -16.9, 1.7, -17.2); }, { diep: 0.5, rand: 0.3 });
  p.vorm(zwart, (k) => k.roundRect(0.1, -15.7, 6.5, 1.5, 0.7), { diep: 0.2, rand: 0 });
  p.lijn(naad, 0.45, [[6.2, -18.6], [8.5, -11.2]]);

  // Voorbumper met knipperlicht, en het lipje eronder
  p.vorm(zwart, (k) => { k.moveTo(114, -7.9); k.lineTo(117.9, -7.2); k.quadraticCurveTo(117.6, -6.2, 117.2, -5.4); k.quadraticCurveTo(116.6, -5.8, 115.4, -6.2); k.closePath(); }, { diep: 0.2, rand: 0 });
  p.vorm(zwart, (k) => {
    k.moveTo(120.4, -15);
    k.quadraticCurveTo(121.6, -15.9, 123.4, -15.7);
    k.quadraticCurveTo(125, -15.4, 124.5, -14.6);
    k.lineTo(124.1, -11.7);
    k.lineTo(120.4, -9.3);
    k.closePath();
  }, { diep: 0.5, rand: 0 });
  p.lijn("rgba(255,255,255,0.3)", 0.25, [[121, -15], [122.4, -15.3], [124.2, -15]]);
  p.veel("#e58a1f", [[121.2, -14.1], [124.1, -14], [123.8, -12], [121.2, -11.7]], { diep: 0, rand: 0 });
  p.lijn("rgba(255,235,190,0.55)", 0.25, [[121.6, -13.7], [123.7, -13.6]]);
  p.lijn("#74777d", 0.35, [[120.9, -11.2], [123.8, -11.5]]);
  kapnaad(p); // de klaplampen zelf tekent beeld.js, want die bewegen

  if (!deel) wielen();
  p.sneeuw([[37, -37.6], [58, -37.9]], 3.4);
  p.sneeuw([[86, -26], [110, -22]], 3);
  p.sneeuw([[10, -30.8], [28, -35.6]], 2.6);
}
