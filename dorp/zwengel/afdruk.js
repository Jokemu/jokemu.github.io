// Eén figuur uit een kastje namaken van hout: een doosje met een zwengel, één schijf en één stok. Maakt een pdf van drie
// A4'tjes op ware grootte. Bewust niet de hele kast: dit past op een A3 triplex en krijg je in een middag af.
//
// Alle hoogtes in MAAT gelden vanaf de bovenkant van de vloer, omlaag is plus. `reken` zet ze om naar de lengte van de stok
// en kijkt of alles vrij loopt; de test loopt daar alle figuren mee langs.

import { FIGUREN } from "./figuren.js?v=1";
import { MAX, MIN, WIEL, baan, druk, hoogte, rand } from "./nok.js?v=1";
import { TONEEL } from "./kast.js?v=1";
import { GROOT, KLEUREN, doekVel, figuurVel, randVel } from "./teken.js?v=1";
import { Pdf } from "./pdf.js?v=1";

const RAD = Math.PI / 180;
export const MAAT = {
  dik: 6, // triplex
  dun: 3, // triplex voor achterwand, voorkant en figuur
  as: 8, // rondhout
  lat: 8, // vierkant latje, de stok
  breed: 80, // binnenmaat van links naar rechts
  diep: 100, // binnenmaat van voor naar achter
  geleider: 16, // bovenkant van de geleider
  hart: 82, // hart van de as
  bodem: 130, // bovenkant van de bodem
  schroef: 5, // het hart van het wieltje zit zo ver boven het ondereind van de stok
  naast: 8, // de schijf zit zo ver rechts van het midden: onder het wieltje, een ringetje naast de stok
  vrij: 2, // zo ver hangt het figuur in de laagste stand boven de vloer
};
const KRUK = 34; // van as tot handvat; langer en je vingers raken de tafel
const mm = (x) => `${Math.round(x)} mm`;

/** Alles wat voor dit figuur uit te rekenen valt. */
export function reken(deel) {
  const f = FIGUREN[deel.figuur];
  const b = baan(deel.nokken[0]);
  const hoogtes = Array.from({ length: 360 }, (_, g) => hoogte(b, g));
  const [laag, hoog] = [Math.min(...hoogtes), Math.max(...hoogtes)];
  const maat = Math.min(GROOT * (deel.groot || 1), 92 / f.breed, 100 / f.hoog);
  const [breed, lang] = [f.breed * maat, f.hoog * maat];
  const achter = Math.min(30, Math.max(12, lang * 0.55)); // zoveel van de stok zit achter het figuur
  const wielLaag = MAAT.hart - (MIN + WIEL + laag); // hart van het wieltje in de laagste stand
  const wielHoog = MAAT.hart - (MIN + WIEL + hoog);
  const stok = Math.ceil(MAAT.schroef + wielLaag + MAAT.vrij + achter);
  const verstopt = Math.max(0, -(deel.hoog || 0)); // zoveel zat er op het scherm achter de voorkant
  const voor = Math.round(Math.min(lang + 2, 16 + verstopt * 0.8));
  const steilst = Math.max(...Array.from({ length: 360 }, (_, g) => druk(b, g)));
  return {
    laag, hoog, maat, breed, lang, achter, stok, voor, steilst, slag: hoog - laag,
    // Wat er over is: tussen wieltje en geleider, tussen stok en as, schijf en bodem, schijf en voorkant, en onder de geleider om hem erin te steken
    ruimte: {
      wielGeleider: wielHoog - WIEL - (MAAT.geleider + MAAT.dik),
      stokAs: MAAT.hart - MAAT.as / 2 - (wielLaag + MAAT.schroef),
      schijfBodem: MAAT.bodem - MAAT.hart - MAX,
      schijfVoor: MAAT.diep / 2 - MAX,
      insteken: MAAT.bodem - (MAAT.geleider + MAAT.dik) - stok,
      stokInVloer: stok - MAAT.schroef - wielLaag, // steekt in de laagste stand boven de vloer uit
    },
  };
}

/** Welke figuren uit een kastje kun je zo namaken? Alleen die op één stok. */
export const teMaken = (kast) => kast.delen.filter((d) => d.beweger === "stok" && FIGUREN[d.figuur]);

