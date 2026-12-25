// Wolken: verschillende soorten, op drie afstanden. Het weer bepaalt welke er voorbijkomen.
//
// Dichtbij is groot, hoog en vlug; ver weg is klein, laag en traag. Ze schuiven met de wind mee.

import { klem, kleurVel, maakVel, toeval, tussen } from "./papier.js?v=2";

const WIT = "#ffffff";
const ACHTER = "#eaf0f6";
const SCHADUW = "#c6d0dc";

/** Vorm van losse bollen aan elkaar, met een (bijna) platte onderkant. */
const bolvorm = (bollen, dx = 0, dy = 0, bodem = 0) => (c) => {
  for (const [x, y, r] of bollen) {
    c.moveTo(x + dx + r, y + dy);
    c.arc(x + dx, y + dy, r, 0, 7);
  }
  if (!bodem) return;
  const links = Math.min(...bollen.map(([x, , r]) => x - r * 0.55));
  const rechts = Math.max(...bollen.map(([x, , r]) => x + r * 0.55));
  c.roundRect(links + dx, -bodem + dy, rechts - links, bodem, bodem / 2);
};

/** Stapelwolk van twee lagen papier. `top` = waar de hoogste bult zit (0 links, 1 rechts). */
function stapel(zaad, { breed, hoog, aantal, top = 0.5, lagen = 1 }) {
  const r = toeval(`stapel-${zaad}`);
  const rij = (b, h, n, x0, piek) =>
    Array.from({ length: n }, (_, k) => {
      const t = (k + 0.5) / n;
      const bult = Math.exp(-(((t - piek) / 0.36) ** 2));
      const straal = Math.min(h * (0.2 + 0.19 * bult + r() * 0.06), (b / n) * 1.05);
      return [x0 + b * (0.07 + 0.86 * t) + (r() - 0.5) * 5, -straal * 0.72 - bult * h * (0.32 + r() * 0.12), straal];
    });
  const vul = (bollen) => [...bollen, ...bollen.map(([x, y, s]) => [x, y * 0.5, s * 0.95])];
  const achter = vul(rij(breed, hoog, aantal, 0, top));
  // De voorste laag loopt over de hele breedte, met de bulten op andere plekken
  const voor = lagen ? vul(rij(breed * 0.92, hoog * 0.58, aantal + 1, breed * (top > 0.5 ? 0.01 : 0.07), 1 - top)) : [];
  const alles = [...achter, ...voor];
  const links = Math.min(...alles.map(([x, , s]) => x - s)) - 3;
  for (const bol of alles) bol[0] -= links;
  return {
    breed: Math.max(...alles.map(([x, , s]) => x + s)) + 4,
    hoog: Math.max(...alles.map(([, y, s]) => s - y)) + 4,
    teken(p) {
      p.vorm(SCHADUW, bolvorm(achter, 1, 3, hoog * 0.24), { diep: 1.1, rand: 0 });
      p.vorm(lagen ? ACHTER : WIT, bolvorm(achter, 0, -1, hoog * 0.22), { diep: 0, rand: 0 });
      if (voor.length) p.vorm(WIT, bolvorm(voor, 0, 0, hoog * 0.2), { diep: 0.7, rand: 0 });
    },
  };
}

/** Schaapjeswolken: platte, onregelmatige plukken in scheve banen, naar achteren toe steeds kleiner. */
function schaapjes(zaad, { banen, breed, helling }) {
  const r = toeval(`schaapjes-${zaad}`);
  const plukken = [];
  for (let baan = 0; baan < banen; baan++) {
    const klein = 1 - (baan / banen) * 0.55;
    let x = 14 + r() * 26 + baan * 9;
    const eind = breed - 20 - r() * 40 - baan * 5;
    while (x < eind) {
      const n = 2 + Math.floor(r() * 4);
      const s = (5 + r() * 4.5) * klein;
      const y = -14 - baan * 15 * (1 - baan * 0.045) - x * helling + (r() - 0.5) * 5;
      plukken.push(Array.from({ length: n }, (_, k) => [x + k * s * 1.05, y - (k % 2) * s * 0.3 + r() * 1.6, s * (0.72 + r() * 0.5) * (k === 0 || k === n - 1 ? 0.72 : 1)]));
      x += n * s * 1.05 + (5 + r() * 15) * klein;
    }
  }
  return {
    breed, hoog: 26 + banen * 15 + breed * helling,
    teken(p) {
      for (const bol of plukken) {
        p.vorm(SCHADUW, bolvorm(bol, 0.4, 1.6), { diep: 0.6, rand: 0 });
        p.vorm(WIT, bolvorm(bol), { diep: 0, rand: 0 });
      }
    },
  };
}

