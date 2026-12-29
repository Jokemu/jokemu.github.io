// Tekening van een Delftsblauw tegeltje. Elke quote krijgt een eigen hoekversiering en een
// klein plaatje in het midden, gekozen op basis van de quote zelf (dus altijd hetzelfde).

const BLAUW = "#1f4e9a";
const BLAUW_LICHT = "#5b82c4";

function hashTekst(tekst) {
  let h = 2166136261;
  for (let i = 0; i < tekst.length; i++) h = Math.imul(h ^ tekst.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Hoekversieringen: getekend voor de hoek linksboven, de andere hoeken zijn gespiegeld.
const HOEKEN = {
  // Klassieke "ossenkop": een kwart bloem met bladeren
  ossenkop: `
    <path d="M0 0 h22 a22 22 0 0 1 -22 22 z" fill="${BLAUW}" />
    <path d="M26 4 c6 2 8 8 4 12 c-2 -4 -4 -8 -4 -12 z M4 26 c2 6 8 8 12 4 c-4 -2 -8 -4 -12 -4 z" fill="${BLAUW_LICHT}" />`,
  // Spin: een gestileerde ster met krullen
  spin: `
    <path d="M0 0 L18 6 L8 8 L6 18 Z" fill="${BLAUW}" />
    <path d="M14 14 q10 -2 14 6 M14 14 q-2 10 6 14" fill="none" stroke="${BLAUW_LICHT}" stroke-width="2" stroke-linecap="round" />`,
  // Lelie: drie blaadjes in de hoek
  lelie: `
    <path d="M0 0 C10 2 16 8 14 16 C8 14 2 10 0 0 Z" fill="${BLAUW}" />
    <path d="M2 2 C14 0 24 2 26 8 C18 10 8 8 2 2 Z M2 2 C0 14 2 24 8 26 C10 18 8 8 2 2 Z" fill="${BLAUW_LICHT}" opacity=".85" />`,
  // Bolletjes: een kwartcirkel van stippen
  bolletjes: `
    <circle cx="0" cy="0" r="12" fill="${BLAUW}" />
    <circle cx="20" cy="4" r="3" fill="${BLAUW_LICHT}" /><circle cx="16" cy="16" r="3" fill="${BLAUW_LICHT}" />
    <circle cx="4" cy="20" r="3" fill="${BLAUW_LICHT}" />`,
};

// Kleine plaatjes boven de quote
const PLAATJES = {
  molen: `
    <g stroke="${BLAUW}" stroke-width="1.6" fill="none" stroke-linecap="round">
      <path d="M-5 14 L-3 -2 L3 -2 L5 14 Z" fill="${BLAUW}" fill-opacity=".15" />
      <path d="M0 -4 L-12 -14 M0 -4 L12 -14 M0 -4 L-11 7 M0 -4 L11 7" />
      <circle cx="0" cy="-4" r="1.6" fill="${BLAUW}" />
    </g>`,
  tulp: `
    <g stroke="${BLAUW}" stroke-width="1.6" fill="none" stroke-linecap="round">
      <path d="M0 14 L0 0" />
      <path d="M0 8 C-6 4 -8 -2 -6 -4 C-3 0 -1 3 0 6" fill="${BLAUW}" fill-opacity=".25" />
      <path d="M-6 -2 C-6 -12 0 -12 0 -6 C0 -12 6 -12 6 -2 C6 2 -6 2 -6 -2 Z" fill="${BLAUW}" fill-opacity=".35" />
    </g>`,
  scheepje: `
    <g stroke="${BLAUW}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-12 6 L12 6 L8 12 L-8 12 Z" fill="${BLAUW}" fill-opacity=".25" />
      <path d="M0 6 L0 -12 M0 -10 L9 2 L0 2 M0 -8 L-7 2 L0 2" />
      <path d="M-14 15 q4 -2 7 0 t7 0 t7 0 t7 0" />
    </g>`,
  vogeltje: `
    <g stroke="${BLAUW}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-10 2 C-6 -6 4 -6 8 -2 L13 -4 L10 1 C8 8 -4 10 -10 2 Z" fill="${BLAUW}" fill-opacity=".2" />
      <circle cx="5" cy="-2" r=".8" fill="${BLAUW}" />
      <path d="M-4 0 C-2 -4 2 -4 3 0" />
    </g>`,
  koffiekan: `
    <g stroke="${BLAUW}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-7 -6 L7 -6 L6 12 L-6 12 Z" fill="${BLAUW}" fill-opacity=".2" />
      <path d="M7 -2 C13 -2 13 6 6 6 M-7 -2 L-12 -6" />
      <path d="M-3 -10 q1 -3 0 -5 M2 -10 q1 -3 0 -5" />
    </g>`,
  klomp: `
    <g stroke="${BLAUW}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-13 6 C-13 -2 -6 -4 0 -4 L4 -8 L10 -8 C14 -8 14 0 12 6 C10 12 -13 12 -13 6 Z" fill="${BLAUW}" fill-opacity=".2" />
      <path d="M-8 4 q4 3 10 0" />
    </g>`,
};

/** Kiest hoek en plaatje voor een quote. */
export function tegelStijl(sleutel) {
  const h = hashTekst(String(sleutel));
  const hoeken = Object.keys(HOEKEN);
  const plaatjes = Object.keys(PLAATJES);
  return { hoek: hoeken[h % hoeken.length], plaatje: plaatjes[(h >>> 4) % plaatjes.length] };
}

/** De achtergrond van het tegeltje (zonder tekst; die staat er in HTML overheen). */
export function tegelSvg({ hoek, plaatje }) {
  const versiering = HOEKEN[hoek];
  return `
  <svg class="tegel-tekening" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="glazuur" cx="35%" cy="25%" r="90%">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset=".6" stop-color="#f7f5ee" />
        <stop offset="1" stop-color="#e9e5d8" />
      </radialGradient>
    </defs>
    <rect width="200" height="200" fill="url(#glazuur)" />
    <rect x="9" y="9" width="182" height="182" fill="none" stroke="${BLAUW}" stroke-width="1.4" opacity=".55" />
    <g transform="translate(9 9)">${versiering}</g>
    <g transform="translate(191 9) scale(-1 1)">${versiering}</g>
    <g transform="translate(9 191) scale(1 -1)">${versiering}</g>
    <g transform="translate(191 191) scale(-1 -1)">${versiering}</g>
    <g class="tegel-plaatje" transform="translate(100 38)">${PLAATJES[plaatje]}</g>
    <ellipse cx="62" cy="40" rx="44" ry="16" fill="#fff" opacity=".35" transform="rotate(-24 62 40)" />
  </svg>`;
}

/** Een klein tegeltje met alleen een plaatje, voor tussen de witte tegels. */
export function figuurSvg(plaatje) {
  const hoekje = `<path d="M5 5h13c-3 5-8 10-13 13Z" fill="${BLAUW}" opacity=".85" />`;
  return `
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" rx="1.5" fill="#f8f7f1" />
    <path d="M0 0h100v100Z" fill="#fff" opacity=".6" />
    ${[0, 90, 180, 270].map((d) => `<g transform="rotate(${d} 50 50)">${hoekje}</g>`).join("")}
    <g transform="translate(50 50) scale(1.75)">${PLAATJES[plaatje]}</g>
  </svg>`;
}
