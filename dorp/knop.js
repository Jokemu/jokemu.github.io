// Niet op drukken. Elke dag doet de knop iets anders; na één keer drukken is hij die dag klaar.
//
// Een effect mag van alles hebben:
//   duur          hoe lang het duurt, in ms
//   zin           wat er in beeld komt (mag leeg)
//   item(i, t)    schuift dingen in het dorp: { x, y, draai, hoogte }
//   klok(t, nu)   hoeveel uur de tijd vooruit loopt
//   draai(t)      het hele dorp kantelen (in radialen)
//   achter / voor(c, t, beeld)   iets extra's tekenen, achter of voor de huizen
//   water(c, t, beeld, diep)     iets op het water of het ijs
//   ijs(t)        hoe ver het water dichtvriest, van 0 tot 1
//   blok(t)       hoe grof het beeld wordt, in pixels (0 = gewoon)
//   schud(t, beeld)              hoeveel het beeld trilt
//   feest         ramen in alle kleuren
//   naar          id van iets waar je eerst naartoe loopt, omdat je het daar het best ziet

import { klem, meng, toeval } from "./papier.js?v=2";
import { blijeKuikens, dreun, tekenMoederkip } from "./moederkip.js?v=2";
import { ijsdikte, tekenTocht } from "./ijspret.js?v=2";
import { tekenKarren, tekenPlons } from "./karren.js?v=2";

const zacht = (t) => t * t * (3 - 2 * t);
/** 0 → 1 → 0, met een vlak stuk in het midden. */
const opEnNeer = (t, rand = 0.2) => zacht(klem(Math.min(t, 1 - t) / rand));

const VUURKLEUREN = ["#ffd36b", "#ff7d5c", "#8fd0ff", "#b6f29a", "#f7a8d8"];

const uitwaaier = (q) => 1 - (1 - q) ** 3;

/** Wat er na de knal gebeurt. `null` is de gewone bol. */
const SIERVUURWERK = [
  null,
  null,
  /** Treurwilg: lange gouden slierten die naar beneden zakken. */
  (c, beeld, { x, y, q, groot }) => {
    c.strokeStyle = "#ffdf8f";
    c.lineCap = "round";
    for (let k = 0; k < 18; k++) {
      const h = (k / 18) * Math.PI * 2;
      const plek = (d) => {
        const s = 74 * groot * uitwaaier(d);
        return [x + Math.cos(h) * s, y + Math.sin(h) * s * 0.8 + d * d * 74];
      };
      c.lineWidth = 2.2 * (1 - q * 0.6);
      c.beginPath();
      for (let i = 0; i <= 5; i++) c.lineTo(...plek(Math.max(0, q - 0.3 + i * 0.06)));
      c.stroke();
    }
  },
  /** Twee ringen in elkaar, een beetje gekanteld. */
  (c, beeld, { x, y, q, groot, kleur, tweede, r }) => {
    const scheef = 0.35 + r() * 0.5;
    const draai = r() * 3;
    for (const [maat, tint, n] of [[84, kleur, 26], [44, tweede, 14]]) {
      c.fillStyle = tint;
      for (let k = 0; k < n; k++) {
        const h = (k / n) * Math.PI * 2;
        const s = maat * groot * uitwaaier(q);
        const [a, b] = [Math.cos(h) * s, Math.sin(h) * s * scheef];
        c.beginPath();
        c.arc(x + a * Math.cos(draai) - b * Math.sin(draai), y + a * Math.sin(draai) + b * Math.cos(draai) + q * q * 20, 3 * (1 - q * 0.5), 0, 7);
        c.fill();
      }
    }
  },
  /** Knetters: een bol die op het eind in kleine sterretjes uiteenspat. */
  (c, beeld, { x, y, q, groot, kleur, r }) => {
    for (let k = 0; k < 16; k++) {
      const h = (k / 16) * Math.PI * 2 + r() * 0.2;
      const s = 70 * groot * uitwaaier(Math.min(1, q * 1.5));
      const [px, py] = [x + Math.cos(h) * s, y + Math.sin(h) * s + q * q * 18];
      if (q < 0.5) {
        c.fillStyle = kleur;
        c.beginPath();
        c.arc(px, py, 2.6, 0, 7);
        c.fill();
        continue;
      }
      c.fillStyle = "#fff6d8";
      for (let i = 0; i < 5; i++) {
        const [dh, ds] = [r() * 7, 13 * (q - 0.5) * 2 * r()];
        c.fillRect(px + Math.cos(dh) * ds - 0.8, py + Math.sin(dh) * ds - 0.8, 1.7, 1.7);
      }
    }
  },
  /** Palmboom: een paar dikke armen met een staart. */
  (c, beeld, { x, y, q, groot, kleur, tweede }) => {
    for (let k = 0; k < 9; k++) {
      const h = -Math.PI / 2 + (k - 4) * 0.42;
      for (let i = 0; i < 7; i++) {
        const d = Math.max(0, q - i * 0.035);
        const s = 88 * groot * uitwaaier(d);
        c.fillStyle = i ? tweede : kleur;
        c.beginPath();
        c.arc(x + Math.cos(h) * s, y + Math.sin(h) * s + d * d * 66, (4 - i * 0.45) * (1 - q * 0.5), 0, 7);
        c.fill();
      }
    }
  },
];

