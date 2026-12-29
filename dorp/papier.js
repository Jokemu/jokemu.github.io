// Papier: alles in het dorp bestaat uit uitgeknipte vormen met een zacht schaduwtje eronder.
//
// Elk gebouw wordt één keer getekend op een eigen "vel" (een canvas) en daarna alleen nog
// neergezet. Bij ander licht wordt het vel opnieuw gekleurd, niet opnieuw getekend.
//
// Maten: 1 = 1 pixel bij zoom 1. De grond ligt op y = 0, omhoog is negatief.

/** Toeval dat voor dezelfde tekst altijd hetzelfde uitkomt. */
export function toeval(zaadje) {
  let h = 1779033703;
  for (const teken of String(zaadje)) {
    h = Math.imul(h ^ teken.codePointAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const kies = (r, lijst) => lijst[Math.floor(r() * lijst.length)];
export const klem = (w, laag = 0, hoog = 1) => Math.min(hoog, Math.max(laag, w));
export const tussen = (a, b, t) => a + (b - a) * t;

export const naarRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function meng(a, b, t) {
  const [x, y] = [naarRgb(a), naarRgb(b)];
  return `#${x.map((v, i) => Math.round(tussen(v, y[i], klem(t))).toString(16).padStart(2, "0")).join("")}`;
}
export const doorzichtig = (hex, alfa) => `rgba(${naarRgb(hex).join(",")},${alfa})`;

let korrel = null;
/** Fijne papierstructuur, één keer gemaakt. */
function papierKorrel() {
  if (korrel) return korrel;
  korrel = document.createElement("canvas");
  korrel.width = korrel.height = 160;
  const c = korrel.getContext("2d");
  const beeld = c.createImageData(160, 160);
  const r = toeval("korrel");
  for (let i = 0; i < beeld.data.length; i += 4) {
    const licht = r() < 0.5 ? 0 : 255;
    beeld.data[i] = beeld.data[i + 1] = beeld.data[i + 2] = licht;
    beeld.data[i + 3] = r() * 12;
  }
  c.putImageData(beeld, 0, 0);
  return korrel;
}

/** De tekenhulp die elk gebouw meekrijgt. */
class Papier {
  constructor(c, sneeuwC, res, vel) {
    Object.assign(this, { c, sneeuwC, res, vel, begin: c.getTransform() });
  }

  /** Een uitgeknipte vorm. `pad` tekent het pad op de context die hij krijgt. */
  vorm(kleur, pad, { diep = 1, rand = 0.3 } = {}) {
    const { c, res } = this;
    c.beginPath();
    pad(c);
    c.save();
    if (diep) {
      c.shadowColor = "rgba(22, 18, 44, 0.42)";
      c.shadowBlur = 3.2 * diep * res;
      c.shadowOffsetX = 0.7 * diep * res;
      c.shadowOffsetY = 1.3 * diep * res;
    }
    c.fillStyle = kleur;
    c.fill();
    c.restore();
    if (rand) {
      // Lichtrandje linksboven: de dikte van het papier
      c.save();
      c.clip();
      c.translate(0.45, 0.6);
      c.beginPath();
      pad(c);
      c.lineWidth = 1;
      c.strokeStyle = `rgba(255, 255, 255, ${rand})`;
      c.stroke();
      c.restore();
    }
  }

  /** Grote stukken zijn met de schaar geknipt: de hoeken zitten er net een fractie naast. */
  geknipt(punten, { diep = 1 } = {}) {
    const [xs, ys] = [punten.map((q) => q[0]), punten.map((q) => q[1])];
    if (diep < 0.9 || Math.max(...xs) - Math.min(...xs) < 18 || Math.max(...ys) - Math.min(...ys) < 14) return punten;
    const r = toeval(`${this.vel.w}|${punten.join()}`);
    return punten.map(([x, y]) => [x + (r() - 0.5) * 1.5, y === 0 ? 0 : y + (r() - 0.5) * 1.5]);
  }

  veel(kleur, ruw, opties) {
    const punten = this.geknipt(ruw, opties);
    this.vorm(kleur, (c) => {
      punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
    }, opties);
  }

  blok(kleur, x, y, w, h, opties) {
    if (!opties?.rond && (opties?.diep ?? 1) >= 0.9 && w >= 18 && h >= 14)
      return this.veel(kleur, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], opties);
    this.vorm(kleur, (c) => (opties?.rond ? c.roundRect(x, y, w, h, opties.rond) : c.rect(x, y, w, h)), opties);
  }

  bol(kleur, x, y, r, opties) {
    this.vorm(kleur, (c) => c.arc(x, y, r, 0, 7), opties);
  }

  lijn(kleur, dikte, punten, { rond = true, diep = 0 } = {}) {
    const { c, res } = this;
    c.save();
    if (diep) {
      c.shadowColor = "rgba(22, 18, 44, 0.4)";
      c.shadowBlur = 2.4 * diep * res;
      c.shadowOffsetY = 1.1 * diep * res;
    }
    c.beginPath();
    punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.lineWidth = dikte;
    c.strokeStyle = kleur;
    c.lineCap = c.lineJoin = rond ? "round" : "butt";
    c.stroke();
    c.restore();
  }

  tekst(woorden, x, y, { maat = 8, kleur = "#fff", dik = 600, lijn = "center", breed } = {}) {
    const { c } = this;
    c.fillStyle = kleur;
    c.font = `${dik} ${maat}px Overpass, "Helvetica Neue", Arial, sans-serif`;
    c.textAlign = lijn;
    c.textBaseline = "alphabetic";
    if (breed) c.fillText(woorden, x, y, breed);
    else c.fillText(woorden, x, y);
  }

  /** Een paar losse bakstenen, genoeg om er metselwerk in te zien. */
  stenen(x, y, w, h, r, kleur = "rgba(255,255,255,0.13)", aantal = (w * h) / 130) {
    const { c } = this;
    c.fillStyle = kleur;
    for (let i = 0; i < aantal; i++) {
      const rij = Math.floor((r() * h) / 4);
      const kolom = Math.floor((r() * (w - 8)) / 7);
      c.fillRect(x + 1 + kolom * 7 + (rij % 2) * 3.5, y + rij * 4, 5.6, 2.6);
    }
  }

  /**
   * Raam met kozijn en roeden. 's Avonds gaat er licht in branden (dat doet beeld.js).
   * Teken je er straks nog iets voor (een auto, een vlag, platen in de etalage)? Zet dan `ervoor: true`, anders
   * valt het licht 's avonds over dat ding heen.
   */
  raam(x, y, w, h, { kolommen = 2, rijen = 2, boog = 0, kozijn = "#f5f0e4", luik = null, glas = "#54707c", inhoud = null, ervoor = false } = {}) {
    if (luik) {
      for (const lx of [x - w * 0.62 - 1.6, x + w + 1.6]) {
        this.blok(luik, lx, y, w * 0.62, h, { diep: 0.7 });
        // zandloper, zoals op echte luiken
        const { c } = this;
        c.fillStyle = "rgba(255,255,255,0.85)";
        c.beginPath();
        c.moveTo(lx + 1, y + 2);
        c.lineTo(lx + w * 0.62 - 1, y + 2);
        c.lineTo(lx + 1, y + h - 2);
        c.lineTo(lx + w * 0.62 - 1, y + h - 2);
        c.closePath();
        c.fill();
      }
    }
    const k = 1.5;
    const vormVan = (m) => (c) => {
      if (boog) {
        c.moveTo(x - m, y + h + m);
        c.lineTo(x - m, y + boog);
        c.quadraticCurveTo(x - m, y - m, x + w / 2, y - m);
        c.quadraticCurveTo(x + w + m, y - m, x + w + m, y + boog);
        c.lineTo(x + w + m, y + h + m);
        c.closePath();
      } else c.rect(x - m, y - m, w + 2 * m, h + 2 * m);
    };
    this.vorm(kozijn, vormVan(k), { diep: 0.6 });
    const { c } = this;
    c.beginPath();
    vormVan(0)(c);
    c.fillStyle = glas;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = "rgba(255,255,255,0.16)";
    c.beginPath();
    c.moveTo(x, y + h * 0.75);
    c.lineTo(x + w * 0.75, y);
    c.lineTo(x, y);
    c.fill();
    c.restore();
    const raam = { x, y, w, h, kolommen, rijen, boog, kozijn, inhoud, matrix: this.scheefstand(), zaad: Math.abs(Math.sin(x * 12.98 + y * 78.23) * 43758.5) % 1 };
    this.vel.ramen.push(raam);
    raamInhoud(c, raam);
    this.roeden(c, x, y, w, h, kolommen, rijen, kozijn);
    if (ervoor) this.onthoud(raam);
  }

  /**
   * Onthoudt hoe een raam er nu uitziet. Wat er daarna nog overheen wordt getekend staat er dus voor, en dat blijft
   * 's avonds ook voor het licht staan. `raam` doet dit met `ervoor: true`; bij een los verlicht vlak roep je het zelf aan.
   */
  onthoud(raam) {
    const { x, y, w, h } = raam;
    const { c, vel } = this;
    raam.erachter = true;
    if (!vel.zoals) {
      const doek = document.createElement("canvas");
      doek.width = vel.basis.width;
      doek.height = vel.basis.height;
      vel.zoals = { doek, c: doek.getContext("2d"), vakken: [] };
    }
    const m = c.getTransform();
    const hoeken = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
    const [xs, ys] = [hoeken.map((q) => q[0]), hoeken.map((q) => q[1])];
    const links = Math.max(0, Math.floor(Math.min(...xs)));
    const boven = Math.max(0, Math.floor(Math.min(...ys)));
    const breed = Math.min(vel.basis.width, Math.ceil(Math.max(...xs))) - links;
    const hoog = Math.min(vel.basis.height, Math.ceil(Math.max(...ys))) - boven;
    if (breed < 1 || hoog < 1) return;
    vel.zoals.c.clearRect(links, boven, breed, hoog);
    vel.zoals.c.drawImage(vel.basis, links, boven, breed, hoog, links, boven, breed, hoog);
    vel.zoals.vakken.push([links, boven, breed, hoog]);
  }

  /** Staat dit deel gedraaid op het vel (zoals een scheve toren)? Dan moet het lamplicht straks mee. */
  scheefstand() {
    const [nu, begin] = [this.c.getTransform(), this.begin];
    if (["a", "b", "c", "d", "e", "f"].every((k) => Math.abs(nu[k] - begin[k]) < 1e-3)) return null;
    return begin.inverse().multiply(nu);
  }

  roeden(c, x, y, w, h, kolommen, rijen, kleur) {
    c.fillStyle = kleur;
    for (let i = 1; i < kolommen; i++) c.fillRect(x + (w * i) / kolommen - 0.45, y, 0.9, h);
    for (let i = 1; i < rijen; i++) c.fillRect(x, y + (h * i) / rijen - 0.45, w, 0.9);
  }

  /** Sneeuw die op een rand blijft liggen. Alleen te zien als er echt sneeuw ligt. */
  sneeuw(punten, dikte = 4.5) {
    const c = this.sneeuwC;
    const r = toeval(punten.join());
    c.save();
    c.setTransform(this.c.getTransform());
    c.shadowColor = "rgba(40, 50, 90, 0.35)";
    c.shadowBlur = 1.6 * this.res;
    c.shadowOffsetY = 0.8 * this.res;
    c.fillStyle = "#f6f8fd";
    c.beginPath();
    for (let i = 0; i < punten.length - 1; i++) {
      const [x1, y1] = punten[i];
      const [x2, y2] = punten[i + 1];
      const stappen = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 1.3));
      for (let s = 0; s <= stappen; s++) {
        const straal = dikte * (0.4 + 0.12 * Math.sin(s * 0.55 + punten[0][0]) + r() * 0.08);
        const [x, y] = [tussen(x1, x2, s / stappen), tussen(y1, y2, s / stappen) - dikte * 0.16];
        c.moveTo(x + straal, y);
        c.arc(x, y, straal, 0, 7);
      }
    }
    c.fill();
    c.restore();
  }
}

