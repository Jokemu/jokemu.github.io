// Het woord "Lijstjes" in plastic magneetletters, zoals ze op een koelkast hangen. Getekend als dikke ronde lijnen, dus
// er is geen lettertype voor nodig. Ze zijn zo groot als de letters eromheen (magneetletters.css rekent in em).

import { FEL } from "./knipsels.js?v=1";

/** Per letter: hoe breed hij is, de lijnen, en eventueel een punt. De onderkant van de letters ligt op 0. */
const VORMEN = {
  L: [20, "M1-40V-1H20"],
  i: [1, "M1-26V-1", "M1-40h.01"],
  j: [9, "M8-26V5Q8 13-1 13", "M8-40h.01"],
  s: [18, "M17-21C15-28 2-28 2-19.500C2-12 17.500-14.500 17.500-6.500C17.500 1.500 3 1 0-5"],
  t: [15, "M6-38V-8Q6-1 15-1.500M-2-26H15"],
  e: [20, "M0-13.500H20C20-22 16-26.500 10-26.500C4-26.500 0-21 0-13.500C0-5.500 4.500-1 11-1C15-1 18-2.500 19.500-6"],
};
const DIK = 9;
/** [kleur, draai in graden, hoeveel hij te hoog of te laag hangt] */
const HANG = [[0, -5, 0], [1, 4, -2], [2, -3, 1], [3, 6, -1], [4, -5, 1], [5, 3, -1.5], [0, -4, 1], [2, 6, -1]];

/** Donkerder of lichter, voor de rand en de glans van het plastic. */
const meng = (kleur, met, deel) => `color-mix(in oklab, ${kleur}, ${met} ${deel}%)`;

export function magneetLetters(woord) {
  const letters = [...woord].map((letter, i) => {
    const [breed, lijn, punt = ""] = VORMEN[letter];
    const [k, draai, hoog] = HANG[i % HANG.length];
    const kleur = FEL[k];
    const w = breed + DIK + 4;
    const laag = (verf, dik, dx, dy, extra = "") => `<path d="${lijn}${punt}" stroke="${verf}" stroke-width="${dik}" transform="translate(${dx} ${dy})" ${extra}/>`;
    return `<svg viewBox="${-DIK / 2 - 2} -48 ${w} 68" style="--b: ${(w / 68).toFixed(3)}; rotate: ${draai}deg; translate: 0 ${(hoog / 40).toFixed(3)}em">${laag(meng(kleur, "#1c1408", 42), DIK + 0.8, 0.6, 1.1)}${laag(kleur, DIK, 0, 0)}${laag(meng(kleur, "#ffffff", 62), 1.7, -2, -2.1, 'opacity="0.85"')}</svg>`;
  });
  return `<span class="magneetwoord">${woord}</span><span class="magneetletters" aria-hidden="true">${letters.join("")}</span>`;
}
