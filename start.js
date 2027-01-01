// Startpagina: inloggen, de gegevens ophalen en het beginscherm laten zien.
//
// Er zijn twee beginschermen: de garage (beginscherm/garage.js) en de oude versie met tegels (beginscherm/tegels.js).
// Welke je ziet kies je zelf, achter het vraagteken bij "Zelf kiezen" (beginscherm/kiezen.js). Ze werken hetzelfde:
//   teken(vak, delen)          alles tekenen
//   zet.klussen(...), zet.kaart(...)   de gegevens erin zetten
//   bolletje(aantal), nieuwsZin(...)   hoe je ziet dat er iets nieuws is

import {
  collection,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan, GEBRUIKERS } from "./gedeeld/firebase.js";
import { koppelInlogformulier, bijInlogWijziging, uitloggen } from "./gedeeld/inloggen.js";
import { laatstBezocht, tijdVan, laatsteReactieVan } from "./gedeeld/nieuw.js?v=202612202330";
import { volgLijstjes } from "./gedeeld/lijstjes.js?v=3";
import { magZien } from "./gedeeld/proef.js?v=4";
import { maakDorpTegel } from "./dorp/tegel.js?v=37";
import * as garage from "./beginscherm/garage.js?v=9";
import * as tegels from "./beginscherm/tegels.js?v=13";
import { ONDERDELEN } from "./beginscherm/onderdelen.js?v=2";
import { bewaarTegels, openKiezen, volgKeuze } from "./beginscherm/kiezen.js?v=4";
import { wijzerSvg, zetWijzer } from "./beginscherm/wijzer.js?v=1";

const $ = (id) => document.getElementById(id);

