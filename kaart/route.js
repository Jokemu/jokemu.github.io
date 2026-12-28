// De lange route: van boven naar beneden, van wat geweest is naar wat nog komt.
//
// Elk plan krijgt vanzelf een plek, om en om links en rechts van de weg. Een verre reis krijgt een eigen eiland.
// Er komt dus nooit iets over elkaar heen: komt er een plan bij, dan wordt de kaart gewoon langer.

import {
  berg, boom, boot, eilandVorm, golf, heuvel, kompas, land, meer, rond, slang, spar, speld, streek, toeval,
} from "./landschap.js?v=1";

const STAP = 106; // van speld tot speld
const ZEE = 78; // water tussen twee stukken land
const BREEDST = 460;

const LANDEN =
  /\b(japan|noorwegen|zweden|denemarken|finland|ijsland|lapland|spanje|portugal|frankrijk|parijs|griekenland|londen|engeland|schotland|ierland|oostenrijk|zwitserland|duitsland|berlijn|polen|praag|kroati[eë]|turkije|marokko|egypte|amerika|new york|canada|mexico|brazili[eë]|australi[eë]|nieuw-zeeland|thailand|vietnam|bali|indonesi[eë]|china|korea|itali[eë]|rome|bali)(?![\p{L}])/iu;

/** Ligt dit plan over zee? Soort "Reis" of "Verre reis", of de naam van een land. */
export const isVer = (plek) => /\breis\b/i.test(plek.soort || "") || LANDEN.test(plek.naam || "");

/**
 * Tekent de kaart en zet de spelden erop.
 * `geweest` en `komt` staan al op volgorde; `onderschrift(plek)` is de kleine regel onder de naam.
 * Geeft terug hoe hoog de kaart is, waar "Jullie zijn hier" staat en waar elke speld staat.
 */
export function tekenRoute({ vak, svg, breedte, geweest, komt, onderschrift, maakSpeld }) {
  const B = Math.min(breedte, BREEDST);
  const [L, R, M] = [B * 0.27, B * 0.73, B / 2];
  const rijen = [];
  const stukken = []; // aaneengesloten land: { ver, rijen, boven, onder }
  let y = 188;
  let kant = -1;

  /** Zet een rij neer, en begin een nieuw stuk land als er water tussen moet. */
  const zet = (rij, ver) => {
    let stuk = stukken.at(-1);
    if (!stuk || ver || stuk.ver) {
      const boven = stuk ? stuk.onder + ZEE : y - 84;
      stukken.push((stuk = { ver, rijen: [], boven }));
      y = boven + 88;
    }
    Object.assign(rij, ver || rij.hier ? { x: M, y, kant: 0 } : { x: kant < 0 ? L : R, y, kant }, { ver });
    if (rij.kant) kant = -kant;
    rijen.push(rij);
    stuk.rijen.push(rij);
    stuk.onder = y + (ver ? 58 : 70);
    y += STAP;
    return rij;
  };
  geweest.forEach((plek) => zet({ plek }, false));
  const hier = zet({ hier: true }, false);
  komt.forEach((plek) => zet({ plek }, isVer(plek)));
  const hoogte = stukken.at(-1).onder + 200;

  const paden = kusten(stukken, B, M);
  const weg = wegen(rijen, geweest.length);
  const [aankleding, zee] = landschap(rijen, { B, L, R, M });

  svg.setAttribute("viewBox", `${(B - breedte) / 2} 0 ${breedte} ${hoogte}`);
  svg.setAttribute("width", breedte);
  svg.setAttribute("height", hoogte);
  svg.querySelector("#landschap").innerHTML = `
    ${zee}${land(paden, "kust")}${aankleding}
    <g fill="none" stroke-linecap="round">
      <path d="${weg.varen}" style="stroke: var(--k-zeelijn)" stroke-width="2.2" stroke-dasharray="7 8" />
      <path d="${weg.gelopen}" style="stroke: var(--k-speld-bezocht)" stroke-width="3" />
      <path d="${weg.straks}" style="stroke: var(--k-speld)" stroke-width="3" stroke-dasharray="0.1 8" />
    </g>
    ${kompas(M, hoogte - 126)}`;

  vak.style.width = `${B}px`;
  vak.style.height = `${hoogte}px`;
  const plekVan = new Map();
  const bord = document.createElement("span");
  bord.className = "hier";
  bord.textContent = "Jullie zijn hier";
  bord.style.cssText = `left: ${M}px; top: ${hier.y}px`;
  vak.replaceChildren(
    ...rijen.map((rij) => {
      if (rij.hier) return bord;
      plekVan.set(rij.plek.id, rij.y);
      const knop = maakSpeld(rij.plek);
      knop.classList.add("plan");
      knop.classList.toggle("ver", rij.ver);
      knop.innerHTML = `${speld(rij.plek.bezocht)}<strong></strong><small></small>`;
      knop.querySelector("strong").textContent = rij.plek.naam || "Nieuw plan";
      knop.querySelector("small").textContent = onderschrift(rij.plek);
      knop.style.left = `${rij.x}px`;
      knop.style.top = `${rij.y}px`;
      return knop;
    }),
  );
  // Plekken naast de weg waar alleen bomen en bergen staan
  const leeg = rijen.filter((rij) => !rij.ver && !rij.hier).map((rij) => ({ x: rij.kant < 0 ? R - 6 : L + 6, y: rij.y - 13 }));
  return { leeg, hoogte, hier: hier.y, plekVan, naast: { x: R + 6, y: hier.y + 33 } };
}

