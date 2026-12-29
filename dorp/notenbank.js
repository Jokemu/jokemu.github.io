// De Notenbank van binnen. Aan de voorkant een kast met potten noten, en een eekhoorn die er iets over te vertellen heeft.
// Achter de kast zit de kluis: wie de vier potten in de goede volgorde aantikt, ziet hem openschuiven. Daar staat wat er
// van wie geleend is en wat er nog terug moet, in eikels (één eikel is één euro). Geen herinneringen en geen rente, met
// opzet. Wordt pas geladen als je naar binnen gaat.
//
//   openNotenbank({ bank, stand: () => ({ leningen, slot }), lukt: () => true, wie: [{ email }], naamVan, rustig, dicht })

import { NOTEN, eekhoorn, eekhoornogen, eikel } from "./notenbankgebouw.js?v=1";
import { LANGSTE_REGEL, MEESTE_REGELS, afspraakZin, contractPdf, contractPlaten, datum, euro, vasteRegels } from "./contract.js?v=2";
import { kast as tekenKast, kluisdeur, kluisjes, zaal } from "./notenbankbinnen.js?v=1";
import { klem, maakVel, toeval, zetVel } from "./papier.js?v=3";

const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.flat().filter((i) => i != null && i !== false && i !== ""));
  return e;
};
const knop = (klas, tekst, doe, label) => {
  const k = el("button", klas, tekst);
  k.type = "button";
  if (label) k.setAttribute("aria-label", label);
  k.addEventListener("click", doe);
  return k;
};
/** "12,50", "1.250" of "20" naar centen. Null als het geen bedrag is. */
export function centen(tekst) {
  const schoon = tekst.replace(/[€\s]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(schoon)) return null;
  const c = Math.round(Number(schoon) * 100);
  return c > 0 && c <= 10_000_000 ? c : null;
}

/** 17000 wordt "170 eikels". */
const eikels = (c) => (c === 100 ? "1 eikel" : `${(c / 100).toLocaleString("nl-NL", { minimumFractionDigits: c % 100 ? 2 : 0 })} eikels`);

const FABRIEK = ["walnoot", "walnoot", "pinda", "kastanje"]; // de volgorde zolang jullie er zelf geen gekozen hebben
const POTTEN = {
  walnoot: ["Walnoten", "Walnoten. Lijken op hersens, maar ze onthouden niks.", "Deze liggen hier sinds oktober. Of dat was een andere pot."],
  hazelnoot: ["Hazelnoten", "Hazelnoten. De klassieker.", "Hier mag u naar kijken. Vooral dat."],
  amandel: ["Amandelen", "Amandelen. Officieel geen noot. We doen er niet moeilijk over.", "Afkomstig uit een taart. Daar loopt nog een onderzoek naar."],
  pinda: ["Pinda's", "Pinda's. Ook al geen noot. Het is hier een rommeltje.", "Een olifant wilde ze overnemen. Ik heb nee gezegd."],
  cashew: ["Cashews", "Cashews. Krom geleverd, dat hoort zo.", "De duurste pot van de kast. Niet aan het glas komen."],
  kastanje: ["Kastanjes", "Paardenkastanjes. Voor de sier. Niet proeven.", "Er zat een spin bij. Die werkt hier nu."],
};
const PRAAT = [
  "Ik heb in oktober driehonderd noten begraven. Ik weet er nog vier te liggen.",
  "De monocle is van vensterglas.",
  "Ik ben geen echte directeur. Wel een echte eekhoorn.",
  "Openingstijden: als ik wakker ben.",
  "Nee, u kunt hier niet pinnen.",
];

const WELKOM = "Welkom bij de Notenbank. Kijken mag, opeten niet.";
const KLAAR = "De overeenkomst ligt klaar. Twee keer printen en allebei tekenen.";
const OPEN = {
  niks: "Er ligt niks open. Rustig zo.",
  een: (c) => `Nog ${eikels(c)} te gaan. Kijkt er iemand mee? Tik op mij.`,
  meer: (n) => `Er liggen ${n} mapjes open. Kijkt er iemand mee? Tik op mij.`,
};
/** Alles wat veel ruimte vraagt. De balie is zo hoog als de langste zin, dus er verspringt niks als hij iets anders zegt. */
const ZINNEN = [WELKOM, KLAAR, OPEN.niks, OPEN.een(123450), OPEN.meer(10), ...PRAAT, ...Object.values(POTTEN).flatMap(([, ...zinnen]) => zinnen)];

let blad = null;
let v = null; // wat er op het scherm staat
let o = null;
let terugNaar = null;

export const notenbankOpen = () => Boolean(blad);

export function sluitNotenbank() {
  if (!blad) return;
  const weg = blad;
  cancelAnimationFrame(v.beeldje);
  v.maten.disconnect();
  document.removeEventListener("visibilitychange", opzij);
  for (const adres of [v.pdf, v.muur]) if (adres) URL.revokeObjectURL(adres);
  blad = v = null;
  weg.classList.add("weg");
  setTimeout(() => weg.remove(), o.rustig ? 0 : 240);
  terugNaar?.focus?.({ preventScroll: true });
  o.dicht?.();
}

