// Bebouwde kom: rondlopen door het dorp, tikken op wat er staat, terugspelen hoe het groeide.

import { arrayRemove, arrayUnion, collection, doc, getDocs, onSnapshot, query, setDoc, where } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { GEBRUIKERS, db, naamVan } from "../gedeeld/firebase.js";
import { bijInlogWijziging } from "../gedeeld/inloggen.js";
import { laatstBezocht, markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";
import { opgeslagen } from "../gedeeld/opslaan.js?v=1";
import { maakBeeld } from "./beeld.js?v=31";
import { bouwWereld, datumTekst } from "./wereld.js?v=31";
import { PLEKKEN, WEERKEUZES, gekozenWeer, haalWeer, kiesPlek, plekNu, uurVoor, weerZin, zoekPlek, zonNu } from "./lucht.js?v=4";
import { haalNoorderlicht, hemelVan, kalender, klokTijd, laadSterren } from "./sterren.js?v=5";
import { effectVanVandaag } from "./knop.js?v=5";
import { klem, maakVel } from "./papier.js?v=4";
import { dakVan, feestVan, komende } from "./feestdagen.js?v=7";
import { terreinTegels, vulPlattegrond } from "./plattegrond.js?v=4";
import { PLEKGEBOUWEN } from "./reserve.js?v=14";
import * as G from "./gebouwen.js?v=10";
import { PAKKEN } from "./verkleed.js?v=7";
import { VISSER, gevangen } from "./kade.js?v=3";
import { SPULLEN, maakSneeuwveld } from "./sneeuwpop.js?v=3";
import { weekSleutel } from "./verloren.js?v=4";
import { leverIn, volgVondsten } from "../gedeeld/vondsten.js?v=1";
import { volgKastjes } from "../gedeeld/zwengelkastjes.js?v=1";
import { volgNotenbank } from "../gedeeld/notenbank.js?v=2";
import { ZWENGELWERK_OPEN } from "./zwengelhuis.js?v=3";
import { aaiKat } from "./zwerfkatten.js?v=3";
import { koeiendag } from "./koeien.js?v=2";
import { openSpel } from "./spel/spel.js?v=4";

const vorigBezoek = laatstBezocht("dorp");
markeerBezocht("dorp");

const $ = (id) => document.getElementById(id);
const DAG = 86400000;
const rustig = matchMedia("(prefers-reduced-motion: reduce)");

// Welke collecties het dorp leest, en onder welke naam wereld.js ze verwacht
const COLLECTIES = { klussen: "klussen", tankbeurten: "tankbeurten", plannen: "plekken", briefjes: "briefjes", quotes: "quotes", orakel: "weken" };

const beeld = maakBeeld($("doek"));
beeld.hemel = hemelVan;

/** Zelf ingesteld weer, uur (in minuten) of dag. Leeg = zoals het nu echt is. Blijft niet bewaard. */
const verzet = { soort: null, minuten: null, dag: null };
beeld.klok = () => {
  const nu = new Date();
  if (verzet.dag) nu.setFullYear(verzet.dag.getFullYear(), verzet.dag.getMonth(), verzet.dag.getDate());
  if (verzet.minuten != null) nu.setHours(0, verzet.minuten, 0);
  return nu;
};
const gegevens = {};
let vondsten = {}; // wat er bij het loket is ingeleverd
let loketLukt = true;
let loketBinnen = false; // weten we al wat er is ingeleverd?
/** Alles waar het dorp en de krant over gaan. De sneeuwpop ook als hij gesmolten is, voor de krant. */
const alles = () => ({ ...gegevens, sneeuwpop: popHier(), gevonden: vondsten });
let begonnen = false;
let bekendeIds = new Set();
let snelheid = 0;
let doel = null;
let sleep = null;
let gekozen = null;
let terugspelen = null;
let laatsteTijd = 0;

// ---------------------------------------------------------------------------
// Dorp opbouwen zodra de gegevens er zijn
// ---------------------------------------------------------------------------

function herbouw() {
  const wereld = bouwWereld(alles(), { nu: beeld.klok(), naamVan, vuil: vuilNu(), sneeuwpop: popNu() });
  beeld.wereld = wereld;
  // Is een gebouw een maatje gegroeid, dan klapt het ook opnieuw op
  const sleutel = (i) => (i.trap ? `${i.id}#${i.trap}` : i.id);
  const ids = new Set(wereld.items.map(sleutel));

  if (!begonnen) {
    begonnen = true;
    beeld.camX = wereld.start;
    beeld.meet();
    beeld.klapOp(performance.now());
  } else {
    // Terwijl je kijkt komt er iets bij: dat klapt op
    beeld.klapOp(performance.now(), new Set(wereld.items.filter((i) => !bekendeIds.has(sleutel(i))).map((i) => i.id)));
  }
  bekendeIds = ids;
  houdBinnen();
  tekenNieuws();
  kijkOfJeIetsBrengt();
  // Staat het kaartje open van iets dat je net nog een keer deed, dan klopt de tekst meteen weer
  const zelfde = gekozen?.info.herhaal && wereld.items.find((i) => i.id === gekozen.id);
  if (zelfde) toonKaartje(zelfde), $("keren").hidden || tekenKeren();
}

let bouwTimer;
const bouwStraks = (ms) => {
  clearTimeout(bouwTimer);
  bouwTimer = setTimeout(herbouw, ms);
};

async function werkWeerBij() {
  try {
    beeld.weer = verzet.soort ? gekozenWeer(verzet.soort, beeld.klok()) : await haalWeer();
    $("weer").textContent = weerZin(beeld.weer);
  } catch {
    $("weer").textContent = "Geen weerbericht, dus we gokken";
  }
  werkPopBij();
}

let getoondeDag = "";
let getoondDak = null;
/** De datum op het bord, met de feestdag erbij als het er een is. */
function werkDagBij() {
  const nu = beeld.klok();
  // Op kerstavond verandert de 924 midden op de dag, dus niet alleen na middernacht kijken
  if (dakVan(nu) !== getoondDak) {
    getoondDak = dakVan(nu);
    if (begonnen) bouwStraks(0);
  }
  const dag = nu.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" });
  const tijd = nu.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
  if ($("klok").textContent !== tijd) $("klok").textContent = tijd;
  const tekst = beeld.stilte ? "Twee minuten stilte" : [dag, feestVan(nu) || (koeiendag(nu) && "koeiendag")].filter(Boolean).join(", ");
  if (tekst === getoondeDag) return;
  const nieuweDag = getoondeDag && begonnen;
  getoondeDag = tekst;
  // Op de telefoon is er alleen plek voor "do 24 dec"
  const kort = tekst.replace(/^(\S{2})\S*( \d+ \S{3})[^\s,]*/, "$1$2");
  $("dag").innerHTML = `<span class="lang">${tekst}</span><span class="kort">${kort}</span>`;
  werkHemelBij();
  if (nieuweDag) bouwStraks(0); // na middernacht kan er andere versiering hangen
}

// ---------------------------------------------------------------------------
// Elk beeldje
// ---------------------------------------------------------------------------

function grenzen() {
  const half = beeld.B / 2 / beeld.zoom;
  const { lengte } = beeld.wereld;
  return lengte < half * 2 ? [lengte / 2, lengte / 2] : [half - 14, lengte - half + 14];
}

function houdBinnen() {
  if (!beeld.wereld || !beeld.B) return;
  const [laag, hoog] = grenzen();
  beeld.camX = klem(beeld.camX, laag, hoog);
}

let kopGemeten = -Infinity;
/** Waar de knoppen en het bord zitten, zodat zon en maan er niet achter verdwijnen. */
function meetKop(t) {
  kopGemeten = t;
  const vak = $("dorp").querySelector(".plaatsnaam").getBoundingClientRect();
  const onder = ["naar-nu", "knop-sterren"].map((id) => ($(id).hidden ? 0 : $(id).getBoundingClientRect().bottom));
  beeld.kop = { breed: vak.right, hoog: Math.max(vak.bottom, ...onder) };
}

function beeldje(t) {
  requestAnimationFrame(beeldje);
  if (document.hidden || spelOpen || kijkerblad?.kijkerOpen() || zwengelblad?.werkplaatsOpen() || notenblad?.notenbankOpen() || !beeld.wereld || $("dorp").hidden) return;
  const beweegt = sleep || doel != null || Math.abs(snelheid) > 0.05 || beeld.effect || beeld.opgekomen.size || terugspelen || (!rustig.matches && beeld.danst());
  // In rust is 30 beeldjes per seconde genoeg, dat scheelt batterij
  if (t - laatsteTijd < (beweegt ? 0 : rustig.matches ? 1000 : 32)) return;
  const stap = Math.min(3, (t - laatsteTijd) / 16.7);
  laatsteTijd = t;

  if (terugspelen) speelVerder(t);
  if (doel != null) {
    beeld.camX += (doel - beeld.camX) * (1 - 0.92 ** stap);
    if (Math.abs(doel - beeld.camX) < 0.6) doel = null;
  } else if (!sleep && Math.abs(snelheid) > 0.05) {
    beeld.camX += snelheid * stap;
    snelheid *= 0.94 ** stap;
  }
  houdBinnen();
  if (t - kopGemeten > 400) meetKop(t);
  beeld.teken(t);
  werkDagBij();
}

// ---------------------------------------------------------------------------
// Lopen en tikken
// ---------------------------------------------------------------------------

function koppelDoek() {
  const doek = $("doek");
  doek.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    doek.setPointerCapture(e.pointerId);
    doel = null;
    snelheid = 0;
    sleep = { x: e.clientX, y: e.clientY, beginX: e.clientX, tijd: e.timeStamp, ver: false };
  });
  doek.addEventListener("pointermove", (e) => {
    if (!sleep) {
      if (e.pointerType === "mouse") doek.style.cursor = (beeld.wat(e.offsetX, e.offsetY)?.id ?? "water") === "water" ? "" : "pointer";
      return;
    }
    if (Math.abs(e.clientX - sleep.beginX) > 10 && !sleep.ver) { // een tik mag een beetje schuiven
      sleep.x = e.clientX;
      sleep.ver = true;
      sluitKaartje();
    }
    if (!sleep.ver) return;
    const dx = -(e.clientX - sleep.x) / beeld.zoom;
    beeld.camX += dx;
    const duur = Math.max(1, e.timeStamp - sleep.tijd);
    snelheid = snelheid * 0.6 + ((dx / duur) * 16.7) * 0.4;
    Object.assign(sleep, { x: e.clientX, tijd: e.timeStamp });
  });
  const los = (e) => {
    if (!sleep) return;
    const { ver, tijd } = sleep;
    sleep = null;
    if (!ver) {
      snelheid = 0;
      if (e.type === "pointerup") tik(beeld.wat(e.offsetX, e.offsetY), e.offsetX);
    } else if (e.timeStamp - tijd > 90 || rustig.matches) snelheid = 0;
  };
  doek.addEventListener("pointerup", los);
  doek.addEventListener("pointercancel", los);
  doek.addEventListener("wheel", (e) => {
    e.preventDefault();
    doel = null;
    beeld.camX += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / beeld.zoom;
  }, { passive: false });
  doek.addEventListener("keydown", (e) => {
    const { lengte, start } = beeld.wereld || {};
    const naar = { ArrowLeft: beeld.camX - 160, ArrowRight: beeld.camX + 160, Home: 0, End: lengte, Enter: start }[e.key];
    if (naar == null) return;
    e.preventDefault();
    const [laag, hoog] = grenzen();
    doel = klem(naar, laag, hoog);
  });
}

