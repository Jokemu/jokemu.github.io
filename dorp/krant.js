// De Bebouwde Bode: van alles wat jullie op de site doen naar het nieuws van de week.
//
// Elke zondag verschijnt er een krant over de zeven dagen daarvoor (zondag tot en met zaterdag). Er wordt niks
// bewaard: de krant wordt elke keer opnieuw geschreven uit wat er al is, en dezelfde week geeft altijd dezelfde krant.
//
//   maakKrant(gegevens, zondag, naamVan)  → { zondag, van, tot, nummer, stukken, kort }
//   stukken[0] is het hoofdartikel. `kort` zijn de grote letters op de krant van de man op het bankje.
//   krantblad.js zet het op papier, krantenlezer.js tekent de man.

import { klem, toeval } from "./papier.js?v=3";
import { komende } from "./feestdagen.js?v=7";
import { gebouwVoor, PLEKGEBOUWEN } from "./reserve.js?v=11";
import { trapVan } from "./gedaan.js?v=2";
import { berekenVerbruik, euro, getal } from "../gedeeld/verbruik.js?v=202612211200";
import { kuikenVoor } from "../kip/tekeningen.js?v=202612230900";
import { kwijtIn, middenin, nummerVan, weekSleutel } from "./verloren.js?v=3";
import { vasteVraag } from "../kip/vragen.js?v=2";

export const NAAM = "De Bebouwde Bode";
const DAG = 86400000;

const tijd = (t) => {
  if (!t) return 0;
  if (typeof t.toMillis === "function") return t.toMillis();
  if (typeof t === "number") return t;
  return Date.parse(t.length === 10 ? `${t}T12:00` : t) || 0;
};

/** De zondag waarop de krant van dit moment verscheen. */
export function zondagVan(ms) {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());
}
export const weekVerder = (zondag, n) => new Date(zondag.getFullYear(), zondag.getMonth(), zondag.getDate() + n * 7);