export function openNotenbank(opties) {
  o = opties;
  terugNaar = document.activeElement;
  blad?.remove();
  blad = el("section", "notenbank");
  blad.setAttribute("role", "dialog");
  blad.setAttribute("aria-modal", "true");
  blad.setAttribute("aria-label", "De Notenbank");
  blad.tabIndex = -1;
  const [achtergrond, doek] = [el("canvas", "noten-doek"), el("canvas", "noten-doek")];
  for (const d of [achtergrond, doek]) d.setAttribute("aria-hidden", "true");
  const praat = el("p", "noten-praat");
  praat.setAttribute("role", "status");
  const woorden = el("div", "noten-woorden", praat, ZINNEN.map((zin) => el("span", "noten-maat", zin)));
  for (const zin of woorden.querySelectorAll(".noten-maat")) zin.setAttribute("aria-hidden", "true");
  const directeur = knop("noten-directeur", "", () => (v.kast ? (zeg(PRAAT[v.praatje++ % PRAAT.length]), (v.blijTot = performance.now() + 900)) : opSlot()), "De directeur");
  const dicht = knop("noten-dicht", "", sluitNotenbank, "Weg uit de Notenbank");
  dicht.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const inhoud = el("div", "noten-inhoud");
  const achter = el("div", "noten-achter", inhoud);
  const rol = el("div", "noten-in", el("header", "noten-balie", achtergrond, doek, directeur, woorden), achter);
  blad.append(rol, dicht);
  v = { achtergrond, doek, praat, directeur, inhoud, achter, rol, scherm: "open", id: null, betaalt: null, net: null, praatje: 0, blijTot: 0, potten: new Map(), stuks: new Map(), beeldje: 0, pdf: null, kast: null, getikt: [], keer: {}, wegOm: 0 };
  document.body.append(blad);
  v.maten = new ResizeObserver(() => { if (v) { meetBalie(); schilderKast(); } });
  v.maten.observe(doek);
  meetBalie();
  schilderKluis();
  zetKast();
  zeg(WELKOM);
  document.addEventListener("visibilitychange", opzij);
  blad.focus({ preventScroll: true });
  v.beeldje = requestAnimationFrame(lus);
}

/** Er is iets veranderd, hier of op het andere apparaat. Midden in het typen verspringt er niks. */
export function werkNotenbankBij() {
  if (!v || v.kast || v.scherm === "nieuw" || v.scherm === "slot" || (v.betaalt && v.inhoud.querySelector(".noten-betaal input")?.value)) return;
  if (v.scherm === "contract") {
    if (!lening(v.id)) naar("open");
    return;
  }
  vul();
}

const zeg = (tekst) => { v.praat.textContent = tekst; };
const lening = (id) => o.stand().leningen.find((l) => l.id === id);
/** "Emma leent van Jochem", en als alles terug is "Emma leende van Jochem". */
const wieVan = (l) => `${o.naamVan(l.lener)} ${l.open ? "leent" : "leende"} van ${o.naamVan(l.gever)}`;

// ---------------------------------------------------------------------------
// De kast met noten, en wat erachter zit
// ---------------------------------------------------------------------------

/** Een pot noten als knop. */
function notenKnop(soort, doe) {
  const doek = el("canvas");
  const dpr = Math.min(3, devicePixelRatio || 1);
  const r = toeval(`noten-${soort}`);
  const vel = maakVel(88, 92, (p) => {
    const { c } = p;
    const glas = (q) => { q.moveTo(20, -84); q.lineTo(68, -84); q.lineTo(68, -76); q.quadraticCurveTo(82, -72, 82, -60); q.lineTo(82, -8); q.quadraticCurveTo(82, 0, 74, 0); q.lineTo(14, 0); q.quadraticCurveTo(6, 0, 6, -8); q.lineTo(6, -60); q.quadraticCurveTo(6, -72, 20, -76); q.closePath(); };
    p.vorm("rgba(226, 238, 232, 0.55)", glas, { diep: 0.7, rand: 0 });
    c.save(); c.beginPath(); glas(c); c.clip();
    for (let i = 0; i < 24; i++) { const laag = Math.floor(i / 5); c.save(); c.translate(15 + (i % 5) * 14.6 + (laag % 2) * 3 + (r() - 0.5) * 5, -8 - laag * 11.4 - r() * 4); c.rotate((r() - 0.5) * 3); c.scale(1.24, 1.24); NOTEN[soort](p); c.restore(); }
    c.restore();
    c.strokeStyle = "rgba(80, 110, 100, 0.7)"; c.lineWidth = 1.5; c.beginPath(); glas(c); c.stroke();
    p.lijn("rgba(255, 255, 255, 0.7)", 2.6, [[13, -56], [13, -20]]);
    p.blok("#b98a5b", 17, -91, 54, 9, { rond: 2.5, diep: 0.6 });
  }, { onder: 4, res: dpr });
  doek.width = vel.basis.width; doek.height = vel.basis.height;
  doek.getContext("2d").drawImage(vel.basis, 0, 0);
  return knop("noten-pot", [doek, el("span", "", POTTEN[soort][0])], doe);
}

