// Wordt vervolgd: alle plannen op een lange papieren kaart, live gedeeld via Firebase.
// De kaart zelf wordt getekend in route.js.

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
import { gedaanOp, langsDeWeg } from "../gedeeld/kaart.js?v=202612262210";
import { tekenRoute } from "./route.js?v=2";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";
import { koppelFotos, toonFotosVan, stopFotos, verwijderFotosVan } from "./fotos.js?v=202612261830";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("kaart");

const COLLECTIE = "plannen";

/** Plannen die op de kaart komen als hij nog helemaal leeg is. */
const STARTPLEKKEN = [
  { id: "minecraft", naam: "Minecraft", soort: "Avondje" },
  { id: "gentlemen", naam: "Gentlemen kijken", soort: "Avondje" },
  { id: "drinken", naam: "Drinken bij haar", soort: "Avondje" },
  { id: "biermuseum", naam: "Biermuseum", soort: "Dagje uit" },
  { id: "centerparcs", naam: "Center Parcs", soort: "Weekendje weg" },
  { id: "italie", naam: "Roadtrip Italië", soort: "Reis" },
  { id: "japan", naam: "Japan", soort: "Verre reis" },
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
let nieuwsteId = null;
let ikZelf = "";
let startplekkenGezet = false;

/** Een plan dat je net hebt gemaakt. Sluit je het zonder iets in te vullen, dan verdwijnt het weer. */
let netGemaakt = null;

/** Tijdens "Volgorde": de lijst laat alleen zien wat nog komt, met een greepje om te slepen. */
let volgordeOpen = false;
let sleepActief = false; // dan niet opnieuw tekenen

/** Waar alles staat op de getekende kaart (route.js). */
let kaart = null;
let zelfGescrold = false;

/** Op een breed scherm staat de lijst altijd open, links naast de kaart. */
const breed = matchMedia("(min-width: 1000px) and (min-height: 520px)");
const rustig = matchMedia("(prefers-reduced-motion: reduce)");

const gekozenPlek = () => plekken.find((plek) => plek.id === gekozenId);

function meetScherm() {
  document.body.classList.toggle("breed", breed.matches);
  tekenKaart();
  paneel();
}

/** Breed scherm en niets anders open? Dan staat de lijst er. */
function paneel() {
  if (!breed.matches) return;
  $("overzicht").hidden = !$("blad").hidden;
  if (!$("overzicht").hidden) tekenOverzicht();
}

// ---------------------------------------------------------------------------
// De kaart
// ---------------------------------------------------------------------------

function tekenKaart() {
  const rol = $("rol");
  if (!rol.clientWidth) return;
  const { geweest, komt } = langsDeWeg(plekken);
  const had = document.activeElement?.closest?.(".plan")?.dataset.id;

  kaart = tekenRoute({
    vak: $("spelden"),
    svg: $("kaart"),
    breedte: rol.clientWidth,
    geweest,
    komt,
    onderschrift: (plek) => (plek.bezocht ? gedaanTekst(plek) : wanneerVan(plek)),
    maakSpeld,
  });
  $("spelden").dataset.leeg = JSON.stringify(kaart.leeg); // voor gedeeld/gevonden.js
  zetErbij();
  if (had) $("spelden").querySelector(`[data-id="${CSS.escape(had)}"]`)?.focus({ preventScroll: true });

  $("teller").textContent = [
    `${komt.length} ${komt.length === 1 ? "komt" : "komen"} nog`,
    geweest.length && `${geweest.length} geweest`,
  ].filter(Boolean).join(", ");
  nieuwsteId = null;
  werkSpringBij();
  if (!$("overzicht").hidden) tekenOverzicht();
}

function maakSpeld(plek) {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.dataset.id = plek.id;
  knop.className = [plek.id === gekozenId && "gekozen", plek.id === nieuwsteId && "nieuw"].filter(Boolean).join(" ");
  knop.addEventListener("click", (event) => {
    event.stopPropagation();
    openBlad(plek.id);
  });
  return knop;
}

/** Heel soms zet een andere pagina-uitbreiding iets extra's op de kaart. Dat krijgt een vrije plek naast de weg. */
function zetErbij() {
  if (!kaart) return;
  for (const extra of $("kaart").children) {
    if (extra.id === "landschap") continue;
    extra.setAttribute("transform", `translate(${kaart.naast.x} ${kaart.naast.y})`);
  }
}

/** Scrolt naar een hoogte op de kaart, net onder de titel. */
function scrolNaar(y, { boven = 150, zacht = true } = {}) {
  $("rol").scrollTo({ top: Math.max(0, y - boven), behavior: zacht && !rustig.matches ? "smooth" : "instant" });
}

// Zo dat het laatste plan waar je geweest bent er nog net helemaal boven staat, en niet een half naampje achter de titel
const naarNu = (zacht) => kaart && scrolNaar(kaart.hier, { boven: breed.matches ? Math.min(270, $("rol").clientHeight * 0.32) : 238, zacht });

function naarPlek(id, zacht = true) {
  const y = kaart?.plekVan.get(id);
  if (y != null) scrolNaar(y, { boven: breed.matches ? $("rol").clientHeight * 0.4 : 142, zacht });
}

/** De knop rechtsboven: naar het begin, of terug naar "Jullie zijn hier". */
function werkSpringBij() {
  const rol = $("rol");
  const knop = $("spring");
  const { geweest, komt } = langsDeWeg(plekken);
  knop.hidden = !kaart || (!geweest.length && komt.length < 5);
  if (knop.hidden) return;
  const y = kaart.hier - rol.scrollTop; // waar "Jullie zijn hier" nu op het scherm staat
  const tekst = y > rol.clientHeight * 0.8 ? "Naar nu ↓" : y < 60 ? "Naar nu ↑" : geweest.length ? "Geweest ↑" : "";
  knop.hidden = !tekst;
  if (knop.textContent !== tekst) knop.textContent = tekst;
}

function koppelKaart() {
  const rol = $("rol");
  rol.addEventListener("scroll", werkSpringBij, { passive: true });
  for (const soort of ["wheel", "touchmove", "keydown"]) rol.addEventListener(soort, () => (zelfGescrold = true), { passive: true });
  // Naast een speld getikt: het blad mag weer dicht
  rol.addEventListener("click", () => gekozenId && sluitBlad());
  $("spring").addEventListener("click", () => {
    zelfGescrold = true;
    if ($("spring").textContent.startsWith("Naar nu")) naarNu(true);
    else scrolNaar(0);
  });
  new MutationObserver(zetErbij).observe($("kaart"), { childList: true });
}

// ---------------------------------------------------------------------------
// Alle plannen op een rijtje
// ---------------------------------------------------------------------------

const kort = (ms) => new Date(ms).toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "numeric" });