/**
 * Wat er achter het raam staat. Overdag in kleur, 's avonds als schaduw voor het licht.
 * De twee dezelfde vazen in de vensterbank mogen in Nederland niet ontbreken.
 */
export function raamInhoud(c, r, donker = false) {
  if (!r.inhoud) return;
  const k = (kleur) => (donker ? meng(kleur, "#5a2f12", 0.62) : kleur);
  const { x, y, w, h } = r;
  const vloer = y + h;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  if (r.inhoud === "gordijn") {
    c.fillStyle = k(r.zaad < 0.5 ? "#d8c7ab" : "#b9766a");
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w * 0.36, y);
    c.quadraticCurveTo(x + w * 0.3, y + h * 0.6, x + w * 0.14, vloer);
    c.lineTo(x, vloer);
    c.moveTo(x + w, y);
    c.lineTo(x + w * 0.64, y);
    c.quadraticCurveTo(x + w * 0.7, y + h * 0.6, x + w * 0.86, vloer);
    c.lineTo(x + w, vloer);
    c.fill();
  } else if (r.inhoud === "vitrage") {
    c.fillStyle = donker ? "rgba(255, 250, 235, 0.5)" : "rgba(250, 247, 238, 0.72)";
    c.fillRect(x, y + h * 0.46, w, h);
  } else if (r.inhoud === "vazen") {
    for (const vx of [x + w * 0.27, x + w * 0.73]) {
      c.fillStyle = k("#e9e2d2");
      c.beginPath();
      c.ellipse(vx, vloer - h * 0.12, w * 0.11, h * 0.13, 0, 0, 7);
      c.fill();
      c.strokeStyle = k("#6f8f58");
      c.lineWidth = 0.7;
      c.beginPath();
      for (const d of [-1.6, 0, 1.6]) c.moveTo(vx, vloer - h * 0.22), c.lineTo(vx + d, vloer - h * 0.44);
      c.stroke();
    }
  } else if (r.inhoud === "plant") {
    c.fillStyle = k("#b5623c");
    c.fillRect(x + w * 0.36, vloer - h * 0.2, w * 0.3, h * 0.2);
    c.fillStyle = k("#4f7f4c");
    for (const [d, e, s] of [[-0.18, 0.36, 0.13], [0.16, 0.34, 0.13], [0, 0.46, 0.15]]) {
      c.beginPath();
      c.ellipse(x + w * (0.51 + d), vloer - h * e, w * s, h * 0.13, d * 3, 0, 7);
      c.fill();
    }
  } else if (r.inhoud === "kat") {
    c.fillStyle = k("#2d2622");
    c.beginPath();
    c.ellipse(x + w * 0.56, vloer - h * 0.13, w * 0.2, h * 0.16, 0, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(x + w * 0.44, vloer - h * 0.31, w * 0.125, 0, 7);
    c.moveTo(x + w * 0.33, vloer - h * 0.33);
    c.lineTo(x + w * 0.34, vloer - h * 0.45);
    c.lineTo(x + w * 0.43, vloer - h * 0.38);
    c.moveTo(x + w * 0.46, vloer - h * 0.38);
    c.lineTo(x + w * 0.55, vloer - h * 0.45);
    c.lineTo(x + w * 0.56, vloer - h * 0.33);
    c.fill();
  }
  c.restore();
}

