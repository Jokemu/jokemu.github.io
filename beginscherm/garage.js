// De garage: het beginscherm. Je zit in de 924 en kijkt de garage in.
//
// Alles wat er hangt of staat is een onderdeel van de site. Dit bestand tekent de garage en zet de gegevens erin;
// start.js haalt die gegevens op. Kleuren en plekken staan in garage.css. Wat er plat, een beetje of echt 3D is kiest
// iedereen zelf (kiezen.js), hoe dat eruitziet staat in diepte.css.

import { EILAND, kleineRoute, vloeiendeLijn, veiligeTekst } from "../gedeeld/kaart.js?v=202612262210";
import { berekenVerbruik, eenOp, euro } from "../gedeeld/verbruik.js?v=202612211200";
import { kipSvg } from "../kip/tekeningen.js?v=202612230900";
import { tegelStijl, tegelSvg } from "../quotes/tegel.js?v=11";
import { zonNu } from "../dorp/lucht.js?v=3";
import { maakGlas } from "../gedeeld/glas.js?v=1";
import { opBeginscherm } from "../gedeeld/lijstjes.js?v=3";
import { isDonker, kleurVan, magneet } from "../lijstjes/platen.js?v=1";
import { haalBriefjeWeg, openBriefje, werkBriefjeBij } from "./briefje.js?v=1";

const $ = (id) => document.getElementById(id);
const METERS = ["Comfort", "Nodig", "Esthetisch"]; // van links naar rechts

// ---------------------------------------------------------------------------
// Tekeningen
// ---------------------------------------------------------------------------

const punt = (r, graden) => {
  const hoek = (graden * Math.PI) / 180;
  return [100 + r * Math.cos(hoek), 100 + r * Math.sin(hoek)].map((n) => n.toFixed(1));
};

/** Welke getallen er op de schaal staan: 0, 5, 10… en altijd het laatste. */
function schaal(totaal) {
  const stap = totaal <= 6 ? 1 : totaal <= 12 ? 2 : totaal <= 30 ? 5 : 10;
  const getallen = [];
  for (let n = 0; n <= totaal; n += stap) getallen.push(n);
  if (getallen.at(-1) !== totaal) {
    if (totaal - getallen.at(-1) < stap * 0.7) getallen.pop();
    getallen.push(totaal);
  }
  return getallen;
}

/**
 * Een meter zoals in de 924: de schaal loopt van 0 tot het aantal klussen, elk streepje is één klus.
 * De rode boog loopt mee met de naald, en streepjes die geweest zijn branden.
 */
function meter(klaar, totaal) {
  const n = Math.max(totaal, 1);
  const graden = (i) => 135 + (270 * i) / n;
  const getallen = schaal(n);
  let streepjes = "";
  for (let i = 0; i <= n; i++) {
    const groot = getallen.includes(i);
    streepjes += `<path class="${i <= klaar ? "op" : ""} ${groot ? "groot" : ""}" d="M${punt(groot ? 81 : 86, graden(i)).join(" ")}L${punt(95, graden(i)).join(" ")}" />`;
  }
  // Een getal dat precies onder de naald valt laten we weg, dat staat al groot onderin.
  const cijfers = getallen
    .filter((i) => Math.abs(graden(i) - graden(Math.min(klaar, n))) > 10)
    .map((i) => {
      const [x, y] = punt(54, graden(i));
      return `<text class="cijfer" x="${x}" y="${(+y + 7.5).toFixed(1)}">${i}</text>`;
    })
    .join("");
  return `
    <circle class="spoor" cx="100" cy="100" r="73" stroke-dasharray="${OMTREK} 999" />
    <circle class="boog" cx="100" cy="100" r="73" stroke-dasharray="${((OMTREK * Math.min(klaar, n)) / n).toFixed(1)} 999" />
    <g class="streepjes">${streepjes}</g>${cijfers}
    <text class="stand" x="100" y="163">${klaar}</text>
    <g class="naald" style="--hoek: ${graden(Math.min(klaar, n)).toFixed(1)}deg"><path d="M76 97.2 100 95.5 186 99.3V100.7L100 104.5 76 102.8Z" /></g>
    <circle class="dop" cx="100" cy="100" r="15" /><circle class="dop-glans" cx="100" cy="100" r="14.3" />`;
}

