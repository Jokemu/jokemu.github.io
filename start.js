// Startpagina: inloggen en daarna de tegels met live gegevens.

import {
  collection,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan } from "./gedeeld/firebase.js";
import { koppelInlogformulier, bijInlogWijziging, uitloggen } from "./gedeeld/inloggen.js";
import {
  EILAND,
  vloeiendeLijn,
  opVolgorde,
  routePlekken,
  veiligeTekst,
} from "./gedeeld/kaart.js?v=202612192251";

// ---------------------------------------------------------------------------
// Onderdelen op de startpagina
//
// Iets nieuws toevoegen? Zet er een regel bij. Zonder eigen stijl krijgt het
// automatisch een witte tegel ("algemeen"), bijvoorbeeld:
//   { id: "recepten", label: "Samen koken", titel: "Recepten", sub: "Wat eten we?", link: "recepten/" }
// ---------------------------------------------------------------------------

const ONDERDELEN = [
  { id: "klussen", stijl: "porsche", titel: "De 924", link: "klussen/" },
  { id: "kaart", stijl: "kaart", titel: "De kaart", link: "kaart/" },
  { id: "bord", stijl: "bord", titel: "Het bord", link: "bord/" },
  { id: "kip", stijl: "kip", titel: "De orakelkip", link: "kip/" },
  { id: "quotes", stijl: "quotes", titel: "De tegeltjesmuur", link: "quotes/" },
];

const SOORTEN_KLUSSEN = ["Nodig", "Comfort", "Esthetisch"];

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// Tegels opbouwen
// ---------------------------------------------------------------------------

const TEGELS = {
  porsche: () => `
    <div class="tegel-inhoud">
      <div class="porsche-kop">
        <div>
          <div class="bovenschrift">Klusjeslijst</div>
          <div class="porsche-titel">De <em>924</em></div>
        </div>
        ${wijzerSvg("tegel")}
      </div>
      <div class="balken">
        ${SOORTEN_KLUSSEN.map(
          (soort) => `
          <div class="balk">
            <span>${soort}</span>
            <span class="balk-spoor"><span class="balk-vulling" data-balk="${soort}"></span></span>
            <span class="balk-telling" data-telling="${soort}">–</span>
          </div>`,
        ).join("")}
      </div>
      <div class="tegel-voet">
        <span id="klussen-samenvatting">Laden…</span>
        ${pijlSvg("#efede8")}
      </div>
    </div>`,

  kaart: (onderdeel) => `
    <div class="minikaart" aria-hidden="true">${minikaartSvg()}</div>
    <div class="tegel-inhoud">
      <div>
        <div class="bovenschrift">Plannen</div>
        <div class="kaart-titel">${veiligeTekst(onderdeel.titel)}</div>
      </div>
      <div class="volgende" id="kaart-volgende"></div>
      <div class="tegel-voet">
        <div>
          <div class="stippen" id="kaart-stippen"></div>
          <div id="kaart-samenvatting">Laden…</div>
        </div>
        ${pijlSvg("#3b3326")}
      </div>
    </div>`,

  bord: (onderdeel) => `
    <div class="bord-briefjes" aria-hidden="true">
      <span class="mini-briefje" style="background: #f6e7a8; transform: rotate(-6deg)"></span>
      <span class="mini-briefje" style="background: #cfe0ee; transform: rotate(5deg); opacity: .55"></span>
      <span class="mini-envelop"></span>
    </div>
    <div class="tegel-inhoud">
      <div>
        <div class="bovenschrift">Briefjes</div>
        <div class="bord-titel">${veiligeTekst(onderdeel.titel)}</div>
      </div>
      <div class="tegel-voet">
        <span id="bord-samenvatting">Laden…</span>
        ${pijlSvg("#2b2925")}
      </div>
    </div>`,

  kip: (onderdeel) => `
    <svg class="kip-ei" viewBox="0 0 70 92" aria-hidden="true">
      <defs>
        <radialGradient id="tegel-ei" gradientUnits="userSpaceOnUse" cx="27" cy="28" r="78">
          <stop offset="0" stop-color="#fff8e2" /><stop offset=".45" stop-color="#f3d68e" /><stop offset="1" stop-color="#c8913a" />
        </radialGradient>
      </defs>
      <path d="M35 2 C58 2 70 40 70 58 C70 78 55 90 35 90 C15 90 0 78 0 58 C0 40 12 2 35 2 Z" fill="url(#tegel-ei)" />
      <ellipse cx="24" cy="24" rx="7" ry="11" fill="#fff" opacity=".35" transform="rotate(-20 24 24)" />
    </svg>
    <div class="tegel-inhoud">
      <div>
        <div class="bovenschrift">Elke week</div>
        <div class="kip-titel">${veiligeTekst(onderdeel.titel)}</div>
      </div>
      <div class="tegel-voet">
        <span id="kip-samenvatting">Laden…</span>
        ${pijlSvg("#f4ead6")}
      </div>
    </div>`,

  quotes: (onderdeel) => `
    <div class="tegel-inhoud">
      <div>
        <div class="bovenschrift">Quotes</div>
        <div class="quotes-titel">${veiligeTekst(onderdeel.titel)}</div>
      </div>
      <p class="mini-tegeltje" id="quotes-voorbeeld">“…”</p>
      <div class="tegel-voet">
        <span id="quotes-samenvatting">Laden…</span>
        ${pijlSvg("#1f4e9a")}
      </div>
    </div>`,

  algemeen: (onderdeel) => `
    <div class="tegel-inhoud">
      <div>
        <div class="bovenschrift">${veiligeTekst(onderdeel.label)}</div>
        <div class="algemeen-titel">${veiligeTekst(onderdeel.titel || onderdeel.id)}</div>
      </div>
      <div class="tegel-voet">
        <span>${veiligeTekst(onderdeel.sub || "Openen")}</span>
        ${pijlSvg("#1c1b19")}
      </div>
    </div>`,
};

