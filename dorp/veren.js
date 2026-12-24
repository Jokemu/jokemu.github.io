// De 924 die op verjaardagen op de maat staat te veren: rustig op 19 januari, wild op 23 juni.
// Er zit geen geluid bij.

const BPM = { pop: 118, techno: 145 };
const MATEN = 16; // na zoveel maten begint hij weer vooraan
const STIL = [13, 14, 15]; // techno: hier trilt hij alleen, en daarna begint het springen weer

/** In welke tel we zitten. `t` is in milliseconden. */
export const telVan = (soort, t) => (t / 60000) * BPM[soort];

/**
 * Hoe de auto erbij hangt op deze tel: `y` omhoog, `draai` van neus naar kont, `wiel` als hij helemaal
 * van de grond komt, en `plat` voor de klap als hij neerkomt.
 */
export function veerstand(soort, tel) {
  const f = tel - Math.floor(tel);
  if (soort === "pop") return { y: -2.9 * Math.abs(Math.sin(Math.PI * f)), draai: 0.014 * Math.sin(Math.PI * tel), wiel: 0, plat: 1 };
  const maat = Math.floor(tel / 4) % MATEN;
  if (STIL.includes(maat)) {
    // spanning opbouwen: steeds sneller trillen
    const op = (maat - STIL[0] + (tel % 4) / 4) / STIL.length;
    return { y: -0.8 - Math.abs(Math.sin(tel * Math.PI * (2 + Math.floor(op * 3) * 2))) * (0.8 + op * 2), draai: 0.006 * Math.sin(tel * 25), wiel: 0, plat: 1 };
  }
  const sprong = 4 * f * (1 - f);
  const hoog = Math.floor(tel) % 4 === 3 || (maat === 0 && tel % 4 < 1); // elke vierde tel van de grond
  return { y: -7.4 * sprong, draai: 0.055 * Math.sin(Math.PI * tel), wiel: hoog ? -7 * sprong : 0, plat: 1 - 0.07 * Math.exp(-f * 9) };
}
