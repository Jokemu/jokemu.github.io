// De sterrenkalender: wat er echt aan de hemel gebeurt, en wanneer je het vanuit Nederland ziet.
//
// Er is geen website voor nodig: maan, zon en planeten zijn uit te rekenen (sterrenkunde.js), op een
// minuut nauwkeurig. De pieken van de vallende sterren komen uit de kalender van de International
// Meteor Organization; die horen elk jaar bij dezelfde plek van de aarde in haar baan om de zon.

import { klem, tussen } from "./papier.js?v=3";
import { maanfase, plekNu, zonNu } from "./lucht.js?v=3";

const MIN = 60000;
const UUR = 60 * MIN;
const DAG = 24 * UUR;
const NL = "Europe/Amsterdam";

export const klokTijd = (d) => d.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit", timeZone: NL });

/** naam, zonslengte van de piek, hoe snel het afneemt, aantal per uur (ideaal), plek waar ze vandaan lijken te komen */
const ZWERMEN = [
  ["Quadrantiden", 283.15, 2.1, 80, 230, 49, "Kort en fel, de piek duurt maar een paar uur."],
  ["Lyriden", 32.32, 0.22, 18, 271, 34, "De oudste bekende zwerm, al 2700 jaar geleden opgeschreven."],
  ["Eta Aquariden", 45.5, 0.08, 50, 338, -1, "Stof van de komeet Halley. Vanuit Nederland alleen vlak voor zonsopkomst."],
  ["Perseïden", 140.0, 0.2, 100, 48, 58, "De bekendste van het jaar, en lekker in de zomer."],
  ["Draconiden", 195.4, 0.76, 5, 263, 56, "Trage, zachte streepjes. Het best meteen na het donker."],
  ["Orioniden", 208, 0.12, 20, 95, 16, "Ook stof van de komeet Halley."],
  ["Leoniden", 235.27, 0.39, 15, 152, 22, "Snelle, soms met een spoor dat blijft hangen."],
  ["Geminiden", 262.2, 0.39, 150, 112, 33, "De drukste van het jaar. Vaak helder en geel."],
  ["Ursiden", 270.7, 0.61, 10, 217, 76, "Een kleintje, vlak voor kerst."],
];

const PLANETEN = {
  Mercury: { naam: "Mercurius", kleur: "#f1e3cf", maat: 1.7 },
  Venus: { naam: "Venus", kleur: "#fffdf0", maat: 3 },
  Mars: { naam: "Mars", kleur: "#ff9b6a", maat: 2.2 },
  Jupiter: { naam: "Jupiter", kleur: "#ffeccb", maat: 2.7 },
  Saturn: { naam: "Saturnus", kleur: "#f5dfa6", maat: 2.1 },
};

let A = null; // de rekenbibliotheek, pas geladen als hij nodig is
let gebeurtenissen = [];
let kpLijst = [];

const pauze = () => new Promise((klaar) => setTimeout(klaar));
const donker = (d, graden = -12) => zonNu(d).hoogte < graden;

/** Hoe hoog en in welke richting staat iets, vanuit de gekozen plaats? */
function plekAanDeHemel(lichaam, d, kijker) {
  const e = A.Equator(lichaam, d, kijker, true, true);
  const h = A.Horizon(d, kijker, e.ra, e.dec, "normal");
  return { hoogte: h.altitude, richting: h.azimuth };
}
const uitElkaar = (p, q) => {
  const [a, b] = [(p.hoogte * Math.PI) / 180, (q.hoogte * Math.PI) / 180];
  const d = ((p.richting - q.richting) * Math.PI) / 180;
  return (Math.acos(klem(Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(d), -1, 1)) * 180) / Math.PI;
};
const WINDSTREEK = ["noorden", "noordoosten", "oosten", "zuidoosten", "zuiden", "zuidwesten", "westen", "noordwesten"];
const streek = (graden) => WINDSTREEK[Math.round(graden / 45) % 8];
const komma = (n, k = 1) => n.toLocaleString("nl-NL", { maximumFractionDigits: k, minimumFractionDigits: k });

