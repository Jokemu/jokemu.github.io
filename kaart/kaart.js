// Onze kaart: plekken op een papieren kaart, live gedeeld via Firebase.

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan } from "../gedeeld/firebase.js";
import { koppelInlogformulier, bijInlogWijziging } from "../gedeeld/inloggen.js";
import {
  EILAND,
  KAART_BREEDTE,
  KAART_HOOGTE,
  vloeiendeLijn,
  opVolgorde,
} from "../gedeeld/kaart.js";

const COLLECTIE = "plannen";

/** Plekken die op de kaart komen als hij nog helemaal leeg is (coördinaten in het 390 x 844-ontwerp). */
const STARTPLEKKEN = [
  { id: "minecraft", naam: "Minecraft", soort: "Avondje", x: 60, y: 586 },
  { id: "gentlemen", naam: "Gentlemen kijken", soort: "Avondje", x: 92, y: 528 },
  { id: "drinken", naam: "Drinken bij haar", soort: "Avondje", x: 70, y: 470 },
  { id: "biermuseum", naam: "Biermuseum", soort: "Dagje uit", x: 196, y: 412 },
  { id: "centerparcs", naam: "Center Parcs", soort: "Weekendje weg", x: 252, y: 336 },
  { id: "italie", naam: "Roadtrip Italië", soort: "Reis", x: 136, y: 222 },
  { id: "japan", naam: "Japan", soort: "Verre reis", x: 318, y: 276 },
];

/** Velden van een plek die je in het blad kunt typen: id van het invoerveld -> veld in de database. */
const TEKSTVELDEN = {
  "veld-soort": "soort",
  "veld-naam": "naam",
  "veld-datum": "datum",
  "veld-wanneer": "wanneer",
  "veld-notitie": "notitie",
};

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Toestand
// ---------------------------------------------------------------------------

let plekken = [];
let gekozenId = null;
let bezigMetNeerzetten = false;
let nieuwsteId = null;
let ikZelf = "";
let startplekkenGezet = false;

/** Hoe het 390 x 844-ontwerp op het scherm staat: de hele kaart past altijd in beeld (zoals CSS "contain"). */
const schaal = { factor: 1, links: 0, boven: 0 };

const gekozenPlek = () => plekken.find((plek) => plek.id === gekozenId);
const naarScherm = (plek) => ({
  x: schaal.links + plek.x * schaal.factor,
  y: schaal.boven + plek.y * schaal.factor,
});
const naarKaart = (schermX, schermY) => ({
  x: Math.round((schermX - schaal.links) / schaal.factor),
  y: Math.round((schermY - schaal.boven) / schaal.factor),
});

function meetScherm() {
  const { innerWidth: breedte, innerHeight: hoogte } = window;
  schaal.factor = Math.min(breedte / KAART_BREEDTE, hoogte / KAART_HOOGTE);
  schaal.links = (breedte - KAART_BREEDTE * schaal.factor) / 2;
  schaal.boven = (hoogte - KAART_HOOGTE * schaal.factor) / 2;

  // Titel rechtsboven op het papier houden, ook als er tafel naast de kaart zichtbaar is
  const kop = document.querySelector(".kop");
  kop.style.right = `${schaal.links + 22}px`;
  kop.style.top = `${Math.max(schaal.boven, 0) + 22}px`;

  tekenSpelden();
}

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

function speldSvg(bezocht) {
  const kleur = bezocht ? "#8a8256" : "#a4442b";
  return `
    <svg width="26" height="34" viewBox="0 0 26 34" aria-hidden="true">
      <path d="M13 33 C13 33 2 20 2 12 A11 11 0 0 1 24 12 C24 20 13 33 13 33 Z"
            fill="${kleur}" stroke="#3b3326" stroke-width="1.2" />
      <circle cx="13" cy="12" r="4" fill="#f3ebd6" />
    </svg>
    <span></span>`;
}

