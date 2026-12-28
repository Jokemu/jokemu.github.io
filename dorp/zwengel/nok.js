// Een nok: een houten schijf op een as. Een wieltje rolt over de rand en duwt een stok omhoog, dus de vorm van de rand
// ís de beweging. Hier staat alleen het rekenwerk, zonder scherm, zodat het ook te testen is.
//
// Alles in echte millimeters. Een nok is een rij van 72 stralen (elke 5 graden één) in tienden van een millimeter.

export const PUNTEN = 72;
export const MIN = 14; // kleiner kan niet, daar zit het gat voor de as
export const MAX = 44; // groter past niet in de kast
export const BASIS = 24;
export const WIEL = 6; // straal van het wieltje onder aan de stok
export const SLAG = MAX - MIN;
/** Steiler dan dit en het wieltje klemt: in hout loopt een stok dan vast in zijn gat. */
export const KLEMHOEK = 50;

const RAD = Math.PI / 180;
export const mod = (a, n) => ((a % n) + n) % n;
const klem = (x, a, b) => Math.min(b, Math.max(a, x));

/** Van een functie over de graden (0 tot 360, uitkomst in mm) naar een nok. */
export const maakNok = (straal) => Array.from({ length: PUNTEN }, (_, i) => Math.round(klem(straal((i * 360) / PUNTEN), MIN, MAX) * 10));
export const ronde = (r = BASIS) => maakNok(() => r);

/** De straal op elke graad, vloeiend tussen de punten door. Schiet nooit voorbij de punten zelf. */
export function rand(nok) {
  const uit = new Float32Array(360);
  const stap = 360 / PUNTEN;
  // Raaklijnen die bij een top of een steile kant niet doorschieten (Fritsch-Carlson)
  const verschil = nok.map((r, i) => (nok[(i + 1) % PUNTEN] - r) / 10);
  const helling = verschil.map((d, i) => {
    const e = verschil[mod(i - 1, PUNTEN)];
    return e * d <= 0 ? 0 : (2 * e * d) / (e + d);
  });
  for (let g = 0; g < 360; g++) {
    const i = Math.floor(g / stap);
    const j = (i + 1) % PUNTEN;
    const t = (g - i * stap) / stap;
    const [a, b] = [nok[i] / 10, nok[j] / 10];
    const [t2, t3] = [t * t, t * t * t];
    uit[g] = a * (2 * t3 - 3 * t2 + 1) + helling[i] * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + helling[j] * (t3 - t2);
  }
  return uit;
}

/** Hoe hoog het midden van het wieltje boven de as staat, voor elke graad dat de as gedraaid is. Het wieltje raakt de rand altijd bovenaan. */
export function baan(nok) {
  const r = rand(nok);
  const uit = new Float32Array(360);
  for (let f = 0; f < 360; f++) {
    let hoogst = 0;
    for (let d = -26; d <= 26; d++) {
      const s = r[mod(f + d, 360)];
      const opzij = s * Math.sin(d * RAD);
      if (Math.abs(opzij) > WIEL) continue;
      hoogst = Math.max(hoogst, s * Math.cos(d * RAD) + Math.sqrt(WIEL * WIEL - opzij * opzij));
    }
    uit[f] = hoogst;
  }
  return uit;
}

/** Hoogte van de stok, van 0 (diepste kuil die mag) tot SLAG. `graden` mag een breuk zijn. */
export function hoogte(b, graden) {
  const g = mod(graden, 360);
  const i = Math.floor(g);
  const t = g - i;
  return b[i % 360] * (1 - t) + b[(i + 1) % 360] * t - MIN - WIEL;
}

/** Hoe schuin het wieltje geduwd wordt, in graden. Positief is omhoog bij vooruit draaien. */
export function druk(b, f) {
  const verschil = (b[mod(f + 2, 360)] - b[mod(f - 2, 360)]) / (4 * RAD);
  return Math.atan2(verschil, b[mod(f, 360)]) / RAD;
}

/** Op welke graden hij klemt als je deze kant op draait (1 vooruit, -1 achteruit). */
export function klemt(b, kant = 1) {
  const uit = [];
  for (let f = 0; f < 360; f++) if (druk(b, f) * kant > KLEMHOEK) uit.push(f);
  return uit;
}

/** Kuilen waar het wieltje niet in past: stukjes rand die het nooit raakt, hoe ver je ook draait. */
export function teSmal(nok) {
  const r = rand(nok);
  const geraakt = new Uint8Array(360);
  for (let f = 0; f < 360; f++) {
    let [hoogst, waar] = [0, 0];
    for (let d = -26; d <= 26; d += 0.5) {
      const g = mod(f + d, 360);
      const i = Math.floor(g);
      const s = r[i] + (r[(i + 1) % 360] - r[i]) * (g - i);
      const opzij = s * Math.sin(d * RAD);
      if (Math.abs(opzij) > WIEL) continue;
      const h = s * Math.cos(d * RAD) + Math.sqrt(WIEL * WIEL - opzij * opzij);
      if (h > hoogst + 1e-6) [hoogst, waar] = [h, g];
    }
    for (let d = -4; d <= 4; d++) geraakt[mod(Math.round(waar) + d, 360)] = 1;
  }
  return [...geraakt.keys()].filter((g) => !geraakt[g]);
}

