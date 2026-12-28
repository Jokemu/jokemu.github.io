// Wat er onder het dorp zit. Bij elke klus aan de 924 die af is, graaft de mol een meter dieper: LAGEN[0] is de eerste meter.
//
// Niet verder lezen als je verrast wilt worden.
//
// Een laag is { naam, hoog, kleur, hint, teken(p, g), leef(c, o), raak }:
//   hoog    hoe hoog de holte is (daarboven komt altijd nog BAND aan aarde)
//   kleur   van de aarde
//   hint    wat de mol hoort als hij hier nog net niet is
//   teken   wat stilstaat, één keer. g = { L, R }: zo ver loopt de aarde door op een breed scherm
//   leef    wat beweegt, elk beeldje. o = { t, stil, tel: sinds wanneer iets aangetikt is, maand, uur }
//   raak    wat je kunt aantikken: [x, y, breed, hoog, wat er gezegd wordt, sleutel voor `tel`]

import { ROND, bordje, flakker, gloed, grot, hol, klem, meng, snurk, streep, toeval, verloop, vlak, vlam } from "./onderhulp.js?v=1";
import { fiets } from "./gebouwen.js?v=8";
import { DIEP, KERN, OVERKANT, gewoon } from "./onderdiep.js?v=1";

/** Hoe ver is iets, `duur` ms nadat het is aangetikt? 0 = net, 1 = klaar. */
const sinds = (o, sleutel, duur) => (o.tel[sleutel] == null ? 1 : klem((o.t - o.tel[sleutel]) / duur));

// ---------------------------------------------------------------------------
// Onder water: de bodem van de gracht
// ---------------------------------------------------------------------------

export const GRACHT = {
  naam: "", hoog: 178,
  teken(p, { L, R, water, diep, nacht = 0 }) {
    const { c } = p;
    c.fillStyle = verloop(c, [0, -178], [0, 0], water, meng(water, diep, 0.45), diep);
    c.fillRect(L, -178, R - L, 178);
    // Lichtbanen die van boven komen
    const r = toeval("gracht");
    for (let i = 0; i < (R - L) / 34; i++) {
      const x = L + r() * (R - L);
      c.fillStyle = verloop(c, [0, -178], [0, -36], "rgba(255,255,255,0)", `rgba(255,255,255,${0.13 - nacht * 0.1})`, "rgba(255,255,255,0.05)", "rgba(255,255,255,0)");
      c.beginPath(); c.moveTo(x, -178); c.lineTo(x + 7 + r() * 10, -178); c.lineTo(x - 26 + r() * 8, -34); c.lineTo(x - 44, -34); c.fill();
    }
    const plant = (x, h, kleur) => { for (let i = 0; i < 4; i++) p.lijn(kleur, 1.7, [[x + i * 3, -12], [x + i * 3 + 3, -12 - h * 0.4], [x + i * 3 - 2, -12 - h * 0.75], [x + i * 3 + 2 + i, -12 - h * (0.8 + r() * 0.3)]], { diep: 0.6 }); };
    const bodem = (kleur, y, h, stap) => p.vorm(kleur, (q) => {
      q.moveTo(L - 10, 30); q.lineTo(L - 10, y);
      for (let x = L - 10; x < R + 30; x += stap) q.quadraticCurveTo(x + stap / 2, y - h * r(), x + stap, y + (r() - 0.5) * 3);
      q.lineTo(R + 40, 30); q.closePath();
    }, { diep: 1.4 });
    bodem(meng("#5d6a55", diep, 0.4), -27, 9, 46);
    for (let x = L; x < R; x += 31 + r() * 30) plant(x, 26 + r() * 34, meng("#5f8f62", diep, 0.3 + r() * 0.3));
    // Wat er in elke gracht ligt
    c.save(); c.translate(24, -16); c.rotate(-0.28); c.scale(1.5, 1.5); fiets(p, "#d8a746"); c.restore();
    // Winkelwagen, van de supermarkt
    c.save(); c.translate(121, -18); c.rotate(0.2);
    p.lijn("#c3ccd2", 1.6, [[-22, -38], [-15, -36], [-9, -12], [18, -12]], { diep: 0.6 });
    p.vorm("rgba(190,204,212,0.42)", (q) => { q.moveTo(-14, -34); q.lineTo(23, -29); q.lineTo(18, -15); q.lineTo(-9, -15); q.closePath(); }, { diep: 0.8 });
    for (let i = 0; i < 7; i++) p.lijn("#aeb9c1", 0.7, [[-13 + i * 5.6, -33.6 + i * 0.7], [-9 + i * 4.4, -15]]);
    for (const y of [-29, -23]) p.lijn("#aeb9c1", 0.7, [[-13, y - 2], [21, y + 1]]);
    for (const x of [-6, 15]) p.bol("#33383f", x, -6.4, 3.2, { diep: 0.5 });
    c.restore();
    bodem(meng("#6f6248", diep, 0.25), -13, 7, 38);
    // Fles met een briefje erin
    c.save(); c.translate(83, -10); c.rotate(-0.5);
    p.vorm("#4f8f6c", (q) => { q.roundRect(-4, -15, 8, 15, 2); q.roundRect(-1.7, -21, 3.4, 8, 1); }, { diep: 0.7 });
    p.blok("#f4ead2", -1.8, -12.6, 3.6, 9, { rond: 1.4, diep: 0.2 });
    p.blok("#a87b4f", -1.4, -22.6, 2.8, 2.6, { diep: 0.3 });
    c.restore();
    for (let i = 0; i < (R - L) / 22; i++) p.bol(meng("#8b8272", diep, 0.3), L + r() * (R - L), -4 - r() * 6, 1 + r() * 2.6, { diep: 0.4 });
    // Het luik waar de ladder begint
    p.vorm("#7b5a3a", (q) => q.ellipse(179.5, -8, 17, 4.6, 0, 0, ROND), { diep: 1 });
    p.vorm("#9c744b", (q) => q.ellipse(179.5, -9.4, 15, 3.6, 0, 0, ROND), { diep: 0.5 });
    p.lijn("#3a2c20", 1.2, [[175, -10.6], [179.5, -13.6], [184, -10.6]], { diep: 0.4 });
  },
  leef(c, { t, stil, tel }) {
    const r = toeval("bellen");
    for (let i = 0; i < 11; i++) {
      const [x0, los, m] = [r() * 200, r(), 0.7 + r() * 1.7];
      const v = stil ? los : (t / (9000 + los * 7000) + los) % 1;
      c.strokeStyle = `rgba(235,250,255,${0.55 * Math.sin(v * Math.PI)})`;
      c.lineWidth = 0.5;
      c.beginPath(); c.arc(x0 + Math.sin(v * 9 + los * 6) * 4, -16 - v * 158, m * (0.7 + v * 0.6), 0, ROND); c.stroke();
    }
    // Een eendje van onderen gezien: twee pootjes die het druk hebben
    const x = stil ? 66 : ((t / 90) % 330) - 60;
    const boos = tel.eend && t - tel.eend < 1800 ? 3 : 1;
    for (const [b, a] of [[24, 0.1], [18, 0.2]]) vlak(c, `rgba(255,255,255,${a})`, (q) => q.ellipse(x + 1, -171.6, b, b * 0.13, 0, 0, ROND));
    vlak(c, "#e9e4d8", (q) => { q.moveTo(x - 13, -172); q.quadraticCurveTo(x - 10, -159, x + 4, -160); q.quadraticCurveTo(x + 14, -161, x + 15, -172); q.closePath(); });
    for (const [i, dx] of [[0, -3], [1, 4]]) {
      const h = stil ? 0.3 : Math.sin(t / (190 / boos) + i * Math.PI) * 0.75;
      c.save(); c.translate(x + dx, -161); c.rotate(h);
      streep(c, "#e08a2c", 1.3, [0, 0], [0, 7]);
      vlak(c, "#f09a37", (q) => { q.moveTo(0, 5.6); q.lineTo(-4.4, 11); q.lineTo(0, 10); q.lineTo(3.6, 11.4); q.closePath(); });
      c.restore();
    }
  },
  raak: [
    [20, -62, 66, 52, "In elke gracht ligt een fiets. Dat is verplicht."],
    [96, -62, 54, 52, "Deze is van de supermarkt. Er zit nog een muntje in."],
    [72, -36, 24, 30, "Er zit een briefje in. “Boodschappen: brood, kaas, zout.”"],
    [0, -178, 200, 26, "Boven water ziet hij er heel rustig uit.", "eend"],
  ],
};

// ---------------------------------------------------------------------------
// De eerste vijf meter
// ---------------------------------------------------------------------------

const KABEL = [[-60, -57], [16, -58], [36, -43], [62, -41], [86, -54], [118, -52], [260, -57]];