function tik(item, x) {
  if (terugspelen) return stopTerugspelen();
  if (!item?.info || (item.achter && gekozen)) return sluitKaartje(); // naast een open kaartje tikken sluit het
  if (item.id === "auto" && beeld.opNeus(x)) return klapLampen();
  if (item.info.knop) return drukOpKnop();
  if (item.info.hemel) return pakKijker();
  if (item.info.krant) return pakKrant();
  if (item.info.loket) return pakLoket();
  if (item.info.zwengel) return pakZwengel();
  if (item.info.noten) return pakNoten();
  if (item.info.terrein) return openTerrein();
  if (item.info.verloren) return pakVondst(item.info.verloren);
  if (item.soort === "kat") aaiKat(item);
  if (item.info.koe) item.sprong = performance.now();
  toonKaartje(item);
}

/** De klaplampen van de 924 open of dicht: tik op de neus, of gebruik de knop op het kaartje. */
function klapLampen() {
  sluitKaartje(); // anders hangt het kaartje voor de auto
  navigator.vibrate?.(15);
  beeld.wisselLampen();
}

/** Loop naar iets toe en vertel erover. */
function gaNaar(id, { nieuw = false } = {}) {
  // Een plan zonder datum staat op het bouwterrein: daarheen, en dan het kaartje van het plan zelf
  const los = beeld.wereld.los.find((i) => i.id === id);
  const item = beeld.wereld.items.find((i) => i.id === (los ? "bouwterrein" : id));
  if (!item) return;
  const [laag, hoog] = grenzen();
  let x = item.x + item.breed / 2;
  // Wat verder weg of in de lucht staat, schuift trager mee
  const deel = { midden: 0.52, lucht: 0.42 }[item.laag];
  if (deel) x = (x - (1 - deel) * 500) / deel;
  snelheid = 0;
  doel = klem(x, laag, hoog);
  if (los) toonKaartje(los);
  else if (item.info.terrein) openTerrein();
  else if (item.info.hemel) pakKijker();
  else if (item.info.krant) pakKrant();
  else if (item.info.loket) pakLoket(nieuw);
  else if (item.info.zwengel) pakZwengel();
  else if (item.info.noten) pakNoten();
  else if (!item.info.knop) toonKaartje(item);
}

// ---------------------------------------------------------------------------
// Kaartje met uitleg
// ---------------------------------------------------------------------------

const WINDSTREEK = ["noorden", "noordoosten", "oosten", "zuidoosten", "zuiden", "zuidwesten", "westen", "noordwesten"];

/** Tijd waarop de zon op- of ondergaat, tot op de minuut. */
function zonsmoment(datum, onder) {
  const d = new Date(datum);
  d.setHours(onder ? 12 : 0, 0, 0, 0);
  for (let m = 0; m < 720; m++, d.setMinutes(d.getMinutes() + 1)) if (zonNu(d).hoogte > -0.83 !== onder) return d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
  return "";
}

function kerkTekst() {
  const nu = beeld.klok();
  return `De klok loopt gelijk. De haan staat naar het ${WINDSTREEK[Math.round(beeld.weer.richting / 45) % 8]}. Zon op om ${zonsmoment(nu, false)}, onder om ${zonsmoment(nu, true)}.`;
}

function zonTekst() {
  const nu = beeld.klok();
  const op = zonNu(nu).deel < 0.5;
  return op ? `Kwam op om ${zonsmoment(nu, false)}. Zonnebril op.` : `Gaat onder om ${zonsmoment(nu, true)}. Dan heb je er geen last meer van.`;
}

function vangstTekst() {
  const n = gevangen(beeld.klok());
  if (n < VISSER.vangst) return `Nu ${n} in de emmer. Om half één zijn het er ${VISSER.vangst}.`;
  return `${VISSER.vangst} vissen in ${String(VISSER.duur).replace(".", ",")} uur. De emmer is vol, maar hij wil van geen ophouden weten.`;
}

function toonQuote(info) {
  const quote = info.quotes[Math.floor(Math.random() * info.quotes.length)];
  if (!quote) return "Nog geen tegeltjes in de gevel.";
  const wie = quote.wie === "anders" ? quote.iemand || "iemand" : naamVan(quote.wie);
  return `“${quote.tekst}”\n${wie}`;
}