/** "2026-W51" voor de week van vandaag (zelfde berekening als op de kippagina). */
function huidigeWeekId() {
  const d = new Date();
  const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dag = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dag);
  const jaarBegin = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const nummer = Math.ceil(((utc - jaarBegin) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(nummer).padStart(2, "0")}`;
}

// ---------------------------------------------------------------------------
// Het beginscherm: de garage of de oude versie
// ---------------------------------------------------------------------------

const vak = $("startpagina");

/** Deze blijven bestaan als je van beginscherm wisselt, ze krijgen alleen een andere plek. */
const delen = { groet: $("begroeting"), nieuws: $("nieuws"), doek: $("dorp-doek"), weer: $("dorp-weer"), onderdelen: [] };
const instellingen = $("instellingen");
const laatste = {}; // onderdeel-id → wat er voor het laatst binnenkwam, voor als je wisselt
let scherm = null;

/** `keuze` komt uit kiezen.js: welke versie, en hoe elk onderdeel van de garage eruitziet. */
function toonScherm(keuze) {
  const inGarage = keuze.versie !== "oud";
  const nieuw = inGarage ? garage : tegels;
  if (scherm !== nieuw) {
    tegels.stopIndelen();
    scherm = nieuw;
    vak.className = inGarage ? "garage" : "oud";
    scherm.teken(vak, delen);
    // Kleuren en uitloggen staan in de garage achter het vraagteken, en anders onderaan
    (inGarage ? $("uitleg") : vak).append(instellingen);
    $("weergave-label").textContent = inGarage ? "Kleuren van de andere pagina's" : "Weergave";
    $("vraagteken")?.addEventListener("click", openUitleg);
    for (const [id, gegevens] of Object.entries(laatste)) scherm.zet[id](...gegevens);
    werkNieuwBij();
  }
  scherm.stelIn(vak, keuze);
  document.documentElement.classList.toggle("in-garage", inGarage);
  vak.hidden = false;
  kleurBalk(inGarage);
}

/** Geeft de gegevens van een onderdeel door aan het beginscherm. */
function zet(id, ...gegevens) {
  laatste[id] = gegevens;
  scherm?.zet[id](...gegevens);
}

// ---------------------------------------------------------------------------
// "Nieuw": heeft de ander iets gedaan sinds je er voor het laatst was?
// ---------------------------------------------------------------------------

const nieuwsteTijd = (tijden) => Math.max(0, ...tijden.map(tijdVan));
const actiesVanAnder = {}; // onderdeel-id → tijden (ms) van wat de ander daar deed
let anderEmail = "";
let wieErIs = ""; // logt er iemand anders in, dan begint het beginscherm opnieuw
let ligtErEenEi = false;

function werkNieuwBij(id, tijden) {
  if (id) actiesVanAnder[id] = tijden;
  if (!scherm) return;
  document.querySelectorAll("[data-nieuw]").forEach((stip) => {
    const onderdeel = stip.dataset.nieuw;
    const bezocht = laatstBezocht(onderdeel);
    // Nog nooit geweest op dit apparaat? Dan niet meteen alles als nieuw tonen.
    const aantal = bezocht ? (actiesVanAnder[onderdeel] || []).filter((t) => t > bezocht).length : 0;
    stip.hidden = !aantal;
    stip.textContent = scherm.bolletje(aantal);
  });
  schrijfNieuws();
}

/** Waar de ander mee bezig is geweest. */
function schrijfNieuws() {
  const wat = [...document.querySelectorAll("[data-nieuw]:not([hidden])")]
    .map((stip) => ONDERDELEN.find((o) => o.id === stip.dataset.nieuw))
    .filter(Boolean);
  delen.nieuws.innerHTML = scherm.nieuwsZin(naamVan(anderEmail), wat, ligtErEenEi);
}

// Terug naar de startpagina (ook via de terugknop): opnieuw kijken
window.addEventListener("pageshow", () => werkNieuwBij());
document.addEventListener("visibilitychange", () => !document.hidden && werkNieuwBij());

/** Per onderdeel: welke dingen heeft de ander toegevoegd of aangepast, en wanneer voor het laatst? */
const ACTIES_VAN_ANDER = {
  klussen: (klussen) =>
    klussen.map((k) =>
      nieuwsteTijd([
        k.klaarDoor === anderEmail ? k.klaarOp : 0,
        k.gewijzigdDoor === anderEmail ? k.gewijzigdOp : 0,
      ]),
    ),
  kaart: (plekken) => plekken.filter((p) => p.door === anderEmail).map((p) => tijdVan(p.gewijzigd)),
  bord: (briefjes) =>
    briefjes.map((b) =>
      nieuwsteTijd([
        b.door === anderEmail ? Math.min(b.gemaakt || 0, b.zichtbaarVanaf || b.gemaakt || 0) : 0,
        // een tijdcapsule telt pas als nieuw wanneer hij opengaat
        b.door === anderEmail && b.opentOp && b.opentOp <= Date.now() ? b.opentOp : 0,
        laatsteReactieVan(b, anderEmail),
        b.antwoorden?.[anderEmail]?.op,
      ]),
    ),
  kip: (weken) => {
    const ander = anderEmail.split("@")[0];
    return Object.values(weken).map((w) =>
      nieuwsteTijd([
        w.geopend?.[ander],
        w.antwoorden?.[ander]?.op,
        ...Object.values(w.antwoorden || {}).map((a) => laatsteReactieVan(a, anderEmail)),
      ]),
    );
  },
  // Eén keer per lijstje, hoeveel er ook op veranderd is
  lijstjes: (lijsten) =>
    lijsten.map((l) =>
      nieuwsteTijd([
        l.door === anderEmail ? l.op : 0,
        ...l.dingen.flatMap((d) => [d.door === anderEmail ? d.op : 0, d.klaarDoor === anderEmail ? d.klaarOp : 0]),
      ]),
    ),
  logboek: (tankbeurten) =>
    tankbeurten.filter((t) => t.door === anderEmail).map((t) => tijdVan(t.gemaakt)),
  quotes: (quotes) =>
    quotes.map((q) =>
      nieuwsteTijd([q.door === anderEmail ? q.gemaakt : 0, laatsteReactieVan(q, anderEmail)]),
    ),
};

// ---------------------------------------------------------------------------
// Weergave: automatisch (volgt je telefoon), licht of donker. Geldt voor alle pagina's.
// ---------------------------------------------------------------------------

function koppelWeergave() {
  const knoppen = document.querySelectorAll("#weergave button");
  const markeer = () =>
    knoppen.forEach((k) =>
      k.setAttribute("aria-pressed", String(k.dataset.keuze === window.safespaceThema.keuze())),
    );
  knoppen.forEach((knop) =>
    knop.addEventListener("click", () => {
      window.safespaceThema.kies(knop.dataset.keuze);
      markeer();
    }),
  );
  markeer();
}

// ---------------------------------------------------------------------------
// Het vraagteken: uitleg, zelf kiezen, weergave en uitloggen
// ---------------------------------------------------------------------------

function openUitleg() {
  $("uitleg").showModal();
  $("uitleg").scrollTop = 0;
}

function koppelUitleg() {
  const blad = $("uitleg");
  $("uitleg-sluit").addEventListener("click", () => blad.close());
  blad.addEventListener("click", (e) => e.target === blad && blad.close()); // naast het blad getikt
  document.querySelectorAll("[data-kiezen]").forEach((knop) =>
    knop.addEventListener("click", () => {
      blad.close();
      openKiezen();
    }),
  );
}

$("deel-in").addEventListener("click", () => tegels.deelIn(bewaarTegels));

/** In de garage is de balk bovenin je telefoon altijd donker. */
function kleurBalk(donker) {
  const meta = document.querySelector('meta[name="theme-color"]');
  meta.dataset.licht = donker ? "#120e0c" : "#f1f0ed";
  meta.dataset.donker = donker ? "#120e0c" : "#141312";
  window.safespaceThema.kies(window.safespaceThema.keuze());
}

// ---------------------------------------------------------------------------
// Opstarten
// ---------------------------------------------------------------------------

koppelWeergave();
koppelUitleg();
const dorp = maakDorpTegel(delen.doek, { naamVan, weerRegel: delen.weer });
/** Geeft het dorp in het raam door wat er in een collectie staat. */
const naarDorp = (naam, snapshot) =>
  dorp.zet(
    naam,
    snapshot.docs.map((d) => ({ id: d.id, ...d.data() })),
  );
$("inlog-wijzer").innerHTML = wijzerSvg("inlog");
$("inlog-procent").textContent = "";
koppelInlogformulier($("inloggen"));

// De wijzer op de inlogpagina zwaait even uit, net als bij de klusjeslijst
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setTimeout(() => zetWijzer("inlog", 1), 300);
  setTimeout(() => zetWijzer("inlog", 0.35), 1300);
}
$("uitloggen").addEventListener("click", () => {
  $("uitleg").close();
  uitloggen();
});

/** Lukt het lezen niet, dan blijft het beginscherm gewoon werken als menu. */
const geenToegang = (fout) => console.warn("Geen gegevens:", fout?.code || fout);

let stopLuisteren = [];

bijInlogWijziging((gebruiker) => {
  stopLuisteren.forEach((stop) => stop());
  stopLuisteren = [];

  const ingelogd = Boolean(gebruiker);
  $("inlogscherm").hidden = ingelogd;
  if (!ingelogd) {
    tegels.stopIndelen();
    vak.hidden = true;
    document.documentElement.classList.remove("in-garage");
    kleurBalk(false);
    return;
  }
  delen.groet.textContent = `Hoi ${naamVan(gebruiker.email)}`;
  const ikEmail = String(gebruiker.email || "").toLowerCase();
  anderEmail = (
    GEBRUIKERS.find((g) => g.email.toLowerCase() !== ikEmail)?.email || ""
  ).toLowerCase();
  const ik = ikEmail.split("@")[0];
  if (wieErIs !== ikEmail) {
    wieErIs = ikEmail;
    scherm = null;
    for (const oud of [laatste, actiesVanAnder]) for (const id of Object.keys(oud)) delete oud[id];
    delen.onderdelen = ONDERDELEN.filter((o) => magZien(o.id, ikEmail)); // iets wat nog getest wordt ziet niet iedereen
    for (const regel of document.querySelectorAll("[data-proef]")) regel.hidden = !magZien(regel.dataset.proef, ikEmail);
  }

  const lijstjes = [];
  if (magZien("lijstjes", ikEmail)) {
    const kast = volgLijstjes(ikEmail, ({ lijsten }) => {
      zet("lijstjes", lijsten, (id, ding, ja) => kast.vink(id, ding, ja)); // in de garage vink je meteen af
      werkNieuwBij("lijstjes", ACTIES_VAN_ANDER.lijstjes(lijsten));
    });
    lijstjes.push(kast.stop);
  }

  stopLuisteren.push(
    volgKeuze(ik, toonScherm),
    ...lijstjes,
    onSnapshot(
      collection(db, "klussen"),
      (snapshot) => {
        const klussen = snapshot.docs.map((doc) => doc.data());
        naarDorp("klussen", snapshot);
        zet("klussen", klussen);
        werkNieuwBij("klussen", ACTIES_VAN_ANDER.klussen(klussen));
      },
      geenToegang,
    ),
    onSnapshot(
      collection(db, "plannen"),
      (snapshot) => {
        const plekken = snapshot.docs.map((doc) => doc.data());
        naarDorp("plekken", snapshot);
        zet("kaart", plekken);
        werkNieuwBij("kaart", ACTIES_VAN_ANDER.kaart(plekken));
      },
      geenToegang,
    ),
    onSnapshot(
      collection(db, "orakel"),
      (snapshot) => {
        const weken = Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data()]));
        naarDorp("weken", snapshot);
        const dezeWeek = weken[huidigeWeekId()] || {};
        ligtErEenEi = !dezeWeek.geopend?.[ik];
        zet("kip", weken, ik, dezeWeek);
        werkNieuwBij("kip", ACTIES_VAN_ANDER.kip(weken));
      },
      geenToegang,
    ),
    onSnapshot(
      collection(db, "quotes"),
      (snapshot) => {
        const quotes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        naarDorp("quotes", snapshot);
        zet("quotes", quotes);
        werkNieuwBij("quotes", ACTIES_VAN_ANDER.quotes(quotes));
      },
      geenToegang,
    ),
    onSnapshot(
      collection(db, "tankbeurten"),
      (snapshot) => {
        const tankbeurten = snapshot.docs.map((d) => d.data());
        naarDorp("tankbeurten", snapshot);
        zet("logboek", tankbeurten);
        werkNieuwBij("logboek", ACTIES_VAN_ANDER.logboek(tankbeurten));
      },
      geenToegang,
    ),
    onSnapshot(
      collection(db, "briefjes"),
      (snapshot) => {
        const briefjes = snapshot.docs.map((doc) => doc.data());
        naarDorp("briefjes", snapshot);
        zet("bord", briefjes);
        werkNieuwBij("bord", ACTIES_VAN_ANDER.bord(briefjes));
      },
      geenToegang,
    ),
  );
});