const kabels = {
  naam: "Kabels en leidingen", hoog: 126, kleur: "#7d5b43", hint: "Er zoemt iets.",
  teken(p, { L, R }) {
    const { c } = p;
    hol(p, (q) => q.rect(L - 20, -119, R - L + 40, 109), verloop(c, [0, -119], [0, -10], "#3d2c2b", "#55403a"), { diep: 1.2 });
    const r = toeval("kabels");
    for (let x = L; x < R; x += 25) { p.blok("#6a5148", x, -119, 2.6, 109, { diep: 0.5, rand: 0.06 }); }
    // Buizen, van achter naar voor
    const buis = (kleur, y, dik, tot = R + 20) => { p.blok(kleur, L - 20, y, tot - L + 20, dik, { diep: 1.1, rand: 0.28 }); p.blok("rgba(255,255,255,0.2)", L - 20, y + dik * 0.2, tot - L + 20, dik * 0.14, { diep: 0, rand: 0 }); };
    const mof = (kleur, x, y, dik) => p.blok(kleur, x, y - 1.3, 5.4, dik + 2.6, { rond: 0.8, diep: 0.7 });
    buis("#a9a49a", -112, 15);
    for (let x = L + 12; x < R; x += 74) mof("#bdb8ad", x, -112, 15);
    p.tekst("RIOOL. NIET OPENMAKEN.", 74, -101.8, { maat: 5.6, kleur: "#55514a", dik: 800 });
    buis("#dfb13a", -90, 7);
    for (let x = L + 40; x < R; x += 61) mof("#cd9c25", x, -90, 7);
    p.tekst("GAS", 36, -84.6, { maat: 4.6, kleur: "#5e4510", dik: 800 });
    // Rode kraan op de gasbuis
    p.blok("#8b8f94", 121, -97, 3, 8, { diep: 0.4 });
    p.vorm("#c23a2d", (q) => { q.ellipse(122.5, -98, 8, 2.6, 0, 0, ROND); }, { diep: 0.7 });
    // Waterleiding met een knie, en een koppeling die lekt
    for (const [kleur, dik, dy] of [["#3f74a8", 7.4, 0], ["#6c9bc8", 1.4, -1.8]]) p.lijn(kleur, dik, [[L - 20, -73 + dy], [84, -73 + dy], [96, -70 + dy], [104, -73 + dy], [R + 20, -73 + dy]], { diep: dy ? 0 : 1 });
    mof("#34628f", 91, -75, 9);
    p.tekst("WATER", 40, -71.4, { maat: 4.6, kleur: "#e3eef8", dik: 800 });
    // Doorkijkbuis met warme chocolademelk
    p.blok("#5f3d27", L - 20, -34, R - L + 40, 6.4, { diep: 0.9 });
    p.blok("rgba(255,255,255,0.34)", L - 20, -33, R - L + 40, 1.5, { diep: 0, rand: 0 });
    for (let x = L + 5; x < R; x += 48) mof("#d8d2c4", x, -34, 6.4);
    // Kabels: zwart, groen, en de oranje van het internet
    const draad = (kleur, dik, punten) => { c.save(); c.shadowColor = "rgba(8,5,18,.5)"; c.shadowBlur = 2 * p.res; c.shadowOffsetY = 1.4 * p.res; c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = "round"; c.beginPath(); loper(c, punten); c.stroke(); c.restore(); };
    draad("#26252c", 2.4, [[-300, -62], [20, -62], [50, -50], [84, -47], [118, -56], [500, -62]]);
    draad("#4f8a57", 2, [[-300, -53], [28, -50], [58, -33], [90, -44], [122, -42], [500, -48]]);
    draad("#e2792e", 2.4, [[-300, -57], ...KABEL.slice(1, -1), [500, -57]]);
    // De pleister
    c.save(); c.translate(49, -42.6); c.rotate(-0.06);
    p.blok("#efc9a0", -8, -3.2, 16, 6.4, { rond: 3, diep: 0.6 }); p.blok("#e3b486", -3, -3.2, 6, 6.4, { diep: 0.1, rand: 0 });
    c.restore();
    // De kast waar alles bij elkaar komt
    p.blok("#7d8a86", 112, -64, 40, 44, { rond: 1.4, diep: 1.3 });
    p.blok("#2f3a3a", 115.4, -60.6, 33, 37, { diep: 0.3, rand: 0 });
    p.veel("#91a09b", [[152, -64], [166, -60.4], [166, -17], [152, -20]], { diep: 1 });
    p.tekst("?", 159, -36, { maat: 11, kleur: "#4c5a57", dik: 800 });
    for (let i = 0; i < 15; i++) {
      const [ax, ay, bx, by] = [117 + r() * 29, -59 + r() * 6, 117 + r() * 29, -27 - r() * 6];
      p.vorm("rgba(0,0,0,0)", () => {}, { diep: 0, rand: 0 });
      c.strokeStyle = ["#d8493c", "#e6b532", "#4b86c4", "#5da05c", "#e9e4d6", "#b46fb2"][i % 6];
      c.lineWidth = 1.1; c.beginPath(); c.moveTo(ax, ay); c.bezierCurveTo(ax + (r() - 0.5) * 34, -40, bx + (r() - 0.5) * 34, -52, bx, by); c.stroke();
    }
    bordje(p, 114, -62, 36, ["WEET NIEMAND"], { maat: 4.4, kleur: "#f0d24c" });
    // Vloer, emmer en een vergeten thermoskan
    p.blok("#46352f", L - 20, -18, R - L + 40, 12, { diep: 1, rand: 0.1 });
    p.vorm("#8f9aa2", (q) => { q.moveTo(88, -31); q.lineTo(106, -31); q.lineTo(103.6, -14); q.lineTo(90.4, -14); q.closePath(); }, { diep: 1 });
    p.vorm("#5e8fb8", (q) => q.ellipse(97, -30.6, 8.4, 2, 0, 0, ROND), { diep: 0.2 });
    p.lijn("#6d777e", 0.8, [[88, -31], [97, -37.6], [106, -31]]);
    p.blok("#b5452f", 24, -30, 7, 16, { rond: 1.6, diep: 0.7 }); p.blok("#d8d2c4", 24.6, -33, 5.8, 4, { rond: 1, diep: 0.4 });
  },
  leef(c, { t, stil, tel }) {
    if (!stil) {
      // Druppel, van de koppeling in de emmer
      const v = (t % 1700) / 1700;
      if (v < 0.42) vlak(c, "#a9d2f2", (q) => q.ellipse(94, -66 + (v / 0.42) ** 2 * 35, 0.9, 1.5, 0, 0, ROND));
      else if (v < 0.75) { const k = (v - 0.42) / 0.33; c.strokeStyle = `rgba(220,240,255,${0.8 * (1 - k)})`; c.lineWidth = 0.5; c.beginPath(); c.ellipse(95, -30.6, 1 + k * 6.6, 0.4 + k * 1.4, 0, 0, ROND); c.stroke(); }
      // Berichten die langskomen
      for (let i = 0; i < 4; i++) {
        const plek = opLijn(KABEL, ((t / (i % 2 ? 5200 : 3900) + i * 0.27) % 1));
        gloed(c, plek[0], plek[1], 7, "255,214,130", 0.8);
        vlak(c, "#fff3cf", (q) => q.arc(plek[0], plek[1], 1, 0, ROND));
      }
      // Belletjes in de chocolademelk
      for (let i = 0; i < 9; i++) vlak(c, "rgba(255,236,214,0.55)", (q) => q.arc(((t / 46 + i * 53) % 420) - 100, -30.2 + Math.sin(i * 4) * 1.3, 0.9 + (i % 3) * 0.4, 0, ROND));
    }
    // De kast vonkt als je eraan zit
    const vonk = sinds({ t, tel }, "kast", 1100);
    if (vonk < 1 && Math.sin(t / 27) > -0.2) {
      gloed(c, 132, -42, 34, "170,215,255", 0.9 * (1 - vonk));
      const r = toeval(Math.floor(t / 60));
      for (let i = 0; i < 3; i++) streep(c, "#eaf6ff", 0.8, [132, -42], [126 + r() * 14, -50 + r() * 14], [118 + r() * 28, -58 + r() * 30]);
    } else if (!stil) for (const [i, k] of ["#8ef08a", "#f3c64b", "#8ef08a"].entries()) if (Math.sin(t / (260 + i * 90) + i) > 0) { gloed(c, 121 + i * 5, -26, 4, "160,255,150", 0.5); vlak(c, k, (q) => q.arc(121 + i * 5, -26, 0.9, 0, ROND)); }
  },
  raak: [
    [110, -66, 58, 48, "Het doet het, en niemand weet waarom. Vooral niet aankomen.", "kast"],
    [84, -40, 26, 30, "Deze emmer staat hier sinds 1994. Hij is bijna vol."],
    [38, -52, 24, 18, "Iemand heeft hier een pleister op het internet geplakt."],
    [18, -36, 18, 26, "Vergeten door de monteur. De koffie is nog lauw."],
    [0, -38, 200, 14, "Warme chocolademelk. Ze zoeken al sinds 1974 waar hij uitkomt."],
  ],
};