function zetKast() {
  const hout = el("canvas", "noten-hout");
  hout.setAttribute("aria-hidden", "true");
  v.kast = el("div", "noten-kast", hout, el("div", "noten-planken", ...Object.keys(POTTEN).map((soort) => notenKnop(soort, () => tikPot(soort)))), el("p", "noten-bordje", "De noten zijn niet te koop."));
  v.getikt = [];
  v.potten.clear();
  v.inhoud.replaceChildren();
  v.achter.append(v.kast);
  v.kastMaat = "";
  schilderKast();
  v.maten.observe(v.kast);
  v.rol.scrollTop = 0;
  return v.kast;
}

const scherp = () => Math.min(3, devicePixelRatio || 1);
/** Staat de pagina in het donker? De inkt is dan licht. */
const isDonker = () => Number(getComputedStyle(blad).color.match(/\d+/)?.[0]) > 128;
/** Tekent het hout achter de potten, precies op hun maat. */
function schilderKast() {
  const { kast } = v;
  const [B, H] = [kast?.clientWidth, kast?.clientHeight];
  if (!B || v.kastMaat === `${B}|${H}`) return;
  v.kastMaat = `${B}|${H}`;
  const nul = kast.getBoundingClientRect();
  const plek = (e) => { const r = e.getBoundingClientRect(); return { x: r.left - nul.left, y: r.top - nul.top, b: r.width, h: r.height }; };
  const beeld = tekenKast(B, H, { dpr: Math.min(2, scherp()), donker: isDonker(), vakken: [...kast.querySelectorAll(".noten-pot")].map(plek), planken: plek(kast.querySelector(".noten-planken")) });
  const doek = kast.querySelector(".noten-hout");
  doek.width = beeld.width;
  doek.height = beeld.height;
  doek.getContext("2d").drawImage(beeld, 0, 0);
}
/** De muur met kluisjes, als achtergrond die zich herhaalt. */
function schilderKluis() {
  const dit = v;
  kluisjes(Math.min(2, scherp()), isDonker()).toBlob((blob) => { if (v !== dit || !blob) return; v.muur = URL.createObjectURL(blob); v.achter.style.backgroundImage = `url("${v.muur}")`; });
}

function tikPot(soort) {
  if (v.kast.classList.contains("open")) return;
  v.keer[soort] = (v.keer[soort] || 0) + 1;
  zeg(POTTEN[soort][1 + ((v.keer[soort] - 1) % 2)]);
  v.getikt = [...v.getikt, soort].slice(-4);
  if (v.getikt.join() === (o.stand().slot || FABRIEK).join()) openKluis();
}

/** De kast schuift opzij, de kluisdeur draait open. */
function openKluis() {
  const { kast } = v;
  navigator.vibrate?.([20, 60, 20]);
  zeg("Ah. U bent het.");
  Object.assign(v, { scherm: "open", id: null, betaalt: null, net: null });
  const deur = maakDeur();
  const klaar = () => {
    if (!v || v.kast !== kast) return;
    kast.remove();
    deur.remove();
    v.kast = null;
    vul();
    begroet();
    v.inhoud.querySelector("h2, button")?.focus?.({ preventScroll: true });
  };
  if (o.rustig) return klaar();
  v.achter.prepend(deur);
  kast.classList.add("open");
  setTimeout(() => deur.classList.add("open"), 650);
  setTimeout(klaar, 2250);
}