function tekenSpelden() {
  const opRoute = opVolgorde(plekken);
  $("route").setAttribute("d", vloeiendeLijn(opRoute));

  $("spelden").replaceChildren(
    ...opRoute.map((plek) => {
      const naam = plek.naam || "Nieuwe plek";
      const { x, y } = naarScherm(plek);
      const knop = document.createElement("button");
      knop.type = "button";
      knop.className = "speld";
      knop.classList.toggle("naam-links", plek.x > 240);
      knop.classList.toggle("gekozen", plek.id === gekozenId);
      knop.classList.toggle("nieuw", plek.id === nieuwsteId);
      knop.style.left = `${x - 13}px`;
      knop.style.top = `${y}px`;
      knop.setAttribute("aria-label", plek.bezocht ? `${naam}, bezocht` : naam);
      knop.innerHTML = speldSvg(plek.bezocht);
      knop.querySelector("span").textContent = naam;
      knop.addEventListener("click", (event) => {
        event.stopPropagation();
        if (!bezigMetNeerzetten) openBlad(plek.id);
      });
      return knop;
    }),
  );

  const totaal = plekken.length;
  const bezocht = plekken.filter((plek) => plek.bezocht).length;
  $("teller").textContent = `${bezocht} van ${totaal} ${totaal === 1 ? "plek" : "plekken"} bezocht`;
  nieuwsteId = null;
}

// ---------------------------------------------------------------------------
// Blad met gegevens van een plek
// ---------------------------------------------------------------------------

function openBlad(id) {
  gekozenId = id;
  $("hint").hidden = true;
  $("neerzetten").hidden = true;
  $("blad").hidden = false;
  vulBlad();
  tekenSpelden();
}

function sluitBlad() {
  gekozenId = null;
  $("blad").hidden = true;
  $("hint").hidden = bezigMetNeerzetten;
  tekenSpelden();
}

function vulBlad() {
  const plek = gekozenPlek();
  if (!plek) return sluitBlad();

  // Niet overschrijven waar je op dat moment in typt
  for (const [veldId, veld] of Object.entries(TEKSTVELDEN)) {
    const invoer = $(veldId);
    if (document.activeElement !== invoer) invoer.value = plek[veld] || "";
  }

  const datumOnbekend = plek.datumOnbekend ?? !plek.datum;
  $("datum-onbekend").checked = datumOnbekend;
  $("veld-datum").disabled = datumOnbekend;

  tekenLijstje(plek);

  $("knop-bezocht").setAttribute("aria-pressed", String(Boolean(plek.bezocht)));
  $("knop-bezocht").textContent = plek.bezocht ? "Bezocht ✓" : "Markeer als bezocht";
  $("aangepast-door").textContent = plek.door ? `Aangepast door ${naamVan(plek.door)}` : "";
}

function koppelBlad() {
  $("sluiten").addEventListener("click", sluitBlad);

  for (const [veldId, veld] of Object.entries(TEKSTVELDEN)) {
    $(veldId).addEventListener("input", (event) => {
      const plek = gekozenPlek();
      if (!plek) return;
      plek[veld] = event.target.value;
      if (veld === "naam") tekenSpelden();
      bewaar(plek.id, { [veld]: event.target.value }, veld === "datum" ? 0 : 600);
    });
  }

  $("datum-onbekend").addEventListener("change", (event) => {
    const plek = gekozenPlek();
    if (!plek) return;
    const onbekend = event.target.checked;
    plek.datumOnbekend = onbekend;
    if (onbekend) plek.datum = "";
    vulBlad();
    bewaar(plek.id, onbekend ? { datumOnbekend: true, datum: "" } : { datumOnbekend: false }, 0);
    if (!onbekend) $("veld-datum").focus();
  });

  $("knop-bezocht").addEventListener("click", () => {
    const plek = gekozenPlek();
    if (!plek) return;
    plek.bezocht = !plek.bezocht;
    vulBlad();
    tekenSpelden();
    bewaar(plek.id, { bezocht: plek.bezocht }, 0);
  });

  $("verwijderen").addEventListener("click", () => {
    const plek = gekozenPlek();
    if (!plek || !confirm(`"${plek.naam || "Nieuwe plek"}" van de kaart halen?`)) return;
    deleteDoc(doc(db, COLLECTIE, plek.id)).catch(() => meld("Verwijderen lukte niet."));
    sluitBlad();
  });
}

