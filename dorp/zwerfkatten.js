// De twee katten van Jochem lopen los door het dorp. Ze doen waar ze zin in hebben: slenteren over de kade, op bezoek
// bij de visser, in een doos kruipen, bij elkaar gaan liggen. Tik je er een aan, dan komt hij even zitten.
//
//   NAMEN             hoe ze heten op hun kaartje
//   maakKatten(...)   zet ze in het dorp, met alle plekken waar ze graag komen (gebruikt door wereld.js)
//   loopKatten(...)   beslist elk beeldje wat ze doen (gebruikt door beeld.js)
//   tekenKat(...)     tekent ze (gebruikt door beeld.js)
//   aaiKat(...)       als je er een aantikt (gebruikt door dorp.js)

import { klem, tussen } from "./papier.js?v=3";
import { STREEP, VACHT, kattenkop, strepen } from "./katten.js?v=2";

export const NAMEN = { bles: "De kat met de bles", sokjes: "De kat met de sokjes" };

const WIT = "#f8f3ea";
const ROSSIG = "#b98a5c";
const MAAT = 0.27; // zo groot zijn ze naast de tekening in katten.js: kleiner dan een kind, iets groter dan echt
const DOOS = { breed: 15, hoog: 8 };
const RENT = 34; // harder dan dit is rennen

// ---------------------------------------------------------------------------
// Waar ze graag komen
// ---------------------------------------------------------------------------

/**
 * De plekken die er vandaag zijn. `x` en `y` is waar de kat zit, `op` hoe hoog hij daarvoor moet springen.
 * `houding`: zit, lig, slaap of rug. `droog`: hier ga je heen als het regent. `kan`: is deze plek er nu wel?
 */
function plekkenIn(items) {
  const bij = (id) => items.find((i) => i.id === id);
  const lijst = [];
  const plek = (id, dx, y, houding, zin, meer) => {
    const item = bij(id);
    if (item) lijst.push({ id, x: item.x + dx, y, houding, zin, op: 0, item, ...meer });
  };
  plek("hek", 60, 12, ["zit", "lig"], "Telt de kuikens. Voor de derde keer.");
  plek("kip", -5, 14, ["zit"], "Heeft oogcontact met de kip. De kip wint.");
  plek("huis-molenstraat", 40, 9, ["lig", "slaap", "rug"], "Woont hier niet, maar dat weet niemand.", { droog: true });
  plek("doos", 7.5, 19.4, ["zit", "zit", "slaap"], "Past precies. Dus zit hij.", { op: 1.6, droog: true, voor: "sokjes" });
  plek("super", 94, 10, ["zit", "lig"], "Wacht tot de schuifdeur opengaat en gaat dan niet naar binnen.", { droog: true });
  plek("huis-bakker", 30, 9, ["zit", "slaap", "rug"], "Hier is de stoep warm, van de oven.", { droog: true });
  plek("tosti", 2, 14, ["zit"], "Hoopt op een korstje kaas.", { droog: true, kan: (i) => i.open });
  plek("kerk", 100, 9, ["lig", "zit"], "Zit op het plein alsof het van hem is.");
  plek("kerstboom", 6, 13, ["zit"], "Kijkt naar de ballen. Heeft plannen.");
  plek("bankje", 20, 14.2, ["lig", "slaap", "rug"], "Bezet. Zoek maar een ander bankje.", { op: 12 });
  plek("tegelhuis", 30, 10, ["zit"], "Leest de tegeltjes. Doet alsof.");
  plek("huis-tuinstraat", 30, 9, ["zit", "slaap"], "Ruikt biefstuk, of hoopt daarop.", { droog: true });
  plek("visser", -5, 22.6, ["zit"], "Houdt de emmer in de gaten.", { kan: (i) => i.zicht });
  plek("garage", 24, 10, ["lig", "slaap"], "Slaapt op iets wat straks nodig is.", { droog: true });
  return lijst;
}

