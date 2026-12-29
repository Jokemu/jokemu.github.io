// Eén figuur uit een kastje namaken van hout: een doosje met een zwengel, één schijf en één stok. Maakt een pdf van vier
// A4'tjes op ware grootte: twee met uitleg, twee om op het hout te plakken. Bewust niet de hele kast: dit past op een A3 triplex en krijg je in een middag af.
//
// Alle hoogtes in MAAT gelden vanaf de bovenkant van de vloer, omlaag is plus. `reken` zet ze om naar de lengte van de stok
// en kijkt of alles vrij loopt; de test loopt daar alle figuren mee langs.

import { FIGUREN } from "./figuren.js?v=2";
import { MAX, MIN, WIEL, baan, druk, hoogte, rand } from "./nok.js?v=1";
import { TONEEL } from "./kast.js?v=1";
import { GROOT, KLEUREN, doekVel, figuurVel, randVel } from "./teken.js?v=2";
import { Pdf } from "../pdf.js?v=1";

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
  naast: 10, // de schijf zit zo ver rechts van het midden: onder het wieltje, met een tussenring van 3 mm naast de stok
  vrij: 2, // zo ver hangt het figuur in de laagste stand boven de vloer
};
/** Zo hoog komt de voorrand op het toneel boven de vloer uit. */
const RANDHOOG = { gras: 16, toonbank: 14, golven: 15, muur: 16, hek: 17, straat: 12, niks: 4 };
const GLAD = 0.2; // wrijving van hout op hout met kaarsvet ertussen
const KRUK = 34; // van as tot handvat; langer en je vingers raken de tafel
const mm = (x) => `${Math.round(x)} mm`;

