// Waar elke tegel ligt, en hoe groot hij is. Alleen het rekenwerk; slepen en het balkje onderin staan in indelen.js.
//
// Het raster heeft op een telefoon 2 kolommen en op een computer 4. Een rij is een derde van een gewone tegel, dus een
// tegel is 1 rij (laag), 3 rijen (gewoon) of 6 rijen (hoog). Een indeling is een rijtje tegels op volgorde:
//   [{ id: "klussen", b: 2, h: 3 }, …]        in de database als ["klussen 2 3", …]
// Elke tegel komt op de eerste plek waar hij past, dus er vallen vanzelf zo min mogelijk gaten.

export const HOOGTES = [1, 3, 6];
const KOLOMMEN = { telefoon: 2, computer: 4 };
const breedScherm = matchMedia("(min-width: 1000px)");

/** Telefoon en computer hebben allebei hun eigen indeling. */
export const vormNu = () => (breedScherm.matches ? "computer" : "telefoon");
export const kolommen = (vorm = vormNu()) => KOLOMMEN[vorm];
/** Roept `doe` aan als je van een smal naar een breed scherm gaat, of terug. */
export function bijVorm(doe) {
  let was = vormNu();
  breedScherm.addEventListener("change", () => was !== vormNu() && ((was = vormNu()), doe()));
}

export const isLijst = (id) => id.startsWith("lijst:");

// ---------------------------------------------------------------------------
// Zo ligt het als je niks hebt veranderd
// ---------------------------------------------------------------------------

const VOLGORDE = {
  telefoon: ["klussen", "lijst:", "logboek", "lijstjes", "kaart", "bord", "kip", "quotes", "*", "dorp"],
  computer: ["klussen", "kaart", "kip", "logboek", "bord", "lijstjes", "quotes", "lijst:", "*", "dorp"],
};
const MAAT = {
  telefoon: { klussen: [2, 3], logboek: [2, 1], lijstjes: [2, 1], dorp: [2, 3] },
  computer: { klussen: [2, 3], dorp: [4, 3] },
};

/** De standaard voor de tegels die er zijn. Komt een rij niet vol, dan worden er een paar groter. */
export function standaard(ids, vorm = vormNu()) {
  const soort = (id) => (isLijst(id) ? "lijst:" : VOLGORDE[vorm].includes(id) ? id : "*");
  const rijen = VOLGORDE[vorm]
    .flatMap((s) => ids.filter((id) => soort(id) === s))
    .map((id) => ({ id, b: MAAT[vorm][id]?.[0] || 1, h: MAAT[vorm][id]?.[1] || 3 }));
  const vakjes = rijen.reduce((som, t) => som + (t.h === 3 ? t.b : 0), 0);
  let over = (KOLOMMEN[vorm] - (vakjes % KOLOMMEN[vorm])) % KOLOMMEN[vorm];
  const maak = (id, maat) => {
    const t = rijen.find((r) => r.id === id);
    if (!t || !over) return;
    Object.assign(t, maat);
    over--;
  };
  const lijsten = rijen.filter((t) => isLijst(t.id)).map((t) => t.id);
  if (over % 2 && vorm === "computer") maak("kaart", { h: 6 });
  for (const id of [...lijsten.reverse(), "quotes", "kip"]) maak(id, { b: 2 });
  return rijen;
}

// ---------------------------------------------------------------------------
// Bewaren en teruglezen
// ---------------------------------------------------------------------------

export const alsTekst = (rijen) => rijen.map((t) => `${t.id} ${t.b} ${t.h}`);

/** Alleen wat klopt; de rest telt niet mee. */
export function schoneIndeling(ruw) {
  const uit = {};
  for (const vorm of Object.keys(KOLOMMEN)) {
    if (!Array.isArray(ruw?.[vorm])) continue;
    const goed = ruw[vorm].filter((r) => /^[\w:-]{1,60} [1-4] [136]$/.test(r));
    if (goed.length) uit[vorm] = [...new Map(goed.map((r) => [r.split(" ")[0], r])).values()].slice(0, 60);
  }
  return uit;
}

