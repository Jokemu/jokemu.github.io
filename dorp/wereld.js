// Van gegevens naar dorp: wat staat er, waar, en waarom.
//
// Er wordt niks extra's opgeslagen. Alles komt uit wat er al is:
//   klussen      → een vlaggetje per afgevinkte klus, en een garage die meegroeit
//   tankbeurten  → een boom langs de polderweg, die elke maand wat groter is
//   orakel       → de kuikens van Ei van de week lopen rond bij het hok
//   plannen      → een bouwplaats per plan met een datum, de rest samen op het bouwterrein, en een gebouw als jullie er
//                  geweest zijn
//   briefjes     → de was aan de lijn, en tijdcapsules als luchtballon
//   quotes       → tegeltjes in de gevel van het tegelhuis

import { klem, toeval } from "./papier.js?v=4";
import { seizoenVan } from "./lucht.js?v=4";
import * as G from "./gebouwen.js?v=10";
import { PLEKGEBOUWEN, gebouwVoor } from "./reserve.js?v=14";
import { trapVan } from "./gedaan.js?v=5";
import { feestVan, sfeerVan } from "./feestdagen.js?v=7";
import { maakKoeien } from "./koeien.js?v=1";
import { PAKKEN } from "./verkleed.js?v=7";
import { BIEFSTUK, TOSTI, VISSER, isOpen, tekenTosti, tekenVisser } from "./kade.js?v=3";
import { kuikenVoor } from "../kip/tekeningen.js?v=202612230900";
import { maakBewoners } from "./bewoners.js?v=4";
import { LOKET, loket } from "./loketgebouw.js?v=3";
import { NOTENBANK, notenbank } from "./notenbankgebouw.js?v=2";
import { bouwterrein, terreinMaat } from "./bouwterrein.js?v=2";
import { ZWENGELHUIS, ZWENGELWERK_OPEN, zwengelhuis } from "./zwengelhuis.js?v=3";
import { kwijtIn, middenin, nummerVan, weekSleutel } from "./verloren.js?v=4";
import { maakKrant, zondagVan } from "./krant.js?v=8";
import { LEZER, tekenLezer } from "./krantenlezer.js?v=3";
import { maakKatten } from "./zwerfkatten.js?v=3";
import { getal } from "../gedeeld/verbruik.js?v=202612211200";

const DAG = 86400000;
const BRIEFKLEUREN = { geel: "#f2d978", blauw: "#a9c9e2", groen: "#b4d1a0", roze: "#ecb7ab" };
const VLAGKLEUREN = { Nodig: "#d0402f", Comfort: "#2f6fa8", Esthetisch: "#e9b63c" };

/** Firestore-tijd, getal, datumtekst of leeg → milliseconden. */
export function tijd(t) {
  if (!t) return 0;
  if (typeof t.toMillis === "function") return t.toMillis();
  if (typeof t === "number") return t;
  return Date.parse(t.length === 10 ? `${t}T12:00` : t) || 0;
}

export const datumTekst = (ms, metTijd = false) => {
  const d = new Date(ms);
  const jaar = d.getFullYear() !== new Date().getFullYear();
  const dag = d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", ...(jaar && { year: "numeric" }) });
  return metTijd ? `${dag} om ${d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })}` : dag;
};

function nogTeGaan(ms) {
  if (ms > 2 * DAG) return `${Math.round(ms / DAG)} dagen`;
  if (ms > 2 * 3600000) return `${Math.round(ms / 3600000)} uur`;
  return `${Math.max(1, Math.round(ms / 60000))} minuten`;
}

const weekVan = (id) => `week ${Number(String(id).split("-W")[1])}`;
const maandagVan = (id) => {
  const [jaar, week] = String(id).split("-W").map(Number);
  const vier = new Date(Date.UTC(jaar, 0, 4));
  return vier.getTime() - (((vier.getUTCDay() + 6) % 7) - (week - 1) * 7) * DAG;
};

/**
 * Bouwt het hele dorp. Geeft terug:
 *   items      alles wat getekend wordt, met plek, laag en uitleg
 *   delen      stukken grond: gras of kade
 *   lengte     hoe lang het dorp is
 *   start      waar je binnenkomt
 *   nieuws     wat er wanneer bij kwam, nieuwste eerst
 *   los        plannen zonder datum: die staan samen op het bouwterrein, niet los in het dorp
 */
