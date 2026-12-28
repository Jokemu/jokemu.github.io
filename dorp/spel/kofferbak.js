// Past het in de 924? Elke dag een nieuwe puzzel, voor allebei dezelfde.
//
// Alles moet erin. Slepen legt iets neer (dat is een zet), tikken draait het (dat is gratis). Blijft er een gaatje over,
// dan springt de kat erin. De puzzel wordt gemaakt door de kofferbak eerst vol te leggen, dus hij kan altijd.

import { katMetBles, katMetSokjes } from "../katten.js?v=2";
import { klem, maakVel, toeval, tussen } from "../papier.js?v=3";
import { knip, schrijf, veer, zacht } from "./spel.js?v=3";

const E = 30; // één vakje in tekenmaten

// ---------------------------------------------------------------------------
// De spullen: `vakken` is de vorm, `teken` tekent hem met (0, 0) linksboven
// ---------------------------------------------------------------------------

const HOUT = "#c0894f";
const nerf = (p, x, y, w, h, n = 3) => {
  for (let i = 1; i <= n; i++) p.lijn("rgba(90,50,20,0.28)", 0.8, [[x + 3, y + (h * i) / (n + 1)], [x + w * 0.45, y + (h * i) / (n + 1) + (i % 2 ? 1 : -1)], [x + w - 3, y + (h * i) / (n + 1)]]);
};

