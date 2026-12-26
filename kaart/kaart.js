// De kaart: plekken op een papieren kaart, live gedeeld via Firebase.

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
import { bijInlogWijziging } from "../gedeeld/inloggen.js";
import {
  EILAND,
  KAART_BREEDTE,
  KAART_HOOGTE,
  vloeiendeLijn,
  opVolgorde,
  routePlekken,
} from "../gedeeld/kaart.js?v=202612192251";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";
import { koppelFotos, toonFotosVan, stopFotos, verwijderFotosVan } from "./fotos.js?v=202612261830";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("kaart");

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

/** Zo lang moet je een speld vasthouden voordat je hem kunt verslepen. */
const VASTHOUDEN_MS = 450;
let nieuwsteId = null;
let ikZelf = "";
let startplekkenGezet = false;

/** Tijdens "Route aanpassen": de id's van de plekken in de gekozen volgorde (anders null). */
let routeKeuze = null;

/** Tijdens het slepen van een speld niet opnieuw tekenen, en de klik erna negeren. */
let sleepActief = false;
let klikNegeren = false;

const binnenKaart = (punt) => ({
  x: Math.min(KAART_BREEDTE - 20, Math.max(20, punt.x)),
  y: Math.min(KAART_HOOGTE - 44, Math.max(60, punt.y)),
});

/** Hoe het 390 x 844-ontwerp op het scherm staat. Het eiland past altijd helemaal in beeld. */
const schaal = { factor: 1, links: 0, boven: 0 };

/** Op een breed scherm staat de lijst altijd open, links naast de kaart. */
const breed = matchMedia("(min-width: 1000px) and (min-height: 520px)");
const PANEEL = 412;

const gekozenPlek = () => plekken.find((plek) => plek.id === gekozenId);
const naarScherm = (plek) => ({
  x: schaal.links + plek.x * schaal.factor,
  y: schaal.boven + plek.y * schaal.factor,
});
const naarKaart = (schermX, schermY) => ({
  x: Math.round((schermX - schaal.links) / schaal.factor),
  y: Math.round((schermY - schaal.boven) / schaal.factor),
});

/** Legt het eiland zo groot mogelijk op het scherm; de zee eromheen loopt gewoon door. */
function zetSchaal() {
  const { innerWidth: breedte, innerHeight: hoogte } = window;
  const vanaf = breed.matches ? PANEEL : 0;
  let top = breed.matches ? 0 : 40; // onder de titel beginnen
  const bodem = breed.matches ? hoogte : hoogte - 84; // boven de onderbalk blijven

  // Het eiland zelf, plus spelden die iemand verder in zee heeft gezet
  const y0 = Math.min(breed.matches ? 112 : 84, ...plekken.map((p) => p.y - 48));
  const y1 = Math.max(breed.matches ? 748 : 716, ...plekken.map((p) => p.y + 26));

  schaal.factor = Math.min((breedte - vanaf) / KAART_BREEDTE, (bodem - top) / (y1 - y0));
  // Klein scherm: de noordkust mag niet onder de titel schuiven
  if (!breed.matches) {
    top = Math.max(40, 126 - (150 - y0) * schaal.factor);
    schaal.factor = Math.min(breedte / KAART_BREEDTE, (bodem - top) / (y1 - y0));
  }
  schaal.links = vanaf + (breedte - vanaf - KAART_BREEDTE * schaal.factor) / 2;
  schaal.boven = top + (bodem - top - (y1 - y0) * schaal.factor) / 2 - y0 * schaal.factor;

  const f = schaal.factor;
  $("kaart").setAttribute(
    "viewBox",
    [-schaal.links / f, -schaal.boven / f, breedte / f, hoogte / f].map((n) => n.toFixed(2)).join(" "),
  );

  // Kompas, schip en zeeslang staan op een vaste plek op het scherm
  const zet = (id, x, y, maat) =>
    $(id).setAttribute(
      "transform",
      `translate(${(x - schaal.links) / f} ${(y - schaal.boven) / f}) scale(${maat / f})`,
    );
  if (breed.matches) {
    const zeeRechts = breedte - (schaal.links + KAART_BREEDTE * f);
    zet("kompas", breedte - Math.min(110, Math.max(76, zeeRechts / 2)), hoogte - 118, 1.6);
    zet("zeeslang", breedte - Math.max(98, zeeRechts / 2), hoogte * 0.3, 0.95);
    zet("schip", PANEEL + Math.max(72, (schaal.links - PANEEL) / 2), hoogte * 0.7, 1.05);
  } else {
    // Op een laag scherm schuift het eilandje rechtsboven omhoog, dan een kleiner kompas in de hoek
    if (f < 0.95 && breedte < 600) zet("kompas", breedte - 36, 38, 0.6);
    else zet("kompas", breedte - 56, 62, 0.86);
  }
}

