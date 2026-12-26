// De ronde teller uit het dashboard van de 924, voor de inlogpagina en de tegels van de oude versie.

const $ = (id) => document.getElementById(id);

/** Ronde teller zoals in het dashboard van de 924. `naam` maakt de id's uniek (er kunnen er twee op de pagina staan). */
export function wijzerSvg(naam) {
  let streepjes = "";
  for (let i = 0; i <= 20; i++) {
    const hoek = ((135 + 13.5 * i) * Math.PI) / 180;
    const groot = i % 5 === 0;
    const binnen = groot ? 34 : 37;
    const punt = (straal) => [
      (50 + straal * Math.cos(hoek)).toFixed(2),
      (50 + straal * Math.sin(hoek)).toFixed(2),
    ];
    const [x1, y1] = punt(binnen);
    const [x2, y2] = punt(41);
    streepjes += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff"
      stroke-opacity="${groot ? 0.85 : 0.4}" stroke-width="${groot ? 1.6 : 0.9}" stroke-linecap="round" />`;
  }

  return `
    <svg class="wijzer" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="${naam}-rand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5a5d62" />
          <stop offset=".5" stop-color="#1d1e21" />
          <stop offset="1" stop-color="#3a3c40" />
        </linearGradient>
        <radialGradient id="${naam}-plaat" cx="50%" cy="38%" r="65%">
          <stop offset="0" stop-color="#222326" />
          <stop offset="1" stop-color="#060607" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48.5" fill="url(#${naam}-rand)" />
      <circle cx="50" cy="50" r="45" fill="url(#${naam}-plaat)" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2.4"
              stroke-dasharray="141.4 999" transform="rotate(135 50 50)" stroke-linecap="round" />
      <circle class="wijzer-boog" id="${naam}-boog" cx="50" cy="50" r="30" fill="none" stroke="#e0102b"
              stroke-width="2.4" stroke-dasharray="0 999" transform="rotate(135 50 50)" stroke-linecap="round" />
      ${streepjes}
      <text id="${naam}-procent" x="50" y="79" text-anchor="middle"
            style="font: 700 15px Archivo, sans-serif; font-stretch: 112%; fill: #fff">–</text>
      <g class="wijzer-naald" id="${naam}-naald">
        <path d="M47 50 L50 48.6 L86 50 L50 51.4 Z" fill="#ff2a3a" />
      </g>
      <circle cx="50" cy="50" r="5.2" fill="#1b1c1f" stroke="#45484d" stroke-width=".8" />
      <circle cx="50" cy="50" r="1.5" fill="#e0102b" />
    </svg>`;
}

/** Zet de naald en de rode boog van een wijzer op `deel` (0 tot 1). */
export function zetWijzer(naam, deel) {
  $(`${naam}-boog`)?.setAttribute("stroke-dasharray", `${(141.4 * deel).toFixed(1)} 999`);
  const naald = $(`${naam}-naald`);
  if (naald) naald.style.transform = `rotate(${135 + 270 * deel}deg)`;
}