/** Wanneer, zo kort mogelijk: "12 jul 2027" of "Zomer 2027". Nog niks bekend? Dan niks. */
function wanneerVan(plek) {
  const onbekend = plek.datumOnbekend ?? !plek.datum;
  if (!onbekend && plek.datum) return kort(`${plek.datum}T12:00:00`);
  return plek.wanneer || "";
}

/** Wanneer het gebeurd is: "28 jul 2026", of "3 keer, laatst 27 nov 2026". */
function gedaanTekst(plek) {
  const wanneer = gedaanOp(plek);
  if (!wanneer) return plek.wanneer || "";
  const keer = plek.keren?.length || 1;
  return keer > 1 ? `${keer} keer, ${kort(wanneer)}` : kort(wanneer);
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
  knop.querySelector(".overzicht-naam").textContent = plek.naam || "Nieuw plan";
  knop.querySelector(".overzicht-wanneer").textContent = plek.bezocht ? gedaanTekst(plek) : wanneerVan(plek);
  const items = plek.lijstje || [];
  if (items.length) {
    knop.querySelector(".overzicht-lijstje").textContent =
      `${items.filter((i) => i.gedaan).length}/${items.length} gedaan`;
  }
  knop.addEventListener("click", () => {
    sluitOverzicht({ hintTerug: false });
    openBlad(plek.id);
  });
  rij.append(knop);
  return rij;
}

