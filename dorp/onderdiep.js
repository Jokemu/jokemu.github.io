// De diepere lagen: alles vanaf zes meter. Zelfde vorm als in onderlagen.js, en hier geldt al helemaal:
// niet verder lezen als je verrast wilt worden.

import * as G from "./gebouwen.js?v=8";
import { maanfase } from "./lucht.js?v=3";
import { ROND, bordje, flakker, gloed, grot, hol, klem, meng, snurk, streep, toeval, verloop, vlak, vlam } from "./onderhulp.js?v=1";

const sinds = (o, sleutel, duur) => (o.tel[sleutel] == null ? 1 : klem((o.t - o.tel[sleutel]) / duur));
const golfje = (v) => Math.sin(klem(v) * Math.PI);
const zacht = (v) => v * v * (3 - 2 * v);
/** Bewaart kleine dingen die je beneden hebt opgelost. */
const lees = (sleutel) => { try { return JSON.parse(localStorage.getItem(sleutel) || "null"); } catch { return null; } };
const bewaar = (sleutel, wat) => { try { localStorage.setItem(sleutel, JSON.stringify(wat)); } catch {} };

// ---------------------------------------------------------------------------
// 6 m
// ---------------------------------------------------------------------------

const RUG = ["#8f3b34", "#2f5d57", "#c08a34", "#33506e", "#6b4a7a", "#a8683f", "#4f7a45", "#d9c9a4", "#7a2f3d", "#3c4a66"];
const boeken = {
  naam: "De bibliotheek", hoog: 146, kleur: "#54433f", hint: "Er slaat iemand een bladzijde om.",
  teken(p) {
    const { c } = p;
    const zaal = (q) => { q.moveTo(9, -10); q.lineTo(9, -112); q.quadraticCurveTo(100, -160, 192, -112); q.lineTo(192, -10); q.closePath(); };
    hol(p, zaal, verloop(c, [0, -140], [0, -10], "#4a2f2a", "#6d4636"), { diep: 1.4 });
    c.save(); c.beginPath(); zaal(c); c.clip();
    const r = toeval("boeken");
    // Kasten tot aan het plafond
    for (const [x, b] of [[12, 49], [64, 49], [116, 49]]) {
      p.blok("#4a2a1e", x, -150, b, 134, { diep: 1 });
      for (let rij = 0; rij < 8; rij++) {
        const y = -26 - rij * 15.4;
        p.blok("#2c1812", x + 2.4, y - 12.6, b - 4.8, 13, { diep: 0.1, rand: 0 });
        let bx = x + 3;
        while (bx < x + b - 6) {
          const [w, h] = [1.9 + r() * 2.9, 8 + r() * 4];
          if (r() < 0.07) { c.save(); c.translate(bx + 1, y); c.rotate(0.24); p.blok(RUG[Math.floor(r() * 10)], 0, -h, w, h, { diep: 0.3 }); c.restore(); bx += w + 3; continue; }
          if (r() < 0.06) { bx += 5; continue; }
          const kleur = RUG[Math.floor(r() * 10)];
          p.blok(kleur, bx, y - h, w, h, { diep: 0.25, rand: 0.22 });
          if (w > 3) { vlak(c, "rgba(255,226,160,0.6)", (q) => { q.rect(bx + 0.5, y - h * 0.8, w - 1, 0.6); q.rect(bx + 0.5, y - h * 0.3, w - 1, 0.6); }); }
          bx += w + 0.2;
        }
        p.blok("#7a4a30", x + 1.4, y, b - 2.8, 2.4, { diep: 0.6 });
      }
    }
    p.blok("#5c3526", 0, -20, 200, 14, { diep: 1, rand: 0.14 });
    c.restore();
    // Schuifladder langs de kast
    p.lijn("#d0a060", 1.8, [[44, -14], [60, -120]], { diep: 0.7 }); p.lijn("#d0a060", 1.8, [[53, -14], [69, -120]], { diep: 0.7 });
    for (let i = 1; i < 11; i++) p.lijn("#b98a4c", 1.4, [[44 + i * 1.5, -14 - i * 9.8], [53 + i * 1.5, -14 - i * 9.8]], { diep: 0.4 });
    // Lessenaar, stapels en een groene lamp
    p.blok("#8a5a34", 84, -36, 58, 4, { diep: 1 }); for (const x of [88, 134]) p.blok("#744a2a", x, -32, 4, 18, { diep: 0.7 });
    for (const [x, n] of [[72, 5], [148, 7]]) for (let i = 0; i < n; i++) p.blok(RUG[(i * 3 + x) % 10], x + (r() - 0.5) * 3, -17 - i * 3.6, 14, 3.4, { diep: 0.5 });
    p.blok("#c79a3c", 131, -39, 8, 2.6, { rond: 1, diep: 0.5 }); p.lijn("#c79a3c", 1.2, [[135, -39], [135, -50]]); p.vorm("#3f8a63", (q) => { q.moveTo(125, -48); q.quadraticCurveTo(127, -56, 135, -56); q.quadraticCurveTo(143, -56, 145, -48); q.closePath(); }, { diep: 0.7 });
    // Kaartenbak
    p.blok("#744a2a", 14, -40, 24, 24, { diep: 1 }); for (let i = 0; i < 6; i++) { const [x, y] = [15.6 + (i % 2) * 10.6, -38 + Math.floor(i / 2) * 7.4]; p.blok("#93603a", x, y, 9.8, 6.4, { diep: 0.3 }); p.blok("#f3ead2", x + 2.4, y + 1.2, 5, 2, { diep: 0, rand: 0 }); }
    bordje(p, 18, -40, 16, ["STILTE"], { maat: 3.8 });
  },
  leef(c, o) {
    const { t, stil } = o;
    gloed(c, 135, -46, 62, "210,255,190", 0.4);
    gloed(c, 60, -128, 90, "255,200,120", 0.2);
    // Het open boek, met een bladzijde die omgaat
    vlak(c, "#f7efdc", (q) => { q.moveTo(98, -37); q.quadraticCurveTo(104, -40.6, 111, -37.4); q.quadraticCurveTo(118, -40.6, 124, -37); q.lineTo(124, -36); q.lineTo(98, -36); q.closePath(); });
    const v = stil ? 1 : (t % 4200) / 900;
    if (v < 1) vlak(c, "#fffaf0", (q) => { const h = Math.cos(v * Math.PI); q.moveTo(111, -37.4); q.quadraticCurveTo(111 + h * 7, -42 - Math.sin(v * Math.PI) * 7, 111 + h * 13, -37.4 - Math.sin(v * Math.PI) * 9); q.lineTo(111, -37); q.closePath(); });
    // De boekenworm
    const sst = sinds(o, "worm", 2600) < 1;
    const wieg = stil ? 0 : Math.sin(t / 900) * 1.3;
    const kop = [97 + wieg * 0.4 + (sst ? 3 : 0), -54 + (sst ? -3 : wieg * 0.5)];
    c.lineCap = "round"; c.strokeStyle = "#5d9150"; c.lineWidth = 7.4; c.beginPath(); c.moveTo(84, -16); c.bezierCurveTo(70, -22, 92, -34, 86, -42); c.quadraticCurveTo(83, -50, kop[0] - 2, kop[1] + 2); c.stroke();
    c.strokeStyle = "rgba(255,255,220,0.25)"; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(83.4 + Math.sin(i) * 2, -22 - i * 5.4, 3, 0.2, 2.4); c.stroke(); }
    vlak(c, "#6ba35c", (q) => q.arc(kop[0], kop[1], 6.4, 0, ROND));
    c.strokeStyle = "#2d2620"; c.lineWidth = 0.8;
    for (const d of [-0.4, 5]) { vlak(c, "rgba(255,255,255,0.86)", (q) => q.arc(kop[0] + d, kop[1] - 0.6, 2.5, 0, ROND)); c.beginPath(); c.arc(kop[0] + d, kop[1] - 0.6, 2.5, 0, ROND); c.stroke(); vlak(c, "#2d2620", (q) => q.arc(kop[0] + d + (sst ? 0 : 0.8), kop[1] - 0.4 + (sst ? 0 : 1), 0.8, 0, ROND)); }
    if (sst) { vlak(c, "#2d2620", (q) => q.arc(kop[0] + 2.6, kop[1] + 3.6, 0.9, 0, ROND)); }
    else streep(c, "#2d2620", 0.6, [kop[0] + 1, kop[1] + 3.6], [kop[0] + 4, kop[1] + 3.8]);
    // Een boek dat uit zichzelf uit de kast komt
    const b = golfje(sinds(o, "boek", 2600));
    c.save(); c.translate(82, -86.4); c.scale(1 + b * 0.34, 1 + b * 0.34); vlak(c, "#8f3b34", (q) => q.rect(-2.4, -12, 4.8, 12)); vlak(c, "#e9c676", (q) => { q.rect(-1.6, -9.6, 3.2, 0.7); q.rect(-1.6, -3, 3.2, 0.7); }); c.restore();
  },
  raak: [
    [74, -66, 34, 52, ["Ssst.", "U bent 41 jaar te laat met terugbrengen.", "Ik lees ze niet. Ik eet ze. Maar wel van voor naar achter."], "worm"],
    [66, -104, 46, 26, ["“Waarom heet kip kip”, deel 1 van 9.", "“De 924 voor beginners”. De laatste bladzijde ontbreekt.", "“Grote woorden”. Het is een heel dun boekje.", "“Koken met een tosti-ijzer in de regen”."], "boek"],
    [10, -56, 32, 42, "Alles op alfabet, behalve de C. Die is uitgeleend."],
    [114, -112, 50, 60, "Alle boeken die ooit zijn geleend en nooit teruggebracht."],
  ],
};

// ---------------------------------------------------------------------------
// 7 m
// ---------------------------------------------------------------------------