/** Eén vuurpijl: `p` loopt van 0 (lont) tot 1 (uitgedoofd). Ook gebruikt met oud en nieuw. */
export function vuurpijl(c, beeld, zaad, p) {
  if (p < 0 || p > 1) return;
  const r = toeval(`pijl-${zaad}`);
  const x = beeld.links + beeld.breed * (0.06 + r() * 0.88);
  const hoog = beeld.hoog * (0.42 + r() * 0.42);
  const kleur = VUURKLEUREN[Math.floor(r() * 5)];
  c.fillStyle = kleur;
  if (p < 0.3) {
    c.globalAlpha = 0.9;
    c.beginPath();
    c.arc(x, -hoog * zacht(p / 0.3), 1.8, 0, 7);
    c.fill();
  } else {
    const q = (p - 0.3) / 0.7;
    const groot = 0.75 + r() * 0.5;
    c.globalAlpha = 1 - q;
    const soort = SIERVUURWERK[Math.floor(r() * SIERVUURWERK.length)];
    if (soort) soort(c, beeld, { x, y: -hoog, q, groot, kleur, tweede: VUURKLEUREN[Math.floor(r() * 5)], r });
    else for (let k = 0; k < 26; k++) {
      const h = (k / 26) * Math.PI * 2;
      const s = (k % 2 ? 78 : 50) * groot * (1 - (1 - q) ** 3);
      c.beginPath();
      c.arc(x + Math.cos(h) * s, -hoog + Math.sin(h) * s + q * q * 26, 3.4 * (1 - q * 0.55), 0, 7);
      c.fill();
    }
    beeld.gloei(kleur, x, -hoog, 120, (1 - q) * 0.75);
  }
  c.globalAlpha = 1;
}

const DISCO = ["#ff5f8f", "#ffb03a", "#54d6c0", "#7f8cff", "#d06bff", "#8fe06a"];
const DISCOMAAT = 80; // één deining duurt ruim een seconde

/** Welke kleur is nu aan de beurt? Loopt vloeiend in elkaar over, dus het knippert niet. */
export function discokleur(t, nr) {
  const p = t * 9 + nr;
  const k = Math.floor(p);
  return meng(DISCO[((k % 6) + 6) % 6], DISCO[(((k + 1) % 6) + 6) % 6], zacht(klem((p - k - 0.6) / 0.4)));
}

const kerkVan = (beeld) => beeld.wereld.items.find((i) => i.id === "kerk");

/** Lichtbundels uit de kerktoren. */
function discostralen(c, t, beeld) {
  const kerk = kerkVan(beeld);
  const aan = opEnNeer(t, 0.1);
  if (!kerk || !aan) return;
  const [x, y] = [kerk.x + 33, -196];
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let k = 0; k < 6; k++) {
    const hoek = -Math.PI / 2 + (k - 2.5) * 0.52 + Math.sin(t * 13 + k * 1.7) * 0.34;
    const lang = 620;
    const kleur = discokleur(t, k);
    const verloop = c.createLinearGradient(x, y, x + Math.cos(hoek) * lang, y + Math.sin(hoek) * lang);
    verloop.addColorStop(0, kleur + "8c");
    verloop.addColorStop(1, kleur + "00");
    c.globalAlpha = aan * 0.62;
    c.fillStyle = verloop;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(hoek - 0.075) * lang, y + Math.sin(hoek - 0.075) * lang);
    c.lineTo(x + Math.cos(hoek + 0.075) * lang, y + Math.sin(hoek + 0.075) * lang);
    c.fill();
  }
  c.restore();
}

