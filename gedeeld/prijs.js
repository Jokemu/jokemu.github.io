// Prijzen bij de dingen op een lijstje. Bewaard in hele centen, zodat optellen altijd klopt.

const GETAL = String.raw`\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{1,6}(?:[.,]\d{1,2})?`;
// "€12", "€ 12,50", "12 euro", "12,-" of een los bedrag met een komma achteraan ("Kaas 4,99")
const IN_TEKST = new RegExp(String.raw`(?:^|\s)(?:€\s*(${GETAL})(?:,-)?|(${GETAL})(?:,-)?\s*(?:€|euro)(?![a-z])|(\d{1,6}),-|(\d{1,5},\d{2})(?=\s*$))(?=$|[\s,.;)])`, "i");
const MEEST = 99999999;

/** "12,50", "€ 1.250" of "12" → centen. Geen getal, dan null. */
export function centen(tekst) {
  const kaal = String(tekst).replace(/€|euro|\s|,-$/gi, "");
  if (!new RegExp(`^(?:${GETAL})$`).test(kaal)) return null;
  const heel = /^\d{1,3}(?:\.\d{3})+(?:,|$)/.test(kaal) ? kaal.replaceAll(".", "") : kaal;
  const c = Math.round(Number(heel.replace(",", ".")) * 100);
  return c > 0 && c <= MEEST ? c : null;
}

/** Haalt een prijs uit wat iemand typt: "Oliebollen €12" → { tekst: "Oliebollen", prijs: 1200 }. */
export function metPrijs(regel) {
  const m = regel.match(IN_TEKST);
  const prijs = m && centen(m[1] ?? m[2] ?? m[3] ?? m[4]);
  const tekst = m && regel.replace(m[0], " ").replace(/\s+/g, " ").replace(/[\s:=-]+$/, "").trim();
  return prijs && tekst ? { tekst, prijs } : { tekst: regel };
}

const net = (heel) => new Intl.NumberFormat("nl-NL", { minimumFractionDigits: heel ? 0 : 2, maximumFractionDigits: 2 });
/** 1250 → "€ 12,50" en 1200 → "€ 12". */
export const euro = (c) => `€\u00a0${net(c % 100 === 0).format(c / 100)}`;
/** Zoals het in een invulveld staat: "12,50". */
export const kaleEuro = (c) => (c ? net(c % 100 === 0).format(c / 100) : "");

/** Een notitie, met links waar je op kunt tikken. */
export function notitieInhoud(tekst) {
  return String(tekst || "").split(/(https?:\/\/[^\s]+)/).filter(Boolean).map((stuk) => {
    if (!/^https?:\/\//.test(stuk)) return stuk;
    let naam = stuk;
    try { naam = new URL(stuk).hostname.replace(/^www\./, ""); } catch { return stuk; }
    return Object.assign(document.createElement("a"), { href: stuk, textContent: naam, target: "_blank", rel: "noopener noreferrer" });
  });
}