/** "Berghut" wordt "berghut", maar Japan houdt zijn hoofdletter. */
function naamInZin(gebouw) {
  if (!gebouw) return "een gewoon huis";
  return gebouw.groot ? gebouw.naam : gebouw.naam[0].toLowerCase() + gebouw.naam.slice(1);
}

function toonKaartje(item) {
  const { info } = item;
  gekozen = item;
  $("melding").hidden = true;
  $("kaartje-titel").textContent = info.titel;
  $("kaartje-tekst").textContent = item.uren && !item.open
    ? info.dicht
    : item.id === "zon"
    ? zonTekst()
    : item.id === "water"
    ? beeld.weer.vorst ? "Bevroren, dus vandaag even niet splashy." : "Een beetje per dag drinken schijnt goed te zijn. Dit hier liever niet."
    : info.vangst
    ? vangstTekst()
    : info.kerk
    ? kerkTekst()
    : info.molen
      ? `Draait op de wind van dit moment: ${Math.round(beeld.weer.wind)} meter per seconde.`
      : info.quotes
        ? toonQuote(info)
        : info.tekst + (item.id.startsWith("bouw-") ? ` Het wordt: ${naamInZin(PLEKGEBOUWEN[info.gebouw])}.` : "") + (item.slaapt ? " Slaapt nu." : "") + (info.poetsen && vuilNu() >= 0.5 ? " Hij mag wel eens gepoetst worden." : "");
  $("kaartje-poets").hidden = !info.poetsen || !vuilNu();
  $("kaartje-pop").hidden = !info.pop;
  $("kaartje-spel").hidden = !SPELLETJES[item.id];
  $("kaartje-spel").textContent = SPELLETJES[item.id]?.knop || "";
  $("kaartje-lampen").hidden = !info.poetsen;
  $("kaartje-lampen").textContent = beeld.lampenOp() ? "Lampen dicht" : "Lampen open";
  $("kaartje-ander").hidden = !(info.quotes?.length > 1);
  $("kaartje-keer").hidden = !info.herhaal;
  $("kaartje-keer").textContent = info.herhaal?.knop || "";
  $("kaartje-gebouw").hidden = !info.plek;
  $("kaartje-link").hidden = !info.link;
  if (info.link) {
    $("kaartje-link").href = info.link;
    $("kaartje-link").textContent = info.linkTekst;
  }
  // Opnieuw laten opklappen
  $("kaartje").hidden = true;
  void $("kaartje").offsetWidth;
  $("kaartje").hidden = false;
}

function sluitKaartje() {
  gekozen = null;
  $("kaartje").hidden = true;
}

// ---------------------------------------------------------------------------
// Dorpsnieuws
// ---------------------------------------------------------------------------

function wanneer(ms) {
  const dagen = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ms).setHours(0, 0, 0, 0)) / DAG);
  if (dagen <= 0) return "vandaag";
  if (dagen === 1) return "gisteren";
  if (dagen < 7) return `${dagen} dagen geleden`;
  return new Date(ms).toLocaleDateString("nl-NL", { day: "numeric", month: "short" });
}

function tekenNieuws() {
  const { nieuws } = beeld.wereld;
  const vers = vorigBezoek ? nieuws.filter((n) => n.sinds > vorigBezoek) : [];
  $("nieuws-aantal").hidden = !vers.length;
  $("nieuws-aantal").textContent = vers.length;
  $("nieuws-leeg").hidden = nieuws.length > 0;
  $("terugspelen").hidden = nieuws.length < 3;

  $("nieuws-lijst").replaceChildren(
    ...nieuws.slice(0, 14).map((n) => {
      const rij = document.createElement("li");
      const knop = document.createElement("button");
      knop.type = "button";
      knop.classList.toggle("vers", vers.includes(n));
      const tekst = document.createElement("span");
      tekst.textContent = n.tekst;
      const tijd = document.createElement("time");
      tijd.textContent = wanneer(n.sinds);
      knop.append(tekst, tijd);
      knop.addEventListener("click", () => naarPlek(n.id));
      rij.append(knop);
      return rij;
    }),
  );
}

// ---------------------------------------------------------------------------
// De plattegrond en het bouwterrein
// ---------------------------------------------------------------------------

const naarPlek = (id) => {
  sluitBladen();
  gaNaar(id);
};

function openPlattegrond() {
  sluitBladen();
  sluitKaartje();
  vulPlattegrond($("plattegrond-vak"), { items: beeld.wereld.items, camX: beeld.camX, naar: naarPlek });
  openBlad("plattegrond");
}

function openTerrein() {
  const { los } = beeld.wereld;
  sluitBladen();
  sluitKaartje();
  $("terrein-tekst").textContent = `${los.length === 1 ? "Eén plan" : `${los.length} plannen`} zonder datum, en dit gaat het worden. Zet je er op de kaart een datum bij, dan krijgt het een eigen bouwplaats.`;
  $("terrein-raster").replaceChildren(...terreinTegels(los, naarPlek, true));
  openBlad("terrein");
}

// ---------------------------------------------------------------------------
// De krant van de man op het bankje
// ---------------------------------------------------------------------------

let krantblad = null; // pas ophalen als je de krant pakt

/** Haalt een stylesheet op. Klaar zodra hij er is. */
const laadOpmaak = (href) => new Promise((klaar) => document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href, onload: klaar, onerror: klaar })));
/** De letters van de krant en de kaartjes. Daar wacht niemand op. */
let letters = null;
const laadLetters = () => void (letters ??= laadOpmaak("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,700;1,500;1,600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&display=swap"));

/** Foto's die in die week bij een plan zijn gezet. */
async function fotosVan(van, tot) {
  const snapshot = await getDocs(query(collection(db, "fotos"), where("gemaakt", ">=", van), where("gemaakt", "<", tot)));
  return snapshot.docs.map((d) => d.data()).slice(0, 8).map((f) => ({ data: f.data, door: f.door ? naamVan(f.door) : "", plek: gegevens.plekken?.find((p) => p.id === f.plek)?.naam || "" }));
}

async function pakKrant() {
  sluitKaartje();
  sluitBladen();
  if (!krantblad) {
    try {
      [krantblad] = await Promise.all([import("./krantblad.js?v=8"), laadOpmaak("krant.css?v=1"), laadLetters()]);
    } catch {
      return meld("De krant is er nog niet. Check je internet.");
    }
  }
  const spelers = [{ naam: naamVan(ik), ...spelstand.jij }, { naam: spelstand.naamAnder, ...spelstand.ander }];
  krantblad.openKrant({ gegevens: { ...alles(), spelers }, naarLoket: () => pakLoket(), items: [...beeld.wereld.items, ...beeld.wereld.los], naamVan, fotosVan, weerPlek: plekNu(), rustig: rustig.matches, dicht: () => $("doek").focus({ preventScroll: true }) });
}

// ---------------------------------------------------------------------------
// Door de sterrenkijker
// ---------------------------------------------------------------------------

let kijkerblad = null; // pas ophalen als je erdoor kijkt