/** De bewaarde indeling voor de tegels die er nu zijn. Wat er sindsdien bij kwam gaat naar zijn standaardplek. */
export function indelingVan(ids, bewaard, vorm = vormNu()) {
  const basis = standaard(ids, vorm);
  if (!bewaard?.length) return basis;
  const rijen = bewaard
    .map((r) => r.split(" "))
    .filter(([id]) => ids.includes(id))
    .map(([id, b, h]) => ({ id, b: Math.min(+b, KOLOMMEN[vorm]), h: +h }));
  basis.forEach((t, i) => {
    if (rijen.some((r) => r.id === t.id)) return;
    const ervoor = basis.slice(0, i).findLast((v) => rijen.some((r) => r.id === v.id));
    rijen.splice(ervoor ? rijen.findIndex((r) => r.id === ervoor.id) + 1 : 0, 0, isLijst(t.id) ? { ...t, b: 1 } : t);
  });
  return rijen;
}

// ---------------------------------------------------------------------------
// Neerleggen
// ---------------------------------------------------------------------------

/** Geeft per tegel { x, y, b, h } in vakjes. */
export function leg(rijen, vorm = vormNu()) {
  const breed = KOLOMMEN[vorm];
  const bezet = new Set();
  const plekken = new Map();
  for (const { id, b, h } of rijen) {
    zoek: for (let y = 0; ; y++) {
      for (let x = 0; x + b <= breed; x++) {
        let vrij = true;
        for (let i = 0; i < b * h && vrij; i++) vrij = !bezet.has((y + Math.floor(i / b)) * breed + x + (i % b));
        if (!vrij) continue;
        for (let i = 0; i < b * h; i++) bezet.add((y + Math.floor(i / b)) * breed + x + (i % b));
        plekken.set(id, { x, y, b, h });
        break zoek;
      }
    }
  }
  return plekken;
}

/**
 * De volgorde waarbij `tegel` het dichtst bij (mx, my) komt te liggen: het midden, gemeten in vakjes. `afstand(dx, dy)`
 * zegt hoe ver dat op het scherm is. Kan het op meer manieren, dan die waarbij de rest het meest blijft liggen.
 */
export function dichtstbij(rijen, tegel, mx, my, afstand, vorm = vormNu()) {
  const rest = rijen.filter((t) => t.id !== tegel.id);
  const eerst = leg(rijen, vorm);
  let beste = null;
  for (let i = 0; i <= rest.length; i++) {
    const kans = [...rest.slice(0, i), tegel, ...rest.slice(i)];
    const plekken = leg(kans, vorm);
    const p = plekken.get(tegel.id);
    const ver = Math.round(afstand(p.x + p.b / 2 - mx, p.y + p.h / 2 - my));
    let schuift = 0;
    for (const { id } of rest) schuift += Math.abs(plekken.get(id).x - eerst.get(id).x) * 3 + Math.abs(plekken.get(id).y - eerst.get(id).y);
    if (!beste || ver < beste.ver || (ver === beste.ver && schuift < beste.schuift)) beste = { ver, schuift, rijen: kans };
  }
  return beste.rijen;
}

/** Zet de tegels in `vak` op hun plek. Met `volgorde` staan ze daarna ook in de code zo, voor wie met Tab door de pagina gaat. */
export function zetNeer(vak, rijen, { volgorde = true } = {}) {
  const plekken = leg(rijen);
  const breed = kolommen();
  const tegels = new Map([...vak.children].filter((t) => t.dataset.tegel).map((t) => [t.dataset.tegel, t]));
  for (const [id, p] of plekken) {
    const t = tegels.get(id);
    if (!t) continue; // net weggehaald
    t.style.gridArea = `${p.y + 1} / ${p.x + 1} / span ${p.h} / span ${p.b}`;
    // Aan de rechterkant kun je alleen naar links groter maken
    t.classList.toggle("aan-rechts", p.x > 0 && p.x + p.b === breed);
    t.classList.toggle("hele-breedte", p.b === breed);
  }
  if (volgorde) {
    [...plekken].filter(([id]) => tegels.has(id)).sort(([, a], [, b]) => a.y - b.y || a.x - b.x).forEach(([id], i) => {
      if (vak.children[i] !== tegels.get(id)) vak.insertBefore(tegels.get(id), vak.children[i]);
    });
  }
  return plekken;
}