/** Eén haal met de vijl: trek de rand bij `graden` naar straal `naar`. `breed` is hoe breed de vijl is, in graden. */
export function vijl(nok, graden, naar, breed = 16, sterk = 1) {
  const doel = klem(naar, MIN, MAX) * 10;
  return nok.map((r, i) => {
    const af = Math.abs(mod((i * 360) / PUNTEN - graden + 180, 360) - 180);
    const w = sterk * Math.exp(-((af / breed) ** 2));
    return w < 0.004 ? r : Math.round(r + (doel - r) * w);
  });
}
/**
 * Houdt de kant die omhoog loopt rolbaar. Trek je een bult omhoog, dan komt het stuk ervoor een beetje mee; vijl je een
 * kuil, dan gaat het stuk erna mee omlaag. Zo krijg je met een brede vijl vanzelf een helling waar het wieltje tegenop kan.
 * Omlaag mag altijd steil, behalve met `beide` (dan moet hij ook achteruit kunnen).
 */
export function rolbaar(nok, omhoog, beide = false) {
  const n = [...nok];
  const stap = (r) => 0.072 * (r + 60);
  const kant = (d) => {
    for (let k = 0; k < PUNTEN * 2; k++) {
      // `laag` ligt vlak voor `hoog`, gezien in de richting waarin het wieltje klimt
      const i = mod(omhoog ? -k * d : k * d, PUNTEN);
      const [laag, hoog] = omhoog ? [mod(i - d, PUNTEN), i] : [i, mod(i + d, PUNTEN)];
      const over = n[hoog] - n[laag] - stap(n[laag]);
      if (over <= 0) continue;
      if (omhoog) n[laag] = Math.round(n[laag] + over);
      else n[hoog] = Math.round(n[hoog] - over);
    }
  };
  kant(1);
  if (beide) kant(-1);
  return n;
}
/** Haalt hobbels eruit. */
export const glad = (nok, keer = 1) => {
  let n = nok;
  for (let k = 0; k < keer; k++) n = n.map((r, i) => Math.round((n[mod(i - 1, PUNTEN)] + 2 * r + n[(i + 1) % PUNTEN]) / 4));
  return n;
};
/** Draait de schijf op de as, in graden (per 5). */
export const verzet = (nok, graden) => {
  const n = Math.round((graden * PUNTEN) / 360);
  return nok.map((_, i) => nok[mod(i - n, PUNTEN)]);
};
/** Dezelfde beweging, maar dan zoveel keer per ronde. */
export const herhaal = (nok, keer) => {
  const r = rand(nok);
  return maakNok((g) => r[Math.floor(mod(g * keer, 360))]);
};
/** Hoeveel hout het kost, in vierkante centimeter. */
export const hout = (nok) => rand(nok).reduce((som, r) => som + (r * r * RAD) / 200, 0);

// ---------------------------------------------------------------------------
// Vormen om mee te beginnen
// ---------------------------------------------------------------------------

const zacht = (x) => { const t = klem(x, 0, 1); return t * t * (3 - 2 * t); };
/**
 * Een nok uit stukken: [[vanaf, hoogte], ...] in graden en mm boven de laagste stand. Tussen twee stukken gaat hij in
 * `over` graden vloeiend omhoog of omlaag, en blijft daarna staan. `over` mag per stuk als derde getal.
 */
export function trappen(stukken, over = 40) {
  const op = [...stukken].sort((a, b) => a[0] - b[0]);
  return maakNok((g) => {
    let i = op.findLastIndex(([v]) => v <= g);
    if (i < 0) i = op.length - 1;
    const [vanaf, hoog, eigen] = op[i];
    const vorige = op[mod(i - 1, op.length)][1];
    return MIN + tussenIn(vorige, hoog, zacht(mod(g - vanaf, 360) / (eigen ?? over)));
  });
}
const tussenIn = (a, b, t) => a + (b - a) * t;

export const VORMEN = {
  rond: ronde(),
  bult: trappen([[0, 4], [120, 26, 60], [200, 4, 60]]),
  ei: maakNok((g) => 27 + 13 * Math.cos(g * RAD)),
  drie: maakNok((g) => 28 + 9 * Math.cos(3 * g * RAD)),
  slak: maakNok((g) => MIN + 2 + (g / 355) * 27),
};
