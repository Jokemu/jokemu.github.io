// Nederlandse feestdagen, en wat het dorp er die dag mee doet.
//
// `sfeer` bepaalt de versiering (zie wereld.js). Een dag zonder sfeer krijgt alleen zijn naam op het bord.

/** Eerste paasdag (rekenregel van Gauss/Meeus, klopt voor elk jaar). */
export function pasen(jaar) {
  const a = jaar % 19;
  const b = Math.floor(jaar / 100);
  const c = jaar % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const som = h + l - 7 * m + 114;
  return new Date(jaar, Math.floor(som / 31) - 1, (som % 31) + 1);
}

const plus = (datum, dagen) => new Date(datum.getFullYear(), datum.getMonth(), datum.getDate() + dagen);
/** De zoveelste (n) weekdag (0 = zondag) van een maand. */
const zoveelste = (jaar, maand, weekdag, n) => {
  const eerste = new Date(jaar, maand, 1);
  return new Date(jaar, maand, 1 + ((weekdag - eerste.getDay() + 7) % 7) + (n - 1) * 7);
};

const perJaar = new Map();

/** Alle feestdagen van een jaar, op volgorde: { datum, naam }. */
export function feestdagen(jaar) {
  if (!perJaar.has(jaar)) {
    const p = pasen(jaar);
    const koning = new Date(jaar, 3, 27);
    const dagen = [
      [new Date(jaar, 0, 1), "Nieuwjaarsdag"],
      [plus(p, -49), "Carnaval"],
      [plus(p, -2), "Goede Vrijdag"],
      [p, "Eerste paasdag"],
      [plus(p, 1), "Tweede paasdag"],
      [koning.getDay() === 0 ? plus(koning, -1) : koning, "Koningsdag"],
      [new Date(jaar, 4, 4), "Dodenherdenking"],
      [new Date(jaar, 4, 5), "Bevrijdingsdag"],
      [plus(p, 39), "Hemelvaartsdag"],
      [zoveelste(jaar, 4, 0, 2), "Moederdag"],
      [plus(p, 49), "Eerste pinksterdag"],
      [plus(p, 50), "Tweede pinksterdag"],
      [zoveelste(jaar, 5, 0, 3), "Vaderdag"],
      [new Date(jaar, 6, 1), "Keti Koti"],
      [zoveelste(jaar, 8, 2, 3), "Prinsjesdag"],
      [new Date(jaar, 9, 4), "Dierendag"],
      [new Date(jaar, 9, 31), "Halloween"],
      [new Date(jaar, 10, 11), "Sint-Maarten"],
      [new Date(jaar, 11, 5), "Pakjesavond"],
      [new Date(jaar, 11, 25), "Eerste kerstdag"],
      [new Date(jaar, 11, 26), "Tweede kerstdag"],
      [new Date(jaar, 11, 31), "Oudjaarsdag"],
    ];
    perJaar.set(jaar, dagen.map(([datum, naam]) => ({ datum, naam })).sort((a, b) => a.datum - b.datum));
  }
  return perJaar.get(jaar);
}

const zelfdeDag = (a, b) => a.toDateString() === b.toDateString();

/** Naam van de feestdag, of leeg. Vallen er twee samen, dan staan ze er allebei. */
export const feestVan = (datum) =>
  feestdagen(datum.getFullYear())
    .filter((f) => zelfdeDag(f.datum, datum))
    .map((f) => f.naam)
    .join(" en ");

/** De eerstvolgende feestdagen, vanaf morgen. */
export function komende(datum, aantal = 8) {
  const j = datum.getFullYear();
  return [...feestdagen(j), ...feestdagen(j + 1)].filter((f) => f.datum > datum).slice(0, aantal);
}

