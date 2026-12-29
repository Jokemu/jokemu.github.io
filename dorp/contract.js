// De overeenkomst uit de kluis van de Notenbank: één A4'tje om te printen en met de hand te tekenen.
// `tekenContract` tekent in millimeters op een canvas. Hetzelfde plaatje staat op het scherm en in de pdf.

import { maakVel, zetVel } from "./papier.js?v=3";
import { eekhoorn, eekhoornogen, eikel } from "./notenbankgebouw.js?v=1";
import { Pdf } from "./pdf.js?v=1";

const INKT = "#1f2a38";
const GROEN = "#2f5d50";
const ZACHT = "#5f6b62";
const KOP = '"Cormorant Garamond", Georgia, serif';
const TEKST = 'Overpass, "Helvetica Neue", Arial, sans-serif';

export const euro = (centen) => {
  const [heel, rest] = [Math.floor(centen / 100), centen % 100];
  return `€ ${heel.toLocaleString("nl-NL")}${rest ? `,${String(rest).padStart(2, "0")}` : ""}`;
};
const vol = (centen) => `€ ${(centen / 100).toLocaleString("nl-NL", { minimumFractionDigits: 2 })}`;
export const datum = (ms, kort = false) => new Date(ms).toLocaleDateString("nl-NL", { day: "numeric", month: kort ? "short" : "long", ...((!kort || new Date(ms).getFullYear() !== new Date().getFullYear()) && { year: "numeric" }) });

/** Wat er over het terugbetalen is afgesproken, in één zin. */
export function afspraakZin({ soort, bedrag, datum: dag } = {}, geld = euro) {
  if (soort === "maand" && bedrag) return `Er ${bedrag === 100 || geld === euro ? "komt" : "komen"} elke maand ${geld(bedrag)} terug. Eerder of meer mag altijd.`;
  if (soort === "datum" && dag) return `Alles is uiterlijk op ${datum(new Date(`${dag}T12:00`).getTime())} terug. Eerder of in delen mag altijd.`;
  return "Terugbetalen mag in delen, wanneer het uitkomt. Er is geen einddatum afgesproken.";
}

/** De golfjes van een ouderwets waardepapier, met in elke hoek een eikel. */
function sierrand(c, x, y, b, h) {
  const HOEK = 7.2;
  c.lineWidth = 0.14;
  for (const [x0, y0, dx, dy, lang] of [[x, y, 1, 0, b], [x + b, y, 0, 1, h], [x, y + h, 1, 0, b], [x, y, 0, 1, h]]) {
    const deel = lang - HOEK;
    const golven = Math.round(deel / 9);
    for (let k = 0; k < 7; k++) {
      c.strokeStyle = k % 2 ? "rgba(47, 93, 80, 0.75)" : "rgba(176, 128, 44, 0.75)";
      c.beginPath();
      for (let s = 0; s <= deel; s += 0.5) {
        const uit = Math.sin((s / deel) * Math.PI * 2 * golven + (k * Math.PI * 2) / 7) * 2.1;
        const l = s + HOEK / 2;
        c.lineTo(x0 + dx * l + dy * uit, y0 + dy * l + dx * uit);
      }
      c.stroke();
    }
  }
  c.strokeStyle = GROEN;
  c.lineWidth = 0.35;
  c.strokeRect(x - 3.6, y - 3.6, b + 7.2, h + 7.2);
  c.lineWidth = 0.2;
  c.strokeRect(x + 3.6, y + 3.6, b - 7.2, h - 7.2);
  for (const [hx, hy] of [[x, y], [x + b, y], [x, y + h], [x + b, y + h]]) {
    c.fillStyle = "#ffffff"; c.fillRect(hx - 3.6, hy - 3.6, 7.2, 7.2);
    c.strokeStyle = GROEN; c.lineWidth = 0.25; c.strokeRect(hx - 3.6, hy - 3.6, 7.2, 7.2);
    eikel({ vorm: vormOp(c), lijn: lijnOp(c) }, hx, hy, 0.52);
  }
}

