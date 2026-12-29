// Mensen van buiten laten meehelpen met een lijstje. Een gast heeft geen account: hij opent een link met een geheime code en
// ziet dan alleen een kopie van dat ene lijstje. Bij de rest van de database komt hij niet, dat regelt firestore.rules.
//
//   gastlijsten/{code}                { naam, kleur, plaat, van, kopjes, dingen: { id: { tekst, kop, volg, klaar } } }
//   gastlijsten/{code}/neemt/{ding}   { wie, op } en bij iets extra's ook { tekst }; ding is een id van het lijstje, of extra1 tot extra20

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { collection, deleteDoc, doc, initializeFirestore, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { app, db as metInlog } from "./firebase.js";

let db = metInlog;
/** Voor de gastpagina: een eigen verbinding zonder inlog. Zo krijgt iedereen daar hetzelfde te zien, ook Jochem en Emma zelf. */
export const zonderInlog = () => { db = initializeFirestore(initializeApp(app.options, "gast"), {}); };

export const LANGSTE_NAAM = 30;
export const LANGSTE_EXTRA = 80;
const EXTRAS = Array.from({ length: 20 }, (_, i) => `extra${i + 1}`);

/** Een code die niet te raden is: 128 bits toeval. */
export const nieuweCode = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
export const isCode = (code) => /^[\w-]{22}$/.test(code);

// ---------- Voor jullie ----------

/** Zet de kopie neer, of werkt hem bij. Er gaat alleen in wat een gast mag zien. */
export const bewaarKopie = (code, kopie) => setDoc(doc(db, "gastlijsten", code), kopie);
export async function trekIn(code, dingen = []) {
  await deleteDoc(doc(db, "gastlijsten", code)); // eerst dit, dan is de link voor iedereen meteen verlopen
  await Promise.all(dingen.map((ding) => deleteDoc(doc(db, "gastlijsten", code, "neemt", ding))));
}

// ---------- Voor iedereen met de code ----------

/** Wie wat neemt: { ding: { wie, tekst } }. */
export const volgNeemt = (code, doe, fout) => onSnapshot(collection(db, "gastlijsten", code, "neemt"), (s) => doe(Object.fromEntries(s.docs.map((d) => [d.id, d.data()]))), fout);
export const volgKopie = (code, doe, fout) => onSnapshot(doc(db, "gastlijsten", code), (s) => doe(s.exists() ? s.data() : null), fout);
export const neem = (code, ding, wie) => setDoc(doc(db, "gastlijsten", code, "neemt", ding), { wie: wie.trim().slice(0, LANGSTE_NAAM), op: Date.now() });
export const laat = (code, ding) => deleteDoc(doc(db, "gastlijsten", code, "neemt", ding));
/** Iets meenemen dat niet op het lijstje staat. Geeft false als alle twintig plekken vol zijn. */
export function neemExtra(code, neemt, wie, tekst) {
  const vrij = EXTRAS.find((id) => !neemt[id]);
  if (!vrij) return false;
  return setDoc(doc(db, "gastlijsten", code, "neemt", vrij), { wie: wie.trim().slice(0, LANGSTE_NAAM), tekst: tekst.trim().slice(0, LANGSTE_EXTRA), op: Date.now() });
}
export const extrasVan = (neemt) => EXTRAS.filter((id) => neemt[id]?.tekst).map((id) => ({ id, ...neemt[id] }));