const OMTREK = 344; // driekwart cirkel met straal 73

const LAMP = `
  <svg viewBox="0 0 120 150" aria-hidden="true">
    <defs>
      <linearGradient id="lamp-kap" x1="0" x2="1">
        <stop offset="0" class="kap-donker" /><stop offset=".3" class="kap-licht" /><stop offset=".62" class="kap-midden" /><stop offset="1" class="kap-donker" />
      </linearGradient>
      <radialGradient id="lamp-peer" cx=".42" cy=".35" r=".75">
        <stop offset="0" stop-color="#fff" /><stop offset="1" class="peer-kleur" />
      </radialGradient>
      <linearGradient id="lamp-knoop" x1="0" x2="1"><stop offset="0" stop-color="#c98d50" /><stop offset="1" stop-color="#7d4d25" /></linearGradient>
    </defs>
    <path class="snoer" d="M60-400V44" />
    <path class="fitting" d="M52 38h16v16H52z" />
    <ellipse class="binnenkant" cx="60" cy="90" rx="55.5" ry="8.5" />
    <circle class="peer" cx="60" cy="91" r="12.5" fill="url(#lamp-peer)" />
    <path d="M4 90C6 66 28 51 60 51s54 15 56 39c-4-6-26-9.5-56-9.5S8 84 4 90z" fill="url(#lamp-kap)" />
    <path class="kap-glans" d="M20 76C26 65 38 59 52 57" />
    <g class="koord"><path d="M99 90v40" /><path class="knoop" d="M95 130q4-3 8 0l2 9q-6 4-12 0z" fill="url(#lamp-knoop)" /></g>
  </svg>`;

/** Kleurverlopen voor de meters en het stuur, en de kleur die de lamp of de nacht aan de spullen geeft. */
const VERLOPEN = `
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <defs>
      <linearGradient id="dop-glans" x1=".2" x2=".7" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5" /><stop offset=".45" stop-color="#fff" stop-opacity=".04" /><stop offset="1" stop-color="#000" stop-opacity=".4" /></linearGradient>
      <linearGradient id="stuur-boven" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe8d0" stop-opacity=".17" /><stop offset=".25" stop-color="#ffe8d0" stop-opacity=".04" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
      <filter id="licht-aan" color-interpolation-filters="sRGB"><feColorMatrix values=".97 0 0 0 0 0 .87 0 0 0 0 0 .69 0 0 0 0 0 1 0" /></filter>
      <filter id="licht-uit" color-interpolation-filters="sRGB"><feColorMatrix values=".4 0 0 0 0 0 .5 0 0 0 0 0 .78 0 0 0 0 0 1 0" /></filter>
    </defs>
  </svg>`;

/** Het eiland in het klein; route en spelden komen er later bij (werkKaartBij). */
const KAART = `
  <svg viewBox="-6 128 400 612" aria-hidden="true">
    <path d="${EILAND}" fill="#d8c68c" stroke="#7f7142" stroke-width="2" />
    <path id="route" fill="none" stroke="#b3422b" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round" />
    <g id="spelden"></g>
  </svg>`;

const speld = (plek) => `
  <g transform="translate(${plek.x - 17.7} ${plek.y - 45}) scale(1.9)">
    <path d="M9.3 23.6C9.3 23.6 1.4 14.3 1.4 8.6a7.9 7.9 0 0 1 15.8 0C17.2 14.3 9.3 23.6 9.3 23.6Z" fill="${plek.bezocht ? "#7d8a5a" : "#b3422b"}" />
    <circle cx="9.3" cy="8.6" r="2.9" fill="#f6efdc" />
  </g>`;

const EI = `
  <svg viewBox="0 0 70 92" aria-hidden="true">
    <defs><radialGradient id="ei-verloop" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#fff0c0" /><stop offset=".4" stop-color="#f0bd4c" /><stop offset="1" stop-color="#a3660f" /></radialGradient></defs>
    <path d="M35 2C58 2 70 40 70 58 70 78 55 90 35 90 12 90 0 72 0 52 0 40 12 2 35 2Z" fill="url(#ei-verloop)" />
  </svg>`;

// ---------------------------------------------------------------------------
// De garage opbouwen
// ---------------------------------------------------------------------------

