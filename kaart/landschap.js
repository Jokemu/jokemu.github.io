// Het tekenwerk van de kaart: land, zee en alles wat er op een oude kaart hoort.
// Kleuren komen uit kaart.css (--k-...), zodat ze in licht en donker kloppen.

/** Toeval dat voor dezelfde tekst altijd hetzelfde uitkomt. */
export function toeval(zaadje) {
  let h = 1779033703;
  for (const teken of String(zaadje)) { h = Math.imul(h ^ teken.codePointAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Een speld: rood voor wat nog komt, groen met een vinkje voor wat geweest is. */
export const speld = (klaar) => `<svg class="speld" viewBox="0 0 30 40" aria-hidden="true"><ellipse cx="15" cy="38.5" rx="6" ry="1.5" style="fill:var(--k-lijn)" opacity=".28"/><path d="M15 38C15 38 2.5 23 2.5 13.8A12.5 12.5 0 0 1 27.5 13.8C27.5 23 15 38 15 38Z" style="fill:var(--k-speld${klaar ? "-bezocht" : ""});stroke:var(--k-speld-rand)" stroke-width="1.3"/>${klaar ? `<path d="M9.6 14.2l3.8 3.8 7-8" fill="none" style="stroke:var(--k-speld-wit)" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle cx="15" cy="13.8" r="4.7" style="fill:var(--k-speld-wit)"/>`}</svg>`;

// ---------------------------------------------------------------------------
// Vormen
// ---------------------------------------------------------------------------

const f = (n) => n.toFixed(1);
/** Vloeiende gesloten vorm door een rij punten. */
export function rond(punten) {
  const n = punten.length;
  let d = `M${f(punten[0][0])} ${f(punten[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [punten[(i - 1 + n) % n], punten[i], punten[(i + 1) % n], punten[(i + 2) % n]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
}

/** Een eiland om een rechthoek heen, met een grillige kust. */
export function eilandVorm(x, y, b, h, zaad, ruw = 7) {
  const r = toeval(zaad);
  const punten = [];
  const n = Math.max(12, Math.round((b + h) / 26));
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const k = 1 / (Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4) ** (1 / 3.4);
    const uit = (r() - 0.5) * 2 * ruw;
    punten.push([x + b / 2 + c * k * (b / 2 + uit), y + h / 2 + s * k * (h / 2 + uit)]);
  }
  return rond(punten);
}

/** Land met ringen in het water en een donkere rand langs de kust. */
export function land(paden, id, maat = 1) {
  const d = paden.join("");
  const ring = (w, kleur, o) => `<path d="${d}" fill="none" style="stroke:var(--k-${kleur})" stroke-width="${w * maat}" opacity="${o}"/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>
    <g stroke-linejoin="round">${ring(38, "zee-licht", 0.55)}${ring(29, "zeelijn", 0.2)}${ring(26.6, "zee-licht", 1)}${ring(17, "zeelijn", 0.36)}${ring(14.8, "zee-licht", 1)}</g>
    <path d="${d}" style="fill:var(--k-land)"/>
    <g clip-path="url(#${id})">${ring(20, "land-rand", 0.42)}${ring(8, "land-rand", 0.6)}</g>
    <path d="${d}" fill="none" style="stroke:var(--k-lijn)" stroke-width="${1.5 * maat}" stroke-linejoin="round"/>`;
}

export const boom = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" stroke-width="1" style="stroke:var(--k-lijn)"><path d="M0 0V-7" stroke-width="1.6"/><path d="M0 -21C6 -21 8 -15 7 -11C6 -6 -6 -6 -7 -11C-8 -15 -6 -21 0 -21Z" style="fill:var(--k-bos)"/><path d="M2 -20C7 -18 8 -13 6.6 -10.5C5 -7 0 -6.8 -1 -7.4C4 -9 5 -15 2 -20Z" style="fill:var(--k-bos-donker)" stroke="none"/></g>`;
export const spar = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" stroke-width="1" stroke-linejoin="round" style="stroke:var(--k-lijn)"><path d="M0 0V-5" stroke-width="1.6"/><path d="M-7 -4L0 -14L7 -4ZM-5.5 -11L0 -20L5.5 -11ZM-4 -17L0 -26L4 -17Z" style="fill:var(--k-bos-donker)"/></g>`;
export const berg = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round" style="stroke:var(--k-lijn)"><path d="M-17 0L-3 -26L2 -20L6 -24L19 0Z" style="fill:var(--k-berg)"/><path d="M-3 -26L2 -20L6 -24L19 0H4L-1 -10L1 -15Z" style="fill:var(--k-berg-schaduw)" stroke="none"/><path d="M-17 0L-3 -26L2 -20L6 -24L19 0" fill="none"/></g>`;
export const heuvel = (x, y) => `<path d="M${f(x)} ${f(y)}q9 -10 18 0M${f(x + 13)} ${f(y - 3)}q7 -7 14 1" fill="none" style="stroke:var(--k-lijn)" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>`;
export const golf = (x, y, s = 1) => `<path class="water" d="M${f(x)} ${f(y)}q${4 * s} ${-3.6 * s} ${8 * s} 0t${8 * s} 0 ${8 * s} 0" stroke-width="1.3" opacity=".7"/>`;
export const boot = (x, y, s = 1, om = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s * om} ${s})" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" style="stroke:var(--k-lijn)"><path d="M0 -4V-34" fill="none"/><path d="M2 -32C14 -24 17 -14 16 -8H2Z" style="fill:var(--k-berg)"/><path d="M-2 -28C-9 -22 -12 -14 -12 -8H-2Z" style="fill:var(--k-land)"/><path d="M-17 -4H19C17 3 12 6 6 6H-8C-13 6 -16 2 -17 -4Z" style="fill:var(--k-speld)"/><path class="water" d="M-24 9q5 -4 10 0t10 0 10 0 10 0 10 0"/></g>`;
export const kompas = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" style="stroke:var(--k-lijn)" stroke-linejoin="round"><circle r="22" fill="none" stroke-width="1"/><circle r="18" fill="none" stroke-width=".6"/><path d="M0 -30L5 -5L30 0L5 5L0 30L-5 5L-30 0L-5 -5Z" style="fill:var(--k-berg)" stroke-width="1"/><path d="M0 -30V0L-5 -5ZM30 0H0L5 -5ZM0 30V0L5 5ZM-30 0H0L-5 5Z" style="fill:var(--k-lijn)" stroke="none"/><path d="M0 -30L5 -5L0 0L-5 -5Z" style="fill:var(--k-speld)" stroke="none"/></g>`;

export const palm = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" style="stroke:var(--k-lijn)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0C-1 -9 1 -17 5 -24" fill="none" stroke-width="2.2"/><g style="fill:var(--k-bos)"><path d="M5 -24C-1 -30 -9 -28 -12 -21C-6 -24 0 -24 5 -24Z"/><path d="M5 -24C10 -31 19 -29 21 -22C15 -25 10 -24 5 -24Z"/><path d="M5 -24C2 -33 7 -37 13 -36C9 -32 8 -28 5 -24Z"/><path d="M5 -24C-2 -23 -6 -18 -6 -12C-2 -17 2 -20 5 -24Z"/><path d="M5 -24C12 -23 15 -17 14 -12C11 -17 8 -20 5 -24Z"/></g></g>`;
export const cipres = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" style="stroke:var(--k-lijn)" stroke-width="1"><path d="M0 0V-5" stroke-width="1.8"/><path d="M0 -36C5 -24 6 -10 3 -4H-3C-6 -10 -5 -24 0 -36Z" style="fill:var(--k-bos-donker)"/></g>`;
export const bloesem = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" style="stroke:var(--k-lijn)" stroke-width="1"><path d="M0 0C0 -5 -1 -8 -3 -11M0 -5C2 -8 4 -9 6 -11" fill="none" stroke-width="1.8" stroke-linecap="round"/><path d="M-9 -10C-14 -13 -10 -21 -4 -19C-2 -26 8 -25 8 -18C15 -18 15 -9 8 -9C4 -6 -4 -6 -9 -10Z" style="fill:var(--k-bloesem)"/></g>`;
export const vuurberg = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" style="stroke:var(--k-lijn)" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"><path d="M-46 0C-26 -12 -16 -30 -8 -46H8C16 -30 26 -12 46 0Z" style="fill:var(--k-berg-schaduw)"/><path d="M-8 -46H8C11 -40 14 -34 17 -29L11 -32L7 -25L1 -33L-5 -25L-10 -32L-17 -29C-14 -34 -11 -40 -8 -46Z" style="fill:var(--k-sneeuw)"/></g>`;
export const meer = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><path d="M-24 -2C-22 -12 -6 -12 4 -10C16 -13 27 -6 24 2C22 11 6 9 -4 10C-16 12 -27 7 -24 -2Z" style="fill:var(--k-zee-licht);stroke:var(--k-lijn)" stroke-width="1.1"/><path class="water" d="M-12 -1q4 -3.5 8 0t8 0M-2 5q4 -3.5 8 0" stroke-width="1.1"/></g>`;
export const slang = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" fill="none" stroke-linecap="round"><g style="stroke:var(--k-lijn)" stroke-width="11"><path d="M-30 8C-37 -8 -33 -22 -20 -23M-14 9C-10 -12 8 -12 12 9M22 9C25 -5 36 -5 39 9"/></g><g style="stroke:var(--k-bos)" stroke-width="8.6"><path d="M-30 8C-37 -8 -33 -22 -20 -23M-14 9C-10 -12 8 -12 12 9M22 9C25 -5 36 -5 39 9"/></g><path d="M-23 -29C-13 -31 -5 -26 -2 -21C-8 -17 -16 -17 -23 -19Z" style="fill:var(--k-bos);stroke:var(--k-lijn)" stroke-width="1.2" stroke-linejoin="round"/><circle cx="-15" cy="-25" r="1.3" style="fill:var(--k-lijn)"/><path d="M-44 9H52V17H-44Z" style="fill:var(--k-zee)"/><path class="water" d="M-44 10q5 -4 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0" stroke-width="1.3"/></g>`;

/** Wat er op het eiland van een verre reis groeit. */
export function streek(naam, x, y, b) {
  const n = naam.toLowerCase();
  const [l, r] = [x - b * 0.27, x + b * 0.28];
  if (/japan/.test(n)) return vuurberg(l - 1, y + 2, 0.82) + bloesem(r - 12, y - 7, 1) + bloesem(r + 10, y + 3, 1.15);
  if (/noorwegen|ijsland|zweden/.test(n)) return berg(l - 12, y - 3, 1) + berg(l + 12, y + 3, 1.25) + spar(r - 14, y - 4, 1.1) + spar(r + 6, y - 8, 1) + spar(r + 14, y + 3, 1.2);
  if (/itali|spanje|griek|frankrijk/.test(n)) return heuvel(l - 14, y + 2) + cipres(l - 4, y - 2, 0.95) + cipres(l + 12, y + 4, 1.1) + cipres(r - 10, y - 1, 1) + boom(r + 12, y + 4, 1.15);
  return palm(l, y + 2, 1.1) + palm(r, y + 2, 1.2);
}