/** Stand van de aarde in haar baan, geteld zoals in de meteorenkalender. */
function zonslengte(tijd) {
  const eeuw = tijd.tt / 36525;
  return (((A.SunPosition(tijd).elon - 1.396971 * eeuw) % 360) + 360) % 360;
}

function* zwermen(van, tot, kijker) {
  for (const [naam, lengte, afname, perUur, ra, dec, weetje] of ZWERMEN) {
    // De zon schuift bijna 1 graad per dag op, dus eerst schatten en dan precies zoeken
    const verschil = (t) => ((zonslengte(t) - lengte + 540) % 360) - 180;
    const begin = new Date(van.getTime() - 2 * DAG);
    const dagen = (((lengte - zonslengte(A.MakeTime(begin)) + 360) % 360) / 360) * 365.24;
    const gok = begin.getTime() + dagen * DAG;
    const piek = A.Search(verschil, A.MakeTime(new Date(gok - 4 * DAG)), A.MakeTime(new Date(gok + 4 * DAG)))?.date;
    if (!piek || piek > tot) continue;
    const kracht = (ms) => {
      const d = new Date(ms);
      if (!donker(d)) return 0;
      const hoogte = A.Horizon(d, kijker, ra / 15, dec, "normal").altitude;
      return hoogte < 3 ? 0 : perUur * 10 ** ((-afname * Math.abs(ms - piek)) / DAG) * Math.sin((hoogte * Math.PI) / 180);
    };
    let beste = [0, 0];
    for (let ms = piek - 30 * UUR; ms <= +piek + 30 * UUR; ms += 15 * MIN) if (kracht(ms) > beste[1]) beste = [ms, kracht(ms)];
    if (!beste[0]) continue;
    let [vanaf, totUur] = [beste[0], beste[0]];
    while (kracht(vanaf - 15 * MIN) > beste[1] * 0.7) vanaf -= 15 * MIN;
    while (kracht(totUur + 15 * MIN) > beste[1] * 0.7) totUur += 15 * MIN;
    vanaf = Math.min(vanaf, totUur - 45 * MIN);
    const op = new Date(beste[0]);
    if (new Date(totUur) < van) continue;
    const maan = A.Illumination(A.Body.Moon, op).phase_fraction;
    const stoort = maan > 0.35 && plekAanDeHemel(A.Body.Moon, op, kijker).hoogte > 4;
    const teZien = beste[1] * 0.55 * (stoort ? 0.45 : 1);
    const aantal = teZien < 8 ? "een stuk of vijf" : `ongeveer ${Math.round(teZien / 5) * 5}`;
    yield {
      soort: "sterren", titel: `Vallende sterren: ${naam}`, kort: "vallende sterren", op, vanaf: new Date(vanaf), tot: new Date(totUur), perUur: teZien,
      tekst: `Het best tussen ${klokTijd(new Date(vanaf))} en ${klokTijd(new Date(totUur))}. Op een donkere plek ${aantal} per uur${stoort ? ", want de maan schijnt mee" : ""}. ${weetje}`,
    };
  }
}

/** Tussen welke tijden staat de maan boven de horizon, binnen dit stuk? */
function maanTeZien(begin, eind, kijker) {
  let [a, b] = [null, null];
  for (let ms = begin; ms <= eind; ms += 3 * MIN) if (plekAanDeHemel(A.Body.Moon, new Date(ms), kijker).hoogte > 0) (a ??= ms), (b = ms);
  return a && { a: new Date(a), b: new Date(b), later: a > begin + 4 * MIN, eerder: b < eind - 4 * MIN };
}

