// Rekenwerk voor het logboek van de 924 (gebruikt door logboek/ en de startpagina).
//
// Een tankbeurt: { datum: "2026-12-21", km: 84312, liters: 41.2, bedrag: 82.4, vol: true }
//
// Verbruik kun je alleen eerlijk uitrekenen tussen twee keer volgetankt:
// alle liters die je daartussen (en bij de tweede keer) tankte, gedeeld door
// de gereden kilometers. Half getankt telt dus mee bij de volgende volle tank.

/** Sorteer op kilometerstand (en bij gelijke stand op datum). */
export function opVolgorde(tankbeurten) {
  return [...tankbeurten].sort((a, b) => a.km - b.km || String(a.datum).localeCompare(b.datum));
}

/**
 * Rekent alles uit. Geeft terug:
 *  - metingen: [{ id, datum, km, kmPerLiter, literPer100 }] per volle tank met een vorige volle
 *  - gemiddeld: km per liter over alle metingen samen (of null)
 *  - kmStand, laatsteDatum, totaalBedrag, totaalLiters, gereden, laatstePrijs (€/l)
 */
export function berekenVerbruik(tankbeurten) {
  const lijst = opVolgorde(tankbeurten.filter((t) => Number.isFinite(t.km)));
  const metingen = [];
  let vorigeVol = null;
  let litersSindsdien = 0;
  let totaalKm = 0;
  let totaalLitersGemeten = 0;

  for (const t of lijst) {
    if (vorigeVol) litersSindsdien += Number(t.liters) || 0;
    if (t.vol) {
      const km = vorigeVol ? t.km - vorigeVol.km : 0;
      if (vorigeVol && km > 0 && litersSindsdien > 0) {
        const kmPerLiter = km / litersSindsdien;
        metingen.push({
          id: t.id,
          datum: t.datum,
          km: t.km,
          kmPerLiter,
          literPer100: 100 / kmPerLiter,
        });
        totaalKm += km;
        totaalLitersGemeten += litersSindsdien;
      }
      vorigeVol = t;
      litersSindsdien = 0;
    }
  }

  const laatste = lijst.at(-1);
  const metPrijs = lijst.filter((t) => t.bedrag > 0 && t.liters > 0);
  const laatsteMetPrijs = metPrijs.at(-1);

  return {
    metingen,
    gemiddeld: totaalLitersGemeten ? totaalKm / totaalLitersGemeten : null,
    kmStand: laatste?.km ?? null,
    laatsteDatum: laatste?.datum ?? null,
    gereden: lijst.length > 1 ? laatste.km - lijst[0].km : 0,
    totaalBedrag: lijst.reduce((som, t) => som + (Number(t.bedrag) || 0), 0),
    totaalLiters: lijst.reduce((som, t) => som + (Number(t.liters) || 0), 0),
    laatstePrijs: laatsteMetPrijs ? laatsteMetPrijs.bedrag / laatsteMetPrijs.liters : null,
  };
}

// ---------------------------------------------------------------------------
// Netjes opschrijven, op z'n Nederlands
// ---------------------------------------------------------------------------

export const getal = (n, decimalen = 0) =>
  Number(n).toLocaleString("nl-NL", {
    minimumFractionDigits: decimalen,
    maximumFractionDigits: decimalen,
  });

export const euro = (n) =>
  Number(n).toLocaleString("nl-NL", { style: "currency", currency: "EUR" });

/** "1 op 9,4" */
export const eenOp = (kmPerLiter) => (kmPerLiter ? `1 op ${getal(kmPerLiter, 1)}` : "–");

export const korteDatum = (datum) =>
  datum
    ? new Date(`${datum}T12:00:00`).toLocaleDateString("nl-NL", { day: "numeric", month: "short" })
    : "";
