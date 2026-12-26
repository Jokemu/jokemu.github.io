// Inloggen en uitloggen, gedeeld door de startpagina en de kaart.
//
// Verwacht een formulier met:
//   [data-namen]          leeg element waar de naamknoppen in komen
//   input[type=password]  het wachtwoordveld
//   [data-fout]           plek voor een foutmelding

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { auth, GEBRUIKERS } from "./firebase.js";

export function koppelInlogformulier(formulier) {
  const namenVak = formulier.querySelector("[data-namen]");
  const wachtwoord = formulier.querySelector("input[type=password]");
  const fout = formulier.querySelector("[data-fout]");
  let gekozen = GEBRUIKERS[0].email;

  function tekenNaamknoppen() {
    namenVak.replaceChildren(
      ...GEBRUIKERS.map((gebruiker) => {
        const knop = document.createElement("button");
        knop.type = "button";
        knop.textContent = gebruiker.naam;
        knop.setAttribute("aria-pressed", String(gebruiker.email === gekozen));
        knop.addEventListener("click", () => {
          gekozen = gebruiker.email;
          tekenNaamknoppen();
        });
        return knop;
      }),
    );
  }

  formulier.addEventListener("submit", async (event) => {
    event.preventDefault();
    fout.textContent = "";
    try {
      await signInWithEmailAndPassword(auth, gekozen, wachtwoord.value);
      wachtwoord.value = "";
    } catch (e) {
      fout.textContent =
        e?.code === "auth/network-request-failed"
          ? "Geen internet. Inloggen kan pas als je weer bereik hebt."
          : "Dat wachtwoord klopt niet.";
    }
  });

  tekenNaamknoppen();
}

/** Roept `callback(gebruiker)` aan bij in- en uitloggen (gebruiker is null als je uitgelogd bent). */
export function bijInlogWijziging(callback) {
  return onAuthStateChanged(auth, callback);
}

export function uitloggen() {
  return signOut(auth);
}