function regels(c, tekst, breed) {
  const uit = [];
  let nu = "";
  for (const w of tekst.split(" ")) { const samen = nu ? `${nu} ${w}` : w; if (nu && c.measureText(samen).width > breed) { uit.push(nu); nu = w; } else nu = samen; }
  return nu ? [...uit, nu] : uit;
}

/** Tekent het hele A4'tje. De context staat al op schaal: 1 is 1 millimeter. `res` is het aantal pixels per millimeter. */
export function tekenContract(c, lening, naamVan, res) {
  const [lener, gever] = [naamVan(lening.lener), naamVan(lening.gever)];
  const schrijf = (tekst, x, y, maat, { dik = 400, kleur = INKT, lijn = "left", letter = TEKST, schuin = "" } = {}) => { c.font = `${schuin} ${dik} ${maat}px ${letter}`; c.fillStyle = kleur; c.textAlign = lijn; c.fillText(tekst, x, y); };
  const alinea = (tekst, x, y, breed, maat, opties = {}) => { c.font = `${opties.dik || 400} ${maat}px ${opties.letter || TEKST}`; for (const r of regels(c, tekst, breed)) { schrijf(r, x, y, maat, opties); y += maat * 1.42; } return y; };
  const lijn = (x, y, b, kleur = "rgba(31, 42, 56, 0.55)") => { c.strokeStyle = kleur; c.lineWidth = 0.25; c.beginPath(); c.moveTo(x, y); c.lineTo(x + b, y); c.stroke(); };
  c.textBaseline = "alphabetic";
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, 210, 297);
  sierrand(c, 13, 13, 184, 271);

  // Kop
  const directeur = maakVel(66, 44, (p) => eekhoorn(p, 24, 0), { onder: 1, res: Math.max(1.5, res * 0.62), korrel: 0.4 });
  c.save(); c.beginPath(); c.rect(20, 18, 60, 38); c.clip(); c.translate(39.6, 55.6); c.scale(0.8, 0.8); zetVel(c, directeur, directeur.basis, -24, 0); eekhoornogen(c, 0, 0); c.restore();
  lijn(24, 55.6, 162, GROEN);
  schrijf("Overeenkomst", 186, 38, 15.5, { dik: 700, letter: KOP, kleur: GROEN, lijn: "right" });
  schrijf(`Notenbank, nummer ${String(lening.nr || 1).padStart(3, "0")}, ${datum(lening.op)}`, 186, 47, 4.4, { lijn: "right", kleur: ZACHT });

  // Wie, wat, hoeveel
  schrijf(`${lener} leent van ${gever}`, 105, 68, 7.4, { dik: 700, letter: KOP, lijn: "center" });
  schrijf(vol(lening.bedrag), 105, 81.5, 17, { dik: 700, letter: KOP, lijn: "center", kleur: GROEN });
  let y = 92.5;
  if (lening.waarvoor) { c.font = `400 4.6px ${TEKST}`; const [eerste, ...meer] = regels(c, `voor ${lening.waarvoor}`, 140); schrijf(meer.length ? `${eerste}…` : eerste, 105, y, 4.6, { lijn: "center", kleur: ZACHT }); }
  y = 104;
  schrijf("Dit spreken we af", 26, y, 6.4, { dik: 700, letter: KOP });
  y += 7.6;
  const punten = [
    `${lener} krijgt dit bedrag van ${gever} te leen en betaalt het helemaal terug.`,
    afspraakZin(lening.afspraak),
    "Er komt geen rente bij.",
    "Elke betaling schrijven we op in de kluis van de Notenbank. Eén eikel is daar één euro.",
    "Is alles terug, dan komt er een stempel op en is dit contract klaar.",
  ];
  punten.forEach((t, i) => { eikel({ vorm: vormOp(c), lijn: lijnOp(c) }, 28.4, y - 1.7, 0.42); y = alinea(t, 34, y, 150, 4.4) + 1.3; });

  // Met de hand
  y = Math.max(y + 7, 158);
  schrijf("Goed voor", 26, y, 4.4);
  lijn(49, y + 0.8, 137);
  schrijf(`${lener} schrijft hier met de hand het bedrag voluit in letters.`, 49, y + 5.4, 3.3, { kleur: ZACHT });
  y += 14;
  for (const [x, rol, naam] of [[26, "De lener", lener], [109, "De uitlener", gever]]) {
    schrijf(`${rol}: ${naam}`, x, y, 5.4, { dik: 700, letter: KOP });
    for (const [i, t] of ["Volledige naam", "Adres", "Plaats en datum"].entries()) { lijn(x, y + 10.4 + i * 10.2, 77); schrijf(t, x, y + 13.6 + i * 10.2, 2.9, { kleur: ZACHT }); }
    c.fillStyle = "rgba(47, 93, 80, 0.06)"; c.beginPath(); c.roundRect(x, y + 36.6, 77, 20, 1.5); c.fill();
    schrijf("Handtekening", x + 2.4, y + 40.4, 2.9, { kleur: ZACHT });
  }
  // Het strookje onderaan: tien eikels en verder niks, dus wie het ziet hangen weet van niks
  y = 248;
  c.strokeStyle = "rgba(31, 42, 56, 0.55)"; c.lineWidth = 0.25; c.setLineDash([2, 1.6]); c.beginPath(); c.moveTo(17, y); c.lineTo(193, y); c.stroke(); c.setLineDash([]);
  schrijf(`Knip dit strookje af en hang het op. Bij elke ${euro(Math.round(lening.bedrag / 10))} die terug is kleur je een eikel in.`, 105, y - 7.4, 3.5, { lijn: "center", kleur: ZACHT });
  schrijf("Er staat niks bij, dus niemand weet wat het is.", 105, y - 2.6, 3.5, { lijn: "center", kleur: ZACHT });
  for (let i = 0; i < 10; i++) eikelLijn(c, 33 + i * 16, y + 16.6, 1.65);
}