/** Een vloeiende lijn door punten. */
function loper(c, punten) {
  c.moveTo(...punten[0]);
  for (let i = 1; i < punten.length; i++) {
    const [a, b] = [punten[i - 1], punten[i]];
    const mx = (a[0] + b[0]) / 2;
    c.bezierCurveTo(mx, a[1], mx, b[1], b[0], b[1]);
  }
}
/** Waar ben je op zo'n lijn, als je op `v` (0 tot 1) bent? */
function opLijn(punten, v) {
  const x = punten[0][0] + (punten.at(-1)[0] - punten[0][0]) * v;
  const i = Math.max(1, punten.findIndex((q) => q[0] >= x));
  const [a, b] = [punten[i - 1], punten[i]];
  let [laag, hoog] = [0, 1];
  for (let n = 0; n < 12; n++) { const m = (laag + hoog) / 2; (a[0] + (b[0] - a[0]) * (1.5 * m * (1 - m) + m ** 3 + 0 * m) < x) ? (laag = m) : (hoog = m); }
  const m = laag;
  return [x, a[1] + (b[1] - a[1]) * (m * m * (3 - 2 * m))];
}

const inSlaap = (maand) => maand >= 10 || maand <= 2;

const slaper = {
  naam: "De winterslaper", hoog: 132, kleur: "#74503a", hint: "Hij hoort iemand snurken.",
  teken(p, { maand }) {
    const { c } = p;
    const slaapt = inSlaap(maand);
    const kamer = (q) => { q.moveTo(10, -10); q.lineTo(10, -78); q.bezierCurveTo(10, -122, 46, -127, 98, -127); q.bezierCurveTo(156, -127, 192, -120, 192, -78); q.lineTo(192, -10); q.closePath(); };
    hol(p, kamer, verloop(c, [0, -127], [0, -20], "#a8683f", "#c98a55"), { diep: 1.3 });
    c.save(); c.beginPath(); kamer(c); c.clip();
    // Behang met blaadjes
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const [x, y] = [16 + i * 22 + (j % 2) * 11, -116 + j * 17]; c.save(); c.translate(x, y); c.rotate(i + j); vlak(c, "rgba(255,226,178,0.16)", (q) => { q.ellipse(0, -2.6, 1.6, 3.4, 0, 0, ROND); q.ellipse(2.6, 1.6, 1.6, 3.4, 2, 0, ROND); q.ellipse(-2.6, 1.6, 1.6, 3.4, -2, 0, ROND); }); c.restore(); }
    p.blok("#8a5532", 0, -36, 200, 2.6, { diep: 0.7 });
    for (let i = 0; i < 12; i++) p.blok(i % 2 ? "#96603a" : "#a16a42", i * 17, -33.6, 16.6, 16, { diep: 0.1, rand: 0.08 });
    p.blok("#6b4128", 0, -18, 200, 14, { diep: 1, rand: 0.14 });
    c.restore();
    // Wortels door het plafond, met een lamp eraan
    for (const [x, h, k] of [[30, 26, 7], [52, 15, -5], [122, 19, 6], [150, 30, -8]]) { p.lijn("#5d3c28", 2.6, [[x, -132], [x + k * 0.4, -118], [x - k * 0.5, -122 + h]], { diep: 0.8 }); p.lijn("#5d3c28", 1.2, [[x + k * 0.4, -118], [x + k * 1.6, -118 + h * 0.7]], { diep: 0.4 }); }
    p.lijn("#3c2a20", 0.8, [[98, -128], [98, -100]]);
    p.vorm("#e7b75a", (q) => { q.moveTo(92, -94); q.lineTo(95, -102); q.lineTo(101, -102); q.lineTo(104, -94); q.closePath(); }, { diep: 0.8 });
    // Schilderij: het uitzicht dat hij zou hebben
    p.blok("#7a4a28", 118, -92, 38, 28, { diep: 1 }); p.blok("#a9d0de", 121, -89, 32, 22, { diep: 0.2, rand: 0 });
    p.vorm("#7fa35c", (q) => { q.moveTo(121, -67); q.lineTo(121, -74); q.quadraticCurveTo(132, -80, 153, -72); q.lineTo(153, -67); q.closePath(); }, { diep: 0.3 }); p.bol("#fbe08a", 146, -83, 3, { diep: 0.2 });
    // Kalender met maart omcirkeld
    p.blok("#f7efdc", 30, -98, 20, 22, { diep: 0.7 }); p.blok("#c23a2d", 30, -98, 20, 5.4, { diep: 0.2 }); p.tekst("MAART", 40, -93.8, { maat: 4.2, dik: 800 });
    for (let i = 0; i < 12; i++) vlak(c, "#b9ac92", (q) => q.rect(32.6 + (i % 4) * 4.2, -89.6 + Math.floor(i / 4) * 4.2, 2.4, 2.2));
    c.strokeStyle = "#c23a2d"; c.lineWidth = 0.8; c.beginPath(); c.ellipse(46.4, -80.4, 3, 2.6, 0.2, 0, ROND); c.stroke();
    // Kachel met pijp
    p.blok("#33323a", 145, -130, 6, 82, { diep: 0.8 });
    p.blok("#3b3a43", 134, -52, 28, 32, { rond: 2.4, diep: 1.2 }); p.blok("#2b2a31", 131.6, -54, 32.8, 4, { rond: 1, diep: 0.6 });
    p.blok("#17151a", 139, -44, 18, 13, { rond: 2, diep: 0.1, rand: 0 });
    for (const x of [137, 156]) p.blok("#2b2a31", x, -21, 3, 5, { diep: 0.4 });
    // Kleed
    p.vorm("#b8483a", (q) => q.ellipse(98, -12.4, 40, 4.4, 0, 0, ROND), { diep: 0.5 }); p.vorm("#e7c58c", (q) => q.ellipse(98, -12.4, 31, 3, 0, 0, ROND), { diep: 0.1, rand: 0 }); p.vorm("#b8483a", (q) => q.ellipse(98, -12.4, 20, 1.8, 0, 0, ROND), { diep: 0.1, rand: 0 });
    // Nachtkastje met wekker en thee
    p.blok("#7d4c2c", 104, -33, 18, 18, { diep: 1 }); p.blok("#93603a", 106, -29, 14, 6, { diep: 0.3 }); p.bol("#e7b75a", 113, -26, 1, { diep: 0.2 });
    p.bol("#d8493c", 110, -39, 5, { diep: 0.7 }); p.bol("#fbf6e6", 110, -39, 3.7, { diep: 0.1, rand: 0 }); for (const d of [-3.4, 3.4]) p.bol("#e7b75a", 110 + d, -44, 1.6, { diep: 0.3 });
    p.lijn("#2d2620", 0.7, [[110, -41.6], [110, -39], [111.8, -38]]);
    // Bed
    p.blok("#6b3f23", 18, -58, 7, 44, { rond: 2, diep: 1.1 }); p.blok("#6b3f23", 92, -40, 6, 26, { rond: 2, diep: 1 }); p.blok("#7d4c2c", 22, -27, 72, 9, { diep: 0.8 });
    p.blok("#f3ead8", 24, -34, 68, 9, { rond: 3, diep: 0.6 }); p.blok("#fffaf0", 25, -42, 24, 11, { rond: 5, diep: 0.7 });
    if (!slaapt) {
      deken(p, 0);
      bordje(p, 50, -44, 30, ["BEN BUITEN"], { maat: 4.8, scheef: -0.05 });
    }
    // Vier sloffen
    for (let i = 0; i < 4; i++) p.vorm("#4f86a8", (q) => { const x = 62 + i * 8 + (i > 1 ? 5 : 0); q.ellipse(x, -13.6, 3.6, 2, 0, 0, ROND); }, { diep: 0.5 });
  },
  leef(c, o) {
    const { t, stil, maand, tel } = o;
    const f = stil ? 0.9 : flakker(t);
    gloed(c, 98, -92, 78, "255,205,130", 0.42);
    vlak(c, "#fff3cf", (q) => q.ellipse(98, -93.6, 3.4, 1.8, 0, 0, ROND));
    // Vuur in de kachel
    vlak(c, "#e8641f", (q) => q.roundRect(140, -39, 16, 7.6, 2));
    if (!stil) for (let i = 0; i < 4; i++) vlam(c, t, 142.6 + i * 3.7, -32, { maat: 1.1 + (i % 2) * 0.35, licht: 13, los: i });
    gloed(c, 148, -36, 44, "255,130,50", 0.36 * f);
    if (!inSlaap(maand)) return;
    // De egel: alleen zijn neus en zijn muts steken eruit
    const wakker = sinds(o, "egel", 3200);
    const adem = stil ? 0 : Math.sin(t / 1100) * 1.1;
    vlak(c, "#6e5240", (q) => { q.moveTo(28, -36); for (let i = 0; i <= 9; i++) { const h = Math.PI + (i / 9) * Math.PI * 0.86; q.lineTo(41 + Math.cos(h) * 12, -37 + Math.sin(h) * 10); q.lineTo(41 + Math.cos(h + 0.14) * 15, -37 + Math.sin(h + 0.14) * 13); } q.lineTo(52, -34); q.closePath(); });
    vlak(c, "#e5c39c", (q) => { q.moveTo(40, -46); q.quadraticCurveTo(52, -46, 58.6, -38.6); q.quadraticCurveTo(54, -33, 42, -33); q.quadraticCurveTo(36, -38, 40, -46); });
    vlak(c, "#2d2620", (q) => q.arc(58.8, -39, 1.7, 0, ROND));
    if (wakker > 0.08 && wakker < 0.82) { vlak(c, "#fff", (q) => q.arc(49.4, -41, 1.8, 0, ROND)); vlak(c, "#2d2620", (q) => q.arc(50, -40.8, 0.95, 0, ROND)); streep(c, "#6e5240", 0.8, [47, -44], [51.4, -43]); }
    else streep(c, "#2d2620", 0.8, [47.6, -40.6], [49.4, -39.8], [51.2, -40.6]);
    // Slaapmuts
    vlak(c, "#4f86a8", (q) => { q.moveTo(33, -45); q.quadraticCurveTo(34, -58, 47, -53); q.lineTo(48, -46.4); q.closePath(); });
    vlak(c, "#4f86a8", (q) => { q.moveTo(36, -51); q.quadraticCurveTo(27, -60, 21.4, -47 + adem); q.lineTo(24, -46 + adem); q.quadraticCurveTo(30, -52, 39, -46); q.closePath(); });
    vlak(c, "#f7efdc", (q) => q.arc(22.4, -45.6 + adem, 2.3, 0, ROND));
    vlak(c, "#f7efdc", (q) => q.roundRect(32, -47.6, 17.4, 3.4, 1.6));
    deken({ c }, adem);
    if (!stil && wakker >= 0.82) snurk(c, t, 60, -48);
  },
  raak: [
    [20, -62, 78, 46, (o) => (inSlaap(o.maand) ? ["Nog niet.", "Is het al maart?", "Nog vijf weken.", "Doe die ladder dicht, het tocht."] : "Bed is opgemaakt. Hij is tot november weg."), "egel"],
    [102, -48, 22, 34, "De wekker staat op maart."],
    [116, -94, 42, 32, "Hij heeft geen raam, dus hij heeft er een geschilderd."],
    [130, -56, 36, 40, "Lekker warm. De rook komt boven uit een molshoop."],
    [58, -20, 42, 10, "Vier sloffen. Logisch."],
  ],
};