const BOT = "#efe5cc";
const LAMPEN = [[151, -46], [140, -49]];
const fossiel = {
  naam: "Een heel oud exemplaar", hoog: 128, kleur: "#6b5a4c", hint: "Hij stuit op iets hards. Bot, of toch staal.",
  teken(p, { L, R }) {
    const { c } = p;
    const vorm = grot(8, 193, -122, -9, "fossiel", 8);
    hol(p, vorm, verloop(c, [0, -122], [0, -9], "#c2a47c", "#a98760"), { diep: 1.2 });
    c.save(); c.beginPath(); vorm(c); c.clip();
    const r = toeval("fossiel");
    for (let i = 0; i < 7; i++) p.lijn(i % 2 ? "rgba(90,60,40,0.22)" : "rgba(255,240,210,0.2)", 1.4 + r() * 2, Array.from({ length: 12 }, (_, k) => [k * 19, -112 + i * 15 + Math.sin(k + i) * 3]));
    for (let i = 0; i < 60; i++) p.bol(r() < 0.5 ? "#8e6f4e" : "#d9bf97", r() * 200, -120 + r() * 108, 0.5 + r() * 1.4, { diep: 0.1 });
    c.restore();
    const bot = (dik, ...punten) => { p.lijn(BOT, dik, punten, { diep: 0.9 }); for (const [x, y] of [punten[0], punten.at(-1)]) p.bol(BOT, x, y, dik * 0.72, { diep: 0.4 }); };
    // De daklijn is zijn ruggengraat, met wervels
    const dak = [[24, -50], [38, -64], [56, -76], [76, -82], [94, -80], [108, -68], [122, -56], [142, -51], [158, -46]];
    p.lijn("#d9ccaa", 2.4, dak, { diep: 0.8 });
    for (let i = 0; i < dak.length - 1; i++) for (let k = 0; k < 3; k++) { const v = k / 3; const [x, y] = [dak[i][0] + (dak[i + 1][0] - dak[i][0]) * v, dak[i][1] + (dak[i + 1][1] - dak[i][1]) * v]; c.save(); c.translate(x, y); c.rotate(Math.atan2(dak[i + 1][1] - dak[i][1], dak[i + 1][0] - dak[i][0])); p.blok(BOT, -1.9, -2.6, 3.8, 5.2, { rond: 1.3, diep: 0.6 }); p.blok(BOT, -0.6, -5, 1.2, 3, { rond: 0.5, diep: 0.3 }); c.restore(); }
    // Ribben tot op de dorpel
    p.lijn("#d9ccaa", 2.6, [[26, -30], [40, -27], [64, -26], [112, -26], [150, -28], [160, -33]], { diep: 0.8 });
    for (const [x, top, b] of [[70, -80, -2], [79, -80, 0], [88, -79, 1], [97, -76, 3], [105, -69, 4]]) { c.save(); c.shadowColor = "rgba(22,18,44,.42)"; c.shadowBlur = 2.4 * p.res; c.shadowOffsetY = 1.2 * p.res; c.strokeStyle = BOT; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, top); c.bezierCurveTo(x + 9 + b, top + 14, x + 9, -40, x + b, -27); c.stroke(); c.restore(); }
    bot(2.2, [56, -74], [64, -50], [63, -28]); bot(2, [108, -67], [118, -44], [113, -28]);
    // Staartbotten en neus
    bot(1.8, [24, -50], [22, -40], [26, -31]); bot(1.6, [30, -54], [32, -42], [34, -31]);
    // Tanden: de grille
    for (let i = 0; i < 6; i++) p.vorm("#fbf5e4", (q) => { q.moveTo(150 + i * 2, -33.4 - i * 0.5); q.lineTo(152 + i * 2, -33.6 - i * 0.5); q.lineTo(151 + i * 2, -29.6 - i * 0.5); q.closePath(); }, { diep: 0.3 });
    // De wielen zijn ammonieten geworden
    for (const [x, y, m] of [[46, -28, 14], [131, -28, 14]]) {
      p.bol("#cdb78d", x, y, m, { diep: 1.2 });
      c.strokeStyle = "#8f7650"; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 110; i++) { const h = i * 0.19; const q = m * 0.92 * (1 - i / 122); c.lineTo(x + Math.cos(h) * q, y + Math.sin(h) * q); } c.stroke();
      c.lineWidth = 0.7; for (let i = 0; i < 26; i++) { const h = (i / 26) * ROND; c.beginPath(); c.moveTo(x + Math.cos(h) * m * 0.97, y + Math.sin(h) * m * 0.97); c.lineTo(x + Math.cos(h + 0.12) * m * 0.72, y + Math.sin(h + 0.12) * m * 0.72); c.stroke(); }
    }
    // Uitgezet met touwtjes, met nummers erbij
    c.setLineDash([2.4, 1.8]); p.lijn("rgba(255,255,255,0.7)", 0.5, [[14, -98], [166, -98]]); p.lijn("rgba(255,255,255,0.7)", 0.5, [[14, -98], [14, -16]]); c.setLineDash([]);
    for (const [x, y, n] of [[14, -98, "1"], [90, -98, "2"], [166, -98, "3"]]) { p.blok("#7a4e2f", x - 0.8, y - 3, 1.6, 7, { diep: 0.3 }); p.blok("#f0d24c", x - 3.4, y - 9, 6.8, 6.4, { rond: 0.8, diep: 0.5 }); p.tekst(n, x, y - 4, { maat: 5, kleur: "#3a2a20", dik: 800 }); }
    // Kwast, troffel en bordje
    c.save(); c.translate(76, -13); c.rotate(-0.14); p.blok("#a8683f", 0, -2, 15, 2.6, { rond: 1.2, diep: 0.5 }); p.blok("#8b9299", 15, -2.6, 3, 3.8, { diep: 0.3 }); p.blok("#e3cfa4", 18, -2.6, 6, 3.8, { diep: 0.3 }); c.restore();
    bordje(p, 98, -11, 62, ["PORSCHIUS KLAPLAMPUS"], { maat: 4.4 });
    // Bouwlamp op een statief
    p.lijn("#3a3d45", 1.2, [[26, -11], [30, -34], [35, -11]], { diep: 0.5 }); p.blok("#f0b429", 23, -44, 14, 10, { rond: 1.4, diep: 0.8 });
  },
  leef(c, o) {
    const { t, stil } = o;
    vlak(c, "#fff3c4", (q) => q.roundRect(24.6, -42.6, 10.8, 7, 1)); 
    gloed(c, 34, -40, 96, "255,232,170", 0.34);
    // Stofjes in het licht
    if (!stil) for (let i = 0; i < 14; i++) { const v = (t / 14000 + i * 0.137) % 1; vlak(c, `rgba(255,244,214,${0.5 * Math.sin(v * Math.PI)})`, (q) => q.arc(44 + i * 8 + Math.sin(t / 2100 + i) * 5, -24 - v * 74, 0.5 + (i % 3) * 0.2, 0, ROND)); }
    // Na veertig miljoen jaar doen de klaplampen het nog
    const v = sinds(o, "lamp", 5200);
    const op = v >= 1 ? 0 : v < 0.09 ? zacht(v / 0.09) : v > 0.88 ? zacht((1 - v) / 0.12) : 1;
    for (const [i, [x, y]] of LAMPEN.entries()) {
      c.save(); c.translate(x - 5, y); c.rotate(-op * 1.15);
      vlak(c, i ? "#dccfae" : BOT, (q) => q.roundRect(0, -2.8, 11, 4.4, 1.4));
      vlak(c, op > 0.5 ? "#fff6cf" : "#8f7650", (q) => q.ellipse(9.4, 0.8 + op * 1.6, 3 * op + 0.2, 2.2 * op + 0.2, 0, 0, ROND));
      c.restore();
      if (op > 0.6 && (v > 0.2 || Math.sin(t / 30) > 0)) { gloed(c, x + 1, y - 8, 30, "255,240,180", 0.75); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = verloop(c, [x, y - 8], [x + 60, y - 14], "rgba(255,240,180,0.34)", "rgba(255,240,180,0)"); c.beginPath(); c.moveTo(x + 1, y - 9); c.lineTo(x + 70, y - 34); c.lineTo(x + 70, y + 8); c.closePath(); c.fill(); c.restore(); }
    }
  },
  raak: [
    [128, -66, 44, 26, ["Klik. Na al die tijd doen ze het nog.", "Dat is meer dan je van de andere kunt zeggen."], "lamp"],
    [30, -44, 32, 32, "Hier zaten vroeger banden. Versteend, maar er zit nog profiel op."],
    [62, -84, 56, 56, "Leefde lang geleden. Bang voor regen, dol op bochten."],
    [74, -20, 90, 16, "De wetenschappers zijn even koffie halen. Sinds 1987."],
  ],
};

// ---------------------------------------------------------------------------
// 8 m
// ---------------------------------------------------------------------------

const STEEN = ["#c93b32", "#e9b52f", "#2f78b8", "#4f9a55", "#f1ede2", "#e07a2c", "#6a6f78"];
/** Een bouwsteentje met noppen, n noppen breed. */
function blokje(p, x, y, n, kleur, m = 1) {
  const [b, h] = [n * 5 * m, 5.6 * m];
  for (let i = 0; i < n; i++) p.blok(kleur, x + (i * 5 + 1) * m, y - h - 1.4 * m, 3 * m, 2 * m, { rond: 0.4 * m, diep: 0.25, rand: 0.3 });
  p.blok(kleur, x, y - h, b, h, { rond: 0.4 * m, diep: 0.5, rand: 0.3 });
}
const MIERENPAD = [[12, -15], [60, -15], [72, -15], [84, -29], [100, -29], [112, -43], [124, -43]];
const steentjes = {
  naam: "Losse steentjes", hoog: 132, kleur: "#5a4a48", hint: "Het prikt onder zijn voeten.",
  teken(p, { L, R }) {
    const { c } = p;
    const r = toeval("steentjes");
    // De hele laag bestaat uit losse blokjes
    for (let y = 0; y > -146; y -= 5.6) for (let x = L - 12 - r() * 10; x < R + 10;) { const n = 2 + Math.floor(r() * 3); const k = STEEN[Math.floor(r() * 7)]; blokje(p, x, y + 2, n, meng(k, "#33242c", 0.42 + r() * 0.12)); x += n * 5 + 0.3; }
    const vorm = grot(10, 192, -124, -9, "steentjes", 10);
    hol(p, vorm, verloop(c, [0, -124], [0, -9], "#e8d9b4", "#d3bd8d"), { diep: 1.6 });
    c.save(); c.beginPath(); vorm(c); c.clip();
    for (let i = 0; i < 5; i++) p.lijn("rgba(150,115,70,0.25)", 1, Array.from({ length: 11 }, (_, k) => [k * 20, -100 + i * 18 + Math.sin(k * 1.4 + i) * 2.4]));
    p.blok("#b99c69", 0, -15, 200, 14, { diep: 0.8, rand: 0.14 });
    c.restore();
    // Trappen naar het kasteel
    for (let i = 0; i < 3; i++) blokje(p, 76 - i * 0, -15 - i * 5.6, 6 - i, STEEN[i + 1]);
    for (let i = 0; i < 5; i++) blokje(p, 99, -15 - i * 5.6, 4, STEEN[(i + 3) % 7]);
    // Het kasteel is bijna af
    const toren = (x, n, h, k) => { for (let i = 0; i < h; i++) blokje(p, x, -15 - i * 5.6, n, i % 4 === 3 ? "#f1ede2" : k); for (let i = 0; i < n; i += 2) blokje(p, x + i * 5, -15 - h * 5.6, 1, k); };
    toren(118, 4, 11, "#6a6f78"); toren(150, 3, 14, "#6a6f78"); for (let i = 0; i < 7; i++) blokje(p, 137, -15 - i * 5.6, 3, i % 2 ? "#7d828b" : "#6a6f78");
    p.vorm("#2b2530", (q) => { q.moveTo(140, -14); q.lineTo(140, -28); q.arc(144.5, -28, 4.5, Math.PI, 0); q.lineTo(149, -14); q.closePath(); }, { diep: 0.2, rand: 0 });
    for (const [x, y] of [[125, -46], [125, -62], [155, -58], [155, -76]]) p.vorm("#2b2530", (q) => q.roundRect(x, y, 3, 6, 1.4), { diep: 0.1, rand: 0 });
    p.lijn("#7a4e2f", 1, [[157, -99], [157, -112]]); p.vorm("#c93b32", (q) => { q.moveTo(157, -112); q.lineTo(169, -108.6); q.lineTo(157, -105); q.closePath(); }, { diep: 0.5 });
    // Een blote voet is hier ooit langsgekomen
    c.save(); c.translate(40, -46); c.rotate(-0.16);
    p.vorm("#c0a472", (q) => { q.ellipse(0, 9, 6, 9, 0, 0, ROND); q.ellipse(-1, -6, 7.6, 7, 0, 0, ROND); }, { diep: 0, rand: 0 }); for (const [x, y, m] of [[-7, -16, 3], [-2, -18, 2.4], [2, -17, 2.1], [5.4, -15, 1.9], [8, -12, 1.7]]) p.bol("#c0a472", x, y, m, { diep: 0, rand: 0 });
    c.restore();
    blokje(p, 36, -44, 2, "#c93b32", 0.9);
    bordje(p, 18, -86, 22, ["AU!"], { maat: 8, scheef: -0.1 });
    // Een bak met losse onderdelen
    p.blok("#2f78b8", 14, -27, 34, 13, { rond: 1.4, diep: 1 }); for (let i = 0; i < 9; i++) { c.save(); c.translate(17 + r() * 26, -27 - r() * 4); c.rotate(r() * 2); blokje(p, 0, 0, 2, STEEN[i % 7], 0.8); c.restore(); } p.blok("#3b8acd", 14, -27, 34, 3, { rond: 1, diep: 0.4 });
  },
  leef(c, o) {
    const { t, stil } = o;
    gloed(c, 90, -86, 100, "255,240,205", 0.16);
    // Mieren sjouwen steentjes naar het kasteel, en lopen leeg terug
    const N = 8;
    for (let i = 0; i < N; i++) {
      const v = ((stil ? 0 : t / 26000) + i / N) % 1;
      const heen = v < 0.5;
      const plek = heen ? v * 2 : 2 - v * 2;
      let rest = plek * (MIERENPAD.length - 1);
      const k = Math.min(MIERENPAD.length - 2, Math.floor(rest)); rest -= k;
      const [a, b] = [MIERENPAD[k], MIERENPAD[k + 1]];
      const [x, y] = [a[0] + (b[0] - a[0]) * rest, a[1] + (b[1] - a[1]) * rest];
      c.save(); c.translate(x, y - 1.6); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); if (!heen) c.scale(-1, 1);
      const pas = stil ? 0 : Math.sin(t / 70 + i);
      for (const d of [-1.8, 0, 1.8]) streep(c, "#3a2430", 0.5, [d, 0], [d + pas * (d ? 0.8 : -0.8), 1.8]);
      vlak(c, "#4a2c38", (q) => { q.ellipse(-2.6, -0.4, 2, 1.4, 0, 0, ROND); q.ellipse(0, -0.2, 1.1, 0.9, 0, 0, ROND); q.ellipse(2.4, -0.7, 1.3, 1.1, 0, 0, ROND); });
      streep(c, "#3a2430", 0.4, [3, -1.6], [4.6, -3 + pas * 0.3]);
      if (heen) { vlak(c, STEEN[i % 7], (q) => { q.rect(-3.4, -5.8, 6.8, 3.6); q.rect(-2.4, -6.8, 1.6, 1.2); q.rect(0.8, -6.8, 1.6, 1.2); }); }
      c.restore();
    }
    const au = sinds(o, "voet", 900);
    if (au < 1) { c.textAlign = "center"; c.font = `800 ${10 + golfje(au) * 6}px Overpass, Arial, sans-serif`; c.fillStyle = `rgba(201,59,50,${1 - au})`; c.fillText("AU", 41, -66 - au * 16); }
  },
  raak: [
    [24, -72, 34, 44, ["Hier is iemand ’s nachts naar de wc gegaan.", "Een maat 43. En heel hard gegild."], "voet"],
    [116, -100, 52, 86, "Ze missen er nog één. Grijs, twee bij vier. Er heeft een advertentie voor in de krant gestaan."],
    [12, -34, 38, 22, "Zoeken gaat het best met beide handen en veel lawaai."],
    [62, -46, 52, 34, "Niet storen. Ze zitten op stap 214 van de 1.080."],
  ],
};