/** Tekent alles in `vak`. De begroeting, het nieuws en het dorp bestaan al en krijgen hier hun plek. */
export function teken(vak, { groet, nieuws, doek, weer, onderdelen }) {
  vak.innerHTML = `
    ${VERLOPEN}
    <div class="muur">
      <div class="planken"></div>
      <div class="lampschaduw"></div>
      <div class="groep">
        <a class="ding p-kaart" href="kaart/" aria-label="Wordt vervolgd" id="d-kaart"><span class="landkaart"><b>Wordt vervolgd</b>${KAART}</span></a>
        <a class="ding p-bord" href="bord/" aria-label="Thought experiments" id="d-bord"><span class="prikbord" id="prikbord"></span></a>
        <span class="plank"></span>
        <a class="ding p-kip" href="kip/" aria-label="Ei van de week" id="d-kip">${kipSvg()}</a>
        <a class="ding p-ei" href="kip/" aria-label="Er ligt een nieuw ei" id="ei" hidden>${EI}</a>
        <a class="ding p-tegel" href="quotes/" aria-label="Dat moet op een tegeltje" id="d-quotes"><span class="tegeltje" id="tegeltje"></span></a>
      </div>
      <div class="schijn schijn-aan"></div>
      <div class="bundel"></div>
      <div class="schijn schijn-uit"></div>
      <div class="schijn schijn-dag"></div>
      <div class="groep">
        <a class="ding p-raam" href="dorp/" aria-label="Bebouwde kom" id="d-dorp">
          <span class="raam" id="raam"><i></i></span>
          <span class="straatbord">Bebouwde kom</span>
        </a>
        <span class="lampjes p-bord" aria-hidden="true"></span>
        <button class="ding p-lamp" id="lamp" type="button" aria-label="Lamp">${LAMP}</button>
        ${["kaart", "bord", "kip", "tegel", "raam"].map((p) => `<span class="nieuw p-${p}" data-nieuw="${{ tegel: "quotes", raam: "dorp" }[p] || p}" hidden></span>`).join("")}
      </div>
      <div class="ruit"></div>
      <div class="spiegel"></div>
    </div>

    <div class="dash">
      <div class="dash-vorm"></div>
      <svg class="stuur" viewBox="0 0 400 400" aria-hidden="true">
        <circle cx="200" cy="200" r="184" class="stuur-rand" /><circle cx="200" cy="200" r="188" class="stuur-glans" /><circle cx="200" cy="200" r="174" class="stuur-naad" />
      </svg>
      <div class="dash-groep">
        <div class="klok"><div class="metertjes">
          ${METERS.map(
            (soort) => `
            <a class="metertje m-${soort.toLowerCase()}" href="klussen/#${soort.toLowerCase()}" aria-label="De 924, ${soort}" id="d-${soort}">
              <svg class="meter" viewBox="0 0 200 200" aria-hidden="true" id="meter-${soort}"></svg><span>${soort}</span>
            </a>`,
          ).join("")}
          </div>
          <span class="nieuw" data-nieuw="klussen" hidden></span>
        </div>
        <div class="briefjes-dash" id="lijst-briefjes"></div>
        <section class="kaartje tank" aria-label="Benzineverslaving" id="tank">
          <a href="logboek/" id="d-logboek">
            <span class="tank-kop">Benzineverslaving</span>
            <strong id="tank-getal">–</strong>
            <small id="tank-bij"></small>
            <svg id="tank-lijn" viewBox="0 0 120 44" aria-hidden="true"></svg>
          </a>
          <div class="keuze" id="tank-keuze">
            <span class="lens" aria-hidden="true"></span>
            <button type="button" data-kies="verbruik">Verbruik</button>
            <button type="button" data-kies="prijs">Prijs</button>
            <button type="button" data-kies="totaal">Totaal</button>
          </div>
          <span class="nieuw" data-nieuw="logboek" hidden></span>
        </section>
        <nav class="balk" id="balk" aria-label="Alle onderdelen">
          ${onderdelen.map((o) => `<a href="${o.id}/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${o.icoon || "M6 12h12M12 6v12"}" /></svg>${veiligeTekst(o.kort || o.titel)}${o.id === "lijstjes" ? `<span class="nieuw" data-nieuw="lijstjes" hidden></span>` : ""}</a>`).join("")}
        </nav>
        <section class="kaartje berichten" id="berichten" aria-label="Nieuw"><h2>Nieuw</h2></section>
      </div>
    </div>

    <button class="vraagteken" id="vraagteken" type="button" aria-label="Uitleg en instellingen">?</button>`;

  haalBriefjeWeg();
  vak.querySelector(".spiegel").append(groet);
  $("raam").prepend(doek);
  $("d-dorp").append(weer);
  $("berichten").append(nieuws);
  maakGlas($("tank"), { rand: 20, kracht: 26, waas: 1.6 });
  maakGlas($("balk"), { rand: 18, kracht: 24, waas: 1.6 });
  maakGlas($("berichten"), { rand: 20, kracht: 26, waas: 1.6 });
  maakGlas($("vraagteken"), { rand: 16, kracht: 22, waas: 0.8 });
  tekenMeters();
  koppelLamp(vak);
  koppelTank();
}