function tekenOverzicht() {
  if (sleepActief) return;
  const { geweest, komt } = langsDeWeg(plekken);

  $("overzicht-titel").textContent = volgordeOpen ? "Volgorde" : "Alle plannen";
  $("overzicht-sub").textContent = volgordeOpen
    ? "Sleep naar boven wat eerst moet"
    : `${komt.length} gepland · ${geweest.length} geweest`;
  $("volgorde-voet").hidden = !volgordeOpen;
  const tussenkop = (tekst) => {
    const li = document.createElement("li");
    li.className = "overzicht-tussenkop";
    li.textContent = tekst;
    return li;
  };
  if (volgordeOpen) return $("overzicht-lijst").replaceChildren(...komt.map(volgordeRij));
  $("overzicht-lijst").replaceChildren(
    ...komt.map(overzichtRij),
    ...(geweest.length ? [tussenkop("Al geweest"), ...geweest.map(overzichtRij)] : []),
  );
  if (!plekken.length) $("overzicht-lijst").replaceChildren(tussenkop("Nog geen plannen"));
}

function openOverzicht({ volgorde = false } = {}) {
  if (gekozenId) sluitBlad();
  volgordeOpen = volgorde;
  $("hint").hidden = !breed.matches;
  tekenOverzicht();
  $("overzicht").hidden = false;
  $("overzicht").scrollTop = 0;
}

function sluitOverzicht({ hintTerug = true } = {}) {
  volgordeOpen = false;
  $("overzicht").hidden = true;
  if (hintTerug) $("hint").hidden = false;
  paneel();
}

// ---------------------------------------------------------------------------
// Volgorde: plannen die nog komen slepen aan hun greepje (of met de pijltjestoetsen)
// ---------------------------------------------------------------------------

function volgordeRij(plek, i) {
  const rij = document.createElement("li");
  rij.className = "volgorde-rij";
  rij.dataset.id = plek.id;
  rij.innerHTML = `
    <span class="volgorde-nummer"></span>
    <span class="overzicht-naam"></span>
    <button class="greep" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14" /></svg></button>`;
  const naam = plek.naam || "Nieuw plan";
  rij.querySelector(".volgorde-nummer").textContent = i + 1;
  rij.querySelector(".overzicht-naam").textContent = naam;
  const greep = rij.querySelector(".greep");
  greep.setAttribute("aria-label", `${naam} verplaatsen, nu nummer ${i + 1}`);
  greep.addEventListener("pointerdown", (event) => sleepRij(event, rij, greep));
  greep.addEventListener("contextmenu", (event) => event.preventDefault());
  greep.addEventListener("keydown", (event) => {
    const buur = { ArrowUp: rij.previousElementSibling, ArrowDown: rij.nextElementSibling }[event.key];
    if (!buur) return;
    event.preventDefault();
    if (event.key === "ArrowUp") buur.before(rij);
    else buur.after(rij);
    bewaarVolgorde();
    $("overzicht-lijst").querySelector(`[data-id="${CSS.escape(plek.id)}"] .greep`)?.focus();
  });
  return rij;
}

function sleepRij(event, rij, greep) {
  if (event.button > 0 || sleepActief) return;
  event.preventDefault();
  greep.setPointerCapture(event.pointerId);
  sleepActief = true;
  rij.classList.add("slepen");
  navigator.vibrate?.(15);
  const lijst = $("overzicht-lijst");
  const blad = $("overzicht");
  const inRij = event.clientY - rij.getBoundingClientRect().top; // waar je hem vast hebt
  let vingerY = event.clientY;
  let verschuiving = 0;
  let beeld = 0;

  const teken = () => {
    beeld = requestAnimationFrame(teken);
    // Bij de rand schuift de lijst mee
    const rand = blad.getBoundingClientRect();
    if (vingerY < rand.top + 70) blad.scrollTop -= 7;
    else if (vingerY > rand.bottom - 90) blad.scrollTop += 7;

    const thuis = rij.getBoundingClientRect().top - verschuiving;
    const midden = vingerY - inRij + rij.offsetHeight / 2;
    const vorige = rij.previousElementSibling;
    const volgende = rij.nextElementSibling;
    const helft = (el) => el.getBoundingClientRect().top + el.offsetHeight / 2;
    // De buurman verhuist, niet de rij zelf: anders laat de browser je vinger los
    if (vorige && midden < helft(vorige)) rij.after(vorige);
    else if (volgende && midden > helft(volgende)) rij.before(volgende);
    else {
      verschuiving = vingerY - inRij - thuis;
      rij.style.transform = `translateY(${verschuiving}px)`;
      return;
    }
    // Van plek gewisseld: opnieuw meten vanaf de nieuwe plek
    rij.style.transform = "";
    verschuiving = vingerY - inRij - rij.getBoundingClientRect().top;
    rij.style.transform = `translateY(${verschuiving}px)`;
    nummer(lijst);
  };
  const beweeg = (e) => (vingerY = e.clientY);
  const los = () => {
    cancelAnimationFrame(beeld);
    greep.removeEventListener("pointermove", beweeg);
    for (const soort of ["pointerup", "pointercancel"]) greep.removeEventListener(soort, los);
    rij.classList.remove("slepen");
    rij.style.transform = "";
    sleepActief = false;
    bewaarVolgorde();
  };
  greep.addEventListener("pointermove", beweeg);
  for (const soort of ["pointerup", "pointercancel"]) greep.addEventListener(soort, los);
  teken();
}