/**
 * Waar staat er iets voor een raam? Vergelijkt elk raam met hoe het was vlak nadat het getekend werd.
 * Geeft een masker terug (dekkend waar iets ervoor staat), of null als alle ramen vrij zijn.
 */
function watErvoorStaat(vel, c) {
  const { doek, c: zoalsC, vakken } = vel.zoals;
  const links = Math.min(...vakken.map((v) => v[0]));
  const boven = Math.min(...vakken.map((v) => v[1]));
  const breed = Math.max(...vakken.map((v) => v[0] + v[2])) - links;
  const hoog = Math.max(...vakken.map((v) => v[1] + v[3])) - boven;
  const nu = c.getImageData(links, boven, breed, hoog).data;
  const beeld = zoalsC.getImageData(links, boven, breed, hoog);
  const toen = beeld.data;
  let aantal = 0;
  for (let i = 0; i < toen.length; i += 4) {
    const anders = toen[i + 3] ? Math.abs(nu[i] - toen[i]) + Math.abs(nu[i + 1] - toen[i + 1]) + Math.abs(nu[i + 2] - toen[i + 2]) : 0;
    const dekt = klem((anders - 12) / 22);
    if (dekt > 0.5) aantal++;
    toen[i + 3] = dekt * 255;
  }
  if (aantal < 8) return null;
  zoalsC.clearRect(0, 0, doek.width, doek.height);
  zoalsC.putImageData(beeld, links, boven);
  return doek;
}