/** Wat er in een rood bolletje staat. */
export const bolletje = (aantal) => (aantal > 9 ? "9+" : aantal);

/** Op de computer staat ernaast waar de ander mee bezig is geweest; op de telefoon vertellen de bolletjes het. */
export function nieuwsZin(naamAnder, wat, ligtErEenEi) {
  const ei = ligtErEenEi && !wat.some((o) => o.id === "kip") ? "Er ligt een nieuw ei. " : "";
  if (!wat.length) return ei || "Niks nieuws sinds je er voor het laatst was.";
  return `${ei}${veiligeTekst(naamAnder)} was bezig met ${wat.map((o) => `<a href="${o.id}/">${veiligeTekst(o.titel)}</a>`).join(" ")}`;
}

// ---------------------------------------------------------------------------
// Plat, een beetje of echt 3D (kiezen.js geeft door wat er gekozen is)
// ---------------------------------------------------------------------------

const DELEN = ["muur", "lamp", "bord", "plank", "spiegel", "kast", "dash"];

export function stelIn(vak, keuze) {
  for (const deel of DELEN) vak.dataset[deel] = keuze[deel];
  haalBeeldenKlaar(vak);
}

/** De 3D-beelden voor als je straks op de lamp tikt alvast ophalen, dan hapert dat niet. */
const klaar = new Set();
function haalBeeldenKlaar(vak) {
  setTimeout(() => {
    const breed = matchMedia("(min-aspect-ratio: 11/10)").matches ? "pc" : "tel";
    for (const deel of DELEN.filter((d) => vak.dataset[d] === "3d")) {
      const vorm = deel === "lamp" || deel === "spiegel" ? "" : `${breed}-`;
      for (const licht of ["aan", vak.dataset.buiten]) {
        const adres = new URL(`beeld/${vorm}${deel}-${licht}.webp`, import.meta.url).href;
        if (klaar.has(adres)) continue;
        klaar.add(adres);
        new Image().src = adres;
      }
    }
  }, 1200);
}

// ---------------------------------------------------------------------------
// De lamp. Uit is overdag gewoon daglicht, en als de zon onder is donker.
// ---------------------------------------------------------------------------

const LAMP_KEUZE = "safespace-lamp";

let zetLicht = () => {};
setInterval(() => zetLicht(), 60000); // de zon gaat vanzelf op en onder

function koppelLamp(vak) {
  const knop = $("lamp");
  let aan = true;
  try {
    aan = localStorage.getItem(LAMP_KEUZE) !== "uit";
  } catch {}

  zetLicht = () => {
    const buiten = zonNu(new Date()).hoogte > -3 ? "dag" : "uit";
    vak.dataset.buiten = buiten; // kleur van de lucht tot het dorp getekend is
    const licht = aan ? "aan" : buiten;
    if (vak.dataset.licht !== licht) vak.dataset.licht = licht;
    knop.setAttribute("aria-pressed", String(aan));
  };
  knop.addEventListener("click", () => {
    aan = !aan;
    try {
      localStorage.setItem(LAMP_KEUZE, aan ? "aan" : "uit");
    } catch {}
    navigator.vibrate?.(12);
    knop.classList.remove("trek");
    void knop.offsetWidth; // het koord opnieuw laten bewegen
    knop.classList.add("trek");
    vak.classList.toggle("springt-aan", aan);
    zetLicht();
  });
  zetLicht();
}