const nummer = (lijst) => [...lijst.children].forEach((rij, i) => (rij.querySelector(".volgorde-nummer").textContent = i + 1));

/** Bewaart de volgorde zoals de lijst nu op het scherm staat. Alleen wat echt verschoven is gaat naar de database. */
async function bewaarVolgorde() {
  const batch = writeBatch(db);
  let aantal = 0;
  [...$("overzicht-lijst").children].forEach((rij, i) => {
    const plek = plekken.find((p) => p.id === rij.dataset.id);
    if (!plek || plek.volgorde === i + 1) return;
    plek.volgorde = i + 1;
    aantal++;
    batch.set(doc(db, COLLECTIE, plek.id), { volgorde: i + 1, door: ikZelf, gewijzigd: serverTimestamp() }, { merge: true });
  });
  tekenKaart();
  if (!aantal) return;
  try {
    await batch.commit();
  } catch {
    meld("De volgorde kon niet worden opgeslagen.");
  }
}

// ---------------------------------------------------------------------------
// Blad met gegevens van een plek
// ---------------------------------------------------------------------------

function openBlad(id) {
  gekozenId = id;
  volgordeOpen = false;
  if (netGemaakt !== id) ruimLeegOp();
  $("overzicht").hidden = true;
  $("hint").hidden = true;
  $("blad").hidden = false;
  $("blad").scrollTop = 0;
  vulBlad();
  toonFotosVan(id);
  tekenKaart();
  zelfGescrold = true;
  naarPlek(id);
}

function sluitBlad() {
  ruimLeegOp();
  gekozenId = null;
  stopFotos();
  $("blad").hidden = true;
  $("hint").hidden = false;
  tekenKaart();
  paneel();
}