/** De lappendeken: ademt mee. */
function deken({ c }, adem) {
  const top = (x) => -34.5 - Math.sin(klem((x - 57) / 36) * Math.PI) * (9 + adem);
  const kleuren = ["#c8553d", "#e7b75a", "#4f7f6f", "#efe3c8", "#7a5a86", "#d98a4a"];
  c.save();
  c.shadowColor = "rgba(20,12,24,.45)"; c.shadowBlur = 5; c.shadowOffsetY = 2;
  vlak(c, "#c8553d", (q) => { q.moveTo(57, -20); q.lineTo(57, top(57)); for (let x = 57; x <= 93; x += 3) q.lineTo(x, top(x)); q.lineTo(93, -20); q.closePath(); });
  c.restore();
  c.save();
  c.beginPath(); c.moveTo(57, -20); c.lineTo(57, top(57)); for (let x = 57; x <= 93; x += 3) c.lineTo(x, top(x)); c.lineTo(93, -20); c.closePath(); c.clip();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    const x = 57 + i * 6.2;
    vlak(c, kleuren[(i * 2 + j * 5) % 6], (q) => { q.moveTo(x, top(x) + j * 7 - 0.5); q.lineTo(x + 6.2, top(x + 6.2) + j * 7 - 0.5); q.lineTo(x + 6.2, top(x + 6.2) + j * 7 + 6.6); q.lineTo(x, top(x) + j * 7 + 6.6); q.closePath(); });
  }
  c.restore();
  vlak(c, "#f3ead8", (q) => q.roundRect(55, top(58) - 1.4, 5.6, 15.4, 2.6));
}