/**
 * 's Avonds het licht aan in een kamer waar je zo in kijkt. Anders dan bij een raam blijven de kleuren binnen goed.
 * `uur` telt na middernacht door (zie beeld.js): na half twee gaat het licht uit, om zeven uur weer aan.
 */
export function kamerlicht(c, punten, nacht, uur, kleur = "#94803c") {
  if (nacht < 0.08 || (uur > 25.5 && uur < 31)) return;
  c.save();
  c.beginPath();
  punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.globalCompositeOperation = "color-dodge";
  c.globalAlpha = klem(nacht * 1.3) * 0.62;
  c.fillStyle = kleur;
  c.fill();
  c.restore();
}

const MARGE = 9;

/** Maak een vel van `w` breed en `h` hoog (plus `onder` onder de grond) en teken erop. */
export function maakVel(w, h, teken, { onder = 10, res = 2, korrel = 1 } = {}) {
  const breed = Math.ceil((w + MARGE * 2) * res);
  const hoog = Math.ceil((h + onder + MARGE) * res);
  const nieuw = () => {
    const doek = document.createElement("canvas");
    doek.width = breed;
    doek.height = hoog;
    const c = doek.getContext("2d");
    c.scale(res, res);
    c.translate(MARGE, h + MARGE);
    return [doek, c];
  };
  const [basis, c] = nieuw();
  const [sneeuw, sneeuwC] = nieuw();
  const vel = { w, h, onder, res, basis, sneeuw, ramen: [], kleurSleutel: null, gekleurd: null };
  teken(new Papier(c, sneeuwC, res, vel), c);
  vel.masker = vel.zoals ? watErvoorStaat(vel, c) : null;
  vel.zoals = null;
  // Eerst het licht in de ramen waar iets voor staat, dan dat ding zelf (null), dan de rest
  if (vel.masker) vel.lichten = [...vel.ramen.filter((r) => r.erachter), null, ...vel.ramen.filter((r) => !r.erachter)];

  // Papierstructuur en een zweem licht van linksboven over het hele vel
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = c.createPattern(papierKorrel(), "repeat");
  // `korrel` groter maken voor dingen die bewegen: heel fijne spikkels gaan dan flikkeren
  const k = (res / 2) * korrel;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillRect(0, 0, breed / k, hoog / k);
  return vel;
}

