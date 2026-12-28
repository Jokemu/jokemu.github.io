// Een kastje op papier: alles op ware grootte, om na te zagen uit triplex. Maakt een pdf van een paar A4'tjes.
//
// De maten van de echte kast staan hieronder. Ze wijken iets af van het scherm: in hout heb je een tweede geleider nodig,
// anders gaan de stokken schuin hangen. De schijven zelf zijn precies wat je gevijld hebt.

import { FIGUREN } from "./figuren.js?v=1";
import { MIN, WIEL, rand } from "./nok.js?v=1";
import { PLEKKEN, TONEEL, TUSSEN, maakLoop, nokkenVan } from "./kast.js?v=1";
import { GROOT, KAST, KLEUREN, doekVel, figuurVel, randVel, tekenKast } from "./teken.js?v=1";
import { Pdf } from "./pdf.js?v=1";

const RAD = Math.PI / 180;
export const HOUT = {
  dik: 6, // triplex
  as: 8, // rondhout
  lat: 8, // vierkant latje voor de stokken
  diep: 90,
  asDiep: 78, // van de bovenkant van de vloer tot het hart van de as
  geleider: 16, // van de bovenkant van de vloer tot de bovenkant van de geleider
  bak: 126, // van de bovenkant van de vloer tot de bovenkant van de bodem
};
const KLEURNAAM = ["rood", "geel", "groen", "blauw", "paars"];
const mm = (x) => `${Math.round(x)} mm`;

/** Lengte van de stok bij een schijf: van het hart van het wieltje tot de onderkant van het figuur, plus wat erachter zit. */
export const stokLengte = (deel, plakt = 15) => HOUT.asDiep - MIN - WIEL + (deel.hoog || 0) + plakt;

/** In gewone zinnen hoe elk figuur vastzit. */
export function bouwzinnen(kast) {
  return kast.delen.map((deel) => {
    const naam = FIGUREN[deel.figuur]?.naam || "Figuur";
    const kleur = KLEURNAAM[deel.plek];
    const x = (PLEKKEN[deel.plek] ?? 0) + (deel.dx || 0);
    const waar = Math.abs(x) < 2 ? "in het midden" : `${mm(Math.abs(x))} ${x < 0 ? "links" : "rechts"} van het midden`;
    const opzij = Math.abs(deel.dx || 0) > 7 && ["stok", "twee"].includes(deel.beweger) ? ` Buig een stukje ijzerdraad om ${mm(Math.abs(deel.dx))} naar ${deel.dx < 0 ? "links" : "rechts"} uit te komen.` : "";
    const L = Math.max(24, stokLengte(deel));
    if (deel.beweger === "stok") return [naam, `Stok ${kleur}, ${mm(L)}. Het bovenste stuk van 15 mm lijm je achter het figuur.${opzij}`];
    if (deel.beweger === "twee") return [naam, `Stok ${kleur} en stok ${KLEURNAAM[deel.plek + 1]}, allebei ${mm(L)}. Zet elke stok met één schroefje vast, zodat het figuur kan kantelen. Geef één van de twee schroefgaten 5 mm speling opzij.${opzij}`];
    if (deel.beweger === "spijker") return [naam, `Draait om een spijker, in een latje op de vloer, ${mm(Math.max(6, 10 + (deel.hoog || 0)))} hoog en 20 mm ${deel.kant === -1 ? "rechts" : "links"} van stok ${kleur}. Die stok is ${mm(Math.max(24, stokLengte(deel, 0)))} en duwt er van onderen tegenaan.`];
    if (deel.beweger === "wip") return [naam, `Zit aan een wip: een latje van 88 mm met een spijker in het midden, op een steuntje van ${mm(Math.max(8, 15 + (deel.hoog || 0)))}. Aan de ene kant duwt stok ${kleur} (${mm(Math.max(24, stokLengte(deel, 0)))}), aan de andere kant staat het figuur.`];
    if (deel.beweger === "draai") return [naam, `Draait mee: twee pennenwielen op plek ${deel.plek + 1}, en een rondhoutje van ${mm(Math.max(60, 60 + (deel.hoog || 0)))} door de vloer.${deel.arm ? ` Het figuur hangt aan ${mm(deel.arm)} ijzerdraad.` : ""}`];
    return [naam, `Staat vast op de vloer, ${waar}${deel.hoog > 4 ? `, op een blokje van ${mm(deel.hoog)}` : ""}.`];
  });
}