/** Een nieuw plan waar niks in staat hoeft niet op de kaart te blijven. */
function ruimLeegOp() {
  const plek = plekken.find((p) => p.id === netGemaakt);
  netGemaakt = null;
  if (!plek) return;
  const ingevuld = [plek.naam, plek.soort, plek.datum, plek.wanneer, plek.notitie].some((v) => String(v || "").trim());
  if (ingevuld || plek.bezocht || plek.lijstje?.length || $("foto-strook").querySelector(".foto-duim")) return;
  plekken = plekken.filter((p) => p !== plek);
  for (const [sleutel, { timer }] of Object.entries(wachtendeOpslag)) {
    if (!sleutel.startsWith(`${plek.id}:`)) continue;
    clearTimeout(timer);
    delete wachtendeOpslag[sleutel];
  }
  deleteDoc(doc(db, COLLECTIE, plek.id)).catch(() => {});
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

/** Afgevinkt met een datum die geweest is? Dan is het toen gebeurd, en anders nu. */
function momentVan(plek) {
  const toen = plek.datumOnbekend || !plek.datum ? NaN : new Date(`${plek.datum}T12:00:00`).getTime();
  return toen < Date.now() ? toen : Date.now();
}

function koppelBlad() {
  $("sluiten").addEventListener("click", sluitBlad);
  $("overzicht-knop").addEventListener("click", () => openOverzicht());
  $("volgorde-knop").addEventListener("click", () => openOverzicht({ volgorde: true }));
  $("volgorde-klaar").addEventListener("click", () => {
    sluitOverzicht();
    naarNu(true);
  });
  $("overzicht-sluiten").addEventListener("click", () => sluitOverzicht());

  for (const [veldId, veld] of Object.entries(TEKSTVELDEN)) {
    $(veldId).addEventListener("input", (event) => {
      const plek = gekozenPlek();
      if (!plek) return;
      plek[veld] = event.target.value;
      const wijziging = { [veld]: event.target.value };
      // De datum aanpassen van iets dat al geweest is: dan klopt het dorp ook weer
      if (veld === "datum" && plek.bezocht) wijziging.bezochtOp = plek.bezochtOp = momentVan(plek);
      if (veld !== "notitie") tekenKaart();
      if (veld === "datum") naarPlek(plek.id);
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
    tekenKaart();
    bewaar(plek.id, onbekend ? { datumOnbekend: true, datum: "" } : { datumOnbekend: false }, 0);
    if (!onbekend) $("veld-datum").focus();
  });

  $("knop-bezocht").addEventListener("click", () => {
    const plek = gekozenPlek();
    if (!plek) return;
    plek.bezocht = !plek.bezocht;
    // Wanneer het gebeurd is; het dorp gebruikt dat om het gebouw neer te zetten
    plek.bezochtOp = plek.bezocht ? momentVan(plek) : null;
    vulBlad();
    tekenKaart();
    naarPlek(plek.id); // hij verhuist naar wat geweest is, of juist terug
    bewaar(plek.id, { bezocht: plek.bezocht, bezochtOp: plek.bezochtOp }, 0);
  });

  $("verwijderen").addEventListener("click", () => {
    const plek = gekozenPlek();
    if (!plek || !confirm(`"${plek.naam || "Nieuw plan"}" van de kaart halen?`)) return;
    deleteDoc(doc(db, COLLECTIE, plek.id)).catch(() => meld("Verwijderen lukte niet."));
    verwijderFotosVan(plek.id).catch(() => {});
    netGemaakt = null;
    plekken = plekken.filter((p) => p !== plek);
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
// Nieuw plan: komt achteraan de route, en je kan meteen typen
// ---------------------------------------------------------------------------

function maakPlan() {
  const plek = {
    id: `p${Date.now().toString(36)}`,
    naam: "",
    soort: "",
    opRoute: true,
    volgorde: Math.max(0, ...plekken.map((p) => p.volgorde || 0)) + 1,
    datum: "",
    datumOnbekend: true,
    wanneer: "",
    notitie: "",
    bezocht: false,
  };
  if (gekozenId) sluitBlad();
  plekken.push(plek);
  nieuwsteId = netGemaakt = plek.id;
  openBlad(plek.id);

  const { id, ...gegevens } = plek;
  setDoc(doc(db, COLLECTIE, id), { ...gegevens, door: ikZelf, gewijzigd: serverTimestamp() }).catch(
    () => meld("Opslaan lukte niet."),
  );
  // Meteen, in dezelfde tik: anders komt het toetsenbord op een iPhone niet omhoog
  $("veld-naam").focus({ preventScroll: true });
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
    else if (!$("overzicht").hidden && (volgordeOpen || !breed.matches)) sluitOverzicht();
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

koppelKaart();
koppelBlad();
koppelLijstje();
koppelWeggaan();
koppelEscape(); // vóór koppelFotos: anders is de foto al dicht als we kijken wat er open staat
koppelFotos({ ikZelf: () => ikZelf, meld });
$("nieuw-plan").addEventListener("click", maakPlan);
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
  document.body.classList.toggle("breed", breed.matches);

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

      if (!sleepActief) tekenKaart();
      paneel();
      if (gekozenId) vulBlad();
      if (!zelfGescrold) naarNu(false);
    },
    (fout) =>
      meld(
        fout.code === "permission-denied"
          ? "Geen toegang tot Wordt vervolgd. Staan de nieuwe regels al in Firebase?"
          : "Wordt vervolgd kon niet laden. Check je internet.",
      ),
  );
});
