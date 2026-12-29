// De overeenkomst uit de kluis van de Notenbank, twee A4'tjes om te printen en met de hand te tekenen: het contract zelf,
// en een blad om bij te houden wat er terug is. `BLADEN` tekenen in millimeters op een canvas. Hetzelfde plaatje staat op
// het scherm en in de pdf.

import { maakVel, zetVel } from "./papier.js?v=4";
import { eekhoorn, eekhoornogen, eikel } from "./notenbankgebouw.js?v=2";
import { Pdf } from "./pdf.js?v=1";

const INKT = "#1f2a38";
const GROEN = "#2f5d50";
const GOUD = "#b0802c";
const ZACHT = "#56625a";
const KOP = '"Cormorant Garamond", Georgia, serif';
const TEKST = 'Overpass, "Helvetica Neue", Arial, sans-serif';

export const euro = (centen) => {
  const [heel, rest] = [Math.floor(centen / 100), centen % 100];
  return `€ ${heel.toLocaleString("nl-NL")}${rest ? `,${String(rest).padStart(2, "0")}` : ""}`;
};
const vol = (centen) => `€ ${(centen / 100).toLocaleString("nl-NL", { minimumFractionDigits: 2 })}`;
export const datum = (ms, kort = false) => new Date(ms).toLocaleDateString("nl-NL", { day: "numeric", month: kort ? "short" : "long", ...((!kort || new Date(ms).getFullYear() !== new Date().getFullYear()) && { year: "numeric" }) });
const nummer = (l) => String(l.nr || 1).padStart(3, "0");

// ---------------------------------------------------------------------------
// De afspraken in woorden
// ---------------------------------------------------------------------------