function* verduisteringen(van, tot, kijker) {
  for (let e = A.SearchLunarEclipse(van); e.peak.date < tot; e = A.NextLunarEclipse(e.peak)) {
    const top = e.peak.date.getTime();
    const half = (e.kind === "penumbral" ? e.sd_penum : e.sd_partial) * MIN;
    const zicht = maanTeZien(top - half, top + half, kijker);
    if (!zicht) continue;
    const op = new Date(klem(top, +zicht.a, +zicht.b));
    const deel = Math.round(e.obscuration * 100);
    const soort = { penumbral: "Bijschaduw op de maan", partial: "Gedeeltelijke maansverduistering", total: "Totale maansverduistering" }[e.kind];
    let tekst = { penumbral: "Er trekt een grijze waas over de maan. Met het blote oog amper te zien.", partial: `De aarde neemt een hap van ${deel}% uit de maan.`, total: `Helemaal rood van ${klokTijd(new Date(top - e.sd_total * MIN))} tot ${klokTijd(new Date(top + e.sd_total * MIN))}.` }[e.kind];
    if (zicht.later) tekst += ` Als de maan opkomt, om ${klokTijd(zicht.a)}, is het al begonnen.`;
    if (zicht.eerder) tekst += ` Hij gaat onder om ${klokTijd(zicht.b)}, dus het eind mis je.`;
    yield { soort: "maan", titel: soort, kort: soort.toLowerCase(), op, vanaf: zicht.a, tot: zicht.b, tekst, eclips: { top, soort: e.kind, deel: e.sd_partial, heel: e.sd_total, bij: e.sd_penum }, groot: e.kind !== "penumbral" };
  }
  for (let e = A.SearchLocalSolarEclipse(van, kijker); e.peak.time.date < tot; e = A.NextLocalSolarEclipse(e.peak.time, kijker)) {
    const [a, top, b] = [e.partial_begin, e.peak, e.partial_end];
    if (a.altitude < 0 && b.altitude < 0 && top.altitude < 0) continue;
    // Staat de zon op de top al onder? Dan het laatste moment dat je hem nog ziet
    let op = top.time.date;
    const stap = a.altitude > 0 ? -2 * MIN : 2 * MIN;
    while (zonNu(op).hoogte < 0.5 && op >= a.time.date && op <= b.time.date) op = new Date(op.getTime() + stap);
    if (op < a.time.date || op > b.time.date) continue;
    const heel = e.kind === "total";
    yield {
      soort: "zon", titel: heel ? "Totale zonsverduistering" : "Zonsverduistering", kort: "zonsverduistering", op, vanaf: a.time.date, tot: b.time.date, eclipsZon: true, groot: true,
      tekst: `Van ${klokTijd(a.time.date)} tot ${klokTijd(b.time.date)} schuift de maan voor de zon. ${top.altitude > 0 ? `Op de top is ${Math.round(e.obscuration * 100)}% bedekt.` : "De zon gaat eerder onder dan de top."} Kijk alleen met een eclipsbril.`,
    };
  }
}

function* volleManen(van, tot) {
  for (let t = A.SearchMoonPhase(180, van, 40); t && t.date < tot; t = A.SearchMoonPhase(180, t.AddDays(5), 40)) {
    const km = Math.round(A.Libration(t).dist_km);
    const dichtbij = km < 360500;
    let op = t.date;
    if (!donker(op, -4)) {
      // Overdag vol: kijk op de avond die er het dichtst bij ligt
      const avond = new Date(op);
      avond.setHours(22, 0, 0, 0);
      const ervoor = new Date(avond.getTime() - DAG);
      op = Math.abs(ervoor - t.date) < Math.abs(avond - t.date) ? ervoor : avond;
    }
    yield { soort: "maan", titel: dichtbij ? "Supermaan" : "Volle maan", kort: dichtbij ? "supermaan" : "volle maan", op, precies: t.date, dichtbij, tekst: `Precies vol om ${klokTijd(t.date)}${op !== t.date && op.toDateString() !== t.date.toDateString() ? ` op ${t.date.toLocaleDateString("nl-NL", { weekday: "long" })}` : ""}.${dichtbij ? ` Hij staat dichtbij, op ${km.toLocaleString("nl-NL")} km, en lijkt daardoor wat groter.` : ""}` };
  }
}

/** Het moment waarop twee lichamen in het donker het dichtst bij elkaar staan. */
function besteMoment(een, ander, rond, kijker) {
  let beste = null;
  for (let ms = rond - 20 * UUR; ms <= rond + 20 * UUR; ms += 20 * MIN) {
    const d = new Date(ms);
    if (!donker(d, -5)) continue;
    const p = plekAanDeHemel(een, d, kijker);
    if (p.hoogte < 6) continue;
    const q = plekAanDeHemel(ander, d, kijker);
    if (q.hoogte < 5) continue;
    const graden = uitElkaar(p, q);
    if (!beste || graden < beste.graden) beste = { op: d, graden, p, q };
  }
  return beste;
}
const buurVan = ({ p, q }) => ({ dx: (((q.richting - p.richting + 540) % 360) - 180) * Math.cos((p.hoogte * Math.PI) / 180), dy: p.hoogte - q.hoogte });