// ---------------------------------------------------------------------------
// 9 m
// ---------------------------------------------------------------------------

const ZWAM = [[22, -40, 9, 0], [34, -37, 6, 1], [13, -38, 5, 2], [150, -40, 8, 3], [161, -38, 5.4, 4], [139, -37, 5, 5]];
const meer = {
  naam: "Het stille meer", hoog: 156, kleur: "#3f3c4a", hint: "Het druppelt, heel ver weg.",
  teken(p, { L, R }) {
    const { c } = p;
    const r = toeval("meer");
    const zaal = (q) => { q.moveTo(L - 20, -9); q.lineTo(L - 20, -126); for (let x = L - 20; x < R + 20; x += 26) q.quadraticCurveTo(x + 13, -148 - 8 * Math.sin(x * 0.7), x + 26, -132 + 7 * Math.cos(x)); q.lineTo(R + 20, -9); q.closePath(); };
    hol(p, zaal, verloop(c, [0, -150], [0, -34], "#151a33", "#2a5063"), { diep: 1.8 });
    c.save(); c.beginPath(); zaal(c); c.clip();
    // Rotsen ver weg, in drie lagen
    for (const [y, h, k] of [[-46, 30, "#1f3850"], [-42, 20, "#1a2d45"]]) p.vorm(k, (q) => { q.moveTo(L - 30, 0); q.lineTo(L - 30, y); for (let x = L - 30; x < R + 30; x += 22) q.lineTo(x + 11, y - r() * h), q.lineTo(x + 22, y - r() * 6); q.lineTo(R + 40, 0); q.closePath(); }, { diep: 1.1, rand: 0.06 });
    // Druipstenen
    for (const [k, n, hoog] of [["#26304e", 15, 30], ["#343a55", 10, 44]]) for (let i = 0; i < n * ((R - L) / 200); i++) { const [x, h, b] = [L + r() * (R - L), 10 + r() * hoog, 3 + r() * 5]; p.vorm(k, (q) => { q.moveTo(x - b, -152); q.quadraticCurveTo(x - b * 0.3, -128, x, -130 + h); q.quadraticCurveTo(x + b * 0.3, -128, x + b, -152); q.closePath(); }, { diep: 0.9, rand: 0.12 }); }
    // Het water
    c.fillStyle = verloop(c, [0, -34], [0, -9], "#2f7f8c", "#123248"); c.fillRect(L - 20, -34, R - L + 40, 30);
    c.restore();
    // Oevers
    for (const [x0, s] of [[-4, 1], [204, -1]]) p.vorm("#4a4358", (q) => { q.moveTo(x0 - s * 60 * (R > 201 ? 5 : 1), 4); q.lineTo(x0 - s * 60 * (R > 201 ? 5 : 1), -40); q.lineTo(x0 + s * 26, -38); q.quadraticCurveTo(x0 + s * 48, -36, x0 + s * 56, -8); q.lineTo(x0 + s * 60, 4); q.closePath(); }, { diep: 1.2 });
    for (const [x, y, m] of ZWAM) p.vorm("#dfe6da", (q) => { q.moveTo(x - m * 0.2, y); q.quadraticCurveTo(x - m * 0.1, y - m, x - m * 0.24, y - m * 1.6); q.lineTo(x + m * 0.24, y - m * 1.6); q.quadraticCurveTo(x + m * 0.1, y - m, x + m * 0.24, y); q.closePath(); }, { diep: 0.5 });
    // Steigertje met een bel
    p.blok("#7a5a3c", 44, -36, 22, 2.6, { diep: 0.8 }); for (const x of [48, 62]) p.blok("#5f4630", x, -36, 2, 12, { diep: 0.4 }); p.blok("#5f4630", 61, -52, 1.8, 17, { diep: 0.4 }); p.bol("#d9a53a", 61.8, -50, 2, { diep: 0.4 });
    bordje(p, 45, -40, 15, ["VEER"], { maat: 4 });
  },
  leef(c, o) {
    const { t, stil } = o;
    const r = toeval("gloeiwormen");
    // Gloeiwormen aan het plafond, bijna sterren
    for (let i = 0; i < 46; i++) { const [x, y, los] = [-40 + r() * 280, -146 + r() * r() * 46, r()]; const a = stil ? 0.7 : 0.45 + 0.55 * Math.sin(t / (900 + los * 1400) + los * 20); if (a > 0) { gloed(c, x, y, 3.4, "150,255,225", a * 0.6); vlak(c, `rgba(214,255,240,${a})`, (q) => q.arc(x, y, 0.45, 0, ROND)); } }
    // Paddenstoelen: tik er een aan en het gaat van de ene naar de andere
    const v = o.tel.zwam == null ? 9 : (t - o.tel.zwam) / 1000;
    for (const [x, y, m, i] of ZWAM) {
      const tikje = Math.max(0, 1 - Math.abs(v - i * 0.28) * 1.5);
      const a = 0.42 + (stil ? 0 : 0.1 * Math.sin(t / 1300 + i * 2)) + tikje * 0.9;
      const kleur = i % 2 ? "120,235,255" : "190,150,255";
      gloed(c, x, y - m * 1.6, m * (4 + tikje * 3), kleur, a * 0.8);
      const s = 1 + tikje * 0.16;
      vlak(c, i % 2 ? "#8fe6f2" : "#c3a6f7", (q) => { q.moveTo(x - m * s, y - m * 1.5); q.quadraticCurveTo(x - m * 0.8 * s, y - m * 2.7 * s, x, y - m * 2.7 * s); q.quadraticCurveTo(x + m * 0.8 * s, y - m * 2.7 * s, x + m * s, y - m * 1.5); q.quadraticCurveTo(x, y - m * 1.2, x - m * s, y - m * 1.5); });
      for (const [dx, dy, k] of [[-0.4, 2, 0.16], [0.3, 2.2, 0.2], [0.05, 1.75, 0.12]]) vlak(c, "rgba(255,255,255,0.75)", (q) => q.arc(x + dx * m, y - dy * m, k * m, 0, ROND));
    }
    // De veerman (een kikker) steekt over, en weer terug
    const fase = stil ? 0.3 : (t / 34000) % 1;
    const heen = fase < 0.5;
    const bx = 72 + zacht(heen ? fase * 2 : 2 - fase * 2) * 58;
    const by = -31 + (stil ? 0 : Math.sin(t / 1100) * 0.7);
    // Spiegeling van zijn lantaarn
    for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(255,214,130,${0.3 - i * 0.05})`; const b = 7 - i + (stil ? 0 : Math.sin(t / 240 + i) * 1.6); c.fillRect(bx + (heen ? 13 : -13) - b / 2, -29 + i * 3.6, b, 1.2); }
    c.save(); c.translate(bx, by); if (!heen) c.scale(-1, 1);
    vlak(c, "#6b4530", (q) => { q.moveTo(-17, -4); q.quadraticCurveTo(0, 0, 17, -5); q.quadraticCurveTo(13, 4, 0, 4); q.quadraticCurveTo(-13, 4, -17, -4); });
    streep(c, "#8a5d3e", 1, [-17, -4], [0, -1.6], [17, -5]);
    streep(c, "#4a4d55", 0.9, [14, -5], [14, -14], [12, -16]); vlak(c, "#ffe09a", (q) => q.roundRect(10.4, -15, 3.8, 5, 1)); gloed(c, 12.4, -12.6, 34, "255,214,130", 0.75 * (stil ? 1 : flakker(t)));
    vlak(c, "#5fa05a", (q) => { q.moveTo(-9, -2); q.quadraticCurveTo(-10, -13, -3, -14); q.quadraticCurveTo(4, -13, 3, -2); q.closePath(); q.ellipse(-1.6, -15, 5, 3.8, 0, 0, ROND); });
    for (const d of [-4, 1]) { vlak(c, "#5fa05a", (q) => q.arc(d, -18.4, 1.9, 0, ROND)); vlak(c, "#fff8d8", (q) => q.arc(d + 0.3, -18.6, 1.2, 0, ROND)); vlak(c, "#23222b", (q) => q.arc(d + 0.7, -18.6, 0.6, 0, ROND)); }
    streep(c, "#3c6b3a", 0.6, [-3.4, -13.6], [2.4, -13.8]); vlak(c, "#33506e", (q) => { q.ellipse(-1.6, -20.4, 6, 1.2, 0, 0, ROND); q.rect(-4.6, -23.4, 6, 3); });
    const roei = stil ? 0 : Math.sin(t / 700) * 5; streep(c, "#c9a273", 1, [-1, -9], [-8 + roei, 5]);
    c.restore();
    // Druppels van het plafond maken kringen
    if (!stil) for (const [i, x] of [58, 104, 142].entries()) { const d = ((t / 1000 + i * 1.9) % 5.6); if (d < 0.8) vlak(c, "rgba(200,240,255,0.9)", (q) => q.ellipse(x, -116 + (d / 0.8) ** 2 * 88, 0.7, 1.3, 0, 0, ROND)); else if (d < 3) { const k = (d - 0.8) / 2.2; for (const m of [1, 0.6]) { c.strokeStyle = `rgba(200,245,255,${0.6 * (1 - k)})`; c.lineWidth = 0.5; c.beginPath(); c.ellipse(x, -27, 2 + k * 16 * m, 0.6 + k * 3 * m, 0, 0, ROND); c.stroke(); } } }
  },
  raak: [
    [4, -66, 40, 34, "Ze gaan aan als je zachtjes doet.", "zwam"], [130, -66, 40, 34, "Ze gaan aan als je zachtjes doet.", "zwam"],
    [66, -58, 72, 34, ["Overzetten kost één knoop.", "Aan de overkant is niks. Maar de tocht is mooi.", "Kwaak. Sorry. Beroepsziekte."]],
    [0, -150, 168, 60, "Geen sterren. Gloeiwormen die doen alsof."],
  ],
};

// ---------------------------------------------------------------------------
// 10 m
// ---------------------------------------------------------------------------

const DEUR = "dorp-onder-deur";
const DEUR_BEGIN = [0, 1, 0, 1, 1, 0, 0, 0, 1];
/** { stenen: [9 keer 0 of 1], open: hoeveel deuren er open zijn } */
const stand = () => lees(DEUR) || { stenen: [...DEUR_BEGIN], open: 0 };
let deurNu = null;
const STEENPLEK = (i) => [85 + (i % 3) * 15, -78 + Math.floor(i / 3) * 15];

function duw(i) {
  return (o) => {
    deurNu ??= stand();
    if (deurNu.open) return "";
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const [x, y] = [(i % 3) + dx, Math.floor(i / 3) + dy]; if (x >= 0 && x < 3 && y >= 0 && y < 3) deurNu.stenen[y * 3 + x] ^= 1; }
    o.tel[`steen${i}`] = o.t;
    if (deurNu.stenen.every(Boolean)) { deurNu.open = 1; o.tel.deur = o.t + 500; bewaar(DEUR, deurNu); return "Klik."; }
    bewaar(DEUR, deurNu);
    return "";
  };
}
const deur = {
  naam: "De deur", hoog: 142, kleur: "#4a4444", hint: "Het klinkt hol.",
  teken(p) {
    const { c } = p;
    hol(p, (q) => { q.moveTo(12, -10); q.lineTo(12, -116); q.lineTo(30, -134); q.lineTo(172, -134); q.lineTo(191, -116); q.lineTo(191, -10); q.closePath(); }, verloop(c, [0, -134], [0, -10], "#38343f", "#575060"), { diep: 1.5 });
    const r = toeval("deur");
    for (let y = -132, rij = 0; y < -20; y += 16, rij++) for (let x = 14 - (rij % 2) * 13; x < 190; x += 26) { if (y < -118 && (x < 34 || x > 150)) continue; const [a, b] = [Math.max(14, x), Math.min(189, x + 25)]; if (b - a < 4) continue; p.blok(meng("#5f5868", r() < 0.5 ? "#8b8494" : "#2d2833", r() * 0.2), a, y, b - a, 15, { rond: 1, diep: 0.5 }); }
    p.blok("#443e4c", 10, -18, 183, 12, { diep: 1, rand: 0.14 });
    // Omlijsting
    p.blok("#7a7284", 62, -108, 76, 92, { rond: 3, diep: 1.4 }); p.blok("#676072", 67, -103, 66, 87, { rond: 2, diep: 0.3 }); p.blok("#8b8395", 56, -114, 88, 8, { rond: 1, diep: 1 });
    p.blok("#17131d", 70, -100, 60, 84, { diep: 0, rand: 0 });
    // Twee vuurkorven
    for (const x of [36, 156]) { p.lijn("#3a3d45", 1.6, [[x, -18], [x, -44]], { diep: 0.6 }); p.vorm("#3a3d45", (q) => { q.moveTo(x - 7, -52); q.lineTo(x + 7, -52); q.lineTo(x + 4, -43); q.lineTo(x - 4, -43); q.closePath(); }, { diep: 0.8 }); }
    bordje(p, 78, -116, 44, ["ALLES MOET AAN"], { maat: 4.6 });
  },
  leef(c, o) {
    const { t, stil } = o;
    deurNu ??= stand();
    for (const [i, x] of [36, 156].entries()) for (let k = 0; k < 3; k++) vlam(c, stil ? 0 : t, x - 3 + k * 3, -51, { maat: 1.7 - Math.abs(k - 1) * 0.5, licht: 34, los: i * 3 + k });
    c.save(); c.beginPath(); c.rect(70, -100, 60, 84); c.clip();
    // Achter elke deur zit een kleinere
    const { open } = deurNu;
    const gaat = o.tel.deur == null ? 1 : klem((t - o.tel.deur) / 1500);
    const MAAT = [[70, -16, 60, 84], [82, -20, 36, 56], [91, -24, 18, 30], [96.5, -26, 7, 12]];
    // Eerst de nissen, van groot naar klein. Dan de deuren die nog dicht zijn, van klein naar groot.
    for (let n = 1; n <= Math.min(3, open); n++) {
      const [x, y, b, h] = MAAT[n];
      vlak(c, `hsl(265 12% ${16 + n * 5}%)`, (q) => q.rect(x - 7 + n * 1.4, y - h - 6, b + 14 - n * 2.8, h + 14));
      if (n < 3) continue;
      // Het laatste kastje: thee
      vlak(c, "#fbe6b4", (q) => q.rect(x, y - h, b, h));
      gloed(c, x + 3.5, y - 6, 44, "255,220,150", 0.8);
      vlak(c, "#fdfcf8", (q) => { q.moveTo(x + 1.4, y - 5); q.lineTo(x + 5, y - 5); q.lineTo(x + 4.5, y - 1); q.lineTo(x + 1.9, y - 1); q.closePath(); });
      c.strokeStyle = "#1f5aa6"; c.lineWidth = 0.4; c.beginPath(); c.arc(x + 5.1, y - 3.2, 1, -1.2, 1.4); c.stroke();
      for (let i = 0; i < 2; i++) { const v = ((stil ? 0.4 : t / 2400) + i / 2) % 1; vlak(c, `rgba(255,255,255,${0.7 * Math.sin(v * Math.PI)})`, (q) => q.arc(x + 3.2 + Math.sin(v * 6 + i) * 0.7, y - 5.4 - v * 5, 0.5 + v * 0.6, 0, ROND)); }
    }
    for (let n = Math.min(2, open); n >= 0; n--) {
      const [x, y, b, h] = MAAT[n];
      const dicht = n === open ? 1 : n === open - 1 ? 1 - zacht(gaat) : 0;
      if (dicht <= 0.01) continue;
      c.save(); c.beginPath(); c.rect(x, y - h, b, h); c.clip(); c.translate(0, -(1 - dicht) * h);
      vlak(c, ["#8d8398", "#a5764a", "#4f86a8"][n], (q) => q.roundRect(x, y - h, b, h, n ? 1.4 : 2)); c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 0.8; c.strokeRect(x + 1.6, y - h + 1.6, b - 3.2, h - 3.2);
      if (n) { vlak(c, "#f0cf7a", (q) => q.arc(x + b * 0.82, y - h * 0.46, Math.max(0.7, b * 0.045), 0, ROND)); vlak(c, "rgba(0,0,0,0.16)", (q) => { q.rect(x + b * 0.18, y - h * 0.86, b * 0.64, h * 0.3); q.rect(x + b * 0.18, y - h * 0.44, b * 0.5, h * 0.32); }); }
      else for (let i = 0; i < 9; i++) {
        const [sx, sy] = STEENPLEK(i);
        const aan = deurNu.stenen[i];
        const druk = golfje(sinds(o, `steen${i}`, 260));
        vlak(c, "rgba(20,14,28,0.55)", (q) => q.arc(sx, sy, 6.4, 0, ROND));
        vlak(c, aan ? "#ffd777" : "#5d5568", (q) => q.arc(sx, sy, 5.5 - druk * 0.8, 0, ROND));
        vlak(c, aan ? "#fff3c8" : "#746b80", (q) => q.arc(sx - 1, sy - 1.2, 3.2, 0, ROND));
        if (aan) gloed(c, sx, sy, 13, "255,210,110", 0.6);
      }
      c.restore();
    }
    c.restore();
  },
  raak: [
    ...Array.from({ length: 9 }, (_, i) => { const [x, y] = STEENPLEK(i); return [x - 7.5, y - 7.5, 15, 15, duw(i)]; }),
    [70, -100, 60, 84, (o) => {
      deurNu ??= stand();
      if (!deurNu.open) return "Er zitten negen stenen in. Wie er één indrukt, drukt de buren mee.";
      if (deurNu.open >= 3) return ["Thee. Nog warm. Er ligt een briefje bij: “Goed gedaan.”"];
      deurNu.open += 1; o.tel.deur = o.t; bewaar(DEUR, deurNu);
      return deurNu.open === 2 ? "Achter de deur zit een deur." : "En daarachter zit een kastje.";
    }],
    [22, -70, 28, 54, "De vuren branden al. Iemand verwacht bezoek."], [142, -70, 28, 54, "De vuren branden al. Iemand verwacht bezoek."],
  ],
};


// ---------------------------------------------------------------------------
// Kleine vondsten tussendoor
// ---------------------------------------------------------------------------

/** Een holte met één ding erin. `teken` en `leef` tekenen rond x = 0, met de vloer op y = 0. */
const klein = (naam, hint, kleur, licht, zegt, teken, leef) => ({
  naam, hint, kleur, hoog: 84,
  teken(p) {
    hol(p, grot(22, 156, -78, -9, naam, 9), verloop(p.c, [0, -78], [0, -9], meng(kleur, "#0d0a14", 0.55), meng(kleur, "#0d0a14", 0.25)), { diep: 1.3 });
    // Een gangetje naar de ladder
    hol(p, (q) => q.roundRect(140, -42, 52, 33, 8), meng(kleur, "#0d0a14", 0.3), { diep: 0.7, rand: 0.05 });
    p.c.save(); p.c.translate(88, -11); teken(p); p.c.restore();
  },
  leef(c, o) {
    gloed(c, 88, -34, 62, licht, 0.24);
    c.save(); c.translate(88, -11); leef?.(c, o); c.restore();
  },
  raak: [[44, -76, 88, 66, zegt, "ding"]],
});

const NOOT = (c, x, y, a) => { c.globalAlpha = a; vlak(c, "#fbf0cf", (q) => q.ellipse(x, y, 1.9, 1.4, -0.4, 0, ROND)); streep(c, "#fbf0cf", 0.7, [x + 1.6, y - 0.4], [x + 1.6, y - 7], [x + 4.4, y - 5.4]); c.globalAlpha = 1; };

const KLEIN = [
  klein("Een kwartje", "Er rinkelt iets.", "#565060", "255,214,130", ["Het kwartje is gevallen.", "Het heeft er 41 jaar over gedaan."],
    (p) => { p.vorm("#6a6374", (q) => q.ellipse(0, 1, 30, 4, 0, 0, ROND), { diep: 0.8 }); },
    (c, o) => { const v = sinds(o, "ding", 1500); const h = v < 1 ? Math.cos(v * 26) * (1 - v) : 0; const b = Math.max(1.4, 15 * Math.abs(Math.cos(v < 1 ? v * 22 : 0))); c.save(); c.translate(0, -17); c.rotate(-0.12 + h * 0.1); vlak(c, "#8d979f", (q) => q.ellipse(1.4, 0.6, b, 15, 0, 0, ROND)); vlak(c, "#c9d0d6", (q) => q.ellipse(0, 0, b, 15, 0, 0, ROND)); if (b > 9) { c.scale(b / 15, 1); c.strokeStyle = "#9aa4ac"; c.lineWidth = 0.9; c.beginPath(); c.arc(0, 0, 12.6, 0, ROND); c.stroke(); c.fillStyle = "#7f8a93"; c.textAlign = "center"; c.font = "800 12px Overpass, Arial, sans-serif"; c.fillText("25", 0, 2); c.font = "800 4.6px Overpass, Arial, sans-serif"; c.fillText("CENT", 0, 8); } c.restore(); }),
  klein("De onderkant van een wortel", "Er groeit iets zijn kant op.", "#5d4a3a", "255,190,120", ["Boven denken ze dat het een klein worteltje is.", "Trek er niet aan. Dan komt de hele tuin mee."],
    (p) => { const { c } = p; p.vorm("#e2792e", (q) => { q.moveTo(-26, -78); q.quadraticCurveTo(-20, -34, -3, -6); q.quadraticCurveTo(0, 0, 3, -6); q.quadraticCurveTo(20, -34, 26, -78); q.closePath(); }, { diep: 1.4 }); for (const [x, y, b] of [[-14, -58, 12], [4, -50, 14], [-9, -38, 10], [2, -26, 8], [-3, -16, 5]]) p.lijn("rgba(140,60,16,0.5)", 1, [[x, y], [x + b, y + 1]]); for (const [x, y, k] of [[-16, -42, -1], [14, -44, 1], [-8, -22, -1], [7, -24, 1]]) p.lijn("#d9a273", 0.7, [[x, y], [x + k * 9, y + 5], [x + k * 13, y + 13]], { diep: 0.2 }); },
    (c, o) => { const v = sinds(o, "ding", 1200); if (v < 1) for (let i = 0; i < 7; i++) vlak(c, `rgba(150,116,90,${1 - v})`, (q) => q.arc(-24 + i * 8, -66 + v * v * 62 + (i % 3) * 5, 1.1 + (i % 2) * 0.5, 0, ROND)); }),
  klein("Een piano", "Hij hoort muziek. Heel vals.", "#4a4650", "255,205,140", ["Vals. Maar dat kan ook aan de aarde liggen.", "Niemand weet hoe hij beneden kwam. De gang is te smal.", "Hij speelt alleen kerstmuziek. Ook midzomer."],
    (p) => { p.blok("#3b2620", -27, -44, 54, 42, { rond: 1, diep: 1.4 }); p.blok("#4d332a", -24, -41, 48, 15, { diep: 0.4 }); p.blok("#3b2620", -30, -24, 60, 5, { diep: 1 }); p.blok("#fbf8ee", -27, -23, 54, 3.6, { diep: 0.2, rand: 0 }); for (let i = 0; i < 17; i++) p.blok("#23181a", -25.4 + i * 3.1, -23, i % 7 === 2 || i % 7 === 6 ? 0.3 : 1.4, i % 7 === 2 || i % 7 === 6 ? 3.6 : 2, { diep: 0, rand: 0 }); for (const x of [-28, 25]) p.blok("#2e1d18", x, -19, 3, 19, { diep: 0.6 }); p.blok("#f3ead2", -8, -39, 16, 11, { diep: 0.3 }); p.blok("#7a4e2f", -9, -10, 18, 3, { rond: 1, diep: 0.8 }); for (const x of [-7, 5]) p.blok("#5f3a22", x, -7, 2, 7, { diep: 0.4 }); },
    (c, o) => { const v = sinds(o, "ding", 3200); if (v < 1) for (let i = 0; i < 6; i++) { const w = klem((v - i * 0.12) / 0.4); if (w > 0 && w < 1) NOOT(c, -18 + i * 7 + Math.sin(w * 6 + i) * 3, -46 - w * 22, golfje(w)); } }),
  klein("Er wordt gebeld", "Er rinkelt een telefoon.", "#50585a", "255,190,150", ["Het is voor boven.", "“Met wie spreek ik? O. Nee. Verkeerd verbonden.”", "Een enquête. Of u even tijd heeft."],
    (p) => { p.blok("#8b8378", -14, -52, 28, 50, { rond: 1, diep: 1.2 }); p.blok("#c23a2d", -10.6, -47, 21, 30, { rond: 1.6, diep: 0.8 }); p.bol("#f2ead4", 0, -27, 6.4, { diep: 0.4 }); for (let i = 0; i < 9; i++) p.bol("#3a3d45", Math.cos(0.7 + i * 0.6) * 4.3, -27 + Math.sin(0.7 + i * 0.6) * 4.3, 0.9, { diep: 0, rand: 0 }); },
    (c, o) => { const belt = !o.stil && o.t % 5200 < 1900 && sinds(o, "ding", 3000) >= 1; const op = sinds(o, "ding", 3000) < 1 ? 7 : 0; c.save(); c.translate(belt ? Math.sin(o.t / 22) * 0.9 : 0, -42 - op); c.rotate(op ? -0.24 : belt ? Math.sin(o.t / 26) * 0.05 : 0); vlak(c, "#8f2a20", (q) => { q.roundRect(-13, -3.4, 26, 5.6, 2.6); q.roundRect(-14.4, -1, 7, 7, 2.4); q.roundRect(7.4, -1, 7, 7, 2.4); }); c.restore(); if (belt) for (const k of [-1, 1]) for (let i = 0; i < 2; i++) { c.strokeStyle = `rgba(255,220,160,${0.8 - i * 0.3})`; c.lineWidth = 0.9; c.beginPath(); c.arc(k * 15, -42, 4 + i * 4, k > 0 ? -0.8 : Math.PI - 0.8, k > 0 ? 0.8 : Math.PI + 0.8); c.stroke(); } }),
  klein("Een raam", "Er brandt ergens licht.", "#54474e", "255,205,130", ["Kijk niet zo naar binnen.", "Er wordt net gegeten.", "Wij kopen niks aan het raam."],
    (p) => { p.blok("#a5563f", -34, -60, 68, 58, { diep: 1.1 }); p.stenen(-34, -60, 68, 58, toeval("raam"), "rgba(255,230,210,0.16)", 40); p.blok("#f3ead8", -18, -50, 36, 37, { diep: 0.8 }); p.blok("#ffd98c", -15, -47, 30, 31, { diep: 0.1, rand: 0 }); p.blok("#8a5b38", -20, -13.6, 40, 3.4, { diep: 0.8 }); p.blok("#b96d47", -14, -19, 9, 6, { diep: 0.5 }); for (const x of [-13, -10, -7]) p.bol("#d8493c", x, -21.4, 1.7, { diep: 0.3 }); },
    (c, o) => { const v = sinds(o, "ding", 4200); const d = v >= 1 ? 0 : v < 0.12 ? v / 0.12 : v > 0.86 ? (1 - v) / 0.14 : 1; gloed(c, 0, -32, 44, "255,210,130", 0.5 * (1 - d * 0.7)); const x = Math.sin(o.stil ? 0 : o.t / 2300) * 9; if (d < 0.9) vlak(c, "rgba(90,50,30,0.42)", (q) => { q.arc(x, -34, 5, 0, ROND); q.roundRect(x - 6, -29, 12, 13, 4); }); for (const k of [-1, 1]) vlak(c, "#c8553d", (q) => { const b = 4 + d * 11.4; q.rect(k < 0 ? -15 : 15 - b, -47, b, 31); }); streep(c, "#f3ead8", 1.6, [0, -47], [0, -16]); streep(c, "#f3ead8", 1.6, [-15, -34], [15, -34]); }),
  klein("Wormenfile", "Er wordt getoeterd.", "#5c4b42", "255,214,170", ["Anderhalve dag vertraging.", "Wat is er gebeurd? “Kijkers.”"],
    (p) => { p.blok("#4a4a52", -52, -20, 100, 20, { rond: 3, diep: 0.8 }); for (let i = 0; i < 6; i++) p.blok("#e9e2d0", -48 + i * 17, -10.6, 9, 1.2, { diep: 0, rand: 0 }); p.blok("#8b9299", 34, -52, 2, 32, { diep: 0.5 }); p.blok("#22242b", 30, -60, 10, 20, { rond: 2, diep: 0.8 }); },
    (c, o) => { vlak(c, "#ff5a47", (q) => q.arc(35, -55, 2.6, 0, ROND)); gloed(c, 35, -55, 16, "255,90,70", 0.7); vlak(c, "#1f3d2a", (q) => q.arc(35, -46, 2.6, 0, ROND)); const v = sinds(o, "ding", 1400); for (let i = 0; i < 4; i++) { const x = 18 - i * 19; const w = (o.stil ? 0 : Math.sin(o.t / 500 + i) * 0.7) + golfje(v) * 2; c.strokeStyle = ["#e59a8c", "#d98a7c", "#eaa89a", "#cf7f72"][i]; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 9, -9); c.quadraticCurveTo(x - 3, -12 - w * 2, x + 2, -9); c.quadraticCurveTo(x + 5, -8, x + 6, -13); c.stroke(); vlak(c, "#2d2620", (q) => q.arc(x + 7.4, -14, 0.8, 0, ROND)); vlak(c, "#f0d24c", (q) => q.rect(x - 7, -11, 6, 3.6)); if (v < 1 && i % 2 === 0) { c.font = "800 5px Overpass, Arial, sans-serif"; c.fillStyle = `rgba(255,240,210,${1 - v})`; c.textAlign = "center"; c.fillText("TOET", x + 8, -20 - v * 10); } } }),
  klein("Een schatkist", "Hij hoort een zucht.", "#4f4644", "255,214,120", ["Leeg. Er ligt een briefje in: “Sorry, ik was er eerst.”", "Nog steeds leeg."],
    (p) => { p.blok("#7a4a28", -24, -22, 48, 22, { rond: 1, diep: 1.3 }); for (const x of [-18, 13]) p.blok("#c79a3c", x, -22, 5, 22, { diep: 0.4 }); p.blok("#c79a3c", -4, -22, 8, 8, { rond: 1, diep: 0.6 }); p.bol("#3a2414", 0, -18, 1.3, { diep: 0, rand: 0 }); },
    (c, o) => { const v = sinds(o, "ding", 3400); const d = v >= 1 ? 0 : v < 0.12 ? v / 0.12 : v > 0.88 ? (1 - v) / 0.12 : 1; if (d > 0.05) { vlak(c, "#2a1810", (q) => q.rect(-22, -27 - d * 2, 44, 6)); c.save(); c.translate(-4, -24 - d * 9); c.rotate(-0.1); vlak(c, "#fbf6e6", (q) => q.rect(-5, -5, 12, 9)); c.restore(); } c.save(); c.translate(-24, -22); c.rotate(-d * 0.9); vlak(c, "#8f5a32", (q) => { q.moveTo(0, 0); q.lineTo(0, -6); q.quadraticCurveTo(24, -19, 48, -6); q.lineTo(48, 0); q.closePath(); }); for (const x of [6, 37]) vlak(c, "#c79a3c", (q) => q.rect(x, -11.4, 5, 11.4)); c.restore(); }),
  klein("Stille disco", "Hij voelt een dreun. Maar hij hoort niks.", "#443f52", "200,150,255", ["Aan de gang sinds 2009.", "Verzoekjes kunnen, maar niemand hoort ze."],
    (p) => { for (let i = 0; i < 9; i++) p.blok(["#6a4f8a", "#c8553d", "#3f7ea8"][i % 3], -45 + i * 10, -4, 9.4, 4, { diep: 0.3 }); p.lijn("#8b9299", 0.6, [[0, -72], [0, -58]]); },
    (c, o) => { const t = o.stil ? 0 : o.t; for (let i = 0; i < 6; i++) { const h = t / 1700 + i; gloed(c, Math.cos(h) * 40, -26 + Math.sin(h * 1.4) * 18, 10, ["255,120,120", "120,200,255", "255,230,120"][i % 3], 0.6); } vlak(c, "#c9d0d6", (q) => q.arc(0, -52, 7, 0, ROND)); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) vlak(c, `rgba(255,255,255,${0.25 + 0.6 * Math.abs(Math.sin(t / 300 + i * 2 + j))})`, (q) => q.rect(-5.6 + i * 2.4, -57 + j * 2.6, 1.8, 1.9)); for (const [i, x] of [-30, -10, 12, 32].entries()) { const s = Math.sin(t / 210 + i * 1.7); const y = -5 - Math.abs(s) * 3; vlak(c, "#37303c", (q) => q.ellipse(x + s, y - 6, 5, 7, s * 0.14, 0, ROND)); vlak(c, "#e2a498", (q) => q.arc(x + s * 1.6, y - 9, 1.5, 0, ROND)); c.strokeStyle = ["#c8553d", "#e9b52f", "#4f86a8", "#5da05c"][i]; c.lineWidth = 1.2; c.beginPath(); c.arc(x + s, y - 10, 5, Math.PI, 0); c.stroke(); for (const k of [-1, 1]) { vlak(c, c.strokeStyle, (q) => q.arc(x + s + k * 5, y - 10, 1.6, 0, ROND)); streep(c, "#37303c", 1.6, [x + s + k * 4, y - 7], [x + s + k * 8, y - 12 - s * k * 3]); } } }),
];

// ---------------------------------------------------------------------------
// 12 m
// ---------------------------------------------------------------------------

const wolkje = (c, x, y, m, a = 1, kleur = "#fbf8ee") => { c.globalAlpha *= a; vlak(c, kleur, (q) => { for (const [dx, dy, r] of [[-8, 0, 4], [-3, -3, 5.4], [4, -2, 4.6], [9, 0.6, 3.2]]) { q.moveTo(x + (dx + r) * m, y + dy * m); q.arc(x + dx * m, y + dy * m, r * m, 0, ROND); } q.rect(x - 8 * m, y - 1 * m, 17 * m, 4.6 * m); }); c.globalAlpha /= a; };
const wolken = {
  naam: "De wolkenfabriek", hoog: 146, kleur: "#4c5560", hint: "Het pruttelt en het is er vochtig.",
  teken(p, { L, R }) {
    const { c } = p;
    const zaal = (q) => q.roundRect(9, -138, 183, 128, 6);
    hol(p, zaal, verloop(c, [0, -138], [0, -10], "#6f8fa0", "#a9bfc4"), { diep: 1.4 });
    c.save(); c.beginPath(); zaal(c); c.clip();
    for (let x = 9; x < 195; x += 30.5) p.blok("rgba(40,60,76,0.24)", x, -138, 3, 124, { diep: 0, rand: 0 }); for (const y of [-104, -70]) p.blok("rgba(40,60,76,0.18)", 9, y, 183, 2, { diep: 0, rand: 0 });
    p.blok("#54606a", 0, -20, 200, 14, { diep: 1, rand: 0.16 }); for (let i = 0; i < 13; i++) p.lijn("rgba(20,28,38,0.28)", 0.7, [[i * 17, -19], [i * 17 - 5, -10]]);
    c.restore();
    // Pijp naar boven, met een luik
    p.blok("#8b5a44", 40, -200, 15, 126, { diep: 1.2, rand: 0.25 }); for (const y of [-128, -106, -84]) p.blok("#a46c52", 38, y, 19, 5, { diep: 0.8 });
    // Ketel
    p.blok("#a2553b", 22, -78, 52, 58, { rond: 9, diep: 1.5 }); p.blok("rgba(255,220,190,0.24)", 27, -74, 6, 48, { rond: 3, diep: 0, rand: 0 }); for (const y of [-66, -34]) { p.blok("#8b442d", 22, y, 52, 3, { diep: 0.3 }); for (let i = 0; i < 7; i++) p.bol("#c98a6c", 26 + i * 7.4, y + 1.5, 0.9, { diep: 0.2 }); }
    p.bol("#2b2530", 48, -47, 10.4, { diep: 0.8 }); p.bol("#f3ead2", 62, -74, 6, { diep: 0.6 }); for (let i = 0; i < 7; i++) { const h = -2.6 + i * 0.86; p.lijn("#3a3d45", 0.5, [[62 + Math.cos(h) * 4.2, -74 + Math.sin(h) * 4.2], [62 + Math.cos(h) * 5.2, -74 + Math.sin(h) * 5.2]]); }
    p.blok("#54606a", 26, -22, 44, 5, { diep: 0.6 });
    // Mondstuk en lopende band
    p.blok("#8b5a44", 74, -62, 22, 9, { diep: 0.9 }); p.vorm("#a46c52", (q) => { q.moveTo(94, -66); q.lineTo(106, -70); q.lineTo(106, -44); q.lineTo(94, -49); q.closePath(); }, { diep: 1 });
    p.blok("#3a3d45", 98, -34, 72, 5, { rond: 2.4, diep: 1 }); for (let i = 0; i < 8; i++) p.bol("#8b9299", 102 + i * 9, -31.4, 1.5, { diep: 0.2 }); for (const x of [104, 160]) p.blok("#54606a", x, -29, 3, 11, { diep: 0.6 });
    // Etiketten aan de muur, en een orderbord
    p.blok("#2f3a3a", 106, -126, 58, 34, { rond: 1, diep: 1 }); p.tekst("VANDAAG", 135, -118, { maat: 5, kleur: "#f0d24c", dik: 800 }); for (const [i, w] of ["3 x stapelwolk", "1 x schapenwolk", "mist: uitverkocht"].entries()) p.tekst(w, 110, -110.6 + i * 6.6, { maat: 4.6, lijn: "left", kleur: "#f3ead2", dik: 600 });
    // Kratten
    for (const [x, y] of [[14, -20], [84, -20]]) { p.blok("#a97c4e", x, y - 13, 15, 13, { diep: 0.9 }); p.lijn("rgba(70,40,18,0.5)", 0.8, [[x + 1, y - 12], [x + 14, y - 1]]); }
  },
  leef(c, o) {
    const { t, stil } = o; const T = stil ? 0 : t;
    const druk = 1 - sinds(o, "ketel", 2600);
    // Het raampje van de ketel
    vlak(c, "#cfe4ea", (q) => q.arc(48, -47, 8.6, 0, ROND)); c.save(); c.beginPath(); c.arc(48, -47, 8.6, 0, ROND); c.clip(); for (let i = 0; i < 5; i++) { const v = (T / (1500 - druk * 900) + i / 5) % 1; wolkje(c, 41 + i * 3.6, -38 - v * 16, 0.44, 0.9 * golfje(v)); } c.restore();
    const n = -2.2 + (stil ? 0 : Math.sin(t / 700) * 0.3) + druk * 2.4; streep(c, "#c23a2d", 0.9, [62, -74], [62 + Math.cos(n) * 4, -74 + Math.sin(n) * 4]);
    // Wolken op de band, en eentje die er steeds uit komt
    for (let i = 0; i < 4; i++) { const v = (T / 13000 + i / 4) % 1; const x = 104 + v * 66; const m = 0.3 + Math.min(1, v * 5) * 0.52; c.save(); if (v > 0.9) c.globalAlpha = (1 - v) * 10; wolkje(c, x, -39 - (stil ? 0 : Math.abs(Math.sin(t / 380 + i)) * 0.8), m); if (v > 0.24) { vlak(c, "#f0d24c", (q) => q.rect(x - 2.4, -39.6, 5, 3)); } c.restore(); }
    // Stoom door de naden
    for (let i = 0; i < 3 + druk * 5; i++) { const v = (T / 1700 + i * 0.29) % 1; vlak(c, `rgba(255,255,255,${0.42 * golfje(v)})`, (q) => q.arc(56 + i * 2 + v * 14, -106 - v * 22 + i * 3, 1.4 + v * 4.6, 0, ROND)); }
    // De bedrijfsleider: een schaap
    const x = 92; const hup = stil ? 0 : Math.abs(Math.sin(t / 1300)) * 0.8;
    for (const d of [-5, -2, 3, 6]) streep(c, "#33303a", 1.5, [x + d, -26], [x + d, -20]); wolkje(c, x, -30 - hup, 0.78, 1, "#f6f1e4"); vlak(c, "#33303a", (q) => { q.ellipse(x + 10, -35 - hup, 3.4, 4.2, 0.3, 0, ROND); q.ellipse(x + 6.4, -37 - hup, 2.4, 1.1, -0.5, 0, ROND); }); vlak(c, "#fff", (q) => q.arc(x + 11, -36 - hup, 1, 0, ROND)); vlak(c, "#22202a", (q) => q.arc(x + 11.3, -36 - hup, 0.5, 0, ROND)); vlak(c, "#efb52f", (q) => { q.moveTo(x + 5.6, -38.4 - hup); q.quadraticCurveTo(x + 9, -44 - hup, x + 13.6, -38 - hup); q.closePath(); });
  },
  raak: [
    [20, -84, 58, 64, ["Niet harder zetten. De vorige keer was het een week mist.", "Recept: water, lucht, en iemand die zucht."], "ketel"],
    [82, -48, 26, 30, ["Bèèè. Dat betekent: opschieten.", "Hij is ooit begonnen als schapenwolk."]],
    [104, -52, 62, 26, "Morgen boven het dorp. Als de wind meewerkt."],
    [104, -128, 62, 38, "Regen is een andere afdeling."],
  ],
};

// ---------------------------------------------------------------------------
// 14 m
// ---------------------------------------------------------------------------

const tand = (p, x, y, m, n, kleur, gat) => p.vorm(kleur, (q) => { for (let i = 0; i < n * 4; i++) { const h = (i / (n * 4)) * ROND; const r = i % 4 < 2 ? m : m * 0.84; q.lineTo(x + Math.cos(h) * r, y + Math.sin(h) * r); } q.closePath(); q.moveTo(x + gat, y); q.arc(x, y, gat, 0, ROND, true); }, { diep: 1 });
const TANDEN = [[48, -84, 26, 14, "#c79a3c", 1], [84, -60, 19, 10, "#a8683f", -1.4], [112, -86, 23, 12, "#8b9299", 1.17], [40, -40, 17, 9, "#8b9299", -1.55], [146, -66, 17, 9, "#c79a3c", -1.55]];
const klokken = {
  naam: "Hier wordt de tijd gemaakt", hoog: 148, kleur: "#4d4340", hint: "Tik. Tak.",
  teken(p) {
    const { c } = p;
    hol(p, (q) => q.roundRect(9, -141, 183, 131, 4), verloop(c, [0, -141], [0, -10], "#33272c", "#5a4038"), { diep: 1.5 });
    for (let x = 14; x < 190; x += 22) p.blok("rgba(255,210,160,0.05)", x, -140, 18, 124, { diep: 0, rand: 0 });
    p.blok("#4a3028", 9, -20, 183, 11, { diep: 1, rand: 0.16 });
    for (const [x, y] of TANDEN) p.bol("#2a1d1e", x, y, 4, { diep: 0.4 });
    // De slinger hangt hiervoor, en de achterkant van de torenklok
    p.bol("#e9dfc6", 146, -112, 18, { diep: 1.2 }); p.bol("#fbf6e6", 146, -112, 15.6, { diep: 0.1, rand: 0 }); for (let i = 0; i < 12; i++) { const h = (i / 12) * ROND; p.lijn("#3a2a20", i % 3 ? 0.6 : 1.4, [[146 + Math.cos(h) * 12.6, -112 + Math.sin(h) * 12.6], [146 + Math.cos(h) * 14.8, -112 + Math.sin(h) * 14.8]]); }
    // Zandlopers op een plank, met de seconden erin
    p.blok("#7a4e2f", 118, -34, 48, 3, { diep: 0.9 });
    for (const [i, x] of [124, 138, 152].entries()) { for (const y of [-52, -36.6]) p.blok("#a8683f", x - 1, y, 11, 2.4, { rond: 0.8, diep: 0.5 }); p.vorm("rgba(220,238,244,0.6)", (q) => { q.moveTo(x, -49.6); q.lineTo(x + 9, -49.6); q.quadraticCurveTo(x + 8, -45, x + 5.2, -43); q.quadraticCurveTo(x + 8, -41, x + 9, -36.6); q.lineTo(x, -36.6); q.quadraticCurveTo(x + 1, -41, x + 3.8, -43); q.quadraticCurveTo(x + 1, -45, x, -49.6); }, { diep: 0.3 }); }
    bordje(p, 16, -112, 26, ["NIET", "STOPZETTEN"], { maat: 3.7 });
    p.blok("#93603a", 66, -30, 30, 13, { diep: 0.9 }); p.tekst("LOSSE UREN", 81, -21.6, { maat: 4.2, kleur: "#f3ead2", dik: 800 });
  },
  leef(c, o) {
    const { t, stil, datum } = o;
    const vlug = 1 - sinds(o, "tand", 2600);
    o.tel.hoek = (o.tel.hoek || 0) + (stil ? 0 : 0.03 + vlug * 0.4);
    const klik = Math.floor(o.tel.hoek * 4) / 4 + zacht(klem(((o.tel.hoek * 4) % 1) * 2)) / 4; // tikt in stapjes
    for (const [x, y, m, n, kleur, k] of TANDEN) { c.save(); c.translate(x, y); c.rotate(klik * k * 0.32); vlak(c, "rgba(10,6,14,0.4)", (q) => q.arc(0.8, 2, m * 0.95, 0, ROND)); c.fillStyle = kleur; c.beginPath(); for (let i = 0; i < n * 4; i++) { const h = (i / (n * 4)) * ROND; const r = i % 4 < 2 ? m : m * 0.84; c.lineTo(Math.cos(h) * r, Math.sin(h) * r); } c.closePath(); c.fill(); c.strokeStyle = "rgba(255,240,200,0.3)"; c.lineWidth = 0.8; c.stroke(); for (let i = 0; i < 5; i++) { const h = (i / 5) * ROND; vlak(c, "#3d2c2c", (q) => q.ellipse(Math.cos(h) * m * 0.5, Math.sin(h) * m * 0.5, m * 0.2, m * 0.14, h, 0, ROND)); } vlak(c, "#2a1d1e", (q) => q.arc(0, 0, m * 0.13, 0, ROND)); c.restore(); }
    // Slinger
    const zwaai = stil ? 0 : Math.sin(t / 640) * 0.34; c.save(); c.translate(96, -138); c.rotate(zwaai); streep(c, "#e2b85a", 1.6, [0, 0], [0, 92]); vlak(c, "#b98624", (q) => q.arc(0.6, 97.4, 9, 0, ROND)); vlak(c, "#e9bf5c", (q) => q.arc(0, 96, 9, 0, ROND)); vlak(c, "rgba(255,255,255,0.4)", (q) => q.ellipse(-3, 92.6, 2.6, 1.6, -0.6, 0, ROND)); c.restore();
    // Klok op de echte tijd. Van achteren gezien loopt hij de andere kant op.
    const [m, u] = [datum.getMinutes() + datum.getSeconds() / 60, (datum.getHours() % 12) + datum.getMinutes() / 60];
    for (const [h, l, d] of [[(u / 12) * ROND, 7.6, 2], [(m / 60) * ROND, 11.6, 1.3]]) streep(c, "#3a2a20", d, [146, -112], [146 - Math.sin(h) * l, -112 - Math.cos(h) * l]);
    for (const [i, x] of [124, 138, 152].entries()) { const v = stil ? 0.5 : (t / (9000 + i * 5000)) % 1; vlak(c, "#e2b85a", (q) => { const b = 3.6 * (1 - v); q.moveTo(x + 4.5 - b, -43 - (1 - v) * 5); q.lineTo(x + 4.5 + b, -43 - (1 - v) * 5); q.lineTo(x + 4.5, -43); q.closePath(); q.moveTo(x + 4.5 - 4 * v, -36.8); q.quadraticCurveTo(x + 4.5, -36.8 - v * 8, x + 4.5 + 4 * v, -36.8); q.closePath(); }); if (v < 0.96) streep(c, "#e2b85a", 0.4, [x + 4.5, -43], [x + 4.5, -37.4]); }
    gloed(c, 96, -70, 96, "255,196,110", 0.16);
  },
  raak: [
    [20, -112, 92, 88, ["Even harder. Zo, dat was een kwartier.", "Als hij hapert is het maandag."], "tand"],
    [126, -132, 42, 40, "De torenklok, maar dan van achteren. Hier loopt hij dus achteruit."],
    [116, -54, 52, 22, "Reservetijd. Voor als het uitloopt."],
    [64, -32, 34, 16, "Losse uren. Vooral het uur dat in maart kwijtraakt."],
  ],
};

// ---------------------------------------------------------------------------
// 16 m
// ---------------------------------------------------------------------------

const omgekeerd = {
  naam: "Onder-Bebouwde kom", hoog: 176, kleur: "#3a3c52", hint: "Er lopen mensen. Onder zijn voeten.",
  teken(p, { L, R }) {
    const { c } = p;
    hol(p, (q) => q.rect(L - 20, -170, R - L + 40, 160), verloop(c, [0, -170], [0, -10], "#28305a", "#0f1430"), { diep: 1.6 });
    // Alles staat op zijn kop: de straat zit aan het plafond
    c.save(); c.beginPath(); c.rect(L - 20, -172, R - L + 40, 158); c.clip(); c.translate(0, -158); c.scale(1, -1);
    let x = L - 6; let n = 0;
    const lichtjes = (dx) => { for (const r of p.vel.ramen.splice(0)) { if (toeval(`licht-${n}-${r.x}-${r.y}`)() < 0.35) continue; c.fillStyle = ["rgba(255,214,130,0.92)", "rgba(255,196,104,0.9)"][n % 2]; c.fillRect(dx + r.x + 0.8, r.y + 0.8, r.w - 1.6, r.h - 1.6); c.strokeStyle = "rgba(60,40,40,0.5)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(dx + r.x + r.w / 2, r.y); c.lineTo(dx + r.x + r.w / 2, r.y + r.h); c.stroke(); } };
    const maat = 0.62;
    while (x < R + 20) {
      c.save(); c.translate(x, 0); c.scale(maat, maat);
      if (n % 5 === 2) { G.kerk(p); lichtjes(0); c.restore(); x += G.KERK.breed * maat + 6; }
      else { const s = G.huisVoor(`onder-${n}`); G.huis(p, s); lichtjes(0); c.restore(); x += s.breed * maat + 2; }
      n++;
    }
    c.fillStyle = "rgba(24,24,60,0.34)"; c.fillRect(L - 20, -130, R - L + 40, 130);
    p.blok("#6b6472", L - 20, 0, R - L + 40, 14, { diep: 0.8 }); for (let i = L - 20; i < R + 20; i += 13) p.blok("rgba(255,255,255,0.09)", i, 2, 10, 3.4, { diep: 0, rand: 0 });
    c.restore();
    p.blok("#2b2d42", L - 20, -14, R - L + 40, 12, { diep: 1, rand: 0.1 });
  },
  leef(c, o) {
    const { t, stil } = o; const T = stil ? 0 : t;
    // Hun hemel zit beneden, met sterren en een maan
    const r = toeval("onderhemel"); for (let i = 0; i < 40; i++) { const [x, y, los] = [-60 + r() * 320, -64 + r() * 46, r()]; vlak(c, `rgba(255,250,225,${0.35 + 0.5 * Math.abs(Math.sin(T / (1300 + los * 1500) + i))})`, (q) => q.arc(x, y, 0.35 + los * 0.5, 0, ROND)); }
    vlak(c, "#f6edcf", (q) => { q.arc(140, -52, 9, 0.7, 4.6); q.quadraticCurveTo(133, -54, 146.9, -46.2); q.closePath(); }); gloed(c, 137, -50, 34, "255,240,200", 0.3);
    // Lantaarns
    for (let x = -260; x < 480; x += 74) { gloed(c, x + 24, -132, 26, "255,214,140", 0.75); streep(c, "#22302f", 1.3, [x + 24, -158], [x + 24, -138]); vlak(c, "#ffe9b0", (q) => q.roundRect(x + 21.6, -139, 4.8, 6, 1)); }
    // Voorbijgangers, ondersteboven
    const zwaai = sinds(o, "groet", 2200) < 1;
    for (let i = 0; i < 4; i++) { const kant = i % 2 ? 1 : -1; const x = zwaai && i < 2 ? 70 + i * 34 : ((((T / (52 + i * 9)) * kant + i * 97) % 420) + 420) % 420 - 110; c.save(); c.translate(x, -158); c.scale(kant, -1); const s = zwaai && i < 2 ? 0 : Math.sin(T / 130 + i) * 2.4; streep(c, "#23222b", 1.6, [0, -8], [s, 0]); streep(c, "#23222b", 1.6, [0, -8], [-s, 0]); vlak(c, ["#c8553d", "#4f86a8", "#e9b52f", "#5da05c"][i], (q) => q.roundRect(-2.8, -16.6, 5.6, 9.4, 2)); vlak(c, "#e9b592", (q) => q.arc(0, -19, 2.5, 0, ROND)); vlak(c, "#4a2f22", (q) => { q.arc(0, -19.8, 2.6, Math.PI, 0); }); if (zwaai && i < 2) streep(c, ["#c8553d", "#4f86a8"][i], 1.5, [2, -14], [6 + Math.sin(t / 90) * 1.5, -20]); c.restore(); }
  },
  raak: [
    [30, -158, 140, 26, ["Ze zwaaien terug.", "“Kijk mam, die mensen lopen ondersteboven.”"], "groet"],
    [124, -68, 32, 32, "Hun maan. Ze noemen het de kelderlamp."],
    [0, -132, 168, 62, "Precies hetzelfde dorp. Alleen vallen de kliko’s hier omhoog."],
  ],
};

// ---------------------------------------------------------------------------
// 18 m
// ---------------------------------------------------------------------------

const MANEN = Array.from({ length: 8 }, (_, i) => ({ fase: i / 8, x: 32 + (i % 4) * 41, y: i < 4 ? -94 : -46 }));
const manen = {
  naam: "Waar de manen liggen", hoog: 140, kleur: "#39394a", hint: "Er schijnt licht door de kieren. Koud licht.",
  teken(p, g) {
    const { c } = p;
    hol(p, grot(9, 192, -134, -9, "manen", 6), verloop(c, [0, -134], [0, -10], "#1e2140", "#363a5e"), { diep: 1.6 });
    for (const y of [-78, -30]) { p.blok("#6b5a78", 12, y, 156, 4, { diep: 1.1 }); for (const x of [20, 86, 156]) p.blok("#54465f", x, y + 4, 3, 7, { diep: 0.5 }); }
    const nu = Math.round(maanfase(g.datum || new Date()) * 8) % 8;
    for (const [i, m] of MANEN.entries()) {
      if (i === nu) { c.setLineDash([2, 2]); c.strokeStyle = "rgba(240,235,215,0.55)"; c.lineWidth = 0.7; c.beginPath(); c.arc(m.x, m.y, 13, 0, ROND); c.stroke(); c.setLineDash([]); bordje(p, m.x - 14, m.y + 5, 28, ["IN GEBRUIK"], { maat: 4 }); continue; }
      p.bol("#2a2c49", m.x, m.y, 14, { diep: 1 });
      c.save(); c.beginPath(); c.arc(m.x, m.y, 14, 0, ROND); c.clip();
      const k = Math.cos(m.fase * ROND); const rechts = m.fase < 0.5;
      vlak(c, "#f3ebcd", (q) => { if (i === 0) return; q.arc(m.x, m.y, 14, -Math.PI / 2, Math.PI / 2, !rechts); q.ellipse(m.x, m.y, Math.abs(k) * 14, 14, 0, Math.PI / 2, -Math.PI / 2, rechts === k > 0); });
      if (i) for (const [dx, dy, r] of [[-4, -4, 2.6], [5, 2, 3.4], [-2, 6, 1.8], [7, -6, 1.4]]) vlak(c, "rgba(160,150,120,0.3)", (q) => q.arc(m.x + dx, m.y + dy, r, 0, ROND));
      c.restore();
    }
    // Poetsspullen
    p.blok("#4f86a8", 24, -25, 11, 13, { rond: 1.4, diep: 0.8 }); p.lijn("#c9a273", 1.2, [[40, -11], [50, -28]], { diep: 0.4 }); p.vorm("#f3ead2", (q) => q.ellipse(39, -11, 5, 2.6, -0.3, 0, ROND), { diep: 0.5 });
    bordje(p, 62, -12, 44, ["GRAAG TERUGHANGEN"], { maat: 4 });
  },
  leef(c, o) {
    const { t, stil } = o;
    const nu = Math.round(maanfase(o.datum) * 8) % 8; const v = sinds(o, "maan", 1800);
    for (const [i, m] of MANEN.entries()) if (i && i !== nu) gloed(c, m.x, m.y, 30 + golfje(v) * 16, "225,230,255", (0.12 + 0.3 * (1 - Math.abs(m.fase - 0.5) * 2)) * (1 + golfje(v)) * (stil ? 1 : 0.92 + 0.08 * Math.sin(t / 1200 + i)));
    // Een mot die erop afkomt
    const h = stil ? 1 : t / 900; const [x, y] = [114 + Math.cos(h) * 19 + Math.sin(h * 2.3) * 5, -56 + Math.sin(h * 1.3) * 13]; const w = stil ? 0.6 : Math.abs(Math.sin(t / 45)); for (const k of [-1, 1]) vlak(c, "#cdbfa8", (q) => { q.moveTo(x, y); q.quadraticCurveTo(x + k * 6 * w, y - 6, x + k * 6.6 * w, y - 0.6); q.quadraticCurveTo(x + k * 4 * w, y + 3, x, y + 1.4); }); streep(c, "#6b5a4a", 1.1, [x, y - 1.6], [x, y + 2]);
  },
  raak: [
    [12, -112, 156, 34, ["Ze gaan er één voor één uit, en komen een maand later stoffig terug.", "De volle is het zwaarst.", "Vooraan ligt nieuwe maan. Echt waar."], "maan"],
    [12, -64, 156, 34, ["De maan die ontbreekt hangt nu boven het dorp.", "Halve manen worden hier niet doorgezaagd. Dat is een fabeltje."], "maan"],
  ],
};

// ---------------------------------------------------------------------------
// 20 m
// ---------------------------------------------------------------------------

const oog = {
  naam: "Niet wakker maken", hoog: 150, kleur: "#33383a", hint: "Iets ademt.",
  teken(p, { L, R }) {
    const { c } = p;
    hol(p, (q) => q.rect(L - 20, -143, R - L + 40, 133), "#141a1b", { diep: 2 });
    // Schubben, van rand tot rand
    c.save(); c.beginPath(); c.rect(L - 20, -143, R - L + 40, 133); c.clip();
    const r = toeval("schubben");
    for (let y = -150, rij = 0; y < 4; y += 11, rij++) for (let x = L - 24 + (rij % 2) * 9; x < R + 24; x += 18) p.vorm(meng("#3f6b5a", r() < 0.5 ? "#1d3a38" : "#6b9a72", r() * 0.3), (q) => { q.moveTo(x - 9.4, y - 5); q.quadraticCurveTo(x - 9.4, y + 6, x, y + 11); q.quadraticCurveTo(x + 9.4, y + 6, x + 9.4, y - 5); q.closePath(); }, { diep: 0.8, rand: 0.14 });
    c.fillStyle = verloop(c, [0, -143], [0, -10], "rgba(10,14,20,0.62)", "rgba(10,14,20,0.1)"); c.fillRect(L - 20, -143, R - L + 40, 133);
    p.vorm("#2c4d43", (q) => q.ellipse(90, -76, 66, 47, 0, 0, ROND), { diep: 1.2 });
    c.restore();
  },
  leef(c, o) {
    const { t, stil } = o;
    // Slaapt meestal. Soms op een kier. Als je tikt helemaal open.
    const wek = sinds(o, "oog", 5600); const kier = stil ? 0.1 : klem((t % 11000) / 700) * klem((3400 - (t % 11000)) / 700) * 0.2;
    const op = Math.max(kier, wek >= 1 ? 0 : wek < 0.1 ? zacht(wek / 0.1) : wek > 0.86 ? zacht((1 - wek) / 0.14) : wek > 0.4 && wek < 0.44 ? 0.2 : 1);
    c.save(); c.beginPath(); c.moveTo(34, -76); c.quadraticCurveTo(90, -76 - 74 * op, 146, -76); c.quadraticCurveTo(90, -76 + 70 * op, 34, -76); c.clip();
    c.fillStyle = verloop(c, [90, -112], [90, -40], "#f0b52f", "#d8742a"); c.fillRect(30, -120, 120, 90);
    for (let i = 0; i < 40; i++) { const h = (i / 40) * ROND; streep(c, "rgba(150,60,20,0.35)", 0.9, [90 + Math.cos(h) * 11, -76 + Math.sin(h) * 14], [90 + Math.cos(h) * 38, -76 + Math.sin(h) * 34]); }
    const kijk = wek < 1 ? Math.sin(wek * 9) * 13 : stil ? 0 : Math.sin(t / 2600) * 6; const b = 5 + (1 - op) * 5; vlak(c, "#130d14", (q) => { q.moveTo(90 + kijk, -110); q.quadraticCurveTo(90 + kijk + b * 1.7, -76, 90 + kijk, -42); q.quadraticCurveTo(90 + kijk - b * 1.7, -76, 90 + kijk, -110); }); vlak(c, "rgba(255,255,255,0.8)", (q) => q.ellipse(80 + kijk * 0.6, -90, 4.6, 6.4, 0.4, 0, ROND)); c.restore();
    streep(c, "#1c332d", 2.6, ...Array.from({ length: 15 }, (_, i) => { const x = 34 + i * 8; const k = (x - 90) / 56; return [x, -76 - 37 * op * (1 - k * k)]; })); streep(c, "#1c332d", 1.8, ...Array.from({ length: 15 }, (_, i) => { const x = 34 + i * 8; const k = (x - 90) / 56; return [x, -76 + 35 * op * (1 - k * k)]; }));
    if (op > 0.15) gloed(c, 90, -76, 96 * op + 20, "255,180,70", 0.4 * op);
    // Adem: damp van rechts
    if (!stil) for (let i = 0; i < 4; i++) { const v = (t / 5200 + i * 0.05) % 1; vlak(c, `rgba(210,230,225,${0.16 * golfje(v)})`, (q) => q.arc(164 - v * 46 + i * 5, -26 - v * 13 - i * 2, 4 + v * 12, 0, ROND)); }
  },
  raak: [[30, -124, 122, 96, ["Sssst.", "Hij was net weer weg.", "Terug naar de ladder. Rustig lopen."], "oog"], [0, -30, 168, 22, "Wat je hier hoort is geen metro."]],
};

// ---------------------------------------------------------------------------
// Dieper dan hier getekend is
// ---------------------------------------------------------------------------

const GEWOON = [["Gewoon aarde", "Hier zit niks. Echt niet."], ["Nog meer aarde", "Zelfde als hierboven, maar dan lager."], ["Een steen", "Hij ligt hier goed."], ["Aarde, iets warmer", "De mol heeft zijn sjaal afgedaan."], ["Nog een steen", "Familie van die andere."]];
/** Een meter waar nog niets voor bedacht is. */
export function gewoon(n) {
  const [naam, zegt] = GEWOON[n % GEWOON.length];
  return {
    naam, hoog: 40, vloer: 4, kleur: ["#4a3f44", "#51463f", "#453f4c"][n % 3], hint: "Hij zegt dat het gewoon aarde is. Hij kijkt er raar bij.",
    teken(p) { p.vorm(meng("#4a3f44", "#efe2cc", 0.34), (q) => q.ellipse(84, -20, 17, 11, 0.1, 0, ROND), { diep: 1.1 }); hol(p, (q) => q.rect(169, -44, 21, 60), "#1d1418", { diep: 0.8, rand: 0.1 }); },
    raak: [[60, -36, 48, 32, zegt]],
  };
}

// ---------------------------------------------------------------------------
// Als alle klussen af zijn
// ---------------------------------------------------------------------------

export const KERN = {
  naam: "De kern", hoog: 168, kleur: "#5a2f2c", hint: "",
  teken(p, { L, R }) {
    const { c } = p;
    hol(p, grot(6, 194, -162, -9, "kern", 12), verloop(c, [0, -160], [0, -10], "#5a1f1c", "#b8452a"), { diep: 1.8 });
    const r = toeval("lava");
    for (let i = 0; i < 9; i++) { const x = 12 + r() * 176; p.lijn("#3a1716", 3 + r() * 3, [[x, -160], [x + (r() - 0.5) * 16, -146], [x + (r() - 0.5) * 24, -132 + r() * 14]], { diep: 0.8 }); }
    // Een nest van gesmolten steen
    p.vorm("#4a1c1a", (q) => { q.moveTo(26, -9); q.quadraticCurveTo(22, -40, 44, -40); q.quadraticCurveTo(98, -22, 152, -40); q.quadraticCurveTo(174, -40, 170, -9); q.closePath(); }, { diep: 1.4 });
    for (let i = 0; i < 26; i++) { const x = 32 + r() * 130; p.lijn(["#6b2a24", "#8a3a2a", "#c8602f"][i % 3], 1.8, [[x, -14 - r() * 20], [x + 14 + r() * 16, -14 - r() * 20]], { diep: 0.6 }); }
  },
  leef(c, o) {
    const { t, stil } = o;
    // Het hart van de aarde is een ei, en het klopt
    const k = stil ? 0 : Math.max(0, Math.sin(t / 420)) ** 6 * 0.7 + Math.max(0, Math.sin(t / 420 - 0.9)) ** 6 * 0.4;
    gloed(c, 98, -84, 124 + k * 26, "255,180,70", 0.62 + k * 0.26);
    c.save(); c.translate(98, -34); const tik = 1 - sinds(o, "ei", 700); c.rotate(Math.sin(tik * 20) * tik * 0.09); c.scale(1 + k * 0.03, 1 + k * 0.03);
    const ei = (q) => { q.moveTo(0, 6); q.bezierCurveTo(-34, 6, -40, -34, -30, -62); q.bezierCurveTo(-22, -86, -10, -96, 0, -96); q.bezierCurveTo(10, -96, 22, -86, 30, -62); q.bezierCurveTo(40, -34, 34, 6, 0, 6); q.closePath(); };
    vlak(c, verloop(c, [-26, -90], [28, 4], "#fff3c4", "#f3bf4c", "#c9772a"), ei);
    c.save(); c.beginPath(); ei(c); c.clip(); vlak(c, "rgba(255,255,255,0.55)", (q) => q.ellipse(-13, -70, 6, 13, 0.4, 0, ROND));
    const n = Math.min(3, (o.tel.barst || 0)); c.strokeStyle = "rgba(120,50,20,0.7)"; c.lineWidth = 1.1; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(6 + i * 9, -90 + i * 20); for (let j = 1; j < 6; j++) c.lineTo(6 + i * 9 + (j % 2 ? 6 : -3) - j * 2, -90 + i * 20 + j * 6); c.stroke(); }
    c.restore(); c.restore();
    if (!stil) for (let i = 0; i < 16; i++) { const v = (t / (3600 + i * 210) + i * 0.17) % 1; vlak(c, `rgba(255,${170 + (i % 3) * 30},90,${golfje(v)})`, (q) => q.arc(20 + i * 10.4 + Math.sin(v * 8 + i) * 5, -14 - v * 130, 0.9 + (i % 2) * 0.4, 0, ROND)); }
  },
  raak: [[56, -132, 84, 104, (o) => { o.tel.barst = (o.tel.barst || 0) + 1; return ["Tok.", "Tok tok.", "Het duurt nog even. Vier miljard jaar, ongeveer.", "Tok."][Math.min(3, o.tel.barst - 1)]; }, "ei"]],
};

/** Je komt er aan de andere kant weer uit. Alles hangt daar ondersteboven, vinden wij. */
export const OVERKANT = {
  naam: "", hoog: 300, kleur: "#6b4a34", slot: true,
  teken(p, { L, R }) {
    const { c } = p;
    c.fillStyle = verloop(c, [0, -240], [0, 0], "#bfe3ee", "#7fc0e0", "#f8dba0"); c.fillRect(L - 20, -250, R - L + 40, 260);
    const r = toeval("overkant");
    c.save(); c.translate(0, -236); c.scale(1, -1);
    p.vorm("#8fb866", (q) => { q.moveTo(L - 30, 80); q.lineTo(L - 30, -6); for (let x = L - 30; x < R + 30; x += 40) q.quadraticCurveTo(x + 20, -14 - r() * 10, x + 40, -6); q.lineTo(R + 40, 80); q.closePath(); }, { diep: 1.4 });
    p.vorm("#79a552", (q) => { q.moveTo(L - 30, 80); q.lineTo(L - 30, 3); for (let x = L - 30; x < R + 30; x += 52) q.quadraticCurveTo(x + 26, -5 - r() * 5, x + 52, 3); q.lineTo(R + 40, 80); q.closePath(); }, { diep: 1.2 });
    for (let i = 0; i < (R - L) / 12; i++) { const x = L + r() * (R - L); if (x > 160 && x < 200) continue; p.lijn("#5f8f43", 0.8, [[x, 1], [x, -5]]); p.bol(["#f4f0e4", "#f0d24c", "#e07a9a"][i % 3], x, -6, 1.6, { diep: 0.3 }); }
    // Nog een randje aarde waar je doorheen komt
    p.vorm("#6b4a34", (q) => { q.moveTo(L - 30, 90); q.lineTo(L - 30, 32); for (let x = L - 30; x < R + 30; x += 34) q.quadraticCurveTo(x + 17, 26 + r() * 6, x + 34, 32); q.lineTo(R + 40, 90); q.closePath(); }, { diep: 1.3 });
    p.blok("#1d1418", 169, 30, 21, 60, { diep: 0.2, rand: 0 });
    // Molshoop waar de ladder uitkomt
    p.vorm("#7a5238", (q) => { q.moveTo(154, 2); q.quadraticCurveTo(164, -16, 180, -16); q.quadraticCurveTo(196, -16, 206, 2); q.closePath(); }, { diep: 1.1 });
    // Schapen
    for (const [x, m] of [[34, 1], [74, 0.8]]) { c.save(); c.translate(x, -2); c.scale(m, m); for (const d of [-6, -2, 4, 8]) p.lijn("#33303a", 1.8, [[d, -8], [d, 0]]); wolkje(c, 0, -12, 1.05, 1, "#fbf7ec"); p.vorm("#33303a", (q) => q.ellipse(14, -17, 4, 5, 0.4, 0, ROND), { diep: 0.4 }); p.bol("#fff", 15, -18.4, 1.1, { diep: 0, rand: 0 }); c.restore(); }
    bordje(p, 100, -30, 40, ["ACHTERKANT", "VAN DE KOM"], { maat: 5, paal: 28 });
    c.restore();
  },
  leef(c, o) {
    const { t, stil } = o; const T = stil ? 0 : t;
    gloed(c, 60, -30, 110, "255,226,150", 0.8); vlak(c, "#fff3c0", (q) => q.arc(60, -30, 17, 0, ROND));
    for (let i = 0; i < 6; i++) wolkje(c, (((T / (90 + i * 22) + i * 71) % 520) + 520) % 520 - 160, -160 + (i * 37) % 120, 1.1 + (i % 3) * 0.5, 0.94, "#fffdf6");
    // De mol, met zonnebril en vakantie
    c.save(); c.translate(180, -222); c.scale(1, -1); const w = stil ? 0 : Math.sin(t / 600) * 0.06; c.rotate(w); vlak(c, "#37303c", (q) => { q.ellipse(0, -4, 9, 12, 0, 0, ROND); q.ellipse(0, -18, 8.4, 7.6, 0, 0, ROND); }); vlak(c, "#e2a498", (q) => q.ellipse(0, -15.6, 3, 2.3, 0, 0, ROND)); vlak(c, "#17121a", (q) => { q.roundRect(-7.4, -21.6, 6.4, 4.2, 1.6); q.roundRect(1, -21.6, 6.4, 4.2, 1.6); q.rect(-2, -21, 4, 1); }); vlak(c, "#f3e0a8", (q) => { q.ellipse(0, -24.6, 11.6, 2, 0, 0, ROND); q.ellipse(0, -26.4, 6, 4, 0, Math.PI, 0); }); streep(c, "#37303c", 3.4, [7, -9], [14, -15 + Math.sin(T / 240) * 2]); vlak(c, "#e2a498", (q) => q.arc(14, -16 + Math.sin(T / 240) * 2, 2.4, 0, ROND)); c.restore();
  },
  raak: [[158, -224, 42, 44, ["Klaar. Ik ga hier nooit meer weg.", "Hier is het vandaag al morgen.", "Jullie hangen trouwens ondersteboven. Niet wij."]], [20, -236, 74, 26, "Bèèè. Met een accent."]],
};

export const DIEP = [boeken, fossiel, steentjes, meer, deur, KLEIN[0], wolken, KLEIN[1], klokken, KLEIN[2], omgekeerd, KLEIN[3], manen, KLEIN[4], oog, KLEIN[5], KLEIN[6], KLEIN[7]];
