// Zelf kiezen: welk beginscherm je ziet, en wat er in de garage plat, een beetje of echt 3D is.
//
// Elke tik wordt meteen bewaard, alleen voor jezelf: op dit apparaat (dan staat het er de volgende keer direct), en in
// de database, zodat je telefoon en je computer hetzelfde laten zien. In de database staat het bij "dorp", als
// beginscherm-<naam>. Daar staat ook bij hoe je de tegels hebt neergelegd (`tegels`, zie indeling.js). Mag dat niet van de regels, dan blijft het gewoon op dit apparaat.

import { doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db } from "../gedeeld/firebase.js";
import { alsTekst, schoneIndeling } from "./indeling.js?v=1";

const DRIE = [["plat", "Plat"], ["beetje", "Beetje"], ["3d", "3D"]];

/** Per rij: naam in de code, naam op het scherm, en waar je uit kunt kiezen. */
const RIJEN = [
  ["muur", "Muur", DRIE],
  ["lamp", "Lamp", DRIE],
  ["bord", "Prikbord", DRIE],
  ["plank", "Plank", DRIE],
  ["spiegel", "Spiegel", [["plat", "Plat"], ["slank", "Slank"], ["3d", "3D"], ["geen", "Geen"]]],
  ["kast", "Meterkast", DRIE],
  ["dash", "Dashboard", DRIE],
];
const VERSIES = [["nieuw", "De garage"], ["oud", "Oude versie"]];

/** Zo ziet het eruit als je nog niks gekozen hebt: de oude versie. De garage zie je pas als je die zelf kiest. */
const STANDAARD = { versie: "oud", muur: "beetje", lamp: "beetje", bord: "beetje", plank: "beetje", spiegel: "3d", kast: "3d", dash: "3d" };

/** Alles in één keer. Een spiegel die "een beetje" is, is de slanke. */
const alles = (hoe) => Object.fromEntries(RIJEN.map(([id]) => [id, id === "spiegel" && hoe === "beetje" ? "slank" : hoe]));

let wie = "";
let keuze = { ...STANDAARD, tegels: {}, op: 0 };
let toon = () => {};
let blad = null;

// ---------------------------------------------------------------------------
// Bewaren
// ---------------------------------------------------------------------------

const sleutel = () => `safespace-beginscherm-${wie}`;
const plek = () => doc(db, "dorp", `beginscherm-${wie}`);

/** Alleen keuzes die bestaan. Wat ontbreekt wordt de standaard. */
function schoon(ruw) {
  const goed = { ...STANDAARD, tegels: schoneIndeling(ruw.tegels), op: Number(ruw.op) || 0 };
  for (const [id, , opties] of [["versie", "", VERSIES], ...RIJEN]) {
    if (opties.some(([waarde]) => waarde === ruw[id])) goed[id] = ruw[id];
  }
  return goed;
}

function leesHier() {
  try {
    const ruw = JSON.parse(localStorage.getItem(sleutel()) || "null");
    return ruw && schoon(ruw);
  } catch {
    return null;
  }
}

function bewaarHier() {
  try {
    localStorage.setItem(sleutel(), JSON.stringify(keuze));
  } catch {}
}

function kies(nieuw) {
  keuze = { ...keuze, ...nieuw, op: Date.now() };
  bewaarHier();
  toon(keuze);
  tekenBlad();
  setDoc(plek(), keuze).then(
    () => meld("Bewaard, ook voor je andere apparaten."),
    (fout) => {
      console.warn("Keuze alleen op dit apparaat bewaard:", fout?.code || fout);
      meld("Bewaard, maar alleen op dit apparaat.");
    },
  );
}

/** Zo liggen de tegels nu, op een telefoon of op een computer. Zonder `rijen` geldt de standaard weer. */
export function bewaarTegels(vorm, rijen) {
  const tegels = { ...keuze.tegels };
  if (rijen) tegels[vorm] = alsTekst(rijen);
  else delete tegels[vorm];
  kies({ tegels });
}

/**
 * Roept `toonKeuze(keuze)` aan zodra bekend is wat `naam` gekozen heeft, en daarna bij elke verandering.
 * Geeft een functie terug om te stoppen (bij uitloggen).
 */