// ---------------------------------------------------------------------------
// Lijstje: dingen die we bij een plek willen zien en doen
// Opgeslagen als `lijstje: [{ id, tekst, gedaan }]` bij de plek.
// ---------------------------------------------------------------------------

function tekenLijstje(plek) {
  const items = plek.lijstje || [];
  const gedaan = items.filter((item) => item.gedaan).length;
  $("lijstje-teller").textContent = items.length ? `${gedaan} van ${items.length} gedaan` : "";

  $("lijstje-items").replaceChildren(
    ...items.map((item) => {
      const rij = document.createElement("li");
      rij.className = "lijstje-item";
      rij.classList.toggle("gedaan", Boolean(item.gedaan));
      rij.innerHTML = `
        <button class="afvinken" type="button"><span></span></button>
        <span class="lijstje-tekst"></span>
        <button class="weghalen" type="button">×</button>`;
      rij.querySelector(".lijstje-tekst").textContent = item.tekst;
      const afvinken = rij.querySelector(".afvinken");
      afvinken.setAttribute(
        "aria-label",
        `${item.tekst}: ${item.gedaan ? "gedaan" : "nog niet gedaan"}`,
      );
      afvinken.setAttribute("aria-pressed", String(Boolean(item.gedaan)));
      afvinken.addEventListener("click", () =>
        wijzigLijstje((lijst) =>
          lijst.map((i) => (i.id === item.id ? { ...i, gedaan: !i.gedaan } : i)),
        ),
      );
      const weghalen = rij.querySelector(".weghalen");
      weghalen.setAttribute("aria-label", `${item.tekst} weghalen`);
      weghalen.addEventListener("click", () =>
        wijzigLijstje((lijst) => lijst.filter((i) => i.id !== item.id)),
      );
      return rij;
    }),
  );
}

/** Past het lijstje van de gekozen plek aan en bewaart het meteen. */
function wijzigLijstje(aanpassing) {
  const plek = gekozenPlek();
  if (!plek) return;
  plek.lijstje = aanpassing(plek.lijstje || []);
  tekenLijstje(plek);
  bewaar(plek.id, { lijstje: plek.lijstje }, 0);
}

function koppelLijstje() {
  $("lijstje-nieuw").addEventListener("submit", (event) => {
    event.preventDefault();
    const invoer = $("lijstje-invoer");
    const tekst = invoer.value.trim();
    if (!tekst) return;
    wijzigLijstje((lijst) => [...lijst, { id: Date.now().toString(36), tekst, gedaan: false }]);
    invoer.value = "";
    invoer.focus();
  });
}

// ---------------------------------------------------------------------------
// Nieuwe plek neerzetten
// ---------------------------------------------------------------------------

function zetNeerzetten(aan) {
  bezigMetNeerzetten = aan;
  $("podium").classList.toggle("neerzetten", aan);
  $("neerzetten").hidden = !aan;
  $("hint").hidden = aan || Boolean(gekozenId);
  if (aan) {
    gekozenId = null;
    $("blad").hidden = true;
    tekenSpelden();
  }
}