/** Alles meteen weer uit beeld. */
function opSlot() {
  if (!v || v.kast) return;
  if (v.pdf) { URL.revokeObjectURL(v.pdf); v.pdf = null; }
  zetKast();
  if (!o.rustig) v.kast.animate([{ transform: "translateX(-103%)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" });
  zeg(WELKOM);
}
/** Ben je langer dan een minuut weg, dan is de kast weer dicht. */
function opzij() {
  if (document.hidden) v.wegOm = Date.now();
  else if (v.wegOm && Date.now() - v.wegOm > 60_000) opSlot();
}

/** De kluisdeur: een stalen muur met een rond gat, en de deur daarin. */
function maakDeur() {
  const { deur, wiel } = kluisdeur(Math.min(2, scherp()));
  wiel.className = "wiel";
  return el("div", "noten-deur", el("div", "noten-gat"), el("div", "noten-plaat", deur, wiel));
}

function begroet() {
  const open = o.stand().leningen.filter((l) => l.open);
  zeg(!open.length ? OPEN.niks : open.length === 1 ? OPEN.een(open[0].open) : OPEN.meer(open.length));
}
function naar(scherm, id = null) {
  Object.assign(v, { scherm, id, betaalt: null });
  if (scherm !== "open") v.net = null;
  if (v.pdf) { URL.revokeObjectURL(v.pdf); v.pdf = null; }
  vul();
  v.rol.scrollTop = scherm === "open" ? 0 : v.achter.offsetTop;
  v.inhoud.querySelector("h2, button")?.focus?.({ preventScroll: true });
}
function vul() {
  const stand = v.rol.scrollTop;
  v.potten.clear();
  const bladen = { nieuw: nieuwBlad, contract: contractBlad, slot: slotBlad, open: openBlad };
  v.inhoud.replaceChildren(...bladen[v.scherm]().filter(Boolean));
  v.rol.scrollTop = stand;
}

/** Zelf een volgorde kiezen. */
function slotBlad() {
  let gekozen = [];
  const vakjes = el("ol", "noten-slot");
  const bewaar = knop("noten-hoofd", "Bewaar", () => { o.bank.zetSlot(gekozen); zeg("Onthouden. Nou ja, opgeschreven."); naar("open"); });
  const werk = () => {
    vakjes.replaceChildren(...Array.from({ length: 4 }, (_, i) => el("li", gekozen[i] ? "vol" : "", gekozen[i] ? POTTEN[gekozen[i]][0] : `${i + 1}`)));
    bewaar.disabled = gekozen.length < 4;
  };
  werk();
  return [el("section", "noten-contract",
    el("div", "noten-kop", el("h2", "", "De geheime volgorde"), knop("noten-gewoon", "Terug", () => naar("open"))),
    el("p", "", "Tik vier potten aan, dezelfde mag vaker. Vertel het alleen aan de ander, want jullie gebruiken dezelfde."),
    vakjes,
    el("div", "noten-planken klein", ...Object.keys(POTTEN).map((soort) => notenKnop(soort, () => { gekozen = gekozen.length === 4 ? [soort] : [...gekozen, soort]; werk(); }))),
    el("div", "noten-rij", bewaar, knop("noten-stil", "Opnieuw", () => { gekozen = []; werk(); })))];
}

// ---------------------------------------------------------------------------
// Wat er openstaat
// ---------------------------------------------------------------------------

function openBlad() {
  const alles = o.stand().leningen;
  const open = alles.filter((l) => l.open || l.id === v.net);
  const klaar = alles.filter((l) => !l.open && l.id !== v.net);
  return [
    ...open.map(kaart),
    !open.length && el("div", "noten-leeg", pot({ id: "leeg", bedrag: 1, terug: 0 }), el("p", "", "De pot is leeg en dat hoort zo. Leent de een iets van de ander, dan schrijf je het hier op.")),
    knop(open.length ? "noten-gewoon noten-nieuw" : "noten-hoofd noten-nieuw", "Nieuwe afspraak", () => naar("nieuw")),
    klaar.length > 0 && el("section", "noten-klaar", el("h2", "", "Klaar"), el("ul", "", ...klaar.map((l) => el("li", "", knop("", [el("b", "", eikels(l.bedrag)), el("span", "", `${wieVan(l)}${l.waarvoor ? `, voor ${l.waarvoor}` : ""}`), el("em", "", `klaar op ${datum(l.betalingen.at(-1)?.op || l.op, true)}`)], () => naar("contract", l.id)))))),
    el("div", "noten-voet", !o.stand().slot && el("p", "", "Dit is nog de volgorde van de fabriek. Kies er samen een."), knop("noten-stil", "Volgorde van de potten veranderen", () => naar("slot"))),
    o.lukt() === false && el("p", "noten-let-op", "De database doet even niet mee. Wat je invult staat nu alleen op dit apparaat."),
  ];
}

const hoofd = (tekst) => tekst[0].toUpperCase() + tekst.slice(1);
function kaart(l) {
  const klaar = !l.open;
  const wat = [l.waarvoor && hoofd(l.waarvoor), `${l.waarvoor ? "sinds" : "Sinds"} ${datum(l.op, true)}`].filter(Boolean).join(", ");
  const stand = el("div", "noten-stand",
    el("span", "noten-label", klaar ? `Alles is terug bij ${o.naamVan(l.gever)}` : `Nog terug naar ${o.naamVan(l.gever)}`),
    el("strong", "", eikels(klaar ? l.bedrag : l.open).split(" ")[0]), el("b", "", eikels(klaar ? l.bedrag : l.open).split(" ")[1]),
    el("span", "", klaar ? "" : l.terug ? `${eikels(l.terug).split(" ")[0]} van de ${eikels(l.bedrag).split(" ")[0]} liggen er al.` : "De pot is nog leeg."));
  const lijst = l.betalingen.length > 0 && afschrift(l);
  return el("article", klaar ? "noten-kaart af" : "noten-kaart",
    el("h2", "", wieVan(l)), el("p", "noten-wat", wat),
    el("div", "noten-midden", pot(l), stand, klaar && el("span", "noten-stempel", "Klaar")),
    !klaar && el("p", "noten-afspraak", afspraakZin(l, o.naamVan, eikels)),
    v.betaalt === l.id && !klaar ? betaalVeld(l) : el("div", "noten-rij", !klaar && knop("noten-hoofd", "Terugbetaling opschrijven", () => { v.betaalt = l.id; vul(); v.inhoud.querySelector(".noten-betaal input")?.focus(); }), knop("noten-gewoon", "Overeenkomst", () => naar("contract", l.id))),
    lijst);
}

function betaalVeld(l) {
  const invoer = el("input");
  Object.assign(invoer, { type: "text", inputMode: "decimal", autocomplete: "off", id: "noten-bedrag", enterKeyHint: "done" });
  const fout = el("p", "noten-fout");
  fout.setAttribute("role", "alert");
  const zet = (bedrag) => {
    if (!bedrag) { fout.textContent = "Vul een aantal in, bijvoorbeeld 20 of 12,50."; return invoer.focus(); }
    if (bedrag > l.open) { fout.textContent = `Dat is meer dan er nog openstaat. Er moeten nog ${eikels(l.open)} terug.`; return invoer.focus(); }
    v.betaalt = null;
    const af = bedrag === l.open;
    if (af) v.net = l.id;
    v.blijTot = performance.now() + (af ? 4000 : 1800);
    navigator.vibrate?.(12);
    zeg(af ? "Alles is terug. Stempel erop." : `${hoofd(eikels(bedrag))} erbij. Genoteerd.`);
    o.bank.betaal(l.id, bedrag);
    vul();
    v.inhoud.querySelector(".noten-kaart .noten-hoofd, .noten-kaart button")?.focus({ preventScroll: true });
  };
  const vast = [l.afspraak?.soort === "maand" && l.afspraak.bedrag, 1000, 2500, 5000].filter((b, i, a) => b && b < l.open && a.indexOf(b) === i).slice(0, 3).sort((x, y) => x - y);
  const vorm = el("form", "noten-betaal",
    Object.assign(el("label", "", `Hoeveel eikels gaf ${o.naamVan(l.lener)} terug aan ${o.naamVan(l.gever)}?`), { htmlFor: "noten-bedrag" }),
    el("div", "noten-geld", invoer, Object.assign(el("button", "noten-hoofd", "In de pot"), { type: "submit" })),
    fout,
    el("div", "noten-rij", ...vast.map((b) => knop("noten-gewoon", (b / 100).toLocaleString("nl-NL"), () => zet(b), eikels(b))), knop("noten-gewoon", "Alles", () => zet(l.open), `Alles, ${eikels(l.open)}`), knop("noten-stil", "Toch niet", () => { v.betaalt = null; vul(); })));
  vorm.addEventListener("submit", (e) => { e.preventDefault(); zet(centen(invoer.value)); });
  return vorm;
}

function afschrift(l) {
  const blok = el("details", "noten-afschrift", el("summary", "", l.betalingen.length === 1 ? "Eén keer terugbetaald" : `${l.betalingen.length} keer terugbetaald`),
    el("ul", "", ...l.betalingen.toReversed().map((b) => el("li", "",
      el("span", "", el("b", "", eikels(b.bedrag)), ` op ${datum(b.op, true)}`, el("small", "", `Opgeschreven door ${o.naamVan(b.door)}`)),
      tweeKeer("Weghalen", "Echt weghalen?", () => { if (v.net === l.id) v.net = null; zeg("Doorgestreept."); o.bank.haalWeg(l.id, b.id); vul(); })))));
  blok.open = v.afschrift === l.id;
  blok.addEventListener("toggle", () => { if (blok.isConnected) v.afschrift = blok.open ? l.id : v.afschrift === l.id ? null : v.afschrift; });
  return blok;
}
/** Pas bij de tweede tik, en niet als dat per ongeluk een dubbeltik was. */
function tweeKeer(naam, zeker, doe) {
  let sinds = 0;
  const k = knop("noten-stil", naam, () => { if (!sinds) { sinds = performance.now(); k.textContent = zeker; k.classList.add("zeker"); } else if (performance.now() - sinds > 450) doe(); });
  return k;
}

// ---------------------------------------------------------------------------
// Een nieuwe afspraak
// ---------------------------------------------------------------------------

function nieuwBlad() {
  const [a, b] = o.wie.map((w) => w.email);
  const keuze = { lener: null, soort: "vrij" };
  const groep = (naam, opties, gekozen, kies) => {
    const g = el("div", "noten-keuzes", ...opties.map(([waarde, tekst]) => { const k = knop("", tekst, () => { for (const x of g.children) x.setAttribute("aria-pressed", String(x === k)); kies(waarde); }); k.setAttribute("aria-pressed", String(waarde === gekozen)); return k; }));
    g.setAttribute("role", "group");
    g.setAttribute("aria-label", naam);
    return g;
  };
  const veld = (id, tekst, invoer) => { invoer.id = id; const l = el("label", "", tekst); l.htmlFor = id; return el("div", "noten-veld", l, invoer); };
  const geld = () => Object.assign(el("input"), { type: "text", inputMode: "decimal", autocomplete: "off" });
  const bedrag = geld();
  const waarvoor = Object.assign(el("input"), { type: "text", maxLength: 60, autocomplete: "off" });
  const perMaand = geld();
  const dag = Object.assign(el("input"), { type: "date" });
  const extra = el("div");
  const wie = groep("Wie leent van wie?", [[b, `${o.naamVan(b)} leent van ${o.naamVan(a)}`], [a, `${o.naamVan(a)} leent van ${o.naamVan(b)}`]], keuze.lener, (w) => { keuze.lener = w; regels.werk(); });
  const toonExtra = () => extra.replaceChildren(...(keuze.soort === "maand" ? [veld("noten-maand", "Hoeveel eikels per maand?", perMaand)] : keuze.soort === "datum" ? [veld("noten-dag", "Voor welke dag?", dag)] : []));
  const hoe = groep("Hoe wordt het terugbetaald?", [["vrij", "Zoals het uitkomt"], ["maand", "Elke maand"], ["datum", "Voor een datum"]], keuze.soort, (s) => { keuze.soort = s; toonExtra(); regels.werk(); });
  const regels = regelVeld(() => ({ lener: keuze.lener || b, afspraak: { soort: keuze.soort } }));
  const fout = el("p", "noten-fout");
  fout.setAttribute("role", "alert");
  const vorm = el("form", "noten-vorm",
    el("h2", "", "Nieuwe afspraak"),
    el("div", "noten-veld", el("span", "noten-kopje", "Wie leent van wie?"), wie),
    veld("noten-hoeveel", "Hoeveel eikels? Eén eikel is één euro.", bedrag),
    veld("noten-waarvoor", "Waarvoor? Mag ook leeg.", waarvoor),
    el("div", "noten-veld", el("span", "noten-kopje", "Hoe wordt het terugbetaald?"), hoe, extra),
    regels.blok,
    el("p", "noten-uitleg", "Kijk het nog even na, want hierna staat het vast."),
    fout,
    el("div", "noten-rij", Object.assign(el("button", "noten-hoofd", "Maak de overeenkomst"), { type: "submit" }), knop("noten-stil", "Toch niet", () => naar("open"))));
  vorm.addEventListener("submit", (e) => {
    e.preventDefault();
    const mis = (tekst, waar) => { fout.textContent = tekst; waar?.focus(); };
    const c = centen(bedrag.value);
    if (!keuze.lener) return mis("Kies eerst wie er van wie leent.", wie.firstChild);
    if (!c) return mis("Vul een aantal in, bijvoorbeeld 50 of 12,50.", bedrag);
    const afspraak = { soort: keuze.soort };
    if (keuze.soort === "maand" && !(afspraak.bedrag = centen(perMaand.value))) return mis("Vul in hoeveel er per maand terugkomen.", perMaand);
    if (keuze.soort === "datum" && !(afspraak.datum = dag.value)) return mis("Kies een dag.", dag);
    const wat = { lener: keuze.lener, gever: keuze.lener === a ? b : a, bedrag: c, waarvoor: waarvoor.value.trim(), afspraak, regels: regels.waarde() };
    zeg(KLAAR);
    naar("contract", o.bank.leen(wat));
  });
  return [vorm];
}

/**
 * De afspraken die op het contract komen, elk in een eigen vakje. Zolang je er niks aan verandert staan de vaste er, en die
 * lopen mee met wie er leent en hoe het terugkomt. `waarde()` is dan null.
 */
function regelVeld(nu) {
  let eigen = null;
  const lijst = el("ol", "noten-regels");
  const vaste = () => vasteRegels(nu(), o.naamVan);
  const mijn = () => (eigen ||= vaste());
  const erbij = knop("noten-gewoon", "Afspraak erbij", () => { mijn().push(""); werk(); lijst.querySelector("li:last-child textarea").focus(); });
  const terug = knop("noten-stil", "Zoals het was", () => { eigen = null; werk(); });
  const groei = (t) => { t.style.height = "auto"; t.style.height = `${t.scrollHeight + 3}px`; };
  function werk() {
    const teksten = eigen || vaste();
    lijst.replaceChildren(...teksten.map((tekst, i) => {
      const t = Object.assign(el("textarea"), { rows: 1, maxLength: LANGSTE_REGEL, value: tekst, placeholder: "Wat spreken jullie af?" });
      t.setAttribute("aria-label", `Afspraak ${i + 3}`);
      t.addEventListener("input", () => { t.value = t.value.replace(/\n/g, " "); mijn()[i] = t.value; terug.hidden = false; groei(t); });
      requestAnimationFrame(() => groei(t));
      return el("li", "", el("span", "", String(i + 3)), t, knop("noten-kruis", "×", () => { mijn().splice(i, 1); werk(); }, `Afspraak ${i + 3} weghalen`));
    }));
    erbij.hidden = teksten.length >= MEESTE_REGELS;
    terug.hidden = !eigen;
  }
  werk();
  return {
    werk: () => { if (!eigen) werk(); },
    waarde: () => (eigen ? eigen.map((r) => r.trim()).filter(Boolean) : null),
    blok: el("div", "noten-veld", el("span", "noten-kopje", "Wat spreken jullie nog meer af?"), el("p", "noten-uitleg", "Nummer 1 en 2 komen vanzelf uit wat je hierboven invult. Deze mag je veranderen, weghalen of aanvullen."), lijst, el("div", "noten-rij", erbij, terug)),
  };
}

// ---------------------------------------------------------------------------
// Het contract
// ---------------------------------------------------------------------------

function contractBlad() {
  const l = lening(v.id);
  if (!l) { v.scherm = "open"; return openBlad(); }
  const klaar = !l.open;
  const papieren = [1, 2].map((blad) => { const vel = el("div", "noten-papier"); vel.setAttribute("role", "img"); vel.setAttribute("aria-label", blad === 1 ? `Overeenkomst nummer ${l.nr}. ${wieVan(l)}, ${euro(l.bedrag)}. ${afspraakZin(l, o.naamVan)}` : "Tweede blad, om bij te houden wat er terug is"); return vel; });
  const rij = el("div", "noten-rij", el("span", "noten-wacht", "Even schrijven…"));
  const id = l.id;
  contractPlaten(l, o.naamVan, Math.min(1100, 520 * Math.min(2, devicePixelRatio || 1))).then((doeken) => {
    doeken.forEach((doek, i) => papieren[i].prepend(doek));
    return contractPdf(l, o.naamVan);
  }).then((blob) => {
    if (!v || v.id !== id || v.scherm !== "contract") return;
    const naam = `Overeenkomst ${String(l.nr).padStart(3, "0")}.pdf`;
    v.pdf = URL.createObjectURL(blob);
    const open = Object.assign(el("a", "noten-hoofd", "Open om te printen"), { href: v.pdf, target: "_blank", rel: "noopener" });
    const bestand = new File([blob], naam, { type: "application/pdf" });
    const deel = navigator.canShare?.({ files: [bestand] }) ? knop("noten-gewoon", "Delen", () => navigator.share({ files: [bestand], title: naam }).catch(() => {})) : Object.assign(el("a", "noten-gewoon", "Bewaar"), { href: v.pdf, download: naam });
    rij.replaceChildren(open, deel);
  }).catch((fout) => { console.warn(fout); rij.replaceChildren(el("p", "noten-fout", "De drukker wil niet. Probeer het nog een keer.")); });
  if (klaar) papieren[0].append(el("span", "noten-stempel", "Klaar"));
  // Weggooien kan alleen zolang er nog niet getekend is, of als alles terug is
  const weg = el("div", "noten-rij noten-weg", tweeKeer("Weggooien", "Echt? Dan is hij voor allebei weg", () => { o.bank.gooiWeg(l.id); zeg("Weg is weg."); naar("open"); }));
  weg.hidden = Boolean(l.getekend) && !klaar;
  const hokje = Object.assign(el("input"), { type: "checkbox", checked: Boolean(l.getekend), id: "noten-getekend" });
  hokje.addEventListener("change", () => { o.bank.teken(l.id, hokje.checked); weg.hidden = hokje.checked; zeg(hokje.checked ? "Mooi. Dan is het officieel." : "Dan wacht ik nog even."); });
  return [el("section", "noten-contract",
    el("div", "noten-kop", el("h2", "", `Overeenkomst ${String(l.nr).padStart(3, "0")}`), knop("noten-gewoon", "Terug", () => { begroet(); naar("open"); })),
    el("p", "noten-wie", wieVan(l)), papieren[0], rij,
    !klaar && Object.assign(el("label", "noten-vink", hokje, el("span", "", "Allebei getekend op papier")), { htmlFor: "noten-getekend" }),
    papieren[1],
    weg)];
}

// ---------------------------------------------------------------------------
// De pot
// ---------------------------------------------------------------------------

const VOL = 44; // zoveel eikels zitten er in een volle pot
const POT = { b: 132, h: 168 };

/** Een glazen pot. Er vallen eikels in bij wat er sinds de vorige keer bij kwam. */
function pot(l) {
  const doek = el("canvas", "noten-glas");
  doek.setAttribute("aria-hidden", "true");
  const dpr = Math.min(3, devicePixelRatio || 1);
  doek.width = POT.b * dpr;
  doek.height = POT.h * dpr;
  const aantal = l.terug ? klem(Math.round((l.terug / l.bedrag) * VOL), 1, l.terug >= l.bedrag ? VOL : VOL - 1) : 0;
  const was = v.stuks.get(l.id) ?? (l.id === "leeg" ? 0 : null);
  v.stuks.set(l.id, aantal);
  const r = toeval(`pot-${l.id}`);
  const plekken = Array.from({ length: VOL }, (_, i) => { const laag = Math.floor(i / 5); const k = i % 5; return { x: 66 + (k - 2) * 20.5 + (laag % 2 ? 4 : -4) + (r() - 0.5) * 5, y: 149 - laag * 11.6 - (k % 2) * 4.6 - r() * 2.4, scheef: (r() - 0.5) * 2.6 }; });
  v.potten.set(l.id, { c: doek.getContext("2d"), dpr, aantal, van: was == null || o.rustig ? aantal : Math.min(was, aantal), t0: performance.now(), plekken, dicht: l.terug >= l.bedrag, af: false, naam: l.gever ? `Voor ${o.naamVan(l.gever)}` : "" });
  return doek;
}
let eikelVel = null;
function losse(c, x, y, scheef) {
  eikelVel ||= maakVel(20, 24, (p) => eikel(p, 10, -10, 2.05, { diep: 0.5 }), { onder: 2, res: 3, korrel: 0.5 });
  c.save();
  c.translate(x, y);
  c.rotate(scheef);
  zetVel(c, eikelVel, eikelVel.basis, -10, 10);
  c.restore();
}
function glas(c) { c.beginPath(); c.moveTo(30, 22); c.lineTo(102, 22); c.lineTo(102, 32); c.bezierCurveTo(124, 38, 125, 50, 125, 62); c.lineTo(125, 148); c.quadraticCurveTo(125, 163, 110, 163); c.lineTo(22, 163); c.quadraticCurveTo(7, 163, 7, 148); c.lineTo(7, 62); c.bezierCurveTo(7, 50, 8, 38, 30, 32); c.closePath(); }
function tekenPot(q, t) {
  const { c, dpr, aantal, van, plekken } = q;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, POT.b, POT.h);
  c.fillStyle = "rgba(40, 60, 50, 0.16)"; c.beginPath(); c.ellipse(66, 163, 58, 4, 0, 0, 7); c.fill();
  glas(c); c.fillStyle = "rgba(190, 220, 214, 0.34)"; c.fill();
  let bezig = false;
  for (let i = 0; i < aantal; i++) {
    const { x, y, scheef } = plekken[i];
    if (i < van) { losse(c, x, y, scheef); continue; }
    const e = (t - q.t0 - 180 - (i - van) * 75) / 460;
    if (e < 0) { bezig = true; continue; }
    if (e >= 1) { losse(c, x, y, scheef); continue; }
    bezig = true;
    const val = e < 0.72 ? (e / 0.72) ** 2 : 1 - Math.sin(((e - 0.72) / 0.28) * Math.PI) * 0.05;
    losse(c, 66 + (x - 66) * Math.min(1, e / 0.72), -14 + (y + 14) * val, scheef + (1 - Math.min(1, e / 0.72)) * 3);
  }
  // Glans en rand van het glas
  glas(c); c.strokeStyle = "rgba(70, 105, 96, 0.75)"; c.lineWidth = 2; c.stroke();
  c.strokeStyle = "rgba(255, 255, 255, 0.75)"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(17, 66); c.lineTo(17, 128); c.stroke();
  c.lineWidth = 2.4; c.beginPath(); c.moveTo(116, 60); c.lineTo(116, 82); c.stroke();
  c.fillStyle = "rgba(215, 235, 230, 0.95)"; c.strokeStyle = "rgba(70, 105, 96, 0.75)"; c.lineWidth = 1.6; c.beginPath(); c.roundRect(25, 17, 82, 9, 4.5); c.fill(); c.stroke();
  // Etiket: voor wie de eikels zijn
  if (q.naam) {
    c.fillStyle = "#fbf6e8"; c.beginPath(); c.roundRect(29, 92, 74, 27, 4); c.fill();
    c.strokeStyle = "rgba(47, 93, 80, 0.6)"; c.lineWidth = 1; c.beginPath(); c.roundRect(32, 95, 68, 21, 2.5); c.stroke();
    c.fillStyle = "#2f3d36"; c.font = '700 15px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.fillText(q.naam, 66, 110.4, 62);
  }
  if (q.dicht && !bezig) { c.fillStyle = "#b98a5b"; c.beginPath(); c.moveTo(34, 18); c.lineTo(37, 3); c.lineTo(95, 3); c.lineTo(98, 18); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,0.22)"; c.fillRect(38, 4, 56, 3); c.fillStyle = "rgba(90,55,25,0.4)"; for (const [x, y] of [[46, 11], [58, 14], [71, 9], [83, 13]]) { c.beginPath(); c.arc(x, y, 1.2, 0, 7); c.fill(); } }
  q.af = !bezig;
}

