// De oude versie van het beginscherm: een tegel per onderdeel. Elke tegel is een stukje van de pagina erachter.
//
// Wie dit kiest bij "Zelf kiezen" ziet dit in plaats van de garage. Net als garage.js tekent dit bestand alleen;
// start.js haalt de gegevens op.

import { EILAND, kleineRoute, langsDeWeg, vloeiendeLijn, veiligeTekst } from "../gedeeld/kaart.js?v=202612262210";
import { euro, berekenVerbruik, eenOp, getal, korteDatum } from "../gedeeld/verbruik.js?v=202612211200";
import { GEBRUIKERS } from "../gedeeld/firebase.js";
import { eiSvg, kipSvg, kuikenSvg, kuikenVoor } from "../kip/tekeningen.js?v=202612230900";
import { tegelStijl, tegelSvg } from "../quotes/tegel.js?v=11";
import { opBeginscherm } from "../gedeeld/lijstjes.js?v=3";
import { isDonker, kleurVan, magneet, stukjes } from "../lijstjes/platen.js?v=2";
import { tafereel } from "../lijstjes/tafereel.js?v=2";
import { indelen, stopIndelen } from "./indelen.js?v=3";
import { bijVorm, indelingVan, vormNu, zetNeer } from "./indeling.js?v=2";
import { passend, ruimte, volgMaat } from "./vullen.js?v=1";
import { wijzerSvg, zetWijzer } from "./wijzer.js?v=1";

const SOORTEN_KLUSSEN = ["Nodig", "Comfort", "Esthetisch"];

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Tegels opbouwen
// ---------------------------------------------------------------------------

const naam = (tekst) => `<h2 class="naam">${tekst}</h2>`;

const TEGELS = {
  porsche: () => `
    <div class="tegel-inhoud">
      <div class="tegel-kop">
        ${naam("De <em>924</em>")}
        <span class="stand" id="klussen-samenvatting">Laden…</span>
      </div>
      <div class="kastje">
        ${SOORTEN_KLUSSEN.map(
          (soort) => `<div class="metertje">${wijzerSvg(`tegel-${soort}`)}<span>${soort}</span></div>`,
        ).join("")}
      </div>
    </div>`,

  logboek: () => `
    <div class="tegel-inhoud">
      <div class="tegel-kop">
        ${naam("Benzine&shy;verslaving")}
        <span class="stand" id="logboek-regel">Laden…</span>
      </div>
      <div class="venster">
        <span class="venster-getal" id="logboek-getal">–</span>
        <svg class="logboek-lijn" id="logboek-lijn" viewBox="0 0 120 34" aria-hidden="true"></svg>
        <dl class="venster-meer" id="logboek-meer"></dl>
      </div>
    </div>`,

  kaart: (onderdeel) => `
    <div class="minikaart" aria-hidden="true">${minikaartSvg()}</div>
    <div class="tegel-inhoud">
      <div class="tegel-kop">
        ${naam(veiligeTekst(onderdeel.titel))}
        <span class="stand" id="kaart-samenvatting">Laden…</span>
      </div>
      <div class="volgende" id="kaart-volgende"></div>
    </div>`,

  bord: (onderdeel) => `
    <div class="tegel-inhoud">
      ${naam(veiligeTekst(onderdeel.titel))}
      <div class="bord-briefjes" id="bord-briefjes" aria-hidden="true"></div>
      <span class="stand" id="bord-samenvatting">Laden…</span>
    </div>`,

  kip: (onderdeel) => `
    <div class="tegel-inhoud">
      ${naam(veiligeTekst(onderdeel.titel))}
      <span class="stand" id="kip-samenvatting">Laden…</span>
      <div class="erf" id="kip-erf" aria-hidden="true"></div>
      <div class="kip-op-balk" aria-hidden="true">${kipSvg()}<span class="nieuw-ei" id="kip-ei" hidden>${eiSvg()}</span></div>
    </div>`,

  quotes: (onderdeel) => `
    <div class="tegel-inhoud">
      ${naam(veiligeTekst(onderdeel.titel))}
      <div class="wand" id="quotes-wand"></div>
      <span class="stand" id="quotes-samenvatting">Laden…</span>
    </div>`,

  dorp: (onderdeel) => `
    <span class="dorp-doek" data-plek="doek"></span>
    <div class="tegel-inhoud">
      <div class="dorp-bord">${naam(veiligeTekst(onderdeel.titel))}</div>
      <span class="stand" data-plek="weer"></span>
    </div>`,

  // De koelkast: een vriesvak met de naam, en eronder de blaadjes
  lijstjes: (onderdeel) => `
    <div class="tegel-inhoud">
      <div class="koelkast-boven">
        ${naam(["naam.svg", "naam-donker.svg"].map((plaatje, i) => `<img class="bij-${i ? "donker" : "licht"}" src="lijstjes/${plaatje}?v=1" alt="${veiligeTekst(onderdeel.titel)}" width="183" height="76">`).join(""))}
        <span class="stand" id="lijstjes-samenvatting">Laden…</span>
      </div>
      <div class="koelkast-deur" id="lijstjes-blaadjes" aria-hidden="true"></div>
    </div>`,

  algemeen: (onderdeel) => `
    <div class="tegel-inhoud">
      ${naam(veiligeTekst(onderdeel.titel || onderdeel.id))}
      <span class="stand">${veiligeTekst(onderdeel.sub || onderdeel.label || "Openen")}</span>
    </div>`,
};