const kelder = {
  naam: "Een kelder van niemand", hoog: 134, kleur: "#6a4a3a", hint: "Het ruikt hieronder naar kaas.",
  teken(p, { L, R }) {
    const { c } = p;
    const boog = (x, b) => (q) => { q.moveTo(x, -10); q.lineTo(x, -84); q.bezierCurveTo(x, -132, x + b, -132, x + b, -84); q.lineTo(x + b, -10); q.closePath(); };
    const r = toeval("kelder");
    for (const [x, b, i] of [[8, 88, 0], [104, 88, 1]]) {
      hol(p, boog(x, b), verloop(c, [0, -124], [0, -10], "#6d3f34", "#8d5644"), { diep: 1.4 });
      c.save(); c.beginPath(); boog(x, b)(c); c.clip();
      for (let k = 0; k < 90; k++) { const rij = Math.floor(r() * 27); p.blok(["rgba(255,210,170,0.13)", "rgba(40,14,20,0.2)", "rgba(255,190,150,0.08)"][k % 3], x + Math.floor(r() * 10) * 9.4 + (rij % 2) * 4.7, -122 + rij * 4.2, 8.4, 3.2, { diep: 0, rand: 0 }); }
      p.blok("#59382f", x - 4, -20, b + 8, 14, { diep: 0.9, rand: 0.14 });
      for (let k = 0; k < 6; k++) p.blok("rgba(255,220,190,0.09)", x + k * 16 - (i ? 4 : 0), -18.6, 14.4, 9, { diep: 0, rand: 0 });
      c.restore();
      // Gemetselde boog eromheen
      for (let k = 0; k <= 16; k++) { const h = Math.PI + (k / 16) * Math.PI; c.save(); c.translate(x + b / 2 + Math.cos(h) * (b / 2 + 3), -87 + Math.sin(h) * 35.4); c.rotate(h + Math.PI / 2 + (k < 8 ? 0.16 : -0.16) * (Math.abs(8 - k) / 8)); p.blok(k % 2 ? "#a96b52" : "#b87a5e", -3.4, -3, 6.8, 6.4, { diep: 0.6 }); c.restore(); }
    }
    // Zuil in het midden
    p.blok("#a96b52", 95, -88, 10, 78, { diep: 1.2 }); for (let i = 0; i < 9; i++) p.blok("rgba(255,225,200,0.16)", 95 + (i % 2) * 4, -86 + i * 8.6, 6, 3, { diep: 0, rand: 0 }); p.blok("#c08a6c", 92.6, -92, 14.8, 5, { diep: 0.8 }); p.blok("#c08a6c", 92.6, -15, 14.8, 5, { diep: 0.8 });
    // Vaten
    const vat = (x, y, m) => { p.bol("#7a4c2c", x, y, m, { diep: 1.2 }); p.bol("#a56e42", x, y, m * 0.86, { diep: 0.4 }); for (let i = -2; i <= 2; i++) p.lijn("rgba(60,32,16,0.4)", 0.6, [[x + i * m * 0.3, y - m * 0.8], [x + i * m * 0.3, y + m * 0.8]]); c.strokeStyle = "#4a4d55"; c.lineWidth = 1.7; c.beginPath(); c.arc(x, y, m * 0.94, 0, ROND); c.stroke(); };
    for (const x of [15, 41, 67]) p.blok("#4a2f1f", x + 4, -19, 18, 5, { diep: 0.5 });
    vat(28, -32, 13.6); vat(56, -32, 13.6); vat(82, -31, 12); vat(42, -56, 13);
    p.tekst("TRIPEL", 28, -30, { maat: 5, kleur: "#3d2414", dik: 800 }); p.tekst("OUD", 56, -33.6, { maat: 4.6, kleur: "#3d2414", dik: 800 }); p.tekst("BRUIN", 56, -28.4, { maat: 4.6, kleur: "#3d2414", dik: 800 }); p.tekst("1743", 42, -54, { maat: 5, kleur: "#3d2414", dik: 800 });
    // Kraantje met een pul eronder
    p.blok("#d9a53a", 26.4, -23, 3.2, 5, { diep: 0.4 }); p.blok("#d9a53a", 24.6, -24.4, 6.8, 2, { diep: 0.3 });
    // Kaasplanken
    for (const y of [-80, -57, -34]) { p.blok("#8a5b38", 111, y, 56, 3.4, { diep: 1 }); }
    for (const x of [111, 164.4]) p.blok("#7a4e2f", x, -94, 2.8, 78, { diep: 0.8 });
    const kaas = (x, y, b, h, kleur) => { p.blok(kleur, x, y - h, b, h, { rond: h * 0.36, diep: 0.9 }); p.blok("rgba(255,255,255,0.24)", x + 2, y - h + 1.4, b - 4, 1.4, { rond: 0.7, diep: 0, rand: 0 }); };
    kaas(116, -80, 22, 10, "#e9b23c"); kaas(141, -80, 20, 9, "#c9452f"); kaas(143, -89, 16, 8, "#e9b23c");
    kaas(115, -57, 24, 11, "#d99a2b"); kaas(142, -57, 21, 10, "#f0c458"); kaas(117, -34, 20, 10, "#c9452f"); kaas(119, -44, 16, 8, "#f0c458");
    // Een aangesneden stuk
    p.vorm("#f5d271", (q) => { q.moveTo(142, -34); q.lineTo(163, -34); q.lineTo(163, -46); q.closePath(); }, { diep: 0.8 }); for (const [x, y, m] of [[156, -37, 1.7], [160, -42, 1.3], [150, -36, 1.2]]) p.bol("#d6a63a", x, y, m, { diep: 0, rand: 0 });
    // Kaars op de zuil
    p.blok("#4a4d55", 97, -62, 6, 2, { diep: 0.5 }); p.blok("#f3ead2", 98.6, -69, 2.8, 7.4, { rond: 0.8, diep: 0.4 });
    // Spinnenweb
    c.strokeStyle = "rgba(255,245,230,0.26)"; c.lineWidth = 0.4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(15, -98); c.lineTo(15 + Math.cos(-0.5 + i * 0.4) * 20, -98 + Math.sin(-0.5 + i * 0.4) * 20); c.stroke(); } for (const m of [7, 12, 17]) { c.beginPath(); c.arc(15, -98, m, -0.5, 1.1); c.stroke(); }
  },
  leef(c, o) {
    const { t, stil } = o;
    vlam(c, t, 100, -69.4, { maat: 1.2, licht: 74 });
    // Het kraantje drupt in een pul
    if (!stil) { const v = (t % 2300) / 2300; if (v < 0.2) vlak(c, "#e9b04a", (q) => q.arc(28, -18 + v * 14, 0.8, 0, ROND)); }
    // De muis op de onderste plank, bezig met de punt kaas
    const kauw = stil ? 0 : Math.sin(t / 120) * 0.5;
    const feest = sinds(o, "kaas", 2600);
    c.save(); c.translate(150, -46.6 + kauw * 0.4 - Math.abs(Math.sin(feest * 14)) * (feest < 1 ? 3 : 0)); 
    streep(c, "#d69a94", 0.8, [-5, 11], [-11, 12], [-13, 8 + kauw]);
    vlak(c, "#8f8a92", (q) => { q.ellipse(-1, 8.6, 5.4, 4, -0.2, 0, ROND); });
    vlak(c, "#9d98a0", (q) => { q.ellipse(4, 5, 3.6, 3, 0.4, 0, ROND); }); 
    for (const x of [1.6, 4.4]) { vlak(c, "#9d98a0", (q) => q.arc(x, 1.6, 2.1, 0, ROND)); vlak(c, "#e2b1ac", (q) => q.arc(x, 1.7, 1.2, 0, ROND)); }
    vlak(c, "#2d2620", (q) => q.arc(5, 4.4, 0.6, 0, ROND)); vlak(c, "#d69a94", (q) => q.arc(7.6, 6.2 + kauw * 0.4, 0.7, 0, ROND));
    if (feest < 1) { // toeter
      const uit = Math.max(0, Math.sin(feest * 16)) * 11;
      streep(c, "#c23a2d", 1.6, [8, 6], [9 + uit, 5]); streep(c, "#f4ead2", 0.7, [8, 6], [9 + uit, 5]); 
      vlak(c, "#e7b532", (q) => { q.moveTo(1, 0.4); q.lineTo(3.6, -6); q.lineTo(5.6, 0.6); q.closePath(); });
    }
    c.restore();
    if (feest < 1) {
      const r = toeval("kaasfeest");
      for (let i = 0; i < 46; i++) { const [vx, vy, los] = [(r() - 0.5) * 120, -60 - r() * 60, r()]; const s = feest * 2.2; const y = -50 + vy * s * 0.62 + 44 * s * s; if (y > -12) continue; c.save(); c.translate(140 + vx * s * 0.42, y); c.rotate(t / 160 + los * 9); vlak(c, ["#e7b532", "#c23a2d", "#4f86a8", "#f4ead2", "#5da05c"][i % 5], (q) => q.rect(-1.2, -0.6, 2.4, 1.3)); c.restore(); }
    }
  },
  raak: [
    [108, -94, 60, 76, ["Toet! Een feestelijk kaasgeluid.", "Toetoet!", "Ze doen het altijd, maar meestal luistert er niemand."], "kaas"],
    [14, -72, 74, 56, "Van wie deze kelder is weet niemand. Het bier staat wel koud."],
    [92, -74, 16, 62, "De kaars brandde al toen de mol hier binnenkwam."],
  ],
};

const SOK = ["#c8553d", "#4f86a8", "#e7b532", "#5d8f6b", "#8c6aa0", "#efe3c8", "#d98a4a", "#3c4a66"];
function sok(c, x, y, i, { m = 1, draai = 0, schaduw = false } = {}) {
  const kleur = SOK[i % SOK.length];
  c.save(); c.translate(x, y); c.rotate(draai); c.scale(i % 3 === 1 ? -m : m, m);
  if (schaduw) { c.shadowColor = "rgba(15,10,24,.45)"; c.shadowBlur = 4; c.shadowOffsetY = 2; }
  const pad = (q) => { q.moveTo(-3, 0); q.lineTo(3, 0); q.lineTo(3, 9); q.quadraticCurveTo(9.4, 11, 9, 14.4); q.quadraticCurveTo(8, 16.4, 0, 15.6); q.quadraticCurveTo(-3.4, 15, -3, 10); q.closePath(); };
  vlak(c, kleur, pad);
  c.shadowColor = "transparent";
  c.save(); c.beginPath(); pad(c); c.clip();
  const twee = SOK[(i * 3 + 5) % SOK.length];
  if (i % 4 === 0) for (let k = 0; k < 4; k++) vlak(c, twee, (q) => q.rect(-5, 3 + k * 4, 16, 1.7));
  else if (i % 4 === 1) for (let k = 0; k < 8; k++) vlak(c, twee, (q) => q.arc(-1.6 + (k % 3) * 3.4, 4 + k * 1.7, 0.8, 0, ROND));
  else if (i % 4 === 2) vlak(c, twee, (q) => { q.arc(8, 14.6, 3.4, 0, ROND); q.arc(-2, 14.6, 3, 0, ROND); });
  vlak(c, "rgba(255,255,255,0.4)", (q) => q.rect(-4, 0, 9, 2));
  c.restore(); c.restore();
}