function meetScherm() {
  zetSchaal();
  tekenSpelden();
  paneel();
}

/** Breed scherm en niets anders open? Dan staat de lijst er. */
function paneel() {
  document.body.classList.toggle("breed", breed.matches);
  if (!breed.matches) return;
  $("overzicht").hidden = !$("blad").hidden;
  if (!$("overzicht").hidden) tekenOverzicht();
}

/** Koerslijnen vanuit het kompas en de vouwen in het papier: één keer tekenen. */
function tekenZee() {
  $("koerslijnen").innerHTML = Array.from({ length: 16 }, (_, i) => {
    const hoek = (i * Math.PI) / 8;
    const [c, z] = [Math.cos(hoek), Math.sin(hoek)];
    return `<line x1="${c * 34}" y1="${z * 34}" x2="${c * 2600}" y2="${z * 2600}" />`;
  }).join("");
  $("vouwen").innerHTML = Array.from(
    { length: 22 },
    (_, i) => `<rect x="${128 + (i - 11) * 130}" y="-600" width="16" height="2100" fill="url(#vouw)" />`,
  ).join("");
}

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

function speldSvg(bezocht) {
  const kleur = bezocht ? "var(--k-speld-bezocht)" : "var(--k-speld)";
  return `
    <svg width="26" height="34" viewBox="0 0 26 34" aria-hidden="true">
      <path d="M13 33 C13 33 2 20 2 12 A11 11 0 0 1 24 12 C24 20 13 33 13 33 Z"
            style="fill: ${kleur}; stroke: var(--k-speld-rand)" stroke-width="1.2" />
      <circle cx="13" cy="12" r="4" fill="#f3ebd6" />
    </svg>
    <span></span>`;
}

function tekenSpelden() {
  if (sleepActief) return;
  if (breed.matches) zetSchaal(); // een nieuwe speld kan net buiten beeld vallen

  const route = routeKeuze
    ? routeKeuze.map((id) => plekken.find((plek) => plek.id === id)).filter(Boolean)
    : routePlekken(plekken);
  $("route").setAttribute("d", vloeiendeLijn(route));
  $("spelden").replaceChildren(...opVolgorde(plekken).map(maakSpeld));

  const totaal = plekken.length;
  const bezocht = plekken.filter((plek) => plek.bezocht).length;
  $("teller").textContent = `${bezocht} van ${totaal} ${totaal === 1 ? "plek" : "plekken"} bezocht`;
  nieuwsteId = null;
  if (!$("overzicht").hidden) tekenOverzicht();
}

// ---------------------------------------------------------------------------
// Alle plannen op een rijtje
// ---------------------------------------------------------------------------

