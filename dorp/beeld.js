// De tekenmotor: lucht, verte, dorp, water en weer. Gebruikt door de dorpspagina én de tegel op de startpagina.

import { doorzichtig, klem, kleurVel, maakVel, meng, raamInhoud, toeval, tussen, zetVel } from "./papier.js?v=4";
import { maakWeer, maanfase, plekNu, stemming, zonNu } from "./lucht.js?v=4";
import { tekenMaan, tekenNoorderlicht, tekenPlaneten, tekenRegenboog, tekenVallend, tekenZon } from "./hemel.js?v=5";
import * as G from "./gebouwen.js?v=10";
import { telVan, veerstand } from "./veren.js?v=1";
import { DAKMAAT, klaplampen, rodeNeus } from "./kerstauto.js?v=5";
import { PAKKEN } from "./verkleed.js?v=7";
import { popOpMaat, tekenPop } from "./sneeuwpop.js?v=3";
import { VISSER, isOpen, kringen, leefBiefstuk, leefTosti, leefVisser } from "./kade.js?v=3";
import { momentVan } from "./feestdagen.js?v=7";
import { discokleur, vuurpijl } from "./knop.js?v=5";
import { loopRond, tekenBewoner } from "./bewoners.js?v=4";
import { loopKatten, tekenKat } from "./zwerfkatten.js?v=3";
import { tekenKoe } from "./koeien.js?v=2";
import { leefLoket } from "./loketgebouw.js?v=3";
import { leefNotenbank } from "./notenbankgebouw.js?v=2";
import { leefZwengelhuis } from "./zwengelhuis.js?v=3";
import { leefLezer, standVan } from "./krantenlezer.js?v=3";
import { maakWolken } from "./wolken.js?v=5";
import { tekenNachtlucht } from "./nachtlucht.js?v=3";
import { schemerLicht, schemerVan, tekenSchemerlucht, tekenStrijklicht, tekenZonnepad } from "./schemer.js?v=3";
import { kipSvg, kuikenSvg } from "../kip/tekeningen.js?v=202612230900";

/** Hoe hoog de zon vandaag om 12 uur 's middags komt (in graden), voor de boog van de zon. */
function hoogsteZon(datum) {
  const dag = (Date.UTC(datum.getUTCFullYear(), datum.getUTCMonth(), datum.getUTCDate()) - Date.UTC(datum.getUTCFullYear(), 0, 0)) / 86400000;
  const helling = 23.45 * Math.sin(((2 * Math.PI) / 365) * (dag - 81));
  return 90 - Math.abs(plekNu().breedte - helling);
}

const WATERLIJN = 46; // zoveel onder de straat begint het water
const LAGEN = { ver: 0.22, midden: 0.52, straat: 1, voor: 1, water: 1, lucht: 0.42 };
/** Geen dingen op de kade, maar je kunt er wel op tikken. */
const ZON = { id: "zon", achter: 1, info: { titel: "Bright yellow fucker" } };
const WATER = { id: "water", achter: 1, info: { titel: "Doorzichtige splashy stuff" } };
const BASIS = { ver: -20, midden: -9 }; // hoe hoog de verte boven de straat ligt

const rustig = matchMedia("(prefers-reduced-motion: reduce)");
const LADER = { wie: "lader", nummer: 0, lengte: 1, kleur: { huid: "#e3b18a", haar: "#3b2a20", jas: "#2f6fa8", broek: "#2c3240", sjaal: "#1f3a52", paraplu: "#3a4a63" } };

function plaatjeVan(svg, w, h) {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `))}`;
  return img;
}

const GRONDDOEKEN = new Map();
/** Doorzichtige gloed, één keer getekend en daarna overal hergebruikt. */
function gloed(kleur) {
  if (!GRONDDOEKEN.has(kleur)) {
    const doek = document.createElement("canvas");
    doek.width = doek.height = 128;
    const c = doek.getContext("2d");
    const verloop = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    verloop.addColorStop(0, doorzichtig(kleur, 0.9));
    verloop.addColorStop(0.3, doorzichtig(kleur, 0.36));
    verloop.addColorStop(1, doorzichtig(kleur, 0));
    c.fillStyle = verloop;
    c.fillRect(0, 0, 128, 128);
    GRONDDOEKEN.set(kleur, doek);
  }
  return GRONDDOEKEN.get(kleur);
}