/** Sluierwolk: een veer die vanuit de kop in losse haren uitwaaiert. */
function sluier(zaad, { haren, waaier, krul }) {
  const r = toeval(`sluier-${zaad}`);
  const vegen = Array.from({ length: haren }, (_, i) => {
    const t = i / (haren - 1);
    return { lang: 120 + Math.sin(t * Math.PI) * 90 + r() * 46, op: (t - 0.35) * waaier + r() * 5, start: r() * 26 + t * 18, dik: 1.6 + r() * 3.4 };
  });
  const top = Math.max(...vegen.map((h) => h.op)) + krul + 10;
  const dal = Math.min(...vegen.map((h) => h.op)) - 8;
  return {
    breed: 276, hoog: top - dal, dun: true,
    teken(p) {
      for (const { lang, op, start, dik } of vegen)
        p.vorm("rgba(255,255,255,0.85)", (c) => {
          const [x, y] = [262 - start, dal - 6 - start * 0.12];
          const [ex, ey] = [x - lang, dal - op];
          c.moveTo(x, y - krul);
          c.quadraticCurveTo(x + 5, y - 1, x - 14, y);
          c.quadraticCurveTo(x - lang * 0.5, y + 3 - op * 0.2, ex, ey);
          c.quadraticCurveTo(x - lang * 0.5, y + 3 - op * 0.2 + dik, x - 14, y + dik);
          c.quadraticCurveTo(x + 9, y + dik, x, y - krul);
        }, { diep: 0.25, rand: 0 });
    },
  };
}

/** Lange, lage bank van een paar stroken over elkaar. */
function bank(zaad, regen = false) {
  const r = toeval(`bank-${zaad}`);
  const stroken = Array.from({ length: 3 }, (_, i) => [i === 1 ? 0 : r() * 46, -i * 13, 196 + r() * 56 - (i === 1 ? 0 : 34), 20 + r() * 6]);
  return {
    breed: 272, hoog: 68,
    teken(p) {
      for (const [x, y, w, h] of [...stroken].reverse()) {
        const n = Math.round(w / 30);
        const golf = (dy) => (c) => {
          c.moveTo(x, y + dy - h * 0.35);
          for (let k = 0; k < n; k++) c.quadraticCurveTo(x + ((k + 0.5) * w) / n, y + dy - h * (1 + 0.32 * Math.sin(k * 1.9 + x)), x + ((k + 1) * w) / n, y + dy - h * 0.62);
          c.quadraticCurveTo(x + w + 9, y + dy - h * 0.2, x + w - 7, y + dy);
          if (regen) for (let k = n; k > 0; k--) c.quadraticCurveTo(x + ((k - 0.5) * w) / n, y + dy + 7, x + ((k - 1) * w) / n + 5, y + dy);
          else c.lineTo(x + 8, y + dy);
          c.quadraticCurveTo(x - 7, y + dy - h * 0.1, x, y + dy - h * 0.35);
        };
        p.vorm(SCHADUW, golf(0), { diep: 1, rand: 0 });
        p.vorm(regen ? "#dfe5ec" : WIT, golf(-3.4), { diep: 0, rand: 0 });
      }
    },
  };
}