const PAK = {
  Nieuwjaarsdag: "nieuwjaar", Carnaval: "carnaval", "Eerste paasdag": "pasen", "Tweede paasdag": "pasen", Koningsdag: "koningsdag",
  Dodenherdenking: "herdenking", Bevrijdingsdag: "bevrijding", Hemelvaartsdag: "hemelvaart", Moederdag: "moederdag",
  "Eerste pinksterdag": "pinksteren", "Tweede pinksterdag": "pinksteren", Vaderdag: "vaderdag", Prinsjesdag: "prinsjesdag",
  Dierendag: "dierendag", Halloween: "halloween", "Sint-Maarten": "sintmaarten", Pakjesavond: "pakjesavond",
  "Eerste kerstdag": "net", "Tweede kerstdag": "opgetuigd", Oudjaarsdag: "oudjaar",
};
/** Vallen er twee samen, dan gaan deze voor. */
const VOOR = ["Dodenherdenking", "Koningsdag", "Bevrijdingsdag"];

/** Wat de 924 vandaag aanheeft (zie verkleed.js en kerstauto.js). Het rendier alleen op kerstavond. */
export function dakVan(datum) {
  const md = (datum.getMonth() + 1) * 100 + datum.getDate();
  if (md === 1224 && datum.getHours() >= 17) return "rendier";
  if (md === 119) return "jochem"; // de verjaardagen gaan voor
  if (md === 623) return "emma";
  const dag = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
  if (dag <= plus(pasen(dag.getFullYear()), -47) && dag >= plus(pasen(dag.getFullYear()), -49)) return "carnaval";
  const namen = feestdagen(dag.getFullYear()).filter((f) => zelfdeDag(f.datum, dag) && PAK[f.naam]).map((f) => f.naam);
  return PAK[VOOR.find((n) => namen.includes(n)) || namen[0]] || null;
}

/** Wat er deze dag in het dorp hangt en staat. */
export function sfeerVan(datum) {
  const j = datum.getFullYear();
  const md = (datum.getMonth() + 1) * 100 + datum.getDate();
  const dag = new Date(j, datum.getMonth(), datum.getDate());
  const p = pasen(j);
  const naPasen = Math.round((dag - p) / 86400000);
  const koningsdag = feestdagen(j).find((f) => f.naam === "Koningsdag").datum;
  // De Sint komt aan op de eerste zaterdag na 11 november
  const intocht = plus(new Date(j, 10, 12), (6 - new Date(j, 10, 12).getDay() + 7) % 7);
  const tussen = (van, tot) => md >= van && md <= tot;
  return {
    kerst: md >= 1206 || md <= 106,
    pakjesOnderBoom: tussen(1224, 1226),
    dak: dakVan(datum),
    oliebollen: tussen(1227, 1231),
    snippers: md === 101,
    sint: dag >= intocht && md <= 1205,
    pakjesavond: md === 1205,
    pasen: naPasen >= -7 && naPasen <= 1,
    carnaval: naPasen >= -49 && naPasen <= -47,
    koningsdag: zelfdeDag(dag, koningsdag),
    herdenking: md === 504,
    bevrijding: md === 505,
    halloween: tussen(1025, 1031),
    sintMaarten: md === 1111,
  };
}

/** Dingen die van de klok afhangen: vuurwerk rond middernacht en twee minuten stilte. */
export function momentVan(datum) {
  const md = (datum.getMonth() + 1) * 100 + datum.getDate();
  const uur = datum.getHours() + datum.getMinutes() / 60;
  let vuurwerk = 0;
  // De hele avond en nacht door, met de piek om twaalf uur: [vanaf hoe laat, hoeveel]
  const druk = (lijst) => lijst.reduce((nu, [vanaf, hoeveel]) => (uur >= vanaf ? hoeveel : nu), 0);
  if (md === 1231) vuurwerk = druk([[16.5, 0.22], [19, 0.34], [21, 0.46], [22.5, 0.6], [23.5, 0.75], [23.95, 1]]);
  if (md === 101) vuurwerk = druk([[0, 1], [0.75, 0.8], [2, 0.6], [3.5, 0.42], [5, 0.28], [6.5, 0.14], [7.75, 0]]);
  return { vuurwerk, stilte: md === 504 && datum.getHours() === 20 && datum.getMinutes() < 2 };
}