const KLEIN = ["nul", "een", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien", "elf", "twaalf", "dertien", "veertien", "vijftien", "zestien", "zeventien", "achttien", "negentien"];
const TIEN = ["", "", "twintig", "dertig", "veertig", "vijftig", "zestig", "zeventig", "tachtig", "negentig"];
/** 250 wordt "tweehonderdvijftig". Tot een miljoen. */
export function inLetters(n) {
  if (n < 20) return KLEIN[n];
  if (n < 100) { const [t, e] = [TIEN[Math.floor(n / 10)], n % 10]; return e ? `${KLEIN[e]}${/e$/.test(KLEIN[e]) ? "ën" : "en"}${t}` : t; }
  if (n < 1000) { const [h, rest] = [Math.floor(n / 100), n % 100]; return `${h > 1 ? KLEIN[h] : ""}honderd${rest ? inLetters(rest) : ""}`; }
  const [d, rest] = [Math.floor(n / 1000), n % 1000];
  return `${d > 1 ? inLetters(d) : ""}duizend${rest ? ` ${inLetters(rest)}` : ""}`;
}
export const bedragInLetters = (centen) => { const [heel, rest] = [Math.floor(centen / 100), centen % 100]; return [heel && `${inLetters(heel)} euro`, rest && `${inLetters(rest)} cent`].filter(Boolean).join(" en "); };

/** Alle maanden waarin er iets terugkomt, met wat er daarna nog over is. Leeg als er niks per maand is afgesproken. */
export function schema({ bedrag, op, afspraak }) {
  if (afspraak?.soort !== "maand" || !afspraak.bedrag) return [];
  const begin = new Date(op);
  const uit = [];
  for (let over = bedrag, i = 1; over > 0 && i <= 1200; i++) {
    const deel = Math.min(over, afspraak.bedrag);
    over -= deel;
    uit.push({ maand: new Date(begin.getFullYear(), begin.getMonth() + i, 1).toLocaleDateString("nl-NL", { month: "long", year: "numeric" }), bedrag: deel, over });
  }
  return uit;
}

/** Wie er wat aan wie terugbetaalt, in één of twee zinnen. */
export function afspraakZin(lening, naamVan, geld = euro) {
  const { soort, bedrag, datum: dag } = lening.afspraak || {};
  const [lener, gever] = [naamVan(lening.lener), naamVan(lening.gever)];
  if (soort === "maand" && bedrag) {
    const plan = schema(lening);
    const laatste = plan.at(-1);
    const vast = (tekst) => tekst.replaceAll(" ", "\u00a0"); // blijft op één regel
    const keer = plan.length === 1 ? vast("Dat is één keer.") : `${vast(`Dat is ${plan.length} keer`)}${laatste.bedrag !== bedrag ? `, ${vast(`de laatste keer ${geld(laatste.bedrag)}`)}` : ""}.`;
    return `${lener} betaalt elke maand ${geld(bedrag)} terug aan ${gever}, vanaf ${plan[0].maand}. ${keer}`;
  }
  if (soort === "datum" && dag) return `${lener} betaalt alles uiterlijk op ${datum(new Date(`${dag}T12:00`).getTime())} terug aan ${gever}. In delen mag.`;
  return `${lener} betaalt alles terug aan ${gever}, in delen en wanneer het uitkomt. Er is geen einddatum.`;
}

/** De afspraken die er staan zolang je er zelf niks aan verandert. */
export const vasteRegels = (l, naamVan) => [
  "Eerder of meer terugbetalen mag altijd. Er komt geen rente bij.",
  l.afspraak?.soort !== "vrij" && `Lukt het een keer niet op tijd? Dan zegt ${naamVan(l.lener)} dat, en spreken ze samen een nieuwe dag af.`,
  "Elke betaling komt op het tweede blad te staan, met een paraaf van allebei.",
  "Er zijn twee exemplaren, voor allebei één. Achteraf verandert er niks meer aan.",
].filter(Boolean);
/** Zoveel eigen afspraken passen er leesbaar op het blad, en zo lang mogen ze zijn. */
export const MEESTE_REGELS = 7;
export const LANGSTE_REGEL = 160;

/** De eerste twee volgen uit wat er is ingevuld, de rest is vrij te kiezen (`regels`). */
const afspraken = (l, naamVan) => [
  `${naamVan(l.lener)} krijgt ${vol(l.bedrag)} te leen van ${naamVan(l.gever)}${l.waarvoor ? `, voor ${l.waarvoor}` : ""}.`,
  afspraakZin(l, naamVan),
  ...(l.regels || vasteRegels(l, naamVan)),
];

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

// De eikels van het gebouw, maar dan zonder schaduwen, want dit gaat naar de printer
const vormOp = (c) => (kleur, pad) => { c.beginPath(); pad(c); c.fillStyle = kleur; c.fill(); };
const lijnOp = (c) => (kleur, dik, punten) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = "round"; c.beginPath(); punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const eikeltje = (c, x, y, m) => eikel({ vorm: vormOp(c), lijn: lijnOp(c) }, x, y, m);
function eikelLijn(c, x, y, m) {
  const omtrek = (kleur, pad) => { c.beginPath(); pad(c); c.strokeStyle = GROEN; c.lineWidth = 0.35; c.lineJoin = "round"; c.stroke(); };
  eikel({ vorm: omtrek, lijn: (kleur, dik, punten) => lijnOp(c)(GROEN, 0.5, punten) }, x, y, m);
}

/** Een rozet van dunne lijnen, zoals op een bankbiljet. */
function rozet(c, x, y, r, { binnen = 0.45, blad = 12, lagen = 6, kleuren = [GROEN, GOUD], alfa = 0.6, dik = 0.12, plat = 1 } = {}) {
  c.save();
  c.globalAlpha = alfa;
  c.lineWidth = dik;
  for (let k = 0; k < lagen; k++) {
    c.strokeStyle = kleuren[k % kleuren.length];
    c.beginPath();
    for (let i = 0; i <= 720; i++) {
      const g = (i / 720) * Math.PI * 2;
      const s = r * (binnen + (1 - binnen) * (0.5 + 0.5 * Math.sin(g * blad + (k * Math.PI * 2) / lagen)));
      c.lineTo(x + Math.cos(g) * s, y + Math.sin(g) * s * plat);
    }
    c.stroke();
  }
  c.restore();
}

/** De golven van een ouderwets waardepapier, met in elke hoek een rozet en een eikel. */
function sierrand(c, x, y, b, h) {
  for (const [x0, y0, dx, dy, lang] of [[x, y, 1, 0, b], [x + b, y, 0, 1, h], [x, y + h, 1, 0, b], [x, y, 0, 1, h]]) {
    const deel = lang - 12;
    const golven = Math.round(deel / 13);
    for (let k = 0; k < 10; k++) {
      c.lineWidth = 0.13;
      c.strokeStyle = k % 2 ? "rgba(47, 93, 80, 0.85)" : "rgba(176, 128, 44, 0.85)";
      c.beginPath();
      for (let s = 0; s <= deel; s += 0.4) {
        const g = (s / deel) * Math.PI * 2 * golven;
        const uit = Math.sin(g + (k * Math.PI * 2) / 10) * (1.7 + 0.9 * Math.cos(g * 2));
        c.lineTo(x0 + dx * (s + 6) + dy * uit, y0 + dy * (s + 6) + dx * uit);
      }
      c.stroke();
    }
  }
  c.strokeStyle = GROEN;
  for (const [m, dik] of [[4.4, 0.55], [3.4, 0.16], [-3.4, 0.16], [-4.4, 0.3]]) { c.lineWidth = dik; c.strokeRect(x - m, y - m, b + m * 2, h + m * 2); }
  for (const [hx, hy] of [[x, y], [x + b, y], [x, y + h], [x + b, y + h]]) {
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(hx, hy, 6.4, 0, 7); c.fill();
    rozet(c, hx, hy, 6.4, { binnen: 0.55, blad: 9, lagen: 8, alfa: 0.9 });
    c.strokeStyle = GROEN; c.lineWidth = 0.3; c.beginPath(); c.arc(hx, hy, 6.6, 0, 7); c.stroke();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(hx, hy, 3.4, 0, 7); c.fill();
    eikeltje(c, hx, hy, 0.52);
  }
}

function regels(c, tekst, breed) {
  const uit = [];
  let nu = "";
  for (const w of tekst.split(" ")) { const samen = nu ? `${nu} ${w}` : w; if (nu && c.measureText(samen).width > breed) { uit.push(nu); nu = w; } else nu = samen; }
  return nu ? [...uit, nu] : uit;
}

/** Een pen voor op dit blad: tekst, een alinea en een invullijn. */
function pen(c) {
  const zet = (maat, dik, letter, schuin) => { c.font = `${schuin ? "italic " : ""}${dik} ${maat}px ${letter}`; };
  const schrijf = (tekst, x, y, maat, { dik = 400, kleur = INKT, lijn = "left", letter = TEKST, schuin = false, breed } = {}) => {
    zet(maat, dik, letter, schuin);
    if (breed) { const past = c.measureText(tekst).width; if (past > breed) zet((maat * breed) / past, dik, letter, schuin); }
    c.fillStyle = kleur; c.textAlign = lijn; c.fillText(tekst, x, y);
  };
  const alinea = (tekst, x, y, breed, maat, { regel = 1.4, ...opties } = {}) => { zet(maat, opties.dik || 400, opties.letter || TEKST, opties.schuin); for (const r of regels(c, tekst, breed)) { schrijf(r, x, y, maat, opties); y += maat * regel; } return y; };
  const lijn = (x, y, b, kleur = "rgba(31, 42, 56, 0.6)", dik = 0.25) => { c.strokeStyle = kleur; c.lineWidth = dik; c.beginPath(); c.moveTo(x, y); c.lineTo(x + b, y); c.stroke(); };
  return { schrijf, alinea, lijn };
}

/** Het zegel van de bank, met een lint. */
function zegel(c, x, y) {
  c.fillStyle = "#8f2b22"; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 1, y + 6); c.lineTo(x + d * 9.5, y + 18.6); c.lineTo(x + d * 5.6, y + 17.6); c.lineTo(x + d * 3.6, y + 21); c.lineTo(x - d * 3, y + 9); c.closePath(); c.fill(); }
  c.fillStyle = "#b0392e"; c.beginPath();
  for (let i = 0; i <= 96; i++) { const g = (i / 96) * Math.PI * 2; const r = 12 + 0.55 * Math.sin(g * 24); c.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); }
  c.fill();
  c.strokeStyle = "rgba(255, 240, 225, 0.75)"; for (const [r, dik] of [[10.6, 0.25], [6.7, 0.25]]) { c.lineWidth = dik; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  c.fillStyle = "#fff4e6"; c.font = `700 3px ${KOP}`; c.textAlign = "center";
  const rond = "NOTENBANK  *  BEWAARD IS BEWAARD  *  ";
  [...rond].forEach((t, i) => { c.save(); c.translate(x, y); c.rotate((i / rond.length) * Math.PI * 2 - Math.PI * 0.27); c.fillText(t, 0, -7.7); c.restore(); });
  eikel({ vorm: (kleur, pad) => vormOp(c)("#fff4e6", pad), lijn: (kleur, dik, punten) => lijnOp(c)("#fff4e6", dik, punten) }, x, y + 0.2, 1.05);
}

