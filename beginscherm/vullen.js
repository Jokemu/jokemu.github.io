// Een grotere tegel laat meer zien: meer tegeltjes op de wand, meer briefjes op het bord. Hier staat het rekenwerk.

/**
 * Hoeveel er in een vak van `b` bij `h` passen, en hoe groot ze dan zijn. `maat` is de gewone breedte: er komen er pas
 * meer bij als ze allemaal minstens zo breed kunnen. Zijn er minder dan er passen, dan worden ze groter, tot `max`.
 * `vorm` is breedte gedeeld door hoogte.
 */
export function passend({ b, h }, { n, maat, max, kier, vorm = 1 }) {
  const naast = Math.max(1, Math.floor((b + kier) / (maat + kier)));
  const onder = Math.max(1, Math.floor((h + kier) / (maat / vorm + kier)));
  const aantal = Math.min(n, naast * onder);
  let beste = { aantal, kolommen: 1, maat: 0 };
  for (let k = 1; k <= Math.min(aantal, naast); k++) {
    const r = Math.ceil(aantal / k);
    const past = Math.floor(Math.min((b - kier * (k - 1)) / k, ((h - kier * (r - 1)) / r) * vorm, max));
    if (past > beste.maat) beste = { aantal, kolommen: k, maat: past };
  }
  return beste;
}

const volgers = new WeakMap();
const kijker = new ResizeObserver((vakken) => vakken.forEach(({ target }) => volgers.get(target)?.()));
/** Roept `doe` aan als de maat van `vak` verandert, en meteen één keer. */
export function volgMaat(vak, doe) {
  volgers.set(vak, doe);
  kijker.observe(vak);
}
/** De ruimte binnen de rand van `vak`. */
export function ruimte(vak) {
  const s = getComputedStyle(vak);
  return { b: vak.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), h: vak.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) };
}