/** De kust van elk stuk land. Tegenover een speld hapt de zee er een stukje uit. */
function kusten(stukken, B, M) {
  const r = toeval("kust");
  return stukken.map(({ ver, rijen, boven, onder }) => {
    if (ver) return eilandVorm(M - B * 0.41, boven, B * 0.82, onder - boven, rijen[0].plek.id, 7);
    const [links, rechts] = [[], []];
    for (const { y, kant } of rijen) {
      rechts.push([B - 15 - (kant < 0 ? 34 + r() * 16 : r() * 5), y - 30], [B - 12 - r() * 8, y + 24]);
      links.push([15 + (kant > 0 ? 34 + r() * 16 : r() * 5), y - 30], [12 + r() * 8, y + 24]);
    }
    const top = rijen.length > 1 ? 0.25 : 0.2;
    return rond([
      [M - B * top, boven + 6], [M, boven - 4], [M + B * top, boven + 6], ...rechts,
      [M + B * 0.23, onder - 2], [M - 6, onder + 7], [M - B * 0.25, onder - 4], ...links.reverse(),
    ]);
  });
}

/** De weg: vanaf de punt van een speld opzij en dan met een bocht naar de volgende. Zo loopt hij nooit door een naam. */
function wegen(rijen, aantalGeweest) {
  const weg = { gelopen: "", straks: "", varen: "" };
  rijen.forEach((a, i) => {
    const b = rijen[i + 1];
    if (!b) return;
    const top = b.y - (b.hier ? 24 : b.ver ? 54 : 46);
    const opzij = a.x < b.x ? 9 : -9;
    let pad;
    if (a.kant && b.kant) pad = `M${a.x + opzij} ${a.y - 2}C${b.x} ${a.y - 2} ${b.x} ${a.y + 4} ${b.x} ${top}`;
    else if (a.kant) pad = `M${a.x + opzij} ${a.y - 2}H${b.x - opzij * 2}Q${b.x} ${a.y - 2} ${b.x} ${a.y + 18}V${top}`;
    else if (a.hier) pad = b.ver ? `M${a.x} ${a.y + 22}V${top}` : `M${a.x} ${a.y + 22}C${a.x} ${a.y + 62} ${b.x} ${a.y + 26} ${b.x} ${top}`;
    else pad = `M${a.x} ${a.y + 38}${b.kant ? `C${a.x} ${b.y - 96} ${b.x} ${a.y + 96} ${b.x} ${top}` : `V${top}`}`;
    weg[a.ver || b.ver ? "varen" : i < aantalGeweest ? "gelopen" : "straks"] += pad;
  });
  return weg;
}

/** Bergen, bos en meertjes op de lege plekken naast de weg, en een bootje in zee. */
function landschap(rijen, { B, L, R, M }) {
  let [aankleding, zee, vaarten] = ["", "", 0];
  rijen.forEach((rij, i) => {
    const { x, y } = rij;
    if (rij.ver) {
      aankleding += streek(rij.plek.naam || "", M, y + 2, B);
      const gat = y - 88 - ZEE / 2;
      zee += golf(16, gat - 12) + golf(B - 44, gat + 16);
      if (/japan/i.test(rij.plek.naam)) zee += slang(B * 0.8, gat + 2, 0.85);
      else if (!vaarten++) zee += `${boot(B * 0.76, gat + 6, 0.95)}<text class="zeenaam" x="${B * 0.25}" y="${gat + 8}">Verre zee</text>`;
      else zee += boot(B * 0.25, gat + 8, 0.8, -1);
      return;
    }
    if (rij.hier) {
      aankleding += boom(M - 116, y + 2, 1.1) + boom(M - 98, y - 4, 0.95) + boom(M - 81, y + 4, 1.05) + berg(M + 88, y + 2, 1) + berg(M + 109, y + 6, 0.8);
      return;
    }
    const buiten = rij.kant < 0 ? 1 : -1; // de kant waar geen speld staat
    const [vx, vy] = [(rij.kant < 0 ? R : L) - buiten * 6, y - 13];
    aankleding += [
      () => berg(vx + 14, vy - 2, 0.75) + berg(vx - 10, vy + 1, 0.98),
      () => boom(vx - 22, vy - 1, 1) + boom(vx - 6, vy - 7, 0.9) + boom(vx + 10, vy, 1.1) + boom(vx - 12, vy + 5, 0.95),
      () => meer(vx - 4, vy - 10, 0.95) + spar(vx + 26, vy - 4, 0.75),
      () => spar(vx - 20, vy, 0.95) + spar(vx - 4, vy - 6, 0.85) + spar(vx + 12, vy + 1, 1.05),
      () => heuvel(vx - 26, vy - 2) + heuvel(vx - 2, vy + 4) + boom(vx + 26, vy, 0.8),
    ][(i * 3) % 5]();
    if (i % 2) zee += golf(buiten > 0 ? B - 32 : 8, y - 32, 0.95);
  });
  return [aankleding, zee];
}