const sokken = {
  naam: "Waar de sokken blijven", hoog: 140, kleur: "#5f4640", hint: "Er valt om de paar tellen iets zachts.",
  teken(p) {
    const { c } = p;
    const vorm = grot(9, 192, -134, -9, "sokken", 9);
    hol(p, vorm, verloop(c, [0, -134], [0, -10], "#3c4258", "#5b6276"), { diep: 1.4 });
    c.save(); c.beginPath(); vorm(c); c.clip();
    p.vorm("#474d63", (q) => { q.moveTo(0, 0); q.lineTo(0, -50); q.quadraticCurveTo(40, -70, 90, -44); q.quadraticCurveTo(140, -30, 200, -58); q.lineTo(200, 0); q.closePath(); }, { diep: 1 });
    p.blok("#33384a", 0, -17, 200, 20, { diep: 0.9 });
    c.restore();
    // Pijpen van de wasmachines boven
    for (const [x, h] of [[34, 22], [78, 30], [124, 20]]) { p.blok("#9aa3ab", x - 6, -146, 12, h + 8, { diep: 1.1 }); p.blok("#b7bfc6", x - 7.6, -142 + h, 15.2, 5, { rond: 1, diep: 0.8 }); p.vorm("#23222b", (q) => q.ellipse(x, -137 + h, 6, 1.7, 0, 0, ROND), { diep: 0, rand: 0 }); }
    // Waslijn met enkele sokken
    const lijn = (x) => -92 + Math.sin(((x - 14) / 152) * Math.PI) * 10;
    p.lijn("#d9cfb8", 0.9, Array.from({ length: 20 }, (_, i) => [14 + i * 8, lijn(14 + i * 8)]), { diep: 0.5 });
    for (let i = 0; i < 9; i++) { const x = 24 + i * 16; if (i === 6) continue; sok(c, x, lijn(x), i + 1, { m: 1.05, schaduw: true }); p.blok("#e3c184", x - 0.9, lijn(x) - 2, 1.8, 4.6, { diep: 0.3 }); }
    // Twee manden
    const mand = (x, woord) => { p.vorm("#a97c4e", (q) => { q.moveTo(x, -34); q.lineTo(x + 30, -34); q.lineTo(x + 27, -13); q.lineTo(x + 3, -13); q.closePath(); }, { diep: 1.1 }); for (let i = 0; i < 3; i++) p.lijn("rgba(70,40,18,0.4)", 0.8, [[x + 1, -29 + i * 5.4], [x + 29, -29 + i * 5.4]]); bordje(p, x + 5, -20, 20, [woord], { maat: 4.6 }); };
    // De berg
    const r = toeval("sokkenberg");
    for (let i = 0; i < 74; i++) { const v = r(); const x = 106 + (r() - 0.5) * 96 * (1 - v * 0.72); sok(c, x, -30 - v * 26, i, { m: 1.02, draai: r() * 6, schaduw: true }); }
    for (let i = 0; i < 5; i++) { sok(c, 18 + i * 5, -44 + (i % 2) * 3, i * 3 + 2, { draai: (r() - 0.5) * 2 }); } mand(13, "LINKS");
    p.vorm("#2a2f40", (q) => q.ellipse(28, -34, 0.1, 0.1, 0, 0, ROND), { diep: 0, rand: 0 });
    // Web van de spin
    c.strokeStyle = "rgba(235,240,255,0.34)"; c.lineWidth = 0.45; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(152, -128); c.lineTo(152 + Math.cos(0.3 + i * 0.5) * 34, -128 + Math.sin(0.3 + i * 0.5) * 34); c.stroke(); } for (const m of [9, 17, 25]) { c.beginPath(); c.arc(152, -128, m, 0.2, 2.9); c.stroke(); }
  },
  leef(c, o) {
    const { t, stil } = o;
    gloed(c, 60, -60, 90, "190,205,255", 0.13);
    // Om de paar tellen valt er een
    if (!stil) for (const [i, [x, y0, duur]] of [[34, -110, 8300], [78, -102, 6100], [124, -112, 7400]].entries()) {
      const n = Math.floor(t / duur + i * 0.37);
      const v = ((t / duur + i * 0.37) % 1) * duur;
      const val = v / 1000;
      const y = y0 + 12 * val + 26 * val * val;
      const tot = i === 0 ? -48 : i === 1 ? -44 : -60;
      if (y < tot) sok(c, x + Math.sin(val * 4 + i) * 3, y, n * 3 + i, { draai: Math.sin(val * 3 + i) * 0.7 });
      else if (v < 5200) { c.globalAlpha = klem((5200 - v) / 500); sok(c, x + 2, tot, n * 3 + i, { draai: 1.2 + i }); c.globalAlpha = 1; }
    }
    // De spin breit door
    const zak = stil ? 0 : Math.sin(t / 1400) * 2.4;
    const groet = sinds(o, "spin", 1500);
    const [x, y] = [152, -84 + zak];
    streep(c, "rgba(235,240,255,0.6)", 0.5, [x, -128], [x, y - 8]);
    for (let i = 0; i < 8; i++) {
      const kant = i < 4 ? -1 : 1;
      const n = i % 4;
      const breit = !stil && n === 0 ? Math.sin(t / 150 + kant) * 1.6 : 0;
      const op = kant === 1 && n === 3 && groet < 1 ? Math.sin(groet * Math.PI) : 0;
      const knie = [x + kant * (9 + n * 1.6), y - 7 + n * 4 - op * 8];
      const voet = [x + kant * (12.6 + n * 1.2) + breit, y + 3 + n * 4.4 - op * 24];
      streep(c, "#23222b", 1.2, [x + kant * 4, y - 1 + n], knie, voet);
      c.save(); c.translate(...voet); c.rotate(kant * 0.2 + op * 2.6 * kant); vlak(c, SOK[(i * 5 + 2) % 8], (q) => { q.moveTo(-1.2, -3.4); q.lineTo(1.2, -3.4); q.lineTo(1.3, 0); q.lineTo(3.2 * kant, 1.5); q.lineTo(-1.2 * kant, 1.7); q.closePath(); }); c.restore();
    }
    vlak(c, "#2f2d38", (q) => q.ellipse(x, y - 1, 7, 6.6, 0, 0, ROND)); vlak(c, "#3b3946", (q) => q.arc(x, y + 5.6, 4.6, 0, ROND));
    for (const d of [-1.9, 1.9]) { vlak(c, "#fff", (q) => q.arc(x + d, y + 5, 1.6, 0, ROND)); vlak(c, "#23222b", (q) => q.arc(x + d * 0.8, y + 5.5, 0.75, 0, ROND)); }
    // Breinaalden met een halve sok
    const tik = stil ? 0 : Math.sin(t / 150) * 0.25;
    streep(c, "#e9dcc0", 0.8, [x - 8, y + 10 + tik * 4], [x + 5, y + 14]); streep(c, "#e9dcc0", 0.8, [x + 8, y + 10 - tik * 4], [x - 5, y + 14]);
    vlak(c, "#c8553d", (q) => { q.moveTo(x - 4.4, y + 13); q.lineTo(x + 4.4, y + 13); q.lineTo(x + 4, y + 21); q.lineTo(x - 4, y + 21); q.closePath(); }); for (let i = 0; i < 3; i++) vlak(c, "#efe3c8", (q) => q.rect(x - 4.2, y + 14.6 + i * 2.4, 8.4, 0.9));
  },
  raak: [
    [132, -98, 42, 40, ["Ik heb er nog twee nodig.", "Acht poten, acht verschillende. Dat is mode.", "Zeg boven maar dat ze er niet meer om hoeven te vragen."], "spin"],
    [10, -52, 38, 42, "Links. Voor rechts is nooit een mand geweest."],
    [52, -66, 84, 54, "Alle sokken die ooit uit een wasmachine verdwenen. Er zit geen enkel paar bij."],
    [20, -96, 130, 26, "Deze hangt hier al sinds 1988 te drogen."],
  ],
};

