// Opdrachten: een kastje waar iets misgaat. Jij vijlt de schijven tot het klopt.
//
// Er wordt niet gekeken of je een lijntje natekent, maar of er gebeurt wat er moet gebeuren. Daarvoor rekent kast.js een
// hele ronde uit: voor elke graad waar elk figuur staat. Een regel is { tekst, mis(R) }: mis geeft null als het goed is, en
// anders { f, d, zegt }: op welke stand van de as het misgaat, bij welk deel, en wat er dan te zeggen valt.
//
// `voorbeeld` zijn schijven die werken: voor de potloodlijn bij de tweede tip, en voor de test die alle opdrachten naloopt.
// Een opdracht erbij? Zet hem in de lijst, geef hem een voorbeeld, en draai de test.

import { VORMEN, baan, hout, klemt, maakNok, ronde, trappen, verzet } from "./nok.js?v=1";

const h = (R, d, f) => R[((f % 360) + 360) % 360][d].h;
const gem = (R, d, f) => { const a = h(R, d, f); return a.reduce((s, x) => s + x, 0) / (a.length || 1); };
const alle = (R, d) => R.map((_, f) => gem(R, d, f));
const uiterste = (rij, welke) => rij.reduce((b, x, i) => (welke(x, rij[b]) ? i : b), 0);
const top = (rij) => uiterste(rij, (a, b) => a > b);
const dal = (rij) => uiterste(rij, (a, b) => a < b);
const wijd = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const na = (a, b) => (b - a + 360) % 360; // zoveel graden na a komt b

/** Figuur `d` komt minstens zoveel mm op en neer. */
const slag = (d, mm, tekst, wie = "Hij") => ({ tekst, mis: (R) => { const r = alle(R, d); const verschil = r[top(r)] - r[dal(r)]; const nu = Math.floor(verschil); return verschil >= mm ? null : { f: top(r), d, zegt: verschil < 2 ? `${wie} blijft waar ${wie.toLowerCase()} is.` : `${wie} komt nu ${nu} mm omhoog. Nog ${mm - nu} te gaan.` }; } });
/** Tel hoe vaak iets per ronde van hoog naar laag gaat. */
const klappen = (rij, hoog, laag) => {
  const uit = [];
  let boven = false;
  for (let f = 0; f < 720; f++) { const x = rij[f % 360]; if (x > hoog) boven = true; else if (x < laag && boven) { boven = false; if (f >= 360) uit.push(f - 360); } }
  return uit;
};

