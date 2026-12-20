// Reacties: een hartje, lach, ster of duim op briefjes, quotes en kip-antwoorden.
//
// In de database staat bij een item:
//   reacties: { "jochem@...": { soort: "hart", op: 1734730000000 }, "emma@...": { ... } }
// Iedereen heeft dus één reactie per item. Nog eens op dezelfde tikken haalt hem weg.
//
// Gebruik op een pagina:
//   const balk = reactieBalk(item, ikEmail, (soort) => { ...opslaan met reactieWijziging()... });
//   const klein = reactiesKlein(item);   // alleen de gekozen icoontjes, om ergens op te tonen
// Vergeet de stijl niet: <link rel="stylesheet" href="../gedeeld/reacties.css" />

import { deleteField } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { naamVan } from "./firebase.js";

export const REACTIES = {
  hart: {
    naam: "Hartje",
    svg: `<path d="M12 20.2s-7.4-4.5-7.4-10.4A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.4 2.6c0 5.9-7.4 10.4-7.4 10.4Z" />`,
  },
  lach: {
    naam: "Lach",
    svg: `<circle cx="12" cy="12" r="8.4" />
          <path class="lijn" d="M8.4 13.6c.9 1.6 2.2 2.4 3.6 2.4s2.7-.8 3.6-2.4" />
          <circle class="oog" cx="9.3" cy="9.8" r="1.1" /><circle class="oog" cx="14.7" cy="9.8" r="1.1" />`,
  },
  ster: {
    naam: "Ster",
    svg: `<path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8Z" />`,
  },
  duim: {
    naam: "Duim",
    svg: `<path d="M7.4 10.4h-2a1 1 0 0 0-1 1v7.2a1 1 0 0 0 1 1h2Z" />
          <path d="M9 19.6h7.3a2 2 0 0 0 2-1.6l1.1-5.4a1.8 1.8 0 0 0-1.8-2.2h-4.1l.7-3.3a1.7 1.7 0 0 0-3.1-1.2L9 10.6Z" />`,
  },
};

const icoon = (soort) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" class="reactie-icoon reactie-${soort}">${REACTIES[soort].svg}</svg>`;

/** Wie reageerde met wat: [{ email, soort, op }] (alleen bekende soorten). */
export function reactiesVan(item) {
  return Object.entries(item?.reacties || {})
    .filter(([, r]) => r && REACTIES[r.soort])
    .map(([email, r]) => ({ email, soort: r.soort, op: r.op || 0 }));
}

/** De rij met vier knoppen om te reageren. */
export function reactieBalk(item, ikEmail, kiesReactie) {
  const balk = document.createElement("div");
  balk.className = "reacties";
  balk.setAttribute("role", "group");
  balk.setAttribute("aria-label", "Reageren");

  const alle = reactiesVan(item);
  const mijn = alle.find((r) => r.email === ikEmail)?.soort;

  for (const soort of Object.keys(REACTIES)) {
    const wie = alle.filter((r) => r.soort === soort && r.email !== ikEmail);
    const knop = document.createElement("button");
    knop.type = "button";
    knop.className = "reactie-knop";
    knop.classList.toggle("van-ander", wie.length > 0);
    knop.setAttribute("aria-pressed", String(mijn === soort));
    knop.title = [REACTIES[soort].naam, ...wie.map((r) => `van ${naamVan(r.email)}`)].join(" · ");
    knop.innerHTML =
      icoon(soort) +
      wie.map((r) => `<span class="reactie-wie">${naamVan(r.email).charAt(0)}</span>`).join("");
    knop.addEventListener("click", (event) => {
      event.stopPropagation();
      kiesReactie(soort);
    });
    balk.append(knop);
  }
  return balk;
}

/** Alleen de gekozen reacties, klein, om op een briefje of tegeltje te tonen. */
export function reactiesKlein(item) {
  const alle = reactiesVan(item);
  if (!alle.length) return null;
  const rij = document.createElement("span");
  rij.className = "reacties-klein";
  rij.setAttribute(
    "aria-label",
    alle.map((r) => `${REACTIES[r.soort].naam} van ${naamVan(r.email)}`).join(", "),
  );
  rij.innerHTML = alle.map((r) => icoon(r.soort)).join("");
  return rij;
}

/**
 * Past de reactie meteen lokaal toe (voelt sneller) en geeft terug wat er in de
 * database moet, voor setDoc(..., { merge: true }).
 */
export function reactieWijziging(item, ikEmail, soort) {
  const weghalen = item.reacties?.[ikEmail]?.soort === soort;
  const nieuw = { soort, op: Date.now() };

  item.reacties = { ...(item.reacties || {}) };
  if (weghalen) delete item.reacties[ikEmail];
  else item.reacties[ikEmail] = nieuw;

  return { reacties: { [ikEmail]: weghalen ? deleteField() : nieuw } };
}
