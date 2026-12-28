// De zelfgemaakte zwengelkastjes, in de database bij `dorp` (daar zijn geen nieuwe regels voor nodig):
//
//   dorp/zwengelkastjes     { kasten: { id: "…" }, etalage: "…" }   van jullie samen, zonder wie wat maakte
//   dorp/zwengel-<naam>     { opgelost: { opstaan: true } }          welke opdrachten jij af hebt, alleen voor jezelf
//
// Een kastje gaat er als tekst in, want de database kan geen lijst in een lijst aan. Alles staat ook op het apparaat zelf.

import { deleteField, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan } from "./firebase.js";

const SAMEN = "zwengelkastjes";
const lees = (sleutel) => { try { return JSON.parse(localStorage.getItem(sleutel) || "{}") || {}; } catch { return {}; } };
const schrijf = (sleutel, wat) => { try { localStorage.setItem(sleutel, JSON.stringify(wat)); } catch {} };
const uitTekst = (tekst) => { try { return JSON.parse(tekst); } catch { return null; } };

/** Houdt de kastjes bij. `bijWijziging` krijgt { kasten: { id: kast }, etalage, opgelost, lukt }. */
export function volgKastjes(ik, bijWijziging) {
  const mijn = `zwengel-${naamVan(ik).toLowerCase()}`;
  let [samen, zelf, lukt] = [lees(SAMEN), lees(mijn), true];
  const meld = () => {
    const kasten = Object.fromEntries(Object.entries(samen.kasten || {}).map(([id, t]) => [id, uitTekst(t)]).filter(([, k]) => k?.delen));
    bijWijziging({ kasten, etalage: samen.etalage || null, opgelost: zelf.opgelost || {}, lukt });
  };
  const fout = () => { lukt = false; meld(); };
  const stop = [
    onSnapshot(doc(db, "dorp", SAMEN), (s) => { if (s.exists()) schrijf(SAMEN, (samen = s.data())); meld(); }, fout),
    onSnapshot(doc(db, "dorp", mijn), (s) => { if (s.exists()) schrijf(mijn, (zelf = { opgelost: { ...zelf.opgelost, ...s.data().opgelost } })); meld(); }, fout),
  ];
  const zet = (naam, wat) => {
    try {
      setDoc(doc(db, "dorp", naam), wat, { merge: true }).catch(fout);
    } catch (e) {
      console.warn("Kastje bewaren lukte niet", e);
      fout();
    }
  };
  return {
    stop: () => stop.forEach((s) => s()),
    bewaar(id, kast) {
      const tekst = JSON.stringify(kast);
      samen = { ...samen, kasten: { ...samen.kasten, [id]: tekst } };
      schrijf(SAMEN, samen);
      zet(SAMEN, { kasten: { [id]: tekst } });
      meld();
    },
    gooiWeg(id) {
      const { [id]: _, ...over } = samen.kasten || {};
      samen = { ...samen, kasten: over, etalage: samen.etalage === id ? null : samen.etalage };
      schrijf(SAMEN, samen);
      zet(SAMEN, { kasten: { [id]: deleteField() }, etalage: samen.etalage ?? null });
      meld();
    },
    /** Welk kastje er in het dorp voor het raam staat: het id van een eigen kastje of van een van de vaste. */
    zetEtalage(id) {
      samen = { ...samen, etalage: id };
      schrijf(SAMEN, samen);
      zet(SAMEN, { etalage: id ?? null });
      meld();
    },
    opgelost(id) {
      if (zelf.opgelost?.[id]) return;
      zelf = { opgelost: { ...zelf.opgelost, [id]: true } };
      schrijf(mijn, zelf);
      zet(mijn, { opgelost: { [id]: true } });
      meld();
    },
  };
}
