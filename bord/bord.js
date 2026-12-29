// Het bord: briefjes die vervagen, tijdcapsules die pas later open mogen, en een plakboek.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  deleteField,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan, GEBRUIKERS } from "../gedeeld/firebase.js";
import { bijInlogWijziging } from "../gedeeld/inloggen.js";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";

import {
  reactieBalk,
  reactiesKlein,
  reactieWijziging,
} from "../gedeeld/reacties.js?v=202612202330";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("bord");

const COLLECTIE = "briefjes";

const KLEUREN = [
  { id: "geel", naam: "Geel", kleur: "#f6e7a8" },
  { id: "blauw", naam: "Blauw", kleur: "#cfe0ee" },
  { id: "groen", naam: "Groen", kleur: "#cfe0c3" },
  { id: "roze", naam: "Roze", kleur: "#f3d0c8" },
];

const UUR = 60 * 60 * 1000;
const DUREN = [
  { id: "altijd", naam: "Altijd", ms: null },
  { id: "uur", naam: "1 uur", ms: UUR },
  { id: "dag", naam: "1 dag", ms: 24 * UUR },
  { id: "week", naam: "1 week", ms: 7 * 24 * UUR },
  { id: "zelf", naam: "Zelf", ms: null },
];

/** Eenheden voor een eigen tijd. */
const EENHEDEN = { minuten: 60 * 1000, uren: UUR, dagen: 24 * UUR, weken: 7 * 24 * UUR };

/** Een briefje vervaagt nooit verder dan dit, zodat je het tot het einde nog kunt lezen. */
const MINSTE_ZICHTBAARHEID = 0.25;

const BRIEFJE_BREEDTE = 150;
const BRIEFJE_HOOGTE = 110;
const RUIMTE_BOVEN = 100; // kop
const RUIMTE_ONDER = 96; // blokje "+ Briefje"
const RUIMTE_ONDER_BREED = 34;

/**
 * Het vlak waar de briefjes op hangen. Op de telefoon is dat het hele scherm. Op een breed scherm
 * wordt het bord ook breed: de briefjes houden dan hun volgorde (links blijft links, boven blijft
 * boven), maar krijgen meer lucht.
 */
const TELEFOON = { breedte: 390, hoogte: 640 };
const VAK = { ...TELEFOON };
const MAX_VERGROTING = 1.35;
const vak = { factor: 1, links: 0, boven: 0 };

function meetVak() {
  // Onder de kop beginnen (die kan twee regels hoog zijn op een smalle telefoon)
  const bovenkant = Math.max(
    RUIMTE_BOVEN,
    document.querySelector(".kop").getBoundingClientRect().bottom,
  );
  // Het plakboek begint ook onder de kop
  $("plakboek").style.setProperty("--kop", `${document.querySelector(".kop").getBoundingClientRect().bottom}px`);
  const breedte = window.innerWidth;
  const isBreed = breedte >= 900;
  const onder = isBreed ? RUIMTE_ONDER_BREED : RUIMTE_ONDER;
  const hoogte = Math.max(window.innerHeight - bovenkant - onder, 300);
  const muur = isBreed ? 80 : 0;
  vak.factor = Math.min((breedte - muur) / TELEFOON.breedte, hoogte / VAK.hoogte, MAX_VERGROTING);
  // De breedte altijd helemaal gebruiken, ook op een laag telefoonscherm
  VAK.breedte = Math.min((breedte - muur) / vak.factor, VAK.hoogte * 2);
  vak.links = (breedte - VAK.breedte * vak.factor) / 2;
  vak.boven = bovenkant + (hoogte - VAK.hoogte * vak.factor) / 2;

  // Op een kleine telefoon krimpen de briefjes; de kleine lettertjes dan niet mee laten krimpen
  $("bord").style.setProperty("--klein", Math.min(1.35, Math.max(1, 1 / vak.factor)));

  const rand = $("bord-vlak");
  rand.style.left = `${vak.links}px`;
  rand.style.top = `${vak.boven}px`;
  rand.style.width = `${VAK.breedte * vak.factor}px`;
  rand.style.height = `${VAK.hoogte * vak.factor}px`;
  // Op een breed scherm hangt het bord met een houten lijst aan de muur
  $("scherm").classList.toggle("aan-de-muur", isBreed);
}

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Toestand
// ---------------------------------------------------------------------------

