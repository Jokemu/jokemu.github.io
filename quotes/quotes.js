// De tegeltjesmuur: quotes als Delftsblauwe tegeltjes, live gedeeld via Firebase.

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan, GEBRUIKERS } from "../gedeeld/firebase.js";
import { bijInlogWijziging } from "../gedeeld/inloggen.js";
import { figuurSvg, tegelStijl, tegelSvg } from "./tegel.js?v=10";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";

import {
  reactieBalk,
  reactiesKlein,
  reactieWijziging,
} from "../gedeeld/reacties.js?v=202612202330";
import { opgeslagen } from "../gedeeld/opslaan.js?v=1";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("quotes");

const COLLECTIE = "quotes";
const IEMAND_ANDERS = "anders";

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Toestand
// ---------------------------------------------------------------------------

let quotes = [];
let filter = "iedereen";
let uitgelichtId = null;
let bekekenId = null;
let ikEmail = "";
let nieuwWie = "";

/** Naam van wie het zei: een van jullie twee, of een vrij ingevulde naam. */
const wieNaam = (q) => (q.wie === IEMAND_ANDERS ? q.iemand || "Iemand" : naamVan(q.wie));

/** Vandaag als "2026-12-22", volgens de klok hier (toISOString loopt een of twee uur achter). */
function vandaag() {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

function datumTekst(iso) {
  if (!iso) return "";
  return new Date(`${iso}T12:00`).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Tegeltjes tekenen
// ---------------------------------------------------------------------------

function lengteKlasse(tekst) {
  if (tekst.length > 130) return "heel-lang";
  if (tekst.length > 85) return "lang";
  if (tekst.length > 45) return "middel";
  return "";
}

function maakTegel(quote, { klikbaar = true } = {}) {
  const tegel = document.createElement(klikbaar ? "button" : "div");
  if (klikbaar) tegel.type = "button";
  tegel.className = `tegel ${lengteKlasse(quote.tekst)}`.trim();
  tegel.innerHTML = `
    ${tegelSvg(tegelStijl(quote.id))}
    <div class="tegel-tekst">
      <p class="tegel-quote"></p>
      <span class="tegel-wie"></span>
    </div>`;
  tegel.querySelector(".tegel-quote").textContent = `“${quote.tekst}”`;
  tegel.querySelector(".tegel-wie").textContent = wieNaam(quote);
  const reacties = reactiesKlein(quote);
  if (reacties) tegel.querySelector(".tegel-wie").append(" ", reacties);
  tegel.setAttribute("aria-label", `“${quote.tekst}”, ${wieNaam(quote)}`);
  if (klikbaar) tegel.addEventListener("click", () => openBekijk(quote.id));
  return tegel;
}

function tekenAlles() {
  // Filterknoppen: iedereen, jullie twee, en anderen als die er zijn
  const opties = [
    { id: "iedereen", naam: "Iedereen" },
    ...GEBRUIKERS.map((g) => ({ id: g.email, naam: g.naam })),
    ...(quotes.some((q) => q.wie === IEMAND_ANDERS)
      ? [{ id: IEMAND_ANDERS, naam: "Anderen" }]
      : []),
  ];
  const vanWie = (id) => quotes.filter((q) => id === "iedereen" || q.wie === id);
  $("filters").replaceChildren(
    ...opties.map((optie) => {
      const knop = document.createElement("button");
      knop.type = "button";
      knop.textContent = optie.naam;
      const aantal = document.createElement("small");
      aantal.textContent = vanWie(optie.id).length;
      knop.append(aantal);
      knop.setAttribute("aria-pressed", String(filter === optie.id));
      knop.addEventListener("click", () => {
        filter = optie.id;
        tekenAlles();
      });
      return knop;
    }),
  );

  const zichtbaar = vanWie(filter).sort((a, b) => (b.gemaakt || 0) - (a.gemaakt || 0));
  if (!zichtbaar.some((q) => q.id === uitgelichtId)) kiesUitgelicht(zichtbaar);
  const groot = zichtbaar.find((q) => q.id === uitgelichtId);
  const rest = zichtbaar.filter((q) => q !== groot);

  $("muur").replaceChildren(
    ...(groot ? [hoofdtegel(groot)] : []),
    ...rest.map((q) => maakTegel(q)),
    leegTegeltje(!zichtbaar.length),
  );
  $("ander-tegeltje").hidden = zichtbaar.length < 2;
}

/** Een paar losse plaatjes tussen de witte tegels boven de muur: [plaatje, kolom van rechts, rij]. */
const LOSSE_TEGELTJES = [
  ["molen", 1, 0],
  ["scheepje", 4, 0, "breed"],
  ["tulp", 6, 0, "breed"],
];

function hangLosseTegeltjes() {
  for (const [plaatje, rechts, rij, breed] of LOSSE_TEGELTJES) {
    const vak = document.createElement("span");
    vak.className = breed ? "los los-breed" : "los";
    vak.style.cssText = `right: calc(var(--u) * ${rechts - 1}); top: calc(var(--u) * ${rij})`;
    vak.innerHTML = figuurSvg(plaatje);
    document.querySelector(".kop").append(vak);
  }
}

function hoofdtegel(quote) {
  const tegel = maakTegel(quote);
  tegel.classList.add("hoofdtegel");
  return tegel;
}

/** Het tegeltje dat nog beschreven moet worden. */
function leegTegeltje(muurIsLeeg) {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = "leeg-tegel";
  knop.classList.toggle("groot", muurIsLeeg);
  knop.innerHTML = `
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M8 32c6-2 9-5 12-9L32 8c1-2-1-4-3-3L15 18c-4 3-6 7-7 14Z" /><path d="m17 17 5 5" />
    </svg>`;
  knop.append(muurIsLeeg ? "Nog geen tegeltjes. Wie zegt het eerste iets geks?" : "Dit tegeltje is nog leeg");
  knop.addEventListener("click", openNieuw);
  return knop;
}

function kiesUitgelicht(uit = quotes) {
  const anderen = uit.filter((q) => q.id !== uitgelichtId);
  const lijst = anderen.length ? anderen : uit;
  uitgelichtId = lijst[Math.floor(Math.random() * lijst.length)]?.id || null;
}

// ---------------------------------------------------------------------------
// Nieuwe quote
// ---------------------------------------------------------------------------

function tekenWieKeuzes() {
  const opties = [
    ...GEBRUIKERS.map((g) => ({ id: g.email, naam: g.naam })),
    { id: IEMAND_ANDERS, naam: "Iemand anders" },
  ];
  $("nieuw-wie").replaceChildren(
    ...opties.map((optie) => {
      const knop = document.createElement("button");
      knop.type = "button";
      knop.textContent = optie.naam;
      knop.setAttribute("aria-pressed", String(nieuwWie === optie.id));
      knop.addEventListener("click", () => {
        nieuwWie = optie.id;
        tekenWieKeuzes();
      });
      return knop;
    }),
  );
  $("nieuw-iemand").hidden = nieuwWie !== IEMAND_ANDERS;
}

function openNieuw() {
  // Meestal citeer je de ander, dus die staat alvast geselecteerd
  nieuwWie =
    GEBRUIKERS.find((g) => g.email.toLowerCase() !== ikEmail)?.email || GEBRUIKERS[0].email;
  $("nieuw-tekst").value = "";
  $("nieuw-iemand").value = "";
  $("nieuw-context").value = "";
  $("nieuw-datum").value = vandaag();
  tekenWieKeuzes();
  openBlad("nieuw");
  setTimeout(() => $("nieuw-tekst").focus(), 50);
}

async function hangOp(event) {
  event.preventDefault();
  const tekst = $("nieuw-tekst")
    .value.trim()
    .replace(/^["“”']+|["“”']+$/g, "");
  if (!tekst) return $("nieuw-tekst").focus();
  if (nieuwWie === IEMAND_ANDERS && !$("nieuw-iemand").value.trim())
    return $("nieuw-iemand").focus();

  const quote = {
    tekst,
    wie: nieuwWie,
    iemand: nieuwWie === IEMAND_ANDERS ? $("nieuw-iemand").value.trim() : "",
    datum: $("nieuw-datum").value,
    context: $("nieuw-context").value.trim(),
    door: ikEmail,
    gemaakt: Date.now(),
    aangemaakt: serverTimestamp(),
  };

  sluitBladen();
  try {
    const plek = doc(collection(db, COLLECTIE)); // het adres is er al voor hij opgeslagen is
    await opgeslagen(setDoc(plek, quote));
    uitgelichtId = plek.id; // het nieuwe tegeltje meteen uitlichten
    tekenAlles();
    meld("Gebakken en opgehangen");
  } catch {
    meld("Ophangen lukte niet. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// Tegeltje bekijken en weghalen
// ---------------------------------------------------------------------------

function openBekijk(id) {
  const quote = quotes.find((q) => q.id === id);
  if (!quote) return;
  bekekenId = id;
  $("bekijk-tegel").replaceChildren(maakTegel(quote, { klikbaar: false }));
  $("bekijk-info").textContent = [
    datumTekst(quote.datum),
    quote.context,
    `opgehangen door ${naamVan(quote.door)}`,
  ]
    .filter(Boolean)
    .join(" · ");
  toonReacties(quote);
  openBlad("bekijk");
}

/** Hartje, lach, ster of duim onder het geopende tegeltje. */
function toonReacties(quote) {
  $("bekijk-reacties").replaceChildren(
    reactieBalk(quote, ikEmail, (soort) => {
      setDoc(doc(db, COLLECTIE, quote.id), reactieWijziging(quote, ikEmail, soort), {
        merge: true,
      }).catch(() => meld("Opslaan lukte niet. Check je internet."));
      toonReacties(quote);
      $("bekijk-tegel").replaceChildren(maakTegel(quote, { klikbaar: false }));
      tekenAlles();
    }),
  );
}

async function haalWeg() {
  if (!bekekenId || !confirm("Dit tegeltje van de muur halen?")) return;
  const id = bekekenId;
  sluitBladen();
  try {
    await deleteDoc(doc(db, COLLECTIE, id));
  } catch {
    meld("Weghalen lukte niet.");
  }
}

// ---------------------------------------------------------------------------
// Bladen en meldingen
// ---------------------------------------------------------------------------

function openBlad(naam) {
  $(naam).hidden = false;
  $(`${naam}-achtergrond`).hidden = false;
}

function sluitBladen() {
  for (const naam of ["nieuw", "bekijk"]) {
    $(naam).hidden = true;
    $(`${naam}-achtergrond`).hidden = true;
  }
  bekekenId = null;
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
$("nieuw").addEventListener("submit", hangOp);
$("bekijk-weg").addEventListener("click", haalWeg);
hangLosseTegeltjes();
$("ander-tegeltje").addEventListener("click", () => {
  kiesUitgelicht(quotes.filter((q) => filter === "iedereen" || q.wie === filter));
  tekenAlles();
});
for (const knop of document.querySelectorAll("[data-sluit]"))
  knop.addEventListener("click", sluitBladen);
for (const naam of ["nieuw", "bekijk"])
  $(`${naam}-achtergrond`).addEventListener("click", sluitBladen);

document.addEventListener("keydown", (e) => e.key === "Escape" && sluitBladen());

let stopLuisteren = null;

bijInlogWijziging((gebruiker) => {
  stopLuisteren?.();
  stopLuisteren = null;

  if (!gebruiker) {
    // Inloggen gebeurt op de startpagina
    location.replace("../");
    return;
  }

  ikEmail = String(gebruiker.email || "").toLowerCase();
  $("pagina").hidden = false;
  $("knop-nieuw").hidden = false;

  stopLuisteren = onSnapshot(
    collection(db, COLLECTIE),
    (snapshot) => {
      quotes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      tekenAlles();
      const open = quotes.find((q) => q.id === bekekenId);
      if (open) toonReacties(open);
    },
    (fout) =>
      meld(
        fout.code === "permission-denied"
          ? "Geen toegang tot Dat moet op een tegeltje. Staan de nieuwe regels al in Firebase?"
          : "Dat moet op een tegeltje kon niet laden. Check je internet.",
      ),
  );
});