const station = {
  naam: "Station Onder de Kom", hoog: 146, kleur: "#4f4448", hint: "Er rijdt iets langs.",
  teken(p, { L, R }) {
    const { c } = p;
    hol(p, (q) => q.rect(L - 20, -138, R - L + 40, 128), verloop(c, [0, -138], [0, -40], "#d9d3bf", "#c3bda8"), { diep: 1.5 });
    c.save(); c.beginPath(); c.rect(L - 20, -138, R - L + 40, 128); c.clip();
    // Tegels
    c.strokeStyle = "rgba(96,88,72,0.2)"; c.lineWidth = 0.5;
    for (let y = -138; y < -40; y += 7) { c.beginPath(); c.moveTo(L - 20, y); c.lineTo(R + 20, y); c.stroke(); for (let x = L - 20 + (Math.round(y / 7) % 2) * 6; x < R + 20; x += 12) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 7); c.stroke(); } }
    for (const y of [-127, -61]) { p.blok("#2f6b63", L - 20, y, R - L + 40, 5, { diep: 0.3 }); p.blok("#e0b23f", L - 20, y + 5, R - L + 40, 1.2, { diep: 0, rand: 0 }); }
    // Spoor en tunnelwand
    p.blok("#2b262d", L - 20, -44, R - L + 40, 18, { diep: 0.5, rand: 0 });
    for (let x = L - 20; x < R + 20; x += 9) p.blok("#5b4a3c", x, -33, 5, 3, { diep: 0.2 });
    p.blok("#9aa3ab", L - 20, -35, R - L + 40, 1.6, { diep: 0.3 });
    c.restore();
    // Perron
    p.blok("#8c8478", L - 20, -28, R - L + 40, 20, { diep: 1.6 }); p.blok("#e0b23f", L - 20, -28, R - L + 40, 2.2, { diep: 0.1 });
    for (let x = L - 10; x < R; x += 23) p.lijn("rgba(40,32,40,0.24)", 0.6, [[x, -25], [x - 5, -9]]);
    // Naambord
    p.blok("#1f5aa6", 30, -114, 78, 17, { rond: 1.4, diep: 1 }); p.blok("rgba(255,255,255,0.9)", 31.6, -112.4, 74.8, 13.8, { rond: 1, diep: 0, rand: 0 }); p.blok("#1f5aa6", 32.6, -111.4, 72.8, 11.8, { rond: 0.8, diep: 0, rand: 0 }); p.tekst("ONDER DE KOM", 69, -102.8, { maat: 7.6, dik: 800 });
    // Vertrekbord
    p.lijn("#4a4d55", 1, [[126, -140], [126, -119]]); p.lijn("#4a4d55", 1, [[160, -140], [160, -119]]);
    p.blok("#22242b", 118, -120, 50, 25, { rond: 1.4, diep: 1.1 });
    // Affiche
    p.blok("#efe3c8", 14, -92, 24, 30, { diep: 0.8 }); p.blok("#c8553d", 16, -90, 20, 16, { diep: 0.1, rand: 0 }); p.vorm("#f7efdc", (q) => { q.moveTo(26, -88); q.quadraticCurveTo(33, -82, 26, -76); q.quadraticCurveTo(19, -82, 26, -88); }, { diep: 0.3 }); p.tekst("OMHOOG?", 26, -69, { maat: 4.6, kleur: "#3a2a20", dik: 800 }); p.tekst("NEEM DE TRAP", 26, -64.4, { maat: 2.9, kleur: "#3a2a20", dik: 700 });
    // Lampen
    for (let x = L + 46; x < R; x += 78) { p.lijn("#4a4d55", 0.8, [[x, -140], [x, -131]]); p.vorm("#3a3d45", (q) => { q.moveTo(x - 9, -123); q.quadraticCurveTo(x, -135, x + 9, -123); q.closePath(); }, { diep: 0.7 }); }
    // Bankje
    p.blok("#7a4e2f", 54, -31, 48, 3, { diep: 0.8 }); p.blok("#7a4e2f", 54, -42, 48, 4, { diep: 0.8 }); for (const x of [58, 95]) p.blok("#3b3e46", x, -42, 2.4, 25, { diep: 0.5 });
    // Koffer
    p.blok("#9a5a35", 106, -28, 17, 12, { rond: 1.6, diep: 1 }); p.blok("#c98a55", 110, -28, 1.6, 12, { diep: 0, rand: 0 }); p.blok("#c98a55", 117.6, -28, 1.6, 12, { diep: 0, rand: 0 }); p.lijn("#5f3820", 1, [[112, -28], [112, -30.6], [117, -30.6], [117, -28]]);
  },
  leef(c, o) {
    const { t, stil, datum } = o;
    for (let x = 46 - 78 * 4; x < 500; x += 78) gloed(c, x, -122, 40, "255,240,200", 0.3);
    // Tekst op het vertrekbord
    c.textAlign = "left"; c.font = "700 4.6px Overpass, Arial, sans-serif"; c.fillStyle = "#ffcf5c";
    const regels = [["Boven", "+41 jaar"], ["Heel diep", "+3 min"], ["Nergens", "op tijd"]];
    regels.forEach(([a, b], i) => { if (i === 0 && !stil && Math.floor(t / 700) % 5 === 0) return; c.textAlign = "left"; c.fillText(a, 121.4, -112.4 + i * 7); c.textAlign = "right"; c.fillText(b, 165, -112.4 + i * 7); });
    // De metro komt langs, stopt niet
    const RONDE = 15000;
    const v = stil ? -1 : (t % RONDE) / 5200;
    if (v >= 0 && v <= 1) {
      const kop = -420 + v * 1240;
      c.save(); c.beginPath(); c.rect(-520, -138, 1240, 110); c.clip();
      for (let w = 0; w < 3; w++) {
        const x = kop - w * 132;
        vlak(c, "#c9402f", (q) => q.roundRect(x - 128, -88, 128, 56, w ? 4 : [4, 16, 8, 4])); vlak(c, "#efe7d4", (q) => q.rect(x - 128, -58, w ? 128 : 127, 5)); vlak(c, "#8f2a20", (q) => q.rect(x - 128, -38, 126, 5));
        for (let i = 0; i < 5; i++) {
          vlak(c, "#ffe9b0", (q) => q.roundRect(x - 121 + i * 24, -80, 18, 18, 2.4));
          // Wie zitten erin? Kippen.
          if ((i + w) % 2 === 0) { const wip = Math.sin(t / 90 + i) * 0.6; vlak(c, "#fbf7ec", (q) => { q.ellipse(x - 111 + i * 24, -65 + wip, 5, 4.4, 0, Math.PI, 0); q.arc(x - 108 + i * 24, -70 + wip, 3, 0, ROND); }); vlak(c, "#d8493c", (q) => { q.arc(x - 109 + i * 24, -73.4 + wip, 1.3, 0, ROND); q.arc(x - 107 + i * 24, -73.6 + wip, 1.3, 0, ROND); }); vlak(c, "#e9a23a", (q) => { q.moveTo(x - 105.2 + i * 24, -70.6 + wip); q.lineTo(x - 102.4 + i * 24, -69.6 + wip); q.lineTo(x - 105.2 + i * 24, -68.8 + wip); q.closePath(); }); vlak(c, "#2d2620", (q) => q.arc(x - 107.4 + i * 24, -70.6 + wip, 0.5, 0, ROND)); }
        }
        gloed(c, x - 64, -70, 80, "255,225,150", 0.22);
      }
      gloed(c, kop + 6, -46, 60, "255,245,205", 0.7);
      vlak(c, "#fff7da", (q) => q.arc(kop - 5, -45, 2.6, 0, ROND));
      c.restore();
    }
    // De slak wacht
    const wind = v >= 0 && v <= 1 ? Math.sin(v * Math.PI) : 0;
    const kijk = stil ? 0 : Math.sin(t / 1900) * 1.2 - wind * 2;
    const x = 74;
    vlak(c, "#c9b48c", (q) => { q.moveTo(x - 13, -31); q.quadraticCurveTo(x - 4, -36, x + 8, -34); q.quadraticCurveTo(x + 13, -34, x + 13 + kijk * 0.3, -42); q.quadraticCurveTo(x + 18, -45, x + 18, -38); q.quadraticCurveTo(x + 18, -31, x + 10, -31); q.closePath(); });
    vlak(c, "#9a5a35", (q) => q.arc(x - 1, -39, 8, 0, ROND)); c.strokeStyle = "#e2b077"; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 40; i++) { const h = i * 0.36; const m = 7 - i * 0.17; c.lineTo(x - 1 + Math.cos(h) * m, -39 + Math.sin(h) * m); } c.stroke();
    for (const d of [0, 3.6]) { streep(c, "#c9b48c", 1.1, [x + 14 + d * 0.8, -42], [x + 14 + d + kijk, -49]); vlak(c, "#2d2620", (q) => q.arc(x + 14 + d + kijk, -49.4, 1, 0, ROND)); }
    vlak(c, "#33506e", (q) => { q.ellipse(x + 15.6, -44, 5.4, 1.2, 0, 0, ROND); q.rect(x + 12.4, -47.6, 6.4, 3.6); });
    // Stationsklok loopt op de echte tijd
    vlak(c, "#fbf6e6", (q) => q.arc(114.5, -78, 7.4, 0, ROND)); c.strokeStyle = "#22242b"; c.lineWidth = 1.4; c.stroke();
    const uur = datum.getHours() + datum.getMinutes() / 60;
    for (const [h, l, d] of [[(uur / 12) * ROND, 3.6, 1.2], [((datum.getMinutes() + datum.getSeconds() / 60) / 60) * ROND, 5.6, 0.8]]) streep(c, "#22242b", d, [114.5, -78], [114.5 + Math.sin(h) * l, -78 - Math.cos(h) * l]);
    streep(c, "#c23a2d", 0.5, [114.5, -78], [114.5 + Math.sin((datum.getSeconds() / 60) * ROND) * 6, -78 - Math.cos((datum.getSeconds() / 60) * ROND) * 6]);
  },
  raak: [
    [58, -56, 40, 32, ["Ik ben op tijd vertrokken.", "Hij stopt vast een keer.", "Is deze plek nog vrij? Nee."]],
    [104, -34, 22, 20, "Er zit een heel huis in."],
    [116, -122, 54, 28, "De metro naar boven heeft 41 jaar vertraging. Er is een vervangende ladder."],
    [28, -116, 82, 20, "Nooit officieel geopend. Toch rijdt er om het kwartier iets langs."],
    [12, -94, 28, 34, "Een oude affiche. Reclame voor de trap."],
    [0, -90, 200, 48, "Alleen voor kippen, staat er op het kaartje."],
  ],
};

const LAGEN = [kabels, slaper, kelder, sokken, station, ...DIEP];
/** De laag van meter `n` (de eerste is 1). */
const gewone = new Map();
export const laagOp = (n) => LAGEN[n - 1] || gewone.get(n) || gewone.set(n, gewoon(n)).get(n);
export { KERN, LAGEN, OVERKANT };