/** Tekent alles in `vak`. De begroeting, het nieuws en het dorp bestaan al en krijgen hier hun plek. */
export function teken(vak, { groet, nieuws, doek, weer, onderdelen }) {
  stopIndelen();
  vak.innerHTML = `
    <header class="welkom"></header>
    <nav class="tegels" aria-label="Onderdelen"></nav>`;
  vak.querySelector(".welkom").append(groet, nieuws);
  vak.querySelector(".tegels").append(
    ...onderdelen.map((onderdeel) => {
      const stijl = TEGELS[onderdeel.stijl] ? onderdeel.stijl : "algemeen";
      const tegel = document.createElement("a");
      tegel.href = `${onderdeel.id}/`;
      tegel.dataset.tegel = onderdeel.id;
      tegel.className = `tegel tegel-${stijl}`;
      tegel.setAttribute("aria-label", onderdeel.titel || onderdeel.id);
      tegel.innerHTML = TEGELS[stijl](onderdeel) + `<span class="nieuw" data-nieuw="${onderdeel.id}" hidden></span>`;
      return tegel;
    }),
  );
  volgMaat($("quotes-wand"), tekenWand);
  volgMaat($("bord-briefjes"), tekenBriefjes);
  vak.querySelector('[data-plek="doek"]').append(doek);
  vak.querySelector('[data-plek="weer"]').append(weer);
  legNeer();
}

// ---------------------------------------------------------------------------
// Waar alles ligt
// ---------------------------------------------------------------------------

let bewaard = {}; // { telefoon: ["klussen 2 3", …], computer: […] }, voor zover je iets veranderd hebt

const raster = () => document.querySelector(".oud .tegels");
const rijenNu = () => indelingVan([...raster().children].map((t) => t.dataset.tegel).filter(Boolean), bewaard[vormNu()]);

function legNeer() {
  if (!raster() || raster().classList.contains("wordt-ingedeeld")) return;
  zetNeer(raster(), rijenNu());
}
bijVorm(() => {
  stopIndelen();
  legNeer();
});

export { stopIndelen };

/** De keuzes uit kiezen.js. */
export function stelIn(vak, keuze) {
  bewaard = keuze.tegels;
  legNeer();
}

/** Tegels verslepen en groter of kleiner maken. `bewaar(vorm, rijen)` krijgt null als het weer de standaard is. */
export function deelIn(bewaar) {
  const vorm = vormNu();
  indelen(raster(), {
    rijen: rijenNu(),
    standaard: () => indelingVan(rijenNu().map((t) => t.id)),
    bewaar: (rijen) => bewaar(vorm, rijen),
    klaar: legNeer,
  });
}