/** Alles wat voor dit figuur uit te rekenen valt. */
export function reken(deel, randNaam = "gras") {
  const f = FIGUREN[deel.figuur];
  const b = baan(deel.nokken[0]);
  const hoogtes = Array.from({ length: 360 }, (_, g) => hoogte(b, g));
  const [laag, hoog] = [Math.min(...hoogtes), Math.max(...hoogtes)];
  let maat = Math.min(GROOT * (deel.groot || 1), 92 / f.breed, 100 / f.hoog);
  // De voorrand is zo hoog dat hij in de laagste stand evenveel van het figuur verstopt als op het scherm
  const randhoog = RANDHOOG[randNaam] || 14;
  const zicht = (lang) => Math.round(Math.min(lang + 2, Math.max(8, randhoog + MAAT.vrij - (deel.hoog || 0) - laag)));
  while (zicht(f.hoog * maat) + f.hoog * maat > 130) maat *= 0.98; // samen onder elkaar op het papier
  const [breed, lang] = [f.breed * maat, f.hoog * maat];
  const achter = Math.min(30, Math.max(12, lang * 0.55)); // zoveel van de stok zit achter het figuur
  const wielLaag = MAAT.hart - (MIN + WIEL + laag); // hart van het wieltje in de laagste stand
  const wielHoog = MAAT.hart - (MIN + WIEL + hoog);
  const stok = Math.ceil(MAAT.schroef + wielLaag + MAAT.vrij + achter);
  // Hoe schuiner de schijf duwt en hoe verder de stok onder de geleider uitsteekt, hoe eerder hij zich vastklemt
  const span = MAAT.geleider + MAAT.dik;
  const stroef = hoogtes.map((h, g) => {
    const uit = Math.max(0, MAAT.hart - (MIN + WIEL + h) - span);
    return GLAD * (Math.tan(Math.min(80, Math.max(0, druk(b, g))) * RAD) * ((2 * uit + span) / span) + (2 * MAAT.naast) / span);
  });
  return {
    laag, hoog, maat, breed, lang, achter, stok, randhoog, slag: hoog - laag,
    voor: zicht(lang) + MAAT.dik, // de voorrand bedekt ook de rand van de vloer
    zwaarst: Math.max(...stroef), // vanaf 1 klemt hij, ook met kaarsvet
    // Wat er over is: tussen wieltje en geleider, tussen stok en as, schijf en bodem, schijf en voorkant, en onder de geleider om hem erin te steken
    ruimte: {
      wielGeleider: wielHoog - WIEL - span,
      stokAs: MAAT.hart - MAAT.as / 2 - (wielLaag + MAAT.schroef),
      schijfBodem: MAAT.bodem - MAAT.hart - MAX,
      schijfVoor: MAAT.diep / 2 - MAX,
      insteken: MAAT.bodem - span - stok,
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
  const r = reken(deel, kast.rand);
  const { dik, dun, as, lat, breed, diep, geleider, hart, bodem, naast } = MAAT;
  const kleur = KLEUREN[deel.plek] || KLEUREN[0];
  const hoogKast = bodem + dik;
  const grijs = "#5b6476";
  const voet = () => pdf.tekst(`${f.naam}, blad ${pdf.paginas.length} van 4`, 12, pdf.h - 8, { maat: 3, kleur: grijs }).tekst("Print op 100%, niet passend maken", pdf.b - 12, pdf.h - 8, { maat: 3, kleur: grijs, lijn: "right" });

  // ---------- Blad 1: wat wordt het ----------
  pdf.pagina();
  pdf.tekst(`${f.naam} van hout`, 15, 25, { maat: 10, dik: true });
  pdf.tekst(`Uit het kastje "${kast.naam || "zonder naam"}". Eén zwengel, één schijf, één stok.`, 15, 32.5, { maat: 4.2, kleur: grijs });
  pdf.tekst("Klopt de maat?", 15, 46, { maat: 5, dik: true });
  let y = pdf.alinea("Print op 100% en leg een pinpas op dit vak. Past hij precies, dan klopt alles.", 15, 52.5, 85, { maat: 4 });
  pdf.pad(rondVak(15, y - 1, 85.6, 53.98, 3.2), { dicht: true, dik: 0.3 }).tekst("Pinpas", 57.8, y + 27, { maat: 4.4, kleur: "#8a93a5", lijn: "center" });
  y = 46;
  pdf.tekst("Dit heb je nodig", 112, y, { maat: 5, dik: true });
  y += 6.8;
  for (const t of [
    `Triplex van ${dik} mm, een stuk van A3`,
    `Triplex van ${dun} mm, een stuk van A4`,
    `Rondhout van ${as} mm, 20 cm`,
    `Vierkant latje van ${lat} × ${lat} mm, ${Math.ceil((r.stok + 15) / 10)} cm`,
    "Een schroefje van 3 × 16 mm",
    "Een moer (M6) als gewichtje",
    "Kleine spijkertjes en kaarsvet",
    "Houtlijm, papierlijm en tape",
    "Figuurzaag, vijltje, schuurpapier",
    "Boren van 2, 3,5, 8 en 8,5 mm",
  ]) { pdf.cirkel(114, y - 1.3, 0.8, { vul: "#c8452a", lijn: null }); y = pdf.alinea(t, 117.5, y, 80, { maat: 4 }) + 1.2; }
  const vak = tekenVoorbeeld(pdf, 15, 122, r, deel, kleur);
  await pdf.beeld(figuurPlaat(deel, r), vak.x, vak.y, vak.b, vak.h);
  voet();

  // ---------- Blad 2: zo doe je het ----------
  pdf.pagina();
  pdf.tekst("Zo doe je het", 15, 25, { maat: 7, dik: true });
  y = 36;
  const stappen = [
    `Plak blad 3 en de bovenste helft van blad 4 met papierlijm op het dikke triplex. De onderste helft van blad 4 komt op het dunne. Het achterdoek is de bovenkant van de achterwand: laat er onderaan ${mm(hoogKast)} kaal hout aan zitten, zodat hij ${breed + dik * 2} bij ${mm(TONEEL.hoog + hoogKast)} wordt.`,
    "Van de zijkant heb je er twee nodig. Plak twee stukken triplex met tape op elkaar en zaag en boor ze samen, dan zitten de gaten precies tegenover elkaar. Doe hetzelfde met de vloer en de geleider.",
    `De as draait in de zijkanten, dus daar boor je 8,5 mm. In de schijf, de ringen en de zwengel boor je ${as} mm, want die moeten klemmen. Het wieltje en de tussenring krijgen 3,5 mm.`,
    "Zaag de vierkante gaten iets te krap en vijl ze bij tot het latje er los doorheen glijdt.",
    "Neem de stippellijnen over op de tweede zijkant. Lijm de vloer, de geleider en de bodem ertussen en spijker de achterwand erop. De voorkant blijft open.",
    `Zaag de stok af op ${mm(r.stok)}. Boor met 2 mm een gaatje in de rechterkant, ${MAAT.schroef} mm van onderen. Schroef daar het wieltje op, met de tussenring ertussen. Het moet los draaien.`,
    "Wrijf de stok, de vierkante gaten en de rand van de schijf in met kaarsvet. Steek de stok van onderen door de geleider en de vloer, en plak hem met tape in de hoogste stand vast.",
    `Zaag de as op ${mm(breed + dik * 2 + 25)} en schuur hem tot alles er stroef overheen schuift. Steek hem van rechts door de zijkant. Schuif er een ring op, dan de schijf met de tekening naar rechts, en dan de andere ring. Steek hem door de linkerkant.`,
    `Zet de schijf recht onder het wieltje, ${naast} mm rechts van het midden, en lijm hem vast. Lijm de ringen net niet tegen de zijkanten aan.`,
    "Lijm de zwengel op de as, met 3 cm rondhout als handvat in het andere gat. Haal de tape weg.",
    `Draai tot de stok op zijn laagst staat. Lijm het figuur voorop, met de onderkant ${MAAT.vrij} mm boven de vloer. Lijm de voorrand tegen de vloer, met de onderkanten gelijk.`,
    "Draaien doe je met de bovenkant van de schijf naar je toe.",
  ];
  stappen.forEach((t, i) => { pdf.tekst(`${i + 1}`, 15, y, { maat: 4.2, dik: true, kleur: "#1f5aa6" }); y = pdf.alinea(t, 24, y, 170, { maat: 4.2, regel: 1.38 }) + 2; });
  y += 4;
  const hulp = `Zakt hij niet vanzelf, plak de moer dan links tegen de stok, helemaal onderaan. ${r.zwaarst > 0.85 ? "Deze schijf heeft een steil stuk en loopt daar zwaar, dus schuur alles goed glad. " : ""}Dit plan is nagerekend, maar nog nooit gebouwd. Probeer daarom eerst een schijf van dik karton.`;
  const einde = pdf.alinea(hulp, 24, y, 170, { maat: 4.2, regel: 1.38 });
  pdf.pad([[18, y - 4], [18, einde - 4.4]], { lijn: "#c8452a", dik: 0.9 });
  voet();

  // ---------- Blad 3: triplex 6 mm ----------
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

  // ---------- Blad 4: schijf en kleine delen, en het dunne triplex ----------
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
  deelTekst("Zwengel", 118, 54, "In het ene gat de as, in het andere het handvat");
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
  // Het kale stuk eronder past niet op dit blad: laat zien dat het doorgaat
  pdf.pad([[11, 126 + ah], [11, 126 + ah + 9]], { dik: 0.3, streep: [1.6, 1.4] }).pad([[11 + aw, 126 + ah], [11 + aw, 126 + ah + 9]], { dik: 0.3, streep: [1.6, 1.4] });
  pdf.alinea(`Achterwand. Hier gaat hij nog ${mm(hoogKast)} door, zonder papier. Samen ${aw} × ${ah + hoogKast} mm.`, 14, 126 + ah + 5, aw - 6, { maat: 3.2, dik: true });
  const voor = randVel(kast.rand, 8); // de vloer (y = 0) ligt op 33 mm van de bovenkant van het vel
  const vs = document.createElement("canvas");
  vs.width = aw * 8; vs.height = r.voor * 8;
  const vc = vs.getContext("2d");
  const top = 33 - r.randhoog - 0.4;
  const heel = Math.min(r.voor, r.randhoog + 5.6);
  for (let q = heel; q < r.voor; q += 5) vc.drawImage(voor.basis, 49 * 8, 33.4 * 8, aw * 8, 5 * 8, 0, q * 8, aw * 8, 5 * 8 + 1);
  vc.drawImage(voor.basis, 49 * 8, top * 8, aw * 8, heel * 8, 0, 0, aw * 8, heel * 8 + 1);
  await pdf.beeld(vs, 108, 126, aw, r.voor, 0.92);
  pdf.tekst(`Voorrand, ${aw} × ${r.voor} mm. Zaag langs de tekening.`, 108, 126 + r.voor + 4.4, { maat: 3, kleur: grijs });
  const vel = figuurVel(deel.figuur, RES);
  // Het wit eromheen bijsnijden, dan loopt het nergens overheen
  const wit = 7 * RES;
  const beeld = document.createElement("canvas");
  beeld.width = vel.basis.width - wit * 2; beeld.height = vel.basis.height - wit * 2;
  const d = beeld.getContext("2d");
  if (deel.spiegel) { d.translate(beeld.width, 0); d.scale(-1, 1); }
  d.drawImage(vel.basis, -wit, -wit);
  const [fw, fh] = [(beeld.width / RES) * r.maat, (beeld.height / RES) * r.maat];
  const fy = 126 + r.voor + 8;
  await pdf.beeld(beeld, 108 + (aw - fw) / 2, fy, fw, fh);
  pdf.tekst(`${f.naam}. Zaag langs de rand.`, 108 + aw / 2, fy + fh + 3, { maat: 3, kleur: grijs, lijn: "center" });
  deelTekst("Tussenring", 11, 272, "Tussen stok en wieltje"); pdf.cirkel(56, 273, 5, { dik: 0.35 }).cirkel(56, 273, 1.75, { dik: 0.25 }).hart(56, 273, 2.6);
  voet();
  return pdf.blob(`${f.naam} van hout`);
}
const klemTussen = (x, a, b) => Math.min(b, Math.max(a, x));

const RUIM = 2; // zoveel mm wit rond het figuur
/** Het figuur zoals het straks op de stok zit. */
function figuurPlaat(deel, r) {
  const RES = 8;
  const vel = figuurVel(deel.figuur, RES);
  const m = r.maat;
  const doek = document.createElement("canvas");
  doek.width = (r.breed + RUIM * 2) * RES; doek.height = (r.lang + RUIM * 2) * RES;
  const c = doek.getContext("2d");
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, doek.width, doek.height);
  c.scale(RES, RES);
  c.translate(RUIM + r.breed / 2, RUIM + r.lang);
  c.fillStyle = "#f3e3c3"; c.fillRect(-MAAT.lat / 2, -r.achter, MAAT.lat, r.achter + RUIM);
  c.strokeStyle = "#1d2433"; c.lineWidth = 0.28; c.strokeRect(-MAAT.lat / 2, -r.achter, MAAT.lat, r.achter + RUIM + 1);
  if (deel.spiegel) c.scale(-1, 1);
  c.scale(m, m);
  c.drawImage(vel.basis, -r.breed / m / 2 - 9, -r.lang / m - 9, vel.basis.width / RES, vel.basis.height / RES);
  return doek;
}

/** Een doorsnede van voren, zodat je ziet waar alles zit. Op driekwart van de echte maat. */
function tekenVoorbeeld(pdf, x0, y0, r, deel, kleur) {
  const s = 0.72;
  const { dik, dun, breed, geleider, hart, bodem, as, lat, naast, schroef } = MAAT;
  const top = y0 + 60; // hier ligt de bovenkant van de vloer
  const mx = x0 + 62;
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
  vak(lat / 2, wiel - 5, dun, 10, "#dfbd8a");
  vak(naast - 3, wiel - WIEL, 6, WIEL * 2, "#c69058");
  vak(-b2 + 0.5, hart - 9.5, 6, 19, "#dfbd8a"); vak(b2 - 6.5, hart - 9.5, 6, 19, "#dfbd8a");
  vak(b2 + dik + 14, hart - KRUK - 8, 6, KRUK + 16, "#dfbd8a"); vak(b2 + dik + 14, hart - KRUK - 4, 30, 8, "#d9b27a");
  const rx = x0 + 126;
  const uitleg = (t, x, y, ty) => { pdf.pad([[X(x), Y(y)], [rx, ty - 1.2]], { dik: 0.15, lijn: "#5b6476" }).tekst(t, rx + 1, ty, { maat: 4, kleur: "#1d2433" }); };
  uitleg("vloer", b2 - 2, 3, Y(-4)); uitleg("geleider", b2 - 2, geleider + 3, Y(geleider + 2));
  uitleg("stok", 3, 30, Y(27)); uitleg("wieltje", naast + 3, wiel, Y(38)); uitleg("schijf", naast + 3, hart + 14, Y(hart + 24)); uitleg("ring", b2 - 1, hart + 7, Y(hart + 14)); uitleg("bodem", b2 - 2, bodem + 3, Y(bodem + 5));
  uitleg("zwengel", b2 + dik + 20, hart - 22, Y(hart - 20));
  pdf.tekst("Van voren, iets kleiner dan echt", x0, y0 + 4, { maat: 3.6, kleur: "#5b6476" });
  // Hier komt het figuur: de onderkant een eindje onder de top van de stok
  const onder = Y(wiel + schroef - r.stok + r.achter);
  const [b, h] = [(r.breed + RUIM * 2) * s, (r.lang + RUIM * 2) * s];
  return { x: X(0) - b / 2, y: onder - h + RUIM * s, b, h };
}
function rondVak(x, y, b, h, r) {
  const uit = [];
  for (const [cx, cy, van] of [[x + b - r, y + r, -90], [x + b - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let a = 0; a <= 90; a += 15) uit.push([cx + Math.cos((van + a) * RAD) * r, cy + Math.sin((van + a) * RAD) * r]);
  return uit;
}