/** Onweerstoren met een aambeeld bovenop. */
const toren = {
  breed: 240, hoog: 220, staand: true,
  teken(p) {
    const r = toeval("aambeeld");
    const zuil = [];
    for (let i = 0; i < 6; i++) for (const k of [-1, 0, 1]) zuil.push([118 + k * (54 - i * 7.6) + (r() - 0.5) * 14, -30 - i * 24, 30 - i * 2.2 + r() * 6]);
    // Het aambeeld: bovenop vlak, naar een kant ver uitgewaaid
    const aambeeld = (dy) => (c) => {
      c.moveTo(16, -190 + dy);
      c.quadraticCurveTo(20, -205 + dy, 52, -206 + dy);
      c.lineTo(212, -211 + dy);
      c.quadraticCurveTo(246, -210 + dy, 235, -197 + dy);
      c.quadraticCurveTo(214, -186 + dy, 190, -181 + dy);
      c.quadraticCurveTo(166, -174 + dy, 152, -146 + dy);
      c.lineTo(84, -146 + dy);
      c.quadraticCurveTo(80, -172 + dy, 50, -178 + dy);
      c.quadraticCurveTo(20, -180 + dy, 16, -190 + dy);
    };
    p.vorm(SCHADUW, aambeeld(3), { diep: 1.1, rand: 0 });
    p.vorm(ACHTER, aambeeld(0), { diep: 0, rand: 0 });
    p.vorm(SCHADUW, bolvorm(zuil, 2, 3, 30), { diep: 1.2, rand: 0 });
    p.vorm(WIT, bolvorm(zuil, 0, 0, 26), { diep: 0, rand: 0 });
    p.vorm(ACHTER, bolvorm([[58, -20, 22], [90, -28, 26], [128, -24, 28], [166, -26, 22], [188, -16, 16]], 0, 0, 22), { diep: 1, rand: 0 });
  },
};

/** Een enkele keer drijft er een voorbij die ergens op lijkt. */
const kipwolk = {
  breed: 150, hoog: 104, klein: 0.8,
  teken(p) {
    const lijf = [[46, -30, 25], [72, -32, 29], [98, -34, 24], [60, -22, 22], [88, -22, 22]];
    const staart = [[22, -52, 12], [14, -66, 9], [30, -62, 10]];
    const kop = [[112, -62, 17], [106, -48, 16]];
    const kam = [[104, -81, 6.4], [112, -84, 7], [120, -80, 6]];
    const alles = [...lijf, ...staart, ...kop, ...kam];
    const snavel = (dy) => (c) => { c.moveTo(126, -68 + dy); c.lineTo(143, -61 + dy); c.lineTo(126, -56 + dy); c.closePath(); };
    p.vorm(SCHADUW, (c) => { bolvorm(alles, 1, 3)(c); snavel(3)(c); }, { diep: 1.3, rand: 0 });
    p.vorm(WIT, (c) => { bolvorm(alles)(c); snavel(0)(c); }, { diep: 0, rand: 0 });
    p.vorm(ACHTER, bolvorm([[62, -34, 11], [76, -31, 13], [90, -35, 10]]), { diep: 0.7, rand: 0 });
  },
};

export const WOLKEN = {
  bult: stapel("bult", { breed: 128, hoog: 74, aantal: 5, top: 0.42, lagen: 1 }),
  berg: stapel("berg", { breed: 214, hoog: 128, aantal: 7, top: 0.62, lagen: 2 }),
  scheef: stapel("scheef", { breed: 188, hoog: 84, aantal: 7, top: 0.2, lagen: 1 }),
  breed: stapel("breed", { breed: 262, hoog: 82, aantal: 9, top: 0.72, lagen: 3 }),
  dubbel: stapel("dubbel", { breed: 172, hoog: 106, aantal: 5, top: 0.34, lagen: 2 }),
  pluk: stapel("pluk", { breed: 64, hoog: 32, aantal: 3, top: 0.6, lagen: 0 }),
  plukje: stapel("plukje", { breed: 84, hoog: 30, aantal: 4, top: 0.3, lagen: 0 }),
  schaapjes: schaapjes(1, { banen: 5, breed: 236, helling: 0.12 }),
  schaapjes2: schaapjes(6, { banen: 3, breed: 290, helling: 0.03 }),
  sluier: sluier(1, { haren: 9, waaier: 54, krul: 9 }),
  sluier2: sluier(4, { haren: 5, waaier: 22, krul: 15 }),
  bank: bank(1),
  bank2: bank(5),
  regenbank: bank(2, true),
  regenbank2: bank(7, true),
  toren,
  kip: kipwolk,
};

// ---------------------------------------------------------------------------
// Voorbijdrijven
// ---------------------------------------------------------------------------

/**
 * Per weer en per afstand: hoe vol het hangt (1 = schouder aan schouder) en welke soorten.
 * hoog = de dunne wolken bovenin, ver / midden / dicht = steeds dichterbij.
 */
