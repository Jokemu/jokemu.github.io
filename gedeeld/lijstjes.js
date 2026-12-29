// De lijstjes op de koelkast. Lijstjes van jullie samen staan in `dorp/lijstjes`, lijstjes van één iemand in
// `dorp/lijstjes-<naam>` (allebei één briefje, dus er zijn geen nieuwe regels voor nodig). Van de lijstjes van de ander
// haalt de site alleen de gezamenlijke op. Alles staat ook op het apparaat zelf.
//
//   { lijsten: { id: { naam, kleur, plaat, tegel, op, door, gast: { code, kopjes: ["id"] of null }, kopjes: { id: { naam, volg } },
//                      dingen: { id: { tekst, notitie, prijs, kop, volg, op, door, klaarOp, klaarDoor } } } },
//     sjablonen: { id: { naam, kleur, plaat, kopjes: [{ naam, dingen: ["…" of { tekst, notitie, prijs }] }] } } }
//
// Een prijs is in hele centen (prijs.js).

import { deleteField, doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan } from "./firebase.js";
import { metPrijs } from "./prijs.js?v=1";
import { bewaarKopie, nieuweCode, trekIn } from "./gasten.js?v=3";

export const nieuwId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
/** Hiermee haal je iets weg: `zet(id, { dingen: { abc: WEG } })`. */
export const WEG = Symbol("weg");

const opVolgorde = (dingen) => Object.entries(dingen || {}).filter(([, d]) => d).map(([id, d]) => ({ ...d, id })).sort((a, b) => (a.volg || 0) - (b.volg || 0));
const voorDb = (wat) => Object.fromEntries(Object.entries(wat).map(([k, w]) => [k, w === WEG ? deleteField() : w && typeof w === "object" && !Array.isArray(w) ? voorDb(w) : w]));
function samen(oud, wat) {
  const uit = { ...oud };
  for (const [k, w] of Object.entries(wat)) {
    if (w === WEG) delete uit[k];
    else uit[k] = w && typeof w === "object" && !Array.isArray(w) ? samen(uit[k] || {}, w) : w;
  }
  return uit;
}

/** Zoals de pagina's een lijstje willen hebben: alles op volgorde, en geteld. */
function netjes(id, l, eigen) {
  const kopjes = opVolgorde(l.kopjes);
  const bekend = new Set(kopjes.map((k) => k.id));
  const dingen = opVolgorde(l.dingen).filter((d) => d.tekst).map((d) => ({ ...d, kop: bekend.has(d.kop) ? d.kop : "" }));
  const klaar = dingen.filter((d) => d.klaarOp).length;
  const samenVan = (lijst) => lijst.reduce((som, d) => som + (d.prijs || 0), 0);
  return { ...l, id, eigen, prijs: samenVan(dingen), prijsKlaar: samenVan(dingen.filter((d) => d.klaarOp)), naam: l.naam || "Lijstje", kopjes, dingen, klaar, totaal: dingen.length, af: dingen.length > 0 && klaar === dingen.length, laatst: Math.max(l.op || 0, ...dingen.map((d) => Math.max(d.op || 0, d.klaarOp || 0))) };
}
/** Alleen wat er is: een notitie, een prijs. */
const meer = (d) => ({ ...(d.notitie && { notitie: d.notitie }), ...(d.prijs && { prijs: d.prijs }) });
/** Wat een gast te zien krijgt: de tekst, notitie en prijs, en of het al geregeld is, zonder e-mailadressen. */
export function kopieVoorGasten(l, van) {
  const mag = (kop) => !l.gast.kopjes || l.gast.kopjes.includes(kop || "");
  const kopjes = Object.fromEntries(Object.entries(l.kopjes || {}).filter(([id, k]) => k && mag(id)).map(([id, k]) => [id, { naam: k.naam, volg: k.volg || 0 }]));
  const dingen = Object.fromEntries(Object.entries(l.dingen || {}).filter(([, d]) => d?.tekst && mag(l.kopjes?.[d.kop] ? d.kop : "")).map(([id, d]) => [id, { tekst: d.tekst, kop: kopjes[d.kop] ? d.kop : "", volg: d.volg || 0, klaar: Boolean(d.klaarOp), ...meer(d) }]));
  return { naam: l.naam, kleur: l.kleur, plaat: l.plaat, van, kopjes, dingen };
}