/** Het vel in het licht van nu: `lagen` is een lijst [kleur, sterkte] die eroverheen gaat. */
export function kleurVel(vel, sleutel, lagen, sneeuwdek) {
  if (vel.kleurSleutel === sleutel) return vel.gekleurd;
  const { basis } = vel;
  if (!vel.gekleurd) {
    vel.gekleurd = document.createElement("canvas");
    vel.gekleurd.width = basis.width;
    vel.gekleurd.height = basis.height;
  }
  const c = vel.gekleurd.getContext("2d");
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.clearRect(0, 0, basis.width, basis.height);
  c.drawImage(basis, 0, 0);
  if (sneeuwdek > 0) {
    c.globalAlpha = klem(sneeuwdek);
    c.drawImage(vel.sneeuw, 0, 0);
  }
  c.globalCompositeOperation = "source-atop";
  for (const [kleur, sterkte] of lagen) {
    c.globalAlpha = sterkte;
    c.fillStyle = kleur;
    c.fillRect(0, 0, basis.width, basis.height);
  }
  vel.kleurSleutel = sleutel;
  if (vel.masker) {
    // Alleen wat er voor een raam staat, om over het licht heen te leggen
    vel.ervoor ||= Object.assign(document.createElement("canvas"), { width: basis.width, height: basis.height });
    const v = vel.ervoor.getContext("2d");
    v.globalCompositeOperation = "copy";
    v.drawImage(vel.masker, 0, 0);
    v.globalCompositeOperation = "source-in";
    v.drawImage(vel.gekleurd, 0, 0);
  }
  return vel.gekleurd;
}

/** Zet een vel neer met zijn voet op (x, y), in dorpsmaten. */
export function zetVel(c, vel, doek, x, y) {
  c.drawImage(doek, x - MARGE, y - vel.h - MARGE, doek.width / vel.res, doek.height / vel.res);
}