const LUCHT = {
  helder: { hoog: [0.42, ["sluier", "sluier2", "schaapjes2"]], ver: [0.4, ["pluk", "plukje", "bult"]], midden: [0.14, ["plukje", "kip", "pluk"]] },
  halfbewolkt: {
    hoog: [0.34, ["schaapjes", "sluier2", "schaapjes2"]],
    ver: [0.62, ["bult", "pluk", "scheef", "plukje", "dubbel"]],
    midden: [0.5, ["scheef", "pluk", "breed", "bult", "kip", "dubbel"]],
    dicht: [0.36, ["berg", "plukje", "breed", "dubbel"]],
  },
  bewolkt: { hoog: [0.6, ["schaapjes2", "schaapjes"]], ver: [1.15, ["bank", "breed", "bank2"]], midden: [1.05, ["breed", "bank2", "scheef", "bank"]], dicht: [0.9, ["bank", "berg", "breed"]] },
  motregen: { ver: [1.2, ["bank", "regenbank"]], midden: [1.1, ["regenbank", "breed", "regenbank2"]], dicht: [0.9, ["regenbank2", "bank"]] },
  regen: { ver: [1.25, ["regenbank", "breed", "regenbank2"]], midden: [1.15, ["breed", "regenbank2", "berg"]], dicht: [1, ["regenbank", "regenbank2"]] },
  regenboog: { ver: [0.7, ["bult", "regenbank", "scheef"]], midden: [0.42, ["regenbank2", "pluk", "breed"]], dicht: [0.3, ["dubbel", "plukje"]] },
  sneeuw: { ver: [1.05, ["bank", "breed"]], midden: [0.95, ["bank2", "scheef", "dubbel"]], dicht: [0.75, ["breed", "bank"]] },
  onweer: { ver: [0.62, ["toren", "regenbank", "berg"]], midden: [0.85, ["regenbank2", "breed", "regenbank"]], dicht: [0.8, ["regenbank", "regenbank2"]] },
  noorderlicht: {},
  mist: {},
};

/** maat, onderkant van de wolk (deel van de lucht, van boven af), tempo, hoeveel hij meeschuift als je loopt, waas */
const AFSTAND = {
  hoog: { maat: 0.8, onder: [0.24, 0.42], tempo: 0.4, mee: 0.03, waas: 0.16 },
  ver: { maat: 0.5, onder: [0.66, 0.8], tempo: 0.45, mee: 0.05, waas: 0.34 },
  midden: { maat: 0.76, onder: [0.46, 0.62], tempo: 0.7, mee: 0.09, waas: 0.14 },
  dicht: { maat: 1.05, onder: [0.27, 0.42], tempo: 1, mee: 0.14, waas: 0 },
};

/** Vult één afstand met wolken op gelijke afstand van elkaar, zodat ze nooit op een kluitje hangen. */
function maakLaag(soort, naam, schaal, B) {
  const [vol, soorten] = LUCHT[soort][naam];
  const afstand = AFSTAND[naam];
  const r = toeval(`${soort}-${naam}`);
  const maat = afstand.maat * schaal;
  const gemiddeld = (soorten.reduce((som, s) => som + WOLKEN[s].breed, 0) / soorten.length) * maat;
  const breedste = Math.max(...soorten.map((s) => WOLKEN[s].breed)) * maat * 1.12 + 40;
  const tussenruimte = gemiddeld / vol;
  const aantal = Math.max(2, Math.ceil((B + breedste * 2) / tussenruimte));
  let zak = [];
  let laatste = "";
  const volgende = () => {
    if (!zak.length) {
      zak = [...soorten].sort(() => r() - 0.5);
      if (zak[0] === laatste && zak.length > 1) zak.push(zak.shift());
    }
    return (laatste = zak.shift());
  };
  const nieuw = () => ({ soort: volgende(), dx: (r() - 0.5) * 0.36 * tussenruimte, y: r(), groot: 0.9 + r() * 0.2, om: r() < 0.5 });
  return { naam, afstand, maat, marge: breedste, ruimte: aantal * tussenruimte, tussenruimte, nieuw, weg: r() * tussenruimte, wolken: Array.from({ length: aantal }, () => ({ ...nieuw(), ronde: 0 })) };
}

/** Zon laag aan de horizon: de wolken worden van onderen verlicht. */
function lichtVanOnder(doek, kleuren, sterk) {
  const c = doek.getContext("2d");
  const verloop = c.createLinearGradient(0, doek.height * 0.08, 0, doek.height * 0.78);
  kleuren.forEach((kleur, i) => verloop.addColorStop(i / (kleuren.length - 1), kleur));
  c.globalCompositeOperation = "source-atop";
  c.globalAlpha = sterk;
  c.fillStyle = verloop;
  c.fillRect(0, 0, doek.width, doek.height);
}