function zetPlekNeer(event) {
  if (!bezigMetNeerzetten) {
    if (gekozenId) sluitBlad();
    return;
  }

  const punt = naarKaart(event.clientX, event.clientY);
  const plek = {
    id: `p${Date.now().toString(36)}`,
    naam: "",
    soort: "",
    x: Math.min(370, Math.max(20, punt.x)),
    y: Math.min(800, Math.max(60, punt.y)),
    volgorde: Math.max(0, ...plekken.map((p) => p.volgorde || 0)) + 1,
    datum: "",
    datumOnbekend: true,
    wanneer: "",
    notitie: "",
    bezocht: false,
  };

  plekken.push(plek);
  nieuwsteId = plek.id;
  zetNeerzetten(false);
  openBlad(plek.id);

  const { id, ...gegevens } = plek;
  setDoc(doc(db, COLLECTIE, id), { ...gegevens, door: ikZelf, gewijzigd: serverTimestamp() }).catch(
    () => meld("Opslaan lukte niet."),
  );
  setTimeout(() => $("veld-naam").focus(), 50);
}

// ---------------------------------------------------------------------------
// Opslaan
// ---------------------------------------------------------------------------

const wachtendeOpslag = {};

/** Bewaart een wijziging; bij typen pas na `wachttijd` ms stilte, zodat niet elke letter apart gaat. */
function bewaar(id, wijziging, wachttijd = 500) {
  const sleutel = `${id}:${Object.keys(wijziging).join(",")}`;
  clearTimeout(wachtendeOpslag[sleutel]);
  wachtendeOpslag[sleutel] = setTimeout(() => {
    setDoc(
      doc(db, COLLECTIE, id),
      { ...wijziging, door: ikZelf, gewijzigd: serverTimestamp() },
      { merge: true },
    ).catch(() => meld("Opslaan lukte niet. Check je internet."));
  }, wachttijd);
}

async function zetStartplekken() {
  startplekkenGezet = true;
  const batch = writeBatch(db);
  STARTPLEKKEN.forEach(({ id, ...plek }, i) => {
    batch.set(doc(db, COLLECTIE, id), {
      ...plek,
      volgorde: i + 1,
      datum: "",
      datumOnbekend: true,
      wanneer: "",
      notitie: "",
      bezocht: false,
      door: ikZelf,
      gewijzigd: serverTimestamp(),
    });
  });
  try {
    await batch.commit();
  } catch {
    meld("De startplekken konden niet worden opgeslagen.");
  }
}

// ---------------------------------------------------------------------------
// Meldingen
// ---------------------------------------------------------------------------

let meldingTimer;
function meld(tekst) {
  const melding = $("melding");
  melding.textContent = tekst;
  melding.hidden = false;
  clearTimeout(meldingTimer);
  meldingTimer = setTimeout(() => (melding.hidden = true), 3500);
}

// ---------------------------------------------------------------------------
// Opstarten
// ---------------------------------------------------------------------------

$("eiland").setAttribute("d", EILAND);
koppelBlad();
koppelLijstje();
koppelInlogformulier($("inloggen"));
$("nieuwe-plek").addEventListener("click", () => zetNeerzetten(true));
$("neerzetten-stoppen").addEventListener("click", () => zetNeerzetten(false));
$("kaart").addEventListener("click", zetPlekNeer);
window.addEventListener("resize", meetScherm);

let stopLuisteren = null;

bijInlogWijziging((gebruiker) => {
  stopLuisteren?.();
  stopLuisteren = null;

  if (!gebruiker) {
    $("podium").hidden = true;
    $("inlogscherm").hidden = false;
    return;
  }

  ikZelf = String(gebruiker.email || "").toLowerCase();
  $("inlogscherm").hidden = true;
  $("podium").hidden = false;
  meetScherm();

  stopLuisteren = onSnapshot(
    collection(db, COLLECTIE),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.empty && !snapshot.metadata.fromCache && !startplekkenGezet) {
        zetStartplekken();
        return;
      }

      // Een net neergezette plek die nog niet in de database staat niet kwijtraken
      const lokaal = gekozenPlek();
      plekken = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (lokaal && !gekozenPlek()) plekken.push(lokaal);

      tekenSpelden();
      if (gekozenId) vulBlad();
    },
    (fout) =>
      meld(
        fout.code === "permission-denied"
          ? "Geen toegang tot de kaart. Staan de nieuwe regels al in Firebase?"
          : "De kaart kon niet laden. Check je internet.",
      ),
  );
});