/** Wat er in een rood bolletje staat. */
export const bolletje = () => "Nieuw";

/** Onder "Hoi Jochem": waar de ander mee bezig is geweest. */
export function nieuwsZin(naamAnder, wat) {
  if (!wat.length) return "Niks nieuws sinds je er voor het laatst was.";
  const links = wat.map((o) => `<a href="${o.id}/">${veiligeTekst(o.titel)}</a>`);
  const rij = links.length > 1 ? `${links.slice(0, -1).join(", ")} en ${links.at(-1)}` : links[0];
  return `${veiligeTekst(naamAnder)} was bezig met ${rij}.`;
}

// ---------------------------------------------------------------------------
// De kleine kaart
// ---------------------------------------------------------------------------

/** Het eiland in het klein, met kustringen; spelden en route vult werkKaartBij() in. */
function minikaartSvg() {
  // Kleuren komen uit tegels.css (--m-...), zodat ze in licht en donker kloppen
  const zee = "var(--m-zee)";
  const lijn = "var(--m-zeelijn)";
  const ringen = [
    [30, lijn, 0.16],
    [27, zee, 1],
    [18, lijn, 0.28],
    [16, zee, 1],
    [8, lijn, 0.4],
    [6, zee, 1],
  ]
    .map(
      ([dikte, kleur, dekking]) =>
        `<use href="#mini-eiland" fill="none" style="stroke: ${kleur}" stroke-width="${dikte}" opacity="${dekking}" />`,
    )
    .join("");

  return `
    <svg viewBox="-6 128 400 612" preserveAspectRatio="xMidYMid meet">
      <defs><path id="mini-eiland" d="${EILAND}" /></defs>
      ${ringen}
      <use href="#mini-eiland" style="fill: var(--m-land)" />
      <use href="#mini-eiland" fill="none" style="stroke: var(--m-lijn)" stroke-width="1.6" />
      <path id="mini-route" d="" fill="none" style="stroke: var(--m-route)" stroke-width="2.6"
            stroke-dasharray="3 8" stroke-linecap="round" />
      <g id="mini-spelden"></g>
    </svg>`;
}

function miniSpeld(plek) {
  const kleur = plek.bezocht ? "var(--m-bezocht)" : "var(--m-route)";
  return `
    <g transform="translate(${plek.x - 13} ${plek.y - 33}) scale(1.4)">
      <path d="M9.3 23.6 C9.3 23.6 1.4 14.3 1.4 8.6 A7.9 7.9 0 0 1 17.2 8.6 C17.2 14.3 9.3 23.6 9.3 23.6 Z"
            style="fill: ${kleur}; stroke: var(--m-speldrand)" stroke-width=".9" />
      <circle cx="9.3" cy="8.6" r="2.9" fill="#f3ebd6" />
    </g>`;
}

// ---------------------------------------------------------------------------
// Live gegevens in de tegels zetten
// ---------------------------------------------------------------------------

function werkKlussenBij(klussen) {
  const klaar = klussen.filter((klus) => klus.klaar).length;
  const totaal = klussen.length;
  const open = totaal - klaar;

  for (const soort of SOORTEN_KLUSSEN) {
    const vanSoort = klussen.filter((klus) => klus.soort === soort);
    const klaarVanSoort = vanSoort.filter((klus) => klus.klaar).length;
    zetWijzer(`tegel-${soort}`, vanSoort.length ? klaarVanSoort / vanSoort.length : 0);
    const tekst = $(`tegel-${soort}-procent`);
    if (tekst) tekst.textContent = `${klaarVanSoort}/${vanSoort.length}`;
  }

  const samenvatting = $("klussen-samenvatting");
  if (samenvatting)
    samenvatting.textContent = `${open} ${open === 1 ? "klus" : "klussen"} open`;
}