function* ontmoetingen(van, tot, kijker) {
  const lengteVan = (lichaam, d) => {
    const v = A.GeoVector(lichaam, d, false);
    return (Math.atan2(v.y, v.x) * 180) / Math.PI;
  };
  for (const [sleutel, planeet] of Object.entries(PLANETEN)) {
    if (sleutel === "Mercury") continue;
    const verschil = (ms) => {
      const d = new Date(ms);
      return ((lengteVan(A.Body.Moon, d) - lengteVan(A.Body[sleutel], d) + 540) % 360) - 180;
    };
    let vorig = verschil(+van);
    for (let ms = +van + 8 * UUR; ms < tot; ms += 8 * UUR) {
      const nu = verschil(ms);
      if (vorig < 0 && nu >= 0 && nu - vorig < 30) {
        const b = besteMoment(A.Body.Moon, A.Body[sleutel], ms - 8 * UUR * (nu / (nu - vorig)), kijker);
        if (b && b.graden < 4.2 && b.op > van)
          yield { soort: "planeet", titel: `${planeet.naam} bij de maan`, kort: `${planeet.naam} bij de maan`, op: b.op, buur: { ...buurVan(b), ...planeet }, tekst: `De heldere stip ${b.graden < 2.3 ? "vlak naast" : "in de buurt van"} de maan is ${planeet.naam}. Kijk naar het ${streek(b.p.richting)}, ze staan ${komma(b.graden)} graden uit elkaar.` };
      }
      vorig = nu;
    }
    yield null;
  }
  const sleutels = Object.keys(PLANETEN);
  for (let i = 0; i < sleutels.length; i++)
    for (let j = i + 1; j < sleutels.length; j++) {
      const [a, b] = [sleutels[i], sleutels[j]];
      const hoek = (ms) => A.AngleBetween(A.GeoVector(A.Body[a], new Date(ms), false), A.GeoVector(A.Body[b], new Date(ms), false));
      let [h1, h2] = [hoek(+van - DAG), hoek(+van)];
      for (let ms = +van + DAG; ms < tot; ms += DAG) {
        const h3 = hoek(ms);
        if (h2 < h1 && h2 <= h3 && h2 < 1.7) {
          const m = besteMoment(A.Body[a], A.Body[b], ms - DAG, kijker);
          if (m && m.graden < 1.8)
            yield { soort: "planeet", titel: `${PLANETEN[a].naam} en ${PLANETEN[b].naam} naast elkaar`, kort: `${PLANETEN[a].naam} naast ${PLANETEN[b].naam}`, op: m.op, paar: [{ dx: 0, dy: 0, ...PLANETEN[a] }, { ...buurVan(m), ...PLANETEN[b] }], tekst: `Maar ${komma(m.graden)} graden uit elkaar. Kijk naar het ${streek(m.p.richting)}, ${m.p.hoogte < 15 ? "laag boven de horizon" : "goed boven de daken"}.` };
        }
        [h1, h2] = [h2, h3];
      }
      yield null;
    }
  for (const sleutel of ["Mars", "Jupiter", "Saturn"]) {
    const d = A.SearchRelativeLongitude(A.Body[sleutel], 0, van).date;
    if (d > tot) continue;
    const nacht = new Date(d);
    nacht.setHours(24, 0, 0, 0);
    yield { soort: "planeet", titel: `${PLANETEN[sleutel].naam} op zijn helderst`, kort: `${PLANETEN[sleutel].naam} op zijn helderst`, op: nacht, paar: [{ dx: 0, dy: 0, ...PLANETEN[sleutel], maat: PLANETEN[sleutel].maat * 1.5 }], tekst: "Staat recht tegenover de zon, dus de hele nacht te zien. Midden in de nacht staat hij in het zuiden." };
  }
}