export function maakBeeld(doek, { tegel = false } = {}) {
  const uit = doek.getContext("2d");
  const land = document.createElement("canvas"); // alles boven water, ook voor de weerspiegeling
  const c = land.getContext("2d");

  const b = {
    B: 0, H: 0, dpr: 1, zoom: 1, grond: 0, water: 0,
    camX: 0,
    wereld: null,
    weer: maakWeer("halfbewolkt"),
    klok: () => new Date(),
    tot: Infinity, // bij het terugspelen: alleen tonen wat er toen al was
    opgekomen: new Map(), // id → moment waarop hij omhoog klapt
    effect: null, // { ...EFFECTEN[n], begin }
    lampen: { open: false, sinds: -Infinity }, // de klaplampen van de 924
    geraakt: [],
    links: 0, breed: 0, hoog: 0,
    kop: null, // { breed, hoog }: hoeveel van de lucht achter het plaatsnaambord zit
    kipPlaatje: plaatjeVan(kipSvg(), 320, 260),
  };
  const vellen = new Map();
  const plaatjes = new Map();
  let licht = null;
  let lichtSleutel = "";
  let kleurCache = new Map();
  let wiekhoek = 0;
  let vorigeT = 0;
  const wolken = maakWolken({ tegel });
  let vorigWeer = "";
  let vorigBeeld = null; // { doek, begin }: het beeld van net, dat nog even doorschemert

  // ---------- Maten ----------

  b.meet = () => {
    // Een tegel die je versleept is even kleiner. Daarvoor hoeft niet alles opnieuw getekend te worden.
    const vak = tegel ? { width: doek.clientWidth, height: doek.clientHeight } : doek.getBoundingClientRect();
    if (!vak.width || !vak.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5, Math.sqrt(5.2e6 / (vak.width * vak.height)));
    if (vak.width === b.B && vak.height === b.H && dpr === b.dpr) return;
    b.B = vak.width;
    b.H = vak.height;
    b.dpr = dpr;
    if (tegel) {
      b.zoom = klem(b.H, 150, 430) / 345;
      b.grond = b.H * 0.79;
    } else {
      b.zoom = klem(b.H / 640, 0.7, 1.55);
      b.grond = b.H * 0.7;
    }
    b.water = Math.round(b.grond + WATERLIJN * b.zoom);
    doek.width = Math.round(b.B * dpr);
    doek.height = Math.round(b.H * dpr);
    land.width = doek.width;
    land.height = Math.round(Math.min(b.water, b.H) * dpr);
    vellen.clear();
    wolken.vergeet();
  };

  const res = () => Math.min(3, b.zoom * b.dpr);

  function velVan(item) {
    let vel = vellen.get(item.vel);
    if (!vel) {
      vel = maakVel(item.breed, item.hoog, item.teken, { onder: item.onder ?? 10, res: res() });
      vellen.set(item.vel, vel);
    }
    return vel;
  }

  /** Alles opnieuw tekenen, bijvoorbeeld als het lettertype van de borden binnen is. */
  b.vergeetVellen = () => vellen.clear();

  // ---------- Licht ----------

  function werkLichtBij(datum) {
    const zon = zonNu(datum);
    const w = b.weer;
    // Ochtend en avond, en even en oneven dagen, hebben elk hun eigen kleuren
    const sleutel = [Math.round(zon.hoogte * 4), w.soort, w.sneeuwdek, zon.deel < 0.5, datum.getDate()].join("|");
    b.zon = zon;
    if (sleutel === lichtSleutel) return;
    lichtSleutel = sleutel;
    licht = stemming(zon, w);
    licht.schemer = schemerVan(datum, zon, licht.dicht);
    if (licht.schemer) Object.assign(licht, schemerLicht(licht.schemer, licht));
    b.licht = licht;
    kleurCache = new Map();
  }

  /** Een losse kleur in het licht van nu, voor alles wat elk beeldje opnieuw getekend wordt. */
  function inLicht(hex, extra = 0) {
    const sleutel = hex + extra;
    if (!kleurCache.has(sleutel)) {
      let kleur = hex;
      for (const [k, s] of licht.land) kleur = meng(kleur, k, s);
      if (extra) kleur = meng(kleur, licht.waas, extra);
      kleurCache.set(sleutel, kleur);
    }
    return kleurCache.get(sleutel);
  }
  b.inLicht = inLicht;

  const waasVan = { ver: 0.66, midden: 0.34 };
  function gekleurd(vel, laag) {
    const waas = (waasVan[laag] || 0) + (b.weer.mist ? { ver: 0.24, midden: 0.34, lucht: 0.4 }[laag] ?? 0.16 : 0);
    return kleurVel(vel, `${lichtSleutel}|${waas}`, waas ? [...licht.land, [licht.waas, waas]] : licht.land, b.weer.sneeuwdek);
  }

  // ---------- Lucht ----------

  function tekenLucht(datum, t) {
    const [B, boven] = [b.B, b.grond];
    const helder = 1 - licht.dicht;
    const hemel = b.hemel?.(datum) || {};
    const maat = tegel ? 0.62 : 1;

    /** Niet achter het plaatsnaambord. Is er iets bijzonders, dan op een smal scherm ook naast de kerktoren. */
    const vrij = (x, y, r, bijzonder) => {
      if (bijzonder && B < 700) x = B * 0.79;
      const onder = b.kop && x - r * 1.4 < b.kop.breed ? b.kop.hoog : 0;
      return { x, y: onder ? Math.max(y, onder + r * 1.7) : y, r };
    };
    // Op een smal scherm staan het bord en de kerktoren in de weg: zon en maan dan rechts houden
    const smal = B < 700;
    // Mooi in plaats van echt: elke dag een boog die 's middags hoog uitkomt (net als de maan),
    // ook in de winter. Op- en ondergaan blijft op de echte tijd.
    const boog = klem(b.zon.hoogte / Math.max(hoogsteZon(datum), 5));
    b.zonPlek = vrij(B * (smal ? tussen(0.6, 0.9, b.zon.deel) : tussen(0.12, 0.88, b.zon.deel)), boven * (0.92 - boog * 0.64 + klem(-b.zon.hoogte / 40) * 0.6), 27 * maat, hemel.hap);

    if (licht.schemer) tekenSchemerlucht(c, licht.schemer, licht, { B, boven, hoog: b.water, ...b.zonPlek, t: rustig.matches ? 0 : t, dpr: b.dpr });
    else {
      const verloop = c.createLinearGradient(0, 0, 0, boven);
      verloop.addColorStop(0, licht.boven);
      verloop.addColorStop(0.58, licht.midden);
      verloop.addColorStop(1, licht.onder);
      c.fillStyle = verloop;
      c.fillRect(0, 0, B, b.water);
    }

    const donker = klem((licht.nacht - 0.35) * 1.8) * helder;
    if (donker > 0.05) {
      const v = klem((licht.nacht - 0.55) / 0.45); // pas als de schemering wegtrekt
      if (v > 0) tekenNachtlucht(c, { B, boven, hoog: b.water, t: rustig.matches ? 0 : t, sterk: donker * v * v * (3 - 2 * v), dpr: b.dpr });
      tekenNoorderlicht(c, { B, grond: boven, t: rustig.matches ? 0 : t, sterk: donker * Math.max(b.weer.noorderlicht || 0, hemel.licht || 0) });
      if (hemel.perMinuut && !rustig.matches) tekenVallend(c, { B, grond: boven, t, sterk: donker, perMinuut: hemel.perMinuut });
      if (hemel.paar) tekenPlaneten(c, { B, grond: boven, gloed, paar: hemel.paar, sterk: donker, schaal: maat });
    }

    const uur = datum.getHours() + datum.getMinutes() / 60;
    if (licht.nacht > 0.2 && helder > 0.05) {
      const deel = klem(((uur - 16 + 24) % 24) / 16);
      tekenMaan(c, { ...vrij(B * (smal ? tussen(0.6, 0.9, deel) : tussen(0.2, 0.86, deel)), boven * (0.4 - 0.12 * Math.sin(deel * Math.PI)), 21 * maat, hemel.schaduw || hemel.buur || hemel.vol), fase: maanfase(datum), gloed, sterk: klem((licht.nacht - 0.2) * 2) * klem(helder * 1.5), hemel });
    }
    if (b.zon.hoogte > -3 && helder > 0.3) {
      const plek = b.zonPlek;
      const kleur = meng(meng("#ffd98f", "#fff0b8", klem(b.zon.hoogte / 14)), licht.schemer?.schijf || "#ffffff", licht.schemer?.kracht || 0);
      b.geraakt.push({ item: ZON, x: plek.x - plek.r, y: plek.y - plek.r, w: plek.r * 2, h: plek.r * 2 });
      tekenZon(c, { ...plek, kleur, gloed, sterk: klem(helder * 1.4), hap: hemel.hap, lucht: licht.midden });
    }
  }

  // ---------- Neerzetten ----------

  /** Schermplek van een x in een laag. */
  const naarScherm = (x, laag) => b.B / 2 + (x - b.camX * LAGEN[laag] - (laag === "straat" || laag === "voor" || laag === "water" ? 0 : (1 - LAGEN[laag]) * 500)) * b.zoom;

  const uurVan = (datum) => {
    const u = datum.getHours() + datum.getMinutes() / 60;
    return u < 12 ? u + 24 : u;
  };

  function lichtInRamen(item, vel, uur, t) {
    if (licht.nacht < 0.08) return;
    const los = toeval(item.id)();
    const gloeien = []; // de gloed om een raam valt ook over wat ervoor staat, dus die komt daarna pas
    for (const r of vel.lichten || vel.ramen) {
      if (!r) {
        c.globalAlpha = 1;
        zetVel(c, vel, vel.ervoor, 0, 0);
        gloeien.forEach((gloei) => gloei());
        continue;
      }
      const z = (r.zaad + los) % 1;
      const z2 = (r.zaad * 7.3 + los * 3.1) % 1;
      const avond = uur > 15.4 + z * 1.6 && uur < (item.tot || 21.9 + z2 * 4.2);
      const ochtend = uur >= (item.vroeg === true ? 28 : item.vroeg || 30.2 + z) && (item.vroeg || z2 < 0.55);
      if (!(r.altijd || avond || ochtend || b.effect?.feest)) continue;
      const sterkte = klem(licht.nacht * 1.5);
      const feest = b.effect?.naam === "vuurwerk";
      const disco = b.effect?.feest;
      let kleur = r.kleur || (r.zacht ? "#ffe2a0" : ["#ffd07a", "#ffc163", "#ffdc98"][Math.floor(z2 * 3)]);
      // Hier en daar staat de tv aan
      const tv = r.zacht == null && !r.boog && z2 > 0.4 && z2 < 0.45 && uur > 18.5;
      if (tv) kleur = meng("#8fb4ef", "#dbe8ff", rustig.matches ? 0.5 : 0.5 + 0.28 * Math.sin(t / 310 + z * 9) + 0.2 * Math.sin(t / 127));
      if (r.matrix) {
        c.save();
        const m = r.matrix;
        c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      }
      // `zacht` = verlicht vlak in plaats van een raam, met zijn eigen sterkte
      c.globalAlpha = sterkte * (r.zacht ?? 0.96);
      if (disco) kleur = discokleur(b.effectT, z2 * 23);
      c.fillStyle = feest ? ["#ffd07a", "#ff9d7a", "#a9d8ff"][Math.floor(z2 * 3)] : kleur;
      c.beginPath();
      if (r.boog) {
        c.moveTo(r.x, r.y + r.h);
        c.lineTo(r.x, r.y + r.boog);
        c.quadraticCurveTo(r.x, r.y, r.x + r.w / 2, r.y);
        c.quadraticCurveTo(r.x + r.w, r.y, r.x + r.w, r.y + r.boog);
        c.lineTo(r.x + r.w, r.y + r.h);
      } else c.rect(r.x, r.y, r.w, r.h);
      c.fill();
      if (r.bord) {
        c.fillStyle = r.bord.kleur;
        c.font = `800 ${r.bord.maat}px Overpass, "Helvetica Neue", Arial, sans-serif`;
        c.textAlign = "center";
        c.fillText(r.bord.tekst, r.bord.x, r.bord.y);
        c.textAlign = "start";
        continue;
      }
      if (r.zacht == null) {
        raamInhoud(c, r, true);
        c.fillStyle = "rgba(120,60,20,0.6)";
        for (let i = 1; i < r.kolommen; i++) c.fillRect(r.x + (r.w * i) / r.kolommen - 0.45, r.y, 0.9, r.h);
        for (let i = 1; i < r.rijen; i++) c.fillRect(r.x, r.y + (r.h * i) / r.rijen - 0.45, r.w, 0.9);
      }
      const gloei = () => {
        const g = Math.max(r.w, r.h) * 2.1;
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = sterkte * (r.kleur ? 0.4 : r.zacht == null ? 0.24 : 0.07);
        if (r.kleur) c.drawImage(gloed(r.kleur), r.x - 8, r.y - 14, r.w + 16, r.h + 28);
        else c.drawImage(gloed(tv ? "#6f9cf0" : disco ? ["#ff5f8f", "#ffb03a", "#54d6c0", "#7f8cff"][Math.floor(z2 * 4)] : "#ffb14d"), r.x + r.w / 2 - g, r.y + r.h / 2 - g, g * 2, g * 2);
        c.globalCompositeOperation = "source-over";
      };
      if (r.erachter && vel.lichten && !r.matrix) gloeien.push(gloei);
      else gloei();
      if (r.matrix) c.restore();
    }
    c.globalAlpha = 1;
  }

  /** Papier dat omhoog klapt, zoals in een pop-upboek. */
  function klapHoogte(item, t) {
    const begin = b.opgekomen.get(item.id);
    if (begin == null) return 1;
    const p = (t - begin) / 720;
    if (p >= 1) {
      b.opgekomen.delete(item.id);
      return 1;
    }
    if (p <= 0) return 0;
    const q = p - 1;
    return 1 + 2.2 * q ** 3 + 1.2 * q ** 2;
  }

  function vlag(x, y, kleur, t, i) {
    const wind = klem(b.weer.wind / 12, 0.12, 1);
    const zwaai = Math.sin(t / (420 - wind * 220) + x * 0.09) * (1.2 + wind * 3.4) + (b.weer.richting > 180 ? 1 : -1) * wind * 3;
    c.fillStyle = inLicht(kleur);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 12, y + 0.4);
    c.quadraticCurveTo(x + 9 + zwaai * 0.4, y + 8, x + 6 + zwaai, y + 15);
    c.quadraticCurveTo(x + 3 + zwaai * 0.4, y + 8, x, y);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.16)";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 6, y + 0.2);
    c.lineTo(x + 6 + zwaai, y + 15);
    c.fill();
  }

  /** Twinkelende lampjes in een kerstboom: `lijst` is [x, y, kleur]. */
  function boomlampjes(lijst, straal, t) {
    const aan = klem(licht.nacht * 1.4 + 0.25);
    const ver = straal * 5.33;
    lijst.forEach(([x, y, kleur], k) => {
      const f = rustig.matches ? 0.8 : 0.62 + 0.38 * Math.sin(t / 620 + k * 1.9);
      c.globalAlpha = aan * f;
      c.fillStyle = kleur;
      c.beginPath();
      c.arc(x, y, straal, 0, 7);
      c.fill();
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = aan * f * 0.4;
      c.drawImage(gloed(kleur), x - ver, y - ver, ver * 2, ver * 2);
      c.globalCompositeOperation = "source-over";
    });
    c.globalAlpha = 1;
  }

  /** Wapperende vlag aan zijn linkerkant vast, in stroken zodat hij golft. */
  function nederlandseVlag(x, y, w, h, t) {
    const wind = klem(b.weer.wind / 11, 0.16, 1);
    const golf = (d) => Math.sin(d * 5.4 - t / (330 - wind * 130)) * d * (1.2 + wind * 3) + (1 - wind) * d * d * h * 0.55;
    ["#b8303a", "#f7f3ea", "#2d4f96"].forEach((kleur, baan) => {
      c.fillStyle = inLicht(kleur);
      c.beginPath();
      for (let k = 0; k <= 10; k++) c.lineTo(x + (k / 10) * w * (0.8 + wind * 0.2), y + (baan * h) / 3 + golf(k / 10));
      for (let k = 10; k >= 0; k--) c.lineTo(x + (k / 10) * w * (0.8 + wind * 0.2), y + ((baan + 1) * h) / 3 + 0.3 + golf(k / 10));
      c.fill();
    });
    c.fillStyle = "rgba(20, 16, 40, 0.1)";
    c.fillRect(x, y, w * 0.12, h);
  }

  function wimpel(x, y, w, t) {
    c.fillStyle = inLicht("#f07a1c");
    c.beginPath();
    const golf = (d) => Math.sin(d * 7 - t / 240) * d * 3.4;
    for (let k = 0; k <= 12; k++) c.lineTo(x + (k / 12) * w, y - 3 + golf(k / 12));
    for (let k = 12; k >= 0; k--) c.lineTo(x + (k / 12) * w, y - 1 + (k > 10 ? -2 : 0) + golf(k / 12));
    c.fill();
  }

  const EXTRA = {
    slinger(i, t) {
      c.strokeStyle = inLicht("#efe6d2");
      for (const px of [0, i.breed]) {
        c.lineWidth = 3;
        c.strokeStyle = inLicht("#5d4632");
        c.beginPath();
        c.moveTo(px, 0);
        c.lineTo(px, -124);
        c.stroke();
        c.fillStyle = inLicht("#eebf47");
        c.beginPath();
        c.arc(px, -126, 3.4, 0, 7);
        c.fill();
      }
      c.lineWidth = 0.9;
      c.strokeStyle = inLicht("#f2ead8");
      for (let rij = 0; rij < i.rijen; rij++) {
        c.beginPath();
        c.moveTo(0, -118 + rij * 19);
        c.quadraticCurveTo(i.breed / 2, -118 + rij * 19 + 30, i.breed, -118 + rij * 19);
        c.stroke();
      }
    },
    vlag: (i, t) => vlag(0, 0, i.kleur, t),
    waslijn(i) {
      c.lineWidth = 2.6;
      c.strokeStyle = inLicht("#5d4632");
      for (const px of [3, i.breed - 3]) {
        c.beginPath();
        c.moveTo(px, 0);
        c.lineTo(px, -50);
        c.moveTo(px - 5, -48);
        c.lineTo(px + 5, -48);
        c.stroke();
      }
      c.lineWidth = 0.8;
      c.strokeStyle = inLicht("#f2ead8");
      c.beginPath();
      c.moveTo(3, -48);
      c.quadraticCurveTo(i.breed / 2, -40, i.breed - 3, -48);
      c.stroke();
    },
    was(i, t) {
      const deel = (i.x + 8 - i.lijn.x) / i.lijn.breed;
      const y = -48 + 16 * deel * (1 - deel);
      const wind = klem(b.weer.wind / 10, 0.1, 1);
      const w = (f) => Math.sin(t / 480 + i.nummer * 1.7 + f) * (1 + wind * 3.6);
      c.globalAlpha *= i.vaag;
      c.fillStyle = inLicht(i.kleur);
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(15, y);
      c.quadraticCurveTo(16 + w(0) * 0.4, y + 11, 15 + w(0.4), y + 21);
      c.quadraticCurveTo(8 + w(0.7), y + 23 + w(1.4) * 0.3, w(1), y + 21);
      c.quadraticCurveTo(w(0.6) * 0.4, y + 11, 0, y);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.22)";
      c.fillRect(1, y + 1, 13, 1.2);
      c.globalAlpha = 1;
      c.fillStyle = inLicht("#b98a5c");
      c.fillRect(1.6, y - 2.4, 1.6, 4.6);
      c.fillRect(11.8, y - 2.4, 1.6, 4.6);
    },
    kip(i, t) {
      if (!b.kipPlaatje.complete) return;
      const vel = plaatjeVel("de-kip", b.kipPlaatje, 52, 42);
      if (vel) zetVel(c, vel, gekleurd(vel, "straat"), 0, 0);
    },
    kuiken(i, t) {
      let img = plaatjes.get(i.id);
      if (!img) plaatjes.set(i.id, (img = plaatjeVan(kuikenSvg(i.kuiken), 80, 80)));
      if (!img.complete || !img.naturalWidth) return;
      const vel = plaatjeVel(i.id, img, 27, 27);
      if (!vel) return;
      const slaapt = licht.nacht > 0.75;
      i.slaapt = slaapt;
      const r = i.nummer * 2.4;
      if (slaapt) {
        // 's Nachts zitten ze op een rijtje op het hek
        i.dx = i.slaapplek - i.x - 13;
        i.dy = -22 - i.y + 2;
        c.translate(i.dx, i.dy);
        c.rotate(Math.sin(t / 1900 + r) * 0.035);
        zetVel(c, vel, gekleurd(vel, "voor"), 0, 0);
        if ((t / 1000 + r * 3) % 9 < 3 && !rustig.matches) {
          const p = ((t / 1000 + r * 3) % 9) / 3;
          c.globalAlpha = Math.sin(p * Math.PI) * 0.8;
          c.fillStyle = "#fff6df";
          c.font = "600 7px Overpass, sans-serif";
          c.fillText("z", 21 + p * 6, -25 - p * 12);
          c.globalAlpha = 1;
        }
        return;
      }
      const s = rustig.matches ? 0 : t / 1000;
      const loop = Math.sin(s * 0.21 + r) + 0.5 * Math.sin(s * 0.47 + r * 2.1);
      const snel = Math.cos(s * 0.21 + r) * 0.21 + 0.235 * Math.cos(s * 0.47 + r * 2.1);
      const bezig = klem(Math.abs(snel) * 5 - 0.2);
      i.dx = klem(i.x + loop * 30, i.erf.x + 4, i.erf.x + i.erf.breed - 24) - i.x;
      i.dy = -Math.abs(Math.sin(s * 7 + r)) * 3.4 * bezig;
      c.translate(i.dx + 13, i.dy);
      c.rotate(Math.sin(s * 7 + r) * 0.08 * bezig);
      c.scale(snel < 0 ? -1 : 1, 1);
      zetVel(c, vel, gekleurd(vel, "voor"), -13, 0);
    },
    kerk(i, t, datum) {
      const [kx, ky, kr] = G.KERK.klok;
      const u = datum.getHours() + datum.getMinutes() / 60;
      c.strokeStyle = inLicht("#f3d68e");
      c.fillStyle = c.strokeStyle;
      for (let k = 0; k < 12; k++) {
        const h = (k / 12) * Math.PI * 2;
        c.beginPath();
        c.arc(kx + Math.sin(h) * (kr - 1), ky - Math.cos(h) * (kr - 1), k % 3 ? 0.5 : 0.95, 0, 7);
        c.fill();
      }
      c.lineCap = "round";
      for (const [deel, lang, dik] of [[u / 12, 6.4, 1.7], [u % 1, 9.8, 1.1]]) {
        const h = deel * Math.PI * 2;
        c.lineWidth = dik;
        c.beginPath();
        c.moveTo(kx - Math.sin(h) * 1.6, ky + Math.cos(h) * 1.6);
        c.lineTo(kx + Math.sin(h) * lang, ky - Math.cos(h) * lang);
        c.stroke();
      }
      // De haan wijst naar waar de wind vandaan komt
      const [hx, hy] = G.KERK.haan;
      const hoek = (b.weer.richting * Math.PI) / 180 + (rustig.matches ? 0 : Math.sin(t / 700) * 0.03 * b.weer.wind);
      c.save();
      c.translate(hx, hy);
      c.scale(-Math.sin(hoek) * 0.9 - 0.1 * Math.sign(Math.sin(hoek)), 1);
      c.fillStyle = inLicht("#eebf47");
      c.beginPath();
      c.moveTo(-11, -9);
      c.quadraticCurveTo(-12, -2, -4, -2);
      c.quadraticCurveTo(4, -1, 7, -7);
      c.lineTo(11, -8);
      c.lineTo(8, -11);
      c.quadraticCurveTo(5, -14, 3, -8);
      c.quadraticCurveTo(-3, -6, -7, -12);
      c.closePath();
      c.fill();
      c.restore();
    },
    /** De 924: verkleed op feestdagen, met klaplampen die open en dicht gaan. Op verjaardagen staat hij te veren. */
    auto(i, t) {
      const pak = PAKKEN[i.dak];
      const stil = rustig.matches;
      const los = (naam, teken, breed, hoog, links = 0) => {
        if (!vellen.has(naam)) vellen.set(naam, maakVel(breed, hoog, (p) => { p.c.translate(links, 0); teken(p); }, { onder: 14, res: res() }));
        zetVel(c, vellen.get(naam), gekleurd(vellen.get(naam), "voor"), -links, 0);
      };
      const tel = pak?.muziek ? telVan(pak.muziek, t) : 0;
      c.save();
      if (pak?.muziek) {
        const v = stil ? { y: 0, draai: 0, wiel: 0, plat: 1 } : veerstand(pak.muziek, tel);
        c.translate(0, v.wiel);
        const veer = () => {
          c.translate(66, v.y);
          c.rotate(v.draai);
          c.scale(1, v.plat);
          c.translate(-66, 0);
        };
        c.save();
        veer();
        los(`koets-${i.vel}`, i.koets, i.breed, i.hoog);
        c.restore();
        los(`wielen-${i.vel}`, i.wielen, i.breed, i.hoog);
        veer();
      }
      if (pak) {
        const { teken, lampjes, zweef } = pak;
        if (zweef) {
          c.fillStyle = "rgba(15,14,28,0.2)";
          c.beginPath();
          c.ellipse(64, zweef - 0.4, 44, 1.6, 0, 0, 7);
          c.fill();
        }
        los(`dak-${i.dak}`, teken, DAKMAAT.breed, DAKMAAT.hoog, DAKMAAT.links);
        if (lampjes) boomlampjes(lampjes, 1, t);
      }
      const deel = stil ? 1 : klem((t - b.lampen.sinds) / 420);
      const zacht = 1 - (1 - deel) ** 3;
      const lamp = { licht: inLicht, nacht: licht.nacht, gloei: b.gloei, vuil: i.vuil, ogen: i.dak === "rendier", kleur: pak?.lak };
      const op = b.lampenOp() ? zacht : 1 - zacht;
      klaplampen(c, op, lamp);
      pak?.leef?.(c, { ...lamp, t, op, tel, stil });
      if (i.dak === "rendier") rodeNeus(c, lamp);
      c.restore();
    },
    tosti: (i, t) => leefTosti(c, { t, open: i.open, licht: inLicht, nacht: licht.nacht, gloei: b.gloei, stil: rustig.matches }),
    visser: (i, t, datum) => leefVisser(c, { t, datum, licht: inLicht, nacht: licht.nacht, gloei: b.gloei, water: WATERLIJN - i.y, stil: rustig.matches }),
    krantenlezer: (i, t) => leefLezer(c, { stand: i.stand, t, kort: i.kort, licht: inLicht, stil: rustig.matches, kou: b.weer.temp < 7 }),
    loket: (i, t) => leefLoket(c, { t, licht: inLicht, stil: rustig.matches }),
    notenbank: (i, t) => leefNotenbank(c, { t, donker: licht.nacht, stil: rustig.matches }),
    zwengelwerk: (i, t) => leefZwengelhuis(c, { t, licht: inLicht, nacht: licht.nacht, wind: b.weer.wind, etalage: b.etalage, stil: rustig.matches }),
    /** Om drie uur 's nachts gaat er bij één huis nog licht aan. */
    nachtkok(i, t) {
      if (i.open) leefBiefstuk(c, velVan(i).ramen, { t, gloei: b.gloei, stil: rustig.matches });
    },
    /** Door jullie zelf gemaakt. Dooit het, dan zakt hij in tot er een plas overblijft. */
    sneeuwpop(i) {
      const { smelt = 0, groot = 1 } = i.pop;
      c.translate(i.breed / 2, 0);
      if (smelt > 0.05) {
        c.fillStyle = inLicht("#9fc0d8");
        c.globalAlpha = 0.75;
        c.beginPath();
        c.ellipse(0, 0.6, 8 + smelt * 14, 1 + smelt * 1.8, 0, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      }
      c.scale(1 + smelt * 0.35, 1);
      tekenPop(c, popOpMaat(i.pop, (30 + 20 * groot) * (1 - smelt * 0.72)), inLicht);
    },
    kerstboom: (i, t) => boomlampjes(G.KERSTLAMPJES, 1.5, t),
    lantaarn() {
      if (licht.nacht < 0.1) return;
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = licht.nacht * 0.95;
      c.drawImage(gloed("#ffcf7d"), 9 - 46, -70 - 46, 92, 92);
      c.globalAlpha = licht.nacht * 0.34;
      c.drawImage(gloed("#ffb14d"), 9 - 66, -14, 132, 30);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = licht.nacht;
      c.fillStyle = "#fff0c4";
      c.beginPath();
      c.moveTo(5, -64.6);
      c.lineTo(13, -64.6);
      c.lineTo(14.6, -75);
      c.lineTo(3.4, -75);
      c.fill();
      c.globalAlpha = 1;
    },
    /** Kerstlampjes van lantaarn naar lantaarn. */
    lampjes(i, t) {
      const n = Math.round(i.breed / 13);
      const boog = (d) => -76 + Math.min(16, i.breed * 0.07) * 4 * d * (1 - d);
      c.strokeStyle = inLicht("#3a4a40");
      c.lineWidth = 0.8;
      c.beginPath();
      for (let k = 0; k <= n; k++) c.lineTo((k / n) * i.breed, boog(k / n));
      c.stroke();
      for (let k = 1; k < n; k++) {
        const [x, y] = [(k / n) * i.breed, boog(k / n) + 2];
        c.fillStyle = licht.nacht > 0.1 ? "#fff1c4" : inLicht("#f3e6c0");
        c.beginPath();
        c.arc(x, y, 1.5, 0, 7);
        c.fill();
        if (licht.nacht > 0.1) b.gloei("#ffcf7d", x, y, 9, licht.nacht * (0.5 + 0.16 * Math.sin(t / 700 + k * 2)));
      }
    },
    /** Vlaggetjes over de straat, in de kleuren van de dag. */
    straatslinger(i, t) {
      const n = Math.round(i.breed / 17);
      const boog = (d) => -76 + Math.min(13, i.breed * 0.06) * 4 * d * (1 - d);
      c.strokeStyle = inLicht("#f2ead8");
      c.lineWidth = 0.8;
      c.beginPath();
      for (let k = 0; k <= n; k++) c.lineTo((k / n) * i.breed, boog(k / n));
      c.stroke();
      for (let k = 0; k < n; k++) vlag((k + 0.15) * (i.breed / n), boog((k + 0.5) / n), i.kleuren[k % i.kleuren.length], t);
    },
    mast(i, t) {
      const y = i.halfstok ? -88 : -122;
      if (i.wimpel) wimpel(4.6, y - 3, 58, t);
      nederlandseVlag(4.6, y, 46, 30, t);
    },
    vlagstok(i, t) {
      c.translate(0, -56);
      c.rotate(-0.62);
      c.strokeStyle = inLicht("#efe6d2");
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(34, 0);
      c.stroke();
      c.fillStyle = inLicht("#eebf47");
      c.beginPath();
      c.arc(35, 0, 1.8, 0, 7);
      c.fill();
      c.translate(34, 0);
      c.rotate(0.62);
      if (i.wimpel) wimpel(0, -2, 30, t);
      nederlandseVlag(0, 1, 27, 18, t);
    },
    reuzenrad(i, t) {
      const [ax, ay, straal] = [66, -84, 54];
      const draai = rustig.matches ? 0.2 : t / 9000;
      c.strokeStyle = inLicht("#efe6d2");
      c.lineWidth = 2;
      for (const s of [straal, straal - 7]) {
        c.beginPath();
        c.arc(ax, ay, s, 0, 7);
        c.stroke();
      }
      c.lineWidth = 1;
      c.beginPath();
      for (let k = 0; k < 12; k++) {
        const h = draai + (k / 12) * Math.PI * 2;
        c.moveTo(ax, ay);
        c.lineTo(ax + Math.cos(h) * straal, ay + Math.sin(h) * straal);
      }
      c.stroke();
      for (let k = 0; k < 12; k++) {
        const h = draai + (k / 12) * Math.PI * 2;
        const [gx, gy] = [ax + Math.cos(h) * straal, ay + Math.sin(h) * straal];
        c.fillStyle = inLicht(["#c23a2d", "#e6ae3c", "#3d6f94", "#5d8a4f"][k % 4]);
        c.beginPath();
        c.arc(gx, gy + 5, 5.4, Math.PI, 0);
        c.lineTo(gx + 4.4, gy + 11);
        c.lineTo(gx - 4.4, gy + 11);
        c.fill();
        if (licht.nacht > 0.1) b.gloei(["#ff8a6b", "#ffd36b", "#8fd0ff", "#b6f29a"][k % 4], gx, gy, 13, licht.nacht * 0.7);
      }
      c.fillStyle = inLicht("#a5352b");
      c.beginPath();
      c.arc(ax, ay, 5, 0, 7);
      c.fill();
    },
    molen(i) {
      const [ax, ay] = G.MOLEN.as;
      c.save();
      c.translate(ax, ay);
      c.rotate(wiekhoek + i.x);
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2);
        c.fillStyle = inLicht("#f4ecd9", 0.34);
        c.globalAlpha = 0.9;
        c.fillRect(1, -60, 9, 50);
        c.globalAlpha = 1;
        c.strokeStyle = inLicht("#4a3a30", 0.34);
        c.lineWidth = 1.7;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -62);
        c.stroke();
        c.lineWidth = 0.5;
        c.beginPath();
        for (let y = 10; y <= 60; y += 7) c.moveTo(0, -y), c.lineTo(10, -y);
        c.moveTo(5, -10), c.lineTo(5, -60), c.moveTo(10, -10), c.lineTo(10, -60);
        c.stroke();
      }
      c.fillStyle = inLicht("#4a3a30", 0.34);
      c.beginPath();
      c.arc(0, 0, 3, 0, 7);
      c.fill();
      c.restore();
    },
    windmolens() {
      c.strokeStyle = inLicht("#e6e9ec", 0.6);
      c.lineWidth = 1.2;
      G.WIEKEN_VER.forEach(([x, y], k) => {
        c.beginPath();
        for (let w = 0; w < 3; w++) {
          const h = wiekhoek * 0.8 + k * 1.3 + (w * Math.PI * 2) / 3;
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(h) * 20, y + Math.sin(h) * 20);
        }
        c.stroke();
      });
    },
    bewoner(i, t) {
      c.globalAlpha = i.zicht;
      c.scale(i.kant || 1, 1);
      tekenBewoner(c, i, { licht: inLicht, weer: b.weer, t });
      c.globalAlpha = 1;
    },
    kat: (i, t) => tekenKat(c, i, { t, licht: inLicht, nacht: licht.nacht, plaat: b.zetPlaat, stil: rustig.matches }),
    koe: (i, t) => tekenKoe(c, i, { t, licht: inLicht, nacht: licht.nacht, gloei: b.gloei, plaat: b.zetPlaat, stil: rustig.matches }),
    /** De chauffeur laadt uit: heen en weer tussen de wagen en de schuifdeuren. */
    vrachtwagen(i, t) {
      if (!i.staat) return;
      const p = (t / 9000) % 1;
      const heen = p < 0.5;
      const weg = klem((heen ? p : p - 0.5) / 0.42);
      const x = 134 + (heen ? weg : 1 - weg) * 34;
      const loper = { ...LADER, loopt: weg > 0 && weg < 1, pas: x / 3.1 };
      if (heen || weg < 0.02) b.zetPlaat("rolcontainer", { breed: 17, hoog: 24 }, G.rolcontainer, x + 5, -5);
      c.save();
      c.translate(x, -5);
      if (!heen) c.scale(-1, 1);
      tekenBewoner(c, loper, { licht: inLicht, weer: b.weer, t });
      c.restore();
    },
    knop() {
      if (b.knopKlaar) return;
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.24 + licht.nacht * 0.45;
      c.drawImage(gloed("#ff4a3a"), 11 - 20, -34 - 20, 40, 40);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
    },
  };

  /** Teken iets van papier dat niet vast in het dorp staat, met dezelfde belichting. */
  b.zetPlaat = (naam, maat, teken, x, y, { draai = 0, op = c } = {}) => {
    if (!vellen.has(naam)) vellen.set(naam, maakVel(maat.breed, maat.hoog, teken, { onder: maat.onder ?? 10, res: res() * (maat.schaal ?? 1) }));
    const vel = vellen.get(naam);
    op.save();
    op.translate(x, y);
    if (draai) {
      op.translate(maat.breed / 2, -maat.hoog / 2);
      op.rotate(draai);
      op.translate(-maat.breed / 2, maat.hoog / 2);
    }
    zetVel(op, vel, gekleurd(vel, "straat"), 0, 0);
    op.restore();
  };

  /** De vrachtwagen komt om half zeven aanrijden, staat ruim een half uur stil en gaat weer. */
  function rijdVrachtwagen(t, datum) {
    const wagen = b.wereld.items.find((i) => i.soort === "vrachtwagen");
    if (!wagen) return;
    const m = datum.getHours() * 60 + datum.getMinutes();
    const hier = m >= 390 && m < 430;
    b.rit ??= { hier, begin: -Infinity };
    if (b.rit.hier !== hier && t - b.rit.begin > 5200) b.rit = { hier, begin: t };
    const p = klem((t - b.rit.begin) / 5200);
    wagen.x = wagen.plek + (b.rit.hier ? 1100 * (1 - p) ** 3 : -1100 * p ** 2.4);
    wagen.staat = b.rit.hier && p === 1;
    wagen.weg = !b.rit.hier && p === 1;
  }

  /** Een kip of kuiken als knipsel, met schaduw en witte rand. */
  function plaatjeVel(sleutel, img, w, h) {
    if (!vellen.has(sleutel))
      vellen.set(sleutel, maakVel(w, h, (p, k) => {
        k.shadowColor = "rgba(22,18,44,0.45)";
        k.shadowBlur = 2.4 * p.res;
        k.shadowOffsetY = 1.1 * p.res;
        k.drawImage(img, 0, -h, w, h + (sleutel === "de-kip" ? 0 : 2));
      }, { onder: 6, res: res() }));
    return vellen.get(sleutel);
  }

  function rook(item, t) {
    if (!item.rook || (b.weer.temp > 15 && !item.bakt) || rustig.matches) return; // een bakker stookt ook in de zomer
    const wind = (b.weer.richting > 180 ? 1 : -1) * (3 + b.weer.wind * 2.6);
    c.fillStyle = inLicht("#f1eee8");
    const eigen = toeval(item.id)() * 3000;
    for (let k = 0; k < 5; k++) {
      const p = ((t + eigen + k * 900) % 4500) / 4500;
      c.globalAlpha = 0.5 * Math.sin(p * Math.PI) * (1 - p * 0.5);
      c.beginPath();
      c.arc(item.rook[0] + wind * p * p * 1.6 + Math.sin(p * 9 + k) * 2, item.rook[1] - p * 42, 2.4 + p * 7, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  function zetItem(item, t, datum, effectT) {
    if (item.sinds > b.tot || item.weg || item.zicht === 0) return;
    const laag = item.laag;
    const ver = laag === "ver" || laag === "midden";
    let x = naarScherm(item.x, laag);
    let y = b.grond + ((BASIS[laag] ?? 0) + item.y) * b.zoom;
    if (laag === "lucht") y = b.grond * (0.42 + 0.17 * ((item.nummer * 0.62) % 1)) + (rustig.matches ? 0 : Math.sin(t / 2600 + item.nummer * 2) * 6);
    if (laag === "water") y = b.water + item.y * b.zoom * 0.9;
    const maat = b.zoom * (laag === "lucht" ? 0.86 : 1);
    if (x > b.B + 60 || x + item.breed * maat < -60) return;

    const hoogte = klapHoogte(item, t);
    if (hoogte <= 0) return;
    const schuif = effectT != null && !ver ? b.effect.item?.(item, effectT, b) : null;
    c.save();
    c.translate(x + (schuif?.x || 0), y + (schuif?.y || 0) * b.zoom);
    c.scale(maat, maat);
    if (schuif?.draai) {
      c.translate(item.breed / 2, -item.hoog / 2);
      c.rotate(schuif.draai);
      c.translate(-item.breed / 2, item.hoog / 2);
    }
    if (item.scheef) c.rotate(item.scheef);
    if (hoogte !== 1 || schuif?.hoogte) c.scale(1, hoogte * (schuif?.hoogte ?? 1));
    if (item.teken) {
      const vel = velVan(item);
      zetVel(c, vel, gekleurd(vel, laag), 0, 0);
      if (vel.ramen.length && !(laag === "ver")) lichtInRamen(item, vel, uurVan(datum), t);
      rook(item, t);
    }
    EXTRA[item.soort]?.(item, t, datum);
    item.leef?.(c, { t, licht: inLicht, nacht: licht.nacht, gloei: b.gloei, uur: uurVan(datum), stil: rustig.matches });
    if (item.gloei && licht.nacht > 0.08) {
      const [gx, gy, straal, kleur] = item.gloei;
      const flakker = rustig.matches ? 1 : 0.86 + 0.14 * Math.sin(t / 190 + item.x) * Math.sin(t / 77);
      b.gloei(kleur, gx, gy, straal, licht.nacht * 0.8 * flakker);
    }
    c.restore();
    if (item.info) {
      const [dx, dy] = item.soort === "kuiken" ? [item.dx || 0, item.dy || 0] : [0, 0];
      b.geraakt.push({ item, x: x + dx * maat, y: y + (dy - item.hoog) * maat, w: item.breed * maat, h: (item.hoog + Math.max(4, item.onder > 10 ? item.onder : 0)) * maat });
    }
  }

  /** Een lichtvlek, voor de effecten van de knop. */
  b.gloei = (kleur, x, y, straal, sterkte) => {
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = sterkte;
    c.drawImage(gloed(kleur), x - straal, y - straal, straal * 2, straal * 2);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
  };

  b.zetAuto = (x, y, terug) => {
    const auto = b.wereld.items.find((i) => i.id === "auto");
    const vel = velVan(auto);
    c.save();
    c.translate(x, y);
    if (terug) c.scale(-1, 1);
    c.translate(-auto.breed / 2, 0);
    zetVel(c, vel, gekleurd(vel, "voor"), 0, 0);
    EXTRA.auto(auto, performance.now());
    c.restore();
  };

  // ---------- Grond ----------

  function tekenVerte() {
    const strook = (laag, kleur, waas) => {
      const y = b.grond + BASIS[laag] * b.zoom;
      const schuif = b.camX * LAGEN[laag] * b.zoom;
      c.fillStyle = inLicht(b.weer.sneeuwdek > 0.3 ? "#e9eef8" : kleur, waas);
      c.beginPath();
      c.moveTo(0, b.water);
      for (let x = 0; x <= b.B + 20; x += 20) c.lineTo(x, y - 2 * b.zoom + Math.sin((x + schuif) / 130) * 2.2 * b.zoom);
      c.lineTo(b.B, b.water);
      c.fill();
    };
    return strook;
  }

  function tekenGrond() {
    const z = b.zoom;
    const s = b.wereld.seizoen;
    for (const [van, tot, soort] of b.wereld.delen) {
      const begin = Math.max(van, Math.floor((b.links - van) / 120) * 120 + van);
      for (let x = begin; x < Math.min(tot, b.links + b.breed + 10); x += 120) {
        const n = soort === "wal" ? Math.abs(Math.round(x / 120)) % 3 : 0;
        const naam = `${soort}-${n}-${s}`;
        if (!vellen.has(naam))
          vellen.set(naam, maakVel(120, 2, (p) => {
            if (soort === "wal") G.wal(p, n, s);
            else G.kade(p);
            G.sneeuwKade(Object.assign(Object.create(Object.getPrototypeOf(p)), p, { c: p.sneeuwC }));
          }, { onder: WATERLIJN, res: res() }));
        const vel = vellen.get(naam);
        const doekje = gekleurd(vel, "straat");
        const breed = Math.min(120, tot - x);
        // alleen het midden van het vel: zonder de marge sluiten de panelen precies aan
        c.drawImage(doekje, 9 * vel.res, 9 * vel.res, breed * vel.res, (WATERLIJN + 2) * vel.res, naarScherm(x, "straat"), b.grond - 2 * z, breed * z + 0.7, (WATERLIJN + 2) * z);
      }
    }
  }

  // ---------- Water ----------

  function tekenWater(t, effectT) {
    const [B, H, y0, d] = [b.B, b.H, b.water, b.dpr];
    const h = H - y0;
    if (h <= 0) return;
    const ijs = Math.max(b.weer.vorst ? 1 : 0, (effectT != null && b.effect.ijs?.(effectT)) || 0); // 0 = open water, 1 = dicht
    const golf = rustig.matches ? 0 : (0.7 + b.weer.wind * 0.22) * (1 - ijs);
    const plak = 2;
    for (let y = 0; y < h; y += plak) {
      const diep = y / h;
      const bron = Math.max(0, (y0 - y * 1.12 - plak) * d);
      const x = Math.sin(y * 0.23 + t * 0.0014) * golf * (0.25 + diep * 2) + Math.sin(y * 0.09 - t * 0.0009) * golf * 1.7 * diep;
      uit.drawImage(land, 0, bron, land.width, plak * d, x - 5, y0 + y, B + 10, plak + 0.6);
    }
    const verloop = uit.createLinearGradient(0, y0, 0, H);
    const dek = 1 - 0.3 * (licht.schemer?.kracht || 0); // in de schemering kleurt de lucht het water
    verloop.addColorStop(0, doorzichtig(licht.water, 0.34 * dek));
    verloop.addColorStop(0.5, doorzichtig(licht.water, 0.56 * dek));
    verloop.addColorStop(1, doorzichtig(meng(licht.water, "#0a1430", 0.3), 0.86 * dek));
    uit.fillStyle = verloop;
    uit.fillRect(0, y0, B, h);
    uit.fillStyle = "rgba(10,12,30,0.3)";
    uit.fillRect(0, y0, B, 3);

    if (ijs) {
      const wit = uit.createLinearGradient(0, y0, 0, H);
      const k = meng("#7f93c4", "#eef5fb", licht.dag);
      wit.addColorStop(0, doorzichtig(k, 0.62 * ijs));
      wit.addColorStop(1, doorzichtig(k, 0.4 * ijs));
      uit.fillStyle = wit;
      uit.fillRect(0, y0, B, h);
      const r = toeval("schaatsen");
      uit.strokeStyle = doorzichtig(meng("#a9bbe6", "#ffffff", licht.dag), 0.6 * ijs);
      uit.lineWidth = 1;
      for (let i = 0; i < 16; i++) {
        const x = ((((r() * (B + 500) - b.camX * b.zoom) % (B + 500)) + B + 500) % (B + 500)) - 250;
        const y = y0 + 12 + r() * (h - 20);
        uit.beginPath();
        uit.ellipse(x, y, 60 + r() * 110, 5 + r() * 9, 0, Math.PI * (0.1 + r()), Math.PI * (0.7 + r()));
        uit.stroke();
      }
    }
    if (ijs < 1) {
      // Streepjes licht op het water
      const r = toeval("glinster");
      uit.fillStyle = meng(licht.onder, "#ffffff", 0.35);
      for (let i = 0; i < 30; i++) {
        const y = y0 + 6 + r() ** 1.3 * (h - 10);
        const x = ((((r() * (B + 200) + Math.sin(t / 2600 + i) * 12 - b.camX * b.zoom) % (B + 200)) + B + 200) % (B + 200)) - 100;
        uit.globalAlpha = (0.09 + 0.13 * Math.max(0, Math.sin(t / 1100 + i * 2.1))) * (1 - ijs);
        uit.fillRect(x, y, 14 + r() * 40, 1.2);
      }
      uit.globalAlpha = 1;
    }
    if (licht.schemer) tekenZonnepad(uit, licht.schemer, { B, y0, h, x: b.zonPlek.x, t: rustig.matches ? 0 : t, ijs });

    const visser = b.wereld.items.find((i) => i.soort === "visser" && i.zicht);
    if (visser && ijs < 0.5 && !rustig.matches) kringen(uit, naarScherm(visser.x + VISSER.dobber, "voor"), y0 + 2, b.zoom, t, meng(licht.onder, "#ffffff", 0.6));

    // Eenden en bootjes liggen in het water, dus na de weerspiegeling
    for (const i of b.wereld.items) {
      if (i.laag !== "water") continue;
      const vaart = i.soort === "sloep" || rustig.matches ? 0 : Math.sin(t / 9000 + i.nummer * 2.2) * 46 * (1 - ijs);
      const x = naarScherm(i.x + vaart, "water");
      if (x > B + 60 || x < -100) continue;
      const y = y0 + (i.y + 5) * b.zoom * klem(h / 150, 0.4, 1.2) + (rustig.matches ? 0 : Math.sin(t / 900 + i.nummer) * 0.8 * (1 - ijs));
      const vel = velVan(i);
      uit.save();
      uit.translate(x, y);
      const terug = i.soort !== "sloep" && Math.cos(t / 9000 + i.nummer * 2.2) < 0;
      uit.scale(b.zoom * (terug ? -1 : 1), b.zoom);
      if (terug) uit.translate(-i.breed, 0);
      uit.fillStyle = "rgba(8,14,36,0.28)";
      uit.beginPath();
      uit.ellipse(i.breed / 2, 2, i.breed * 0.52, 2.4, 0, 0, 7);
      uit.fill();
      zetVel(uit, vel, gekleurd(vel, "voor"), 0, 0);
      uit.restore();
    }
  }

  // ---------- Neerslag, mist, onweer ----------

  function tekenWeer(t) {
    const { regen, sneeuw, mist, onweer, wind, richting } = b.weer;
    const [B, H] = [b.B, b.H];
    const kant = richting > 180 ? 1 : -1;
    const drukte = (B * H) / 330000;
    if (mist) {
      for (const [y, dik, a] of [[b.grond * 0.66, 190, 0.5], [b.grond * 0.98, 150, 0.62], [b.water + 30, 90, 0.4]]) {
        const v = uit.createLinearGradient(0, y - dik, 0, y + dik);
        const k = meng(licht.waas, "#ffffff", 0.22 * licht.dag);
        v.addColorStop(0, doorzichtig(k, 0));
        v.addColorStop(0.5, doorzichtig(k, a));
        v.addColorStop(1, doorzichtig(k, 0));
        uit.fillStyle = v;
        uit.fillRect(0, y - dik, B, dik * 2);
      }
    }
    if (rustig.matches) return;
    if (regen) {
      const r = toeval("regen");
      const n = Math.round(150 * regen * drukte);
      uit.strokeStyle = doorzichtig(meng("#a9b8e0", "#ffffff", licht.dag), 0.42);
      uit.lineWidth = 1.1;
      uit.beginPath();
      for (let i = 0; i < n; i++) {
        const snel = 0.62 + r() * 0.4;
        const val = H + 60;
        const y = ((r() * val + t * snel) % val) - 30;
        const dx = kant * wind * 0.022;
        const x = ((((r() * (B + 200) + y * dx * 3) % (B + 200)) + B + 200) % (B + 200)) - 100;
        const l = 9 + regen * 9;
        uit.moveTo(x, y);
        uit.lineTo(x + dx * l * 3, y + l);
      }
      uit.stroke();
      // kringen in het water
      if (!b.weer.vorst) {
        uit.lineWidth = 0.8;
        const h = H - b.water;
        for (let i = 0; i < n / 5; i++) {
          const p = (t / 900 + r() * 7) % 1;
          const [x, y] = [r() * B, b.water + 8 + r() * (h - 10)];
          uit.globalAlpha = (1 - p) * 0.55;
          uit.beginPath();
          uit.ellipse(x, y, 1 + p * 11, 0.4 + p * 3.2, 0, 0, 7);
          uit.stroke();
        }
        uit.globalAlpha = 1;
      }
    }
    if (sneeuw) {
      const r = toeval("sneeuw");
      const n = Math.round(270 * sneeuw * drukte);
      uit.fillStyle = meng("#b9c6ee", "#ffffff", licht.dag * 0.8 + 0.2);
      for (let i = 0; i < n; i++) {
        const groot = 0.9 + r() ** 2 * 2.6;
        const val = H + 30;
        const y = ((r() * val + t * (0.018 + groot * 0.014)) % val) - 15;
        const x = ((((r() * (B + 160) + kant * (t * wind * 0.0022 * groot) + Math.sin(t / 1500 + i) * 14 - b.camX * b.zoom * 0.25 * groot) % (B + 160)) + B + 160) % (B + 160)) - 80;
        uit.globalAlpha = 0.5 + groot * 0.14;
        uit.beginPath();
        uit.arc(x, y, groot, 0, 7);
        uit.fill();
      }
      uit.globalAlpha = 1;
    }
    if (onweer) {
      // Hooguit één zachte flits per twaalf seconden
      const p = (t % 12000) / 12000;
      if (p < 0.05) {
        const a = 1 - p / 0.05;
        const nr = Math.floor(t / 12000);
        const r = toeval(`bliksem-${nr}`);
        uit.fillStyle = `rgba(226,232,255,${a * 0.26})`;
        uit.fillRect(0, 0, B, H);
        uit.strokeStyle = `rgba(255,250,225,${a})`;
        uit.lineWidth = 2.4;
        uit.lineJoin = "round";
        uit.beginPath();
        let [x, y] = [B * (0.2 + r() * 0.6), b.grond * 0.12];
        uit.moveTo(x, y);
        while (y < b.grond * 0.86) uit.lineTo((x += (r() - 0.5) * 46), (y += 14 + r() * 26));
        uit.stroke();
      }
    }
  }

  // ---------- Eén beeldje ----------

  b.teken = (t) => {
    b.meet();
    if (!b.wereld || !b.B) return;
    let effectT = null;
    if (b.effect) {
      effectT = Math.max(0, (t - b.effect.begin) / b.effect.duur);
      if (effectT >= 1) {
        const klaar = b.effect.klaar;
        b.effect = null;
        effectT = null;
        klaar?.();
      }
    }
    b.effectT = effectT;
    let datum = b.klok();
    if (effectT != null && b.effect.klok) datum = new Date(datum.getTime() + b.effect.klok(effectT, datum) * 3600000);
    // 4 mei, acht uur: twee minuten staat alles stil
    const moment = momentVan(datum);
    if (tegel) Object.assign(moment, { vuurwerk: moment.vuurwerk * 0.6, stilte: false }); // op de startpagina wat rustiger
    if (moment.stilte) t = b.stilSinds ??= t;
    else b.stilSinds = null;
    b.stilte = moment.stilte;
    const weer = `${b.weer.soort}${b.weer.sneeuwdek}`;
    if (vorigWeer && weer !== vorigWeer) b.overvloei(t);
    vorigWeer = weer;
    werkLichtBij(datum);
    const stap = klem(t - vorigeT, 0, 60);
    wiekhoek += (stap / 1000) * (rustig.matches ? 0 : klem(b.weer.wind, 0, 16) * 0.11);
    vorigeT = t;
    b.links = b.camX - b.B / 2 / b.zoom;
    b.breed = b.B / b.zoom;
    b.hoog = b.grond / b.zoom;
    b.geraakt = [];
    b.geraakt.push({ item: WATER, x: 0, y: b.water, w: b.B, h: b.H - b.water });
    loopRond(b.wereld.items, t, datum, b.weer, rustig.matches);
    loopKatten(b.wereld.items, stap, datum, b.weer, rustig.matches);
    for (const i of b.wereld.items) {
      if (i.zweef && !rustig.matches) i.y = 17 - i.zweef - Math.sin(t / 1500) * 1.8;
      if (i.soort === "krantenlezer") { i.stand = standVan(datum, b.weer); i.vel = `lezer-${i.stand}-${i.kort.join()}`; }
      if (!i.uren) continue;
      i.open = isOpen(i.uren, datum);
      if (i.soort === "tosti") i.vel = i.open ? "tosti-open" : "tosti-dicht";
      if (i.soort === "visser") i.zicht = i.open ? 1 : 0;
    }
    rijdVrachtwagen(t, datum);

    c.setTransform(b.dpr, 0, 0, b.dpr, 0, 0);
    tekenLucht(datum, t);
    wolken.teken(c, { B: b.B, grond: b.grond, dpr: b.dpr, camX: b.camX, weer: b.weer, licht, lichtSleutel }, rustig.matches ? 0 : stap, effectT != null && b.effect.klok ? 14 : 1);
    if (b.weer.regenboog) tekenRegenboog(c, { B: b.B, grond: b.grond, zon: b.zon, sterk: b.weer.regenboog });
    const strook = tekenVerte();
    strook("ver", "#8fa070", 0.62);
    const laag = (naam) => b.wereld.items.filter((i) => i.laag === naam);
    for (const i of laag("ver")) zetItem(i, t, datum, effectT);
    for (const i of laag("lucht")) zetItem(i, t, datum, effectT);
    strook("midden", "#93a864", 0.3);
    for (const i of laag("midden")) zetItem(i, t, datum, effectT);

    const inDorp = (werk) => {
      if (effectT == null || !werk) return;
      c.save();
      c.translate(b.B / 2 - b.camX * b.zoom, b.grond);
      c.scale(b.zoom, b.zoom);
      werk(c, effectT, b);
      c.restore();
    };
    inDorp(b.effect?.achter);
    if (moment.vuurwerk && !rustig.matches) {
      // Oud en nieuw: elke pijl heeft zijn eigen beurt, rond middernacht zijn het er veel meer
      c.save();
      c.translate(b.B / 2 - b.camX * b.zoom, b.grond);
      c.scale(b.zoom, b.zoom);
      const banen = Math.ceil(moment.vuurwerk * 13);
      for (let i = 0; i < banen; i++) {
        const ronde = t / 2600 + i * 0.37;
        const nr = Math.floor(ronde);
        if (toeval(`beurt-${i}-${nr}`)() < 0.25 + moment.vuurwerk * 0.7) vuurpijl(c, b, `${i}-${nr}`, ronde - nr);
      }
      c.restore();
    }
    tekenGrond();
    for (const i of laag("straat")) zetItem(i, t, datum, effectT);
    for (const i of laag("voor").sort((p, q) => p.y - q.y || 0)) zetItem(i, t, datum, effectT);
    if (licht.schemer) tekenStrijklicht(c, licht.schemer, { B: b.B, boven: b.grond, ...b.zonPlek, t: rustig.matches ? 0 : t });
    inDorp(b.effect?.voor);

    uit.setTransform(b.dpr, 0, 0, b.dpr, 0, 0);
    const schud = effectT != null ? b.effect.schud?.(effectT, b) || 0 : 0;
    const draai = effectT != null && !rustig.matches ? b.effect.draai?.(effectT) || 0 : 0;
    if (draai) {
      uit.fillStyle = licht.boven;
      uit.fillRect(0, 0, b.B, b.H);
      uit.translate(b.B / 2, b.H / 2);
      uit.rotate(draai);
      uit.translate(-b.B / 2, -b.H / 2);
    }
    if (schud) uit.translate(0, schud);
    uit.drawImage(land, 0, 0, land.width, land.height, 0, 0, b.B, land.height / b.dpr);
    tekenWater(t, effectT);
    if (effectT != null && b.effect.water && b.H > b.water) {
      uit.save();
      uit.beginPath();
      uit.rect(0, b.water - 60 * b.zoom, b.B, b.H);
      uit.clip();
      uit.translate(b.B / 2 - b.camX * b.zoom, b.water);
      uit.scale(b.zoom, b.zoom);
      b.effect.water(uit, effectT, b, (b.H - b.water) / b.zoom);
      uit.restore();
    }
    tekenWeer(t);
    if (effectT != null && b.effect.blok) maakBlokjes(b.effect.blok(effectT));
    if (vorigBeeld) {
      const p = (t - vorigBeeld.begin) / 1100;
      if (p >= 1 || vorigBeeld.doek.width !== doek.width) vorigBeeld = null;
      else {
        uit.setTransform(1, 0, 0, 1, 0, 0);
        uit.globalAlpha = 1 - klem(p);
        uit.drawImage(vorigBeeld.doek, 0, 0);
        uit.globalAlpha = 1;
      }
    }
  };

  let klein = null;
  /** Alles in grove blokken, elk met een licht en een donker randje. */
  function maakBlokjes(maat) {
    const g = Math.round(maat * b.dpr * klem(b.zoom, 0.8, 1.3));
    if (g < 2) return;
    klein ??= document.createElement("canvas");
    klein.width = Math.ceil(doek.width / g);
    klein.height = Math.ceil(doek.height / g);
    const k = klein.getContext("2d");
    k.imageSmoothingQuality = "medium";
    k.drawImage(doek, 0, 0, klein.width, klein.height);
    uit.save();
    uit.setTransform(1, 0, 0, 1, 0, 0);
    uit.imageSmoothingEnabled = false;
    uit.drawImage(klein, 0, 0, klein.width * g, klein.height * g);
    if (g > 5) {
      const rand = Math.max(1, Math.round(g / 11));
      uit.fillStyle = "rgba(255,255,255,0.1)";
      for (let y = 0; y < doek.height; y += g) uit.fillRect(0, y, doek.width, rand);
      for (let x = 0; x < doek.width; x += g) uit.fillRect(x, 0, rand, doek.height);
      uit.fillStyle = "rgba(10,12,40,0.13)";
      for (let y = g - rand; y < doek.height; y += g) uit.fillRect(0, y, doek.width, rand);
      for (let x = g - rand; x < doek.width; x += g) uit.fillRect(x, 0, rand, doek.height);
    }
    uit.restore();
  }

  /** Ander weer of een andere dag: het oude beeld vloeit over in het nieuwe, in plaats van om te springen. */
  b.overvloei = (t) => {
    if (tegel || !doek.width) return;
    const oud = document.createElement("canvas");
    oud.width = doek.width;
    oud.height = doek.height;
    oud.getContext("2d").drawImage(doek, 0, 0);
    vorigBeeld = { doek: oud, begin: t };
  };

  /** Wat staat er op deze plek van het scherm? */
  b.wat = (x, y) => {
    const ruim = 7;
    const raak = b.geraakt.filter((g) => x > g.x - ruim && x < g.x + g.w + ruim && y > g.y - ruim && y < g.y + g.h + ruim);
    // Kleine dingen eerst: een vlaggetje hangt vóór de garage. De zon en het water zitten overal achter.
    return raak.sort((p, q) => (p.item.achter || 0) - (q.item.achter || 0) || p.w * p.h - q.w * q.h)[0]?.item || null;
  };

  /** Tik je op de neus van de 924? Dan bedoel je de klaplampen. */
  b.opNeus = (x) => {
    const auto = b.geraakt.find((g) => g.item.id === "auto");
    return !!auto && x > auto.x + auto.w * 0.76;
  };
  /** Staan de lampen omhoog? Met een laken eroverheen staan ze dat vanzelf. */
  b.lampenOp = () => b.lampen.open !== !!PAKKEN[b.wereld.items.find((i) => i.id === "auto")?.dak]?.lampenOp;
  /** Staat de auto in beeld te dansen? Dan zijn er meer beeldjes nodig. */
  b.danst = () => b.geraakt.some((g) => g.item.id === "auto" && g.item.info.muziek && g.x < b.B && g.x + g.w > 0);
  b.wisselLampen = () => (b.lampen = { open: !b.lampen.open, sinds: performance.now() });

  /** Alles klapt op, vanaf het midden van het scherm naar buiten. */
  b.klapOp = (t, ids = null) => {
    if (rustig.matches) return;
    for (const i of b.wereld.items) {
      if (i.laag === "ver" || i.laag === "midden" || i.laag === "water") continue;
      if (ids && !ids.has(i.id)) continue;
      b.opgekomen.set(i.id, t + 260 + Math.min(1500, Math.abs(i.x + i.breed / 2 - b.camX) * 2.1) + (i.laag === "voor" ? 260 : 0));
    }
  };

  return b;
}