function werkKaartBij(allePlekken) {
  const { geweest, komt } = langsDeWeg(allePlekken);
  const plekken = [...geweest, ...komt];
  const bezocht = geweest.length;

  const klein = kleineRoute(allePlekken);
  $("mini-route")?.setAttribute("d", vloeiendeLijn(klein));
  const spelden = $("mini-spelden");
  if (spelden) spelden.innerHTML = klein.map(miniSpeld).join("");

  const samenvatting = $("kaart-samenvatting");
  if (samenvatting) {
    samenvatting.textContent = plekken.length
      ? `${bezocht} van ${plekken.length} bezocht`
      : "Nog geen plekken";
  }

  const volgende = $("kaart-volgende");
  if (volgende) volgende.innerHTML = komtNogHtml(plekken);
}

function werkKipBij(weken, ikSleutel, deze) {
  const samenvatting = $("kip-samenvatting");
  if (!samenvatting) return;
  const uit = Object.keys(weken).filter((id) => Object.keys(weken[id].antwoorden || {}).length >= 2);
  const kuikens = uit.length;
  const nieuw = !deze.geopend?.[ikSleutel];
  $("kip-ei").hidden = !nieuw;
  if (nieuw) samenvatting.textContent = "Er ligt een nieuw ei!";
  else if (!deze.antwoorden?.[ikSleutel]) samenvatting.textContent = "Jij moet nog antwoorden";
  else
    samenvatting.textContent =
      kuikens === 1 ? "1 kuiken op het erf" : `${kuikens} kuikens op het erf`;
  // Op een grotere tegel lopen ze er ook echt bij, de jongste vooraan. Wat niet past valt buiten beeld.
  $("kip-erf").innerHTML = uit.sort().reverse().slice(0, 16).map((id) => kuikenSvg(kuikenVoor(id))).join("");
}

function werkLogboekBij(tankbeurten) {
  const getalVak = $("logboek-getal");
  if (!getalVak) return;
  const v = berekenVerbruik(tankbeurten);
  getalVak.textContent = v.gemiddeld ? eenOp(v.gemiddeld) : tankbeurten.length ? `${tankbeurten.length}×` : "–";
  // Op een grotere tegel: wat er op de pomp stond
  const laatste = [...tankbeurten].sort((a, b) => (a.km || 0) - (b.km || 0) || String(a.datum).localeCompare(b.datum)).at(-1);
  const regels = [
    ["Laatste keer", laatste?.bedrag > 0 && euro(Number(laatste.bedrag))],
    ["Getankt", laatste?.liters > 0 && `${getal(Number(laatste.liters), 1)} liter`],
    ["Per liter", v.laatstePrijs && euro(v.laatstePrijs)],
    ["Gereden", v.gereden && `${getal(v.gereden)} km`],
    ["Bij elkaar", tankbeurten.length > 1 && v.totaalBedrag && euro(v.totaalBedrag)],
  ].filter(([, w]) => w);
  $("logboek-meer").replaceChildren(...regels.map(([naam, waarde]) => {
    const vak = document.createElement("div");
    vak.append(stukje("dt", "", naam), stukje("dd", "", waarde));
    return vak;
  }));
  $("logboek-regel").textContent =
    v.kmStand != null ? `${getal(v.kmStand)} km op ${korteDatum(v.laatsteDatum)}` : "Nog niks getankt";

  // Klein lijntje van het verbruik per tank
  const punten = v.metingen.slice(-8).map((m) => m.kmPerLiter);
  if (punten.length < 2) {
    $("logboek-lijn").innerHTML = "";
    return;
  }
  const laag = Math.min(...punten);
  const hoog = Math.max(...punten);
  const y = (w) => 30 - ((w - laag) / (hoog - laag || 1)) * 26;
  const x = (i) => 4 + (i / (punten.length - 1)) * 112;
  $("logboek-lijn").innerHTML =
    `<path d="${punten.map((w, i) => `${i ? "L" : "M"}${x(i)},${y(w)}`).join(" ")}" fill="none" stroke="#ff4b5c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />` +
    `<circle cx="${x(punten.length - 1)}" cy="${y(punten.at(-1))}" r="3" fill="#ff4b5c" />`;
}

