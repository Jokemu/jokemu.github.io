// Ons bord: briefjes die vervagen, tijdcapsules die pas later open mogen, en een plakboek.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan } from "../gedeeld/firebase.js";
import { bijInlogWijziging } from "../gedeeld/inloggen.js";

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
];

/** Een briefje vervaagt nooit verder dan dit, zodat je het tot het einde nog kunt lezen. */
const MINSTE_ZICHTBAARHEID = 0.25;

const BRIEFJE_BREEDTE = 150;
const BRIEFJE_HOOGTE = 110;
const RUIMTE_BOVEN = 100; // kop
const RUIMTE_ONDER = 100; // knop "+ Briefje"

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

const nieuw = { kleur: "geel", duur: "dag" };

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

/** Plek van een briefje op het scherm; x en y zijn opgeslagen als fractie (0 tot 1) van het vrije vlak. */
function naarScherm(briefje) {
  const breedte = window.innerWidth - BRIEFJE_BREEDTE - 16;
  const hoogte = window.innerHeight - RUIMTE_BOVEN - RUIMTE_ONDER - BRIEFJE_HOOGTE;
  return { links: 8 + briefje.x * breedte, boven: RUIMTE_BOVEN + briefje.y * Math.max(hoogte, 60) };
}

function naarFractie(links, boven) {
  const breedte = window.innerWidth - BRIEFJE_BREEDTE - 16;
  const hoogte = Math.max(window.innerHeight - RUIMTE_BOVEN - RUIMTE_ONDER - BRIEFJE_HOOGTE, 60);
  const binnen = (waarde) => Math.min(1, Math.max(0, waarde));
  return { x: binnen((links - 8) / breedte), y: binnen((boven - RUIMTE_BOVEN) / hoogte) };
}

function tekenAlles() {
  if (sleepActief) return;
  ruimVerlopenOp();

  const opHetBord = briefjes.filter((b) => !b.bewaard && !isVerlopen(b));
  const bewaard = briefjes.filter((b) => b.bewaard);

  $("bord").replaceChildren(...opHetBord.map(maakBordItem), $("bord-leeg"));
  $("bord-leeg").hidden = opHetBord.length > 0;

  $("plakboek-raster").replaceChildren(...bewaard.map(maakPlakboekItem));
  $("plakboek-leeg").hidden = bewaard.length > 0;
  $("bewaard-aantal").textContent = bewaard.length;
}

function maakBordItem(briefje) {
  const element = isDicht(briefje) ? maakEnvelop(briefje) : maakBriefje(briefje);
  const { links, boven } = naarScherm(briefje);
  element.style.left = `${links}px`;
  element.style.top = `${boven}px`;
  element.style.transform = `rotate(${briefje.draai || 0}deg)`;
  maakSleepbaar(element, briefje);
  return element;
}

function maakBriefje(briefje) {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = `briefje kleur-${briefje.kleur || "geel"}`;
  knop.style.opacity = zichtbaarheid(briefje);
  knop.innerHTML = `<p class="briefje-tekst"></p><span class="briefje-info"></span>`;
  knop.querySelector(".briefje-tekst").textContent = briefje.tekst;
  knop.querySelector(".briefje-info").textContent = infoRegel(briefje);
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
    ? `Van ${naamVan(briefje.door)} · open op ${datumTekst(briefje.opentOp)}`
    : `Jouw tijdcapsule · opent ${datumTekst(briefje.opentOp)}`;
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
  knop.style.opacity = 1;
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
  if (briefje.bewaard) return `${wie} · bewaard`;
  if (briefje.verloopt) return `${wie} · nog ${nogTeGaan(briefje.verloopt - nu())}`;
  return `${wie} · blijft staan`;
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
  );
  $("voorbeeld").className = `voorbeeld kleur-${nieuw.kleur}`;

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

  const duur = DUREN.find((d) => d.id === nieuw.duur);
  $("duur-uitleg").textContent = duur.ms
    ? `Hij vervaagt langzaam en is ${duur.ms <= UUR ? "over een uur" : `op ${datumTekst(beginMoment() + duur.ms)}`} weg.`
    : "Hij blijft staan tot iemand hem weghaalt.";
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

  const duur = DUREN.find((d) => d.id === nieuw.duur);
  const opentOp = $("capsule-aan").checked && $("capsule-datum").value ? beginMoment() : null;
  if (opentOp && opentOp <= nu()) return meld("Kies een moment in de toekomst.");

  const vanaf = opentOp || nu();
  const briefje = {
    tekst,
    kleur: nieuw.kleur,
    x: 0.1 + Math.random() * 0.6,
    y: 0.05 + Math.random() * 0.6,
    draai: Math.round((Math.random() * 8 - 4) * 10) / 10,
    door: ikZelf,
    gemaakt: nu(),
    zichtbaarVanaf: vanaf,
    opentOp,
    verloopt: duur.ms ? vanaf + duur.ms : null,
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

  $("bekijk-briefje").className = `voorbeeld groot kleur-${briefje.kleur || "geel"}`;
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

  $("bekijk-bewaren").textContent = briefje.bewaard ? "Terug op het bord" : "Bewaren";
  $("bekijk").hidden = false;
  $("bekijk-achtergrond").hidden = false;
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
$("bekijk-bewaren").addEventListener("click", wisselBewaard);
$("bekijk-weghalen").addEventListener("click", haalWeg);
for (const knop of document.querySelectorAll("[data-sluit]"))
  knop.addEventListener("click", sluitBladen);
for (const id of ["nieuw-achtergrond", "bekijk-achtergrond"])
  $(id).addEventListener("click", sluitBladen);
window.addEventListener("resize", tekenAlles);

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
    },
    (fout) =>
      meld(
        fout.code === "permission-denied"
          ? "Geen toegang tot het bord. Staan de nieuwe regels al in Firebase?"
          : "Het bord kon niet laden. Check je internet.",
      ),
  );
});