// ---------------------------------------------------------------------------
// Helemaal onderaan: de mol
// ---------------------------------------------------------------------------

/** `gezegd` is wat hij zegt als je hem aantikt. */
const MOL = ["Ik graaf zodra jullie sleutelen.", "Eén klus is één meter. Zo is het afgesproken.", "Ik zie niks, maar ik hoor alles.", "Heeft er iemand aan een boterham gedacht?", "Die helm is voor de vorm. Er valt hier niks naar beneden behalve ik."];

export const GRAVEN = {
  naam: "", hoog: 136, kleur: "#3f3236",
  teken(p, { L, R, meters }) {
    const { c } = p;
    const kuil = (q) => { q.moveTo(20, -150); q.lineTo(20, -96); q.quadraticCurveTo(14, -52, 36, -34); q.quadraticCurveTo(70, -20, 112, -26); q.quadraticCurveTo(168, -24, 184, -44); q.quadraticCurveTo(196, -70, 193, -150); q.closePath(); };
    hol(p, kuil, verloop(c, [0, -140], [0, -24], "#2b2025", "#5b4745"), { diep: 1.5 });
    c.save(); c.beginPath(); kuil(c); c.clip();
    const r = toeval("kuil");
    // Verse aarde
    p.vorm("#6d5349", (q) => { q.moveTo(10, 0); q.lineTo(10, -40); q.quadraticCurveTo(26, -62, 46, -58); q.quadraticCurveTo(62, -54, 72, -36); q.quadraticCurveTo(130, -30, 200, -46); q.lineTo(200, 0); q.closePath(); }, { diep: 1.2 });
    for (let i = 0; i < 26; i++) p.bol(meng("#6d5349", r() < 0.5 ? "#e9d2b0" : "#1d1418", 0.25), 22 + r() * 46, -36 - r() * 18, 0.8 + r() * 2.2, { diep: 0.4 });
    c.restore();
    // Emmer aan een touw
    p.lijn("#c9b48c", 0.8, [[150, -150], [150, -66]]); p.lijn("#4a4d55", 0.8, [[143, -56], [150, -66], [157, -56]]);
    p.vorm("#8b9299", (q) => { q.moveTo(142, -57); q.lineTo(158, -57); q.lineTo(155.6, -42); q.lineTo(144.4, -42); q.closePath(); }, { diep: 1 }); p.vorm("#6d5349", (q) => { q.moveTo(143, -57); q.quadraticCurveTo(150, -64, 157, -57); q.closePath(); }, { diep: 0.3 });
    // Lantaarn en trommeltje
    p.blok("#3a3d45", 122, -36, 9, 2, { diep: 0.5 }); p.blok("#ffe6a6", 123.4, -45, 6.2, 9, { rond: 1, diep: 0.2 }); p.blok("#3a3d45", 122, -47, 9, 2.4, { rond: 0.8, diep: 0.5 }); p.lijn("#3a3d45", 0.8, [[123, -47], [126.5, -52], [130, -47]]);
    bordje(p, 34, -66, 38, [`${meters} METER`], { maat: 6.4, kleur: "#f0d24c", paal: 14, scheef: -0.05 });
  },
  leef(c, o) {
    const { t, stil } = o;
    const f = stil ? 1 : flakker(t);
    gloed(c, 126.5, -41, 74, "255,205,120", 0.6 * f);
    // Hij graaft tot je hem aantikt, dan kijkt hij op
    const praat = sinds(o, "mol", 3600) < 1;
    const slag = stil || praat ? 0 : (t % 1500) / 1500;
    const steek = Math.sin(Math.min(1, slag * 2.4) * Math.PI) * (slag < 0.42 ? 1 : 0);
    const gooi = slag > 0.42 && slag < 0.8 ? Math.sin(((slag - 0.42) / 0.38) * Math.PI) : 0;
    c.save(); c.translate(94, -29 + steek * 1.2);
    // Schep
    c.save(); c.translate(-9, -13); c.rotate(-0.5 + steek * 0.55 - gooi * 1.25);
    streep(c, "#a97c4e", 1.8, [0, -14], [0, 12]); streep(c, "#a97c4e", 1.8, [-3, -14], [3, -14]);
    vlak(c, "#a9b2b9", (q) => { q.moveTo(-4, 11); q.lineTo(4, 11); q.quadraticCurveTo(4, 19, 0, 21.4); q.quadraticCurveTo(-4, 19, -4, 11); });
    if (gooi > 0.1) vlak(c, "#7c6156", (q) => q.ellipse(0, 14, 4.6, 3.4, 0, 0, ROND));
    c.restore();
    // Lijf
    c.save(); c.shadowColor = "rgba(8,5,18,.5)"; c.shadowBlur = 5; c.shadowOffsetY = 2;
    vlak(c, "#37303c", (q) => { q.moveTo(-11, 1); q.quadraticCurveTo(-14.6, -21, 0, -25); q.quadraticCurveTo(14.6, -21, 12, 1); q.closePath(); });
    c.restore();
    vlak(c, "#4a4250", (q) => q.ellipse(-0.4, -7, 7.4, 8, 0, 0, ROND));
    for (const x of [-6, 6.4]) vlak(c, "#e2a498", (q) => q.ellipse(x, 1, 4.4, 1.9, 0, 0, ROND));
    // Kop: naar voren of naar jou
    const kop = praat ? 0 : -3 - steek * 2;
    const ky = -26 + steek * 3;
    vlak(c, "#37303c", (q) => q.ellipse(kop, ky, 9.4, 8.6, 0, 0, ROND));
    vlak(c, "#e2a498", (q) => q.ellipse(kop + (praat ? 0 : -7.4), ky + 2.6, praat ? 3.4 : 4.4, 2.7, 0, 0, ROND)); vlak(c, "#c97f76", (q) => q.arc(kop + (praat ? 0 : -11), ky + 2, 1.2, 0, ROND));
    // Brilletje
    c.strokeStyle = "#e9e2d0"; c.lineWidth = 0.7;
    for (const d of praat ? [-3.6, 3.6] : [-4.6, 1]) { c.beginPath(); c.arc(kop + d, ky - 1.8, 2.3, 0, ROND); c.fillStyle = "rgba(255,255,255,0.2)"; c.fill(); c.stroke(); streep(c, "#17121a", 0.7, [kop + d - 1, ky - 1.8], [kop + d + 1, ky - 1.8]); c.strokeStyle = "#e9e2d0"; }
    // Helm met lamp
    vlak(c, "#efb52f", (q) => { q.moveTo(kop - 10.4, ky - 4); q.quadraticCurveTo(kop - 9, ky - 14.4, kop, ky - 14.4); q.quadraticCurveTo(kop + 9, ky - 14.4, kop + 10.4, ky - 4); q.closePath(); }); vlak(c, "#cf9620", (q) => q.roundRect(kop - 12, ky - 5, 24, 2.2, 1)); vlak(c, "rgba(255,255,255,0.35)", (q) => q.roundRect(kop - 1.4, ky - 14, 2.8, 9, 1.2));
    const lx = kop + (praat ? 0 : -6);
    vlak(c, "#fff6d2", (q) => q.arc(lx, ky - 8, 2.4, 0, ROND));
    // Handen
    for (const [x, y] of [[-10 - gooi * 3, -14 - gooi * 6], [-5 - gooi * 5, -8 - gooi * 3]]) { streep(c, "#37303c", 4, [x > -8 ? 3 : -5, -17], [x, y]); vlak(c, "#e2a498", (q) => q.arc(x, y, 2.6, 0, ROND)); }
    c.restore();
    gloed(c, 94 + lx, -63 + steek * 4, praat ? 46 : 30, "255,240,190", 0.6);
    if (!praat && !stil) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = verloop(c, [84, -60], [54, -24], "rgba(255,240,190,0.22)", "rgba(255,240,190,0)"); c.beginPath(); c.moveTo(84, -61 + steek * 4); c.lineTo(30, -44); c.lineTo(66, -14); c.fill(); c.restore(); }
    // Kluitjes vliegen naar de hoop
    if (gooi > 0) { const r = toeval(Math.floor(t / 1500)); const k = (slag - 0.42) / 0.38; for (let i = 0; i < 7; i++) { const [vx, h, m] = [-18 - r() * 26, 20 + r() * 16, 0.8 + r() * 1.6]; vlak(c, "#8a6d5f", (q) => q.arc(76 + vx * k, -44 - Math.sin(k * Math.PI) * h + k * 6, m, 0, ROND)); } }
  },
  raak: [[72, -80, 46, 58, MOL, "mol"], [138, -70, 24, 32, "Voor de aarde. En één keer voor de lunch."]],
};
