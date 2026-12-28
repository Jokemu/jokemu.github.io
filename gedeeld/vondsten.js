// Wie heeft wat gevonden? Bewaard in de database bij `dorp`, als `gevonden-<naam>`: ieder schrijft in zijn eigen lijstje.
// Vinden jullie tegelijk hetzelfde, dan telt wie het eerst bij het loket was.
// Ook op het apparaat zelf, dus een vondst raakt niet kwijt als de database even niet wil.

import { doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { GEBRUIKERS, db, naamVan } from "./firebase.js";

const naam = (email) => naamVan(email).toLowerCase();
const lijstVan = (email) => doc(db, "dorp", `gevonden-${naam(email)}`);
const hier = (email) => `gevonden-${naam(email)}`;

function leesHier(email) {
  try {
    return JSON.parse(localStorage.getItem(hier(email)) || "{}") || {};
  } catch {
    return {};
  }
}

/**
 * Houdt bij wat er gevonden is. `bijWijziging` krijgt { "2026-12-27": { door, op, waar } } zodra beide lijstjes binnen
 * zijn, en daarna bij elke verandering. `lukt` is false als de database het loket niet kent (zie firestore.rules).
 */
export function volgVondsten(ik, bijWijziging) {
  const lijsten = {};
  let lukt = true;
  const stoppers = GEBRUIKERS.map(({ email }) => {
    const zelf = email.toLowerCase() === ik.toLowerCase();
    const klaar = (daar) => {
      const samen = zelf ? { ...leesHier(ik), ...daar } : daar;
      if (zelf && lukt && Object.keys(samen).length > Object.keys(daar).length) setDoc(lijstVan(ik), { weken: samen, door: ik }, { merge: true }).catch(() => {});
      lijsten[email] = samen;
      if (Object.keys(lijsten).length < GEBRUIKERS.length) return;
      const alles = {};
      for (const [door, weken] of Object.entries(lijsten))
        for (const [week, v] of Object.entries(weken)) if (!alles[week] || v.op < alles[week].op) alles[week] = { ...v, door };
      bijWijziging(alles, lukt);
    };
    return onSnapshot(
      lijstVan(email),
      (snapshot) => klaar(snapshot.data()?.weken || {}),
      () => {
        lukt = false;
        klaar({});
      },
    );
  });
  return () => stoppers.forEach((stop) => stop());
}

/** Levert het ding van deze week in. */
export function leverIn(ik, week, waar) {
  const vondst = { op: Date.now(), waar };
  try {
    localStorage.setItem(hier(ik), JSON.stringify({ ...leesHier(ik), [week]: vondst }));
  } catch {}
  setDoc(lijstVan(ik), { weken: { [week]: vondst }, door: ik }, { merge: true }).catch(() => {});
  return { ...vondst, door: ik };
}