export function bouwWereld(gegevens, { nu = new Date(), naamVan = String, vuil = 0, sneeuwpop = null } = {}) {
  const { klussen = [], tankbeurten = [], weken = {}, plekken = [], briefjes = [], quotes = [] } = gegevens;
  const seizoen = seizoenVan(nu);
  const sfeer = sfeerVan(nu);
  const huizen = []; // om straks versiering aan te hangen
  const t = nu.getTime();
  const items = [];
  const nieuws = [];
  let x = 34;

  const zet = (item) => {
    items.push({ laag: "straat", y: 3, onder: 10, sinds: 0, ...item });
    return items.at(-1);
  };
  const meld = (sinds, tekst, id) => sinds && nieuws.push({ sinds, tekst, id });

  // ---------- De ingang en het kippenhok ----------
  zet({ id: "bord", x, laag: "voor", y: 5, breed: 87, hoog: 66, teken: (p) => G.plaatsnaambord(p, "Safespace"), vel: "bord" });
  zet({ id: "wilg-1", x: x + 74 - 16, breed: 92, hoog: 80, teken: (p) => G.knotwilg(p, 1, seizoen), vel: `wilg-1-${seizoen}` });
  x += 146;

  const uitgekomen = Object.entries(weken)
    .filter(([, w]) => Object.keys(w?.antwoorden || {}).length >= 2)
    .sort(([a], [b]) => a.localeCompare(b));
  zet({
    id: "hok", x, breed: G.HOK.breed, hoog: G.HOK.hoog, teken: G.kippenhok, vel: "hok",
    info: {
      titel: "Kippenhok",
      tekst: uitgekomen.length
        ? `${uitgekomen.length} ${uitgekomen.length === 1 ? "kuiken" : "kuikens"}. Elke week dat jullie allebei antwoorden komt er een bij.`
        : "Nog geen kuikens. Antwoord allebei op de vraag van deze week, dan loopt hier de eerste rond.",
      link: "../kip/", linkTekst: "Naar Ei van de week",
    },
  });
  zet({ id: "kip", soort: "kip", x: x + 88, y: 5, breed: 50, hoog: 42, info: { titel: "De kip", tekst: "Zit op het ei van volgende week." , link: "../kip/", linkTekst: "Naar Ei van de week" } });
  const erf = { x: x + 140, breed: 110 + Math.min(uitgekomen.length, 16) * 17 };
  zet({ id: "hek", x: erf.x, breed: erf.breed, hoog: 26, y: 2, teken: (p) => G.hek(p, erf.breed), vel: `hek-${erf.breed}` });
  uitgekomen.forEach(([id, week], i) => {
    const kuiken = kuikenVoor(id);
    const naam = week.kuikenNaam || kuiken.naam;
    const sinds = Math.max(...Object.values(week.antwoorden).map((a) => tijd(a?.op)), 0) || maandagVan(id);
    const plek = (i + 0.5) / uitgekomen.length;
    zet({
      id: `kuiken-${id}`, soort: "kuiken", laag: "voor", kuiken, nummer: i, sinds,
      x: erf.x + 14 + plek * (erf.breed - 28), y: 9 + (i % 3) * 5, breed: 26, hoog: 26, erf,
      slaapplek: erf.x + 13 + plek * (erf.breed - 26),
      info: { titel: naam, tekst: `Uitgekomen in ${weekVan(id)}.`, link: "../kip/", linkTekst: "Naar het erf" },
    });
    meld(sinds, `${naam} kwam uit het ei`, `kuiken-${id}`);
  });
  x = erf.x + erf.breed + 40;

  // ---------- De straat ----------
  const kadeBegin = x - 22;
  const huis = (zaad, info) => {
    const stijl = G.huisVoor(zaad);
    const h = G.huisHoogte(stijl);
    const item = zet({ id: `huis-${zaad}`, x, breed: stijl.breed, hoog: h, teken: (p) => G.huis(p, stijl), vel: `huis-${zaad}`, rook: [stijl.breed * 0.7 + 4, -(44 + 31 * stijl.lagen) - 36], info });
    huizen.push(item);
    x += stijl.breed + 3;
    return item;
  };
  huis("molenstraat", { titel: "Molenstraat 1", tekst: "Hier woont nog niemand." });
  huis("kade", { titel: "Aan de kade", tekst: "Te koop sinds 1982." });

  // De supermarkt
  x += 12;
  zet({ id: "super", x, ...G.SUPER, teken: G.supermarkt, vel: "super", tot: 22, vroeg: 30, info: { titel: "Albert Heijn", tekst: "Jullie werkten hier allebei, Jochem nog steeds. In het dorp ben je gewoon klant. De vrachtwagen komt elke ochtend om half zeven." } });
  zet({ id: "vrachtwagen", soort: "vrachtwagen", x: x - 40, plek: x - 40, weg: true, y: 19, laag: "voor", ...G.VRACHTWAGEN, teken: G.vrachtwagen, vel: "vrachtwagen", gloei: [4, -20, 34, "#ffe7a8"], info: { titel: "De vrachtwagen", tekst: "Komt elke ochtend om half zeven. Het brood is nog warm." } });
  zet({ id: "plantenbak", x: x + 112, y: 12, laag: "voor", breed: 92, hoog: 28, teken: (p) => G.plantenbak(p, seizoen), vel: `plantenbak-${seizoen}` });
  [[10, "#23262c"], [36, "#5a6b78"], [186, "#23262c"]].forEach(([dx, kleur], i) => zet({ id: `superfiets-${i}`, x: x + dx, y: 10 + (i % 2) * 5, laag: "voor", breed: 40, hoog: 26, teken: (p) => G.fiets(p, kleur), vel: `superfiets-${kleur}` }));
  x += G.SUPER.breed + 14;

  // Waar jullie geweest zijn: elk een eigen gebouw
  const bezocht = plekken.filter((p) => p.bezocht).sort((a, b) => (tijd(a.bezochtOp) || tijd(a.datum)) - (tijd(b.bezochtOp) || tijd(b.datum)));
  const achter = []; // wat er bij een grote reis ver achter het dorp staat
  bezocht.forEach((plek) => {
    const soort = gebouwVoor(plek);
    // Het moment van afvinken; oudere plekken hebben alleen een geplande datum
    const eerst = tijd(plek.bezochtOp) || Math.min(tijd(plek.datum) || Infinity, tijd(plek.gewijzigd) || t);
    // Sommige dingen doe je vaker (tanken). Dan telt elke keer mee en groeit het gebouw.
    const herhaalt = Boolean(PLEKGEBOUWEN[soort]?.trappen);
    const keren = herhaalt && plek.keren?.length ? [...new Set(plek.keren)].sort((a, b) => a - b) : [eerst];
    const { trap, nummer, volgende } = herhaalt ? trapVan(PLEKGEBOUWEN[soort], keren.length) : {};
    const sinds = keren[0];
    const info = {
      titel: plek.naam || "Een plek",
      tekst: `Gedaan op ${datumTekst(sinds)}.`,
      link: "../kaart/", linkTekst: "Naar de kaart", plek: plek.id, gebouw: soort,
    };
    if (herhaalt) {
      const nog = volgende ? volgende.vanaf - keren.length : 0;
      info.herhaal = { knop: PLEKGEBOUWEN[soort].knop, keren, van: trap.vanaf, tot: volgende?.vanaf, wordt: volgende?.wordt };
      info.tekst = (keren.length === 1 ? `Eén keer gedaan, op ${datumTekst(sinds)}.` : `${keren.length} keer gedaan, de laatste keer op ${datumTekst(keren.at(-1))}.`) +
        (volgende ? ` Nog ${nog} keer en het wordt ${volgende.wordt}.` : " Groter dan dit wordt het niet.");
    }
    let item;
    if (soort === "huis") item = huis(`plek-${plek.id}`, info);
    else {
      x += 7;
      const maat = trap || PLEKGEBOUWEN[soort];
      item = zet({ id: `plek-${plek.id}`, trap: nummer, x, breed: maat.breed, hoog: maat.hoog, soort: maat.soort, gloei: maat.gloei, teken: (p) => maat.teken(p, plek.naam), vel: `plek-${soort}${herhaalt ? nummer : ""}-${plek.naam}`, info, rook: soort === "brouwerij" ? [102, -147] : maat.rook, bakt: maat.bakt, leef: maat.leef });
      if (maat.tekst) info.tekst += ` ${maat.tekst}`;
      if (maat.achter) achter.push({ ...maat.achter, sinds, id: `achter-${plek.id}`, vel: `achter-${soort}`, plek: x });
      x += maat.breed + 10;
    }
    item.sinds = sinds;
    meld(sinds, `${plek.naam} is gedaan en staat nu in het dorp`, item.id);
    if (herhaalt) for (const { vanaf, wordt } of PLEKGEBOUWEN[soort].trappen) if (vanaf > 1 && vanaf <= keren.length) meld(keren[vanaf - 1], `${plek.naam}: het is nu ${wordt}`, item.id);
  });

  // De was: briefjes die nu op het bord hangen
  const hangt = briefjes.filter((b) => !b.bewaard && !(tijd(b.verloopt) && tijd(b.verloopt) <= t));
  const was = hangt.filter((b) => !(tijd(b.opentOp) > t)).slice(-12);
  const kleurVan = (b) => (String(b.kleur || "").startsWith("#") ? b.kleur : BRIEFKLEUREN[b.kleur] || BRIEFKLEUREN.geel);
  if (was.length) {
    const breed = 34 + was.length * 19;
    x += 8;
    const lijn = { x, breed };
    zet({ id: "waslijn", soort: "waslijn", laag: "voor", x, y: 5, breed, hoog: 52 });
    was.forEach((b, i) => {
      const begin = tijd(b.zichtbaarVanaf) || tijd(b.gemaakt);
      const eind = tijd(b.verloopt);
      zet({
        id: `was-${b.id}`, soort: "was", laag: "voor", nummer: i, lijn, kleur: kleurVan(b), sinds: begin,
        vaag: eind ? klem(0.35 + (0.65 * (eind - t)) / Math.max(1, eind - begin), 0.35, 1) : 1,
        x: x + 17 + i * 19, y: 5, breed: 17, hoog: 46, onder: -14,
        info: {
          titel: `Briefje van ${naamVan(b.door)}`,
          tekst: eind ? `Hangt nog ${nogTeGaan(eind - t)}, dan waait het weg.` : "Dit blijft hangen.",
          link: "../bord/", linkTekst: "Naar het bord",
        },
      });
      meld(begin, `${naamVan(b.door)} hing een briefje op`, `was-${b.id}`);
    });
    x += breed + 14;
  }
  x += 8;
  huizen.push(zet({ id: "huis-bakker", x, ...G.BAKKERIJ, teken: G.bakkerij, vel: "bakkerij", rook: [70.5, -130], bakt: true, vroeg: true, info: { titel: "De bakkerij", tekst: "Emma bakt hier brood. Kan ook met hagelslag. De oven gaat om vier uur 's nachts aan." } }));
  x += G.BAKKERIJ.breed + 20;
  const kraam = zet({
    id: "tosti", soort: "tosti", x, y: 5, breed: TOSTI.breed, hoog: TOSTI.hoog, uren: TOSTI.uren, open: isOpen(TOSTI.uren, nu), tot: 28,
    teken: (p) => tekenTosti(p, kraam.open), vel: "tosti-dicht",
    info: {
      titel: "De tostikraam",
      tekst: "Open tot vier uur 's nachts. Wie met de 924 helpt, krijgt een levenslang abonnement op late night tosti's.",
      dicht: "Overdag dicht. Vanaf negen uur 's avonds zijn er late night tosti's.",
    },
  });
  x += TOSTI.breed + 14;

  // ---------- Het plein ----------
  x += 16;
  const plein = x;
  zet({ id: "kerk", soort: "kerk", x, breed: G.KERK.breed, hoog: G.KERK.hoog, teken: G.kerk, vel: "kerk", info: { titel: "De kerk", kerk: true } });
  x += G.KERK.breed + 14;
  zet({ id: "linde", x: plein + 212 - G.LINDE.stam, y: 6, breed: G.LINDE.breed, hoog: G.LINDE.hoog, laag: "voor", teken: (p) => G.linde(p, "plein", seizoen), vel: `linde-${seizoen}` });
  if (sfeer.kerst) {
    zet({ id: "kerstboom", soort: "kerstboom", x: plein + 74, y: 9, laag: "voor", breed: 60, hoog: 122, teken: G.kerstboom, vel: "kerstboom", info: { titel: "Kerstboom", tekst: "Staat er tot en met 6 januari." } });
  }
  if (sfeer.oliebollen) zet({ id: "oliebollen", x: plein + 138, y: 13, laag: "voor", breed: 74, hoog: 76, teken: G.oliebollenkraam, vel: "oliebollen", info: { titel: "Oliebollenkraam", tekst: "Open tot en met oudjaarsdag." } });
  else zet({ id: "bankje", x: plein + 140, y: 14, laag: "voor", breed: 39, hoog: 28, teken: G.bank, vel: "bankje" });
  // De krantenlezer heeft zijn eigen bankje, met de krant van afgelopen zondag
  const krant = maakKrant(gegevens, zondagVan(Date.now()), naamVan);
  const lezer = zet({
    id: "krantenlezer", soort: "krantenlezer", x: plein + 219, y: 15, laag: "voor", breed: LEZER.breed, hoog: LEZER.hoog, onder: 4, stand: "lezen", kort: krant.kort,
    teken: (p) => tekenLezer(p, lezer.stand, krant.kort), vel: `lezer-lezen-${krant.kort.join()}`, info: { titel: "De krantenlezer", krant: true },
  });
  x += 46;

  // Het tegelhuis: elke quote een tegeltje
  const opVolgorde = [...quotes].sort((a, b) => tijd(a.gemaakt) - tijd(b.gemaakt));
  const maatT = G.tegelhuisMaat(quotes.length);
  zet({
    id: "tegelhuis", x, breed: maatT.breed, hoog: maatT.hoog, teken: (p) => G.tegelhuis(p, opVolgorde.map((q) => q.id)), vel: `tegelhuis-${opVolgorde.map((q) => q.id).join()}`,
    info: { titel: "Het tegelhuis", quotes: opVolgorde, link: "../quotes/", linkTekst: "Naar de tegeltjes" },
  });
  // Alle tegeltjes van één dag samen, anders staat het nieuws vol
  const perDag = new Map();
  for (const q of opVolgorde) if (tijd(q.gemaakt)) perDag.set(new Date(tijd(q.gemaakt)).toDateString(), [...(perDag.get(new Date(tijd(q.gemaakt)).toDateString()) || []), tijd(q.gemaakt)]);
  for (const dag of perDag.values()) meld(dag.at(-1), dag.length === 1 ? "Een nieuw tegeltje in de gevel van het tegelhuis" : `${dag.length} nieuwe tegeltjes in de gevel van het tegelhuis`, "tegelhuis");
  x += maatT.breed + 5;
  Object.assign(huis("tuinstraat", { titel: "Tuinstraat 7", tekst: "Er bakt nu iemand een biefstuk. Uit de vriezer.", dicht: "Kijkt uit op de bouwplaats." }), { soort: "nachtkok", uren: BIEFSTUK });
  // Het loket: de laatste vondsten staan op de plank achter het luik
  const vondsten = gegevens.gevonden || {};
  const plank = Object.keys(vondsten).filter((w) => nummerVan(w) >= 0).sort().reverse().slice(0, 6).map((w) => kwijtIn(w));
  x += 9;
  zet({ id: "loket", soort: "loket", x, ...LOKET, teken: (p) => loket(p, plank.map((k) => k.ding)), vel: `loket-${plank.map((k) => k.nummer).join()}`, tot: 23, info: { titel: "Gevonden voorwerpen", loket: true } });
  for (const [w, v] of Object.entries(vondsten)) if (nummerVan(w) >= 0) meld(v.op, `${naamVan(v.door)} bracht ${middenin(kwijtIn(w).ding.naam)} naar het loket`, "loket");
  x += LOKET.breed + 12;
  x += 3;
  zet({ id: "notenbank", soort: "notenbank", x, ...NOTENBANK, teken: notenbank, vel: "notenbank", tot: 21, info: { titel: "De Notenbank", noten: true } });
  x += NOTENBANK.breed + 14;
  if (ZWENGELWERK_OPEN) {
    x += 2;
    zet({ id: "zwengelwerk", soort: "zwengelwerk", x, ...ZWENGELHUIS, teken: zwengelhuis, vel: "zwengelhuis", tot: 24, info: { titel: "Het Zwengelwerk", zwengel: true } });
    x += ZWENGELHUIS.breed + 18;
  }
  // Op dinsdag staan alle bakken aan de weg
  for (const [i, h] of (nu.getDay() === 2 ? huizen : huizen.slice(-1)).entries()) zet({ id: `kliko-${i}`, x: h.x + h.breed - 30, y: 7, laag: "voor", breed: 29, hoog: 24, teken: G.klikos, vel: "kliko" });

  // ---------- Wat nog komt: bouwplaatsen ----------
  const komt = plekken.filter((p) => !p.bezocht);
  const stapVan = (p) => (tijd(p.datum) && !p.datumOnbekend ? 2 : p.wanneer ? 1 : 0);
  komt.sort((a, b) => stapVan(b) - stapVan(a) || (tijd(a.datum) || Infinity) - (tijd(b.datum) || Infinity) || (a.volgorde || 0) - (b.volgorde || 0));
  const los = [];
  komt.forEach((plek) => {
    const stap = stapVan(plek);
    const over = Math.ceil((tijd(plek.datum) - t) / DAG);
    const gebouw = gebouwVoor(plek);
    const wanneer = stap === 2 ? `oplevering ${datumTekst(tijd(plek.datum))}` : stap === 1 ? plek.wanneer : "";
    const plaats = {
      id: `bouw-${plek.id}`, breed: G.BOUW.breed, hoog: G.BOUW.hoog, sinds: 0,
      teken: (p) => G.bouwplaats(p, { naam: plek.naam || "Iets", stap, wanneer }), vel: `bouw-${plek.naam}-${stap}-${wanneer}`,
      info: {
        titel: `Hier komt: ${plek.naam || "iets"}`, naam: plek.naam || "Iets",
        tekst: stap === 2
          ? over > 0 ? `De steigers staan. Nog ${over} ${over === 1 ? "dag" : "dagen"}.` : "De datum is geweest. Zet hem op bezocht, dan wordt het gebouwd."
          : stap === 1 ? `Gepland voor: ${plek.wanneer}. De stenen liggen klaar.` : "Nog geen datum. Tot die tijd staat het op het bord van het bouwterrein.",
        link: "../kaart/", linkTekst: "Naar de kaart", plek: plek.id, gebouw,
      },
    };
    if (!stap) return los.push(plaats);
    x += 9;
    zet({ ...plaats, x });
    x += G.BOUW.breed + 6;
  });
  if (los.length) {
    const namen = los.map((l) => l.info.naam);
    const maat = terreinMaat(namen);
    x += 12;
    zet({ id: "bouwterrein", x, ...maat, teken: (p) => bouwterrein(p, namen), vel: `bouwterrein-${namen.join()}`, info: { titel: "Het bouwterrein", terrein: los } });
    x += maat.breed + 10;
  }

  // ---------- De garage ----------
  x += 26;
  const klaar = klussen.filter((k) => k.klaar).sort((a, b) => tijd(a.klaarOp) - tijd(b.klaarOp));
  const allesKlaar = klussen.length > 0 && klaar.length === klussen.length;
  const maatG = G.garageMaat(klaar.length);
  const volgende = G.GARAGE_STAPPEN.find(([vanaf]) => vanaf > klaar.length);
  const garageX = x;
  zet({
    id: "garage", x, ...maatG, teken: (p) => G.garage(p, klaar.length, allesKlaar), vel: `garage-${klaar.length}-${allesKlaar}`,
    info: {
      titel: "De garage",
      tekst: `${klaar.length} van de ${klussen.length} klussen klaar. ` +
        (allesKlaar ? "Alles af, dus er staat een beker op het dak." : volgende ? `Nog ${volgende[0] - klaar.length} en het wordt ${volgende[1]}.` : "Groter dan dit wordt hij niet."),
      link: "../klussen/", linkTekst: "Naar de klussen",
    },
  });
  if (klaar.length >= 5) zet({ id: "pomp", x: x + maatG.breed + 14, y: 5, breed: 28, hoog: 56, teken: G.pomp, vel: "pomp", info: { titel: "De pomp", tekst: "Super voor 1,98. Gulden, uiteraard." } });
  const laatste = [...tankbeurten].filter((b) => Number.isFinite(b.km)).sort((a, b) => a.km - b.km).at(-1);
  const pak = PAKKEN[sfeer.dak];
  zet({
    id: "auto", soort: "auto", laag: "voor", x: x + maatG.breed + (klaar.length >= 5 ? 44 : 12), y: 17 - (pak?.zweef || 0), breed: G.AUTO.breed, hoog: G.AUTO.hoog + (pak ? 22 : 0), vel: `auto-${vuil}-${pak?.lak || pak?.verf || pak?.zweef ? sfeer.dak : ""}`, vuil, dak: sfeer.dak, zweef: pak?.zweef,
    // Staat hij op muziek te veren, dan tekent beeld.js de koets en de wielen los
    teken: (p) => { if (pak?.muziek) return G.auto(p, pak, "onder"); G.auto(p, pak); if (vuil) G.vuil(p, vuil); },
    koets: (p) => { G.auto(p, pak, "boven"); if (vuil) G.vuil(p, vuil); },
    wielen: (p) => G.auto(p, pak, "wielen"),
    info: { titel: "De 924", tekst: (laatste ? `${getal(laatste.km)} km op de teller.` : "Staat klaar voor een rondje.") + (pak ? ` ${pak.zin}` : ""), link: "../logboek/", linkTekst: "Naar het logboek", poetsen: true, muziek: pak?.muziek },
  });

  // De slinger: per klus een vlaggetje, in rijen van 15
  const spanBegin = garageX - 20;
  const span = maatG.breed + 190;
  const rijen = Math.ceil(klaar.length / 15);
  if (rijen) zet({ id: "slinger", soort: "slinger", laag: "voor", x: spanBegin, y: 4, breed: span, hoog: 130, rijen });
  const touw = (rij, deel) => [spanBegin + deel * span, -(118 - rij * 19) + 15 * 4 * deel * (1 - deel)];
  klaar.forEach((k, i) => {
    const rij = Math.floor(i / 15);
    const [vx, vy] = touw(rij, ((i % 15) + 0.7) / 15.4);
    const sinds = tijd(k.klaarOp);
    zet({
      id: `vlag-${k.id ?? i}`, soort: "vlag", laag: "voor", x: vx, y: 4 + vy, breed: 13, hoog: 3, onder: 15, sinds, kleur: VLAGKLEUREN[k.soort] || "#efe6d2",
      info: { titel: k.titel, tekst: `Afgevinkt${k.klaarDoor ? ` door ${naamVan(k.klaarDoor)}` : ""}${sinds ? ` op ${datumTekst(sinds)}` : ""}.`, link: "../klussen/", linkTekst: "Naar de klussen" },
    });
    meld(sinds, `Klus klaar: ${k.titel}`, `vlag-${k.id ?? i}`);
  });
  x = garageX + maatG.breed + 196;
  const kadeEinde = x - 10;

  // ---------- De polderweg: een boom per tankbeurt ----------
  const beurten = [...tankbeurten].sort((a, b) => (a.km || 0) - (b.km || 0));
  x += 22;
  beurten.forEach((b, i) => {
    const sinds = tijd(b.datum) || tijd(b.gemaakt);
    const maanden = (t - sinds) / (30 * DAG);
    const groei = klem(0.16 + maanden * 0.055 + (toeval(b.id ?? i)() - 0.5) * 0.1, 0.12, 1);
    const stap = Math.round(groei * 20) / 20;
    zet({
      id: `boom-${b.id ?? i}`, x, breed: 40, hoog: 30 + stap * 104, sinds, teken: (p) => G.populier(p, b.id ?? i, seizoen, stap), vel: `boom-${b.id ?? i}-${seizoen}-${stap}`,
      info: { titel: `Getankt op ${datumTekst(sinds)}`, tekst: `${b.liters ? `${getal(b.liters, 1)} liter` : "Getankt"}${b.km ? ` bij ${getal(b.km)} km` : ""}. De boom groeit elke maand een stukje.`, link: "../logboek/", linkTekst: "Naar het logboek" },
    });
    if (b.km) zet({ id: `paal-${b.id ?? i}`, x: x + 33, y: 23, laag: "voor", breed: 13, hoog: 26, sinds, teken: (p) => G.hectometerpaal(p, getal(b.km / 1000, 1)), vel: `paal-${b.km}` });
    meld(sinds, `Getankt, dus een boom erbij langs de polderweg`, `boom-${b.id ?? i}`);
    x += 52;
  });
  x += 24;
  zet({ id: "wilg-2", x: x - 16, breed: 92, hoog: 80, teken: (p) => G.knotwilg(p, 2, seizoen), vel: `wilg-2-${seizoen}` });
  zet({ id: "einde", x: x + 66, laag: "voor", y: 5, breed: 87, hoog: 66, teken: (p) => G.plaatsnaambord(p, "Safespace", true), vel: "einde" });
  zet({ id: "telescoop", x: x + 172, y: 6, laag: "voor", ...G.TELESCOOP, teken: G.telescoop, vel: "telescoop", info: { titel: "Sterrenkijker", hemel: true } });
  zet({ id: "knop", soort: "knop", x: x + 244, laag: "voor", y: 7, breed: 62, hoog: 46, teken: G.knopPaal, vel: "knop", info: { titel: "Niet op drukken", knop: true } });
  x += 378;
  const lengte = x;
  items.push(...maakBewoners(kadeBegin, kadeEinde).map((b) => ({ sinds: 0, onder: 4, ...b })));

  // ---------- Lantaarns, fietsen en bootjes ----------
  zet({ id: "hoek-1", x: kadeBegin - 9, y: 0, laag: "voor", breed: 20, hoog: 2, onder: 50, teken: G.kadeHoek, vel: "hoek" });
  zet({ id: "hoek-2", x: kadeEinde - 11, y: 0, laag: "voor", breed: 20, hoog: 2, onder: 50, teken: G.kadeHoek, vel: "hoek" });
  // Lantaarns staan tussen de gebouwen, niet voor een bord of een deur
  const gebouwen = items.filter((i) => i.laag === "straat" && i.x > kadeBegin && i.x < kadeEinde).sort((a, b) => a.x - b.x);
  const kieren = [kadeBegin + 8, ...gebouwen.map((g) => g.x + g.breed)].map((k) => k - 7);
  let vorige = -Infinity;
  const plekkenLicht = kieren.filter((k) => k - vorige > 118 && (vorige = k));
  for (const [i, lx] of plekkenLicht.entries()) zet({ id: `lantaarn-${i}`, soort: "lantaarn", x: lx, y: 22, laag: "voor", scheef: i % 5 === 3 ? 0.035 : 0, breed: 18, hoog: 86, teken: G.lantaarn, vel: "lantaarn" });
  const fietsplek = [huizen[0].x + 3, plein - 38, items.find((i) => i.id === "tegelhuis").x + maatT.breed - 42];
  ["#a5352b", "#2f5d5b", "#d8a746"].forEach((kleur, i) =>
    zet({ id: `fiets-${i}`, x: fietsplek[i], y: 8, laag: "voor", breed: 40, hoog: 26, teken: (p) => G.fiets(p, kleur), vel: `fiets-${i}` }));
  const water = toeval("water");
  [["sloep", 66], ["woerd", 25], ["eend", 25], ["zwaan", 36], ["eend", 25], ["woerd", 25], ["sloep", 66]].forEach(([soort, breed], i) =>
    zet({ id: `water-${i}`, soort, laag: "water", nummer: i, x: soort === "sloep" ? kadeBegin + 170 + i * 120 : 90 + (lengte - 300) * water(), y: soort === "sloep" ? 5 : 16 + water() * 26, breed, hoog: 26, teken: (p) => (soort === "sloep" ? G.sloep(p) : G.eend(p, soort)), vel: soort }));

  zet({ id: "graffiti", x: kadeBegin + 300, y: 0, laag: "voor", breed: 60, hoog: 2, onder: 46, teken: G.graffiti, vel: "graffiti" });

  zet({
    id: "visser", soort: "visser", x: kadeBegin + 72, y: 24, laag: "voor", breed: VISSER.breed, hoog: VISSER.hoog, uren: VISSER.uren, teken: tekenVisser, vel: "visser",
    info: { titel: "De visser", vangst: true, dicht: "Slaapt nu. Vanaf negen uur zit hij er weer." },
  });

  if (sneeuwpop) {
    const wie = sneeuwpop.door ? ` door ${naamVan(sneeuwpop.door)}` : "";
    zet({
      id: "sneeuwpop", soort: "sneeuwpop", x: plein + 48, y: 14, laag: "voor", breed: 34, hoog: 50, pop: sneeuwpop,
      info: { titel: "Sneeuwpop", tekst: `Gemaakt${wie} op ${datumTekst(sneeuwpop.gemaakt)}.${sneeuwpop.smelt > 0.55 ? " Er is niet veel meer van over." : sneeuwpop.smelt > 0.08 ? " Hij begint te smelten." : ""}`, pop: true },
    });
  }

  // ---------- Wat er deze week kwijt is ----------
  const kwijt = kwijtIn(weekSleutel());
  const bij = kwijt?.plek.pagina === "dorp" && !vondsten[weekSleutel()] && items.find((i) => i.id === kwijt.plek.bij);
  if (bij) {
    const { ding, plek } = kwijt;
    zet({ id: "verloren", x: bij.x + plek.dx, y: plek.dy, laag: "voor", breed: ding.breed, hoog: ding.hoog, onder: 5, teken: ding.teken, vel: `verloren-${kwijt.nummer}`, info: { titel: "Iets raars", verloren: kwijt } });
  }

  // ---------- Feestdagen ----------
  const lampen = items.filter((i) => i.soort === "lantaarn").sort((a, b) => a.x - b.x);
  const overStraat = (soort, kleuren) =>
    lampen.slice(1).forEach((l, i) => {
      const van = lampen[i];
      if (l.x - van.x < 420) zet({ id: `${soort}-${i}`, soort, laag: "voor", x: van.x + 9, y: 21.8, breed: l.x - van.x, hoog: 76, kleuren });
    });
  if (sfeer.kerst) overStraat("lampjes", ["#ffe2a0"]);
  if (sfeer.koningsdag) overStraat("straatslinger", ["#f07a1c"]);
  if (sfeer.bevrijding) overStraat("straatslinger", ["#b8303a", "#f7f3ea", "#2d4f96"]);
  if (sfeer.carnaval) overStraat("straatslinger", ["#c8352b", "#f0b429", "#3f8a4a"]);

  if (sfeer.koningsdag || sfeer.bevrijding || sfeer.herdenking) {
    zet({ id: "mast", soort: "mast", x: plein + 72, y: 8, laag: "voor", breed: 52, hoog: 132, teken: G.mast, vel: "mast", halfstok: sfeer.herdenking, wimpel: sfeer.koningsdag, info: { titel: feestVan(nu) || "De vlag", tekst: sfeer.herdenking ? "De vlag hangt halfstok. Om acht uur is het dorp twee minuten stil." : sfeer.koningsdag ? "De vlag hangt uit, met oranje wimpel." : "De vlag hangt uit." } });
    if (!sfeer.herdenking) for (const h of huizen) zet({ id: `vlagstok-${h.id}`, soort: "vlagstok", x: h.x + h.breed / 2, y: 4, laag: "voor", breed: 40, hoog: 90, wimpel: sfeer.koningsdag });
  }
  if (sfeer.koningsdag) for (let i = 0; i < 6; i++) zet({ id: `kleedje-${i}`, x: kadeBegin + 130 + i * 178, y: 21, laag: "voor", breed: 74, hoog: 27, teken: (p) => G.kleedje(p, i), vel: `kleedje-${i}`, info: { titel: "Vrijmarkt", tekst: "Afdingen mag." } });
  if (sfeer.pasen) {
    for (let i = 0; i < 9; i++) zet({ id: `ei-${i}`, x: [262, 318, 402, 470, kadeBegin + 120, kadeBegin + 420, plein + 60, plein + 214, plein + 330][i], y: 8 + (i % 3) * 5, laag: "voor", breed: 17, hoog: 22, teken: (p) => G.paasei(p, i), vel: `paasei-${i % 5}` });
    zet({ id: "haas", x: 214, y: 12, laag: "voor", breed: 36, hoog: 46, teken: G.haas, vel: "haas", info: { titel: "De paashaas", tekst: "Heeft negen eieren verstopt." } });
  }
  if (sfeer.sint) {
    zet({ id: "boot", soort: "sloep", laag: "water", nummer: 0, x: plein - 60, y: 9, breed: 178, hoog: 100, teken: G.pakjesboot, vel: "pakjesboot" });
    huizen.forEach((h, i) => zet({ id: `schoen-${i}`, x: h.x + h.breed / 2 - 6, y: 5, laag: "voor", breed: 19, hoog: 24, teken: (p) => G.schoen(p, i), vel: `schoen-${i % 4}` }));
  }
  if (sfeer.pakjesavond) huizen.forEach((h, i) => zet({ id: `zak-${i}`, x: h.x + 6, y: 9, laag: "voor", breed: 44, hoog: 26, teken: (p) => G.pakjes(p, i), vel: `pakjes-${i}` }));
  if (sfeer.pakjesOnderBoom) zet({ id: "onder-boom", x: plein + 112, y: 13, laag: "voor", breed: 44, hoog: 26, teken: (p) => G.pakjes(p, 9), vel: "pakjes-9" });
  if (sfeer.halloween) huizen.forEach((h, i) => zet({ id: `pompoen-${i}`, x: h.x + (i % 2 ? 6 : h.breed - 26), y: 7, laag: "voor", breed: 23, hoog: 20, teken: G.pompoen, vel: "pompoen", gloei: [11, -8, 26, "#ff8a2a"] }));
  if (sfeer.sintMaarten) huizen.forEach((h, i) => zet({ id: `lampion-${i}`, x: h.x + h.breed / 2, y: -14, laag: "voor", breed: 20, hoog: 26, teken: (p) => G.lampion(p, i), vel: `lampion-${i % 4}`, gloei: [11, -10, 30, "#ffb14d"] }));
  if (sfeer.snippers) for (let i = 0; i < 5; i++) zet({ id: `snippers-${i}`, x: kadeBegin + 90 + i * 300, y: 15, laag: "voor", breed: 150, hoog: 10, teken: G.snippers, vel: "snippers" });

  // De 1e van de maand: dansende koeien
  for (const koe of maakKoeien(nu, kadeBegin, plein, kadeEinde)) zet(koe);

  // ---------- Tijdcapsules hangen als luchtballon in de lucht ----------
  hangt.filter((b) => tijd(b.opentOp) > t).slice(0, 8).forEach((b, i) => {
    zet({
      id: `ballon-${b.id}`, soort: "ballon", laag: "lucht", nummer: i, sinds: tijd(b.gemaakt), kleur: kleurVan(b),
      x: 240 + i * 260 + toeval(b.id)() * 90, breed: 60, hoog: 98, teken: (p) => G.luchtballon(p, kleurVan(b)), vel: `ballon-${kleurVan(b)}`,
      info: { titel: `Tijdcapsule van ${naamVan(b.door)}`, tekst: `Landt op ${datumTekst(tijd(b.opentOp), true)}. Tot die tijd blijft hij dicht.`, link: "../bord/", linkTekst: "Naar het bord" },
    });
    meld(tijd(b.gemaakt), `${naamVan(b.door)} liet een tijdcapsule op`, `ballon-${b.id}`);
  });

  // ---------- Verder weg ----------
  // De verte schuift trager mee, dus zo gezet dat hij klopt als je er recht voor staat
  const bezet = achter.map(({ bij, midden, plek, teken, ...rest }) => {
    const ax = (plek + bij) * 0.52 + 240 - midden;
    zet({ ...rest, laag: "midden", x: ax, y: 0, teken });
    return [ax - 20, ax + rest.breed + 20];
  });
  const vrij = (mx, breed) => bezet.every(([l, r]) => mx + breed < l || mx > r);
  const mid = toeval("midden");
  for (let mx = 30, i = 0; mx < lengte * 0.6 + 700; i++) {
    const wat = i % 5;
    if (!vrij(mx, 160)) mx += 60;
    else if (wat === 1) { zet({ id: `molen-${i}`, soort: "molen", laag: "midden", x: mx, y: 0, breed: G.MOLEN.breed, hoog: G.MOLEN.hoog, teken: G.molen, vel: "molen", info: { titel: "De molen", molen: true } }); mx += 170; }
    else if (wat === 3) { zet({ id: `boerderij-${i}`, laag: "midden", x: mx, y: 0, breed: 130, hoog: 64, teken: G.boerderij, vel: "boerderij" }); mx += 190; }
    else { zet({ id: `rij-${i}`, laag: "midden", x: mx, y: 0, breed: 160, hoog: 66, teken: (p) => G.bomenrij(p, i % 3, seizoen), vel: `rij-${i % 3}-${seizoen}` }); mx += 150 + mid() * 120; }
  }
  for (let vx = 60, i = 0; vx < lengte * 0.25 + 900; i++) {
    if (i % 2) zet({ id: `ver-kerk-${i}`, laag: "ver", x: vx, y: 0, breed: 56, hoog: 66, teken: G.kerkjeVer, vel: "ver-kerk" });
    else zet({ id: `ver-wind-${i}`, soort: "windmolens", laag: "ver", x: vx, y: 0, breed: 120, hoog: 84, teken: G.windmolens, vel: "ver-wind" });
    vx += 210 + mid() * 130;
  }

  // ---------- De twee katten ----------
  items.push(...maakKatten(items, kadeBegin, kadeEinde));

  nieuws.sort((a, b) => b.sinds - a.sinds);
  return {
    items,
    los,
    delen: [[-400, kadeBegin, "wal"], [kadeBegin, kadeEinde, "kade"], [kadeEinde, lengte + 400, "wal"]],
    lengte,
    start: plein + 60,
    nieuws: nieuws.filter((n) => n.sinds <= t),
    seizoen,
    sfeer,
    aantallen: { kuikens: uitgekomen.length, vlaggen: klaar.length, gebouwen: bezocht.length, plannen: komt.length },
  };
}