let briefjes = [];
let ikZelf = "";
let bekekenId = null;
let plakboekOpen = false;
let sleepActief = false;
let klikNegeren = false;

// kleur: een van KLEUREN (id) of een eigen kleur ("#a1b2c3")
const nieuw = { kleur: "geel", eigenKleur: "#e8c4f0", duur: "dag" };

/** De achtergrondkleur van een briefje, voor vaste en eigen kleuren. */
function kleurVan(kleur) {
  if (String(kleur || "").startsWith("#")) return kleur;
  return (KLEUREN.find((k) => k.id === kleur) || KLEUREN[0]).kleur;
}

/** Hoe licht een kleur is voor het oog, van 0 (zwart) tot 1 (wit). */
function helderheid(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const deel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return deel <= 0.04 ? deel / 12.92 : ((deel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Witte of donkere tekst: welke van de twee steekt het meest af tegen deze kleur? */
function tekstKleurVoor(hex) {
  const vlak = helderheid(hex) + 0.05;
  const [wit, donker] = ["#fbf8f2", "#2b2925"];
  return (helderheid(wit) + 0.05) / vlak > vlak / (helderheid(donker) + 0.05) ? wit : donker;
}

function geefKleur(element, kleur) {
  const achtergrond = kleurVan(kleur);
  element.style.background = achtergrond;
  element.style.color = tekstKleurVoor(achtergrond);
}

/** De kleur van het bord zelf, als [r, g, b]. Anders in licht en donker. */
const kleurVanBord = () => getComputedStyle($("bord-vlak")).backgroundColor.match(/\d+/g).map(Number);

/**
 * Een briefje vervaagt door steeds meer de kleur van het bord te krijgen. De tekst krijgt de
 * kleur die daar het best op te lezen is, dus ook een donker briefje blijft leesbaar in het donker.
 */
function laatVervagen(element, kleur, zicht) {
  const bord = kleurVanBord();
  const vol = kleurVan(kleur);
  const hex = [1, 3, 5]
    .map((i, k) => Math.round(bord[k] + (parseInt(vol.slice(i, i + 2), 16) - bord[k]) * zicht))
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
  element.style.background = `#${hex}`;
  element.style.color = tekstKleurVoor(`#${hex}`);
  element.style.setProperty("--zicht", zicht);
}

/** Hoe lang een nieuw briefje blijft staan, in ms (null = altijd). */
function gekozenDuur() {
  if (nieuw.duur !== "zelf") return DUREN.find((d) => d.id === nieuw.duur).ms;
  const aantal = Number($("eigen-duur-aantal").value);
  if (!aantal || aantal <= 0) return null;
  return aantal * EENHEDEN[$("eigen-duur-eenheid").value];
}

const nu = () => Date.now();
const isVerlopen = (b) => b.verloopt && b.verloopt <= nu();
const isDicht = (b) => b.opentOp && b.opentOp > nu();
const vanAnder = (b) => b.door !== ikZelf;

// ---------------------------------------------------------------------------
// Tijd als tekst
// ---------------------------------------------------------------------------

function nogTeGaan(ms) {
  const minuten = Math.max(1, Math.round(ms / 60000));
  if (minuten < 60) return `${minuten} min`;
  const uren = Math.round(minuten / 60);
  if (uren < 48) return `${uren} uur`;
  return `${Math.round(uren / 24)} dagen`;
}

function datumTekst(ms) {
  return new Date(ms).toLocaleString("nl-NL", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ---------------------------------------------------------------------------
// Het bord tekenen
// ---------------------------------------------------------------------------

/**
 * Plek van een briefje op het scherm. x en y zijn opgeslagen als fractie (0 tot 1) van het
 * vrije deel van het vlak, dus waar de linkerbovenhoek van het briefje mag staan.
 */
const vrij = (v = VAK) => ({ breedte: v.breedte - BRIEFJE_BREEDTE - 28, hoogte: v.hoogte - BRIEFJE_HOOGTE - 30 });

function naarScherm(briefje) {
  return {
    links: vak.links + (14 + briefje.x * vrij().breedte) * vak.factor,
    boven: vak.boven + (12 + briefje.y * vrij().hoogte) * vak.factor,
  };
}

function naarFractie(links, boven) {
  const binnen = (waarde) => Math.min(1, Math.max(0, waarde));
  return {
    x: binnen(((links - vak.links) / vak.factor - 14) / vrij().breedte),
    y: binnen(((boven - vak.boven) / vak.factor - 12) / vrij().hoogte),
  };
}

/** Zoekt voor een nieuw briefje de plek waar het zo min mogelijk over een ander heen hangt. */
function vrijePlek() {
  const { breedte, hoogte } = vrij(TELEFOON);
  const rest = briefjes.filter((b) => !b.bewaard && !isVerlopen(b));
  let beste = null;
  for (let i = 0; i < 60; i++) {
    const plek = { x: Math.random(), y: Math.random() * 0.94 };
    const overlap = rest.reduce((som, b) => {
      const dx = BRIEFJE_BREEDTE + 10 - Math.abs((plek.x - b.x) * breedte);
      const dy = BRIEFJE_HOOGTE + 24 - Math.abs((plek.y - b.y) * hoogte);
      return som + Math.max(0, dx) * Math.max(0, dy);
    }, 0);
    if (!beste || overlap < beste.overlap) beste = { ...plek, overlap };
  }
  return { x: beste.x, y: beste.y };
}

/** De kleur van de punaise vertelt wie het briefje heeft opgehangen. */
const punaiseVan = (briefje) =>
  String(Math.max(0, GEBRUIKERS.findIndex((g) => g.email.toLowerCase() === String(briefje.door || "").toLowerCase())));

/** Schalen (zo groot als het vlak) en een tikje scheef, zoals opgeplakt. */
const plakStand = (briefje) => `scale(${vak.factor}) rotate(${briefje.draai || 0}deg)`;

function tekenAlles() {
  if (sleepActief) return;
  ruimVerlopenOp();
  meetVak();

  const opHetBord = briefjes.filter((b) => !b.bewaard && !isVerlopen(b));
  const bewaard = briefjes.filter((b) => b.bewaard);

  $("bord").replaceChildren($("bord-vlak"), ...opHetBord.map(maakBordItem), $("bord-leeg"));
  $("bord-leeg").hidden = opHetBord.length > 0;
  zetLeesVerder();

  $("plakboek-raster").replaceChildren(...bewaard.map(maakPlakboekItem));
  $("plakboek-leeg").hidden = bewaard.length > 0;
  $("bewaard-aantal").textContent = bewaard.length;
}

/** Past een briefje niet helemaal op het bord? Dan staat eronder dat er meer is. */
function zetLeesVerder() {
  for (const tekst of $("bord").querySelectorAll(".briefje-tekst")) {
    if (tekst.scrollHeight <= tekst.clientHeight + 4 || tekst.nextElementSibling.className === "briefje-meer") continue;
    const meer = document.createElement("span");
    meer.className = "briefje-meer";
    meer.textContent = "Lees verder";
    tekst.after(meer);
  }
}

function maakBordItem(briefje) {
  const element = isDicht(briefje) ? maakEnvelop(briefje) : maakBriefje(briefje);
  const { links, boven } = naarScherm(briefje);
  element.dataset.punaise = punaiseVan(briefje);
  element.style.left = `${links}px`;
  element.style.top = `${boven}px`;
  element.style.transformOrigin = "0 0";
  element.style.transform = plakStand(briefje);
  maakSleepbaar(element, briefje);
  return element;
}

function maakBriefje(briefje) {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = "briefje";
  laatVervagen(knop, briefje.kleur, zichtbaarheid(briefje));
  knop.innerHTML = `<p class="briefje-tekst"></p><span class="briefje-info"></span>`;
  knop.querySelector(".briefje-tekst").textContent = briefje.tekst;
  knop.querySelector(".briefje-info").textContent = infoRegel(briefje);
  const reacties = reactiesKlein(briefje);
  if (reacties) knop.querySelector(".briefje-info").append(" ", reacties);
  const aantalTerug = Object.keys(briefje.antwoorden || {}).length;
  if (aantalTerug) {
    const ballon = document.createElement("span");
    ballon.className = "terug-teller";
    ballon.setAttribute("aria-label", `${aantalTerug} keer teruggeschreven`);
    ballon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 4v-4h0.5A2.5 2.5 0 0 1 5 12.5Z" /></svg>${aantalTerug}`;
    knop.querySelector(".briefje-info").append(" ", ballon);
  }
  knop.setAttribute("aria-label", `${briefje.tekst}. ${infoRegel(briefje)}`);
  knop.addEventListener("click", () => {
    if (klikNegeren) return;
    openBekijk(briefje.id);
  });
  return knop;
}

function maakEnvelop(briefje) {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = "envelop";
  const tekst = vanAnder(briefje)
    ? `Van ${naamVan(briefje.door)}\nopen ${datumTekst(briefje.opentOp)}`
    : `Van jou\nopen ${datumTekst(briefje.opentOp)}`;
  knop.innerHTML = `
    <svg class="flap" width="176" height="116" viewBox="0 0 176 116" aria-hidden="true">
      <path d="M0 0 L88 60 L176 0" fill="none" stroke="#cdbfa6" stroke-width="1.5" />
      <path d="M0 116 L72 52 M176 116 L104 52" fill="none" stroke="#d8ccb6" stroke-width="1.2" />
    </svg>
    <span class="zegel" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 18 18">
        <rect x="4" y="8" width="10" height="7" rx="1.5" fill="none" stroke="#f6e9e0" stroke-width="1.6" />
        <path d="M6 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="#f6e9e0" stroke-width="1.6" />
      </svg>
    </span>
    <span class="envelop-tekst"></span>`;
  knop.querySelector(".envelop-tekst").textContent = tekst;
  knop.setAttribute("aria-label", `Dichte envelop. ${tekst}`);
  knop.addEventListener("click", () => {
    if (klikNegeren) return;
    if (vanAnder(briefje)) meld(`Nog ${nogTeGaan(briefje.opentOp - nu())} geduld…`);
    else openBekijk(briefje.id); // je eigen tijdcapsule mag je wel lezen
  });
  return knop;
}

function maakPlakboekItem(briefje) {
  const knop = maakBriefje(briefje);
  knop.style.transform = `rotate(${briefje.draai || 0}deg)`;
  return knop;
}

/** 1 bij een nieuw briefje, langzaam naar MINSTE_ZICHTBAARHEID tot het verloopt. */
function zichtbaarheid(briefje) {
  if (!briefje.verloopt || briefje.bewaard) return 1;
  const begin = briefje.zichtbaarVanaf || briefje.gemaakt || nu();
  const totaal = briefje.verloopt - begin;
  const over = briefje.verloopt - nu();
  if (totaal <= 0) return MINSTE_ZICHTBAARHEID;
  return Math.max(MINSTE_ZICHTBAARHEID, Math.min(1, over / totaal));
}

function infoRegel(briefje) {
  const wie = naamVan(briefje.door);
  if (briefje.bewaard) return `${wie}, bewaard`;
  if (briefje.verloopt) return `${wie}, nog ${nogTeGaan(briefje.verloopt - nu())}`;
  return `${wie}, blijft staan`;
}

/** Verlopen briefjes uit de database halen (wie het eerst ziet, ruimt op). */
function ruimVerlopenOp() {
  for (const briefje of briefjes) {
    if (!briefje.bewaard && isVerlopen(briefje) && !briefje.wordtVerwijderd) {
      briefje.wordtVerwijderd = true;
      deleteDoc(doc(db, COLLECTIE, briefje.id)).catch(() => {});
    }
  }
}

// ---------------------------------------------------------------------------
// Slepen
// ---------------------------------------------------------------------------

function maakSleepbaar(element, briefje) {
  element.addEventListener("pointerdown", (event) => {
    if (event.button > 0) return;
    const begin = {
      x: event.clientX,
      y: event.clientY,
      links: parseFloat(element.style.left),
      boven: parseFloat(element.style.top),
    };
    let versleept = false;
    element.setPointerCapture(event.pointerId);

    const beweeg = (e) => {
      const dx = e.clientX - begin.x;
      const dy = e.clientY - begin.y;
      if (!versleept && Math.hypot(dx, dy) < 8) return;
      versleept = true;
      sleepActief = true;
      element.classList.add("slepen");
      element.style.left = `${begin.links + dx}px`;
      element.style.top = `${begin.boven + dy}px`;
    };

    const loslaten = () => {
      element.removeEventListener("pointermove", beweeg);
      element.removeEventListener("pointerup", loslaten);
      element.removeEventListener("pointercancel", loslaten);
      if (!versleept) return;
      sleepActief = false;
      klikNegeren = true;
      setTimeout(() => (klikNegeren = false), 300);
      Object.assign(
        briefje,
        naarFractie(parseFloat(element.style.left), parseFloat(element.style.top)),
      );
      bewaar(briefje.id, { x: briefje.x, y: briefje.y });
      tekenAlles();
    };

    element.addEventListener("pointermove", beweeg);
    element.addEventListener("pointerup", loslaten);
    element.addEventListener("pointercancel", loslaten);
  });
}

// ---------------------------------------------------------------------------
// Nieuw briefje
// ---------------------------------------------------------------------------

function tekenKeuzes() {
  $("kleuren").replaceChildren(
    ...KLEUREN.map((kleur) => {
      const knop = document.createElement("button");
      knop.type = "button";
      knop.style.background = kleur.kleur;
      knop.setAttribute("aria-label", kleur.naam);
      knop.setAttribute("aria-pressed", String(nieuw.kleur === kleur.id));
      knop.addEventListener("click", () => {
        nieuw.kleur = kleur.id;
        tekenKeuzes();
      });
      return knop;
    }),
    eigenKleurKnop(),
  );
  $("voorbeeld").className = "voorbeeld";
  geefKleur($("voorbeeld"), nieuw.kleur);

  $("duren").replaceChildren(
    ...DUREN.map((duur) => {
      const knop = document.createElement("button");
      knop.type = "button";
      knop.textContent = duur.naam;
      knop.setAttribute("aria-pressed", String(nieuw.duur === duur.id));
      knop.addEventListener("click", () => {
        nieuw.duur = duur.id;
        tekenKeuzes();
      });
      return knop;
    }),
  );

  $("eigen-duur").hidden = nieuw.duur !== "zelf";
  const ms = gekozenDuur();
  $("duur-uitleg").textContent = ms
    ? `Hij vervaagt langzaam en is ${ms <= UUR ? `over ${nogTeGaan(ms)}` : `op ${datumTekst(beginMoment() + ms)}`} weg.`
    : nieuw.duur === "zelf"
      ? "Vul in hoe lang hij moet blijven staan."
      : "Hij blijft staan tot iemand hem weghaalt.";
}

/** Laatste rondje: kies zelf een kleur met de kleurkiezer van je telefoon. */
function eigenKleurKnop() {
  const label = document.createElement("label");
  label.className = "eigen-kleur";
  const eigen = nieuw.kleur.startsWith("#");
  label.style.background = eigen
    ? nieuw.kleur
    : "conic-gradient(#f6a5a5, #f6e7a8, #b8e0b0, #a9cfee, #d3b4ee, #f6a5a5)";
  label.setAttribute("aria-pressed", String(eigen));
  label.innerHTML = `<span class="verborgen">Eigen kleur</span><input type="color" />`;
  const invoer = label.querySelector("input");
  invoer.value = nieuw.eigenKleur;
  invoer.addEventListener("input", () => {
    nieuw.eigenKleur = invoer.value;
    nieuw.kleur = invoer.value;
    label.style.background = invoer.value;
    label.setAttribute("aria-pressed", "true");
    for (const k of $("kleuren").querySelectorAll("button"))
      k.setAttribute("aria-pressed", "false");
    geefKleur($("voorbeeld"), nieuw.kleur);
  });
  return label;
}

/** Vanaf wanneer het briefje zichtbaar is: nu, of het moment dat de tijdcapsule opengaat. */
function beginMoment() {
  if (!$("capsule-aan").checked || !$("capsule-datum").value) return nu();
  return new Date($("capsule-datum").value).getTime();
}

function openNieuw() {
  $("nieuw-tekst").value = "";
  $("capsule-aan").checked = false;
  $("capsule-datum").value = "";
  wisselCapsule();
  tekenKeuzes();
  $("nieuw").hidden = false;
  $("nieuw-achtergrond").hidden = false;
  setTimeout(() => $("nieuw-tekst").focus(), 50);
}

function wisselCapsule() {
  const aan = $("capsule-aan").checked;
  $("capsule-moment").hidden = !aan;
  $("capsule-uitleg").hidden = !aan;
  if (aan && !$("capsule-datum").value) {
    // Voorstel: morgen om 9:00
    const morgen = new Date(nu() + 24 * UUR);
    morgen.setHours(9, 0, 0, 0);
    const lokaal = new Date(morgen.getTime() - morgen.getTimezoneOffset() * 60000);
    $("capsule-datum").value = lokaal.toISOString().slice(0, 16);
  }
  tekenKeuzes();
}

async function plakBriefje(event) {
  event.preventDefault();
  const tekst = $("nieuw-tekst").value.trim();
  if (!tekst) return $("nieuw-tekst").focus();

  const duurMs = gekozenDuur();
  if (nieuw.duur === "zelf" && !duurMs) return meld("Vul in hoe lang hij moet blijven staan.");
  const opentOp = $("capsule-aan").checked && $("capsule-datum").value ? beginMoment() : null;
  if (opentOp && opentOp <= nu()) return meld("Kies een moment in de toekomst.");

  const vanaf = opentOp || nu();
  const briefje = {
    tekst,
    kleur: nieuw.kleur,
    ...vrijePlek(),
    draai: Math.round((Math.random() * 6 - 3) * 10) / 10,
    door: ikZelf,
    gemaakt: nu(),
    zichtbaarVanaf: vanaf,
    opentOp,
    verloopt: duurMs ? vanaf + duurMs : null,
    bewaard: false,
    aangemaakt: serverTimestamp(),
  };

  sluitBladen();
  try {
    await addDoc(collection(db, COLLECTIE), briefje);
  } catch {
    meld("Plakken lukte niet. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// Briefje bekijken, bewaren, weghalen
// ---------------------------------------------------------------------------

function openBekijk(id) {
  const briefje = briefjes.find((b) => b.id === id);
  if (!briefje) return;
  bekekenId = id;

  $("bekijk-briefje").className = "voorbeeld groot";
  geefKleur($("bekijk-briefje"), briefje.kleur);
  $("bekijk-tekst").textContent = briefje.tekst;
  $("bekijk-info").textContent =
    `Van ${naamVan(briefje.door)} · ${datumTekst(briefje.gemaakt || nu())}`;

  let tijd = "";
  if (isDicht(briefje))
    tijd = `Tijdcapsule: de ander ziet hem pas op ${datumTekst(briefje.opentOp)}.`;
  else if (briefje.bewaard) tijd = "Bewaard in het plakboek.";
  else if (briefje.verloopt) tijd = `Verdwijnt over ${nogTeGaan(briefje.verloopt - nu())}.`;
  else tijd = "Blijft staan tot iemand hem weghaalt.";
  $("bekijk-tijd").textContent = tijd;

  toonReacties(briefje);
  toonTerug(briefje, { vulVeld: true });
  $("bekijk-bewaren").textContent = briefje.bewaard ? "Terug op het bord" : "Bewaren";
  $("bekijk").hidden = false;
  $("bekijk-achtergrond").hidden = false;
}

/** Hartje, lach, ster of duim onder het geopende briefje. */
function toonReacties(briefje) {
  $("bekijk-reacties").replaceChildren(
    reactieBalk(briefje, ikZelf, (soort) => {
      bewaar(briefje.id, reactieWijziging(briefje, ikZelf, soort));
      toonReacties(briefje);
      tekenAlles();
    }),
  );
}

/** De teruggeschreven regels onder het geopende briefje. */
function toonTerug(briefje, { vulVeld = false } = {}) {
  const regels = Object.entries(briefje.antwoorden || {})
    .filter(([, a]) => a?.tekst)
    .sort(([, a], [, b]) => (a.op || 0) - (b.op || 0))
    .map(([email, a]) => {
      const regel = document.createElement("p");
      regel.className = "terug-regel";
      const wie = document.createElement("b");
      wie.textContent = email === ikZelf ? "Jij" : naamVan(email);
      regel.append(wie, " ", a.tekst);
      return regel;
    });
  $("bekijk-terug").replaceChildren(...regels);

  const mijn = briefje.antwoorden?.[ikZelf]?.tekst || "";
  if (vulVeld) $("terug-veld").value = mijn;
  $("terug-veld").placeholder = mijn ? "Pas je regel aan (leeg = weghalen)" : "Schrijf iets terug…";
}

function stuurTerug(event) {
  event.preventDefault();
  const briefje = briefjes.find((b) => b.id === bekekenId);
  if (!briefje) return;
  const tekst = $("terug-veld").value.trim();
  const had = briefje.antwoorden?.[ikZelf]?.tekst || "";
  if (tekst === had) return;

  const nieuw = tekst ? { tekst, op: Date.now() } : null;
  briefje.antwoorden = { ...(briefje.antwoorden || {}) };
  if (nieuw) briefje.antwoorden[ikZelf] = nieuw;
  else delete briefje.antwoorden[ikZelf];

  bewaar(briefje.id, { antwoorden: { [ikZelf]: nieuw || deleteField() } });
  $("terug-veld").blur();
  toonTerug(briefje, { vulVeld: true });
  tekenAlles();
}

function wisselBewaard() {
  const briefje = briefjes.find((b) => b.id === bekekenId);
  if (!briefje) return;
  const bewaard = !briefje.bewaard;
  // Bewaren stopt de timer; terug op het bord blijft hij gewoon staan
  const wijziging = bewaard
    ? { bewaard: true, verloopt: null, bewaardOp: nu() }
    : { bewaard: false, verloopt: null };
  Object.assign(briefje, wijziging);
  bewaar(briefje.id, wijziging);
  sluitBladen();
  tekenAlles();
  meld(bewaard ? "Bewaard in het plakboek" : "Weer op het bord");
}

async function haalWeg() {
  const briefje = briefjes.find((b) => b.id === bekekenId);
  if (!briefje || !confirm("Dit briefje weghalen?")) return;
  sluitBladen();
  try {
    await deleteDoc(doc(db, COLLECTIE, briefje.id));
  } catch {
    meld("Weghalen lukte niet.");
  }
}

function sluitBladen() {
  for (const id of ["nieuw", "nieuw-achtergrond", "bekijk", "bekijk-achtergrond"])
    $(id).hidden = true;
  bekekenId = null;
}

function wisselPlakboek() {
  plakboekOpen = !plakboekOpen;
  $("plakboek").hidden = !plakboekOpen;
  $("bord").hidden = plakboekOpen;
  $("knop-nieuw").hidden = plakboekOpen;
  $("knop-bewaard").setAttribute("aria-pressed", String(plakboekOpen));
  $("bewaard-label").textContent = plakboekOpen ? "Terug naar bord" : "Bewaard";
}

// ---------------------------------------------------------------------------
// Opslaan en meldingen
// ---------------------------------------------------------------------------

function bewaar(id, wijziging) {
  setDoc(doc(db, COLLECTIE, id), wijziging, { merge: true }).catch(() =>
    meld("Opslaan lukte niet. Check je internet."),
  );
}

let meldingTimer;
function meld(tekst) {
  const melding = $("melding");
  melding.textContent = tekst;
  melding.hidden = false;
  clearTimeout(meldingTimer);
  meldingTimer = setTimeout(() => (melding.hidden = true), 3000);
}

// ---------------------------------------------------------------------------
// Opstarten
// ---------------------------------------------------------------------------

$("knop-nieuw").addEventListener("click", openNieuw);
$("knop-bewaard").addEventListener("click", wisselPlakboek);
$("nieuw").addEventListener("submit", plakBriefje);
$("capsule-aan").addEventListener("change", wisselCapsule);
$("capsule-datum").addEventListener("change", tekenKeuzes);
$("eigen-duur-aantal").addEventListener("input", tekenKeuzes);
$("eigen-duur-eenheid").addEventListener("change", tekenKeuzes);
$("bekijk-bewaren").addEventListener("click", wisselBewaard);
$("bekijk-weghalen").addEventListener("click", haalWeg);
$("terug-form").addEventListener("submit", stuurTerug);
for (const knop of document.querySelectorAll("[data-sluit]"))
  knop.addEventListener("click", sluitBladen);
for (const id of ["nieuw-achtergrond", "bekijk-achtergrond"])
  $(id).addEventListener("click", sluitBladen);
window.addEventListener("resize", tekenAlles);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", tekenAlles);
document.addEventListener("keydown", (e) => e.key === "Escape" && sluitBladen());

// Elke halve minuut opnieuw tekenen: briefjes vervagen, envelopjes gaan open
setInterval(tekenAlles, 30 * 1000);

let stopLuisteren = null;

bijInlogWijziging((gebruiker) => {
  stopLuisteren?.();
  stopLuisteren = null;

  if (!gebruiker) {
    // Inloggen gebeurt op de startpagina
    location.replace("../");
    return;
  }

  ikZelf = String(gebruiker.email || "").toLowerCase();
  $("scherm").hidden = false;

  stopLuisteren = onSnapshot(
    collection(db, COLLECTIE),
    (snapshot) => {
      briefjes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      tekenAlles();
      // Reageerde de ander terwijl je het briefje open hebt? Meteen laten zien.
      const open = briefjes.find((b) => b.id === bekekenId);
      if (open) {
        toonReacties(open);
        toonTerug(open);
      }
    },
    (fout) =>
      meld(
        fout.code === "permission-denied"
          ? "Geen toegang tot Thought experiments. Staan de nieuwe regels al in Firebase?"
          : "Thought experiments kon niet laden. Check je internet.",
      ),
  );
});