export function volgKeuze(naam, toonKeuze) {
  wie = naam;
  toon = toonKeuze;
  const hier = leesHier();
  keuze = hier || { ...STANDAARD, tegels: {}, op: 0 };

  let getoond = false;
  const eersteKeer = () => {
    if (getoond) return;
    getoond = true;
    toon(keuze);
  };
  if (hier) eersteKeer();
  // Nieuw op dit apparaat? Even op de database wachten, anders zie je eerst de verkeerde versie
  const wacht = setTimeout(eersteKeer, 1500);

  const stop = onSnapshot(
    plek(),
    (snapshot) => {
      const daar = snapshot.data();
      if (daar && schoon(daar).op > keuze.op) {
        keuze = schoon(daar);
        bewaarHier();
        getoond = true;
        toon(keuze);
        tekenBlad();
      } else if (daar || !snapshot.metadata.fromCache) {
        eersteKeer();
      }
    },
    (fout) => {
      console.warn("Keuze niet uit de database:", fout?.code || fout);
      eersteKeer();
    },
  );
  return () => {
    clearTimeout(wacht);
    stop();
    blad?.close();
  };
}

// ---------------------------------------------------------------------------
// Het blad met keuzes. De garage blijft erboven (telefoon) of ernaast (computer) in beeld.
// ---------------------------------------------------------------------------

const knoppen = (id, opties) =>
  opties.map(([waarde, naam]) => `<button type="button" data-id="${id}" data-waarde="${waarde}">${naam}</button>`).join("");
const rij = (id, naam, opties) =>
  `<div class="kies-rij"><span id="kies-${id}">${naam}</span><div class="kies-uit" role="group" aria-labelledby="kies-${id}">${knoppen(id, opties)}</div></div>`;

function maakBlad() {
  blad = document.createElement("dialog");
  blad.className = "kiezen";
  blad.setAttribute("aria-labelledby", "kiezen-titel");
  blad.innerHTML = `
    <header>
      <h2 id="kiezen-titel" tabindex="-1" autofocus>Zelf kiezen</h2>
      <button class="kies-klaar" type="button">Klaar</button>
    </header>
    <div class="kies-lijst">
      <div class="kies-uit kies-versie" role="group" aria-label="Beginscherm">${knoppen("versie", VERSIES)}</div>
      <p class="kies-oud">Het beginscherm met tegels. Tik op De garage voor het nieuwe, daar kun je ook kiezen wat plat of 3D is.</p>
      <div class="kies-garage">
        ${rij("alles", "Alles", DRIE)}
        ${RIJEN.map((r) => rij(...r)).join("")}
      </div>
    </div>
    <footer><p role="status"></p><button class="kies-terug" type="button">Standaard</button></footer>`;
  document.body.append(blad);

  blad.addEventListener("click", (e) => {
    if (e.target === blad || e.target.closest(".kies-klaar")) return blad.close(); // ook als je naast het blad tikt
    if (e.target.closest(".kies-terug")) return kies({ ...STANDAARD, versie: keuze.versie });
    const knop = e.target.closest("[data-id]");
    if (!knop) return;
    const { id, waarde } = knop.dataset;
    if (id !== "alles") kijkNaar(id);
    kies(id === "alles" ? alles(waarde) : { [id]: waarde });
  });
  blad.addEventListener("close", () => {
    document.documentElement.classList.remove("kiest");
    kijkNaar("");
  });
}

/** Op de telefoon schuift de garage omhoog als je iets kiest dat achter het blad zit. */
function kijkNaar(id) {
  document.documentElement.dataset.kijk = { plank: "plank", kast: "dash", dash: "dash" }[id] || "";
}

function meld(tekst) {
  if (blad) blad.querySelector("[role=status]").textContent = tekst;
}

function tekenBlad() {
  if (!blad) return;
  blad.dataset.versie = keuze.versie;
  const zelfde = (doel) => Object.entries(doel).every(([id, waarde]) => keuze[id] === waarde);
  blad.querySelectorAll("[data-id]").forEach((knop) => {
    const { id, waarde } = knop.dataset;
    knop.setAttribute("aria-pressed", String(id === "alles" ? zelfde(alles(waarde)) : keuze[id] === waarde));
  });
}

export function openKiezen() {
  if (!blad) maakBlad();
  tekenBlad();
  meld("Elke tik wordt meteen bewaard, alleen voor jou.");
  document.documentElement.classList.add("kiest");
  blad.showModal();
  blad.querySelector(".kies-lijst").scrollTop = 0;
}