/** De twee katten en hun doos. `items` is alles wat er al in het dorp staat. */
export function maakKatten(items, van, tot) {
  const winkel = items.find((i) => i.id === "super");
  const doos = winkel && {
    id: "doos", laag: "voor", x: winkel.x + 78, y: 19, breed: DOOS.breed, hoog: DOOS.hoog, onder: 10, sinds: 0, teken: tekenDoosAchter, vel: "doos-achter",
    info: { titel: "Een doos", tekst: "Zat iets in van de supermarkt. Nu is hij van de katten." },
  };
  const voorkant = doos && { id: "doos-voor", laag: "voor", x: doos.x, y: 19.8, breed: DOOS.breed, hoog: DOOS.hoog, onder: 10, sinds: 0, teken: tekenDoosVoor, vel: "doos-voor" };
  const alles = doos ? [...items, doos] : items;
  const plekken = plekkenIn(alles);
  const katten = ["bles", "sokjes"].map((wie, nummer) => ({
    id: `kat-${wie}`, soort: "kat", wie, nummer, laag: "voor", breed: 22, hoog: 16, onder: 4, sinds: 0,
    x: 0, y: 14, van, tot, plekken: plekken.filter((p) => !p.voor || p.voor === wie),
    info: { titel: NAMEN[wie], tekst: "" },
  }));
  for (const kat of katten) hervat(kat, items);
  return doos ? [doos, voorkant, ...katten] : katten;
}

// ---------------------------------------------------------------------------
// Wat ze doen
// ---------------------------------------------------------------------------

// Het dorp wordt vaak opnieuw opgebouwd (nieuw briefje, ander weer). Waar ze zijn blijft hier staan.
const STAND = new Map();
const kies = (lijst) => lijst[Math.floor(Math.random() * lijst.length)];
const tussenin = (a, b) => a + Math.random() * (b - a);

function hervat(kat, items) {
  let s = STAND.get(kat.id);
  if (!s) {
    // De eerste keer zijn ze bij de kerk, waar je het dorp binnenkomt
    const kerk = items.find((i) => i.id === "kerk");
    s = { x: (kerk?.x ?? kat.van) + (kat.nummer ? 128 : 20), y: kat.nummer ? 19 : 12, op: 0, kant: kat.nummer ? -1 : 1, doet: "zit", nog: 0.6 + kat.nummer * 1.4, pas: 0, tempo: 12, plek: null, naar: null, spoor: [], aai: 0 };
    STAND.set(kat.id, s);
  }
  s.x = klem(s.x, 150, kat.tot);
  // De plekken zijn nieuwe objecten, dus de oude opnieuw opzoeken
  for (const wat of ["plek", "naar"]) if (s[wat]?.id) s[wat] = kat.plekken.find((p) => p.id === s[wat].id && Math.abs(p.x - s[wat].x) < 40) || (wat === "naar" ? null : { ...s[wat], id: null });
  if (s.doet === "loopt" && !s.naar) Object.assign(s, { doet: "zit", nog: 1 });
  kat.s = s;
}

/** Een nieuw plan: ergens heen, naar de ander toe, of zomaar een stukje. */
function verzin(kat, ander, weer, diep) {
  const { s } = kat;
  const nat = weer.regen > 0;
  const mag = kat.plekken.filter((p) => p !== s.plek && (!p.kan || p.kan(p.item)) && (!nat || p.droog) && Math.abs(p.x - ander.s.x) > 14 && Math.abs(p.x - s.x) > 40 && Math.abs(p.x - s.x) < (nat ? 900 : 620));
  const lot = Math.random();
  let doel;
  if (!nat && lot < 0.26 && !ander.s.op && ander.s.doet !== "loopt") {
    // Bij de ander gaan zitten
    const kant = s.x < ander.s.x ? -1 : 1;
    doel = { x: ander.s.x + kant * 9.5, y: ander.s.y + 0.4, op: 0, houding: ["zit", "lig", "slaap"], zin: "Even bij elkaar.", kijk: -kant };
  } else if (mag.length && (nat || lot < 0.72)) doel = kies(mag);
  else {
    const x = klem(s.x + (Math.random() < 0.5 ? -1 : 1) * tussenin(90, 340), kat.van + 20, kat.tot - 20);
    doel = { x, y: tussenin(11, 21), op: 0, houding: ["zit", "zit", "lig"], zin: "Loopt een rondje. Waarom weet hij zelf ook niet." };
  }
  // Soms krijgt een kat het zomaar op zijn heupen
  const gek = !diep && Math.random() < 0.13;
  Object.assign(s, { naar: doel, doet: "loopt", tempo: gek ? 62 : nat ? 28 : tussenin(10, 15), kant: doel.x > s.x ? 1 : -1, plek: null });
}

