// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// De plaatjes van het feest: taart, kaarsje, cadeau en slinger, als SVG.

export const FEEST = {
  jochem: {
    naam: "Jochem",
    bezit: "Zijn",
    kleuren: ["#2f7d86", "#f2a13c", "#7d2036", "#fbe6a8", "#3f5fa8", "#e8604c"],
    taart: ["#33477f", "#4a63a6", "#f8f1df"],
  },
  emma: {
    naam: "Emma",
    bezit: "Haar",
    kleuren: ["#e9809f", "#f6c945", "#6fa86a", "#f2a58a", "#6a8ddb", "#fff3cf"],
    taart: ["#f2a58a", "#f6bfa6", "#fffaf0"],
  },
};

const KAARSKLEUR = ["#e9809f", "#f6c945", "#6a8ddb", "#6fa86a", "#f2a13c", "#9a7cc4", "#e8604c"];

const vlam = (x, y) =>
  `<g class="vlam" transform="translate(${x} ${y})"><g><path d="M0-15C5-8 6-4 0 1-6-4-5-8 0-15Z" fill="#f59a2e"/><path d="M0-9C3-5 3-2 0 1-3-2-3-5 0-9Z" fill="#fff0b0"/></g></g>`;

export const kaarsje = (i = 0) =>
  `<svg class="kaarsje" viewBox="-14 -22 28 52" aria-hidden="true"><rect x="-4.5" y="4" width="9" height="25" rx="2.5" fill="${KAARSKLEUR[i % 7]}"/><path d="M-4.5 12 4.5 7V12L-4.5 17ZM-4.5 23 4.5 18V23L-4.5 28Z" fill="#fff" opacity=".75"/><path d="M0 4V-1" stroke="#4a3b35" stroke-width="1.4"/>${vlam(0, 0)}</svg>`;

/** De taart. `aan` zijn de nummers van de kaarsjes die erop staan. */
export function taart(wie, aan) {
  const [onder, boven, room] = FEEST[wie].taart;
  const plek = (i) => 72 + i * 16;
  const kaarsen = Array.from({ length: 7 }, (_, i) => {
    const x = plek(i);
    const y = 60 - Math.sin((i / 6) * Math.PI) * 3;
    if (!aan.includes(i)) return `<ellipse cx="${x}" cy="${y + 1}" rx="3.4" ry="1.5" fill="#000" opacity=".2"/>`;
    return `<g class="kaars" data-kaars="${i}"><rect x="${x - 3.4}" y="${y - 25}" width="6.8" height="26" rx="1.8" fill="${KAARSKLEUR[i]}"/><path d="M${x - 3.4} ${y - 14}l6.8-5v4l-6.8 5zM${x - 3.4} ${y - 4}l6.8-5v4l-6.8 5z" fill="#fff" opacity=".75"/><path d="M${x} ${y - 25}v-4" stroke="#4a3b35" stroke-width="1.2"/>${vlam(x, y - 28)}</g>`;
  }).join("");
  const druip = (x, b, y, n, d) => {
    const s = b / n;
    let p = `M${x} ${y}H${x + b}v9`;
    for (let i = 0; i < n; i++) p += `q${-s * 0.12} ${d + (i % 3) * 4} ${-s / 2} ${d + (i % 3) * 4}t${-s / 2} ${-(d + (i % 3) * 4)}`;
    return `${p}Z`;
  };
  const versier =
    wie === "emma"
      ? [58, 90, 120, 150, 182].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 143 : 138})">${[0, 72, 144, 216, 288].map((h) => `<circle r="4" cy="-4.6" transform="rotate(${h})" fill="#fff" />`).join("")}<circle r="3" fill="#f6c945"/></g>`).join("")
      : [[46, "#f6c945"], [78, "#e8604c"], [110, "#6fa86a"], [142, "#f8f1df"], [174, "#f2a13c"]].map(([x, kl], i) => `<g transform="translate(${x} ${i % 2 ? 139 : 134})" fill="${kl}"><path d="M2-3.6h5V1H2zM11-3.6h5V1h-5z"/><path d="M0 0h18v9H0z"/><path d="M0 0h18v2H0z" fill="#fff" opacity=".35"/></g>`).join("");
  return `<svg class="taart" viewBox="0 0 240 190" role="img" aria-label="Taart met ${aan.length} van de 7 kaarsjes">
    <ellipse cx="120" cy="170" rx="106" ry="11" fill="#dfe5e8"/><ellipse cx="120" cy="167" rx="106" ry="11" fill="#fff"/>
    <g class="papier"><path d="M32 112h176v48q-88 12-176 0z" fill="${onder}"/><path d="M32 148h176v12q-88 12-176 0z" fill="#000" opacity=".1"/>${versier}</g>
    <path class="papier" d="${druip(30, 180, 106, 9, 7)}" fill="${room}"/>
    <path class="papier" d="M58 66h124v42H58z" fill="${boven}"/>
    <path class="papier" d="${druip(56, 128, 58, 7, 6)}" fill="${room}"/>
    <g class="papier">${kaarsen}</g>
  </svg>`;
}