// Steeds andere tegeltjes, maar niet verspringen als er alleen iets wijzigt: elk tegeltje loot één keer
const lot = new Map();
const plekVan = (id) => lot.get(id) ?? lot.set(id, Math.random()).get(id);
let quotesNu = [];

function werkQuotesBij(quotes) {
  const samenvatting = $("quotes-samenvatting");
  if (samenvatting)
    samenvatting.textContent = quotes.length === 1 ? "1 tegeltje" : `${quotes.length} tegeltjes`;
  quotesNu = [...quotes].sort((a, b) => plekVan(a.id) - plekVan(b.id));
  tekenWand();
}

/** De tegelwand: zoveel tegeltjes als er passen. */
function tekenWand() {
  const wand = $("quotes-wand");
  if (!wand?.clientWidth) return;
  const vak = ruimte(wand);
  const maat = parseFloat(getComputedStyle(wand).getPropertyValue("--tegeltje"));
  const laag = vak.h < 90;
  const past = laag
    ? { aantal: Math.min(8, quotesNu.length, Math.floor((vak.b + 8) / (vak.h + 8))), kolommen: 8, maat: vak.h }
    : passend(vak, { n: Math.max(1, quotesNu.length), maat, max: maat * 1.25, kier: 10 });
  wand.style.setProperty("--maat", `${past.maat}px`);
  wand.style.setProperty("--kolommen", past.kolommen);
  const tonen = quotesNu.length ? quotesNu.slice(0, past.aantal) : [{ id: "", tekst: "" }];
  tonen.forEach((quote, i) => {
    const tekst = quote.tekst ? `“${quote.tekst}”` : "Nog leeg";
    let tegel = wand.children[i];
    if (!tegel) wand.append((tegel = stukje("div", "delfts", "")));
    if (tegel.dataset.staat === quote.id + tekst) return;
    tegel.dataset.staat = quote.id + tekst;
    tegel.dataset.lengte = tekst.length > 80 ? "lang" : tekst.length > 34 ? "middel" : "kort";
    tegel.innerHTML = tegelSvg(tegelStijl(quote.id || "leeg"));
    tegel.append(stukje("p", "", tekst));
  });
  while (wand.children.length > tonen.length) wand.lastElementChild.remove();
}