/** De bal zakt uit de lucht, en strooit vlekjes over de gevels. */
function discobal(c, t, beeld) {
  const kerk = kerkVan(beeld);
  const aan = opEnNeer(t, 0.1);
  if (!kerk || !aan) return;
  const r = toeval("disco");
  for (let k = 0; k < 34; k++) {
    const x = beeld.links + ((((r() * (beeld.breed + 120) + t * 620) % (beeld.breed + 120)) + beeld.breed + 120) % (beeld.breed + 120)) - 60;
    beeld.gloei(DISCO[k % 6], x, -14 - r() * 150, 8 + r() * 9, aan * 0.5);
  }
  const [x, y, s] = [kerk.x + 118, -beeld.hoog + (beeld.hoog - 176) * aan, 25];
  c.strokeStyle = "#c9ced8";
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(x, -beeld.hoog - 10);
  c.lineTo(x, y - s);
  c.stroke();
  beeld.gloei("#cfd8ff", x, y, 74, aan * 0.5);
  c.save();
  c.beginPath();
  c.arc(x, y, s, 0, 7);
  c.fillStyle = "#59627c";
  c.fill();
  c.clip();
  for (let rij = -4; rij <= 4; rij++) {
    const [y1, y2] = [Math.sin((rij / 4.6) * 1.5) * s, Math.sin(((rij + 0.84) / 4.6) * 1.5) * s];
    const half = Math.sqrt(Math.max(0, s * s - y1 * y1));
    for (let k = 0; k < 14; k++) {
      const a = ((k / 14) * Math.PI + t * 7) % Math.PI;
      const [x1, x2] = [-Math.cos(a) * half, -Math.cos(a + 0.19) * half];
      const glans = toeval(`${rij}|${k}`)();
      c.fillStyle = glans > 0.72 ? discokleur(t, k + rij) : meng("#6d7896", "#eef2ff", glans);
      c.fillRect(x + x1, y + y1, x2 - x1, y2 - y1);
    }
  }
  c.restore();
  c.fillStyle = "rgba(255,255,255,0.5)";
  c.beginPath();
  c.ellipse(x - 8, y - 10, 6, 4, -0.6, 0, 7);
  c.fill();
}