function* seizoenen(van, tot) {
  for (const jaar of [van.getFullYear(), van.getFullYear() + 1]) {
    const s = A.Seasons(jaar);
    for (const [t, titel, tekst] of [
      [s.mar_equinox, "Begin van de lente", "Dag en nacht zijn even lang."],
      [s.jun_solstice, "Langste dag", "Vanaf nu wordt het weer eerder donker."],
      [s.sep_equinox, "Begin van de herfst", "Dag en nacht zijn even lang."],
      [s.dec_solstice, "Kortste dag", "Vanaf nu wordt het weer langer licht."],
    ])
      if (t.date > van && t.date < tot) yield { soort: "zon", titel, kort: titel.toLowerCase(), op: t.date, tekst: `${tekst} Het precieze moment is ${klokTijd(t.date)}.` };
  }
}

/** De rekenbibliotheek ophalen, voor wie er los iets mee wil. */
export const laadRekenen = async () => void (A ??= await import("./sterrenkunde.js?v=2"));

/** Waar de maan en de planeten staan, voor de sterrenkijker. Pas te gebruiken na laadRekenen(). */
export function dwaallichten(d) {
  const plek = plekNu();
  const kijker = new A.Observer(plek.breedte, plek.lengte, 0);
  const maan = plekAanDeHemel(A.Body.Moon, d, kijker);
  // Hoe ver de maan echt van de zon af staat. Of hij groeit of krimpt weet de gemiddelde maanfase al
  const boog = uitElkaar(maan, plekAanDeHemel(A.Body.Sun, d, kijker)) / 360;
  return [
    { naam: "Maan", maan: true, fase: maanfase(d) < 0.5 ? boog : 1 - boog, ...maan },
    ...Object.entries(PLANETEN).map(([sleutel, planeet]) => ({ ...planeet, ...plekAanDeHemel(A.Body[sleutel], d, kijker) })),
  ];
}

/** Rekent de kalender uit, in kleine stukjes zodat het dorp gewoon blijft bewegen. */
export async function laadSterren(van = new Date()) {
  A ??= await import("./sterrenkunde.js?v=2");
  const plek = plekNu();
  const kijker = new A.Observer(plek.breedte, plek.lengte, 0);
  const begin = new Date(van.getTime() - 12 * UUR);
  const jaar = new Date(van.getTime() + 370 * DAG);
  const lijst = [];
  for (const bron of [zwermen(begin, jaar, kijker), volleManen(begin, jaar), verduisteringen(begin, new Date(van.getTime() + 3 * 365 * DAG), kijker), seizoenen(begin, jaar), ontmoetingen(begin, jaar, kijker)]) {
    let laatst = performance.now();
    for (const e of bron) {
      if (e) lijst.push(e);
      if (performance.now() - laatst > 12) {
        await pauze();
        laatst = performance.now();
      }
    }
  }
  // Een volle maan die al bij een verduistering hoort hoeft er niet nog eens bij
  const eclipsen = lijst.filter((e) => e.eclips);
  gebeurtenissen = lijst.filter((e) => !e.precies || !eclipsen.some((q) => Math.abs(q.op - e.precies) < DAG)).sort((a, b) => a.op - b.op);
  gebeurtenissen.plek = plek.naam;
  bewaard = null;
  return gebeurtenissen;
}

// ---------------------------------------------------------------------------
// Noorderlicht: dat valt niet uit te rekenen, dus dat is een echte verwachting
// ---------------------------------------------------------------------------

/** De verwachting van de NOAA voor de komende drie dagen, per drie uur. */
export async function haalNoorderlicht() {
  const antwoord = await fetch("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json");
  if (!antwoord.ok) throw new Error("Geen verwachting");
  const rijen = await antwoord.json();
  kpLijst = rijen.map((r) => ({ begin: Date.parse(`${r.time_tag}Z`), kp: Number(r.kp) })).filter((r) => Number.isFinite(r.begin) && Number.isFinite(r.kp));
  bewaard = null;
  return kpLijst;
}

/** Vanaf Kp 6 maak je in Nederland een kans, vanaf 8 staat de hele lucht in brand. */
const kansOpLicht = (ms) => klem(((kpLijst.find((r) => ms >= r.begin && ms < r.begin + 3 * UUR)?.kp ?? 0) - 5.6) / 2.6);