export const OPDRACHTEN = [
  {
    id: "opstaan", naam: "Opstaan", wissel: { slaapkip: "kip" }, doek: "wei", rand: "gras", verf: "rood",
    vraag: "De kip wil niet opstaan. Tik op haar schijf en trek er een bult aan. De bult duwt de stok omhoog, en de stok de kip.",
    delen: [{ figuur: "slaapkip", beweger: "stok", plek: 2, nokken: [ronde(18)] }, { figuur: "boom", beweger: "vast", plek: 4, laag: -1 }],
    regels: [slag(0, 15, "De kip komt minstens 15 mm omhoog", "Ze")],
    tip: "Zet je vinger op de rand en trek naar buiten.", klaar: "Ze is wakker. Blij is ze niet.",
    voorbeeld: [trappen([[0, 4], [150, 25, 70], [250, 4, 70]])],
  },
  {
    id: "klok", naam: "Twee uur", doek: "nacht", rand: "muur", verf: "blauw",
    vraag: "Het is twee uur, dus de hamer hoort twee keer te slaan. Nu slaat hij één keer.",
    delen: [{ figuur: "bel", beweger: "vast", plek: 2, dx: 14, hoog: 12, laag: -1 }, { figuur: "hamer", beweger: "spijker", plek: 1, kant: 1, hoog: 40, dx: 0, rust: 8, nokken: [trappen([[0, 2], [60, 26, 90], [200, 2, 12]])] }],
    regels: [{ tekst: "De hamer slaat precies twee keer per ronde", mis: (R) => { const n = klappen(alle(R, 1), 17, 7); return n.length === 2 ? null : { f: n[0] ?? 0, d: 1, zegt: n.length === 0 ? "Geen slag. Hij moet eerst hoog en dan laag." : n.length === 1 ? "Eén slag. Zo komt iedereen een uur te laat." : `${n.length} slagen. Zo laat is het nog niet.` }; } }],
    tip: "Met de knop Twee keer zet je dezelfde vorm twee keer op één ronde.", klaar: "Twee uur. Bijna tijd voor een tosti.",
    voorbeeld: [maakNok((g) => { const x = g % 180; return x < 105 ? 16 + 24 * (x / 105) ** 1.1 : x < 122 ? 40 - 24 * ((x - 105) / 17) : 16; })],
  },
  {
    id: "bukken", naam: "Bukken", doek: "wei", rand: "gras", verf: "groen",
    vraag: "Max wil de vogel zien, maar niet voelen. Laat hem bukken als die vlak voor hem langs scheert.",
    delen: [{ figuur: "vogel", beweger: "draai", plek: 1, arm: 76, hoog: 40 }, { figuur: "max", beweger: "stok", plek: 2, nokken: [ronde(40)] }, { figuur: "boom", beweger: "vast", plek: 4, laag: -1 }],
    regels: [
      { tekst: "Max zit laag als de vogel langskomt", mis: (R) => { const mis = []; for (let f = 12; f <= 48; f += 2) if (gem(R, 1, f) > 9) mis.push(f); if (!mis.length) return null; const [laat, vroeg] = [mis[0] === 12, mis.at(-1) === 48]; return { f: mis[0], d: 1, zegt: `Vogel tegen kat. ${laat && vroeg ? "Hij moet dieper bukken." : laat ? "Hij bukt te laat." : vroeg ? "Hij komt te vroeg weer omhoog." : "Hij kijkt halverwege toch even."}` }; } },
      { tekst: "Daarna zit hij een hele tijd rechtop", mis: (R) => { const n = alle(R, 1).filter((x) => x > 20).length; return n >= 120 ? null : { f: 200, d: 1, zegt: "Hij blijft maar beneden zitten. Zo ziet hij niks." }; } },
    ],
    tip: "Draai rustig tot de vogel voor Max hangt. De plek die dan onder het wieltje zit, moet een kuil worden.", klaar: "Niets aan de hand. Hij keek toevallig even naar beneden.",
    voorbeeld: [trappen([[60, 26, 85], [300, 3, 50]])],
  },
  {
    id: "golf", naam: "Eén golf", doek: "zee", rand: "golven", verf: "blauw",
    vraag: "Drie eenden op één golf. De eerste doet het goed. De golf hoort daarna onder de tweede door te gaan, en dan onder de derde.",
    delen: [{ figuur: "eend", beweger: "stok", plek: 1, vast: true, dx: -12, nokken: [VORMEN.ei] }, { figuur: "eend", beweger: "stok", plek: 2, nokken: [ronde()] }, { figuur: "eend", beweger: "stok", plek: 3, dx: 12, nokken: [ronde()] }],
    regels: [
      slag(1, 18, "De tweede eend deint mee"), slag(2, 18, "De derde eend ook"),
      { tekst: "Ze komen netjes na elkaar omhoog", mis: (R) => { for (const d of [1, 2]) { const r = alle(R, d); if (r[top(r)] - r[dal(r)] < 6) return { f: 0, d, zegt: d === 1 ? "De tweede eend ligt stil." : "De derde eend ligt stil." }; } const [a, b, c] = [0, 1, 2].map((d) => top(alle(R, d))); const [x, y] = [na(a, b), na(b, c)]; if (x < 60 || x > 150) return { f: b, d: 1, zegt: x < 60 || x > 330 ? "De tweede gaat tegelijk met de eerste omhoog. Dat is geen golf, dat is gymles." : "De tweede is te laat. De golf is al voorbij." }; return y >= 60 && y <= 150 ? null : { f: c, d: 2, zegt: "De derde eend zit op een andere golf." }; } },
    ],
    tip: "Neem de vorm van de gele schijf over en tik op Verzet tot hij een derde ronde gedraaid is. Bij de derde eend twee keer zo ver.", klaar: "Ze kijken alsof het vanzelf ging.",
    voorbeeld: [verzet(VORMEN.ei, 110), verzet(VORMEN.ei, 225)],
  },
  {
    id: "kiekeboe", naam: "Kiekeboe", doek: "gracht", rand: "muur", verf: "roze",
    vraag: "Mila mag alleen over het muurtje kijken als de hond de andere kant op kijkt.",
    delen: [{ figuur: "mila", beweger: "stok", plek: 1, hoog: -24, nokken: [VORMEN.ei] }, { figuur: "hond", beweger: "draai", plek: 3, begin: 150, hoog: 12 }],
    regels: [
      { tekst: "De hond ziet haar niet", mis: (R) => { const f = R.findIndex((q, i) => q[1].sx < -0.05 && gem(R, 0, i) > 11); return f < 0 ? null : { f, d: 0, zegt: "Gezien. Nu begint het blaffen." }; } },
      { tekst: "Ze kijkt lang genoeg over de rand", mis: (R) => { const n = alle(R, 0).filter((x) => x > 21).length; return n >= 75 ? null : { f: top(alle(R, 0)), d: 0, zegt: "Een half oor. Dat telt niet als kijken." }; } },
    ],
    tip: "Draai tot de hond zich omdraait. Daar begint de bult.", klaar: "Hij weet dat er iets was. Hij weet alleen niet wat.",
    voorbeeld: [trappen([[0, 2], [125, 27, 80], [262, 2, 38]])],
  },
  {
    id: "koffie", naam: "Niet knoeien", zelfDoen: true, doek: "keuken", rand: "toonbank", verf: "oker",
    vraag: "De koffie staat op twee stokken. Gaat de ene hoger dan de andere, dan hangt hij scheef. Til hem op zonder te morsen.",
    delen: [{ figuur: "koffie", beweger: "twee", plek: 1, hoog: 6, nokken: [trappen([[0, 3], [90, 24, 70], [230, 3, 70]]), ronde(20)] }, { figuur: "cactus", beweger: "vast", plek: 4, laag: -1, hoog: 8 }],
    regels: [
      { tekst: "Er gaat niks overheen", mis: (R) => { const r = R.map((q) => Math.abs(q[0].hoek)); const f = top(r); return r[f] <= 8 ? null : { f, d: 0, zegt: "Koffie op de toonbank. Alweer." }; } },
      slag(0, 14, "De beker gaat minstens 14 mm omhoog"),
    ],
    tip: "Twee dezelfde schijven, dan blijft hij recht. Je mag de moeilijke ook rond vijlen en samen opnieuw beginnen.", klaar: "Geen druppel. Je mag solliciteren.",
    voorbeeld: [trappen([[0, 3], [90, 24, 70], [230, 3, 70]]), trappen([[0, 3], [90, 24, 70], [230, 3, 70]])],
  },
  {
    id: "tosti", naam: "Ping", doek: "keuken", rand: "toonbank", verf: "rood",
    vraag: "Een tosti hoort eruit te springen. Hier werkt het andersom: zakt de stok, dan gaat de tosti omhoog. En zakken mag zo snel als je wilt.",
    delen: [{ figuur: "tosti", beweger: "wip", plek: 1, kant: 1, hoog: 10, nokken: [ronde(24)] }, { figuur: "rooster", beweger: "vast", plek: 2, laag: 1, hoog: 10 }, { figuur: "koffie", beweger: "vast", plek: 4, hoog: 10 }],
    regels: [
      { tekst: "De tosti schiet omhoog", mis: (R) => { const r = R.map((q) => -q[0].y); const snel = r.map((x, f) => r[(f + 22) % 360] - x); const f = top(snel); return snel[f] >= 18 ? null : { f, d: 0, zegt: snel[f] < 3 ? "Er gebeurt niks. Koude tosti." : "Hij komt wel omhoog, maar meer zoals een lift." }; } },
      { tekst: "Daarna blijft hij even staan", mis: (R) => { const r = R.map((q) => -q[0].y - 10); const n = r.filter((x) => x > 20).length; return n >= 70 ? null : { f: top(r), d: 0, zegt: r[top(r)] - r[dal(r)] < 3 ? "Eerst moet hij omhoog." : "Hij is alweer weg voor je hem kunt pakken." }; } },
    ],
    tip: "Omlaag mag de schijf zo steil als je wilt. Ga met de klok mee langs de rand: eerst een hoog stuk, en dan ineens laag.", klaar: "Ping. Zonder ping, maar toch.",
    voorbeeld: [trappen([[0, 28], [150, 2, 6], [270, 28, 85]])],
  },
  {
    id: "slagboom", naam: "De slagboom", doek: "gracht", rand: "straat", verf: "zwart",
    vraag: "De 924 rijdt rondjes. Als hij voorlangs komt, moet de slagboom open zijn. Laat hem daarna weer zakken, anders rijdt iedereen erdoor.",
    delen: [{ figuur: "slagboom", beweger: "spijker", plek: 1, kant: 1, dx: 0, hoog: 20, rust: -22, nokken: [ronde(16)] }, { figuur: "auto", beweger: "draai", plek: 2, arm: 82, begin: 180, laag: 0, hoog: 10 }],
    regels: [
      { tekst: "De slagboom is open als de auto langskomt", mis: (R) => { for (let f = 0; f < 360; f += 2) if (R[f][1].diep > 0.25 && gem(R, 0, f) < 20) return { f, d: 0, zegt: "Kras in de lak. Dat wordt poetsen." }; return null; } },
      { tekst: "Een kwart van de tijd is hij dicht", mis: (R) => { const r = alle(R, 0); const n = r.filter((x) => x < 6).length; return n >= 80 ? null : { f: dal(r), d: 0, zegt: "Hij staat steeds open. Dan heb je geen slagboom maar een vlaggenstok." }; } },
    ],
    tip: "De auto is lang voorlangs. De bult moet dus breed zijn: bijna een halve ronde.", klaar: "Geen kras. Zelfs de slagboom kijkt opgelucht.",
    voorbeeld: [trappen([[0, 2], [22, 28, 85], [262, 2, 34]])],
  },
  {
    id: "restje", naam: "Restje hout", doek: "garage", rand: "toonbank", verf: "groen",
    vraag: "Er is nog één klein plankje. De schijf mag dus niet groot zijn, maar de monteur moet wel ver genoeg omhoog om uit het raam te kunnen kijken.",
    delen: [{ figuur: "monteur", beweger: "stok", plek: 3, dx: 14, nokken: [ronde(24)] }],
    regels: [slag(0, 17, "De monteur komt minstens 17 mm omhoog"), { tekst: "De schijf past op het plankje (11 cm²)", hout: 11, mis: (R, kast) => { const n = hout(kast.delen[0].nokken[0]); return n <= 11 ? null : { zegt: `Deze schijf is ${Math.ceil(n)} cm². Zoveel hout is er niet.` }; } }],
    tip: "Alles wat geen bult is, mag eraf. Zo klein als het kan.", klaar: "Hij kan net naar buiten kijken. Er is niks te zien.",
    voorbeeld: [trappen([[0, 0.5], [130, 20, 46], [180, 0.5, 46]])],
  },
  {
    id: "maan", naam: "Huilen", doek: "nacht", rand: "gras", verf: "blauw",
    vraag: "De hond huilt naar de maan. Dat is de afspraak. Maar hij doet het nu ook als de maan laag staat.",
    delen: [{ figuur: "maan", beweger: "stok", plek: 3, dx: 14, vast: true, hoog: -14, laag: -1, nokken: [trappen([[0, 1], [110, 29, 60], [250, 1, 60]])] }, { figuur: "hond", beweger: "spijker", plek: 1, dx: -6, kant: 1, rust: -12, hoog: 8, nokken: [VORMEN.drie] }],
    regels: [
      { tekst: "Hij huilt alleen als de maan hoog staat", mis: (R) => { const f = R.findIndex((_, i) => gem(R, 1, i) > 17 && gem(R, 0, i) < 14); return f < 0 ? null : { f, d: 1, zegt: "Hij huilt al voor er iets te huilen valt." }; } },
      { tekst: "Eén keer, en lang", mis: (R) => { const r = alle(R, 1); const n = r.filter((x) => x > 21).length; return n >= 60 && klappen(r, 21, 12).length === 1 ? null : { f: top(r), d: 1, zegt: n < 60 ? "Dat is kuchen, geen huilen." : "Eén keer is genoeg. De buren slapen." }; } },
    ],
    tip: "De grijze schijf van de maan zit vast. Kijk bij welke stand hij hoog staat en geef de hond daar zijn bult.", klaar: "Prachtig. De hele straat is wakker.",
    voorbeeld: [trappen([[0, 4], [135, 27, 50], [235, 4, 50]])],
  },
  {
    id: "wekker", naam: "Te vroeg", doek: "wei", rand: "hek", verf: "oker",
    vraag: "De haan hoort de zon wakker te maken, niet andersom. Eerst kraait hij, dan komt de zon op, en daarna houdt hij zijn snavel.",
    delen: [{ figuur: "zon", beweger: "stok", plek: 1, laag: -1, hoog: -26, nokken: [ronde(16)] }, { figuur: "haan", beweger: "spijker", plek: 3, kant: 1, rust: -8, hoog: 10, nokken: [ronde(18)] }],
    regels: [
      { tekst: "De zon komt op en blijft een halve dag", mis: (R) => { const n = alle(R, 0).filter((x) => x > 20).length; return n >= 130 && n < 300 ? null : { f: top(alle(R, 0)), d: 0, zegt: n >= 300 ? "De zon gaat niet meer onder. Handig, maar niet de bedoeling." : "Een korte dag. Het lijkt wel december." }; } },
      { tekst: "De haan kraait net voor zonsopkomst", mis: (R) => { const [z, k] = [alle(R, 0), alle(R, 1)]; const op = z.findIndex((x, i) => x > 14 && z[(i + 359) % 360] <= 14); const f = top(k); if (k[f] < 19) return { f, d: 1, zegt: "Hij schraapt alleen zijn keel." }; const v = na(f, op); return op >= 0 && v >= 8 && v <= 95 ? null : { f, d: 1, zegt: v > 180 ? "De zon was er al. Daar heb je geen haan voor nodig." : "Dit is veel te vroeg. Ga slapen, haan." }; } },
      { tekst: "Overdag is hij stil", mis: (R) => { const f = R.findIndex((_, i) => gem(R, 0, i) > 22 && gem(R, 1, i) > 13); return f < 0 ? null : { f, d: 1, zegt: "Hij gaat maar door. Iemand moet er iets van zeggen." }; } },
    ],
    tip: "Doe eerst de zon: een brede bult. Kijk dan bij welke stand hij net opkomt, en geef de haan vlak daarvoor een smalle.", klaar: "De zon komt op. De haan denkt dat hij het was.",
    voorbeeld: [trappen([[0, 2], [150, 28, 65], [330, 2, 50]]), trappen([[0, 3], [85, 27, 45], [140, 3, 40]])],
  },
  {
    id: "terug", naam: "Verkeerde kant op", doek: "keuken", rand: "toonbank", verf: "roze",
    vraag: "De zwengel kan ook achteruit, maar dan klemt deze schijf. Zorg dat de muis beide kanten op werkt.",
    delen: [{ figuur: "kaas", beweger: "vast", plek: 3, laag: 1, hoog: 10 }, { figuur: "muis", beweger: "stok", plek: 2, hoog: 4, nokken: [VORMEN.slak] }],
    beide: true,
    regels: [slag(1, 20, "De muis komt minstens 20 mm omhoog"), { tekst: "Hij klemt niet, welke kant je ook op draait", mis: (R, kast, terug) => (terug ? null : { f: klemt(baan(kast.delen[1].nokken[0]), -1)[0] ?? 0, d: 1, zegt: "Achteruit loopt hij vast op die steile kant." }) }],
    tip: "Steil omlaag wordt achteruit steil omhoog. Maak beide kanten van de bult schuin.", klaar: "Hij kan nu ook achteruit bij de kaas vandaan. Dat doet hij niet.",
    voorbeeld: [VORMEN.ei],
  },
  {
    id: "mis", naam: "Net te laat", doek: "keuken", rand: "toonbank", verf: "zwart",
    vraag: "Muis en poot staan nu gewoon naast elkaar. Laat de muis ineens wegduiken, en de poot vlak daarna komen. Net te laat, elke keer weer.",
    delen: [{ figuur: "muis", beweger: "stok", plek: 2, hoog: -12, nokken: [ronde(28)] }, { figuur: "poot", beweger: "stok", plek: 3, dx: -20, hoog: -36, laag: 1, nokken: [ronde(36)] }, { figuur: "kaas", beweger: "vast", plek: 0, dx: 12, hoog: 10 }],
    regels: [
      { tekst: "Muis en poot zijn nooit tegelijk boven", mis: (R) => { const f = R.findIndex((_, i) => gem(R, 0, i) > 12 && gem(R, 1, i) > 12); return f < 0 ? null : { f, d: 0, zegt: "Hebbes. Dat was niet de bedoeling." }; } },
      { tekst: "De poot komt vlak nadat de muis weg is", mis: (R) => { const [m, p] = [klappen(alle(R, 0), 20, 9), alle(R, 1)]; if (!m.length) return { f: 0, d: 0, zegt: "De muis komt niet boven en weer weg." }; const op = p.findIndex((x, i) => x > 15 && p[(i + 359) % 360] <= 15); if (op < 0) return { f: 0, d: 1, zegt: "De poot doet niet mee." }; const v = Math.min(...m.map((x) => na(x, op))); return v <= 50 ? null : { f: op, d: 1, zegt: "Veel te laat. Zo grappig is dat niet." }; } },
      slag(1, 20, "De poot komt minstens 20 mm omhoog"),
    ],
    tip: "Laat de muis steil zakken, dat mag. De bult van de poot begint waar die van de muis ophoudt.", klaar: "De poot probeert het al veertig jaar. Nog nooit raak.",
    voorbeeld: [trappen([[0, 28, 85], [150, 2, 14]]), trappen([[0, 2], [150, 28, 80], [262, 2, 40]])],
  },
  {
    id: "schaduw", naam: "De schaduw", doek: "gordijn", rand: "niks", verf: "zwart",
    vraag: "Achter het spook hangt een schaduw die iets anders doet. Laat het spook precies meebewegen.",
    schaduw: { deel: 0, nokken: [maakNok((g) => 28 + 11 * Math.sin(((g * Math.PI) / 180) * 2 - 0.9))] },
    delen: [{ figuur: "spook", beweger: "stok", plek: 2, hoog: 10, nokken: [ronde(28)] }],
    regels: [{ tekst: "Spook en schaduw bewegen gelijk", mis: (R, kast, terug, S) => { const v = R.map((_, f) => gem(R, 0, f) - S[f][0].h[0]); const n = v.filter((x) => Math.abs(x) > 6).length; const f = top(v.map(Math.abs)); return n <= 30 ? null : { f, d: 0, zegt: `${n > 200 ? "Ze kennen elkaar nog niet." : "Bijna."} Hier zit het spook te ${v[f] > 0 ? "hoog" : "laag"}.` }; } }],
    tip: "De schaduw komt twee keer per ronde omhoog. Maak dus één bult met een kuil ernaast en tik op Twee keer. Daarna hoef je alleen nog te verzetten.", klaar: "Nu is niet meer te zien wie wie nadoet.",
    voorbeeld: [maakNok((g) => 28 + 11 * Math.sin(((g * Math.PI) / 180) * 2 - 0.9))],
  },
  {
    id: "motor", naam: "Onder de motorkap", doek: "garage", rand: "straat", verf: "rood",
    vraag: "De monteur duikt achter de 924. Pas als hij weg is, komt er rook. En als de rook weg is, komt hij weer boven alsof er niks gebeurd is.",
    delen: [{ figuur: "rook", beweger: "stok", plek: 3, hoog: -27, dx: -8, nokken: [VORMEN.ei] }, { figuur: "monteur", beweger: "stok", plek: 2, hoog: -13, dx: -12, nokken: [ronde(38)] }, { figuur: "auto", beweger: "vast", plek: 2, laag: 1, hoog: 9 }],
    regels: [
      { tekst: "Rook komt er alleen als de monteur weg is", mis: (R) => { const f = R.findIndex((_, i) => gem(R, 0, i) > 13 && gem(R, 1, i) > 11); return f < 0 ? null : { f, d: 1, zegt: "Hij staat midden in de rook. Dat geeft vragen." }; } },
      slag(0, 21, "Er komt flink wat rook"),
      { tekst: "Daarna komt de monteur weer boven", mis: (R) => { const r = alle(R, 1); return r.filter((x) => x > 21).length >= 90 ? null : { f: top(r), d: 1, zegt: "Hij blijft beneden. Zou het erg zijn?" }; } },
    ],
    tip: "Maak eerst een brede kuil voor de monteur. De bult van de rook moet daar helemaal in passen.", klaar: "\"Dat hoort zo,\" zegt hij. \"Dat is een klassieker.\"",
    voorbeeld: [trappen([[0, 2], [112, 27, 80], [208, 2, 40]]), trappen([[0, 27], [62, 3, 45], [245, 27, 85]])],
  },
  {
    id: "kipei", naam: "De kip of het ei", doek: "wei", rand: "gras", verf: "groen",
    vraag: "De kip gaat staan, het ei komt tevoorschijn, ze buigt voorover om te kijken, en dan gaat ze er weer op zitten. Drie schijven. Succes.",
    delen: [{ figuur: "ei", beweger: "stok", plek: 3, dx: -52, hoog: -14, laag: 1, nokken: [ronde(16)] }, { figuur: "kip", beweger: "twee", plek: 1, hoog: 4, nokken: [ronde(18), ronde(18)] }, { figuur: "boom", beweger: "vast", plek: 4, laag: -1 }],
    regels: [
      { tekst: "Het ei komt alleen als de kip staat", mis: (R) => { const r = alle(R, 0); const f = R.findIndex((_, i) => r[i] > 12 && gem(R, 1, i) < 13); if (f >= 0) return { f, d: 0, zegt: "Krak. Ze zat er nog op." }; return r[top(r)] >= 21 ? null : { f: top(r), d: 0, zegt: r[top(r)] > 12 ? "Dat ei mag nog iets hoger." : "Er is nog geen ei te zien." }; } },
      { tekst: "Ze buigt voorover als het ei er is", mis: (R) => { const f = R.findIndex((q, i) => q[1].hoek > 13 && gem(R, 0, i) > 18); return f >= 0 ? null : { f: top(alle(R, 0)), d: 1, zegt: "Ze heeft niks in de gaten." }; } },
      { tekst: "Daarna zit ze weer, en recht", mis: (R) => { const n = R.filter((q, i) => gem(R, 1, i) < 9 && Math.abs(q[1].hoek) < 8).length; return n >= 60 ? null : { f: dal(alle(R, 1)), d: 1, zegt: "Ze blijft staan. Zo wordt het ei nooit een kip." }; } },
    ],
    tip: "Begin met de twee schijven van de kip hetzelfde. Geef daarna de linker een iets langere bult dan de rechter: dan zakt haar kop het eerst.", klaar: "Het ei was er dus later. Weer een raadsel opgelost.",
    voorbeeld: [trappen([[0, 1], [150, 21, 45], [215, 1, 45]]), trappen([[0, 4], [80, 27, 55], [270, 4, 55]]), trappen([[0, 4], [80, 27, 55], [175, 11, 30], [270, 4, 55]])],
  },
];