export const EFFECTEN = [
  {
    naam: "moederkip",
    duur: 13500,
    zin: "Dat was dus de moeder.",
    naar: "kerk",
    achter: tekenMoederkip,
    item: blijeKuikens,
    schud: dreun,
  },
  {
    naam: "winkelwagentjes",
    duur: 9000,
    zin: "Muntje kwijt.",
    voor: tekenKarren,
    water: tekenPlons,
  },
  {
    naam: "elfstedentocht",
    duur: 17000,
    zin: "It giet oan! Vijftien schaatsers, één valpartij.",
    ijs: ijsdikte,
    water: tekenTocht,
  },
  {
    naam: "blokjes",
    duur: 10000,
    zin: "En alles is weer rond.",
    blok: (t) => Math.round(opEnNeer(t, 0.16) * 5) * 1.5,
  },
  {
    naam: "discokerk",
    duur: 14000,
    zin: "De buren hebben gebeld.",
    naar: "kerk",
    feest: true,
    klok: (t, nu) => opEnNeer(t, 0.08) * ((((22 - nu.getHours()) % 24) + 24) % 24),
    // De huizen deinen mee, om en om, in een rustig tempo
    item(i, t) {
      if (i.laag !== "straat" && i.soort !== "bewoner" && i.soort !== "kuiken") return null;
      const maat = Math.sin(t * DISCOMAAT + (Math.round(i.x / 90) % 2) * Math.PI) * opEnNeer(t, 0.1);
      const zwaar = i.breed > 150 ? 0.35 : 1;
      return { draai: maat * 0.035 * zwaar, y: -Math.abs(maat) * 4 * zwaar };
    },
    achter: discostralen,
    voor: discobal,
  },
  {
    naam: "zwaartekracht",
    duur: 9000,
    zin: "De zwaartekracht doet het weer.",
    item(i, t) {
      const r = toeval(i.id);
      const [hoog, tempo, kant] = [40 + r() * 130, 0.6 + r() * 0.8, r() - 0.5];
      const op = t < 0.78 ? zacht(klem((t - r() * 0.12) / 0.5)) : 1 - klem((t - 0.78) / 0.1) ** 2;
      const stuiter = t > 0.88 ? Math.abs(Math.sin((t - 0.88) * 52)) * (1 - t) * 60 : 0;
      return { y: -hoog * Math.max(0, op) - stuiter, draai: kant * 0.5 * Math.max(0, op) * Math.sin(t * 7 * tempo) };
    },
  },
  {
    naam: "scheuren",
    duur: 7000,
    zin: "Vijftig is ook maar een advies.",
    item(i, t, beeld) {
      if (i.id === "auto") return { x: 4000 };
      return i.laag === "voor" ? { draai: Math.sin(t * 60 + i.x) * 0.02 * opEnNeer(t) } : null;
    },
    voor(c, t, beeld) {
      const ronde = (t * 3) % 1;
      const terug = Math.floor(t * 3) % 2 === 1;
      const x = beeld.links - 180 + ronde * (beeld.breed + 360);
      const px = terug ? beeld.links + beeld.breed - (x - beeld.links) : x;
      for (let k = 0; k < 9; k++) {
        c.fillStyle = `rgba(235,235,240,${0.4 - k * 0.04})`;
        c.beginPath();
        c.arc(px + (terug ? 1 : -1) * (62 + k * 15), 10 - k * 1.6 - Math.sin(k * 2) * 4, 5 + k * 2.4, 0, 7);
        c.fill();
      }
      beeld.zetAuto(px, 17, terug);
    },
  },
  {
    naam: "een dag in tien tellen",
    duur: 10000,
    zin: "En weer op tijd terug.",
    klok: (t) => zacht(t) * 24,
  },
  {
    naam: "eierregen",
    duur: 9000,
    zin: "Morgen omelet.",
    voor(c, t, beeld) {
      const r = toeval("eieren");
      for (let i = 0; i < 46; i++) {
        const x = beeld.links + r() * beeld.breed;
        const begin = r() * 0.62;
        const p = (t - begin) / 0.36;
        if (p < 0 || p > 1) continue;
        const val = klem(p / 0.45);
        const y = p < 0.45 ? 14 - beeld.hoog * (1 - val * val) : 14 - Math.abs(Math.sin((p - 0.45) * 13)) * 34 * (1 - p);
        c.save();
        c.globalAlpha = klem((1 - p) * 6);
        c.translate(x, y);
        c.rotate(p * 9 * (r() - 0.5));
        c.fillStyle = i % 9 ? "#f6e7c4" : "#f2c14a";
        c.beginPath();
        c.ellipse(0, -7, 6, 8, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(255,255,255,0.5)";
        c.beginPath();
        c.ellipse(-2, -10, 1.6, 2.6, 0.4, 0, 7);
        c.fill();
        c.restore();
      }
    },
  },
  {
    naam: "niks",
    naar: "kerk",
    duur: 9000,
    zin: "Er gebeurt niks.",
    zinMeteen: true,
    // …en dan zakt heel even de kerk door de grond
    item: (i, t) => (i.id === "kerk" && t > 0.45 ? { hoogte: 1 - 0.94 * opEnNeer((t - 0.45) / 0.5, 0.16) } : null),
  },
  {
    naam: "vuurwerk",
    duur: 12000,
    zin: "Vergunning? Welke vergunning?",
    // Eerst even snel donker maken, anders zie je er niks van
    klok: (t, nu) => opEnNeer(t, 0.07) * ((((23 - nu.getHours()) % 24) + 24) % 24),
    achter(c, t, beeld) {
      for (let i = 0; i < 15; i++) vuurpijl(c, beeld, `knop-${i}`, (t - 0.06 - (i / 15) * 0.68) / 0.2);
    },
  },
  {
    naam: "ondersteboven",
    duur: 8000,
    zin: "Australië is er niks bij.",
    draai: (t) => Math.PI * opEnNeer(t, 0.24),
  },
];

const dagNummer = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 86400000);
export const effectVanVandaag = (d = new Date()) => EFFECTEN[((dagNummer(d) % EFFECTEN.length) + EFFECTEN.length) % EFFECTEN.length];