/** Het eerste blad: het contract. */
function blad1(c, l, naamVan, res) {
  const [lener, gever] = [naamVan(l.lener), naamVan(l.gever)];
  const { schrijf, alinea, lijn } = pen(c);
  rozet(c, 105, 150, 78, { binnen: 0.3, blad: 16, lagen: 10, alfa: 0.13, dik: 0.2 });
  sierrand(c, 13, 13, 184, 271);

  // De directeur in een medaillon
  c.fillStyle = "#24433a"; c.beginPath(); c.ellipse(105, 37, 13.4, 15, 0, 0, 7); c.fill();
  c.save(); c.beginPath(); c.ellipse(105, 37, 13.4, 15, 0, 0, 7); c.clip();
  c.fillStyle = "rgba(233, 199, 122, 0.2)";
  for (let i = 0; i < 22; i += 2) { const h = (g) => [105 + Math.cos((g / 22) * Math.PI * 2) * 40, 38 + Math.sin((g / 22) * Math.PI * 2) * 40]; c.beginPath(); c.moveTo(105, 38); c.lineTo(...h(i)); c.lineTo(...h(i + 1)); c.fill(); }
  const directeur = maakVel(66, 44, (p) => eekhoorn(p, 24, 0), { onder: 1, res: Math.max(1.5, res * 0.62), korrel: 0.4 });
  c.translate(102.8, 52.6); c.scale(0.66, 0.66); zetVel(c, directeur, directeur.basis, -24, 0); eekhoornogen(c, 0, 0);
  c.restore();
  c.strokeStyle = GOUD; c.lineWidth = 1.1; c.beginPath(); c.ellipse(105, 37, 14, 15.6, 0, 0, 7); c.stroke();
  c.strokeStyle = GROEN; c.lineWidth = 0.25; c.beginPath(); c.ellipse(105, 37, 15.2, 16.8, 0, 0, 7); c.stroke();
  schrijf("De Notenbank", 26, 33.5, 6.2, { dik: 700, letter: KOP, kleur: GROEN }); schrijf(`Nummer ${nummer(l)}`, 26, 39.4, 4, { kleur: ZACHT });
  schrijf("Opgemaakt op", 184, 33.5, 4, { lijn: "right", kleur: ZACHT }); schrijf(datum(l.op), 184, 39.4, 4.3, { lijn: "right" });
  schrijf("Overeenkomst", 105, 69.6, 16, { dik: 700, letter: KOP, kleur: GROEN, lijn: "center" });

  // Van wie, hoeveel, naar wie
  let y = 77;
  for (const [x, rol, naam, onder] of [[24, "Geeft te leen", gever, "en krijgt het terug"], [140, "Krijgt te leen", lener, "en betaalt het terug"]]) {
    c.fillStyle = "rgba(47, 93, 80, 0.08)"; c.strokeStyle = GROEN; c.lineWidth = 0.35; c.beginPath(); c.roundRect(x, y, 46, 25, 2); c.fill(); c.stroke();
    schrijf(rol, x + 23, y + 6.4, 3.8, { lijn: "center", kleur: ZACHT }); schrijf(naam, x + 23, y + 14.6, 9, { dik: 700, letter: KOP, lijn: "center", breed: 41 }); schrijf(onder, x + 23, y + 20.8, 3.8, { lijn: "center", kleur: ZACHT });
  }
  c.save(); c.beginPath(); c.rect(77, y - 2, 56, 29); c.clip(); rozet(c, 105, y + 11.5, 29, { binnen: 0.42, blad: 18, lagen: 10, plat: 0.46, alfa: 0.42 }); c.restore();
  c.strokeStyle = c.fillStyle = GOUD; c.lineWidth = 0.8; c.lineCap = "butt"; c.beginPath(); c.moveTo(72, y + 21.6); c.lineTo(134.5, y + 21.6); c.stroke(); c.beginPath(); c.moveTo(138.4, y + 21.6); c.lineTo(133.6, y + 19.2); c.lineTo(133.6, y + 24); c.fill();
  c.fillStyle = "rgba(255, 255, 255, 0.72)"; c.beginPath(); c.ellipse(105, y + 9.4, 24, 7.6, 0, 0, 7); c.fill();
  schrijf(vol(l.bedrag), 105, y + 13, 9.6, { dik: 700, lijn: "center", kleur: GROEN, breed: 46 });

  // De afspraken
  y = 113;
  schrijf("Dit spreken we af", 24, y, 7, { dik: 700, letter: KOP, kleur: GROEN });
  y += 7.4;
  // De handtekeningen staan vast, dus bij veel tekst worden de letters iets kleiner
  const lijst = afspraken(l, naamVan);
  const hoogte = ([m, regel]) => { c.font = `400 ${m}px ${TEKST}`; return lijst.reduce((som, t) => som + regels(c, t, 154).length * m * regel + m * 0.3, 0); };
  const maten = [[4.25, 1.36], [4.05, 1.36], [3.85, 1.36], [3.65, 1.34], [3.45, 1.32], [3.25, 1.3], [3.05, 1.28], [2.85, 1.26], [2.7, 1.22]];
  const [m, regel] = maten.find((q) => hoogte(q) < 60) || maten.at(-1);
  lijst.forEach((t, i) => { schrijf(`${i + 1}`, 24.6, y, m, { dik: 700, kleur: GOUD }); y = alinea(t, 31, y, 154, m, { regel }) + m * 0.3; });

  // Met de hand
  y = 184.6;
  const vooraf = `${lener} schrijft dit met de hand over: `;
  schrijf(vooraf, 24, y, 3.7, { kleur: ZACHT });
  const op = c.measureText(vooraf).width;
  schrijf(`goed voor ${bedragInLetters(l.bedrag)}`, 24 + op, y, 3.7, { dik: 700, breed: 162 - op });
  lijn(24, y + 11.4, 162);
  y = 204.6;
  for (const [x, naam, rol] of [[24, lener, "krijgt het te leen"], [112, gever, "geeft het te leen"]]) {
    c.font = `700 6.4px ${KOP}`; const na = c.measureText(naam).width + 2;
    schrijf(naam, x, y, 6.4, { dik: 700, letter: KOP }); schrijf(rol, x + na, y, 3.9, { kleur: ZACHT });
    for (const [i, t] of ["Volledige naam", "Adres", "Plaats en datum"].entries()) { lijn(x, y + 10.4 + i * 10.4, 74); schrijf(t, x, y + 13.7 + i * 10.4, 2.9, { kleur: ZACHT }); }
    c.fillStyle = "rgba(255, 255, 255, 0.85)"; c.strokeStyle = "rgba(47, 93, 80, 0.7)"; c.lineWidth = 0.3; c.beginPath(); c.roundRect(x, y + 37, 74, 23, 1.6); c.fill(); c.stroke();
    schrijf("Handtekening", x + 2.4, y + 41, 2.9, { kleur: ZACHT });
  }
  zegel(c, 105, y + 54.6);
  schrijf("Dit exemplaar is van", 24, 273.4, 3.7, { kleur: ZACHT }); lijn(58, 274, 34);
  schrijf("Blad 1 van 2", 186, 273.4, 3.7, { kleur: ZACHT, lijn: "right" });
}

