// De orakelkip: elke week een ei met een vraag, en een uniek kuiken als jullie allebei antwoorden.

import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteField,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan, GEBRUIKERS } from "../gedeeld/firebase.js";
import { bijInlogWijziging } from "../gedeeld/inloggen.js";
import { VRAGEN } from "./vragen.js?v=1";
import { feestweek } from "./feestvragen.js?v=1";
import { kipSvg, eiSvg, kuikenVoor, kuikenSvg, toeval } from "./tekeningen.js?v=202612230900";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";

import {
  reactieBalk,
  reactiesKlein,
  reactieWijziging,
} from "../gedeeld/reacties.js?v=202612202330";
import { opgeslagen } from "../gedeeld/opslaan.js?v=1";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("kip");

const COLLECTIE = "orakel";
const EERSTE_WEEK = "2026-W51"; // de week waarin de kip begon (daarvoor kan je niets overslaan)
const TIKKEN_NODIG = 3;

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Weken
// ---------------------------------------------------------------------------

/** Maandag 00:00 van de week waarin `datum` valt. */
function maandagVan(datum) {
  const d = new Date(datum);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** ISO-weeknummer als "2026-W52". */
function weekId(datum) {
  const d = new Date(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()));
  const dag = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dag);
  const jaarBegin = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const nummer = Math.ceil(((d - jaarBegin) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(nummer).padStart(2, "0")}`;
}

/** Een aantal dagen verder of terug. Via de kalender, want met de zomertijd duurt niet elke dag 24 uur. */
function plusDagen(datum, dagen) {
  const d = new Date(datum);
  d.setDate(d.getDate() + dagen);
  return d;
}

let DEZE_MAANDAG, DEZE_WEEK, VORIGE_WEEK, VOLGENDE_WEEK;

function zetWeken() {
  DEZE_MAANDAG = maandagVan(new Date());
  DEZE_WEEK = weekId(DEZE_MAANDAG);
  VORIGE_WEEK = weekId(plusDagen(DEZE_MAANDAG, -7));
  VOLGENDE_WEEK = weekId(plusDagen(DEZE_MAANDAG, 7));
}
zetWeken();

function weekLabel(maandag) {
  const zondag = plusDagen(maandag, 6);
  const opties = { day: "numeric", month: "short" };
  const nummer = weekId(maandag).split("-W")[1];
  return `Week ${Number(nummer)}, ${maandag.toLocaleDateString("nl-NL", opties)} tot ${zondag.toLocaleDateString("nl-NL", opties)}`;
}

/** Weken tellen vanaf een vast punt, zodat elke week een eigen plek in de vragenlijst heeft. */
function weekNummer(maandag) {
  return Math.round((maandag.getTime() - new Date(2024, 0, 1).getTime()) / (7 * 86400000));
}

/** Vragen in een vaste, geschudde volgorde. Elke vraag komt pas terug als alles geweest is. */
const GESCHUD = (() => {
  const r = toeval("orakelkip-vragen");
  const lijst = [...VRAGEN];
  for (let i = lijst.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [lijst[i], lijst[j]] = [lijst[j], lijst[i]];
  }
  return lijst;
})();

const willekeurigeVraag = (maandag) => GESCHUD[weekNummer(maandag) % GESCHUD.length];

// ---------------------------------------------------------------------------
// Toestand
// ---------------------------------------------------------------------------

let weken = {}; // weekId -> document uit Firebase
let ik = ""; // "jochem" of "emma"
let ikEmail = "";
let tikken = 0;
let bewerken = false;

const sleutel = (email) =>
  String(email || "")
    .toLowerCase()
    .split("@")[0];
const deAnder = () => GEBRUIKERS.map((g) => g.email).find((e) => sleutel(e) !== ik) || "";
const naamVanSleutel = (s) => naamVan(GEBRUIKERS.find((g) => sleutel(g.email) === s)?.email || s);

const dezeWeek = () => weken[DEZE_WEEK] || {};
// Volgorde: zelf klaargelegd > opnieuw geschud > feestdag > de vaste vraag van die week.
// De feestvraag wordt bewaard zodra het ei voor het eerst opengaat (zie tikOpEi), zodat oude weken hun eigen vraag houden.
const vraagVan = (id, maandag) =>
  weken[id]?.vraag || weken[id]?.geschud || weken[id]?.feest || willekeurigeVraag(maandag);
/** Heb ik deze week al een keer een andere vraag gekozen? (ieder één keer per week) */
const ikHebGeschud = (w) => Boolean(w?.geschudBij?.[ik]) || w?.geschudDoor === ikEmail;
/** De naam van een kuiken: zelf gekozen, of de naam waarmee het uitkwam. */
const kuikenNaam = (id) => weken[id]?.kuikenNaam || kuikenVoor(id).naam;
let openKuikenId = null;

const allebeiGeantwoord = (w) => Boolean(w?.antwoorden && Object.keys(w.antwoorden).length >= 2);

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

function tekenAlles() {
  const week = dezeWeek();
  const ikHebGeopend = Boolean(week.geopend?.[ik]);
  const vorigeOvergeslagen = DEZE_WEEK > EERSTE_WEEK && !allebeiGeantwoord(weken[VORIGE_WEEK]);

  $("week-label").textContent = weekLabel(DEZE_MAANDAG);
  $("kip-plek").innerHTML = kipSvg({ boos: vorigeOvergeslagen && !ikHebGeopend });

  const ei = $("ei-knop");
  if (!ei.firstChild) ei.innerHTML = eiSvg();
  ei.classList.toggle("open", ikHebGeopend);
  ei.disabled = ikHebGeopend;
  ei.dataset.tikken = ikHebGeopend ? "" : String(tikken);
  document.querySelector(".toneel").classList.toggle("open", ikHebGeopend);

  $("aanwijzing").textContent = aanwijzing(week, ikHebGeopend, vorigeOvergeslagen);
  $("orakel").hidden = !ikHebGeopend;
  if (ikHebGeopend) tekenOrakel(week);

  tekenErf();
}

function aanwijzing(week, geopend, overgeslagen) {
  if (geopend) return "";
  const anderEerst = Object.keys(week.geopend || {}).find((s) => s !== ik);
  if (anderEerst)
    return `${naamVanSleutel(anderEerst)} tikte het ei al open. Nu jij: tik drie keer.`;
  if (overgeslagen) return "Vorige week overgeslagen… de kip is beledigd. Tik drie keer op het ei.";
  if (tikken === 1) return "Het ei kraakt…";
  if (tikken === 2) return "Nog één keer!";
  return "De kip heeft gelegd. Tik drie keer op het ei.";
}

function tekenOrakel(week) {
  const antwoorden = week.antwoorden || {};
  const mijn = antwoorden[ik];
  const anderSleutel = sleutel(deAnder());
  const ander = antwoorden[anderSleutel];

  const feest = feestweek(DEZE_MAANDAG);
  $("orakel-label").textContent = week.vraag
    ? `Klaargelegd door ${naamVan(week.vraagDoor)}`
    : feest?.vragen.includes(vraagVan(DEZE_WEEK, DEZE_MAANDAG))
      ? feest.label
      : ""; // dat de vraag opnieuw geschud is, zie je bewust niet
  $("vraag").textContent = vraagVan(DEZE_WEEK, DEZE_MAANDAG);
  // Wie heeft er al geantwoord? Zo weet je het voordat je een andere vraag kiest.
  const aantal = Object.keys(antwoorden).length;
  const wieAl = $("wie-al");
  wieAl.dataset.aantal = String(aantal);
  wieAl.textContent =
    aantal === 0
      ? "Nog niemand heeft geantwoord"
      : aantal >= 2
        ? "Jullie hebben allebei geantwoord"
        : mijn
          ? `Jij hebt geantwoord, ${naamVan(deAnder())} nog niet`
          : `Let op: ${naamVan(deAnder())} heeft al geantwoord`;
  // Ieder één keer per week een andere vraag, tot jullie allebei geantwoord hebben
  // (niet bij een klaargelegd ei)
  $("opnieuw-schudden").hidden = aantal >= 2 || Boolean(week.vraag) || ikHebGeschud(week);

  const formZichtbaar = !mijn || bewerken;
  $("antwoord-form").hidden = !formZichtbaar;
  if (formZichtbaar && document.activeElement !== $("antwoord-veld")) {
    $("antwoord-veld").value = mijn?.tekst || "";
  }

  const blokken = [];
  const reactie = (eigenaar) => ({ weekId: DEZE_WEEK, eigenaar });
  if (mijn && !bewerken)
    blokken.push(antwoordBlok("Jij", mijn.tekst, { aanpassen: !ander, reactie: reactie(ik) }));
  if (ander) {
    blokken.push(
      mijn
        ? antwoordBlok(naamVan(deAnder()), ander.tekst, { reactie: reactie(anderSleutel) })
        : antwoordBlok(naamVan(deAnder()), ander.tekst, { opSlot: true }),
    );
  } else if (mijn) {
    blokken.push(antwoordBlok(naamVan(deAnder()), "", { wachten: true }));
  }
  $("antwoorden").replaceChildren(...blokken);
}

/**
 * Eén antwoord in een kaartje. Met `reactie: { weekId, eigenaar }` kun je op het
 * antwoord van de ander reageren, en zie je bij je eigen antwoord wat de ander gaf.
 */
function antwoordBlok(
  wie,
  tekst,
  { opSlot = false, wachten = false, aanpassen = false, reactie = null } = {},
) {
  const blok = document.createElement("div");
  blok.className = "antwoord";
  blok.classList.toggle("op-slot", opSlot);

  const kop = document.createElement("div");
  kop.className = "antwoord-wie";
  kop.textContent = wie;
  if (aanpassen) {
    const knop = document.createElement("button");
    knop.type = "button";
    knop.textContent = "Aanpassen";
    knop.addEventListener("click", () => {
      bewerken = true;
      tekenAlles();
      $("antwoord-veld").focus();
    });
    kop.append(knop);
  }
  blok.append(kop);

  if (wachten) {
    const p = document.createElement("span");
    p.className = "antwoord-slot";
    p.textContent = "Heeft nog niet geantwoord. Zodra dat gebeurt, komt er een kuiken uit.";
    blok.append(p);
  } else if (!opSlot && !tekst) {
    // Een leeg antwoord betekent: liever niet
    const p = document.createElement("p");
    p.className = "antwoord-liever-niet";
    p.textContent =
      wie === "Jij" ? "Je antwoordt deze keer liever niet." : "Antwoordt deze keer liever niet.";
    blok.append(p);
  } else {
    const p = document.createElement("p");
    p.textContent = opSlot ? "Dit antwoord blijft wazig tot jij zelf hebt geantwoord." : tekst;
    if (opSlot) p.setAttribute("aria-hidden", "true");
    blok.append(p);
    if (opSlot) {
      const uitleg = document.createElement("span");
      uitleg.className = "antwoord-slot";
      uitleg.textContent = "Heeft al geantwoord. Antwoord eerst zelf om het te lezen.";
      blok.append(uitleg);
    }
  }
  if (reactie && !opSlot && !wachten) voegReactiesToe(blok, reactie);
  return blok;
}

function voegReactiesToe(blok, { weekId, eigenaar }) {
  const antwoord = weken[weekId]?.antwoorden?.[eigenaar];
  if (!antwoord?.tekst) return; // niks om op te reageren bij "liever niet"

  if (eigenaar === ik) {
    const klein = reactiesKlein(antwoord);
    if (klein) blok.querySelector(".antwoord-wie").append(klein);
    return;
  }

  const balk = () =>
    reactieBalk(antwoord, ikEmail, (soort) => {
      bewaar(weekId, { antwoorden: { [eigenaar]: reactieWijziging(antwoord, ikEmail, soort) } });
      blok.querySelector(".reacties").replaceWith(balk());
    });
  blok.append(balk());
}

// ---------------------------------------------------------------------------
// Het erf
// ---------------------------------------------------------------------------

function tekenErf() {
  const klaar = Object.keys(weken)
    .filter((id) => allebeiGeantwoord(weken[id]))
    .sort();

  $("erf-telling").textContent = klaar.length === 1 ? "1 kuiken" : `${klaar.length} kuikens`;

  if (!klaar.length) {
    const leeg = document.createElement("p");
    leeg.className = "erf-leeg";
    leeg.textContent =
      "Nog geen kuikens. Antwoord allebei op de vraag van deze week, dan komt de eerste uit.";
    $("erf").replaceChildren(leeg);
    $("erf").style.height = "";
    return;
  }

  // Erf groeit mee met het aantal kuikens
  const kolommen = Math.max(4, Math.floor($("erf").clientWidth / 118));
  const rijen = Math.ceil(klaar.length / kolommen);
  $("erf").style.height = `${Math.max(200, 78 + rijen * 84)}px`;
  const vak = 100 / kolommen;

  $("erf").replaceChildren(
    ...klaar.map((id, i) => {
      const k = kuikenVoor(id);
      const r = toeval(`plek-${id}`);
      const rij = Math.floor(i / kolommen);
      const knop = document.createElement("button");
      knop.type = "button";
      knop.className = "kuiken";
      knop.classList.toggle("gespiegeld", r() < 0.5);
      knop.classList.toggle("nieuw", id === DEZE_WEEK);
      const breedte = 70 * k.grootte;
      knop.style.width = knop.style.height = `${breedte}px`;
      knop.style.left = `calc(${(i % kolommen) * vak}% + ${Math.round(6 + r() * 16)}px)`;
      knop.style.top = `${6 + rij * 84 + r() * 18}px`;
      knop.style.animationDelay = `${(r() * 2.6).toFixed(2)}s`;
      knop.style.animationDuration = `${(2.2 + r() * 1.4).toFixed(2)}s`;
      knop.innerHTML = kuikenSvg(k);
      knop.setAttribute("aria-label", `${kuikenNaam(id)}, kuiken van ${weekLabelVanId(id)}`);
      knop.addEventListener("click", () => openKuiken(id));
      return knop;
    }),
  );
}

function maandagVanId(id) {
  const [jaar, w] = id.split("-W").map(Number);
  const vierJan = new Date(jaar, 0, 4);
  const maandag = maandagVan(vierJan);
  maandag.setDate(maandag.getDate() + (w - 1) * 7);
  return maandag;
}

const weekLabelVanId = (id) => weekLabel(maandagVanId(id));

function openKuiken(id) {
  const k = kuikenVoor(id);
  const week = weken[id] || {};
  openKuikenId = id;
  $("kuiken-groot").innerHTML = kuikenSvg(k, kuikenNaam(id));
  $("kuiken-naam").textContent = kuikenNaam(id);
  $("kuiken-naam").hidden = false;
  $("kuiken-hernoem").hidden = false;
  $("kuiken-naam-form").hidden = true;
  $("kuiken-week").textContent = weekLabelVanId(id);
  $("kuiken-vraag").textContent = vraagVan(id, maandagVanId(id));
  $("kuiken-antwoorden").replaceChildren(
    ...Object.entries(week.antwoorden || {}).map(([s, a]) =>
      antwoordBlok(s === ik ? "Jij" : naamVanSleutel(s), a.tekst, {
        reactie: { weekId: id, eigenaar: s },
      }),
    ),
  );
  openBlad("kuiken");
}

// ---------------------------------------------------------------------------
// Acties
// ---------------------------------------------------------------------------

/** Staat de pagina open terwijl het maandag wordt? Dan komt het nieuwe ei erbij. */
function kijkOfNieuweWeek() {
  if (weekId(maandagVan(new Date())) === DEZE_WEEK) return;
  // Ben je nog aan het typen? Dat antwoord hoort bij de vraag die er staat, dus die blijft even staan.
  if (!$("orakel").hidden && !$("antwoord-form").hidden && $("antwoord-veld").value.trim()) return;
  if (!$("vraag-blad").hidden) return;
  zetWeken();
  tikken = 0;
  bewerken = false;
  $("antwoord-veld").value = "";
  tekenAlles();
}

function tikOpEi() {
  kijkOfNieuweWeek();
  if (dezeWeek().geopend?.[ik]) return;
  tikken += 1;
  const ei = $("ei-knop");
  ei.classList.remove("wiebel");
  void ei.offsetWidth; // animatie opnieuw starten
  ei.classList.add("wiebel");
  navigator.vibrate?.(tikken === TIKKEN_NODIG ? [30, 40, 60] : 20);

  if (tikken >= TIKKEN_NODIG) {
    // Week met een feestdag? Wie het ei als eerste opent, legt de feestvraag vast voor allebei
    const eerste = !Object.keys(dezeWeek().geopend || {}).length;
    const feest = eerste ? feestweek(DEZE_MAANDAG)?.vraag : null;
    const erbij = feest ? { feest } : {};
    weken[DEZE_WEEK] = {
      ...dezeWeek(),
      ...erbij,
      geopend: { ...dezeWeek().geopend, [ik]: Date.now() },
    };
    bewaar(DEZE_WEEK, { ...erbij, geopend: { [ik]: Date.now() } });
  }
  tekenAlles();
}

/**
 * Een andere vraag voor deze week (ieder één keer per week), eentje die nog niet eerder
 * langs is geweest. De ander ziet niet dat de vraag opnieuw geschud is.
 */
async function schudOpnieuw() {
  if (ikHebGeschud(dezeWeek())) return; // ieder maar één keer per week
  // Heeft iemand al geantwoord? Dan eerst waarschuwen: dat antwoord past niet meer.
  const antwoorden = dezeWeek().antwoorden || {};
  const wie = Object.keys(antwoorden);
  if (wie.length) {
    const tekst =
      wie[0] === ik
        ? "Je hebt deze vraag al beantwoord. Bij een andere vraag verdwijnt je antwoord. Toch een andere vraag?"
        : `${naamVanSleutel(wie[0])} heeft deze vraag al beantwoord. Bij een andere vraag verdwijnt dat antwoord. Toch een andere vraag?`;
    if (!confirm(tekst)) return;
  }

  const geweest = new Set(Object.values(weken).flatMap((w) => [w.vraag, w.geschud, w.feest]));
  for (let w = 0; w < GESCHUD.length; w++) {
    geweest.add(willekeurigeVraag(new Date(DEZE_MAANDAG.getTime() - w * 7 * 86400000)));
  }
  geweest.add(vraagVan(DEZE_WEEK, DEZE_MAANDAG));

  // In een week met een feestdag eerst uit dat rijtje, anders uit de gewone vragen
  const feestelijk = (feestweek(DEZE_MAANDAG)?.vragen || []).filter((v) => !geweest.has(v));
  const kandidaten = feestelijk.length ? feestelijk : VRAGEN.filter((v) => !geweest.has(v));
  const keuze = (kandidaten.length ? kandidaten : VRAGEN)[
    Math.floor(Math.random() * (kandidaten.length || VRAGEN.length))
  ];

  const knop = $("opnieuw-schudden");
  knop.classList.remove("draait");
  void knop.offsetWidth;
  knop.classList.add("draait");
  navigator.vibrate?.(15);

  weken[DEZE_WEEK] = {
    ...dezeWeek(),
    geschud: keuze,
    geschudDoor: ikEmail,
    geschudBij: { ...dezeWeek().geschudBij, [ik]: Date.now() },
    antwoorden: {},
  };
  bewerken = false;
  tekenAlles();
  await bewaar(DEZE_WEEK, {
    geschud: keuze,
    geschudDoor: ikEmail,
    geschudBij: { [ik]: Date.now() },
    ...(wie.length ? { antwoorden: deleteField() } : {}),
  });
}

/** Liever niet antwoorden: telt als antwoord (het kuiken komt gewoon uit), maar zonder tekst. */
function lieverNiet() {
  if (
    !confirm(
      "Deze vraag overslaan? Je kunt het nog aanpassen zolang de ander niet heeft geantwoord.",
    )
  )
    return;
  slaAntwoordOp("");
}

async function geefAntwoord(event) {
  event.preventDefault();
  const tekst = $("antwoord-veld").value.trim();
  if (!tekst) return;
  await slaAntwoordOp(tekst);
}

async function slaAntwoordOp(tekst) {
  const hadAnderAl = Boolean(dezeWeek().antwoorden?.[sleutel(deAnder())]);
  bewerken = false;
  weken[DEZE_WEEK] = {
    ...dezeWeek(),
    antwoorden: { ...dezeWeek().antwoorden, [ik]: { tekst, op: Date.now() } },
  };
  tekenAlles();
  await bewaar(DEZE_WEEK, { antwoorden: { [ik]: { tekst, op: Date.now() } } });
  if (hadAnderAl) meld(`Er is een kuiken uitgekomen: ${kuikenNaam(DEZE_WEEK)}!`);
}

/** Een kuiken een andere naam geven (leeg = terug naar de naam waarmee het uitkwam). */
function beginHernoemen() {
  $("kuiken-naam-veld").value = kuikenNaam(openKuikenId);
  $("kuiken-naam-veld").placeholder = kuikenVoor(openKuikenId).naam;
  $("kuiken-naam").hidden = true;
  $("kuiken-hernoem").hidden = true;
  $("kuiken-naam-form").hidden = false;
  $("kuiken-naam-veld").focus();
  $("kuiken-naam-veld").select();
}

async function slaNaamOp(event) {
  event.preventDefault();
  const id = openKuikenId;
  if (!id) return;
  const naam = $("kuiken-naam-veld").value.trim();
  const eigen = naam && naam !== kuikenVoor(id).naam ? naam : "";

  weken[id] = { ...(weken[id] || {}), kuikenNaam: eigen || undefined };
  openKuiken(id);
  tekenErf();
  await bewaar(id, { kuikenNaam: eigen || deleteField() });
  if (eigen) meld(`Het kuiken heet nu ${eigen}`);
}

function openEigenVraag() {
  const volgende = weken[VOLGENDE_WEEK] || {};
  $("eigen-vraag").value = volgende.vraag || "";
  $("eigen-vraag-weg").hidden = !volgende.vraag;
  $("vraag-blad-uitleg").textContent = volgende.vraag
    ? `Er ligt al een ei klaar van ${naamVan(volgende.vraagDoor)}. Je kunt het aanpassen.`
    : "Je vraag of stelling komt volgende week uit het ei, in plaats van een willekeurige.";
  openBlad("vraag");
  setTimeout(() => $("eigen-vraag").focus(), 50);
}

async function legEiKlaar(event) {
  event.preventDefault();
  const vraag = $("eigen-vraag").value.trim();
  if (!vraag) return;
  sluitBladen();
  await bewaar(VOLGENDE_WEEK, { vraag, vraagDoor: ikEmail });
  meld("Het ei ligt klaar voor volgende week");
}

async function haalEigenVraagWeg() {
  sluitBladen();
  try {
    await opgeslagen(
      updateDoc(doc(db, COLLECTIE, VOLGENDE_WEEK), {
        vraag: deleteField(),
        vraagDoor: deleteField(),
      }),
    );
    meld("Volgende week weer een willekeurige vraag");
  } catch {
    meld("Dat lukte niet. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// Bladen, opslaan, meldingen
// ---------------------------------------------------------------------------

function openBlad(naam) {
  $(`${naam}-blad`).hidden = false;
  $(`${naam}-achtergrond`).hidden = false;
}

function sluitBladen() {
  for (const naam of ["kuiken", "vraag"]) {
    $(`${naam}-blad`).hidden = true;
    $(`${naam}-achtergrond`).hidden = true;
  }
}

async function bewaar(id, wijziging) {
  try {
    await opgeslagen(setDoc(doc(db, COLLECTIE, id), wijziging, { merge: true }));
  } catch {
    meld("Opslaan lukte niet. Check je internet.");
  }
}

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

$("ei-knop").addEventListener("click", tikOpEi);
$("antwoord-form").addEventListener("submit", geefAntwoord);
$("liever-niet").addEventListener("click", lieverNiet);
$("kuiken-hernoem").addEventListener("click", beginHernoemen);
$("kuiken-naam-form").addEventListener("submit", slaNaamOp);
$("opnieuw-schudden").addEventListener("click", schudOpnieuw);
$("eigen-vraag-knop").addEventListener("click", openEigenVraag);
$("vraag-blad").addEventListener("submit", legEiKlaar);
$("eigen-vraag-weg").addEventListener("click", haalEigenVraagWeg);
for (const knop of document.querySelectorAll("[data-sluit]"))
  knop.addEventListener("click", sluitBladen);
for (const naam of ["kuiken", "vraag"])
  $(`${naam}-achtergrond`).addEventListener("click", sluitBladen);

document.addEventListener("keydown", (e) => e.key === "Escape" && sluitBladen());
document.addEventListener("visibilitychange", () => !document.hidden && ik && kijkOfNieuweWeek());
setInterval(() => ik && kijkOfNieuweWeek(), 30 * 1000);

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
  ik = sleutel(ikEmail);
  $("pagina").hidden = false;
  tekenAlles();

  stopLuisteren = onSnapshot(
    collection(db, COLLECTIE),
    (snapshot) => {
      weken = Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data()]));
      tekenAlles();
    },
    (fout) =>
      meld(
        fout.code === "permission-denied"
          ? "Geen toegang tot de kip. Staan de nieuwe regels al in Firebase?"
          : "De kip kon niet laden. Check je internet.",
      ),
  );
});

// Op een breder erf passen meer kuikens naast elkaar
let erfBreedte = 0;
new ResizeObserver(([{ contentRect }]) => {
  if (Math.abs(contentRect.width - erfBreedte) < 20) return;
  erfBreedte = contentRect.width;
  if (!$("pagina").hidden) tekenErf();
}).observe($("erf"));