const SPULLEN = {
  paal: {
    naam: "Lantaarnpaal van de Praxis", vakken: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    teken(p) {
      p.blok("#2c4a40", 32, 12, 108, 6, { rond: 2 });
      for (const x of [44, 92]) p.blok("#3c6153", x, 10, 6, 10, { rond: 2, diep: 0.5 });
      p.blok("#2c4a40", 134, 6, 13, 18, { rond: 3 });
      p.veel("#2c4a40", [[34, 9], [26, 3], [5, 6], [5, 24], [26, 27], [34, 21]]);
      p.veel("#ffe08a", [[25, 7], [9, 9.4], [9, 20.6], [25, 23]], { diep: 0.2 });
      p.lijn("#2c4a40", 1.3, [[17, 7], [17, 23]]);
      p.bol("#3c6153", 5, 15, 3.4, { diep: 0.5 });
    },
  },
  plank: {
    naam: "Plank", vakken: [[0, 0], [1, 0], [2, 0], [3, 0]],
    teken(p) {
      p.blok(HOUT, 3, 5, 114, 20, { rond: 1 });
      nerf(p, 3, 5, 114, 20);
      for (const [x, y] of [[34, 12], [84, 18]]) p.c.fillStyle = "rgba(90,50,20,0.4)", p.c.beginPath(), p.c.ellipse(x, y, 4, 2, 0, 0, 7), p.c.fill();
    },
  },
  pollepel: {
    naam: "Pollepel uit Noorwegen", vakken: [[0, 0], [1, 0], [2, 0]],
    teken(p) {
      p.blok("#a86f3b", 26, 12, 60, 6, { rond: 3 });
      p.vorm("#b97e45", (c) => c.ellipse(17, 15, 13, 10.5, 0, 0, 7));
      p.vorm("#8d592c", (c) => c.ellipse(16, 15, 9, 7, 0, 0, 7), { diep: 0, rand: 0 });
      p.bol("#6d4320", 82, 15, 1.4, { diep: 0, rand: 0 });
    },
  },
  radio: {
    naam: "Autoradio", vakken: [[0, 0], [1, 0]],
    teken(p) {
      p.blok("#23262d", 3, 5, 54, 20, { rond: 2.5 });
      p.blok("#8fd4c0", 17, 8.4, 26, 7, { rond: 1, diep: 0, rand: 0.2 });
      p.tekst("98.7", 30, 14.4, { maat: 6, kleur: "#173a33", dik: 800 });
      for (const x of [10, 50]) p.bol("#b9bec7", x, 14, 4, { diep: 0.6 });
      for (let i = 0; i < 5; i++) p.blok("#565b66", 17.4 + i * 5.4, 18, 4, 3.4, { rond: 0.8, diep: 0, rand: 0 });
    },
  },
  jerrycan: {
    naam: "Jerrycan", vakken: [[0, 0], [0, 1]],
    teken(p) {
      p.blok("#26292f", 5, 3, 8, 6, { rond: 1.5, diep: 0.5 });
      p.blok("#b8332a", 3.4, 8, 23.2, 49, { rond: 4 });
      p.lijn("rgba(70,10,8,0.45)", 2, [[8, 20], [22, 50]]);
      p.lijn("rgba(70,10,8,0.45)", 2, [[22, 20], [8, 50]]);
      p.blok("#7d1f19", 14, 10.6, 9, 4, { rond: 2, diep: 0, rand: 0 });
    },
  },
  ijzer: {
    naam: "Tosti-ijzer", vakken: [[0, 0], [1, 0], [0, 1]],
    teken(p) {
      p.blok("#34373f", 3, 3, 48, 24, { rond: 5 });
      for (let i = 0; i < 4; i++) p.lijn("rgba(255,255,255,0.13)", 1.6, [[11 + i * 9, 7], [11 + i * 9, 23]]);
      p.blok("#c8372c", 49, 10.5, 9, 9, { rond: 3, diep: 0.6 });
      p.lijn("#1c1d22", 2.2, [[13, 27], [13, 36], [22, 40], [21, 49], [9, 48], [9, 41], [15, 42]], { diep: 0.6 });
      p.blok("#e9e2d2", 11, 51, 9, 6, { rond: 1.5, diep: 0.5 });
    },
  },
  zaag: {
    naam: "Zaag", vakken: [[0, 0], [1, 0], [2, 0], [2, 1]],
    teken(p) {
      p.veel("#c9ced4", [[4, 12], [64, 4], [66, 24], ...Array.from({ length: 20 }, (_, i) => [64 - i * 3, i % 2 ? 21.4 : 25]), [4, 20]], { diep: 0.8 });
      p.vorm("#a9632f", (c) => {
        c.moveTo(58, 4);
        c.lineTo(84, 3);
        c.quadraticCurveTo(88, 26, 84, 52);
        c.quadraticCurveTo(76, 60, 66, 54);
        c.quadraticCurveTo(66, 30, 58, 26);
        c.closePath();
      });
      p.vorm("#2b2d33", (c) => c.ellipse(76, 31, 4.6, 12, 0.05, 0, 7), { diep: 0, rand: 0 });
      for (const [x, y] of [[66, 9], [66, 19]]) p.bol("#e4c98a", x, y, 1.8, { diep: 0.2 });
    },
  },
  lamp: {
    naam: "Bureaulamp", vakken: [[0, 0], [1, 0], [2, 0], [0, 1]],
    teken(p) {
      p.lijn("#3f7a8a", 4, [[15, 34], [15, 15], [70, 15]], { diep: 0.8 });
      p.bol("#2f5f6c", 15, 15, 4.4, { diep: 0.6 });
      p.bol("#3f7a8a", 74, 15, 12.4);
      p.bol("#5596a6", 74, 15, 6, { diep: 0.3 });
      p.veel("#e2a13a", [[9, 32], [21, 32], [27, 54], [3, 54]]);
      p.vorm("#fff2bf", (c) => c.ellipse(15, 54, 11, 3, 0, 0, 7), { diep: 0.2 });
    },
  },
  uitlaat: {
    naam: "Uitlaat", vakken: [[1, 0], [2, 0], [0, 1], [1, 1]],
    teken(p) {
      p.lijn("#8b9098", 8, [[6, 45], [28, 45], [42, 32], [46, 15], [58, 15]], { diep: 1 });
      p.lijn("rgba(255,255,255,0.35)", 1.6, [[6, 43], [27, 43], [39, 31], [43, 14]]);
      p.blok("#a5abb3", 50, 4, 32, 22, { rond: 9 });
      p.lijn("rgba(255,255,255,0.45)", 2, [[58, 9], [76, 9]]);
      p.blok("#6d727a", 80, 11, 8, 7, { rond: 2, diep: 0.5 });
      p.bol("#4a4d54", 6, 45, 3, { diep: 0, rand: 0 });
    },
  },
  moker: {
    naam: "Moker", vakken: [[0, 0], [1, 0], [2, 0], [1, 1]],
    teken(p) {
      p.blok(HOUT, 39.6, 14, 11, 43, { rond: 3 });
      nerf(p, 40, 28, 10, 28, 1);
      p.blok("#4c515a", 6, 4, 78, 22, { rond: 3 });
      p.blok("#666c77", 6, 4, 11, 22, { rond: 2, diep: 0.3 });
      p.blok("#666c77", 73, 4, 11, 22, { rond: 2, diep: 0.3 });
    },
  },
  plant: {
    naam: "Monstera", vakken: [[0, 0], [1, 0], [0, 1], [1, 1]],
    teken(p) {
      p.bol("#b5623c", 30, 30, 17);
      p.bol("#4a2f22", 30, 30, 13, { diep: 0, rand: 0 });
      const blad = (hoek, ver, maat, kleur) => {
        const { c } = p;
        c.save();
        c.translate(30, 30);
        c.rotate(hoek);
        c.translate(ver, 0);
        p.vorm(kleur, (k) => {
          k.moveTo(-maat, 0);
          k.bezierCurveTo(-maat * 0.7, -maat * 1.1, maat * 0.5, -maat, maat * 1.05, 0);
          k.bezierCurveTo(maat * 0.5, maat, -maat * 0.7, maat * 1.1, -maat, 0);
        }, { diep: 0.8 });
        p.lijn("rgba(235,245,200,0.5)", 0.9, [[-maat * 0.8, 0], [maat * 0.8, 0]]);
        for (const k of [-1, 1]) for (const x of [-0.25, 0.25]) p.lijn("rgba(20,50,25,0.55)", 1.5, [[maat * x, k * maat * 0.36], [maat * (x + 0.28), k * maat * 0.68]]);
        c.restore();
      };
      [[0.4, 14, 13, "#3f7a4a"], [1.7, 14, 12.6, "#4f8f55"], [2.9, 14, 13, "#3a7046"], [4.1, 14, 12.6, "#5a9a5c"], [5.3, 14, 13, "#458250"]].forEach((q) => blad(...q));
      blad(0.9, 2, 9, "#74b06a");
    },
  },
  doos: {
    naam: "Doos met klusdingen", vakken: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
    teken(p) {
      p.blok("#c79a63", 3, 3, 54, 54, { rond: 1 });
      p.blok("#8a6236", 8, 8, 44, 44, { diep: 0, rand: 0 });
      p.blok("#d8b07c", 3, 57, 24, 29, { rond: 1, diep: 0.9 });
      p.lijn("#a87b47", 1, [[5, 72], [25, 72]]);
      p.blok("#e3bb4a", 13, 12, 13, 20, { rond: 3, diep: 0.8 });
      p.bol("#4f7f9b", 38, 20, 8.4, { diep: 0.8 });
      p.bol("#8a6236", 38, 20, 3.6, { diep: 0, rand: 0 });
      p.lijn("#c4392d", 3.6, [[16, 45], [44, 38]], { diep: 0.7 });
    },
  },
  tripel: {
    naam: "Kratje tripel", vakken: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
    teken(p) {
      p.blok("#8a3b2a", 3, 3, 84, 54, { rond: 4 });
      p.blok("#5a2419", 8, 8, 74, 44, { rond: 2, diep: 0, rand: 0 });
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
        p.bol("#3b2618", 16.6 + i * 14.2, 15.4 + j * 14.6, 6.2, { diep: 0.3, rand: 0 });
        p.bol("#e4b94f", 16.6 + i * 14.2, 15.4 + j * 14.6, 4.1, { diep: 0.4 });
      }
    },
  },
};