function werkBordBij(briefjes) {
  const nu = Date.now();
  const actief = briefjes.filter((b) => !b.bewaard && !(b.verloopt && b.verloopt <= nu));
  const dicht = actief.filter((b) => b.opentOp && b.opentOp > nu).length;
  const samenvatting = $("bord-samenvatting");
  if (!samenvatting) return;
  const open = actief.length - dicht;
  samenvatting.textContent =
    `${open} ${open === 1 ? "briefje" : "briefjes"}` +
    (dicht ? `, ${dicht} ${dicht === 1 ? "envelop" : "enveloppen"}` : "");

  // De nieuwste briefjes hangen echt op het bord. Hoeveel je er ziet hangt af van de maat van de tegel (tekenBriefjes)
  const kleuren = { geel: "#f6e7a8", blauw: "#cfe0ee", groen: "#cfe0c3", roze: "#f3d0c8" };
  const opVolgordeVanNieuw = [...actief].sort((a, b) => (b.gemaakt || 0) - (a.gemaakt || 0));
  const leesbaar = opVolgordeVanNieuw.find((b) => !(b.opentOp > nu));
  const nieuwste = [leesbaar, ...opVolgordeVanNieuw.filter((b) => b !== leesbaar)].filter(Boolean).slice(0, 12);
  $("bord-briefjes").replaceChildren(
    ...nieuwste.map((b) => {
      const vak = document.createElement("span");
      const gesloten = b.opentOp && b.opentOp > nu;
      vak.className = gesloten ? "mini-envelop" : "mini-briefje";
      vak.dataset.punaise = String(Math.max(0, GEBRUIKERS.findIndex((g) => g.email === b.door)));
      if (!gesloten) {
        vak.style.background = kleuren[b.kleur] || (/^#[0-9a-f]{6}$/i.test(b.kleur) ? b.kleur : kleuren.geel);
        const tekst = document.createElement("span");
        tekst.textContent = b.tekst;
        // Donkere kleur gekozen? Dan lichte letters
        const licht = [1, 3, 5].map((i) => parseInt((/^#/.test(b.kleur) ? b.kleur : "#ffffff").slice(i, i + 2), 16));
        if (licht[0] * 0.3 + licht[1] * 0.59 + licht[2] * 0.11 < 120) tekst.style.color = "#fbf8f2";
        vak.append(tekst);
      }
      return vak;
    }),
  );
  tekenBriefjes();
}

/** Zoveel briefjes als er op het bord passen. Zijn het er weinig, dan worden ze groter en lees je er meer van. */
function tekenBriefjes() {
  const bord = $("bord-briefjes");
  if (!bord?.clientWidth || !bord.children.length) return;
  const { aantal, kolommen, maat } = passend(ruimte(bord), { n: bord.children.length, maat: 100, max: 230, kier: 16, vorm: 1.32 });
  const letter = Math.min(27, Math.max(17, maat * 0.135));
  bord.style.setProperty("--maat", `${maat}px`);
  bord.style.setProperty("--kolommen", kolommen);
  bord.style.setProperty("--letter", `${letter.toFixed(1)}px`);
  bord.style.setProperty("--regels", Math.max(2, Math.floor((maat / 1.32 - 26) / (letter * 1.02))));
  [...bord.children].forEach((briefje, i) => { briefje.hidden = i >= aantal; });
}

/** Een stukje tekst in een eigen element, zodat niemand html in zijn lijstje kan zetten. */
const stukje = (tag, klas, tekst) => Object.assign(document.createElement(tag), { className: klas, textContent: tekst });

/** De tegels die er al staan. Die blijven staan, zodat in het plaatje alleen beweegt wat erbij komt. */
const eigen = new Map();

// Hoe vol elk plaatje was toen je het hier voor het laatst zag. Heb je (of heeft de ander) sindsdien iets afgevinkt, dan
// zie je dat er alsnog bij komen zodra de tegel in beeld is.
const GEZIEN = "lijstjes-gezien";
const gezien = (() => { try { return JSON.parse(localStorage.getItem(GEZIEN)) || {}; } catch { return {}; } })();
const kijker = new IntersectionObserver((vakken) => vakken.forEach(({ target, isIntersecting }) => {
  const t = [...eigen.values()].find((q) => q.beeld === target);
  if (!t) return;
  t.inBeeld = isIntersecting;
  if (isIntersecting) setTimeout(() => t.inBeeld && laatZien(t), 300);
}), { threshold: 0.6 });
function laatZien(t) {
  t.beeld.zet(t.stuks);
  if (gezien[t.id] === t.stuks) return;
  gezien[t.id] = t.stuks;
  try { localStorage.setItem(GEZIEN, JSON.stringify(gezien)); } catch { /* dan zonder geheugen */ }
}

function maakTegel(l) {
  const t = { id: l.id, tegel: document.createElement("a"), naam: stukje("h2", "naam", ""), stand: stukje("span", "stand", ""), nu: stukje("span", "nu", ""), inBeeld: false };
  const inhoud = stukje("div", "tegel-inhoud", "");
  inhoud.append(t.naam, t.stand);
  t.tegel.href = `lijstjes/#${l.id}`;
  t.tegel.dataset.tegel = `lijst:${l.id}`;
  t.tegel.className = "tegel tegel-lijst";
  t.tegel.append(inhoud);
  eigen.set(l.id, t);
  return t;
}
function werkTegel(l) {
  const t = eigen.get(l.id) || maakTegel(l);
  const kleur = kleurVan(l.kleur);
  t.tegel.classList.toggle("donker", isDonker(kleur));
  t.tegel.style.setProperty("--kleur", kleur);
  t.tegel.classList.toggle("lang", /\S{12}/.test(l.naam));
  const volgende = l.dingen.filter((d) => !d.klaarOp).slice(0, 12);
  t.naam.textContent = l.naam;
  t.stand.textContent = l.af ? "Alles af" : l.totaal ? `${l.klaar} van ${l.totaal} klaar` : "Nog leeg";
  t.nu.replaceChildren(...volgende.map((d) => stukje("i", "", d.tekst)));
  if (volgende.length) t.stand.after(t.nu);
  else t.nu.remove();
  t.stuks = stukjes(l.klaar, l.totaal);
  if (t.plaat !== l.plaat) {
    t.plaat = l.plaat;
    if (t.beeld) kijker.unobserve(t.beeld);
    t.beeld?.remove();
    t.beeld = tafereel(l.plaat, Math.min(t.stuks, gezien[l.id] ?? t.stuks), 236);
    t.tegel.prepend(t.beeld);
    kijker.observe(t.beeld);
  } else if (t.inBeeld) laatZien(t);
  return t.tegel;
}

let blaadjes = ""; // wat er nu op de koelkast hangt
function werkLijstjesBij(lijsten) {
  const open = lijsten.filter((l) => !l.af);
  $("lijstjes-samenvatting").textContent = !lijsten.length ? "Maak er een" : !open.length ? "Alles af" : `${open.length} ${open.length === 1 ? "lijstje" : "lijstjes"} open`;
  const boven = (lijsten.length ? lijsten.slice(0, 6) : [{ naam: "Nog leeg", kleur: "geel", plaat: "slinger", dingen: [] }]).map((l) => ({ ...l, dingen: l.dingen.filter((d) => !d.klaarOp).slice(0, 14).map((d) => d.tekst) }));
  const sleutel = JSON.stringify(boven.map((l) => [l.naam, l.kleur, l.plaat, l.dingen]));
  if (blaadjes !== sleutel) {
    blaadjes = sleutel;
    $("lijstjes-blaadjes").replaceChildren(
      ...boven.map((l) => {
        const vel = document.createElement("span");
        vel.className = "mini-blaadje";
        vel.style.setProperty("--kleur", kleurVan(l.kleur));
        vel.append(magneet(l.plaat, l.naam), stukje("b", "", l.naam), ...l.dingen.map((tekst) => stukje("i", "", tekst)));
        return vel;
      }),
    );
  }

  const tegels = lijsten.filter((l) => opBeginscherm(l));
  for (const [id, t] of eigen) if (!tegels.some((l) => l.id === id)) { kijker.unobserve(t.beeld); t.tegel.remove(); eigen.delete(id); }
  // Tegels die er al liggen blijven liggen, want van een tegel die verplaatst wordt stopt de beweging
  tegels.map(werkTegel).forEach((tegel) => tegel.parentElement !== raster() && raster().append(tegel));
  legNeer();
}

/** Wat er nog komt: eerst wat een datum heeft, dan de rest op jullie eigen volgorde. Hoeveel je ziet hangt af van de maat. */
function komtNogHtml(plekken) {
  const nu = new Date();
  const vandaag = `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, "0")}-${String(nu.getDate()).padStart(2, "0")}`;
  const straks = (plek) => Boolean(plek.datum && plek.datum >= vandaag);
  const nogTeGaan = plekken.filter((plek) => !plek.bezocht);
  const metDatum = nogTeGaan.filter(straks).sort((a, b) => a.datum.localeCompare(b.datum));
  const rij = [...metDatum, ...nogTeGaan.filter((p) => !straks(p))].slice(0, 14);
  if (!rij.length) return "";
  const wanneer = (plek) => (straks(plek) ? new Date(`${plek.datum}T12:00`).toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "long" }) : plek.wanneer || "");
  return `<em>Komt nog</em><div>${rij.map((plek) => `<p><b>${veiligeTekst(plek.naam || "Nieuwe plek")}</b>${veiligeTekst(wanneer(plek))}</p>`).join("")}</div>`;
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