function strijkNeer(kat, diep) {
  const { s } = kat;
  const { naar } = s;
  let houding = kies(naar.houding);
  if (diep && naar.houding.some((h) => h !== "zit")) houding = kies(naar.houding.filter((h) => h === "slaap" || h === "lig"));
  if (!houding) houding = "zit";
  Object.assign(s, { plek: naar, naar: null, doet: houding, op: naar.op || 0, x: naar.x, y: naar.y, nog: houding === "zit" ? tussenin(6, 15) : houding === "lig" ? tussenin(10, 24) : tussenin(18, 44) * (diep ? 2 : 1) });
  if (naar.kijk) s.kant = naar.kijk;
}

/** Elk beeldje: `stap` is in milliseconden. */
export function loopKatten(items, stap, datum, weer, stil) {
  const katten = items.filter((i) => i.soort === "kat");
  const dt = Math.min(stap, 60) / 1000;
  const uur = datum.getHours();
  const diep = uur >= 1 && uur < 6; // dan slapen ze meer dan ze lopen
  katten.forEach((kat, k) => {
    const { s } = kat;
    const ander = katten[1 - k];
    s.tik = (s.tik || 0) + dt;
    s.aai = Math.max(0, s.aai - dt);
    s.spoor = s.spoor.filter((v) => s.tik - v.tijd < 45);
    if (s.sprong) {
      s.sprong.p += dt / 0.42;
      const p = klem(s.sprong.p);
      s.x = tussen(s.sprong.x, s.sprong.naarX, p);
      s.y = tussen(s.sprong.y, s.sprong.naarY, p);
      s.op = tussen(s.sprong.op, s.sprong.naarOp, p) + Math.sin(p * Math.PI) * 5;
      if (p === 1) {
        const { erna } = s.sprong;
        s.op = s.sprong.naarOp;
        s.sprong = null;
        erna();
      }
    } else if (s.doet === "loopt") {
      const weg = s.naar.x - s.x;
      const nog = Math.abs(weg);
      if (nog < (s.naar.op ? 8 : 0.8)) {
        if (s.naar.op) s.sprong = { p: 0, x: s.x, y: s.y, op: 0, naarX: s.naar.x, naarY: s.naar.y, naarOp: s.naar.op, erna: () => strijkNeer(kat, diep) };
        else strijkNeer(kat, diep);
      } else if (s.tempo > RENT && nog < 30) s.tempo = RENT;
      if (s.doet === "loopt" && !s.sprong) {
        const v = Math.min(nog, s.tempo * dt);
        s.kant = Math.sign(weg) || s.kant;
        s.x += s.kant * v;
        s.y += (s.naar.y - s.y) * Math.min(1, v / Math.max(nog, 1));
        s.pas += v / (s.tempo > RENT ? 2.9 : 1.6);
        const laatste = s.spoor.at(-1);
        if (weer.sneeuwdek > 0.25 && (!laatste || Math.abs(laatste.x - s.x) > 2.8)) s.spoor.push({ x: s.x, y: s.y + (s.spoor.length % 2 ? 0.5 : -0.3), tijd: s.tik });
      }
    } else if (!stil && !s.aai) {
      s.nog -= dt;
      if (s.nog <= 0) {
        const vertrek = () => verzin(kat, ander, weer, diep);
        if (s.op) s.sprong = { p: 0, x: s.x, y: s.y, op: s.op, naarX: s.x + s.kant * 10, naarY: 17, naarOp: 0, erna: vertrek };
        else vertrek();
      }
    }
    Object.assign(kat, { x: s.x - kat.breed / 2, y: s.y, hoog: 16 + s.op });
    kat.info.tekst = zinVan(s, weer);
  });
}