const RIJEN = 20;
/** Het tweede blad: wat er terug is, en een strookje om op te hangen. */
function blad2(c, l, naamVan) {
  const [lener, gever] = [naamVan(l.lener), naamVan(l.gever)];
  const { schrijf } = pen(c);
  sierrand(c, 13, 13, 184, 271);
  schrijf("Wat er terug is", 105, 37, 13, { dik: 700, letter: KOP, kleur: GROEN, lijn: "center" });
  schrijf(`${lener} betaalt ${vol(l.bedrag)} terug aan ${gever}. Hoort bij overeenkomst ${nummer(l)}.`, 105, 45, 4.1, { lijn: "center", kleur: ZACHT, breed: 160 });

  const plan = schema(l);
  const betaald = l.betalingen || [];
  // Is er al iets terug, dan staat dat er vast. Anders het schema, als het op het blad past.
  let over = l.bedrag;
  const vast = betaald.length ? betaald.slice(-RIJEN).map((b) => ({ op: datum(b.op, true), bedrag: b.bedrag })) : plan.length <= RIJEN ? plan.map((q) => ({ maand: q.maand, bedrag: q.bedrag })) : [];
  if (betaald.length > RIJEN) over -= betaald.slice(0, -RIJEN).reduce((som, b) => som + b.bedrag, 0);
  const metMaand = !betaald.length && vast.length > 0;
  const kolommen = [[metMaand ? "Maand" : "Keer", 33], ["Betaald op", 25], ["Bedrag", 22], ["Nog terug", 22], [`Paraaf ${lener}`, 30], [`Paraaf ${gever}`, 30]];
  const [x0, y0, rij] = [24, 53, 8];
  c.fillStyle = GROEN; c.beginPath(); c.roundRect(x0, y0, 162, 8.6, [1.6, 1.6, 0, 0]); c.fill();
  let x = x0;
  for (const [naam, b] of kolommen) { schrijf(naam, x + 2.4, y0 + 5.9, 3.7, { kleur: "#ffffff", dik: 600, breed: b - 3.6 }); x += b; }
  for (let i = 0; i < RIJEN; i++) {
    const y = y0 + 8.6 + i * rij;
    if (i % 2) { c.fillStyle = "rgba(47, 93, 80, 0.07)"; c.fillRect(x0, y, 162, rij); }
    const v = vast[i];
    if (v) over -= v.bedrag;
    const tekst = [v?.maand || String(i + 1 + Math.max(0, betaald.length - RIJEN)), v?.op || "", v ? euro(v.bedrag) : "", v ? euro(Math.max(0, over)) : ""];
    x = x0;
    kolommen.forEach(([, b], k) => { if (tekst[k]) schrijf(tekst[k], x + 2.4, y + 5.5, 4, { kleur: k || v?.maand ? INKT : ZACHT, breed: b - 4 }); x += b; });
  }
  const onder = y0 + 8.6 + RIJEN * rij;
  c.strokeStyle = "rgba(47, 93, 80, 0.75)"; c.lineWidth = 0.3; c.strokeRect(x0, y0 + 8.6, 162, RIJEN * rij);
  x = x0; for (const [, b] of kolommen.slice(0, -1)) { x += b; c.lineWidth = 0.18; c.beginPath(); c.moveTo(x, y0 + 8.6); c.lineTo(x, onder); c.stroke(); }

  // Het strookje onderaan: tien eikels en verder niks, dus wie het ziet hangen weet van niks
  const y = 245;
  schrijf(`Knip dit strookje af en hang het op. Bij elke ${euro(Math.round(l.bedrag / 10))} die terug is kleur je een eikel in.`, 105, y - 12, 3.7, { lijn: "center", kleur: ZACHT, breed: 160 });
  schrijf("Er staat niks bij, dus niemand weet wat het is.", 105, y - 6.6, 3.7, { lijn: "center", kleur: ZACHT });
  c.strokeStyle = "rgba(31, 42, 56, 0.6)"; c.lineWidth = 0.25; c.setLineDash([2, 1.6]); c.beginPath(); c.moveTo(18, y); c.lineTo(192, y); c.stroke(); c.setLineDash([]);
  for (let i = 0; i < 10; i++) eikelLijn(c, 33 + i * 16, y + 18, 1.65);
}
const BLADEN = [blad1, blad2];