// ---------------------------------------------------------------------------
// Gegevens erin zetten
// ---------------------------------------------------------------------------

const stand = {}; // soort -> [klaar, totaal]

function werkKlussenBij(klussen) {
  for (const soort of METERS) {
    const van = klussen.filter((klus) => klus.soort === soort);
    stand[soort] = [van.filter((klus) => klus.klaar).length, van.length];
  }
  tekenMeters();
}

function tekenMeters() {
  for (const soort of METERS) {
    const [klaar, totaal] = stand[soort] || [0, 0];
    $(`meter-${soort}`).innerHTML = meter(klaar, totaal);
    $(`d-${soort}`).setAttribute("aria-label", `De 924, ${soort}: ${klaar} van de ${totaal} klaar`);
  }
}

function werkKaartBij(allePlekken) {
  const plekken = kleineRoute(allePlekken);
  $("route").setAttribute("d", vloeiendeLijn(plekken));
  $("spelden").innerHTML = plekken.map(speld).join("");
}

/** De twee nieuwste briefjes hangen echt op het bord. Dichte enveloppen ook, maar zonder tekst. */
function werkBordBij(briefjes) {
  const nu = Date.now();
  const kleuren = { geel: "#f6e08a", blauw: "#b9d6ea", groen: "#c6dfb4", roze: "#f2c4ba" };
  const actief = briefjes
    .filter((b) => !b.bewaard && !(b.verloopt && b.verloopt <= nu))
    .sort((a, b) => (b.gemaakt || 0) - (a.gemaakt || 0));
  const dicht = (b) => b.opentOp && b.opentOp > nu;
  const leesbaar = actief.find((b) => !dicht(b));
  const twee = [leesbaar, ...actief.filter((b) => b !== leesbaar)].filter(Boolean).slice(0, 2);
  $("prikbord").replaceChildren(
    ...twee.map((b) => {
      const vel = document.createElement("span");
      vel.className = dicht(b) ? "briefje envelop" : "briefje";
      if (dicht(b)) return vel;
      const kleur = kleuren[b.kleur] || (/^#[0-9a-f]{6}$/i.test(b.kleur) ? b.kleur : kleuren.geel);
      vel.style.background = kleur;
      const [r, g, bl] = [1, 3, 5].map((i) => parseInt(kleur.slice(i, i + 2), 16));
      if (r * 0.3 + g * 0.59 + bl * 0.11 < 120) vel.style.color = "#fbf8f2";
      const tekst = document.createElement("span");
      tekst.textContent = b.tekst;
      vel.append(tekst);
      return vel;
    }),
  );
}

/** Ligt er een ei dat je nog niet hebt geopend? Dan zie je het naast de kip. */
function werkKipBij(weken, ik, dezeWeek) {
  $("ei").hidden = Boolean(dezeWeek.geopend?.[ik]);
}

function werkQuotesBij(quotes) {
  const vak = $("tegeltje");
  // Steeds een ander tegeltje, maar niet verspringen als er alleen iets wijzigt
  const quote = quotes.find((q) => q.id === vak.dataset.id) || quotes[Math.floor(Math.random() * quotes.length)];
  vak.dataset.id = quote?.id || "";
  const tekst = quote?.tekst || "Nog leeg";
  vak.dataset.lengte = tekst.length > 60 ? "lang" : tekst.length > 26 ? "middel" : "kort";
  vak.innerHTML = `${tegelSvg(tegelStijl(quote?.id || "leeg"))}<span>${veiligeTekst(tekst)}</span>`;
}

// ---------- Het glazen kaartje: verbruik, prijs of totaal ----------

let tank = null;
let tankKeuze = "verbruik";

function koppelTank() {
  $("tank-keuze").addEventListener("click", (e) => {
    const knop = e.target.closest("[data-kies]");
    if (!knop) return;
    tankKeuze = knop.dataset.kies;
    tekenTank();
  });
  tekenTank();
}

function werkLogboekBij(tankbeurten) {
  const v = berekenVerbruik(tankbeurten);
  const opDatum = [...tankbeurten].sort((a, b) => String(a.datum).localeCompare(b.datum));
  let som = 0;
  tank = {
    verbruik: { getal: v.gemiddeld ? eenOp(v.gemiddeld) : "–", bij: "gemiddeld", punten: v.metingen.map((m) => m.kmPerLiter) },
    prijs: { getal: v.laatstePrijs ? euro(v.laatstePrijs) : "–", bij: "per liter", punten: opDatum.filter((t) => t.bedrag > 0 && t.liters > 0).map((t) => t.bedrag / t.liters) },
    totaal: { getal: euro(v.totaalBedrag), bij: "in totaal", punten: opDatum.map((t) => (som += Number(t.bedrag) || 0)) },
  };
  tekenTank();
}

function tekenTank() {
  const knoppen = [...$("tank-keuze").querySelectorAll("[data-kies]")];
  knoppen.forEach((k) => k.setAttribute("aria-pressed", String(k.dataset.kies === tankKeuze)));
  $("tank-keuze").style.setProperty("--plek", knoppen.findIndex((k) => k.dataset.kies === tankKeuze));
  if (!tank) return;
  const { getal, bij, punten } = tank[tankKeuze];
  $("tank-getal").textContent = getal;
  $("tank-bij").textContent = bij;
  $("d-logboek").setAttribute("aria-label", `Benzineverslaving, ${getal} ${bij}`);
  const rij = punten.slice(-7);
  if (rij.length < 2) return ($("tank-lijn").innerHTML = "");
  const [laag, hoog] = [Math.min(...rij), Math.max(...rij)];
  const plek = (w, i) => [4 + (i / (rij.length - 1)) * 111, 38 - ((w - laag) / (hoog - laag || 1)) * 32];
  const [lx, ly] = plek(rij.at(-1), rij.length - 1);
  $("tank-lijn").innerHTML =
    `<path d="M${rij.map((w, i) => plek(w, i).map((n) => n.toFixed(1)).join(" ")).join("L")}" />` +
    `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4" />`;
}

/**
 * Lijstjes die op het beginscherm staan steken hier als strookje papier uit het dashboard. Tik erop en het briefje schuift
 * omhoog (briefje.js). Op een telefoon passen er twee, op een computer drie; de rest zit achter een strookje met "+1".
 */
function werkLijstjesBij(lijsten, vink) {
  const erop = lijsten.filter((l) => opBeginscherm(l));
  const stroken = erop.slice(0, 3).map((l) => {
    const strook = document.createElement("a");
    const kleur = kleurVan(l.kleur);
    strook.href = `lijstjes/#${l.id}`;
    strook.dataset.lijst = l.id;
    strook.className = isDonker(kleur) ? "donker" : "";
    strook.style.setProperty("--kleur", kleur);
    const naam = document.createElement("b");
    naam.textContent = l.naam;
    const stand = document.createElement("span");
    stand.textContent = l.af ? "Af" : l.totaal ? `${l.klaar}/${l.totaal}` : "";
    stand.setAttribute("aria-label", l.af ? "Alles af" : `${l.klaar} van ${l.totaal} klaar`);
    strook.append(magneet(l.plaat, l.naam), naam, stand);
    strook.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; // in een nieuw tabblad mag ook
      if (openBriefje(strook, l, (ding, ja) => vink(l.id, ding, ja))) e.preventDefault();
    });
    return strook;
  });
  for (const [klas, over] of [["telefoon", erop.length - 2], ["computer", erop.length - 3]]) {
    if (over < 1) continue;
    const rest = document.createElement("a");
    rest.className = `rest ${klas}`;
    rest.href = "lijstjes/";
    rest.textContent = `+${over}`;
    rest.setAttribute("aria-label", `Nog ${over} ${over === 1 ? "lijstje" : "lijstjes"}`);
    stroken.push(rest);
  }
  $("lijst-briefjes").replaceChildren(...stroken);
  werkBriefjeBij(erop);
}

export const zet = {
  klussen: werkKlussenBij,
  kaart: werkKaartBij,
  bord: werkBordBij,
  kip: werkKipBij,
  quotes: werkQuotesBij,
  logboek: werkLogboekBij,
  lijstjes: werkLijstjesBij,
};