function zinVan(s, weer) {
  if (s.sprong) return "Hangt even in de lucht.";
  if (s.doet === "loopt") return s.tempo > RENT ? "Rent. Er is niks aan de hand." : weer.regen > 0 ? "Vindt dit weer persoonlijk." : "Onderweg. Heeft geen haast.";
  if (s.doet === "slaap" || s.doet === "rug") return `Slaapt. ${s.plek?.zin || ""}`.trim();
  return s.plek?.zin || "Zit hier gewoon.";
}

/** Je tikte op een kat: hij blijft staan, kijkt je aan en spint. */
export function aaiKat(kat) {
  const { s } = kat;
  if (s.sprong) return;
  s.aai = 5;
  if (s.doet === "loopt") Object.assign(s, { doet: "zit", naar: null, plek: null, nog: 1.5 });
}

// ---------------------------------------------------------------------------
// Tekenen. (0, 0) is waar zijn poten staan, midden onder hem. Hij kijkt naar rechts.
// ---------------------------------------------------------------------------

const LIJF = {
  loop(p, c, bles) {
    const pad = (q) => {
      q.moveTo(-21, -19);
      q.bezierCurveTo(-22, -31, -8, -29, 2, -28);
      q.bezierCurveTo(12, -28, 22, -30, 22, -19);
      q.bezierCurveTo(22, -11, 12, -11.5, 0, -11.5);
      q.bezierCurveTo(-13, -11.5, -20, -11, -21, -19);
      q.closePath();
    };
    p.vorm(VACHT, pad, { diep: 0.6 });
    c.save();
    c.beginPath();
    pad(c);
    c.clip();
    strepen(c, [-16, -11, -6, -1, 4, 9].map((x) => [x, -31, x - 0.8, -20]));
    c.fillStyle = ROSSIG;
    if (!bles) c.beginPath(), c.ellipse(-2, -12.5, 12, 3, 0, 0, 7), c.fill();
    c.fillStyle = WIT;
    c.beginPath();
    c.ellipse(-2, -10.6, 17, bles ? 3.4 : 2, 0, 0, 7);
    c.ellipse(20, -17, bles ? 7 : 5, bles ? 9.5 : 7, -0.3, 0, 7);
    c.fill();
    c.restore();
  },
  zit(p, c, bles) {
    const pad = (q) => {
      q.moveTo(-11, 0);
      q.bezierCurveTo(-16, -13, -9, -27, 1, -27);
      q.bezierCurveTo(12, -26, 17, -11, 13, 0);
      q.closePath();
    };
    p.vorm(VACHT, pad, { diep: 0.6 });
    strepen(c, [[9.5, -20, 6.5, -15], [12.5, -14, 8.5, -11], [13.5, -8, 9.5, -6], [-11, -14, -8.5, -12], [-12, -8, -9, -7]]);
    p.vorm(WIT, (q) => {
      q.moveTo(-6.5, bles ? 0 : -9);
      q.bezierCurveTo(-9, -14, -6, -23, 0, -23);
      q.bezierCurveTo(6, -23, 8, -14, 5.5, bles ? 0 : -9);
      q.quadraticCurveTo(0, bles ? 0 : -5, -6.5, bles ? 0 : -9);
      q.closePath();
    }, { diep: 0.25 });
    for (const x of [-6, 0.6]) {
      if (!bles) p.blok(VACHT, x, -12, 5.2, 11, { diep: 0.35, rond: 2.2 });
      p.blok(WIT, x - 0.3, bles ? -12 : -4.6, 5.7, bles ? 12.4 : 5, { diep: 0.35, rond: 2.2 });
    }
    p.blok(WIT, 7, -3.6, 7, 4, { diep: 0.35, rond: 2 });
  },
  lig(p, c, bles) {
    p.vorm(VACHT, (q) => {
      q.moveTo(-17, 0);
      q.bezierCurveTo(-21, -15, -6, -18, 4, -17);
      q.bezierCurveTo(16, -16, 17, -6, 15, 0);
      q.closePath();
    }, { diep: 0.6 });
    strepen(c, [[-13, -13.5, -12, -7], [-8.5, -15.5, -7.5, -9], [-4, -16.5, -3, -10]]);
    if (!bles) c.fillStyle = ROSSIG, c.beginPath(), c.ellipse(-7, -2.6, 7, 2, 0, 0, 7), c.fill();
    p.vorm(WIT, (q) => q.ellipse(9, -7, bles ? 6.5 : 5, 6, 0, 0, 7), { diep: 0.2 });
    p.blok(WIT, 5, -3.8, 7.5, 4.2, { diep: 0.4, rond: 2 });
    p.blok(WIT, 12, -3.6, 7.5, 4, { diep: 0.4, rond: 2 });
  },
  slaap(p, c, bles) {
    p.vorm(VACHT, (q) => q.ellipse(-1, -8.6, 18, 9, 0, 0, 7), { diep: 0.6 });
    strepen(c, [[-13, -14, -10.5, -9], [-7.5, -16.6, -6, -11], [-1.5, -17.2, -1, -11.5], [4.5, -16.6, 4, -11.5]]);
    p.vorm(WIT, (q) => q.ellipse(9, -3.4, bles ? 8 : 6, 3.6, 0, 0, 7), { diep: 0.25 });
  },
  rug(p, c, bles) {
    p.vorm(VACHT, (q) => {
      q.moveTo(-21, -3);
      q.bezierCurveTo(-21, -14, -6, -15, 4, -13);
      q.bezierCurveTo(12, -12, 16, -9, 15, -2);
      q.quadraticCurveTo(0, 1.5, -21, -3);
      q.closePath();
    }, { diep: 0.6 });
    strepen(c, [[-15, -2, -14, -6], [-9, -1, -8, -5], [-3, -1, -2, -5], [3, -1, 4, -5]]);
    p.vorm(bles ? WIT : ROSSIG, (q) => q.ellipse(-3, -11.5, 14, 3.6, 0.06, 0, 7), { diep: 0.2 });
    if (!bles) p.vorm(WIT, (q) => q.ellipse(-3, -12.2, 12, 2.3, 0.06, 0, 7), { diep: 0.1 });
  },
};