const TELWOORD = ["nul", "één", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien", "elf", "twaalf", "dertien", "veertien", "vijftien", "zestien", "zeventien", "achttien", "negentien", "twintig"];
const telwoord = (n) => TELWOORD[n] || String(n);
const groot = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const dagTekst = (ms, opties = { weekday: "long", day: "numeric", month: "long" }) => new Date(ms).toLocaleDateString("nl-NL", opties);
const metJaar = (ms) => dagTekst(ms, { day: "numeric", month: "long", year: "numeric" });
/** Een id als "pmjsk2f0" of "kmjsk2f0ab12" verklapt wanneer iets gemaakt is. */
function gemaaktVolgensId(id, letter) {
  const m = new RegExp(`^${letter}([0-9a-z]{8})`).exec(id || "");
  const ms = m ? parseInt(m[1], 36) : 0;
  return ms > Date.UTC(2025, 0, 1) && ms < Date.now() + DAG ? ms : 0;
}

/** Alles wat gebeurd is, met wanneer. `later`: het is pas in een latere week opgeschreven. */
function gebeurtenissen({ klussen = [], tankbeurten = [], weken = {}, plekken = [], briefjes = [], quotes = [], gevonden = {} }) {
  const uit = [];
  const erbij = (soort, op, ding, meer) => op && uit.push({ soort, op, ding, ...meer });
  /** Iets met een eigen datum dat later is ingevuld, hoort in de krant van de week waarin je het invulde. */
  const metDatum = (soort, datum, ingevuld, ding, meer) => {
    if (!datum) return;
    const later = ingevuld && zondagVan(ingevuld) > zondagVan(datum);
    erbij(later ? `${soort}-later` : soort, later ? ingevuld : datum, ding, { ...meer, echt: datum });
  };
  for (const k of klussen) {
    if (k.klaar) erbij("klus", tijd(k.klaarOp), k);
    else erbij("nieuwe-klus", gemaaktVolgensId(k.id, "k"), k);
  }
  for (const b of tankbeurten) metDatum("tank", tijd(b.datum), tijd(b.gemaakt), b);
  for (const p of plekken) {
    const gemaakt = gemaaktVolgensId(p.id, "p");
    if (!p.bezocht) { erbij("plan", gemaakt, p); continue; }
    const keren = p.keren?.length ? [...new Set(p.keren)].sort((a, b) => a - b) : [tijd(p.bezochtOp) || tijd(p.datum)];
    keren.forEach((op, i) => metDatum("gedaan", op, gemaakt, p, { keer: i + 1, keren: keren.length }));
  }
  for (const b of briefjes) {
    const open = tijd(b.opentOp);
    erbij(open ? "capsule" : "briefje", tijd(b.gemaakt), b);
    if (open) erbij("geland", open, b);
    for (const [wie, a] of Object.entries(b.antwoorden || {})) if (a?.tekst) erbij("terug", tijd(a.op), b, { wie, tekst: a.tekst });
  }
  for (const q of quotes) erbij("quote", tijd(q.gemaakt), q);
  for (const [id, w] of Object.entries(weken)) {
    const antwoorden = Object.entries(w?.antwoorden || {});
    if (antwoorden.length >= 2) erbij("kuiken", Math.max(...antwoorden.map(([, a]) => tijd(a?.op))), { id, ...w });
  }
  for (const [week, v] of Object.entries(gevonden)) if (nummerVan(week) >= 0) erbij("vondst", v.op, { ...kwijtIn(week), ...v });
  return uit.sort((a, b) => a.op - b.op);
}

/** De eerste zondag waarop er een krant kon zijn. */
function eersteKrant(alles) {
  const eerste = alles.find((g) => !g.echt)?.op;
  return eerste ? weekVerder(zondagVan(eerste), 1) : null;
}

const maandagVan = (id) => {
  const [jaar, week] = String(id).split("-W").map(Number);
  const vier = new Date(Date.UTC(jaar, 0, 4));
  return new Date(jaar, 0, 4 - ((vier.getUTCDay() + 6) % 7) + (week - 1) * 7);
};

export function maakKrant(gegevens, zondag, naamVan = String) {
  const [van, tot] = [weekVerder(zondag, -1).getTime(), zondag.getTime()];
  const alles = gebeurtenissen(gegevens);
  const week = alles.filter((g) => g.op >= van && g.op < tot);
  const van_ = (soort) => week.filter((g) => g.soort === soort);
  const r = toeval(`krant-${zondag.toDateString()}`);
  const kies = (...zinnen) => zinnen[Math.floor(r() * zinnen.length)];
  const wie = (sleutel) => naamVan(String(sleutel).includes("@") ? sleutel : `${sleutel}@porsche924.app`);
  const stukken = [];
  const stuk = (s) => stukken.push({ tekst: [], ...s });

  // ---------- De kaart ----------
  for (const { ding: p, op, keer, keren } of van_("gedaan")) {
    const naam = p.naam || "Iets";
    const g = PLEKGEBOUWEN[gebouwVoor(p)];
    const trap = g?.trappen && trapVan(g, keer).trap;
    const bouw = trap?.vanaf === keer && keer > 1
      ? `Op dezelfde plek staat sindsdien ${trap.wordt}.`
      : keer > 1 ? "" : !g ? "In het dorp staat er sindsdien een huis bij." : g.groot ? `Het dorp heeft er sindsdien ${naam} bij. De buren zijn een stukje opgeschoven.` : "In het dorp werd er dezelfde dag nog een gebouw voor neergezet.";
    stuk({
      rubriek: "Van de lijst", gewicht: 100 + keer,
      kop: keer > 1 ? `${naam}, voor de ${keer}e keer` : kies(`${naam}: het is gelukt`, `${naam} kan van de lijst`, `Eindelijk gedaan: ${naam}`),
      kort: [keer > 1 ? `KEER ${keer}` : "GEDAAN:", naam],
      tekst: [`${groot(dagTekst(op))} was het zover. ${bouw}`.trim(), ...(p.notitie && keer === 1 ? [`Van tevoren stond er alleen dit bij: “${p.notitie.trim()}”`] : []), ...(keren > keer && keer === 1 ? ["Het bleef niet bij één keer."] : [])],
      beeld: [`plek-${p.id}`], onder: naam, link: ["../kaart/", "Naar de kaart"],
    });
  }
  // Iets wat vaker gebeurde komt één keer in de lijst
  const perPlan = new Map();
  for (const g of van_("gedaan-later")) perPlan.set(g.ding.id, [...(perPlan.get(g.ding.id) || []), g]);
  const later = [...perPlan.values()].map((rij) => ({ ding: rij[0].ding, echt: Math.max(...rij.map((g) => g.echt)), keer: rij.length }));
  if (later.length) {
    const n = later.length;
    stuk({
      rubriek: "Nagekomen berichten", gewicht: klem(30 + n * 4, 0, 62),
      kop: n === 1 ? `Nagekomen: ${later[0].ding.naam}` : `Redactie vindt ${telwoord(n)} oude berichten terug`,
      kort: ["OUD NIEUWS", "GEVONDEN"],
      tekst: [n === 1 ? "Al een tijdje geleden gebeurd, maar het stond nog nergens. Dat is rechtgezet." : "Al een tijdje geleden gebeurd, maar ze stonden nog nergens. Dat is rechtgezet, met de datum erbij."],
      lijst: later.sort((a, b) => a.echt - b.echt).map((g) => [g.ding.naam || "Iets", g.keer > 1 ? `${g.keer} keer, laatst op ${metJaar(g.echt)}` : metJaar(g.echt)]),
      beeld: later.slice(-2).map((g) => `plek-${g.ding.id}`), link: ["../kaart/", "Naar de kaart"],
    });
  }
  const plannen = van_("plan").map((g) => g.ding);
  if (plannen.length) {
    const n = plannen.length;
    stuk({
      rubriek: "Op de route", gewicht: klem(32 + n * 5, 0, 72),
      kop: n === 1 ? `Nieuw plan: ${plannen[0].naam || "iets"}` : `${groot(telwoord(n))} nieuwe plannen op de route`,
      kort: n === 1 ? ["NIEUW PLAN:", plannen[0].naam || "IETS"] : [`${n} NIEUWE`, "PLANNEN"],
      tekst: [plannen.some((p) => p.datum && !p.datumOnbekend) ? "Er is zelfs al een datum geprikt." : kies("Een datum is er nog niet. Het bouwterrein wel.", "Wanneer het gebeurt weet nog niemand, maar het staat op de kaart.")],
      lijst: n === 1 && !(plannen[0].datum && !plannen[0].datumOnbekend) ? null : plannen.map((p) => [p.naam || "Nieuw plan", p.datum && !p.datumOnbekend ? dagTekst(tijd(p.datum), { day: "numeric", month: "long" }) : p.wanneer || p.soort || ""]),
      beeld: [`bouw-${plannen[0].id}`], link: ["../kaart/", "Naar de kaart"],
    });
  }

  // ---------- De 924 ----------
  const klaar = van_("klus").map((g) => g.ding);
  if (klaar.length) {
    const n = klaar.length;
    const af = (gegevens.klussen || []).filter((k) => k.klaar && tijd(k.klaarOp) < tot).length;
    stuk({
      rubriek: "Uit de garage", gewicht: klem(48 + n * 8, 0, 92),
      kop: n === 1 ? `${klaar[0].titel}: klaar` : `${groot(telwoord(n))} klussen af aan de 924`,
      kort: n === 1 ? ["924 WEER", "BETER"] : [`${n} KLUSSEN`, "KLAAR"],
      tekst: [`${kies("Er is weer gesleuteld.", "In de garage brandde nog laat licht.", "De handen waren zwart, de lijst werd korter.")} De teller staat op ${af} van de ${gegevens.klussen.length}.`, `Onder het dorp groef de mol door tot ${af} meter. Wat hij vond staat niet in deze krant.`],
      lijst: klaar.map((k) => [k.titel, k.klaarDoor ? `door ${wie(k.klaarDoor)}` : k.soort || ""]),
      beeld: ["garage", "auto"], link: ["../klussen/", "Naar de klussen"],
    });
  }
  const tank = [...van_("tank"), ...van_("tank-later")];
  if (tank.length) {
    const rij = (gegevens.tankbeurten || []).filter((b) => b.km).sort((a, b) => a.km - b.km);
    const hoogste = tank.reduce((a, b) => ((b.ding.km || 0) > (a.ding.km || 0) ? b : a)).ding;
    const vorige = rij.filter((b) => b.km < hoogste.km && !tank.some((g) => g.ding === b)).at(-1);
    const mijlpaal = hoogste.km && (!vorige || Math.floor(hoogste.km / 1000) > Math.floor(vorige.km / 1000));
    const liters = tank.reduce((s, g) => s + (g.ding.liters || 0), 0);
    const bedrag = tank.reduce((s, g) => s + (g.ding.bedrag || 0), 0);
    const zuinig = berekenVerbruik?.(gegevens.tankbeurten || [])?.gemiddeld;
    stuk({
      rubriek: "Benzineverslaving", gewicht: mijlpaal ? 58 : 34,
      kop: mijlpaal ? `Teller van de 924 staat op ${getal(hoogste.km)}` : tank.length === 1 ? "De 924 had weer dorst" : `${groot(telwoord(tank.length))} keer getankt in één week`,
      kort: mijlpaal ? [getal(hoogste.km), "KILOMETER"] : ["924 HEEFT", "DORST"],
      tekst: [
        `${tank.length === 1 ? `Op ${dagTekst(tank[0].echt || tank[0].op)} ging er` : "Samen ging er"} ${getal(liters, 1)} liter in${bedrag ? `, voor ${euro(bedrag)}. Dat is ${euro(bedrag / liters)} per liter` : ""}.${vorige ? ` Sinds de vorige beurt reed hij ${getal(hoogste.km - vorige.km)} kilometer.` : ""}`,
        ...(zuinig ? [`Het gemiddelde ligt nu op 1 op ${getal(zuinig, 1)}.`] : []),
        ...tank.filter((g) => g.ding.notitie).map((g) => `In het logboek staat erbij: “${g.ding.notitie}”`),
      ],
      beeld: ["auto"], link: ["../logboek/", "Naar het logboek"],
    });
  }
  const nieuw = van_("nieuwe-klus").map((g) => g.ding);
  if (nieuw.length) {
    stuk({
      rubriek: "Uit de garage", gewicht: 16 + nieuw.length,
      kop: nieuw.length === 1 ? "Weer iets gevonden aan de 924" : `Nog ${telwoord(nieuw.length)} dingen gevonden aan de 924`,
      kort: ["WEER IETS", "GEVONDEN"], tekst: ["De lijst is er dus niet korter op geworden."],
      lijst: nieuw.map((k) => [k.titel, k.kosten || k.soort || ""]), link: ["../klussen/", "Naar de klussen"],
    });
  }

  // ---------- Tegeltjes ----------
  const tegels = van_("quote").map((g) => g.ding);
  if (tegels.length) {
    const n = tegels.length;
    const samen = (gegevens.quotes || []).filter((q) => tijd(q.gemaakt) < tot).length;
    stuk({
      rubriek: "Vers uit de oven", gewicht: klem(24 + n * 5, 0, 90),
      kop: n === 1 ? "Nieuw tegeltje in de gevel" : `${groot(telwoord(n))} nieuwe tegeltjes in de gevel`,
      kort: n === 1 ? ["NIEUW", "TEGELTJE"] : [`${n} NIEUWE`, "TEGELTJES"],
      tekst: [n > 6 ? `De oven heeft de hele week aangestaan. Het tegelhuis hangt nu vol met ${samen} tegeltjes en de metselaar vraagt om opslag.` : `Het tegelhuis telt er nu ${samen}. De voegen zijn nog nat, dus niet aankomen.`],
      tegels: tegels.map((q) => ({ tekst: q.tekst, wie: q.wie === "anders" ? q.iemand || "iemand" : naamVan(q.wie), bij: q.context || "" })),
      beeld: ["tegelhuis"], link: ["../quotes/", "Naar de tegeltjes"],
    });
  }

  // ---------- Het bord ----------
  const nu = Date.now();
  const brieven = [];
  for (const { soort, op, ding: b, wie: w, tekst } of week) {
    const weg = !b?.bewaard && tijd(b?.verloopt) && tijd(b.verloopt) <= nu;
    const dicht = tijd(b?.opentOp) > nu;
    if (soort === "briefje") brieven.push(weg ? { bij: `Een briefje van ${naamVan(b.door)} hing er even en is alweer weg.` } : { tekst: b.tekst, bij: `${naamVan(b.door)}, ${dagTekst(op, { weekday: "long" })}`, kleur: b.kleur });
    if (soort === "capsule") brieven.push({ bij: `${naamVan(b.door)} liet een tijdcapsule op. ${dicht ? `Hij landt op ${dagTekst(tijd(b.opentOp), { day: "numeric", month: "long", year: "numeric" })} en tot die tijd zegt de redactie niks.` : "Hij is inmiddels geland."}` });
    if (soort === "geland" && !weg) brieven.push({ tekst: b.tekst, bij: `Tijdcapsule van ${naamVan(b.door)}, opgelaten op ${metJaar(tijd(b.gemaakt))}`, kleur: b.kleur });
    if (soort === "terug" && !weg && !dicht) brieven.push({ tekst, bij: `${wie(w)} schreef terug op “${b.tekst.length > 40 ? `${b.tekst.slice(0, 38).trim()}…` : b.tekst}”` });
  }
  if (brieven.length) {
    stuk({
      rubriek: "Ingezonden", gewicht: 24 + brieven.length * 2,
      kop: brieven.length === 1 ? "Eén brief op het bord" : `${groot(telwoord(brieven.length))} berichten op het bord`,
      kort: ["POST OP", "HET BORD"], brieven, link: ["../bord/", "Naar het bord"],
    });
  }

  // ---------- De kip ----------
  for (const { ding: w } of van_("kuiken")) {
    const naam = w.kuikenNaam || kuikenVoor(w.id).naam;
    stuk({
      rubriek: "Geboren", gewicht: 40, kop: `${naam} is uit het ei`, kort: ["GEBOREN:", naam],
      tekst: [`Moeder kip en ${naam} maken het goed. De vraag die op het ei stond: ${w.vraag || w.geschud || w.feest || vasteVraag(maandagVan(w.id))}`],
      gesprek: Object.entries(w.antwoorden).sort((a, b) => tijd(a[1]?.op) - tijd(b[1]?.op)).map(([s, a]) => [wie(s), a?.tekst || ""]),
      kuiken: w.id, link: ["../kip/", "Naar het erf"],
    });
  }

  // ---------- Het loket ----------
  for (const { ding: v } of van_("vondst")) {
    const naam = v.ding.naam.replace(/^(Een|Eén|Het) /, "");
    stuk({
      rubriek: "Gevonden voorwerpen", gewicht: 38, kop: `${groot(naam)} terecht`, kort: [naam.length > 18 ? v.ding.kort || naam.split(" ")[0] : naam, "TERECHT"],
      tekst: [`${naamVan(v.door)} vond ${middenin(v.ding.naam)}${v.waar ? ` ${v.waar}` : ""} en bracht het netjes naar het loket. Van wie het is weet niemand.`, `De dame achter de balie: “${v.ding.zegt}”`],
      beeld: ["loket"], link: ["#loket", "Naar het loket"],
    });
  }

  // ---------- Sneeuw ----------
  const pop = gegevens.sneeuwpop;
  if (pop?.ballen?.length && pop.gemaakt >= van && pop.gemaakt < tot) {
    stuk({
      rubriek: "Winter", gewicht: 45, kop: "Nieuwe inwoner is van sneeuw", kort: ["SNEEUWPOP", "GESPOT"],
      tekst: [`${wie(pop.door)} rolde hem ${dagTekst(pop.gemaakt, { weekday: "long" })} in elkaar. Hij is ingeschreven tot de dooi.`],
      beeld: ["sneeuwpop"],
    });
  }

  // ---------- Er gebeurde niks ----------
  if (!stukken.length) {
    stuk({
      rubriek: "Stilte", gewicht: 20, kop: kies("Er gebeurde helemaal niets", "Rustige week, zegt iedereen", "Geen nieuws te melden"),
      kort: ["ER GEBEURDE", "NIKS"],
      tekst: ["Zeven dagen lang. De redactie heeft de ramen gelapt, de lantaarns geteld en twee keer koffie gezet.", "Weet u meer? Hang een briefje op, streep een klus weg of ga ergens heen. Dan staat het hier volgende week."],
      beeld: ["kerk"],
    });
  }

  // ---------- Uitslagen: wie kreeg de kofferbak in de minste zetten dicht ----------
  const uitslagen = [];
  for (let d = new Date(van); d.getTime() < tot; d.setDate(d.getDate() + 1)) {
    const dag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const stand = (gegevens.spelers || []).filter((s) => s.kofferbak?.[dag]).map((s) => [s.naam, s.kofferbak[dag]]).sort((a, b) => a[1] - b[1]);
    if (stand.length) uitslagen.push([groot(dagTekst(d, { weekday: "long" })), stand.map(([naam, n]) => `${naam} ${n}`).join(", ")]);
  }
  if (uitslagen.length) {
    stuk({
      rubriek: "Sport", gewicht: 5, kop: "Uitslagen kofferbak inladen", kort: [],
      tekst: ["Het aantal zetten per dag. Minder is beter en de kat telt niet mee."],
      lijst: uitslagen,
    });
  }
  stukken.sort((a, b) => b.gewicht - a.gewicht);

  const eerste = eersteKrant(alles);
  return {
    zondag, van, tot, stukken,
    kort: stukken[0].kort.map((k) => String(k).toUpperCase()),
    nummer: eerste ? Math.max(1, Math.round((zondag - eerste) / (7 * DAG)) + 1) : 1,
    heeftVorige: Boolean(eerste && zondag - eerste > DAG),
    agenda: agendaVan(gegevens, zondag, naamVan),
    advertenties: advertentiesVan(r, weekSleutel(zondag.getTime()), gegevens.gevonden || {}),
  };
}

/** Wat er de komende zeven dagen op stapel staat. */
function agendaVan({ plekken = [], briefjes = [] }, zondag, naamVan) {
  const [van, tot] = [zondag.getTime(), weekVerder(zondag, 1).getTime()];
  const in_ = (ms) => ms >= van && ms < tot;
  return [
    ...komende(new Date(van - 1), 6).filter((f) => in_(f.datum.getTime())).map((f) => [f.datum.getTime(), f.naam]),
    ...plekken.filter((p) => !p.datumOnbekend && in_(tijd(p.datum))).map((p) => [tijd(p.datum), p.naam || "Iets"]),
    ...briefjes.filter((b) => in_(tijd(b.opentOp))).map((b) => [tijd(b.opentOp), `Tijdcapsule van ${naamVan(b.door)} landt`]),
  ].sort((a, b) => a[0] - b[0]).map(([op, wat]) => [dagTekst(op, { weekday: "short", day: "numeric", month: "short" }), wat]);
}

const ADVERTENTIES = [
  ["Te koop", "Huis aan de kade. Staat er al sinds 1982 en is nog steeds te koop. Vraag niet waarom."],
  ["Personeel gevraagd", "De tostikraam zoekt een nachtmens. Kaas snijden is een pre."],
  ["Verloren", "Eén steentje, grijs, twee bij vier. De bouwer kan niet verder zonder."],
  ["Aangeboden", "Restpartij eikenhout. Er is al een kast van gemaakt, dit is wat over was."],
  ["Diensten", "Buurjongen wast auto's. Betaling in frikandelbroodjes."],
  ["Gezocht", "Vensterbank met zon. Er zijn te veel planten en ze luisteren niet."],
  ["Kamer aangeboden", "Aan een kat. Max en Mila hebben hem al bekeken en vinden hem te klein."],
  ["Mededeling", "De kerkklok loopt gelijk. De rest van het dorp doet zijn best."],
  ["Oproep", "Wie heeft er een goed raadsel? Hoge hoed is niet verplicht."],
  ["Gevraagd", "Wind. Reacties graag naar de molen."],
  ["Gratis af te halen", "Zeven koplampen die niet op een 924 passen."],
  ["Cursus", "Koplampen openklappen voor beginners. Neem een doekje mee."],
  ["Waarschuwing", "Het bankje bij de kerk is bezet door een kat. Dat blijft voorlopig zo."],
];
/** Drie advertenties. De eerste gaat over wat er deze week kwijt is. */
function advertentiesVan(r, week, gevonden) {
  const kwijt = kwijtIn(week);
  const over = [...ADVERTENTIES];
  const zoek = kwijt && ["Kwijt", `${kwijt.ding.naam}. ${gevonden[week] ? "Is inmiddels terecht." : "Ligt ergens op deze site. Vinder kan zich melden bij het loket."}`];
  return [...(zoek ? [zoek] : []), ...[0, 1, 2].slice(zoek ? 1 : 0).map(() => over.splice(Math.floor(r() * over.length), 1)[0])];
}