const cirkelGat = (pdf, x, y, d, kruis = 5) => pdf.cirkel(x, y, d / 2, { dik: 0.3 }).hart(x, y, kruis);

export async function maakPdf(kast, deel) {
  const pdf = new Pdf();
  const f = FIGUREN[deel.figuur];
  const r = reken(deel);
  const { dik, dun, as, lat, breed, diep, geleider, hart, bodem, naast } = MAAT;
  const kleur = KLEUREN[deel.plek] || KLEUREN[0];
  const hoogKast = bodem + dik;
  const grijs = "#5b6476";
  const voet = () => pdf.tekst(`${f.naam}, blad ${pdf.paginas.length} van 3`, 12, pdf.h - 8, { maat: 3, kleur: grijs }).tekst("Print op 100%, niet passend maken", pdf.b - 12, pdf.h - 8, { maat: 3, kleur: grijs, lijn: "right" });

  // ---------- Blad 1: uitleg ----------
  pdf.pagina();
  pdf.tekst(`${f.naam} van hout`, 15, 24, { maat: 10, dik: true });
  pdf.tekst(`Uit het kastje "${kast.naam || "zonder naam"}". Eén zwengel, één schijf, één stok.`, 15, 31, { maat: 4, kleur: grijs });
  tekenVoorbeeld(pdf, 15, 40, r, deel, kleur);
  let y = 43;
  pdf.tekst("Klopt de maat?", 112, y, { maat: 4.4, dik: true });
  y = pdf.alinea("Leg een pinpas op dit vak. Past hij precies, dan klopt alles.", 112, y + 6, 84, { maat: 3.5 });
  pdf.pad(rondVak(112, y, 85.6, 53.98, 3.2), { dicht: true, dik: 0.3 }).tekst("Pinpas", 154.8, y + 28, { maat: 4, kleur: "#8a93a5", lijn: "center" });
  y += 66;
  pdf.tekst("Dit heb je nodig", 112, y, { maat: 4.8, dik: true });
  y += 6.5;
  const lijst = [
    `Triplex van ${dik} mm, een stuk van A3`,
    `Triplex van ${dun} mm, een stuk van A4`,
    `Rondhout van ${as} mm, 20 cm`,
    `Vierkant latje van ${lat} × ${lat} mm, ${Math.ceil((r.stok + 15) / 10)} cm`,
    "Een schroefje van 3 × 12 mm met een ringetje",
    "Kleine spijkertjes, houtlijm, papierlijm, schuurpapier",
    "Figuurzaag, en boren van 2, 3,5, 8 en 8,5 mm",
  ];
  for (const t of lijst) { pdf.cirkel(114, y - 1.1, 0.7, { vul: "#c8452a", lijn: null }); y = pdf.alinea(t, 117, y, 80, { maat: 3.5 }) + 0.9; }

  y = 176.5;
  pdf.tekst("Zo doe je het", 15, y, { maat: 4.8, dik: true });
  y += 6.8;
  const stappen = [
    "Plak blad 2 en de bovenste helft van blad 3 op het dikke triplex, de rest op het dunne, met papierlijm.",
    "Van de zijkant heb je er twee nodig. Plak twee stukken triplex met tape op elkaar en zaag en boor ze samen, dan zitten de gaten precies tegenover elkaar. Doe hetzelfde met de vloer en de geleider.",
    `De as draait in de zijkanten, dus daar boor je 8,5 mm. In de schijf, de ringen en de zwengel boor je ${as} mm, want die moeten klemmen. In het wieltje 3,5 mm.`,
    "Zaag de vierkante gaten iets te krap en vijl ze bij tot het latje er los doorheen glijdt.",
    "Lijm de vloer, de geleider en de bodem tussen de zijkanten, op de stippellijnen. Spijker de achterwand erop. De voorkant blijft open.",
    `Zaag de stok af op ${mm(r.stok)}. Boor met 2 mm een gaatje in de rechterkant, ${MAAT.schroef} mm van onderen, en schroef daar het wieltje op, met het ringetje ertussen. Het moet los draaien.`,
    "Steek de stok van onderen door de geleider en de vloer, en plak hem met tape in de hoogste stand vast.",
    `Zaag de as op ${mm(breed + dik * 2 + 25)}. Steek hem van rechts door de zijkant, schuif er een ring, de schijf en de andere ring op, en dan door de linkerkant.`,
    `Zet de schijf recht onder het wieltje, ${naast} mm rechts van het midden, en lijm hem vast. Lijm de ringen net niet tegen de zijkanten aan. Lijm de zwengel op de as en haal de tape weg.`,
    `Draai tot de stok op zijn laagst staat. Lijm het figuur voorop, met de onderkant ${MAAT.vrij} mm boven de vloer. Lijm de voorrand tegen de voorkant van de vloer. Draaien doe je met de bovenkant naar je toe.`,
  ];
  stappen.forEach((t, i) => { pdf.tekst(`${i + 1}`, 15, y, { maat: 3.5, dik: true, kleur: "#1f5aa6" }); y = pdf.alinea(t, 21, y, 174, { maat: 3.5, regel: 1.34 }) + 0.6; });
  y += 2;
  const let_op = `Loopt hij zwaar, wrijf dan kaarsvet op de stok en de rand van de schijf.${r.steilst > 36 ? " Deze schijf heeft een steil stuk, dus schuur de vierkante gaten goed glad." : ""} Zakt hij niet vanzelf, plak dan een moer onder aan de stok. Nagerekend, maar nog nooit gebouwd: probeer eerst een schijf van dik karton.`;
  pdf.pad([[15, y - 3.6], [15, y + 9]], { lijn: "#c8452a", dik: 0.8 });
  pdf.alinea(let_op, 18.5, y, 176, { maat: 3.5, regel: 1.34 });
  voet();

  // ---------- Blad 2: triplex 6 mm ----------
  pdf.pagina();
  pdf.tekst(`Triplex van ${dik} mm`, 11, 13, { maat: 5.4, dik: true });
  const deelTekst = (t, x, y0, klein = "") => { pdf.tekst(t, x, y0, { maat: 3.4, dik: true }); if (klein) pdf.tekst(klein, x, y0 + 4.2, { maat: 3, kleur: grijs }); };
  pdf.blok(11, 17, diep, hoogKast, { dik: 0.35 });
  for (const [van, t] of [[0, "Vloer"], [geleider, "Geleider"], [bodem, "Bodem"]]) pdf.blok(11, 17 + van, diep, dik, { dik: 0.18, streep: [1.6, 1.4] }).tekst(t, 11 + diep - 3, 17 + van + 4.1, { maat: 2.8, kleur: grijs, lijn: "right" });
  cirkelGat(pdf, 11 + diep / 2, 17 + hart, as + 0.5, 7);
  deelTekst("Zijkant, 2×", 14, 48, "Gat van 8,5 mm");
  for (const [x, zy, wat, klein] of [[117, 17, "Vloer", "Zaag hem samen met de geleider"], [117, 17 + diep + 4, "Geleider", ""], [11, 17 + hoogKast + 4, "Bodem", "Zonder gat"]]) {
    pdf.blok(x, zy, breed, diep, { dik: 0.35 });
    const g = lat + 0.5;
    if (wat !== "Bodem") pdf.blok(x + breed / 2 - g / 2, zy + diep / 2 - g / 2, g, g, { dik: 0.3 }).hart(x + breed / 2, zy + diep / 2, 2.4);
    deelTekst(wat, x + 3, zy + 7, klein);
  }
  voet();

  // ---------- Blad 3: schijf en kleine delen, en het dunne triplex ----------
  pdf.pagina();
  pdf.tekst(`Ook triplex van ${dik} mm`, 11, 13, { maat: 5.4, dik: true });
  const [cx, cy] = [58, 64];
  const straal = rand(deel.nokken[0]);
  pdf.pad(Array.from({ length: 360 }, (_, g) => [cx + Math.sin(g * RAD) * straal[g], cy - Math.cos(g * RAD) * straal[g]]), { dicht: true, dik: 0.35 });
  cirkelGat(pdf, cx, cy, as, 6);
  pdf.pad([[cx, cy - 7], [cx, cy - straal[0] + 1.5]], { lijn: kleur, dik: 1 }).cirkel(cx, cy, 9.4, { lijn: kleur, dik: 1 });
  deelTekst("Schijf, van rechts gezien", 11, 21);
  deelTekst("Wieltje", 118, 21); pdf.cirkel(124, 32, WIEL, { dik: 0.35 }).cirkel(124, 32, 1.75, { dik: 0.25 }).hart(124, 32, 3);
  deelTekst("Ring, 2×", 142, 21); for (const x of [151, 174]) { pdf.cirkel(x, 34, 9.5, { dik: 0.35 }); cirkelGat(pdf, x, 34, as, 3); }
  deelTekst("Zwengel", 118, 54, "In het ene gat de as, in het andere 3 cm rondhout");
  pdf.pad(rondVak(118, 62, KRUK + 16, 16, 7.9), { dicht: true, dik: 0.35 }); cirkelGat(pdf, 126, 70, as, 3); cirkelGat(pdf, 126 + KRUK, 70, as, 3);
  pdf.pad([[11, 112], [199, 112]], { dik: 0.15, streep: [1, 1.6] });
  pdf.tekst(`Triplex van ${dun} mm`, 11, 120, { maat: 5.4, dik: true });
  // Achterwand met een stuk van het achterdoek, voorrand, figuur
  const RES = 9;
  const doek = doekVel(kast.doek, 8);
  const [aw, ah] = [breed + dik * 2, TONEEL.hoog];
  const stuk = document.createElement("canvas");
  stuk.width = aw * 8; stuk.height = ah * 8;
  const midden = klemTussen((TONEEL.breed - aw) / 2 + (deel.plek - 2) * 26, 0, TONEEL.breed - aw);
  stuk.getContext("2d").drawImage(doek.basis, (9 + midden) * 8, 9 * 8, stuk.width, stuk.height, 0, 0, stuk.width, stuk.height);
  await pdf.beeld(stuk, 11, 126, aw, ah, 0.88);
  pdf.blok(11, 126, aw, ah, { dik: 0.3 });
  pdf.alinea(`Achterdoek. De achterwand zelf is ${aw} × ${ah + hoogKast} mm: het doek boven de vloer, kaal hout eronder.`, 11, 126 + ah + 5, aw, { maat: 3, kleur: grijs });
  const voor = randVel(kast.rand, 8);
  const vs = document.createElement("canvas");
  vs.width = aw * 8; vs.height = r.voor * 8;
  const vc = vs.getContext("2d");
  vc.drawImage(voor.basis, (9 + 40) * 8, 12 * 8, aw * 8, 24 * 8, 0, 0, aw * 8, 24 * 8);
  if (r.voor > 20) { const rijH = 6; for (let q = 20; q < r.voor; q += rijH) vc.drawImage(voor.basis, (9 + 40) * 8, 26 * 8, aw * 8, rijH * 8, 0, q * 8, aw * 8, rijH * 8 + 1); }
  await pdf.beeld(vs, 108, 126, aw, r.voor, 0.92);
  pdf.tekst(`Voorrand, ${aw} × ${r.voor} mm. Zaag langs de tekening.`, 108, 126 + r.voor + 4.4, { maat: 3, kleur: grijs });
  const vel = figuurVel(deel.figuur, RES);
  const beeld = document.createElement("canvas");
  beeld.width = vel.basis.width; beeld.height = vel.basis.height;
  const d = beeld.getContext("2d");
  if (deel.spiegel) { d.translate(beeld.width, 0); d.scale(-1, 1); }
  d.drawImage(vel.basis, 0, 0);
  const [fw, fh] = [(vel.basis.width / RES) * r.maat, (vel.basis.height / RES) * r.maat];
  const fy = 126 + r.voor + 10;
  await pdf.beeld(beeld, 108 + (aw - fw) / 2, fy, fw, fh);
  pdf.tekst(`${f.naam}. Zaag langs de rand.`, 108 + aw / 2, Math.min(fy + fh + 3, 282), { maat: 3, kleur: grijs, lijn: "center" });
  voet();
  return pdf.blob(`${f.naam} van hout`);
}
const klemTussen = (x, a, b) => Math.min(b, Math.max(a, x));