/** Eén blad op een eigen doek, met `res` pixels per millimeter. */
function plaat(blad, lening, naamVan, res) {
  const doek = document.createElement("canvas");
  doek.width = Math.round(210 * res); doek.height = Math.round(297 * res);
  const c = doek.getContext("2d");
  c.scale(res, res);
  c.textBaseline = "alphabetic";
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, 210, 297);
  BLADEN[blad](c, lening, naamVan, res);
  return doek;
}
const letters = () => Promise.all([document.fonts.load(`700 40px ${KOP}`), document.fonts.load(`400 40px ${TEKST}`), document.fonts.load(`600 40px ${TEKST}`)]).catch(() => {});

/** De twee bladen als plaatjes voor op het scherm. */
export async function contractPlaten(lening, naamVan, breed) {
  await letters();
  return BLADEN.map((_, i) => plaat(i, lening, naamVan, breed / 210));
}
/** En als pdf, scherp genoeg voor de printer. */
export async function contractPdf(lening, naamVan) {
  await letters();
  const pdf = new Pdf();
  for (const i of BLADEN.keys()) await pdf.pagina().beeld(plaat(i, lening, naamVan, 10), 0, 0, 210, 297, 0.9);
  return pdf.blob(`Overeenkomst ${nummer(lening)}`);
}