async function pakKijker() {
  sluitKaartje();
  sluitBladen();
  try {
    if (!kijkerblad) [kijkerblad] = await Promise.all([import("./kijker.js?v=2"), laadOpmaak("kijker.css?v=1")]);
    await kijkerblad.openKijker({ klok: () => beeld.klok(), rustig: rustig.matches, kalender: () => openSterren(), dicht: () => $("doek").focus({ preventScroll: true }) });
  } catch (fout) {
    console.warn(fout);
    meld("De sterrenkijker doet het even niet. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// De Notenbank
// ---------------------------------------------------------------------------

let notenblad = null; // pas ophalen als je naar binnen gaat
let noten = null; // de opslag, zodra je bent ingelogd
let notenStand = { leningen: [], slot: null };
let notenLukt = true;

async function pakNoten() {
  sluitKaartje();
  sluitBladen();
  try {
    if (!notenblad) [notenblad] = await Promise.all([import("./notenbank.js?v=4"), laadOpmaak("notenbank.css?v=4"), laadLetters()]);
    notenblad.openNotenbank({ bank: noten, stand: () => notenStand, lukt: () => notenLukt, wie: GEBRUIKERS, naamVan, rustig: rustig.matches, dicht: () => $("doek").focus({ preventScroll: true }) });
  } catch (fout) {
    console.warn(fout);
    meld("De Notenbank is even dicht. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// Het Zwengelwerk: houten kastjes waarin papieren figuren bewegen
// ---------------------------------------------------------------------------

let zwengelblad = null; // pas ophalen als je naar binnen gaat
let kastjes = null; // de opslag, zodra je bent ingelogd
let kastjesStand = { kasten: {}, etalage: null, opgelost: {}, lukt: true };
let etalageNu = "";

/** Zet het gekozen kastje voor het raam. Dat tekenwerk komt pas als het dorp er al staat. */
async function werkEtalageBij() {
  try {
    const { etalageKast, maakEtalage } = await import("./zwengel/etalage.js?v=3");
    const kast = etalageKast(kastjesStand);
    const sleutel = JSON.stringify(kast);
    if (sleutel === etalageNu) return;
    etalageNu = sleutel;
    beeld.etalage = maakEtalage(kast);
  } catch (fout) {
    console.warn("De etalage blijft leeg", fout);
  }
}

async function pakZwengel() {
  sluitKaartje();
  sluitBladen();
  try {
    if (!zwengelblad) [zwengelblad] = await Promise.all([import("./zwengel/werkplaats.js?v=4"), laadOpmaak("zwengel/zwengel.css?v=1")]);
    const { etalageId } = await import("./zwengel/etalage.js?v=3");
    zwengelblad.openWerkplaats({ opslag: kastjes, stand: () => kastjesStand, begin: etalageId(kastjesStand), rustig: rustig.matches, dicht: () => $("doek").focus({ preventScroll: true }) });
  } catch (fout) {
    console.warn(fout);
    meld("De werkplaats is even dicht. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// Het loket voor gevonden voorwerpen
// ---------------------------------------------------------------------------

let loketblad = null; // pas ophalen als je naar het loket gaat

/** `nieuw`: je komt net iets inleveren. */
async function pakLoket(nieuw = false) {
  sluitKaartje();
  sluitBladen();
  if (!loketblad) {
    try {
      [loketblad] = await Promise.all([import("./loket.js?v=5"), laadOpmaak("loket.css?v=1"), laadLetters()]);
    } catch {
      return meld("Het loket is even dicht. Check je internet.");
    }
  }
  loketblad.openLoket({ vondsten, lukt: loketLukt, naamVan, nieuw: nieuw ? weekSleutel() : "", rustig: rustig.matches, dicht: () => $("doek").focus({ preventScroll: true }) });
}

/** Het verloren ding van deze week lag in het dorp. */
async function pakVondst({ ding, plek }) {
  sluitKaartje();
  const { toonVondst } = await import("../gedeeld/gevonden.js?v=5");
  toonVondst({
    ding,
    inleveren: () => {
      vondsten = { ...vondsten, [weekSleutel()]: leverIn(ik, weekSleutel(), plek.waar) };
      herbouw();
    },
    daarna: () => pakLoket(true),
  });
}

/** Kwam je van een andere pagina met iets onder je arm? */
function kijkOfJeIetsBrengt() {
  if (location.hash !== "#loket" || !begonnen || !loketBinnen) return;
  history.replaceState(null, "", location.pathname + location.search);
  const v = vondsten[weekSleutel()];
  gaNaar("loket", { nieuw: v?.door.toLowerCase() === ik.toLowerCase() && Date.now() - v.op < 5 * 60000 });
}

// ---------------------------------------------------------------------------
// Terugspelen: het dorp opnieuw zien groeien
// ---------------------------------------------------------------------------

function begin() {
  sluitBladen();
  sluitKaartje();
  const rij = beeld.wereld.items.filter((i) => i.sinds > 0 && !i.id.startsWith("paal-")).sort((a, b) => a.sinds - b.sinds);
  if (!rij.length) return;
  const perStuk = klem(15000 / rij.length, 130, 900);
  terugspelen = { rij, perStuk, start: performance.now() + 900, nummer: -1 };
  beeld.tot = rij[0].sinds - 1;
  $("datum").hidden = false;
  $("datum").textContent = datumTekst(rij[0].sinds);
}

function speelVerder(t) {
  const { rij, perStuk, start } = terugspelen;
  const tot = Math.floor((t - start) / perStuk);
  while (terugspelen && terugspelen.nummer < tot) {
    const nummer = ++terugspelen.nummer;
    if (nummer >= rij.length) {
      if (nummer > rij.length + 900 / perStuk) stopTerugspelen();
      continue;
    }
    const item = rij[nummer];
    beeld.tot = Math.max(beeld.tot, item.sinds);
    beeld.opgekomen.set(item.id, t);
    $("datum").textContent = datumTekst(item.sinds);
    const [laag, hoog] = grenzen();
    if (item.laag !== "lucht") doel = klem(item.x + item.breed / 2, laag, hoog);
  }
}

function stopTerugspelen() {
  terugspelen = null;
  beeld.tot = Infinity;
  $("datum").hidden = true;
}

// ---------------------------------------------------------------------------
// Niet op drukken
// ---------------------------------------------------------------------------

const GEDRUKT = "dorp-knop";
const vandaag = () => new Date().toDateString();

function alGedrukt() {
  try {
    return localStorage.getItem(GEDRUKT) === vandaag();
  } catch {
    return false;
  }
}

function drukOpKnop() {
  sluitKaartje();
  if (beeld.effect) return;
  if (beeld.wereld.sfeer.herdenking) return meld("Vandaag even niet.");
  if (beeld.knopKlaar) return meld("Vandaag al gedrukt. Morgen doet hij iets anders.");
  const effect = window.dorpEffect?.() || effectVanVandaag();
  if (!window.dorpEffect) {
    beeld.knopKlaar = true;
    try {
      localStorage.setItem(GEDRUKT, vandaag());
    } catch {}
  }
  navigator.vibrate?.(30);
  if (effect.zinMeteen) meld(effect.zin, 3200);
  // Sommige grappen zie je het best bij de kerk: daar eerst heen, en na afloop weer terug
  const vandaan = beeld.camX;
  const plek = effect.naar && beeld.wereld.items.find((i) => i.id === effect.naar);
  if (plek) {
    const [laag, hoog] = grenzen();
    doel = klem(plek.x + plek.breed / 2 + 40, laag, hoog);
  }
  const daar = doel;
  const klaar = () => {
    if (effect.zin && !effect.zinMeteen) meld(effect.zin);
    if (plek && Math.abs(beeld.camX - daar) < 30) doel = vandaan;
  };
  beeld.effect = { ...effect, begin: performance.now() + (plek ? 1100 : 0), klaar };
}

// ---------------------------------------------------------------------------
// De 924 poetsen
// ---------------------------------------------------------------------------

const GEPOETST = "dorp-gepoetst";

/** Hoe vies is hij? In stapjes, van 0 (schoon) tot 1. Na anderhalve week is hij weer smerig. */
function vuilNu() {
  let laatst = 0;
  try {
    laatst = Number(localStorage.getItem(GEPOETST)) || 0;
  } catch {}
  return Math.round(klem((Date.now() - laatst) / (11 * DAG), 0, 1) * 5) / 5;
}

let poetsbeurt = null;

function openPoets() {
  sluitKaartje();
  openBlad("poets");
  $("poets-zin").textContent = "Wrijf met je vinger over de auto.";
  $("poets-klaar").textContent = "Laat de buurjongen het doen";
  const doek = $("poets-doek");
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const vak = doek.getBoundingClientRect();
  doek.width = vak.width * dpr;
  doek.height = vak.height * dpr;
  const res = doek.width / 142;
  const maak = (teken) => maakVel(G.AUTO.breed, G.AUTO.hoog, teken, { res, onder: 6 });
  const pak = PAKKEN[dakVan(beeld.klok())];
  const schoon = maak((p) => G.auto(p, pak)).basis;
  const vies = maak((p) => { G.auto(p, pak); G.vuil(p, Math.max(0.6, vuilNu())); }).basis;
  poetsbeurt = { doek, dpr, schoon, vies, vorige: null, glans: [], klaar: false };
  tekenPoets();
}

function tekenPoets() {
  if (!poetsbeurt) return;
  const { doek, schoon, vies, glans, dpr } = poetsbeurt;
  const c = doek.getContext("2d");
  c.clearRect(0, 0, doek.width, doek.height);
  c.drawImage(schoon, 0, 0);
  c.drawImage(vies, 0, 0);
  const nu = performance.now();
  poetsbeurt.glans = glans.filter((g) => nu - g.tijd < 700);
  c.fillStyle = "#ffffff";
  for (const g of poetsbeurt.glans) {
    const p = (nu - g.tijd) / 700;
    const s = Math.sin(p * Math.PI) * g.groot * dpr;
    c.beginPath();
    c.moveTo(g.x, g.y - s);
    c.quadraticCurveTo(g.x, g.y, g.x + s, g.y);
    c.quadraticCurveTo(g.x, g.y, g.x, g.y + s);
    c.quadraticCurveTo(g.x, g.y, g.x - s, g.y);
    c.quadraticCurveTo(g.x, g.y, g.x, g.y - s);
    c.fill();
  }
  if (poetsbeurt.glans.length) requestAnimationFrame(tekenPoets);
}

function veeg(e) {
  if (!poetsbeurt || poetsbeurt.klaar || !(e.buttons || e.pointerType === "touch")) return;
  const { doek, vies } = poetsbeurt;
  const vak = doek.getBoundingClientRect();
  const punt = { x: ((e.clientX - vak.left) / vak.width) * doek.width, y: ((e.clientY - vak.top) / vak.height) * doek.height };
  const van = poetsbeurt.vorige || punt;
  const c = vies.getContext("2d");
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "destination-out";
  c.lineCap = "round";
  // Twee streken: een zachte rand en een schone kern
  for (const [dik, sterkte] of [[0.2, 0.28], [0.13, 1]]) {
    c.globalAlpha = sterkte;
    c.lineWidth = doek.height * dik * 1.5;
    c.beginPath();
    c.moveTo(van.x, van.y);
    c.lineTo(punt.x + 0.01, punt.y);
    c.stroke();
  }
  c.restore();
  poetsbeurt.vorige = punt;
  if (Math.random() < 0.22) poetsbeurt.glans.push({ x: punt.x + (Math.random() - 0.5) * 50, y: punt.y + (Math.random() - 0.5) * 30, groot: 5 + Math.random() * 7, tijd: performance.now() });
  tekenPoets();
}

/** Hoeveel vuil zit er nog op? Klein nameten is genoeg. */
function kijkOfSchoon() {
  if (!poetsbeurt || poetsbeurt.klaar) return;
  poetsbeurt.vorige = null;
  const tel = (bron) => {
    const klein = document.createElement("canvas");
    klein.width = 60;
    klein.height = 22;
    const c = klein.getContext("2d");
    c.drawImage(bron, 0, 0, 60, 22);
    const { data } = c.getImageData(0, 0, 60, 22);
    let som = 0;
    for (let i = 3; i < data.length; i += 4) som += data[i];
    return som;
  };
  if (tel(poetsbeurt.vies) / tel(poetsbeurt.schoon) < 0.14) maakSchoon("Hij glimt weer. Tot de volgende vogel.");
}

function maakSchoon(zin) {
  poetsbeurt.klaar = true;
  const c = poetsbeurt.vies.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, poetsbeurt.vies.width, poetsbeurt.vies.height);
  const { doek } = poetsbeurt;
  for (let i = 0; i < 12; i++) poetsbeurt.glans.push({ x: doek.width * (0.1 + Math.random() * 0.8), y: doek.height * (0.2 + Math.random() * 0.55), groot: 8 + Math.random() * 12, tijd: performance.now() + i * 45 });
  try {
    localStorage.setItem(GEPOETST, String(Date.now()));
  } catch {}
  $("poets-zin").textContent = zin;
  $("poets-klaar").textContent = "Klaar";
  tekenPoets();
  herbouw();
}

// ---------------------------------------------------------------------------
// Weer en tijd zelf instellen
// ---------------------------------------------------------------------------

const klokTekst = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const isoDag = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function keuzeKnop(tekst, klein, aan, klik) {
  const knop = document.createElement("button");
  knop.type = "button";
  knop.textContent = tekst;
  knop.setAttribute("aria-pressed", String(aan));
  if (klein) {
    const sub = document.createElement("small");
    sub.textContent = klein;
    knop.append(sub);
  }
  knop.addEventListener("click", klik);
  return knop;
}

let gevonden = []; // plaatsen uit de zoekfunctie

function tekenVerzet() {
  const zet = (wat) => () => {
    Object.assign(verzet, wat);
    const uur = wat.soort && uurVoor(wat.soort, beeld.klok());
    if (uur != null && wat.soort) verzet.minuten = uur * 60;
    pasVerzetToe("soort" in wat, "dag" in wat);
  };
  $("v-weer").replaceChildren(
    keuzeKnop("Echt weer", "", !verzet.soort, zet({ soort: null })),
    ...Object.entries(WEERKEUZES).map(([soort, [naam]]) => keuzeKnop(naam, "", verzet.soort === soort, zet({ soort }))),
  );

  const nu = beeld.klok();
  const minuten = nu.getHours() * 60 + nu.getMinutes();
  $("v-uur").value = minuten;
  $("v-uur-tekst").textContent = klokTekst(minuten);

  const vandaag = new Date();
  $("v-dag").replaceChildren(
    keuzeKnop("Vandaag", "", !verzet.dag, zet({ dag: null })),
    ...komende(vandaag, 22).map((f) =>
      keuzeKnop(f.naam, f.datum.toLocaleDateString("nl-NL", { day: "numeric", month: "short" }), verzet.dag && isoDag(verzet.dag) === isoDag(f.datum), zet({ dag: f.datum })),
    ),
  );
  $("v-datum").value = isoDag(nu);

  const plek = plekNu();
  const plekken = [...PLEKKEN, ...gevonden, plek].filter((p, i, alle) => alle.findIndex((q) => q.naam === p.naam && q.breedte === p.breedte) === i);
  $("v-plek").replaceChildren(
    ...plekken.map((p) =>
      keuzeKnop(p.naam, p.streek || "", p.naam === plek.naam && p.breedte === plek.breedte, () => {
        kiesPlek(p);
        verzet.soort = null;
        pasVerzetToe(true, false);
        rekenSterrenUit();
      }),
    ),
  );
}

function pasVerzetToe(weer, dag) {
  $("naar-nu").hidden = !(verzet.soort || verzet.dag || verzet.minuten != null);
  $("weer-plek").textContent = plekNu().naam;
  beeld.overvloei(performance.now());
  if (weer) werkWeerBij();
  if (dag) herbouw();
  werkHemelBij();
  tekenVerzet();
}

function naarNu() {
  Object.assign(verzet, { soort: null, minuten: null, dag: null });
  pasVerzetToe(true, true);
}

async function zoek(event) {
  event.preventDefault();
  const naam = $("v-zoek-naam").value.trim();
  if (!naam) return;
  try {
    gevonden = await zoekPlek(naam);
    if (!gevonden.length) return meld(`Geen plaats gevonden met de naam ${naam}.`);
    tekenVerzet();
  } catch {
    meld("Zoeken lukte niet. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// Sterrenkalender
// ---------------------------------------------------------------------------

const EERST = 7; // zoveel staan er in de lijst voordat je op "Toon alles" tikt

/** "Vannacht", "Morgenavond", of gewoon de datum. */
function wanneerHemel(op, nu) {
  const uur = op.getHours();
  const nacht = uur < 7;
  // Een nacht hoort bij de avond ervoor
  const avond = new Date(op);
  if (nacht) avond.setDate(avond.getDate() - 1);
  const vandaag = new Date(nu);
  if (nu.getHours() < 7) vandaag.setDate(vandaag.getDate() - 1);
  const over = Math.round((avond.setHours(0, 0, 0, 0) - vandaag.setHours(0, 0, 0, 0)) / DAG);
  if (over === 0) return nacht ? "Vannacht" : uur >= 17 ? "Vanavond" : "Vandaag";
  if (over === 1) return nacht ? "Morgennacht" : uur >= 17 ? "Morgenavond" : "Morgen";
  const dichtbij = op - nu < 300 * DAG;
  return op.toLocaleDateString("nl-NL", { ...(dichtbij && { weekday: "short" }), day: "numeric", month: "short", ...(!dichtbij && { year: "numeric" }) });
}

/** Het regeltje op het plaatsnaambord. */
function werkHemelBij() {
  const nu = beeld.klok();
  const straks = kalender(nu);
  $("knop-sterren").hidden = !straks.length;
  if (!straks.length) return;
  const vannacht = straks.filter((e) => e.op - nu < 30 * 3600000);
  const e = vannacht.find((q) => q.groot) || straks[0];
  const bezig = Math.abs(e.op - nu) < 40 * 60000;
  $("knop-sterren").textContent = `${bezig ? "Nu" : wanneerHemel(e.op, nu)}: ${e.kort}`;
}

function openSterren(alles = false) {
  sluitKaartje();
  const nu = beeld.klok();
  const lijst = kalender(nu);
  const tonen = alles === true ? lijst : lijst.slice(0, EERST);
  $("sterren-plek").textContent = plekNu().naam;
  $("sterren-lijst").replaceChildren(
    ...tonen.map((e) => {
      const rij = document.createElement("li");
      const knop = document.createElement("button");
      knop.type = "button";
      const titel = document.createElement("strong");
      titel.textContent = e.titel;
      const tijd = document.createElement("time");
      tijd.dateTime = e.op.toISOString();
      tijd.textContent = `${wanneerHemel(e.op, nu)} ${klokTijd(e.precies || e.op)}`;
      const tekst = document.createElement("p");
      tekst.textContent = e.tekst + (e.op - nu < 12 * 3600000 && !verzet.soort && beeld.weer.wolken > 0.8 ? " Alleen is het nu bewolkt." : "");
      knop.append(titel, tijd, tekst);
      knop.addEventListener("click", () => bekijkHemel(e));
      rij.append(knop);
      return rij;
    }),
  );
  $("sterren-meer").hidden = tonen.length === lijst.length;
  if (alles !== true) openBlad("sterren");
}

/** Zet het dorp op dat moment, met een heldere lucht. */
function bekijkHemel(e) {
  sluitBladen();
  Object.assign(verzet, { soort: "helder", dag: new Date(e.op.getFullYear(), e.op.getMonth(), e.op.getDate()), minuten: e.op.getHours() * 60 + e.op.getMinutes() });
  pasVerzetToe(true, true);
  toonKaartje({ id: "hemel", info: { titel: e.titel, tekst: e.tekst } });
}

async function rekenSterrenUit() {
  try {
    await laadSterren(new Date());
    werkHemelBij();
  } catch (fout) {
    console.warn("Sterrenkalender lukte niet", fout);
  }
}

// ---------------------------------------------------------------------------
// Een ander gebouw kiezen bij een plan
// ---------------------------------------------------------------------------

function openGebouwen() {
  const { info } = gekozen;
  const naam = gekozen.id.startsWith("bouw-") ? info.titel.replace("Hier komt: ", "") : info.titel;
  $("gebouwen-uitleg").textContent = `Voor ${naam}.`;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const voorbeeldhuis = G.huisVoor(`plek-${info.plek}`);
  const alle = [
    ...Object.entries(PLEKGEBOUWEN),
    ["huis", { naam: "Gewoon huis", breed: voorbeeldhuis.breed, hoog: G.huisHoogte(voorbeeldhuis), teken: (p) => G.huis(p, voorbeeldhuis) }],
  ];
  // Eerst de grote reizen, dan de rest
  const groot = alle.filter(([, g]) => g.groot);
  const klein = alle.filter(([, g]) => !g.groot);
  const kopje = (tekst) => {
    const h3 = document.createElement("h3");
    h3.textContent = tekst;
    return h3;
  };
  const kaarten = (lijst) =>
    lijst.map(([sleutel, gebouw]) => {
      const knop = document.createElement("button");
      knop.type = "button";
      knop.setAttribute("aria-pressed", String(info.gebouw === sleutel));
      const teken = (p) => {
        gebouw.teken(p, naam);
        gebouw.schets?.(p);
      };
      const tekst = document.createElement("span");
      tekst.textContent = gebouw.naam;
      knop.append(maakVel(gebouw.breed, gebouw.hoog, teken, { onder: 3, res: (96 / (gebouw.hoog + 12)) * dpr }).basis, tekst);
      knop.addEventListener("click", () => {
        sluitBladen();
        sluitKaartje();
        opgeslagen(setDoc(doc(db, "plannen", info.plek), { gebouw: sleutel }, { merge: true })).then(
          () => meld(`${gebouw.naam}, komt voor elkaar.`),
          () => meld("Opslaan lukte niet. Check je internet."),
        );
      });
      return knop;
    });
  $("gebouwen-raster").replaceChildren(kopje("Groot"), ...kaarten(groot), kopje("Gewoon formaat"), ...kaarten(klein));
  openBlad("gebouwen");
}

// ---------------------------------------------------------------------------
// Dingen die je vaker doet, zoals tanken: elke keer telt, en het gebouw groeit mee
// ---------------------------------------------------------------------------

const dagVan = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function openKeren() {
  $("keren-datum").value = $("keren-datum").max = dagVan(Date.now());
  tekenKeren();
  openBlad("keren");
}

function tekenKeren() {
  const { titel, herhaal } = gekozen.info;
  const { keren, van, tot, wordt, knop } = herhaal;
  $("keren-titel").textContent = titel;
  $("keren-erbij").textContent = knop;
  $("keren-stand").textContent = tot ? `${keren.length} van de ${tot} keer. Daarna wordt het ${wordt}.` : `${keren.length} keer. Groter dan dit wordt het niet.`;
  $("keren-balk").hidden = !tot;
  $("keren-balk").style.setProperty("--deel", tot ? (keren.length - van + 1) / (tot - van + 1) : 1);
  $("keren-lijst").replaceChildren(
    ...keren.toReversed().map((keer) => {
      const regel = document.createElement("li");
      const weg = document.createElement("button");
      weg.type = "button";
      weg.textContent = "Weghalen";
      weg.setAttribute("aria-label", `${datumTekst(keer)} weghalen`);
      weg.hidden = keren.length === 1; // de eerste keer hoort bij het plan zelf
      weg.addEventListener("click", () => schrijfKeren(keren.filter((k) => k !== keer), arrayRemove(keer)));
      regel.append(datumTekst(keer), weg);
      return regel;
    }),
  );
}

function keerErbij() {
  const { keren } = gekozen.info.herhaal;
  const dag = $("keren-datum").value || dagVan(Date.now());
  // Vandaag krijgt het uur van nu, een eerdere dag het midden van die dag
  let keer = dag >= dagVan(Date.now()) ? Date.now() : new Date(`${dag}T12:00:00`).getTime();
  while (keren.includes(keer)) keer += 60000; // twee keer op een dag mag
  $("keren-datum").value = dagVan(Date.now());
  schrijfKeren([...keren, keer], arrayUnion(...keren, keer));
}

/** Beide telefoons kunnen tegelijk iets toevoegen; daarom gaat alleen de wijziging naar de database. */
function schrijfKeren(straks, wijziging) {
  const { info } = gekozen;
  const naam = info.titel;
  const { trappen } = PLEKGEBOUWEN[info.gebouw];
  const trap = (aantal) => trappen.findLast(({ vanaf }) => aantal >= vanaf);
  const wordt = straks.length > info.herhaal.keren.length && trap(straks.length) !== trap(info.herhaal.keren.length) ? trap(straks.length).wordt : "";
  if (wordt) sluitBladen(), sluitKaartje(); // dan zie je het groeien
  opgeslagen(setDoc(doc(db, "plannen", info.plek), { keren: wijziging }, { merge: true })).then(
    () => wordt && meld(`${naam}: het is nu ${wordt}.`),
    () => meld("Opslaan lukte niet. Check je internet."),
  );
}

// ---------------------------------------------------------------------------
// Sneeuwpop maken
//
// De pop staat op dit apparaat, en ook in de database zodat jullie hem allebei zien. Mag dat niet van
// de regels (zie firestore.rules, "dorp"), dan blijft hij gewoon alleen op dit apparaat staan.
// ---------------------------------------------------------------------------

const POP = "dorp-sneeuwpop";
const SMELT = 36 * 3600000; // zo lang doet hij erover als het dooit
const popPlek = () => doc(db, "dorp", "sneeuwpop");
let ik = "";
let veld = null;

function popHier() {
  try {
    return JSON.parse(localStorage.getItem(POP) || "null");
  } catch {
    return null;
  }
}

function bewaarHier(pop) {
  try {
    if (pop) localStorage.setItem(POP, JSON.stringify(pop));
    else localStorage.removeItem(POP);
  } catch {}
}

/** De pop met hoe ver hij gesmolten is, of null als er geen (meer) staat. */
function popNu() {
  const pop = popHier();
  if (!pop?.ballen?.length) return null;
  const smelt = beeld.weer.sneeuwdek > 0.15 ? 0 : klem((Date.now() - Math.max(pop.koud || 0, pop.gemaakt)) / SMELT);
  return smelt < 1 ? { ...pop, smelt } : null;
}

const ligtSneeuw = () => beeld.weer.sneeuwdek > 0.25 || beeld.weer.sneeuw > 0.3;

let popGetekend = "";
/** Bij ander weer: mag je bouwen, en is de pop al aan het smelten? */
function werkPopBij() {
  $("knop-sneeuwpop").hidden = !ligtSneeuw();
  const pop = popHier();
  if (pop && !verzet.soort && (beeld.weer.sneeuwdek > 0.15 || beeld.weer.temp <= 0)) bewaarHier({ ...pop, koud: Date.now() });
  const nu = popNu();
  const sleutel = nu ? `${nu.gemaakt}|${Math.round(nu.smelt * 20)}` : "";
  if (sleutel !== popGetekend) {
    popGetekend = sleutel;
    if (begonnen) bouwStraks(0);
  }
}

function tekenSpullen(aan, mag) {
  $("sneeuw-spullen").replaceChildren(
    ...Object.entries(SPULLEN).map(([naam, wat]) => {
      const knop = keuzeKnop(wat.naam, "", !!aan[naam], () => tekenSpullen(veld.zetAan(naam), true));
      knop.disabled = !mag;
      return knop;
    }),
  );
}

function openSneeuw() {
  sluitBladen();
  sluitKaartje();
  $("sneeuwveld").hidden = false;
  const uitleg = (n) => {
    $("sneeuw-uitleg").textContent =
      n >= 2 ? "Trek hem wat aan. Zit het scheef? Dan sleep je het goed."
      : n ? "Mooi. Rol er nog een, en til die op de eerste."
      : "Rol met je vinger door de sneeuw, dan groeit de bal.";
    $("sneeuw-klaar").disabled = n < 2;
    tekenSpullen(veld?.aan() || {}, n >= 2);
  };
  veld = maakSneeuwveld($("sneeuw-doek"), { nacht: () => beeld.licht?.nacht || 0, verandert: uitleg, rustig: rustig.matches });
  uitleg(0);
}

function sluitSneeuw() {
  veld?.stop();
  veld = null;
  $("sneeuwveld").hidden = true;
}

function zetPopInDorp() {
  const pop = veld?.pop();
  if (!pop) return;
  const nieuw = { ...pop, gemaakt: Date.now(), door: ik };
  bewaarHier(nieuw);
  setDoc(popPlek(), nieuw).catch(() => {});
  sluitSneeuw();
  popGetekend = "";
  werkPopBij();
  herbouw();
  gaNaar("sneeuwpop");
}

function haalPopWeg() {
  bewaarHier(null);
  setDoc(popPlek(), { ballen: [], gemaakt: Date.now(), door: ik }).catch(() => {});
  sluitKaartje();
  werkPopBij();
}

// ---------------------------------------------------------------------------
// Spelletjes
// ---------------------------------------------------------------------------

// Achter welk kaartje zit welk spelletje
const SPELLETJES = {
  tosti: { spel: "tosti", knop: "Tosti bakken" },
  auto: { spel: "kofferbak", knop: "Kofferbak inladen" },
  super: { spel: "slagveld", knop: "Naar het slagveld" },
};
const spelstand = { jij: {}, ander: null, naamAnder: "" };
let spelOpen = null;
let spelGelezen = false; // pas naar de database schrijven als we weten wat er al in staat

const spelPlek = (email) => doc(db, "dorp", `spel-${naamVan(email).toLowerCase()}`);
const spelSleutel = () => `dorp-spelletjes-${naamVan(ik).toLowerCase()}`;

/** Van twee standen de beste. Bij de kofferbak telt per dag de eerste keer. */
function besteStand(hier, daar) {
  return {
    ...hier,
    tosti: Math.max(hier.tosti || 0, daar.tosti || 0),
    slagveld: Math.max(hier.slagveld || 0, daar.slagveld || 0),
    kofferbak: { ...hier.kofferbak, ...daar.kofferbak },
  };
}

function schrijfSpelstand() {
  if (!spelGelezen) return;
  const { tosti = 0, slagveld = 0, kofferbak = {} } = spelstand.jij;
  setDoc(spelPlek(ik), { tosti, slagveld, kofferbak, door: ik }).catch(() => {});
}

function bewaarSpel(nieuw) {
  Object.assign(spelstand.jij, nieuw);
  try {
    localStorage.setItem(spelSleutel(), JSON.stringify(spelstand.jij));
  } catch {}
  // Een half ingeladen kofferbak blijft op dit apparaat
  if (Object.keys(nieuw).some((k) => k !== "bezig")) schrijfSpelstand();
}

function volgSpelstand() {
  spelGelezen = false;
  try {
    spelstand.jij = JSON.parse(localStorage.getItem(spelSleutel()) || "{}") || {};
  } catch {
    spelstand.jij = {};
  }
  const ander = GEBRUIKERS.find((g) => g.email.toLowerCase() !== ik.toLowerCase());
  spelstand.naamAnder = ander?.naam || "";
  spelstand.ander = null;
  stopLuisteren.push(
    onSnapshot(
      spelPlek(ik),
      (snapshot) => {
        const daar = snapshot.data() || {};
        const eerste = !spelGelezen;
        spelGelezen = true;
        Object.assign(spelstand.jij, besteStand(spelstand.jij, daar));
        const { tosti, slagveld, kofferbak } = spelstand.jij;
        const meer = tosti > (daar.tosti || 0) || slagveld > (daar.slagveld || 0) || Object.keys(kofferbak).some((d) => !daar.kofferbak?.[d]);
        if (eerste && meer) schrijfSpelstand();
      },
      () => {},
    ),
  );
  if (ander) stopLuisteren.push(onSnapshot(spelPlek(ander.email), (snapshot) => (spelstand.ander = snapshot.data() || null), () => {}));
}

async function speel(naam) {
  if (spelOpen) return;
  spelOpen = true;
  sluitKaartje();
  sluitBladen();
  await openSpel(naam, {
    scores: spelstand,
    bewaar: bewaarSpel,
    rustig: rustig.matches,
    dicht: () => {
      spelOpen = null;
      $("doek").focus({ preventScroll: true });
    },
  });
}

// ---------------------------------------------------------------------------
// Bladen en meldingen
// ---------------------------------------------------------------------------

function openBlad(naam) {
  $(naam).hidden = false;
  $(naam).scrollTop = 0;
  if ($(`${naam}-achtergrond`)) $(`${naam}-achtergrond`).hidden = false;
}

function sluitBladen() {
  for (const naam of ["plattegrond", "terrein", "nieuws", "poets", "verzet", "gebouwen", "keren", "sterren"]) {
    $(naam).hidden = true;
    if ($(`${naam}-achtergrond`)) $(`${naam}-achtergrond`).hidden = true;
  }
  poetsbeurt = null;
}

let meldingTimer;
function meld(tekst, ms = 3600) {
  $("melding").textContent = tekst;
  $("melding").hidden = false;
  clearTimeout(meldingTimer);
  meldingTimer = setTimeout(() => ($("melding").hidden = true), ms);
}

// ---------------------------------------------------------------------------
// Opstarten
// ---------------------------------------------------------------------------

koppelDoek();
beeld.knopKlaar = alGedrukt();
$("weer-plek").textContent = plekNu().naam;
$("knop-verzet").addEventListener("click", () => {
  if (!$("verzet").hidden) return sluitBladen();
  sluitKaartje();
  tekenVerzet();
  openBlad("verzet");
});
$("naar-nu").addEventListener("click", naarNu);
$("v-uur").addEventListener("input", () => {
  verzet.minuten = Number($("v-uur").value);
  $("v-uur-tekst").textContent = klokTekst(verzet.minuten);
  $("naar-nu").hidden = false;
});
$("v-datum").addEventListener("change", () => {
  const [j, m, d] = $("v-datum").value.split("-").map(Number);
  if (!d) return;
  verzet.dag = new Date(j, m - 1, d);
  pasVerzetToe(false, true);
});
$("v-zoek").addEventListener("submit", zoek);
$("kaartje-gebouw").addEventListener("click", openGebouwen);
$("kaartje-keer").addEventListener("click", openKeren);
$("keren-erbij").addEventListener("click", keerErbij);
$("kaartje-dicht").addEventListener("click", sluitKaartje);
$("kaartje-poets").addEventListener("click", openPoets);
$("kaartje-pop").addEventListener("click", haalPopWeg);
$("kaartje-spel").addEventListener("click", () => SPELLETJES[gekozen?.id] && speel(SPELLETJES[gekozen.id].spel));
$("knop-sneeuwpop").addEventListener("click", openSneeuw);
$("sneeuw-klaar").addEventListener("click", zetPopInDorp);
$("sneeuw-opnieuw").addEventListener("click", () => veld?.opnieuw());
$("sneeuw-stop").addEventListener("click", sluitSneeuw);
$("kaartje-lampen").addEventListener("click", klapLampen);
$("kaartje-ander").addEventListener("click", () => gekozen && toonKaartje(gekozen));
$("knop-kaart").addEventListener("click", openPlattegrond);
$("knop-nieuws").addEventListener("click", () => {
  sluitBladen();
  sluitKaartje();
  openBlad("nieuws");
});
$("knop-sterren").addEventListener("click", () => {
  sluitBladen();
  openSterren();
});
$("sterren-meer").addEventListener("click", () => openSterren(true));
$("terugspelen").addEventListener("click", begin);
$("poets-doek").addEventListener("pointerdown", (e) => {
  $("poets-doek").setPointerCapture(e.pointerId);
  veeg(e);
});
$("poets-doek").addEventListener("pointermove", veeg);
$("poets-doek").addEventListener("pointerup", kijkOfSchoon);
$("poets-doek").addEventListener("pointercancel", kijkOfSchoon);
$("poets-klaar").addEventListener("click", () => (poetsbeurt?.klaar ? sluitBladen() : maakSchoon("Dat is dan één frikandelbroodje.")));
for (const knop of document.querySelectorAll(".blad [data-sluit], .achtergrond")) knop.addEventListener("click", sluitBladen);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (krantblad?.krantOpen()) return krantblad.sluitKrant();
  if (loketblad?.loketOpen()) return loketblad.sluitLoket();
  if (kijkerblad?.kijkerOpen()) return kijkerblad.sluitKijker();
  if (zwengelblad?.werkplaatsOpen()) return zwengelblad.sluitWerkplaats();
  if (notenblad?.notenbankOpen()) return notenblad.sluitNotenbank();
  if (terugspelen) stopTerugspelen();
  if (veld) sluitSneeuw();
  sluitBladen();
  sluitKaartje();
});
window.addEventListener("resize", () => {
  beeld.meet();
  houdBinnen();
});
// De borden zijn getekend met het echte lettertype, dus even opnieuw zodra dat binnen is
document.fonts?.load("700 12px Overpass").then(() => beeld.vergeetVellen());

let stopLuisteren = [];

bijInlogWijziging((gebruiker) => {
  stopLuisteren.forEach((stop) => stop());
  stopLuisteren = [];

  if (!gebruiker) {
    // Inloggen gebeurt op de startpagina
    location.replace("../");
    return;
  }

  $("dorp").hidden = false;
  ik = gebruiker.email;
  werkWeerBij();
  volgSpelstand();
  if (ZWENGELWERK_OPEN) kastjes = volgKastjes(ik, (stand) => {
    kastjesStand = stand;
    zwengelblad?.werkStandBij();
    setTimeout(werkEtalageBij, begonnen ? 0 : 1200);
  });
  if (kastjes) stopLuisteren.push(kastjes.stop);
  noten = volgNotenbank(ik, (stand, lukt) => {
    [notenStand, notenLukt] = [stand, lukt];
    notenblad?.werkNotenbankBij();
  });
  stopLuisteren.push(noten.stop);
  stopLuisteren.push(
    volgVondsten(ik, (nieuw, lukt) => {
      const anders = JSON.stringify(nieuw) !== JSON.stringify(vondsten);
      [vondsten, loketLukt, loketBinnen] = [nieuw, lukt, true];
      if (anders && begonnen) bouwStraks(60);
      kijkOfJeIetsBrengt();
    }),
    onSnapshot(
      popPlek(),
      (snapshot) => {
        const pop = snapshot.data();
        // De nieuwste wint, ook als die op het andere apparaat gemaakt is
        if (!pop || pop.gemaakt <= (popHier()?.gemaakt || 0)) return;
        bewaarHier(pop.ballen?.length ? pop : null);
        werkPopBij();
      },
      () => {},
    ),
  );
  const weerTimer = setInterval(werkWeerBij, 20 * 60 * 1000);
  // Een bouwplaats telt af en een boom groeit, ook als er niks verandert in de database
  const uurTimer = setInterval(herbouw, 60 * 60 * 1000);
  // Het dorp gaat voor; de sterren mogen even later
  const sterrenStart = setTimeout(rekenSterrenUit, 1800);
  const licht = () => haalNoorderlicht().then(werkHemelBij, () => {});
  licht();
  const lichtTimer = setInterval(licht, 2 * 60 * 60 * 1000);
  const hemelTimer = setInterval(werkHemelBij, 60 * 1000);
  stopLuisteren.push(() => [weerTimer, uurTimer, lichtTimer, hemelTimer, sterrenStart].forEach(clearInterval));

  for (const [collectie, naam] of Object.entries(COLLECTIES)) {
    stopLuisteren.push(
      onSnapshot(
        collection(db, collectie),
        (snapshot) => {
          const rijen = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          gegevens[naam] = naam === "weken" ? Object.fromEntries(rijen.map((r) => [r.id, r])) : rijen;
          // Even wachten tot alles er is, zodat het dorp in één keer opklapt
          const compleet = Object.keys(gegevens).length === Object.keys(COLLECTIES).length;
          bouwStraks(begonnen ? 60 : compleet ? 0 : 1600);
        },
        () => {
          gegevens[naam] ??= naam === "weken" ? {} : [];
          bouwStraks(1200);
        },
      ),
    );
  }
});

requestAnimationFrame(beeldje);
