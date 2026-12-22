// Tekeningen van de orakelkip: de kip, het ei en de kuikens.
// Elk kuiken wordt opgebouwd uit losse onderdelen, gekozen met een vaste "toevalsgenerator"
// op basis van de week. Zo is elk kuiken anders, maar ziet het er voor jullie allebei hetzelfde uit.

// ---------------------------------------------------------------------------
// Toeval dat steeds hetzelfde uitkomt voor dezelfde tekst
// ---------------------------------------------------------------------------

function hashTekst(tekst) {
  let h = 1779033703 ^ tekst.length;
  for (let i = 0; i < tekst.length; i++) {
    h = Math.imul(h ^ tekst.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

/** Geeft een functie die steeds een "willekeurig" getal tussen 0 en 1 geeft, altijd dezelfde reeks per zaadje. */
export function toeval(zaadje) {
  let a = hashTekst(String(zaadje));
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const kies = (r, lijst) => lijst[Math.floor(r() * lijst.length)];

// ---------------------------------------------------------------------------
// De kip
// ---------------------------------------------------------------------------

export function kipSvg({ boos = false } = {}) {
  return `
  <svg class="kip" viewBox="0 0 320 260" role="img" aria-label="De kip van Ei van de week op haar nest">
    <defs>
      <radialGradient id="kip-veren" cx="58%" cy="35%" r="75%">
        <stop offset="0" stop-color="#fbf4e4" />
        <stop offset=".65" stop-color="#efe1c3" />
        <stop offset="1" stop-color="#d8c29a" />
      </radialGradient>
      <linearGradient id="kip-staart" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e9d8b3" />
        <stop offset="1" stop-color="#c9b083" />
      </linearGradient>
      <linearGradient id="kip-kam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e05a3c" />
        <stop offset="1" stop-color="#a8331f" />
      </linearGradient>
      <radialGradient id="kip-nest" cx="50%" cy="30%" r="70%">
        <stop offset="0" stop-color="#8a6236" />
        <stop offset="1" stop-color="#4a321b" />
      </radialGradient>
    </defs>

    <!-- schaduw en nest -->
    <ellipse cx="135" cy="236" rx="128" ry="16" fill="#000" opacity=".35" />
    <ellipse cx="135" cy="222" rx="122" ry="26" fill="url(#kip-nest)" />
    <g fill="none" stroke-linecap="round">
      <path d="M22 220 C60 206 110 230 160 214 S240 210 252 222" stroke="#c9a061" stroke-width="2.4" />
      <path d="M30 230 C80 218 120 238 170 226 S230 224 246 232" stroke="#a97c43" stroke-width="2" />
      <path d="M40 212 C70 200 100 216 130 206" stroke="#dcb575" stroke-width="1.8" />
      <path d="M150 208 C180 198 220 206 240 214" stroke="#b98a4c" stroke-width="1.8" />
    </g>

    <!-- staartveren -->
    <g class="kip-staart">
      <path d="M86 150 C46 128 28 86 44 54 C56 90 74 112 102 130 Z" fill="url(#kip-staart)" />
      <path d="M90 144 C62 112 58 72 76 46 C82 84 94 108 112 124 Z" fill="#efe0bf" />
      <path d="M98 140 C82 108 88 74 106 56 C106 92 112 112 124 124 Z" fill="url(#kip-staart)" />
    </g>

    <!-- lijf -->
    <g class="kip-lijf">
      <path d="M68 204 C36 190 30 140 62 112 C92 86 150 84 180 102 C210 120 220 160 206 190 C196 210 166 218 128 218 C102 218 82 212 68 204 Z"
            fill="url(#kip-veren)" />
      <g fill="none" stroke="#d9c49c" stroke-width="1.4" stroke-linecap="round" opacity=".8">
        <path d="M78 176 q8 -6 16 0" /><path d="M96 190 q8 -6 16 0" /><path d="M70 156 q8 -6 16 0" />
        <path d="M150 196 q8 -6 16 0" /><path d="M170 180 q8 -6 16 0" />
      </g>
      <!-- vleugel -->
      <path d="M108 142 C134 120 182 124 194 152 C188 178 150 190 120 178 C102 170 98 154 108 142 Z" fill="#ecdcb9" />
      <g fill="none" stroke="#c9b286" stroke-width="1.6" stroke-linecap="round">
        <path d="M124 170 C142 168 164 160 182 150" />
        <path d="M118 158 C138 154 158 146 174 136" />
        <path d="M134 180 C154 178 172 170 188 160" />
      </g>
    </g>

    <!-- kop -->
    <g class="kip-kop">
      <path d="M168 128 C170 108 180 90 196 80 L222 104 C212 118 198 130 190 140 Z" fill="#f4e9d1" />
      <circle cx="206" cy="82" r="31" fill="url(#kip-veren)" />
      <path d="M186 58 C182 40 196 36 200 50 C200 32 216 30 216 48 C220 34 236 38 230 56 C226 62 196 64 186 58 Z" fill="url(#kip-kam)" />
      <path d="M229 99 C234 112 226 120 219 110 C217 104 222 98 229 99 Z" fill="url(#kip-kam)" />
      <path d="M234 80 L258 88 L234 96 Z" fill="#e7a33a" />
      <path d="M234 88 L252 88" stroke="#b9741f" stroke-width="1.2" />
      <circle cx="212" cy="95" r="6" fill="#e79a83" opacity=".45" />
      <circle cx="219" cy="77" r="5.2" fill="#1d150f" />
      <circle cx="220.8" cy="75.2" r="1.7" fill="#fff" />
      <ellipse class="ooglid" cx="219" cy="77" rx="6.6" ry="6.6" fill="#f1e5ca" />
      ${boos ? `<path d="M209 64 L229 70" stroke="#1d150f" stroke-width="3" stroke-linecap="round" />` : ""}
    </g>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Het ei
// ---------------------------------------------------------------------------

const EI_BOVEN =
  "M0 52 L10 44 L20 54 L30 44 L40 54 L50 44 L60 54 L70 48 C70 40 58 2 35 2 C12 2 0 40 0 52 Z";
const EI_ONDER =
  "M0 52 L10 44 L20 54 L30 44 L40 54 L50 44 L60 54 L70 48 C70 70 58 90 35 90 C12 90 0 72 0 52 Z";

export function eiSvg() {
  return `
  <svg class="ei" viewBox="-6 -6 82 102" aria-hidden="true">
    <defs>
      <radialGradient id="ei-goud" gradientUnits="userSpaceOnUse" cx="27" cy="28" r="78">
        <stop offset="0" stop-color="#fff8e2" />
        <stop offset=".45" stop-color="#f3d68e" />
        <stop offset="1" stop-color="#c8913a" />
      </radialGradient>
    </defs>
    <g class="ei-heel">
      <path d="M35 2 C58 2 70 40 70 58 C70 78 55 90 35 90 C12 90 0 72 0 52 C0 40 12 2 35 2 Z" fill="url(#ei-goud)" />
      <ellipse cx="24" cy="24" rx="7" ry="11" fill="#fff" opacity=".35" transform="rotate(-20 24 24)" />
    </g>
    <g class="ei-onder"><path d="${EI_ONDER}" fill="url(#ei-goud)" /></g>
    <g class="ei-boven">
      <path d="${EI_BOVEN}" fill="url(#ei-goud)" />
      <ellipse cx="24" cy="24" rx="7" ry="11" fill="#fff" opacity=".35" transform="rotate(-20 24 24)" />
    </g>
    <g fill="none" stroke="#7a5418" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <path class="scheur scheur-1" d="M40 12 L34 24 L41 31" />
      <path class="scheur scheur-2" d="M41 31 L31 39 L37 47 L28 52" />
      <path class="scheur scheur-3" d="M0 52 L10 44 L20 54 L30 44 L40 54 L50 44 L60 54 L70 48" />
    </g>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Kuikens: elk kuiken is een unieke combinatie van onderdelen
// ---------------------------------------------------------------------------

const VACHTEN = [
  { lijf: "#f6d55c", buik: "#fbe9a2", donker: "#d9a92a", naam: "zonnegeel" },
  { lijf: "#f3e6c4", buik: "#fbf5e4", donker: "#cdb98c", naam: "roomwit" },
  { lijf: "#c49464", buik: "#e6c9a3", donker: "#8e623a", naam: "karamel" },
  { lijf: "#b9b3a8", buik: "#e1ddd5", donker: "#827b70", naam: "duifgrijs" },
  { lijf: "#3d3631", buik: "#6a5f56", donker: "#1f1a17", naam: "roetzwart" },
  { lijf: "#e39a52", buik: "#f5c896", donker: "#b5682a", naam: "gember" },
  { lijf: "#fbf7ee", buik: "#ffffff", donker: "#d6cfc0", naam: "sneeuw" },
  { lijf: "#d9c27a", buik: "#efe2b4", donker: "#a68c3e", naam: "mosterd" },
  { lijf: "#a7b79a", buik: "#d4dfc9", donker: "#6d805d", naam: "salie" },
  { lijf: "#e7b6a7", buik: "#f6dbd2", donker: "#b77e6c", naam: "perzik" },
];

const PATRONEN = ["geen", "geen", "buik", "stippen", "streep", "vlek"];
const HOOFDJES = [
  "geen",
  "kuifje",
  "krul",
  "hanenkam",
  "kroontje",
  "strik",
  "mutsje",
  "bloem",
  "blaadje",
  "hoge hoed",
  "eierschaal",
];
const OGEN = ["stip", "stip", "slaperig", "glans", "bril", "sterretjes", "knipoog"];
const SNAVELS = ["dicht", "dicht", "open"];
const EXTRA = ["geen", "geen", "sjaal", "strikje", "ketting"];
const VLEUGELS = ["omlaag", "omlaag", "zwaaien"];
const ACCENTEN = ["#c8452d", "#3f6fa8", "#5e8a4c", "#8a4fa0", "#e1a53a", "#2f8f8a", "#d36f9b"];

const NAMEN = [
  "Pip",
  "Saffie",
  "Kees",
  "Lotje",
  "Bram",
  "Fien",
  "Moos",
  "Juul",
  "Teun",
  "Noor",
  "Dirk",
  "Bobbie",
  "Wiebe",
  "Toos",
  "Gijs",
  "Puck",
  "Sjaak",
  "Ietje",
  "Mies",
  "Flip",
  "Loekie",
  "Harrie",
  "Jet",
  "Kobus",
  "Floor",
  "Wout",
  "Ollie",
  "Dientje",
  "Freek",
  "Ploes",
  "Tijn",
  "Mientje",
  "Kiki",
  "Snuf",
  "Bolle",
  "Pien",
  "Willem",
  "Zoef",
  "Hennie",
  "Lies",
  "Barend",
  "Nina",
  "Toon",
  "Elsje",
  "Rik",
  "Muis",
  "Pluis",
  "Sem",
];

/** Bepaalt hoe het kuiken van deze week eruitziet. Altijd hetzelfde voor dezelfde week. */
export function kuikenVoor(weekId) {
  const r = toeval(`kuiken-${weekId}`);
  return {
    naam: kies(r, NAMEN),
    vacht: kies(r, VACHTEN),
    patroon: kies(r, PATRONEN),
    hoofdje: kies(r, HOOFDJES),
    ogen: kies(r, OGEN),
    snavel: kies(r, SNAVELS),
    extra: kies(r, EXTRA),
    vleugels: kies(r, VLEUGELS),
    accent: kies(r, ACCENTEN),
    blos: r() < 0.6,
    grootte: 0.88 + r() * 0.24,
  };
}

export function kuikenSvg(k, label = "") {
  const { lijf, buik, donker } = k.vacht;
  const a = k.accent;
  const veilig = label.replace(/[&<>"]/g, (t) => `&#${t.charCodeAt(0)};`); // namen kies je zelf
  const aria = label ? `role="img" aria-label="${veilig}"` : `aria-hidden="true"`;

  const patroon = {
    geen: "",
    buik: `<ellipse cx="40" cy="52" rx="13" ry="11" fill="${buik}" />`,
    stippen: `<g fill="${donker}" opacity=".55"><circle cx="30" cy="48" r="2.4"/><circle cx="50" cy="45" r="2"/><circle cx="44" cy="57" r="2.6"/><circle cx="33" cy="58" r="1.8"/></g>`,
    streep: `<path d="M24 50 C32 46 48 46 56 50" stroke="${donker}" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>`,
    vlek: `<path d="M44 40 C54 38 60 48 56 56 C50 54 44 50 44 40 Z" fill="${donker}" opacity=".4"/>`,
  }[k.patroon];

  const vleugels =
    k.vleugels === "zwaaien"
      ? `<path d="M19 44 C10 36 10 28 14 24 C18 32 22 38 26 42 Z" fill="${donker}" opacity=".7"/>
         <path d="M61 44 C68 40 72 34 70 30 C64 36 60 40 55 44 Z" fill="${donker}" opacity=".7"/>`
      : `<ellipse cx="20" cy="50" rx="5" ry="9" fill="${donker}" opacity=".55" transform="rotate(18 20 50)"/>
         <ellipse cx="60" cy="50" rx="5" ry="9" fill="${donker}" opacity=".55" transform="rotate(-18 60 50)"/>`;

  const ogen = {
    stip: `<circle cx="34" cy="26" r="2.6" fill="#1d150f"/><circle cx="46" cy="26" r="2.6" fill="#1d150f"/><circle cx="34.8" cy="25.2" r=".8" fill="#fff"/><circle cx="46.8" cy="25.2" r=".8" fill="#fff"/>`,
    slaperig: `<path d="M31 27 q3 2 6 0 M43 27 q3 2 6 0" stroke="#1d150f" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
    glans: `<circle cx="34" cy="26" r="3.6" fill="#1d150f"/><circle cx="46" cy="26" r="3.6" fill="#1d150f"/><circle cx="35.3" cy="24.6" r="1.3" fill="#fff"/><circle cx="47.3" cy="24.6" r="1.3" fill="#fff"/><circle cx="33" cy="27.6" r=".6" fill="#fff"/><circle cx="45" cy="27.6" r=".6" fill="#fff"/>`,
    bril: `<circle cx="34" cy="26" r="2.2" fill="#1d150f"/><circle cx="46" cy="26" r="2.2" fill="#1d150f"/><g fill="none" stroke="#1d150f" stroke-width="1.3"><circle cx="34" cy="26" r="5"/><circle cx="46" cy="26" r="5"/><path d="M39 26 h2"/></g>`,
    sterretjes: `<g fill="${a}"><path d="M34 21.5 l1.3 3.2 3.2 .3 -2.5 2.1 .8 3.2 -2.8 -1.8 -2.8 1.8 .8 -3.2 -2.5 -2.1 3.2 -.3 z"/><path d="M46 21.5 l1.3 3.2 3.2 .3 -2.5 2.1 .8 3.2 -2.8 -1.8 -2.8 1.8 .8 -3.2 -2.5 -2.1 3.2 -.3 z"/></g>`,
    knipoog: `<circle cx="34" cy="26" r="2.6" fill="#1d150f"/><circle cx="34.8" cy="25.2" r=".8" fill="#fff"/><path d="M43 26.5 q3 -2.5 6 0" stroke="#1d150f" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  }[k.ogen];

  const snavel =
    k.snavel === "open"
      ? `<path d="M36 30 L44 30 L40 33 Z" fill="#e8962e"/><path d="M37 33 L43 33 L40 36.5 Z" fill="#c97418"/>`
      : `<path d="M36 30 L44 30 L40 35 Z" fill="#e8962e"/>`;

  const blos = k.blos
    ? `<circle cx="29" cy="32" r="3" fill="#ef8f86" opacity=".55"/><circle cx="51" cy="32" r="3" fill="#ef8f86" opacity=".55"/>`
    : "";

  const hoofdje = {
    geen: "",
    kuifje: `<g fill="${lijf}" stroke="${donker}" stroke-width=".8"><path d="M38 13 C36 6 40 4 41 9"/><path d="M40 13 C41 4 46 4 44 11"/><path d="M36 14 C31 8 34 5 37 10"/></g>`,
    krul: `<path d="M40 13 C40 6 47 5 47 10 C47 13 43 13 43 11" fill="none" stroke="${donker}" stroke-width="2" stroke-linecap="round"/>`,
    hanenkam: `<path d="M33 15 C32 8 37 7 38 12 C38 6 43 6 43 11 C44 7 49 8 47 15 Z" fill="${a}"/>`,
    kroontje: `<path d="M32 15 L33 7 L37 11 L40 5 L43 11 L47 7 L48 15 Z" fill="#e7b84a" stroke="#a87d1c" stroke-width=".8"/><circle cx="40" cy="11.5" r="1.4" fill="${a}"/>`,
    strik: `<path d="M40 13 L32 9 L32 17 Z M40 13 L48 9 L48 17 Z" fill="${a}"/><circle cx="40" cy="13" r="2.2" fill="${a}"/>`,
    mutsje: `<path d="M27 19 C28 6 52 6 53 19 Z" fill="${a}"/><rect x="26" y="17" width="28" height="4.5" rx="2.2" fill="#f4ead6"/><circle cx="40" cy="6" r="3.2" fill="#f4ead6"/>`,
    bloem: `<g transform="translate(48 13)"><circle r="2.6" cx="0" cy="-3.6" fill="${a}"/><circle r="2.6" cx="3.4" cy="-1" fill="${a}"/><circle r="2.6" cx="2.1" cy="3" fill="${a}"/><circle r="2.6" cx="-2.1" cy="3" fill="${a}"/><circle r="2.6" cx="-3.4" cy="-1" fill="${a}"/><circle r="2" fill="#f6d55c"/></g>`,
    blaadje: `<path d="M40 13 C40 4 50 2 52 6 C48 6 44 9 40 13 Z" fill="#6f9a52"/><path d="M40 13 L41 9" stroke="#4d6e37" stroke-width="1"/>`,
    "hoge hoed": `<rect x="31" y="2" width="18" height="12" rx="1.5" fill="#1f1a17"/><rect x="27" y="13" width="26" height="3.5" rx="1.5" fill="#1f1a17"/><rect x="31" y="10" width="18" height="2.5" fill="${a}"/>`,
    eierschaal: `<path d="M25 18 C25 6 55 6 55 18 L50 15 L45 19 L40 15 L35 19 L30 15 Z" fill="#fbf4e2" stroke="#d6c7a4" stroke-width=".8"/>`,
  }[k.hoofdje];

  const extra = {
    geen: "",
    sjaal: `<path d="M26 37 C34 41 46 41 54 37 L54 42 C46 46 34 46 26 42 Z" fill="${a}"/><path d="M48 42 L52 54 L46 53 L44 43 Z" fill="${a}"/>`,
    strikje: `<path d="M40 40 L33 36 L33 44 Z M40 40 L47 36 L47 44 Z" fill="${a}"/><circle cx="40" cy="40" r="1.8" fill="${a}"/>`,
    ketting: `<path d="M29 37 C34 43 46 43 51 37" fill="none" stroke="#e7b84a" stroke-width="1.4"/><circle cx="40" cy="42" r="2.4" fill="${a}"/>`,
  }[k.extra];

  return `
  <svg class="kuiken-svg" viewBox="0 0 80 80" ${aria}>
    <ellipse cx="40" cy="74" rx="18" ry="3.5" fill="#000" opacity=".25"/>
    <g stroke="#e8962e" stroke-width="2.2" stroke-linecap="round" fill="none">
      <path d="M34 64 L34 71 M34 71 L30 73 M34 71 L37 73"/>
      <path d="M46 64 L46 71 M46 71 L43 73 M46 71 L50 73"/>
    </g>
    ${vleugels}
    <circle cx="40" cy="48" r="21" fill="${lijf}"/>
    ${patroon}
    <circle cx="40" cy="28" r="15" fill="${lijf}"/>
    ${extra}
    ${blos}
    ${ogen}
    ${snavel}
    ${hoofdje}
  </svg>`;
}