const maatVan = (vakken) => [Math.max(...vakken.map((v) => v[0])) + 1, Math.max(...vakken.map((v) => v[1])) + 1];
function gedraaid(vakken, keer) {
  let v = vakken;
  for (let i = 0; i < keer % 4; i++) {
    const [, h] = maatVan(v);
    v = v.map(([x, y]) => [h - 1 - y, x]);
  }
  return v;
}

// ---------------------------------------------------------------------------
// De puzzel maken
// ---------------------------------------------------------------------------

/** In het weekend is de kofferbak dieper en doen allebei de katten mee. */
const BAKKEN = {
  gewoon: { b: 6, h: 5, wielkast: [[0, 2], [5, 2]], katten: 1 },
  weekend: { b: 6, h: 6, wielkast: [[0, 2], [0, 3], [5, 2], [5, 3]], katten: 2 },
};

export function maakPuzzel(zaadje, soort = "gewoon") {
  const bak = BAKKEN[soort];
  const vrij = [];
  for (let y = 0; y < bak.h; y++) for (let x = 0; x < bak.b; x++) if (!bak.wielkast.some(([a, b]) => a === x && b === y)) vrij.push([x, y]);
  const nodig = vrij.length - bak.katten;
  const namen = Object.keys(SPULLEN);
  const r = toeval(`kofferbak-${zaadje}`);
  const schud = (l) => {
    const a = [...l];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  for (;;) {
    // Trek spullen tot het precies past, en kijk of het ook echt te leggen is
    const keus = [];
    let over = nodig;
    for (const n of schud(namen)) if (SPULLEN[n].vakken.length <= over) keus.push(n), (over -= SPULLEN[n].vakken.length);
    if (over || keus.length < 6) continue;
    const plan = leg(bak, vrij, keus, schud);
    if (plan) return { bak, namen: schud(keus), draai: Object.fromEntries(keus.map((n) => [n, Math.floor(r() * 4)])), plan };
  }
}

/** Legt de bak vol, van linksboven naar rechtsonder. Een kat mag één vakje openhouden. */
function leg(bak, vrij, keus, schud) {
  const vol = new Set();
  const open = new Set(vrij.map(([x, y]) => `${x},${y}`));
  const plan = {};
  let pogingen = 6000;
  const verder = (rest, gaten) => {
    if (!rest.length) return true;
    if (--pogingen < 0) return false;
    const plek = vrij.find(([x, y]) => !vol.has(`${x},${y}`));
    if (!plek) return false;
    for (const n of rest)
      for (const d of schud([0, 1, 2, 3])) {
        const v = gedraaid(SPULLEN[n].vakken, d);
        const eerste = v.reduce((a, b) => (b[1] < a[1] || (b[1] === a[1] && b[0] < a[0]) ? b : a));
        const [ox, oy] = [plek[0] - eerste[0], plek[1] - eerste[1]];
        const sleutels = v.map(([x, y]) => `${x + ox},${y + oy}`);
        if (!sleutels.every((s) => open.has(s) && !vol.has(s))) continue;
        sleutels.forEach((s) => vol.add(s));
        plan[n] = { x: ox, y: oy, draai: d };
        if (verder(rest.filter((q) => q !== n), gaten)) return true;
        sleutels.forEach((s) => vol.delete(s));
        delete plan[n];
      }
    if (gaten) {
      vol.add(`${plek[0]},${plek[1]}`);
      if (verder(rest, gaten - 1)) return true;
      vol.delete(`${plek[0]},${plek[1]}`);
    }
    return false;
  };
  return verder(keus, bak.katten) ? plan : null;
}

const dagVan = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// ---------------------------------------------------------------------------
// Het spel
// ---------------------------------------------------------------------------

export function maakSpel(scherm) {
  const dag = dagVan(scherm.nu());
  const weekend = [0, 6].includes(scherm.nu().getDay());
  let oefenen = false;
  let puzzel;
  let stukken = []; // { naam, draai, plek: [x, y] | null, thuis: {x, y}, x, y, s }  x en y = midden op het scherm
  let zetten = 0;
  let hand = null;
  let klaar = 0;
  let tijd = 0;
  let G = 48;
  let bakX = 0;
  let bakY = 0;
  let achter = null;
  let vellen = {};
  let W = 0;
  let H = 0;
  let dpr = 1;

  const vakkenVan = (s) => gedraaid(SPULLEN[s.naam].vakken, s.draai);
  const teGoed = () => stukken.filter((s) => !s.plek).length;

  function nieuw(zaadje, soort, bewaard) {
    puzzel = maakPuzzel(zaadje, soort);
    zetten = bewaard?.zetten || 0;
    klaar = 0;
    hand = null;
    stukken = puzzel.namen.map((naam) => ({ naam, draai: puzzel.draai[naam], plek: null, x: 0, y: 0, s: 0.5, schud: 0 }));
    for (const [naam, plek] of Object.entries(bewaard?.ligt || {})) {
      const s = stukken.find((q) => q.naam === naam);
      if (s) Object.assign(s, { draai: plek[2], plek: [plek[0], plek[1]] });
    }
    vellen = {};
    if (W) maat(W, H, dpr, true);
    toonStand();
  }

  function toonStand() {
    scherm.stand(zetten ? `${zetten} ${zetten === 1 ? "zet" : "zetten"}` : "");
  }

  const vandaag = (wie) => wie?.kofferbak?.[dag];

  function tabel() {
    const { jij, ander, naamAnder } = scherm.scores;
    const zin = (n) => (n ? `${n} zetten` : "nog niet");
    return [["Jij", zin(vandaag(jij))], ...(naamAnder ? [[naamAnder, zin(vandaag(ander))]] : [])];
  }

  function begin() {
    const af = vandaag(scherm.scores.jij);
    nieuw(dag, weekend ? "weekend" : "gewoon", af ? null : scherm.scores.jij.bezig?.dag === dag ? scherm.scores.jij.bezig : null);
    if (af) return scherm.blad({ titel: "Vandaag heb je hem al", regels: ["Morgen staat er een nieuwe. Oefenen mag altijd."], tabel: tabel(), knoppen: [["Oefenen", oefen], ["Sluiten", scherm.sluit]] });
    if (zetten) return scherm.blad(null);
    scherm.blad({
      titel: "Past het in de 924?",
      regels: [`Alles moet mee. Sleep het in de kofferbak en tik om te draaien. Draaien is gratis, neerleggen kost een zet.`],
      tabel: tabel(),
      knoppen: [["Inladen", () => scherm.blad(null)]],
    });
  }

  function oefen() {
    oefenen = true;
    scherm.blad(null);
    nieuw(`oefen-${Math.random()}`, Math.random() < 0.5 ? "gewoon" : "weekend");
  }

  function onthoud() {
    if (oefenen || vandaag(scherm.scores.jij)) return;
    scherm.bewaar({ bezig: { dag, zetten, ligt: Object.fromEntries(stukken.filter((s) => s.plek).map((s) => [s.naam, [...s.plek, s.draai]])) } });
  }

  function af() {
    klaar = tijd || 1;
    scherm.tril([20, 50, 20]);
    const minst = stukken.length;
    if (!oefenen) {
      const oud = Object.fromEntries(Object.entries(scherm.scores.jij.kofferbak || {}).sort().slice(-34)); // de krant schrijft er later nog over
      scherm.bewaar({ kofferbak: { ...oud, [dag]: zetten }, bezig: null });
    }
    setTimeout(() => {
      if (!klaar) return;
      scherm.blad({
        titel: zetten === minst ? "Past precies, in één keer goed" : "Past precies",
        regels: [`${zetten} zetten. ${zetten === minst ? "Minder kan niet." : `Met ${minst} had het ook gekund.`} ${puzzel.bak.katten > 1 ? "De katten gaan ook mee." : "De kat gaat ook mee."}`],
        tabel: oefenen ? [] : tabel(),
        knoppen: [[oefenen ? "Nog een" : "Oefenen", oefen], ["Sluiten", scherm.sluit]],
      });
    }, 2300);
  }

  // ---------- Maten ----------

  function maat(w, h, d, zelfde) {
    [W, H, dpr] = [w, h, d];
    const { b, h: rijen } = puzzel.bak;
    G = Math.min((w - 84) / b, (h - 330) / rijen, 62);
    if (h < 620) G = Math.min(G, (h - 250) / rijen);
    G = Math.floor(G);
    bakX = Math.round((w - b * G) / 2);
    bakY = Math.round(Math.max(96, Math.min(120, h * 0.13)));
    if (!zelfde) vellen = {};
    achter = tekenAuto();
    for (const naam of puzzel.namen) {
      const [bb, hh] = maatVan(SPULLEN[naam].vakken);
      vellen[naam] ??= maakVel(bb * E, hh * E, (p, c) => (c.translate(0, -hh * E), SPULLEN[naam].teken(p)), { res: (G / E) * dpr, onder: 0 });
    }
    schikRij();
    for (const s of stukken) Object.assign(s, doelVan(s));
  }

  /** De spullen naast de auto: op een rij, en op de volgende rij verder als het niet past. */
  function schikRij() {
    const los = stukken.filter((s) => !s.plek);
    if (!los.length) return;
    const top = bakY + puzzel.bak.h * G + 72;
    const ruim = H - top - 22;
    const proef = (k) => {
      const rijen = [[]];
      let x = 0;
      for (const s of los) {
        const [bb, hh] = maatVan(gedraaid(SPULLEN[s.naam].vakken, s.draai));
        const [pw, ph] = [Math.max(44, bb * G * k), Math.max(44, hh * G * k)];
        if (x + pw > W - 28 && rijen.at(-1).length) rijen.push([]), (x = 0);
        rijen.at(-1).push([s, pw, ph]);
        x += pw + 12;
      }
      return rijen;
    };
    let k = 0.72;
    let rijen = proef(k);
    const hoog = (l) => l.reduce((a, r) => a + Math.max(...r.map((q) => q[2])) + 12, -12);
    while (k > 0.34 && hoog(rijen) > ruim) rijen = proef((k -= 0.03));
    let y = top + Math.max(0, (ruim - hoog(rijen)) / 2);
    for (const rij of rijen) {
      const rh = Math.max(...rij.map((q) => q[2]));
      let x = (W - rij.reduce((a, q) => a + q[1] + 12, -12)) / 2;
      for (const [s, pw] of rij) {
        s.thuis = { x: x + pw / 2, y: y + rh / 2, s: k };
        x += pw + 12;
      }
      y += rh + 12;
    }
  }

  function doelVan(s) {
    if (hand?.stuk === s) return { x: hand.x, y: hand.y, s: 1.06 };
    if (!s.plek) return s.thuis;
    const [b, h] = maatVan(vakkenVan(s));
    return { x: bakX + (s.plek[0] + b / 2) * G, y: bakY + (s.plek[1] + h / 2) * G, s: 1 };
  }

  // ---------- Regels ----------

  function past(stuk, x, y, draai = stuk.draai) {
    const { b, h, wielkast } = puzzel.bak;
    const bezet = new Set(wielkast.map((v) => v.join()));
    for (const s of stukken) if (s !== stuk && s.plek) for (const [vx, vy] of vakkenVan(s)) bezet.add(`${vx + s.plek[0]},${vy + s.plek[1]}`);
    return gedraaid(SPULLEN[stuk.naam].vakken, draai).every(([vx, vy]) => {
      const [qx, qy] = [vx + x, vy + y];
      return qx >= 0 && qy >= 0 && qx < b && qy < h && !bezet.has(`${qx},${qy}`);
    });
  }

  /** Waar het stuk in de hand zou landen, of null. Net ernaast telt ook. */
  function landing() {
    const { stuk } = hand;
    const [b, h] = maatVan(vakkenVan(stuk));
    const fx = (hand.x - bakX) / G - b / 2;
    const fy = (hand.y - bakY) / G - h / 2;
    let beste = null;
    for (let y = Math.floor(fy); y <= Math.floor(fy) + 1; y++)
      for (let x = Math.floor(fx); x <= Math.floor(fx) + 1; x++) {
        const ver = Math.hypot(x - fx, y - fy);
        if (ver < 0.86 && (!beste || ver < beste.ver) && past(stuk, x, y)) beste = { x, y, ver };
      }
    return beste;
  }

  function stukOp(x, y) {
    for (const s of [...stukken].reverse()) {
      const v = vakkenVan(s);
      const [b, h] = maatVan(v);
      const g = G * s.s;
      const [lx, ly] = [(x - s.x) / g + b / 2, (y - s.y) / g + h / 2];
      if (s.plek ? v.some(([vx, vy]) => lx >= vx && lx < vx + 1 && ly >= vy && ly < vy + 1) : Math.abs(x - s.x) < Math.max(22, (b * g) / 2) && Math.abs(y - s.y) < Math.max(22, (h * g) / 2)) return s;
    }
    return null;
  }

  function draai(s) {
    const d = (s.draai + 1) % 4;
    s.hoek = -1;
    if (!s.plek) {
      s.draai = d;
      return schikRij();
    }
    for (const [dx, dy] of [[0, 0], [0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-2, 0], [0, -2]])
      if (past(s, s.plek[0] + dx, s.plek[1] + dy, d)) {
        s.plek = [s.plek[0] + dx, s.plek[1] + dy];
        s.draai = d;
        return onthoud();
      }
    s.hoek = 0;
    s.schud = 1;
  }

  function raak(wat, x, y, e) {
    if (klaar) return;
    if (wat === "neer") {
      if (hand) return;
      const s = stukOp(x, y);
      if (!s) return;
      hand = { stuk: s, van: s.plek, bx: x, by: y, dx: s.x - x, dy: s.y - y, x: s.x, y: s.y, op: false, til: e.pointerType === "mouse" ? 0 : G * 0.9, id: e.pointerId, sinds: tijd };
      return;
    }
    if (!hand || e.pointerId !== hand.id) return;
    const s = hand.stuk;
    if (wat === "sleep") {
      if (!hand.op && Math.hypot(x - hand.bx, y - hand.by) < 8) return;
      if (!hand.op) {
        hand.op = true;
        s.plek = null;
        stukken = [...stukken.filter((q) => q !== s), s]; // bovenop tekenen
      }
      const p = klem(Math.hypot(x - hand.bx, y - hand.by) / 46);
      hand.x = x + hand.dx * (1 - p);
      hand.y = y + hand.dy * (1 - p) - hand.til * p;
      return;
    }
    const plek = hand.op && wat === "los" ? landing() : null;
    const { op, van } = hand;
    hand = null;
    if (!op) return wat === "los" ? draai(s) : undefined;
    if (plek) {
      s.plek = [plek.x, plek.y];
      if (!van || van[0] !== plek.x || van[1] !== plek.y) zetten++;
      s.plof = tijd;
      scherm.tril(12);
    } else if (wat === "weg") s.plek = van;
    schikRij();
    toonStand();
    if (!teGoed()) af();
    else onthoud();
  }

  // ---------- Tekenen ----------

  /** De 924 van bovenaf, met de glazen klep open. Zonder kenteken. */
  function tekenAuto() {
    const doek = document.createElement("canvas");
    doek.width = Math.ceil(W * dpr);
    doek.height = Math.ceil(H * dpr);
    const c = doek.getContext("2d");
    c.scale(dpr, dpr);
    // Garagevloer
    c.fillStyle = "#b9b2a4";
    c.fillRect(0, 0, W, H);
    const r = toeval("vloer");
    for (let i = 0; i < 260; i++) {
      c.fillStyle = r() < 0.5 ? "rgba(80,70,60,0.07)" : "rgba(255,255,255,0.12)";
      c.beginPath();
      c.arc(r() * W, r() * H, 1 + r() * 2.6, 0, 7);
      c.fill();
    }
    c.strokeStyle = "rgba(70,60,50,0.16)";
    c.lineWidth = 2;
    c.beginPath();
    for (let y = (H % 210) - 20; y < H; y += 210) c.moveTo(0, y), c.lineTo(W, y);
    c.stroke();

    const { b, h, wielkast } = puzzel.bak;
    const bw = b * G;
    const bh = h * G;
    const vel = maakVel(W, H, (p) => {
      p.c.translate(0, -H);
      const L = bakX - 25;
      const R = bakX + bw + 25;
      const onder = bakY + bh + 56;
      const lak = "#7b7e87";
      // Banden steken net onder de koets uit
      for (const x of [L - 8, R - 8]) p.blok("#1b1d21", x, bakY + bh * 0.36, 16, bh * 0.4, { rond: 6 });
      const koets = (k) => {
        k.moveTo(L + 6, -20);
        k.quadraticCurveTo(L - 5, bakY + bh * 0.3, L - 3, bakY + bh * 0.6);
        k.quadraticCurveTo(L, onder - 26, L + 12, onder - 8);
        k.lineTo(R - 12, onder - 8);
        k.quadraticCurveTo(R, onder - 26, R + 3, bakY + bh * 0.6);
        k.quadraticCurveTo(R + 5, bakY + bh * 0.3, R - 6, -20);
        k.closePath();
      };
      p.vorm(lak, koets, { diep: 3 });
      const glans = p.c.createLinearGradient(L, 0, R, 0);
      glans.addColorStop(0, "rgba(255,255,255,0.3)");
      glans.addColorStop(0.08, "rgba(255,255,255,0)");
      glans.addColorStop(0.92, "rgba(20,24,36,0)");
      glans.addColorStop(1, "rgba(20,24,36,0.3)");
      p.c.fillStyle = glans;
      p.c.beginPath();
      koets(p.c);
      p.c.fill();
      // Bumper, lampen en de naam
      p.blok("#202227", L + 4, onder - 16, R - L - 8, 17, { rond: 7, diep: 2 });
      for (const [x, k] of [[L + 10, 1], [R - 10, -1]]) {
        p.blok("#d8562f", Math.min(x, x + k * 26), onder - 36, 26, 15, { rond: 2 });
        p.blok("#b3261e", Math.min(x + k * 26, x + k * 72), onder - 36, 46, 15, { rond: 2 });
        p.blok("#e8e4da", Math.min(x + k * 72, x + k * 84), onder - 36, 12, 15, { rond: 2 });
      }
      p.tekst("PORSCHE", (L + R) / 2, onder - 24, { maat: 13, kleur: "#26282e", dik: 800, breed: R - L - 190 });
      // De opening, met rubber rondom en de achterbank erboven
      p.blok("#17181c", bakX - 13, bakY - 46, bw + 26, bh + 60, { rond: 16, diep: 0.6, rand: 0.2 });
      for (const k of [0, 1]) {
        p.blok("#3a2f2b", bakX + 4 + (k * bw) / 2, bakY - 41, bw / 2 - 8, 32, { rond: 9, diep: 1.4 });
        for (let i = 1; i < 5; i++) p.lijn("rgba(0,0,0,0.3)", 1.4, [[bakX + 4 + (k * bw) / 2 + (i * (bw / 2 - 8)) / 5, bakY - 37], [bakX + 4 + (k * bw) / 2 + (i * (bw / 2 - 8)) / 5, bakY - 13]]);
      }
      p.blok("#4a4642", bakX - 4, bakY - 4, bw + 8, bh + 8, { rond: 5, diep: 0, rand: 0 });
      const t = toeval("tapijt");
      for (let i = 0; i < 700; i++) p.c.fillStyle = t() < 0.5 ? "rgba(255,240,220,0.06)" : "rgba(0,0,0,0.1)", p.c.fillRect(bakX - 4 + t() * (bw + 6), bakY - 4 + t() * (bh + 6), 1.6, 1.6);
      p.c.strokeStyle = "rgba(255,240,220,0.13)";
      p.c.lineWidth = 1;
      for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) p.c.strokeRect(bakX + x * G + 2.5, bakY + y * G + 2.5, G - 5, G - 5);
      // Wielkasten
      for (const links of [true, false]) {
        const v = wielkast.filter(([x]) => (x === 0) === links);
        const y0 = bakY + v[0][1] * G;
        const x0 = links ? bakX - 4 : bakX + (b - 1) * G;
        p.vorm("#2c2a29", (k) => k.roundRect(x0, y0, G + 4, v.length * G, links ? [0, 16, 16, 0] : [16, 0, 0, 16]), { diep: 1.4 });
        p.vorm("#3b3836", (k) => k.roundRect(x0 + (links ? 0 : 8), y0 + 7, G - 4, v.length * G - 14, links ? [0, 11, 11, 0] : [11, 0, 0, 11]), { diep: 0.2 });
      }
    }, { res: dpr, onder: 0 });
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(vel.basis, -9 * dpr, -9 * dpr);
    return doek;
  }

  function tekenStuk(c, s) {
    const vel = vellen[s.naam];
    const [b, h] = maatVan(SPULLEN[s.naam].vakken);
    const inHand = hand?.stuk === s && hand.op;
    c.save();
    c.translate(s.x + (s.schud ? Math.sin(tijd / 18) * 5 * s.schud : 0), s.y);
    c.rotate(((s.draai + (s.hoek || 0)) * Math.PI) / 2);
    const plof = s.plof && tijd - s.plof < 180 ? 1 + 0.05 * Math.sin(((tijd - s.plof) / 180) * Math.PI) : 1;
    const k = ((G / E) * s.s) * plof;
    c.scale(k, k);
    if (inHand) {
      c.shadowColor = "rgba(20,16,40,0.45)";
      c.shadowBlur = 16 * dpr;
      c.shadowOffsetY = 12 * dpr;
    }
    c.drawImage(vel.basis, (-b * E) / 2 - 9, (-h * E) / 2 - 9, vel.basis.width / vel.res, vel.basis.height / vel.res);
    c.restore();
  }

  function tekenKatten(c) {
    if (!klaar) return;
    const bezet = new Set(puzzel.bak.wielkast.map((v) => v.join()));
    for (const s of stukken) for (const [x, y] of vakkenVan(s)) bezet.add(`${x + s.plek[0]},${y + s.plek[1]}`);
    let i = 0;
    for (let y = 0; y < puzzel.bak.h; y++)
      for (let x = 0; x < puzzel.bak.b; x++) {
        if (bezet.has(`${x},${y}`)) continue;
        const p = klem((tijd - klaar - 260 - i * 320) / 420);
        vellen[`kat${i}`] ??= maakVel(60, 48, (q, k) => (k.translate(i % 2 ? 26 : 26, -2), (i % 2 ? katMetSokjes : katMetBles)(q, k)), { res: (G / 40) * dpr, onder: 4 });
        const vel = vellen[`kat${i}`];
        if (p > 0) {
          c.save();
          c.translate(bakX + (x + 0.5) * G, bakY + (y + 0.93) * G - Math.sin(p * Math.PI) * G * 0.8);
          const k = (G / 40) * tussen(0.4, 0.98, veer(p));
          c.scale(k, k);
          c.drawImage(vel.basis, -26 - 9 - 2, -48 - 9, vel.basis.width / vel.res, vel.basis.height / vel.res);
          c.restore();
        }
        i++;
      }
  }

  /** De glazen klep komt dicht. */
  function tekenKlep(c) {
    if (!klaar) return;
    const p = zacht((tijd - klaar - 1350) / 620);
    if (p <= 0) return;
    const { b, h } = puzzel.bak;
    const [x, y, w, hh] = [bakX - 13, bakY - 46, b * G + 26, (h * G + 60) * p];
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, hh, 16);
    c.fillStyle = "rgba(170,205,225,0.24)";
    c.fill();
    c.clip();
    c.fillStyle = "rgba(255,255,255,0.2)";
    for (const [a, br] of [[0.12, 0.16], [0.34, 0.05]]) {
      c.beginPath();
      c.moveTo(x + w * (a + 0.3), y);
      c.lineTo(x + w * (a + br + 0.3), y);
      c.lineTo(x + w * (a + br - 0.1), y + h * G + 60);
      c.lineTo(x + w * (a - 0.1), y + h * G + 60);
      c.fill();
    }
    c.restore();
    c.strokeStyle = "#17181c";
    c.lineWidth = 7;
    c.beginPath();
    c.roundRect(x, y, w, hh, 16);
    c.stroke();
  }

  function teken(c, w, h, t, dt) {
    tijd = t;
    c.drawImage(achter, 0, 0, w, h);
    const plek = hand?.op ? landing() : null;
    if (plek) {
      c.fillStyle = "rgba(170,235,160,0.42)";
      for (const [x, y] of vakkenVan(hand.stuk)) {
        c.beginPath();
        c.roundRect(bakX + (x + plek.x) * G + 1.5, bakY + (y + plek.y) * G + 1.5, G - 3, G - 3, 5);
        c.fill();
      }
    }
    const f = scherm.rustig ? 1 : Math.min(1, dt / 62);
    for (const s of stukken) {
      const doel = doelVan(s);
      const snel = hand?.stuk === s ? Math.min(1, f * 2.4) : f;
      s.x += (doel.x - s.x) * snel;
      s.y += (doel.y - s.y) * snel;
      s.s += (doel.s - s.s) * f;
      if (s.hoek) s.hoek = scherm.rustig || s.hoek > -0.01 ? 0 : s.hoek * (1 - Math.min(1, dt / 55));
      s.schud = Math.max(0, (s.schud || 0) - dt / 260);
      tekenStuk(c, s);
    }
    if (hand && !klaar) {
      // Wat heb je vast?
      const naam = SPULLEN[hand.stuk.naam].naam;
      c.font = "700 16px Overpass, Arial, sans-serif";
      const b = c.measureText(naam).width + 28;
      knip(c, "#fbf8f0", (k) => k.roundRect(w / 2 - b / 2, h - 48, b, 32, 16), 1);
      schrijf(c, naam, w / 2, h - 26, { maat: 16, kleur: "#1d2433" });
    }
    tekenKatten(c);
    tekenKlep(c);
  }

  begin();
  return {
    maat,
    teken,
    raak,
    // Voor de test
    get stand() { return { zetten, teGoed: teGoed(), klaar: !!klaar, G, bakX, bakY, stukken: stukken.map((s) => ({ naam: s.naam, draai: s.draai, plek: s.plek, x: s.x, y: s.y })), plan: puzzel.plan }; },
    maatVan: (naam) => maatVan(vakkenVan(stukken.find((s) => s.naam === naam))),
  };
}