/** Alles wat nog komt, met de noorderlichtverwachting ertussen. */
export function kalender(van) {
  const licht = [];
  let vorige = 0;
  for (const r of kpLijst) {
    // Is het nu bezig, dan is nu het moment
    const op = new Date(klem(+van, r.begin + 1.5 * UUR, r.begin + 3 * UUR));
    if (r.kp < 5.67 || r.begin + 3 * UUR < van || !donker(op, -9) || r.begin - vorige < 10 * UUR) continue;
    vorige = r.begin;
    licht.push({ soort: "licht", titel: "Kans op noorderlicht", kort: "kans op noorderlicht", op, groot: true, tekst: `Er wordt een zonnestorm verwacht van ${komma(r.kp, 0)} op een schaal van 9. Kijk naar het noorden, weg van de straatlantaarns.` });
  }
  return [...gebeurtenissen, ...licht].filter((e) => (e.tot || e.op) > van - 20 * MIN).sort((a, b) => a.op - b.op);
}

// ---------------------------------------------------------------------------
// Wat er op dit moment in de lucht getekend moet worden
// ---------------------------------------------------------------------------

let bewaard = null;

/** Hoe de schaduw van de aarde over de maan ligt, gemeten in maanstralen. */
function schaduwOpMaan(e, ms) {
  const SCHADUW = 2.65;
  const minuut = (ms - e.top) / MIN;
  if (e.soort === "penumbral") return Math.abs(minuut) < e.bij ? { waas: 0.2 * (1 - Math.abs(minuut) / e.bij) } : null;
  const v2 = e.heel ? (4 * SCHADUW) / (e.deel ** 2 - e.heel ** 2) : 0.0327 ** 2;
  const y = Math.sqrt(Math.max(0, (SCHADUW + 1) ** 2 - v2 * e.deel ** 2));
  const x = Math.sqrt(v2) * minuut;
  const afstand = Math.hypot(x, y);
  if (afstand > SCHADUW + 1.4) return null;
  return { x: -x, y: -y, straal: SCHADUW, rood: klem((SCHADUW + 0.1 - afstand) / 1.1) };
}

/** Waar de maan voor de zon hangt, gemeten in zonnestralen. */
function hapUitZon(d) {
  const plek = plekNu();
  const kijker = new A.Observer(plek.breedte, plek.lengte, 0);
  const [zon, maan] = [plekAanDeHemel(A.Body.Sun, d, kijker), plekAanDeHemel(A.Body.Moon, d, kijker)];
  const STRAAL = 0.2665;
  const x = ((maan.richting - zon.richting) * Math.cos((zon.hoogte * Math.PI) / 180)) / STRAAL;
  const y = (zon.hoogte - maan.hoogte) / STRAAL;
  return Math.hypot(x, y) < 2.1 ? { x, y, straal: 0.5181 / 2 / STRAAL } : null;
}

export function hemelVan(datum) {
  const sleutel = Math.floor(datum / 20000);
  if (bewaard?.sleutel === sleutel) return bewaard.hemel;
  const ms = datum.getTime();
  const hemel = { perMinuut: 0.7, licht: kansOpLicht(ms) };
  for (const e of gebeurtenissen) {
    const weg = Math.abs(e.op - ms);
    if (weg > 14 * UUR) continue;
    if (e.soort === "sterren") hemel.perMinuut = Math.max(hemel.perMinuut, tussen(1.6 + e.perUur * 0.24, 1, klem((weg / UUR - 5) / 5)));
    if (e.precies && weg < 11 * UUR) (hemel.vol = true), (hemel.dichtbij = e.dichtbij);
    if (e.eclips) hemel.schaduw = schaduwOpMaan(e.eclips, ms) || hemel.schaduw;
    if (e.eclipsZon) hemel.hap = hapUitZon(datum) || hemel.hap;
    if (e.buur && weg < 7 * UUR) hemel.buur = e.buur;
    if (e.paar && weg < 7 * UUR) hemel.paar = e.paar;
  }
  bewaard = { sleutel, hemel };
  return hemel;
}