/** Wanneer, zo kort mogelijk: "12 jul 2027", "Zomer 2027" of "Nog niet bekend". */
function wanneerVan(plek) {
  const onbekend = plek.datumOnbekend ?? !plek.datum;
  if (!onbekend && plek.datum) {
    return new Date(`${plek.datum}T12:00:00`).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
  return plek.wanneer || "Nog niet bekend";
}

/** Eerst wat nog komt (met datum vooraan, op volgorde), dan wat al geweest is. */
function opPlanning(lijst) {
  const gewicht = (p) => {
    const onbekend = p.datumOnbekend ?? !p.datum;
    if (!onbekend && p.datum) return `0${p.datum}`;
    if (p.wanneer) return `1${p.wanneer}`;
    return "2";
  };
  return [...lijst].sort(
    (a, b) => gewicht(a).localeCompare(gewicht(b)) || String(a.naam).localeCompare(String(b.naam)),
  );
}

function overzichtRij(plek) {
  const rij = document.createElement("li");
  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = "overzicht-rij";
  knop.classList.toggle("bezocht", Boolean(plek.bezocht));
  knop.innerHTML = `
    <span class="overzicht-stip" aria-hidden="true"></span>
    <span class="overzicht-tekst">
      <span class="overzicht-soort"></span>
      <span class="overzicht-naam"></span>
    </span>
    <span class="overzicht-rechts">
      <span class="overzicht-wanneer"></span>
      <span class="overzicht-lijstje"></span>
    </span>`;
  knop.querySelector(".overzicht-soort").textContent = plek.soort || "";
  knop.querySelector(".overzicht-naam").textContent = plek.naam || "Nieuwe plek";
  knop.querySelector(".overzicht-wanneer").textContent = wanneerVan(plek);
  const items = plek.lijstje || [];
  if (items.length) {
    knop.querySelector(".overzicht-lijstje").textContent =
      `${items.filter((i) => i.gedaan).length}/${items.length} gedaan`;
  }
  knop.addEventListener("click", () => {
    if (routeKeuze) return kiesVoorRoute(plek.id);
    if (bezigMetNeerzetten) return;
    sluitOverzicht({ hintTerug: false });
    openBlad(plek.id);
  });
  rij.append(knop);
  return rij;
}

function tekenOverzicht() {
  const komt = opPlanning(plekken.filter((p) => !p.bezocht));
  const geweest = opPlanning(plekken.filter((p) => p.bezocht));

  $("overzicht-sub").textContent = `${komt.length} gepland · ${geweest.length} geweest`;
  const tussenkop = (tekst) => {
    const li = document.createElement("li");
    li.className = "overzicht-tussenkop";
    li.textContent = tekst;
    return li;
  };
  $("overzicht-lijst").replaceChildren(
    ...komt.map(overzichtRij),
    ...(geweest.length ? [tussenkop("Al geweest"), ...geweest.map(overzichtRij)] : []),
  );
  if (!plekken.length) $("overzicht-lijst").replaceChildren(tussenkop("Nog geen plannen"));
}

function openOverzicht() {
  if (gekozenId) sluitBlad();
  $("hint").hidden = true;
  tekenOverzicht();
  $("overzicht").hidden = false;
}

function sluitOverzicht({ hintTerug = true } = {}) {
  $("overzicht").hidden = true;
  if (hintTerug) $("hint").hidden = bezigMetNeerzetten;
  paneel();
}

function maakSpeld(plek) {
  const naam = plek.naam || "Nieuwe plek";
  const nummer = routeKeuze ? routeKeuze.indexOf(plek.id) : -1;
  const { x, y } = naarScherm(plek);

  const knop = document.createElement("button");
  knop.type = "button";
  knop.className = "speld";
  knop.classList.toggle("naam-links", plek.x > 240);
  knop.classList.toggle("gekozen", plek.id === gekozenId);
  knop.classList.toggle("nieuw", plek.id === nieuwsteId);
  knop.classList.toggle("buiten-route", Boolean(routeKeuze) && nummer < 0);
  knop.style.left = `${x - 13}px`;
  knop.style.top = `${y}px`;
  knop.setAttribute("aria-label", plek.bezocht ? `${naam}, bezocht` : naam);
  knop.innerHTML = speldSvg(plek.bezocht);
  knop.querySelector("span").textContent = nummer >= 0 ? `${nummer + 1}. ${naam}` : naam;

  knop.addEventListener("click", (event) => {
    event.stopPropagation();
    if (klikNegeren) {
      klikNegeren = false;
      return;
    }
    if (routeKeuze) kiesVoorRoute(plek.id);
    else if (!bezigMetNeerzetten) openBlad(plek.id);
  });
  maakSleepbaar(knop, plek);
  return knop;
}

/**
 * Een speld verslepen: eerst even vasthouden (dan komt hij los van de kaart), dan schuiven.
 * Kort tikken opent hem gewoon. Na het verslepen kun je het nog ongedaan maken.
 */
function maakSleepbaar(knop, plek) {
  // Op iOS geen menu of vergrootglas bij lang ingedrukt houden
  knop.addEventListener("contextmenu", (e) => e.preventDefault());

  knop.addEventListener("pointerdown", (event) => {
    if (bezigMetNeerzetten || routeKeuze || event.button > 0) return;

    const begin = { schermX: event.clientX, schermY: event.clientY, x: plek.x, y: plek.y };
    let opgepakt = false; // pas na even vasthouden mag de speld bewegen
    let versleept = false;
    let geveegd = false; // vinger bewoog zonder op te pakken: geen tik
    knop.setPointerCapture(event.pointerId);

    // Even vasthouden om op te pakken. Beweeg je eerder, dan was het geen sleep.
    const pakOp = setTimeout(() => {
      opgepakt = true;
      sleepActief = true;
      knop.classList.add("slepen");
      navigator.vibrate?.(25);
    }, VASTHOUDEN_MS);

    const beweeg = (e) => {
      const dx = e.clientX - begin.schermX;
      const dy = e.clientY - begin.schermY;
      if (!opgepakt) {
        if (Math.hypot(dx, dy) > 10) {
          clearTimeout(pakOp);
          geveegd = true;
        }
        return;
      }
      versleept = true;

      Object.assign(
        plek,
        binnenKaart({
          x: Math.round(begin.x + dx / schaal.factor),
          y: Math.round(begin.y + dy / schaal.factor),
        }),
      );
      const scherm = naarScherm(plek);
      knop.style.left = `${scherm.x - 13}px`;
      knop.style.top = `${scherm.y}px`;
      $("route").setAttribute("d", vloeiendeLijn(routePlekken(plekken)));
    };

    const loslaten = () => {
      clearTimeout(pakOp);
      knop.removeEventListener("pointermove", beweeg);
      knop.removeEventListener("pointerup", loslaten);
      knop.removeEventListener("pointercancel", loslaten);
      if (!opgepakt) {
        // Over een speld heen geveegd? Dan ook niet openen.
        if (geveegd) {
          klikNegeren = true;
          setTimeout(() => (klikNegeren = false), 300);
        }
        return;
      }

      sleepActief = false;
      knop.classList.remove("slepen");
      klikNegeren = true;
      setTimeout(() => (klikNegeren = false), 300);
      if (!versleept) return tekenSpelden();

      bewaar(plek.id, { x: plek.x, y: plek.y }, 0);
      tekenSpelden();
      // Toch per ongeluk? Dan kun je het meteen terugzetten.
      meld(`${plek.naam || "Plek"} verplaatst`, {
        knop: "Ongedaan maken",
        bijKlik: () => {
          Object.assign(plek, { x: begin.x, y: begin.y });
          bewaar(plek.id, { x: begin.x, y: begin.y }, 0);
          tekenSpelden();
        },
      });
    };

    knop.addEventListener("pointermove", beweeg);
    knop.addEventListener("pointerup", loslaten);
    knop.addEventListener("pointercancel", loslaten);
  });
}

// ---------------------------------------------------------------------------
// Route aanpassen: plekken op volgorde aantikken. Niet aangetikt = geen lijntje.
// ---------------------------------------------------------------------------

function startRoute() {
  if (gekozenId) sluitBlad();
  routeKeuze = routePlekken(plekken).map((plek) => plek.id);
  $("hint").hidden = true;
  $("route-balk").hidden = false;
  tekenSpelden();
}

function kiesVoorRoute(id) {
  routeKeuze = routeKeuze.includes(id)
    ? routeKeuze.filter((gekozen) => gekozen !== id)
    : [...routeKeuze, id];
  tekenSpelden();
}

function stopRoute() {
  routeKeuze = null;
  $("route-balk").hidden = true;
  $("hint").hidden = false;
  tekenSpelden();
  paneel();
}

async function bewaarRoute() {
  const keuze = routeKeuze;
  const batch = writeBatch(db);
  let volgendNummer = keuze.length;

  for (const plek of opVolgorde(plekken)) {
    const nummer = keuze.indexOf(plek.id);
    const wijziging =
      nummer >= 0
        ? { opRoute: true, volgorde: nummer + 1 }
        : { opRoute: false, volgorde: ++volgendNummer };
    Object.assign(plek, wijziging);
    batch.set(
      doc(db, COLLECTIE, plek.id),
      { ...wijziging, door: ikZelf, gewijzigd: serverTimestamp() },
      { merge: true },
    );
  }

  stopRoute();
  try {
    await batch.commit();
  } catch {
    meld("De route kon niet worden opgeslagen.");
  }
}

// ---------------------------------------------------------------------------
// Blad met gegevens van een plek
// ---------------------------------------------------------------------------

function openBlad(id) {
  gekozenId = id;
  $("overzicht").hidden = true;
  $("hint").hidden = true;
  $("neerzetten").hidden = true;
  $("blad").hidden = false;
  vulBlad();
  toonFotosVan(id);
  tekenSpelden();
}

function sluitBlad() {
  gekozenId = null;
  stopFotos();
  $("blad").hidden = true;
  $("hint").hidden = bezigMetNeerzetten;
  tekenSpelden();
  paneel();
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

  $("op-route").checked = plek.opRoute !== false;
  tekenLijstje(plek);

  $("knop-bezocht").setAttribute("aria-pressed", String(Boolean(plek.bezocht)));
  $("knop-bezocht").textContent = plek.bezocht ? "Bezocht ✓" : "Markeer als bezocht";
  $("aangepast-door").textContent = plek.door ? `Aangepast door ${naamVan(plek.door)}` : "";
}

/** Afgevinkt met een datum die geweest is? Dan is het toen gebeurd, en anders nu. */
function gedaanOp(plek) {
  const toen = plek.datumOnbekend || !plek.datum ? NaN : new Date(`${plek.datum}T12:00:00`).getTime();
  return toen < Date.now() ? toen : Date.now();
}

function koppelBlad() {
  $("sluiten").addEventListener("click", sluitBlad);
  $("overzicht-knop").addEventListener("click", openOverzicht);
  $("overzicht-sluiten").addEventListener("click", () => sluitOverzicht());

  for (const [veldId, veld] of Object.entries(TEKSTVELDEN)) {
    $(veldId).addEventListener("input", (event) => {
      const plek = gekozenPlek();
      if (!plek) return;
      plek[veld] = event.target.value;
      if (veld === "naam") tekenSpelden();
      const wijziging = { [veld]: event.target.value };
      // De datum aanpassen van iets dat al geweest is: dan klopt het dorp ook weer
      if (veld === "datum" && plek.bezocht) wijziging.bezochtOp = plek.bezochtOp = gedaanOp(plek);
      bewaar(plek.id, wijziging, veld === "datum" ? 0 : 600);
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

  $("op-route").addEventListener("change", (event) => {
    const plek = gekozenPlek();
    if (!plek) return;
    const wijziging = { opRoute: event.target.checked };
    // Weer op de route: achteraan aansluiten
    if (event.target.checked) {
      wijziging.volgorde = Math.max(0, ...routePlekken(plekken).map((p) => p.volgorde || 0)) + 1;
    }
    Object.assign(plek, wijziging);
    tekenSpelden();
    bewaar(plek.id, wijziging, 0);
  });

  $("knop-bezocht").addEventListener("click", () => {
    const plek = gekozenPlek();
    if (!plek) return;
    plek.bezocht = !plek.bezocht;
    // Wanneer het gebeurd is; het dorp gebruikt dat om het gebouw neer te zetten
    plek.bezochtOp = plek.bezocht ? gedaanOp(plek) : null;
    vulBlad();
    tekenSpelden();
    bewaar(plek.id, { bezocht: plek.bezocht, bezochtOp: plek.bezochtOp }, 0);
  });

  $("verwijderen").addEventListener("click", () => {
    const plek = gekozenPlek();
    if (!plek || !confirm(`"${plek.naam || "Nieuwe plek"}" van de kaart halen?`)) return;
    deleteDoc(doc(db, COLLECTIE, plek.id)).catch(() => meld("Verwijderen lukte niet."));
    verwijderFotosVan(plek.id).catch(() => {});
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
    paneel();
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
    ...binnenKaart(punt),
    opRoute: true,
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

const wachtendeOpslag = {}; // sleutel -> { timer, doe }

/** Bewaart een wijziging; bij typen pas na `wachttijd` ms stilte, zodat niet elke letter apart gaat. */
function bewaar(id, wijziging, wachttijd = 500) {
  const sleutel = `${id}:${Object.keys(wijziging).join(",")}`;
  clearTimeout(wachtendeOpslag[sleutel]?.timer);
  const doe = () => {
    clearTimeout(wachtendeOpslag[sleutel]?.timer);
    delete wachtendeOpslag[sleutel];
    return setDoc(
      doc(db, COLLECTIE, id),
      { ...wijziging, door: ikZelf, gewijzigd: serverTimestamp() },
      { merge: true },
    ).catch(() => meld("Opslaan lukte niet. Check je internet."));
  };
  wachtendeOpslag[sleutel] = { timer: setTimeout(doe, wachttijd), doe };
}

/** Alles wat nog staat te wachten meteen opslaan, bijvoorbeeld als je de pagina verlaat. */
const bewaarNu = () => Promise.all(Object.values(wachtendeOpslag).map(({ doe }) => doe()));

function koppelWeggaan() {
  document.querySelector(".terug").addEventListener("click", (event) => {
    if (!Object.keys(wachtendeOpslag).length) return;
    // Net nog iets getypt: eerst opslaan (hooguit een seconde), dan pas weg
    event.preventDefault();
    const weg = () => location.assign(event.target.href);
    Promise.race([bewaarNu(), new Promise((klaar) => setTimeout(klaar, 1000))]).then(weg, weg);
  });
  document.addEventListener("visibilitychange", () => document.hidden && bewaarNu());
  window.addEventListener("pagehide", bewaarNu);
}

/** Escape sluit wat er open staat, het bovenste eerst. */
function koppelEscape() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!$("foto-kijker").hidden) return; // die sluit zichzelf (fotos.js)
    if (gekozenId) sluitBlad();
    else if (!$("overzicht").hidden && !breed.matches) sluitOverzicht();
    else if (routeKeuze) stopRoute();
    else if (bezigMetNeerzetten) zetNeerzetten(false);
  });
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
/** Korte melding bovenin, eventueel met een knop (bijv. "Ongedaan maken"). */
function meld(tekst, { knop = "", bijKlik = null } = {}) {
  const melding = $("melding");
  melding.replaceChildren(tekst);
  if (knop && bijKlik) {
    const actie = document.createElement("button");
    actie.type = "button";
    actie.textContent = knop;
    actie.addEventListener("click", () => {
      melding.hidden = true;
      bijKlik();
    });
    melding.append(actie);
  }
  melding.hidden = false;
  clearTimeout(meldingTimer);
  meldingTimer = setTimeout(() => (melding.hidden = true), knop ? 6000 : 3500);
}

// ---------------------------------------------------------------------------
// Opstarten
// ---------------------------------------------------------------------------

$("eiland").setAttribute("d", EILAND);
koppelBlad();
koppelLijstje();
koppelWeggaan();
koppelEscape(); // vóór koppelFotos: anders is de foto al dicht als we kijken wat er open staat
koppelFotos({ ikZelf: () => ikZelf, meld });
$("route-aanpassen").addEventListener("click", startRoute);
$("route-klaar").addEventListener("click", bewaarRoute);
$("route-stoppen").addEventListener("click", stopRoute);
$("nieuwe-plek").addEventListener("click", () => zetNeerzetten(true));
$("neerzetten-stoppen").addEventListener("click", () => zetNeerzetten(false));
$("kaart").addEventListener("click", zetPlekNeer);
window.addEventListener("resize", meetScherm);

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
  $("podium").hidden = false;
  tekenZee();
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
          ? "Geen toegang tot Wordt vervolgd. Staan de nieuwe regels al in Firebase?"
          : "Wordt vervolgd kon niet laden. Check je internet.",
      ),
  );
});