/** Maakt de pdf. `kast` is een kastje zoals in kast.js. */
export async function maakPdf(kast) {
  const pdf = new Pdf();
  const naam = kast.naam || "Zonder naam";
  const nokken = nokkenVan(kast);
  const draaiers = kast.delen.filter((d) => d.beweger === "draai");
  const voet = (tekst) => { const nr = pdf.paginas.length; pdf.tekst(`${naam}, blad ${nr}`, 12, pdf.h - 8, { maat: 3, kleur: "#5b6476" }).tekst(tekst, pdf.b - 12, pdf.h - 8, { maat: 3, kleur: "#5b6476", lijn: "right" }); };

  // ---------- Blad 1: wat het wordt, wat je nodig hebt ----------
  pdf.pagina();
  pdf.tekst(naam, 15, 24, { maat: 10, dik: true });
  pdf.tekst("Een zwengelkastje uit de Bebouwde kom, op ware grootte", 15, 31, { maat: 4, kleur: "#5b6476" });
  const beeld = document.createElement("canvas");
  const s = 9;
  beeld.width = 283 * s * 0.5; beeld.height = 283 * s * 0.5;
  const c = beeld.getContext("2d");
  c.scale(s * 0.5, s * 0.5); c.translate(-KAST.x + 4, -KAST.y + 5);
  tekenKast(c, maakLoop(kast, 200), { res: s * 0.5 });
  await pdf.beeld(beeld, 12, 35, 94, 94);

  let y = 43;
  pdf.tekst("Klopt de maat?", 116, y, { maat: 4.4, dik: true });
  y = pdf.alinea("Print op 100%, dus niet \"passend maken\". Leg een pinpas op dit vak. Past hij precies, dan klopt alles.", 116, y + 6, 80, { maat: 3.5 });
  pdf.pad(rondVak(116, y, 85.6, 53.98, 3.2), { dicht: true, dik: 0.3 });
  pdf.pad([[121, y + 45], [171, y + 45]], { dik: 0.35 });
  for (let i = 0; i <= 5; i++) pdf.pad([[121 + i * 10, y + 43], [121 + i * 10, y + 47]], { dik: 0.25 });
  pdf.tekst("50 mm", 146, y + 41.5, { maat: 3.2, lijn: "center" }).tekst("Pinpas", 158.8, y + 24, { maat: 4, kleur: "#8a93a5", lijn: "center" });

  y = 138;
  pdf.tekst("Dit heb je nodig", 15, y, { maat: 4.8, dik: true });
  const lijst = [
    `Triplex van ${HOUT.dik} mm, ongeveer een A2`,
    "Triplex of stevig karton van 3 mm voor de achterwand en de figuren",
    `Rondhout van ${HOUT.as} mm, 30 cm, voor de as`,
    `Vierkant latje van ${HOUT.lat} × ${HOUT.lat} mm, ongeveer ${Math.ceil(nokken.reduce((t, k) => t + Math.max(24, stokLengte(k.deel)), 80) / 100) * 10} cm`,
    "Houtlijm, papierlijm, schuurpapier, kleine schroefjes",
    ...(draaiers.length ? ["Rondhout van 4 mm, 40 cm, voor de pennen"] : []),
  ];
  y += 6.5;
  for (const r of lijst) { pdf.cirkel(17, y - 1.1, 0.7, { vul: "#c8452a", lijn: null }); y = pdf.alinea(r, 20, y, 78, { maat: 3.4, regel: 1.34 }) + 0.8; }

  y += 3;
  pdf.pad([[15, y - 4], [15, y + 13]], { lijn: "#c8452a", dik: 0.8 });
  pdf.alinea("Dit plan is uitgerekend, niet proefgebouwd. Knip eerst één schijf uit dik karton en kijk of het loopt.", 18.5, y, 78, { maat: 3.6, dik: true });

  let z = 138;
  pdf.tekst("Zo doe je het", 108, z, { maat: 4.8, dik: true });
  z += 6.5;
  const stappen = [
    "Plak de bladen met papierlijm op het hout en zaag langs de lijnen.",
    `Boor de gaten voor de as in de schijven op ${HOUT.as} mm, die moeten klemmen. In de zijkanten op 8,5 mm, daar moet hij draaien.`,
    "Zet de kast in elkaar, maar laat één zijkant los.",
    "Schuif de schijven op de as, op volgorde. Alle strepen dezelfde kant op.",
    "Schroef onder aan elke stok een wieltje. Het moet los kunnen draaien.",
    "Steek de stokken door de vloer en de geleider, met het wieltje op de schijf.",
    "Lijm de tweede zijkant vast en zet de zwengel op de as.",
    "Draai rustig rond. Klemt er iets, schuur de gaten dan wat ruimer. Lijm pas daarna de schijven vast en plak de figuren op.",
  ];
  stappen.forEach((r, i) => { pdf.tekst(`${i + 1}`, 108, z, { maat: 3.6, dik: true, kleur: "#1f5aa6" }); z = pdf.alinea(r, 113, z, 84, { maat: 3.4, regel: 1.34 }) + 0.8; });
  y = Math.max(y + 18, z) + 3;
  pdf.tekst("Hoe de figuren vastzitten", 15, y, { maat: 4.8, dik: true });
  y += 6.5;
  for (const [wie, hoe] of bouwzinnen(kast)) { pdf.tekst(wie, 15, y, { maat: 3.6, dik: true }); y = pdf.alinea(hoe, 45, y, 152, { maat: 3.4, regel: 1.34 }) + 0.8; }
  voet("Print op 100%");

  // ---------- Blad 2: de schijven ----------
  pdf.pagina();
  pdf.tekst("De schijven", 11, 16, { maat: 6.4, dik: true }).tekst(`Triplex ${HOUT.dik} mm. Van rechts gezien, de bovenkant draait naar je toe.`, 199, 16, { maat: 3.6, kleur: "#5b6476", lijn: "right" });
  nokken.forEach((k, i) => {
    const [x, y0] = [57 + (i % 2) * 96, 67 + Math.floor(i / 2) * 88];
    const r = rand(k.nok);
    pdf.pad(Array.from({ length: 360 }, (_, g) => [x + Math.sin(g * RAD) * r[g], y0 - Math.cos(g * RAD) * r[g]]), { dicht: true, dik: 0.35 });
    pdf.cirkel(x, y0, HOUT.as / 2, { dik: 0.3 }).hart(x, y0, 6);
    pdf.pad([[x, y0 - 7], [x, y0 - r[0] + 1.5]], { lijn: KLEUREN[k.plek], dik: 1 });
    pdf.cirkel(x, y0, 9, { lijn: KLEUREN[k.plek], dik: 1 });
    pdf.tekst(`${k.plek + 1}`, x, y0 + 13.6, { maat: 4, dik: true, lijn: "center" });
    // Naast de schijf, linksboven in zijn vak
    pdf.tekst(`Plek ${k.plek + 1}, ${KLEURNAAM[k.plek]}`, x - 46, y0 - 41, { maat: 3.4, dik: true, kleur: "#1d2433" }).tekst(FIGUREN[k.deel.figuur]?.naam || "", x - 46, y0 - 36.6, { maat: 3.2, kleur: "#5b6476" });
  });
  // Wieltjes en pennenwielen in het vak dat overblijft
  const los = nokken.length;
  let [wx, wy] = [20 + (los % 2) * 96, 36 + Math.floor(los / 2) * 88];
  if (los) {
    pdf.tekst(`Wieltjes, ${los}×`, wx, wy, { maat: 3.4, dik: true });
    for (let i = 0; i < los; i++) pdf.cirkel(wx + 8 + i * 15, wy + 11, WIEL, { dik: 0.3 }).cirkel(wx + 8 + i * 15, wy + 11, 1, { dik: 0.2 });
  }
  if (draaiers.length) {
    pdf.tekst(`Pennenwielen, ${draaiers.length * 2}×`, wx, wy + 27, { maat: 3.4, dik: true });
    for (const i of [0, 1]) {
      const [px, py] = [wx + 19 + i * 40, wy + 53];
      pdf.cirkel(px, py, 17, { dik: 0.35 }).cirkel(px, py, HOUT.as / 2, { dik: 0.3 }).hart(px, py, 3);
      for (let g = 0; g < 8; g++) { const a = (g / 8) * Math.PI * 2; pdf.cirkel(px + Math.cos(a) * 13, py + Math.sin(a) * 13, 2, { dik: 0.25 }); }
    }
    pdf.alinea("Eén op de as, één liggend erboven. Acht pennen van 12 mm per wiel.", wx, wy + 31.6, 88, { maat: 3.2, kleur: "#5b6476" });
  }
  voet("De streep wijst bij alle schijven dezelfde kant op");

  // ---------- Blad 3 en verder: de figuren ----------
  let [fx, fy, rijH] = [12, 28, 0];
  const nieuwBlad = () => { pdf.pagina(); pdf.tekst("De figuren", 15, 20, { maat: 7, dik: true }).tekst("Triplex of karton van 3 mm", 195, 20, { maat: 3.6, kleur: "#5b6476", lijn: "right" }); [fx, fy, rijH] = [12, 28, 0]; };
  nieuwBlad();
  const RES = 9; // pixels per getekende mm, ruim 190 per inch op papier
  for (const deel of kast.delen) {
    const f = FIGUREN[deel.figuur];
    if (!f) continue;
    const maat = GROOT * (deel.groot || 1);
    const vel = figuurVel(deel.figuur, RES);
    for (const kant of deel.beweger === "draai" ? [1, -1] : [1]) {
      const [b, h] = [(vel.basis.width / RES) * maat, (vel.basis.height / RES) * maat];
      if (fx + b > 200) [fx, fy, rijH] = [12, fy + rijH + 8, 0];
      if (fy + h > 278) { voet("Knip of zaag langs de rand"); nieuwBlad(); }
      const doek = document.createElement("canvas");
      doek.width = vel.basis.width; doek.height = vel.basis.height;
      const d = doek.getContext("2d");
      if (kant * (deel.spiegel ? -1 : 1) < 0) { d.translate(doek.width, 0); d.scale(-1, 1); }
      d.drawImage(vel.basis, 0, 0);
      await pdf.beeld(doek, fx, fy, b, h);
      pdf.tekst(f.naam + (kant < 0 ? ", achterkant" : ""), fx + b / 2, fy + h + 2.5, { maat: 3.2, lijn: "center", kleur: "#5b6476" });
      fx += b + 4;
      rijH = Math.max(rijH, h);
    }
  }
  voet("Knip of zaag langs de rand");

  // ---------- Achterdoek en voorrand ----------
  pdf.pagina(true);
  const doek = doekVel(kast.doek, 8);
  await pdf.beeld(doek.basis, 43.5 - 9, 12 - 9, doek.basis.width / 8, doek.basis.height / 8, 0.88);
  pdf.blok(43.5, 12, TONEEL.breed, TONEEL.hoog, { dik: 0.25 });
  pdf.tekst("Achterdoek: plak het op de achterwand, met de onderkant op de vloer", 43.5, 12 + TONEEL.hoog + 6, { maat: 3.4, kleur: "#5b6476" });
  const voor = randVel(kast.rand, 8);
  await pdf.beeld(voor.basis, 43.5 - 9, 150 - 9, voor.basis.width / 8, voor.basis.height / 8, 0.92);
  pdf.tekst("Voorrand: plak hem op triplex en zet hem voor op de vloer. Hij verbergt de stokken.", 43.5, 194, { maat: 3.4, kleur: "#5b6476" });
  voet("Print op 100%");

  // ---------- De kast ----------
  pdf.pagina();
  const { dik, diep, asDiep, bak, geleider } = HOUT;
  const hoogte = TONEEL.hoog + bak + dik;
  const [zx, zy] = [20, 28];
  pdf.tekst("Zijkant, 2×", 20, 20, { maat: 7, dik: true }).tekst(`${diep} × ${hoogte} mm, triplex ${dik} mm`, 195, 20, { maat: 3.6, kleur: "#5b6476", lijn: "right" });
  pdf.blok(zx, zy, diep, hoogte, { dik: 0.35 });
  const vloer = zy + TONEEL.hoog;
  for (const [van, wat] of [[vloer, "Vloer"], [vloer + geleider, "Geleider"], [vloer + bak, "Bodem"]]) pdf.blok(zx, van, diep, dik, { dik: 0.2, streep: [1.6, 1.4] }).tekst(wat, zx + 3, van + 4.2, { maat: 3 });
  pdf.cirkel(zx + diep / 2, vloer + asDiep, (HOUT.as + 0.5) / 2, { dik: 0.3 }).hart(zx + diep / 2, vloer + asDiep, 7);
  pdf.tekst(`Gat voor de as, ${String(HOUT.as + 0.5).replace(".", ",")} mm`, zx + diep / 2 + 8, vloer + asDiep - 3, { maat: 3 });
  pdf.pad([[zx + diep, zy], [zx + diep, zy + hoogte]], { lijn: "#1f5aa6", dik: 0.8 }).tekst("achterkant", zx + diep - 2, zy + 6, { maat: 3, lijn: "right", kleur: "#1f5aa6" });
  const rx = 122;
  let ry = 40;
  pdf.tekst("De rest van de kast", rx, ry, { maat: 4.8, dik: true });
  ry += 7;
  for (const [wat, maatje] of [["Vloer, 1×", `${TONEEL.breed} × ${diep} mm, met de gaten van het volgende blad`], ["Geleider, 1×", `${TONEEL.breed} × 40 mm, met dezelfde gaten`], ["Bodem, 1×", `${TONEEL.breed} × ${diep} mm`], ["Achterwand, 1×", `${TONEEL.breed + dik * 2} × ${hoogte} mm, triplex van 3 mm`], ["Dak, 1×", `${TONEEL.breed + dik * 2 + 16} × ${diep + 14} mm`], ["As", `rondhout ${HOUT.as} mm, ${TONEEL.breed + dik * 2 + 45} mm lang`], ["Zwengel", "latje van 50 mm met twee gaten, en een stukje rondhout als handvat"]]) { pdf.tekst(wat, rx, ry, { maat: 3.6, dik: true }); ry = pdf.alinea(maatje, rx, ry + 5, 74, { maat: 3.6 }) + 2.4; }
  voet("Print op 100%");

  // ---------- Vloer en geleider ----------
  pdf.pagina(true);
  const [vx, vy] = [(297 - TONEEL.breed) / 2, 22];
  const midden = 297 / 2;
  pdf.tekst("Vloer en geleider", vx, 15, { maat: 6, dik: true }).tekst("Zaag de vierkante gaten iets te krap en vijl ze bij", vx + TONEEL.breed, 15, { maat: 3.4, kleur: "#5b6476", lijn: "right" });
  const bezet = new Map();
  for (const d of kast.delen) if (d.beweger !== "vast") { bezet.set(d.plek, d.beweger); if (d.beweger === "twee") bezet.set(d.plek + 1, "twee"); }
  for (const [y0, h, wat] of [[vy, diep, "Vloer (voorkant onder)"], [vy + diep + 14, 40, "Geleider"]]) {
    pdf.blok(vx, y0, TONEEL.breed, h, { dik: 0.35 }).tekst(wat, vx + 3, y0 + 5.4, { maat: 3.4, dik: true });
    const hart = y0 + h / 2;
    pdf.pad([[vx, hart], [vx + TONEEL.breed, hart]], { dik: 0.12, streep: [2, 2] });
    for (const [plek, b] of bezet) {
      const gx = midden + PLEKKEN[plek];
      if (b === "draai") pdf.cirkel(gx, hart, (HOUT.as + 0.5) / 2, { dik: 0.3 }).hart(gx, hart, 2);
      else pdf.blok(gx - (HOUT.lat + 0.5) / 2, hart - (HOUT.lat + 0.5) / 2, HOUT.lat + 0.5, HOUT.lat + 0.5, { dik: 0.3 }).hart(gx, hart, 2);
      pdf.cirkel(gx, hart - 11, 2.4, { vul: KLEUREN[plek], lijn: null }).tekst(`${plek + 1}`, gx + 4, hart - 9.8, { maat: 3.4 });
    }
  }
  pdf.tekst(`Hart op hart ${TUSSEN} mm. Zet de schijven recht onder de gaten.`, vx, vy + diep + 14 + 40 + 8, { maat: 3.4, kleur: "#5b6476" });
  voet("Print op 100%");
  return pdf.blob(naam);
}
function rondVak(x, y, b, h, r) {
  const uit = [];
  for (const [cx, cy, van] of [[x + b - r, y + r, -90], [x + b - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let a = 0; a <= 90; a += 15) uit.push([cx + Math.cos((van + a) * RAD) * r, cy + Math.sin((van + a) * RAD) * r]);
  return uit;
}

/** Het blad met uitleg en de knop. */
export function afdrukBlad(kast, { el, knop, terug, zeg }) {
  const naam = `${(kast.naam || "Zwengelkastje").replace(/[^\p{L}\p{N} _-]+/gu, "").trim() || "Zwengelkastje"}.pdf`;
  const bezig = el("p", "zw-uitleg", "Op papier krijg je de schijven, de figuren, het achterdoek en de kast, allemaal op ware grootte. Zaag je het uit triplex, dan draait het echt.");
  const rij = el("div", "zw-rij");
  const maak = knop("zw-hoofd", "Maak de pdf", async () => {
    maak.disabled = true;
    maak.textContent = "Even tekenen…";
    try {
      const blob = await maakPdf(kast);
      const adres = URL.createObjectURL(blob);
      const open = el("a", "zw-hoofd", "Open de pdf");
      Object.assign(open, { href: adres, target: "_blank", rel: "noopener" });
      const haal = el("a", "zw-gewoon zw-link", "Bewaar");
      Object.assign(haal, { href: adres, download: naam });
      const bestand = new File([blob], naam, { type: "application/pdf" });
      const deel = navigator.canShare?.({ files: [bestand] }) ? knop("zw-gewoon", "Delen", () => navigator.share({ files: [bestand], title: naam }).catch(() => {})) : null;
      rij.replaceChildren(...[open, haal, deel].filter(Boolean));
      open.focus();
    } catch (fout) {
      console.warn(fout);
      maak.disabled = false;
      maak.textContent = "Maak de pdf";
      zeg("De pdf maken lukte niet. Probeer het nog een keer.");
    }
  });
  rij.append(maak);
  const melding = el("p", "zw-melding");
  melding.hidden = true;
  return [el("div", "zw-titel", el("h2", "", "Naar het hout"), knop("zw-gewoon", "Terug", terug)), bezig, melding, rij,
    el("ul", "zw-punten", el("li", "", "Print op 100%, niet passend maken. Op het eerste blad controleer je dat met een pinpas."), el("li", "", "Je hebt triplex van 6 mm nodig, een figuurzaag en een middag."), el("li", "", "Alleen een figuur op karton of een schijf om mee te spelen kan natuurlijk ook."))];
}