function tekenDoosAchter(p) {
  p.c.scale(0.5, 0.5);
  p.blok("#8d6a45", 1, -13, 28, 13, { diep: 0.8 });
  p.blok("#6d5033", 3, -12, 24, 6, { diep: 0, rand: 0 });
}
function tekenDoosVoor(p) {
  p.c.scale(0.5, 0.5);
  p.veel("#c49a68", [[1, -9.5], [29, -9.5], [29, 0], [1, 0]], { diep: 1 });
  p.veel("#d5ae7d", [[1, -9.5], [-4, -5.5], [-3, -4], [2, -7.5]], { diep: 0.6 });
  p.veel("#d5ae7d", [[29, -9.5], [34, -5.5], [33, -4], [28, -7.5]], { diep: 0.6 });
  p.blok("#e0c496", 13, -9.5, 4, 9.5, { diep: 0, rand: 0 });
}

/**
 * `plaat(naam, maat, teken, x, y)` zet een stuk papier neer (beeld.js bewaart de vellen), `licht` kleurt mee met de dag.
 */
export function tekenKat(c, kat, { t, licht, nacht, plaat, stil }) {
  const { s, wie } = kat;
  const bles = wie === "bles";
  c.translate(kat.breed / 2, 0);

  // Pootjes in de sneeuw
  if (s.spoor.length) {
    c.fillStyle = licht("#aebbd6");
    for (const v of s.spoor) {
      c.globalAlpha = 0.75 * klem((45 - (s.tik - v.tijd)) / 12);
      c.beginPath();
      c.ellipse(v.x - s.x, v.y - s.y, 0.7, 0.42, 0, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  // Schaduw op de grond
  c.fillStyle = "rgba(16,14,34,0.2)";
  if (!s.op || s.sprong) c.beginPath(), c.ellipse(0, 0.2, 5.4, 0.8, 0, 0, 7), c.fill();

  c.translate(0, -s.op);
  c.scale(MAAT * s.kant, MAAT);
  c.lineCap = c.lineJoin = "round";

  const stuk = (naam, breed, hoog, onder, teken, x = 0, y = 0) =>
    plaat(`kat-${wie}-${naam}`, { breed, hoog, onder, schaal: MAAT * 1.6 }, (p) => { p.c.translate(breed / 2, 0); teken(p, p.c, bles); }, x - breed / 2, y);
  const kop = (x, y, draai = 0, dicht = false) => {
    c.save();
    c.translate(x, y);
    c.rotate(draai);
    if (s.kant < 0) c.scale(-1, 1); // de snorharen en ogen niet spiegelen, dat scheelt met licht van links
    stuk(dicht ? "kop-dicht" : "kop", 32, 20, 14, (p, k) => kattenkop(p, k, bles, dicht));
    // In het donker lichten hun ogen op
    if (!dicht && nacht > 0.2) for (const kant of [-1, 1]) {
      c.globalAlpha = nacht * 0.9;
      c.fillStyle = "#e3ec9c";
      c.beginPath();
      c.ellipse(kant * 4.6, -0.8, 2.5, 2.1, 0, 0, 7);
      c.fill();
      c.fillStyle = "#14141c";
      c.beginPath();
      c.ellipse(kant * 4.6, -0.8, 1.5, 1.9, 0, 0, 7);
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();
  };
  const staart = (punten, dik = 4.2) => {
    const [a, b, d, e] = punten;
    const pad = () => { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); };
    c.strokeStyle = licht(VACHT);
    c.lineWidth = dik;
    pad();
    c.stroke();
    c.strokeStyle = licht(STREEP);
    c.lineCap = "butt";
    c.setLineDash([2.4, 3.2]);
    c.lineDashOffset = -2;
    pad();
    c.stroke();
    c.setLineDash([]);
    c.lineCap = "round";
    c.fillStyle = c.strokeStyle;
    c.beginPath();
    c.arc(...e, dik / 2 + 0.1, 0, 7);
    c.fill();
  };
  const adem = stil ? 0 : Math.sin(t / 900 + kat.nummer * 2);
  const zwiep = stil ? 0 : Math.sin(t / 620 + kat.nummer * 1.7);

  const lucht = !!s.sprong;
  if (s.doet === "loopt" || lucht) {
    const rent = s.tempo >= RENT && !lucht;
    const hup = lucht ? 0 : Math.abs(Math.sin(s.pas)) * (rent ? 3.2 : 0.9);
    c.translate(0, -hup);
    if (rent) c.rotate(Math.sin(s.pas * 2) * 0.05);
    if (lucht) c.rotate(s.sprong.naarOp > s.sprong.op ? -0.28 : 0.24);
    staart(rent || lucht ? [[-19, -22], [-27, -25], [-34, -24 + zwiep * 2], [-41, -28 + zwiep * 3]] : [[-19, -22], [-29, -23], [-31, -34], [-27 + zwiep * 3, -45]]);
    const zwaai = lucht ? 0 : rent ? 8 : 5;
    const been = (x, fase, voor, ver) => {
      const f = Math.sin(s.pas + fase);
      const voet = [x + (lucht ? (voor ? 8 : -8) : f * zwaai), hup - 1.8 - Math.max(0, Math.cos(s.pas + fase)) * (rent ? 4 : 2)];
      const knie = [tussen(x, voet[0], 0.6), tussen(-15, voet[1], 0.68)];
      const lijn = (kleur, dik, ...punten) => {
        c.strokeStyle = licht(kleur);
        c.lineWidth = dik;
        c.beginPath();
        punten.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
        c.stroke();
      };
      const wit = ver ? "#d9d1c5" : WIT;
      const vacht = ver ? "#63554a" : VACHT;
      lijn(bles ? wit : voor ? vacht : wit, 4.6, [x, -15], voet);
      if (!bles && voor) lijn(wit, 4.6, knie.map((v, i) => tussen(v, voet[i], 0.55)), voet);
    };
    const galop = rent ? [0, 0.7, 3.1, 3.8] : [0, Math.PI, Math.PI, 0];
    been(-15, galop[1], false, true);
    been(16, galop[3], true, true);
    stuk("loop", 52, 36, 2, LIJF.loop);
    been(-17, galop[0], false, false);
    been(13, galop[2], true, false);
    kop(25, -32 + (rent ? 2 : 0) + Math.sin(s.pas * 2) * 0.5);
  } else if (s.doet === "zit") {
    staart([[10, -3], [20, -1], [26, -4], [27 + zwiep * 1.5, -12 - zwiep]]);
    stuk("zit", 40, 32, 4, LIJF.zit);
    kop(0, -34 + adem * 0.25, s.aai ? Math.sin(t / 260) * 0.08 : zwiep * 0.03);
  } else if (s.doet === "lig") {
    staart([[-14, -4], [-24, -1], [-29, -4], [-30 + zwiep, -9 - zwiep * 2]]);
    stuk("lig", 46, 22, 4, LIJF.lig);
    kop(10, -18 + adem * 0.3);
  } else if (s.doet === "slaap") {
    c.save();
    c.scale(1, 1 + adem * 0.02);
    stuk("slaap", 46, 22, 4, LIJF.slaap);
    c.restore();
    kop(9, -10.5, 0.16, !s.aai);
    staart([[-15, -4], [-11, 1], [-2, 0], [6, -2]], 4.6);
  } else {
    // Op zijn rug, met de poten omhoog
    staart([[-18, -4], [-27, -2], [-31, -4], [-35, -2 + zwiep]]);
    for (const [x, dx] of [[-13, -4], [7, 3]]) {
      c.strokeStyle = licht(bles || x < 0 ? "#d9d1c5" : "#63554a");
      c.lineWidth = 4.4;
      c.beginPath();
      c.moveTo(x + 2, -9);
      c.lineTo(x + 2 + dx, -19);
      c.stroke();
    }
    c.save();
    c.scale(1, 1 + adem * 0.025);
    stuk("rug", 48, 20, 4, LIJF.rug);
    c.restore();
    for (const [x, dx, y] of [[-15, -5, -17.5], [5, 5, -17]]) {
      c.strokeStyle = licht(bles || x < 0 ? WIT : VACHT);
      c.lineWidth = 4.6;
      c.beginPath();
      c.moveTo(x, -8);
      c.lineTo(x + dx, y + zwiep * 0.4);
      c.stroke();
      c.strokeStyle = licht(WIT);
      c.beginPath();
      c.moveTo(x + dx * 0.8, y + 2);
      c.lineTo(x + dx, y + zwiep * 0.4);
      c.stroke();
    }
    kop(20, -10.5, 1.9, !s.aai);
  }

  // Slaapletters, en gespin als je hem aait
  const letters = (tekst, x, y, maat, zicht) => {
    c.save();
    c.scale(s.kant / MAAT, 1 / MAAT);
    c.globalAlpha = zicht;
    c.font = `700 ${maat}px Overpass, sans-serif`;
    c.textAlign = "center";
    c.lineWidth = 1.6;
    c.strokeStyle = nacht > 0.4 ? "rgba(16,18,44,0.55)" : "rgba(255,252,242,0.85)";
    c.strokeText(tekst, x * s.kant, y);
    c.fillStyle = nacht > 0.4 ? "#fff6df" : "#3a332c";
    c.fillText(tekst, x * s.kant, y);
    c.restore();
  };
  if (s.aai) letters("prrr", s.doet === "zit" ? 0 : 3, (s.doet === "zit" ? -15 : -10) - (5 - s.aai) * 0.9, 6.5, klem(s.aai) * klem((5 - s.aai) * 4));
  else if ((s.doet === "slaap" || s.doet === "rug") && !stil) {
    const p = ((t / 1000 + kat.nummer * 2) % 4.5) / 3;
    if (p < 1) letters("z", 5 + p * 5, -7 - p * 10, 5.5, Math.sin(p * Math.PI) * 0.85);
  }
}