function tekenTegels() {
  const vak = $("tegels");
  const weinig = ONDERDELEN.length <= 2;
  vak.classList.toggle("weinig", weinig);

  vak.replaceChildren(
    ...ONDERDELEN.map((onderdeel, i) => {
      const stijl = TEGELS[onderdeel.stijl] ? onderdeel.stijl : "algemeen";
      const tegel = document.createElement("a");
      tegel.href = onderdeel.link;
      tegel.className = `tegel tegel-${stijl}`;
      tegel.classList.toggle("groot", weinig || i === 0);
      tegel.setAttribute("aria-label", onderdeel.titel || onderdeel.id);
      tegel.innerHTML = TEGELS[stijl](onderdeel);
      return tegel;
    }),
  );
}

// ---------------------------------------------------------------------------
// Tekeningen
// ---------------------------------------------------------------------------

function pijlSvg(kleur) {
  return `
    <span class="pijl" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="${kleur}" stroke-width="1.6"
              stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>`;
}

/** Ronde teller zoals in het dashboard van de 924. `naam` maakt de id's uniek (er kunnen er twee op de pagina staan). */
function wijzerSvg(naam) {
  let streepjes = "";
  for (let i = 0; i <= 20; i++) {
    const hoek = ((135 + 13.5 * i) * Math.PI) / 180;
    const groot = i % 5 === 0;
    const binnen = groot ? 34 : 37;
    const punt = (straal) => [
      (50 + straal * Math.cos(hoek)).toFixed(2),
      (50 + straal * Math.sin(hoek)).toFixed(2),
    ];
    const [x1, y1] = punt(binnen);
    const [x2, y2] = punt(41);
    streepjes += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff"
      stroke-opacity="${groot ? 0.85 : 0.4}" stroke-width="${groot ? 1.6 : 0.9}" stroke-linecap="round" />`;
  }

  return `
    <svg class="wijzer" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="${naam}-rand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5a5d62" />
          <stop offset=".5" stop-color="#1d1e21" />
          <stop offset="1" stop-color="#3a3c40" />
        </linearGradient>
        <radialGradient id="${naam}-plaat" cx="50%" cy="38%" r="65%">
          <stop offset="0" stop-color="#222326" />
          <stop offset="1" stop-color="#060607" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48.5" fill="url(#${naam}-rand)" />
      <circle cx="50" cy="50" r="45" fill="url(#${naam}-plaat)" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2.4"
              stroke-dasharray="141.4 999" transform="rotate(135 50 50)" stroke-linecap="round" />
      <circle class="wijzer-boog" id="${naam}-boog" cx="50" cy="50" r="30" fill="none" stroke="#e0102b"
              stroke-width="2.4" stroke-dasharray="0 999" transform="rotate(135 50 50)" stroke-linecap="round" />
      ${streepjes}
      <text id="${naam}-procent" x="50" y="74" text-anchor="middle"
            style="font: 700 10px Archivo, sans-serif; font-stretch: 125%; fill: #fff">–</text>
      <g class="wijzer-naald" id="${naam}-naald">
        <path d="M47 50 L50 48.6 L86 50 L50 51.4 Z" fill="#ff2a3a" />
      </g>
      <circle cx="50" cy="50" r="5.2" fill="#1b1c1f" stroke="#45484d" stroke-width=".8" />
      <circle cx="50" cy="50" r="1.5" fill="#e0102b" />
    </svg>`;
}

/** Het eiland in het klein, met kustringen; spelden en route vult werkKaartBij() in. */
function minikaartSvg() {
  const zee = "#dfdac4";
  const ringen = [
    [30, "#7d8c7b", 0.16],
    [27, zee, 1],
    [18, "#7d8c7b", 0.28],
    [16, zee, 1],
    [8, "#7d8c7b", 0.4],
    [6, zee, 1],
  ]
    .map(
      ([dikte, kleur, dekking]) =>
        `<use href="#mini-eiland" fill="none" stroke="${kleur}" stroke-width="${dikte}" opacity="${dekking}" />`,
    )
    .join("");

  return `
    <svg viewBox="0 120 390 610" preserveAspectRatio="xMaxYMid meet">
      <defs><path id="mini-eiland" d="${EILAND}" /></defs>
      ${ringen}
      <use href="#mini-eiland" fill="#efe3c0" />
      <use href="#mini-eiland" fill="none" stroke="#5a4d33" stroke-width="1.6" />
      <path id="mini-route" d="" fill="none" stroke="#a4442b" stroke-width="2.6"
            stroke-dasharray="3 8" stroke-linecap="round" />
      <g id="mini-spelden"></g>
    </svg>`;
}

function miniSpeld(plek) {
  const kleur = plek.bezocht ? "#8a8256" : "#a4442b";
  return `
    <g transform="translate(${plek.x - 13} ${plek.y - 33}) scale(1.4)">
      <path d="M9.3 23.6 C9.3 23.6 1.4 14.3 1.4 8.6 A7.9 7.9 0 0 1 17.2 8.6 C17.2 14.3 9.3 23.6 9.3 23.6 Z"
            fill="${kleur}" stroke="#3b3326" stroke-width=".9" />
      <circle cx="9.3" cy="8.6" r="2.9" fill="#f3ebd6" />
    </g>`;
}

/** Zet de naald en de rode boog van een wijzer op `deel` (0 tot 1). */
function zetWijzer(naam, deel) {
  $(`${naam}-boog`)?.setAttribute("stroke-dasharray", `${(141.4 * deel).toFixed(1)} 999`);
  const naald = $(`${naam}-naald`);
  if (naald) naald.style.transform = `rotate(${135 + 270 * deel}deg)`;
}

// ---------------------------------------------------------------------------
// Live gegevens in de tegels zetten
// ---------------------------------------------------------------------------

function werkKlussenBij(klussen) {
  const klaar = klussen.filter((klus) => klus.klaar).length;
  const totaal = klussen.length;
  const deel = totaal ? klaar / totaal : 0;
  const open = totaal - klaar;

  zetWijzer("tegel", deel);
  const procent = $("tegel-procent");
  if (procent) procent.textContent = `${Math.round(deel * 100)}%`;

  for (const soort of SOORTEN_KLUSSEN) {
    const vanSoort = klussen.filter((klus) => klus.soort === soort);
    const klaarVanSoort = vanSoort.filter((klus) => klus.klaar).length;
    const vulling = document.querySelector(`[data-balk="${soort}"]`);
    const telling = document.querySelector(`[data-telling="${soort}"]`);
    if (vulling)
      vulling.style.width = `${vanSoort.length ? (klaarVanSoort / vanSoort.length) * 100 : 0}%`;
    if (telling) telling.textContent = `${klaarVanSoort}/${vanSoort.length}`;
  }

  const samenvatting = $("klussen-samenvatting");
  if (samenvatting)
    samenvatting.innerHTML = `<strong>${open}</strong> ${open === 1 ? "klus" : "klussen"} open`;
}

function werkKaartBij(allePlekken) {
  const plekken = opVolgorde(allePlekken);
  const bezocht = plekken.filter((plek) => plek.bezocht).length;

  $("mini-route")?.setAttribute("d", vloeiendeLijn(routePlekken(plekken)));
  const spelden = $("mini-spelden");
  if (spelden) spelden.innerHTML = plekken.map(miniSpeld).join("");

  const stippen = $("kaart-stippen");
  if (stippen) {
    stippen.innerHTML = plekken
      .map((plek) => `<span class="stip${plek.bezocht ? " bezocht" : ""}"></span>`)
      .join("");
  }

  const samenvatting = $("kaart-samenvatting");
  if (samenvatting) {
    samenvatting.textContent = plekken.length
      ? `${bezocht} van ${plekken.length} plekken bezocht`
      : "Nog geen plekken";
  }

  const volgende = $("kaart-volgende");
  if (volgende) volgende.innerHTML = volgendeStopHtml(plekken);
}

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

function werkKipBij(weken, ikSleutel) {
  const samenvatting = $("kip-samenvatting");
  if (!samenvatting) return;
  const deze = weken[huidigeWeekId()] || {};
  const kuikens = Object.values(weken).filter(
    (w) => Object.keys(w.antwoorden || {}).length >= 2,
  ).length;
  if (!deze.geopend?.[ikSleutel]) samenvatting.textContent = "Er ligt een nieuw ei!";
  else if (!deze.antwoorden?.[ikSleutel]) samenvatting.textContent = "Jij moet nog antwoorden";
  else
    samenvatting.textContent =
      kuikens === 1 ? "1 kuiken op het erf" : `${kuikens} kuikens op het erf`;
}

function werkQuotesBij(quotes) {
  const samenvatting = $("quotes-samenvatting");
  const voorbeeld = $("quotes-voorbeeld");
  if (samenvatting)
    samenvatting.textContent = quotes.length === 1 ? "1 tegeltje" : `${quotes.length} tegeltjes`;
  if (voorbeeld) {
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    voorbeeld.textContent = quote ? `“${quote.tekst}”` : "“Nog niemand heeft iets geks gezegd.”";
  }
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
    (dicht ? ` · ${dicht} ${dicht === 1 ? "envelop" : "enveloppen"}` : "");
}

/** Eerstvolgende plek met een datum; anders de eerste met een jaar of seizoen. */
function volgendeStopHtml(plekken) {
  const vandaag = new Date().toISOString().slice(0, 10);
  const nogTeGaan = plekken.filter((plek) => !plek.bezocht);
  const metDatum = nogTeGaan
    .filter((plek) => plek.datum && plek.datum >= vandaag)
    .sort((a, b) => a.datum.localeCompare(b.datum));
  const plek = metDatum[0] || nogTeGaan.find((p) => p.wanneer);

  if (!plek) return nogTeGaan.length ? "Nog niets gepland<b>Prik een datum</b>" : "";

  const wanneer =
    plek.datum && plek.datum >= vandaag
      ? new Date(`${plek.datum}T12:00`).toLocaleDateString("nl-NL", {
          weekday: "short",
          day: "numeric",
          month: "long",
        })
      : plek.wanneer;

  return `Volgende stop<b>${veiligeTekst(plek.naam || "Nieuwe plek")}</b>${veiligeTekst(wanneer)}`;
}

// ---------------------------------------------------------------------------
// Opstarten
// ---------------------------------------------------------------------------

tekenTegels();
$("inlog-wijzer").innerHTML = wijzerSvg("inlog");
$("inlog-procent").textContent = "";
koppelInlogformulier($("inloggen"));

// De wijzer op de inlogpagina zwaait even uit, net als bij de klusjeslijst
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  setTimeout(() => zetWijzer("inlog", 1), 300);
  setTimeout(() => zetWijzer("inlog", 0.35), 1300);
}
$("uitloggen").addEventListener("click", uitloggen);

let stopLuisteren = [];

bijInlogWijziging((gebruiker) => {
  stopLuisteren.forEach((stop) => stop());
  stopLuisteren = [];

  const ingelogd = Boolean(gebruiker);
  $("inlogscherm").hidden = ingelogd;
  $("startpagina").hidden = !ingelogd;
  if (!ingelogd) return;
  $("begroeting").textContent = `Hoi ${naamVan(gebruiker.email)}`;

  stopLuisteren.push(
    onSnapshot(
      collection(db, "klussen"),
      (snapshot) => werkKlussenBij(snapshot.docs.map((doc) => doc.data())),
      () => ($("klussen-samenvatting").textContent = "Openen"),
    ),
    onSnapshot(
      collection(db, "plannen"),
      (snapshot) => werkKaartBij(snapshot.docs.map((doc) => doc.data())),
      () => ($("kaart-samenvatting").textContent = "Openen"),
    ),
    onSnapshot(
      collection(db, "orakel"),
      (snapshot) =>
        werkKipBij(
          Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data()])),
          String(gebruiker.email || "")
            .toLowerCase()
            .split("@")[0],
        ),
      () => ($("kip-samenvatting").textContent = "Openen"),
    ),
    onSnapshot(
      collection(db, "quotes"),
      (snapshot) => werkQuotesBij(snapshot.docs.map((d) => d.data())),
      () => ($("quotes-samenvatting").textContent = "Openen"),
    ),
    onSnapshot(
      collection(db, "briefjes"),
      (snapshot) => werkBordBij(snapshot.docs.map((doc) => doc.data())),
      () => ($("bord-samenvatting").textContent = "Openen"),
    ),
  );
});