// De eikels van het gebouw, maar dan zonder schaduwen, want dit gaat naar de printer
const vormOp = (c) => (kleur, pad) => { c.beginPath(); pad(c); c.fillStyle = kleur; c.fill(); };
const lijnOp = (c) => (kleur, dik, punten) => { c.strokeStyle = kleur; c.lineWidth = dik; c.lineCap = "round"; c.beginPath(); punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
function eikelLijn(c, x, y, m) {
  const omtrek = (kleur, pad) => { c.beginPath(); pad(c); c.strokeStyle = GROEN; c.lineWidth = 0.35; c.lineJoin = "round"; c.stroke(); };
  eikel({ vorm: omtrek, lijn: (kleur, dik, punten) => lijnOp(c)(GROEN, 0.5, punten) }, x, y, m);
}

function plaat(lening, naamVan, res) {
  const doek = document.createElement("canvas");
  doek.width = Math.round(210 * res); doek.height = Math.round(297 * res);
  const c = doek.getContext("2d");
  c.scale(res, res);
  tekenContract(c, lening, naamVan, res);
  return doek;
}
const letters = () => Promise.all([document.fonts.load(`700 40px ${KOP}`), document.fonts.load(`400 40px ${TEKST}`)]).catch(() => {});

/** Het contract als plaatje voor op het scherm. */
export async function contractPlaat(lening, naamVan, breed) {
  await letters();
  return plaat(lening, naamVan, breed / 210);
}
/** En als pdf, scherp genoeg voor de printer. */
export async function contractPdf(lening, naamVan) {
  await letters();
  const pdf = new Pdf().pagina();
  await pdf.beeld(plaat(lening, naamVan, 10), 0, 0, 210, 297, 0.9);
  return pdf.blob(`Overeenkomst ${String(lening.nr || 1).padStart(3, "0")}`);
}
