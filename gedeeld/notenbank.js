// De kluis van de Notenbank: wat er van wie geleend is, en wat er al terug is. In de database als één briefje,
// `dorp/notenbank` (daar zijn geen nieuwe regels voor nodig), en ook op het apparaat zelf. Bedragen staan in centen.
// `slot` is de geheime volgorde van de potten; die staat dus niet in de code.
//
//   { slot: ["walnoot", …], leningen: { id: { nr, lener, gever, bedrag, waarvoor, afspraak: { soort: "vrij" | "maand" | "datum", bedrag, datum },
//                       regels: ["…"] of null, op, door, getekend, betalingen: { id: { bedrag, op, door } } } } }

import { deleteField, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db } from "./firebase.js";

const HIER = "notenbank";
const lees = () => { try { return JSON.parse(localStorage.getItem(HIER) || "{}") || {}; } catch { return {}; } };
const schrijf = (wat) => { try { localStorage.setItem(HIER, JSON.stringify(wat)); } catch {} };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const heel = (x) => Number.isInteger(x) && x > 0;

/** Van alles in de database een nette lijst, de nieuwste lening eerst. Wat niet klopt doet niet mee. */
export function leningenVan(stand) {
  return Object.entries(stand.leningen || {})
    .filter(([, l]) => l && heel(l.bedrag) && l.lener && l.gever)
    .map(([sleutel, l]) => {
      const betalingen = Object.entries(l.betalingen || {}).filter(([, b]) => b && heel(b.bedrag)).map(([k, b]) => ({ ...b, id: k })).sort((a, b) => a.op - b.op);
      const terug = betalingen.reduce((som, b) => som + b.bedrag, 0);
      return { ...l, id: sleutel, betalingen, terug, open: Math.max(0, l.bedrag - terug) };
    })
    .sort((a, b) => b.op - a.op);
}

/** Houdt de kluis bij. `bijWijziging` krijgt ({ leningen, slot }, lukt). */
export function volgNotenbank(ik, bijWijziging) {
  let [stand, lukt] = [lees(), true];
  const meld = () => bijWijziging({ leningen: leningenVan(stand), slot: Array.isArray(stand.slot) && stand.slot.length === 4 ? stand.slot : null }, lukt);
  const fout = () => { lukt = false; meld(); };
  const plek = doc(db, "dorp", "notenbank");
  const stop = onSnapshot(plek, (s) => { lukt = true; if (s.exists()) schrijf((stand = s.data())); meld(); }, fout);
  const zet = (wat) => { try { setDoc(plek, wat, { merge: true }).catch(fout); } catch (e) { console.warn("De kluis kon dit niet bewaren", e); fout(); } };
  const pas = (sleutel, wat) => {
    stand = { ...stand, leningen: { ...stand.leningen, [sleutel]: { ...stand.leningen?.[sleutel], ...wat } } };
    schrijf(stand);
    meld();
  };
  return {
    stop,
    /** Nieuwe lening. Geeft het id terug. */
    leen({ lener, gever, bedrag, waarvoor, afspraak, regels }) {
      const sleutel = id();
      const nr = Math.max(0, ...Object.values(stand.leningen || {}).map((l) => l?.nr || 0)) + 1;
      const lening = { nr, lener, gever, bedrag, waarvoor: waarvoor || "", afspraak, regels: regels || null, op: Date.now(), door: ik, getekend: null, betalingen: {} };
      zet({ leningen: { [sleutel]: lening } });
      pas(sleutel, lening);
      return sleutel;
    },
    betaal(sleutel, bedrag) {
      const b = { bedrag, op: Date.now(), door: ik };
      const k = id();
      zet({ leningen: { [sleutel]: { betalingen: { [k]: b } } } });
      pas(sleutel, { betalingen: { ...stand.leningen[sleutel]?.betalingen, [k]: b } });
    },
    /** Een vergissing weghalen. */
    haalWeg(sleutel, k) {
      const { [k]: _, ...over } = stand.leningen[sleutel]?.betalingen || {};
      zet({ leningen: { [sleutel]: { betalingen: { [k]: deleteField() } } } });
      pas(sleutel, { betalingen: over });
    },
    teken(sleutel, ja) {
      const getekend = ja ? Date.now() : null;
      zet({ leningen: { [sleutel]: { getekend } } });
      pas(sleutel, { getekend });
    },
    zetSlot(slot) {
      zet({ slot });
      stand = { ...stand, slot };
      schrijf(stand);
      meld();
    },
    gooiWeg(sleutel) {
      const { [sleutel]: _, ...over } = stand.leningen || {};
      zet({ leningen: { [sleutel]: deleteField() } });
      stand = { ...stand, leningen: over };
      schrijf(stand);
      meld();
    },
  };
}