export function cadeau(wie) {
  const [a, b] = [FEEST[wie].kleuren[0], FEEST[wie].kleuren[3]];
  const stippen = Array.from({ length: 15 }, (_, i) => `<circle cx="${38 + (i % 5) * 41}" cy="${128 + Math.floor(i / 5) * 32 + (i % 2) * 10}" r="5"/>`).join("");
  return `<svg class="cadeau" viewBox="0 0 240 230" aria-hidden="true">
    <g class="doos"><path class="papier" d="M26 104h188v112H26z" fill="${a}"/><g fill="#fff" opacity=".28">${stippen}</g><path d="M103 104h34v112h-34z" fill="${b}"/><path d="M26 104h188v14H26z" fill="#000" opacity=".16"/></g>
    <g class="deksel"><path class="papier" d="M14 74h212v38H14z" fill="${a}"/><path d="M103 74h34v38h-34z" fill="${b}"/><path d="M14 104h212v8H14z" fill="#000" opacity=".12"/>
      <path class="papier" d="M118 72C96 20 44 22 50 48s46 28 68 24Z" fill="${b}"/><path class="papier" d="M122 72C144 20 196 22 190 48s-46 28-68 24Z" fill="${b}"/><path d="M110 66C96 40 70 36 68 46s22 18 42 20ZM130 66c14-26 40-30 42-20s-22 18-42 20Z" fill="#000" opacity=".16"/><rect class="papier" x="105" y="56" width="30" height="24" rx="8" fill="${b}"/></g>
  </svg>`;
}

/** Vlaggetjes langs de bovenkant, zo breed als het scherm. */
export function slinger(breed, kleuren) {
  const n = Math.max(9, Math.round(breed / 36));
  const y = (u) => Math.sin(((u * Math.max(1, Math.round(breed / 420))) % 1) * Math.PI) * 7;
  let vlaggen = "";
  for (let i = 0; i < n; i++) {
    const [x, u] = [((i + 0.5) / n) * breed, (i + 0.5) / n];
    vlaggen += `<path style="animation-delay:${-i * 0.37}s;transform-origin:${x}px ${y(u)}px" d="M${x - 10} ${y(u) - 1}h20l-10 18z" fill="${kleuren[i % kleuren.length]}"/>`;
  }
  const touw = Array.from({ length: 80 }, (_, i) => `${i ? "L" : "M"}${(i / 79) * breed} ${y(Math.min(0.9999, i / 79))}`).join("");
  return `<svg width="${breed}" height="34" viewBox="0 -3 ${breed} 34" aria-hidden="true"><path d="${touw}" fill="none" stroke="#6b5d55" stroke-width="1.4"/>${vlaggen}</svg>`;
}