// ---------------------------------------------------------------------------
// De directeur achter de balie
// ---------------------------------------------------------------------------

const BALIE = 46; // zo hoog is de balie voor hem
function meetBalie() {
  const { doek } = v;
  const [B, H] = [doek.clientWidth, doek.clientHeight];
  if (!B) return;
  const dpr = Math.min(3, devicePixelRatio || 1);
  if (v.B === B && v.H === H) return;
  const vulling = getComputedStyle(blad.querySelector(".noten-balie"));
  doek.width = B * dpr;
  doek.height = H * dpr;
  const maat = klem((H - BALIE - 16) / 42, 2.4, 4.3);
  const x = klem(B * 0.24, 15 * maat, 220);
  Object.assign(v, { B, H, dpr, maat, x, vel: maakVel(66, 44, (p) => eekhoorn(p, 24, 0), { onder: 2, res: maat * dpr, korrel: 0.7 }) });
  const beeld = zaal(B, H, { dpr, donker: isDonker(), x, maat, balie: BALIE, veilig: Math.max(0, parseFloat(vulling.paddingTop) - 74), vrij: [Math.max(parseFloat(vulling.paddingLeft) + 8, x + 33 * maat + 14), B - 74] });
  v.achtergrond.width = beeld.width;
  v.achtergrond.height = beeld.height;
  v.achtergrond.getContext("2d").drawImage(beeld, 0, 0);
  Object.assign(v.directeur.style, { left: `${x - 13 * maat}px`, width: `${44 * maat}px`, top: `${H - BALIE - 40 * maat}px`, height: `${40 * maat}px` });
}
function lus(t) {
  if (!v) return;
  v.beeldje = requestAnimationFrame(lus);
  for (const q of v.potten.values()) if (!q.af) tekenPot(q, t);
  if (!v.vel || (o.rustig && v.getekend === v.vel && t > v.blijTot + 100)) return;
  if (t - (v.vorig || 0) < 32) return;
  v.vorig = t;
  v.getekend = v.vel;
  const c = v.doek.getContext("2d");
  const { B, H, dpr, maat, x } = v;
  const blij = t < v.blijTot;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, B, H);
  c.translate(x, H - BALIE - (blij && !o.rustig ? Math.abs(Math.sin(t / 110)) * 3 : 0));
  c.scale(maat, maat);
  zetVel(c, v.vel, v.vel.basis, -24, 0);
  eekhoornogen(c, 0, 0, { kijk: o.rustig ? 0 : Math.round(Math.sin(t / 2300) * 1.3), dicht: !o.rustig && t % 4900 < 130, blij });
}