/** Een doorsnede van voren, zodat je ziet waar alles zit. Op schaal 1 op 2. */
function tekenVoorbeeld(pdf, x0, y0, r, deel, kleur) {
  const s = 0.5;
  const { dik, breed, geleider, hart, bodem, as, lat, naast, schroef } = MAAT;
  const top = y0 + 62; // hier ligt de bovenkant van de vloer
  const mx = x0 + 32;
  const X = (x) => mx + x * s;
  const Y = (y) => top + y * s;
  const hout = "#ead2a8";
  const vak = (x, y, b, h, vul = hout) => pdf.blok(X(x), Y(y), b * s, h * s, { dik: 0.2, vul });
  const b2 = breed / 2;
  vak(-b2 - dik, 0, dik, bodem + dik); vak(b2, 0, dik, bodem + dik);
  for (const y of [0, geleider, bodem]) vak(-b2, y, breed, dik);
  vak(-b2 - dik - 5, hart - as / 2, breed + dik * 2 + 5 + 20, as, "#d9b27a");
  const wiel = hart - (MIN + WIEL + r.laag + r.slag / 2);
  // Stok, schijf (van opzij), wieltje, ringen
  vak(-lat / 2, wiel + schroef - r.stok, lat, r.stok, "#f3e3c3");
  const g = rand(deel.nokken[0]);
  const [op, neer] = [Math.max(MIN, r.laag + r.slag / 2 + MIN), Math.max(...g)];
  pdf.blok(X(naast - 3), Y(hart - op), 6 * s, (op + neer) * s, { dik: 0.25, vul: "#dfbd8a", lijn: "#1d2433" });
  pdf.blok(X(naast - 3), Y(hart - 1.5), 6 * s, 3 * s, { vul: kleur, lijn: null });
  vak(naast - 3, wiel - WIEL, 6, WIEL * 2, "#c69058");
  vak(-b2 + 0.5, hart - 9.5, 6, 19, "#dfbd8a"); vak(b2 - 6.5, hart - 9.5, 6, 19, "#dfbd8a");
  vak(b2 + dik + 14, hart - KRUK - 8, 6, KRUK + 16, "#dfbd8a"); vak(b2 + dik + 14, hart - KRUK - 4, 30, 8, "#d9b27a");
  const uitleg = (t, x, y, tx, ty) => { pdf.pad([[X(x), Y(y)], [tx, ty - 1]], { dik: 0.15, lijn: "#5b6476" }).tekst(t, tx + 0.8, ty, { maat: 3, kleur: "#1d2433" }); };
  const rx = x0 + 71;
  uitleg("vloer", b2 - 2, 3, rx, Y(0)); uitleg("geleider", b2 - 2, geleider + 3, rx, Y(geleider + 4));
  uitleg("stok", 3, 32, rx, Y(38)); uitleg("wieltje", naast + 3, wiel, rx, Y(64)); uitleg("schijf", naast + 3, hart + 14, rx, Y(hart + 26)); uitleg("ring", b2 - 1, hart + 7, rx, Y(hart + 40)); uitleg("bodem", b2 - 2, bodem + 3, rx, Y(bodem + 5));
  pdf.tekst("Van voren, half zo groot", x0, y0 + 3, { maat: 3, kleur: "#5b6476" });
  // Het figuur als vlak erboven
  const fh = Math.min(r.lang, 100) * s;
  const base = Y(wiel + schroef - r.stok + r.achter);
  pdf.blok(X(0) - (r.breed * s) / 2, base - fh, r.breed * s, fh, { dik: 0.2, lijn: "#8a93a5", streep: [1, 1] }).tekst("figuur", X(0), base - fh + 4, { maat: 3, kleur: "#5b6476", lijn: "center" });
}
function rondVak(x, y, b, h, r) {
  const uit = [];
  for (const [cx, cy, van] of [[x + b - r, y + r, -90], [x + b - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let a = 0; a <= 90; a += 15) uit.push([cx + Math.cos((van + a) * RAD) * r, cy + Math.sin((van + a) * RAD) * r]);
  return uit;
}