/** Hoort dit lijstje als tegel op het beginscherm? Als alles klaar is blijft hij er nog een dag staan. */
export const opBeginscherm = (l, nu = Date.now()) => Boolean(l.tegel) && (!l.af || nu - l.laatst < 24 * 3600 * 1000);

/**
 * Houdt de lijstjes bij. `ik` is je e-mailadres. `bijWijziging` krijgt ({ lijsten, sjablonen, lukt }), de nieuwste lijst eerst
 * en wat helemaal klaar is achteraan.
 */
export function volgLijstjes(ik, bijWijziging) {
  const wie = ik.split("@")[0];
  const bladen = { samen: "lijstjes", eigen: `lijstjes-${wie}` };
  const hier = (blad) => `${bladen[blad]}`;
  const lees = (blad) => { try { return JSON.parse(localStorage.getItem(hier(blad)) || "{}") || {}; } catch { return {}; } };
  const stand = { samen: lees("samen"), eigen: lees("eigen") };
  let lukt = true;
  let gestopt = false;
  const meld = () => {
    if (gestopt) return;
    const lijsten = Object.keys(bladen).flatMap((blad) => Object.entries(stand[blad].lijsten || {}).filter(([, l]) => l).map(([id, l]) => netjes(id, l, blad === "eigen")));
    lijsten.sort((a, b) => a.af - b.af || (b.op || 0) - (a.op || 0));
    const sjablonen = Object.keys(bladen).flatMap((blad) => Object.entries(stand[blad].sjablonen || {}).filter(([, s]) => s).map(([id, s]) => ({ ...s, id, eigen: blad === "eigen" })));
    bijWijziging({ lijsten, sjablonen, lukt });
  };
  const bewaarHier = (blad) => { try { localStorage.setItem(hier(blad), JSON.stringify(stand[blad])); } catch {} };
  const fout = (e) => { console.warn("Lijstjes:", e?.code || e); lukt = false; meld(); };
  const stoppen = Object.entries(bladen).map(([blad, naam]) => onSnapshot(doc(db, "dorp", naam), (s) => { lukt = true; if (s.exists()) { stand[blad] = s.data(); bewaarHier(blad); } meld(); }, fout));
  /** Zijn er mensen uitgenodigd, dan gaat elke verandering ook naar de kopie die zij zien. */
  const naarGasten = (l) => bewaarKopie(l.gast.code, kopieVoorGasten(l, naamVan(ik)));
  const schrijf = (blad, wat) => {
    stand[blad] = samen(stand[blad], wat);
    bewaarHier(blad);
    meld();
    for (const id of Object.keys(wat.lijsten || {})) { const l = stand[blad].lijsten[id]; if (l?.gast?.code) naarGasten(l).catch((e) => console.warn("Kopie voor de gasten:", e?.code || e)); }
    try { setDoc(doc(db, "dorp", bladen[blad]), voorDb(wat), { merge: true }).catch(fout); } catch (e) { fout(e); }
  };
  const bladVan = (id) => (stand.eigen.lijsten?.[id] ? "eigen" : "samen");
  const zet = (id, wat) => schrijf(bladVan(id), { lijsten: { [id]: wat } });
  const lijst = (id) => stand[bladVan(id)].lijsten?.[id];

  return {
    stop: () => { gestopt = true; stoppen.forEach((s) => s()); },
    /** Nieuw lijstje, met `kopjes: [{ naam, dingen: ["…"] }]` als het van een sjabloon komt. Geeft het id terug. */
    maak({ naam, kleur, plaat, tegel, eigen, kopjes = [] }) {
      const [id, nu] = [nieuwId(), Date.now()];
      const nieuw = { naam, kleur, plaat, tegel: Boolean(tegel), op: nu, door: ik, kopjes: {}, dingen: {} };
      let volg = 0;
      for (const [i, k] of kopjes.entries()) {
        const kop = k.naam ? nieuwId() : "";
        if (kop) nieuw.kopjes[kop] = { naam: k.naam, volg: i };
        for (const d of k.dingen || []) nieuw.dingen[nieuwId()] = { tekst: d.tekst || d, ...meer(d), kop, volg: volg++, op: nu, door: ik };
      }
      schrijf(eigen ? "eigen" : "samen", { lijsten: { [id]: nieuw } });
      return id;
    },
    /** Naam, kleur, plaatje of tegel veranderen, en van samen naar alleen of terug. */
    pasAan(id, { eigen, ...wat }) {
      const [van, naar] = [bladVan(id), eigen ? "eigen" : "samen"];
      if (van === naar) return zet(id, wat);
      const heel = { ...lijst(id), ...wat };
      schrijf(naar, { lijsten: { [id]: heel } });
      schrijf(van, { lijsten: { [id]: WEG } });
    },
    /** `dingen` zijn de ids waar een gast zijn naam bij heeft gezet, die namen gaan dan ook weg. */
    gooiWeg(id, dingen) {
      const code = lijst(id)?.gast?.code;
      zet(id, WEG);
      if (code) trekIn(code, dingen).catch(() => {});
    },
    /** Maakt een geheime link, of verandert welke kopjes de gasten zien (`kopjes`: ids, of null voor alles). Kan mislukken. */
    async nodigUit(id, kopjes = null) {
      const gast = { code: lijst(id).gast?.code || nieuweCode(), kopjes };
      await naarGasten({ ...lijst(id), gast });
      zet(id, { gast });
      return gast.code;
    },
    /** De link doet daarna niks meer. `dingen` zijn de ids waar een gast zijn naam bij heeft gezet. */
    async stopUitnodigen(id, dingen) {
      const code = lijst(id)?.gast?.code;
      zet(id, { gast: WEG });
      if (code) await trekIn(code, dingen);
    },
    /** Een weggegooid lijstje weer terugzetten. */
    zetTerug: (id, eigen, heel) => schrijf(eigen ? "eigen" : "samen", { lijsten: { [id]: heel } }),
    rauw: (id) => structuredClone(lijst(id)),
    vink: (id, ding, ja) => zet(id, { dingen: { [ding]: ja ? { klaarOp: Date.now(), klaarDoor: ik } : { klaarOp: WEG, klaarDoor: WEG } } }),
    erbij(id, kop, teksten) {
      const eind = Math.max(0, ...Object.values(lijst(id)?.dingen || {}).map((d) => d?.volg || 0));
      zet(id, { dingen: Object.fromEntries(teksten.map((tekst, i) => [nieuwId(), { ...metPrijs(tekst), kop, volg: eind + 1 + i, op: Date.now(), door: ik }])) });
    },
    ding: (id, ding, wat) => zet(id, { dingen: { [ding]: wat } }),
    kopje(id, naam) {
      const kop = nieuwId();
      zet(id, { kopjes: { [kop]: { naam, volg: Math.max(0, ...Object.values(lijst(id)?.kopjes || {}).map((k) => k?.volg || 0)) + 1 } } });
      return kop;
    },
    kop: (id, kop, wat) => zet(id, { kopjes: { [kop]: wat } }),
    /** Alle vinkjes weg, om het lijstje nog een keer te gebruiken. */
    opnieuw: (id) => zet(id, { dingen: Object.fromEntries(Object.entries(lijst(id)?.dingen || {}).filter(([, d]) => d?.klaarOp).map(([k]) => [k, { klaarOp: WEG, klaarDoor: WEG }])) }),
    /** Bewaart hoe het lijstje in elkaar zit, zonder vinkjes. Een sjabloon met dezelfde naam wordt vervangen. */
    maakSjabloon(id) {
      const blad = bladVan(id);
      const l = netjes(id, lijst(id), blad === "eigen");
      const kopjes = [{ id: "", naam: "" }, ...l.kopjes].map((k) => ({ naam: k.naam, dingen: l.dingen.filter((d) => d.kop === k.id).map((d) => (d.notitie || d.prijs ? { tekst: d.tekst, ...meer(d) } : d.tekst)) })).filter((k) => k.naam || k.dingen.length);
      const oud = Object.entries(stand[blad].sjablonen || {}).find(([, s]) => s?.naam === l.naam)?.[0];
      schrijf(blad, { sjablonen: { [oud || nieuwId()]: { naam: l.naam, kleur: l.kleur, plaat: l.plaat, kopjes } } });
    },
    gooiSjabloonWeg: (sjabloon) => schrijf(stand.eigen.sjablonen?.[sjabloon] ? "eigen" : "samen", { sjablonen: { [sjabloon]: WEG } }),
  };
}