/** Geeft { teken(c, beeld) }. Eén keer per beeldje aanroepen. */
export function maakWolken({ tegel = false } = {}) {
  let lagen = [];
  let getoond = "";
  let snelheid = null;
  const vellen = new Map();

  function tekenLaag(c, laag, { B, grond, dpr, licht, lichtSleutel, camX }) {
    const { afstand, maat, wolken, ruimte, tussenruimte, marge } = laag;
    const sterk = licht.dag > 0.6 && !licht.dicht ? 0.05 : tussen(0.9, 0.72, licht.dag);
    const schemer = licht.schemer?.kracht || 0;
    const lagen = [[licht.wolk, sterk * (1 - 0.5 * schemer)], [licht.midden, (0.08 + licht.dicht * 0.2 + afstand.waas) * (1 - 0.6 * schemer)]];
    wolken.forEach((w, i) => {
      const plek = i * tussenruimte + laag.weg - camX * afstand.mee;
      const ronde = Math.floor(plek / ruimte);
      // Uit beeld geweest: er komt een andere voor terug
      if (ronde !== w.ronde) Object.assign(w, laag.nieuw(), { ronde });
      const wolk = WOLKEN[w.soort];
      const eigen = wolk.staand ? Math.min(maat * 1.7, (grond * 0.72) / wolk.hoog) : Math.min(maat * w.groot * (wolk.klein || 1), (grond * 0.42) / wolk.hoog);
      const x = plek - ronde * ruimte - marge + w.dx;
      if (x > B + 30 || x + wolk.breed * eigen < -30) return;
      const sleutel = `${laag.naam}-${w.soort}-${dpr}`;
      let vel = vellen.get(sleutel);
      if (!vel) vellen.set(sleutel, (vel = maakVel(wolk.breed, wolk.hoog, wolk.teken, { onder: 34, res: klem(eigen * dpr, 0.4, 3), korrel: 3 })));
      const nieuweKleur = vel.kleurSleutel !== lichtSleutel;
      const doekje = kleurVel(vel, lichtSleutel, lagen, 0);
      if (nieuweKleur && schemer) lichtVanOnder(doekje, licht.wolkVerloop, 0.6 * schemer);
      const [bw, bh] = [(doekje.width / vel.res) * eigen, (doekje.height / vel.res) * eigen];
      const y = Math.max(-4, (wolk.staand ? grond * 0.94 : grond * tussen(afstand.onder[0], afstand.onder[1], w.y)) - (wolk.hoog + 9) * eigen);
      if (wolk.dun) c.globalAlpha *= 0.62;
      const [a, b2] = [x - 9 * eigen, bw];
      c.save();
      if (w.om) {
        c.translate(a + b2, y);
        c.scale(-1, 1);
        c.drawImage(doekje, 0, 0, bw, bh);
      } else c.drawImage(doekje, a, y, bw, bh);
      c.restore();
      if (wolk.dun) c.globalAlpha /= 0.62;
    });
  }

  return {
    vergeet: () => vellen.clear(),
    teken(c, beeld, stap, haast = 1) {
      const { B, weer } = beeld;
      const soort = LUCHT[weer.soort] ? weer.soort : "halfbewolkt";
      if (getoond !== `${soort}-${B}`) {
        getoond = `${soort}-${B}`;
        const schaal = tegel ? 0.56 : klem(B / 760, 0.82, 1.2);
        lagen = ["hoog", "ver", "midden", "dicht"].filter((n) => LUCHT[soort][n]).map((n) => maakLaag(soort, n, schaal, B));
      }
      // De wind trekt rustig aan of draait bij; de wolken zelf springen nooit
      const doel = (weer.richting > 180 ? 1 : -1) * (2.5 + weer.wind * 1.15) * (tegel ? 0.6 : 1);
      snelheid = snelheid == null ? doel : snelheid + (doel - snelheid) * (1 - Math.exp(-stap / 1800));
      for (const laag of lagen) {
        laag.weg += (stap / 1000) * snelheid * laag.afstand.tempo * haast;
        tekenLaag(c, laag, beeld);
      }
    },
  };
}
