// Zon, maan, weer en de kleuren die daarbij horen.

import { klem, meng, tussen } from "./papier.js?v=2";

/** Waar het weer en de zonsondergang vandaan komen. In het dorp zelf kun je ook een andere plaats kiezen. */
export const PLEKKEN = [
  { naam: "Goes", breedte: 51.504, lengte: 3.891 },
  { naam: "Kortgene", breedte: 51.556, lengte: 3.803 },
];

const GEKOZEN = "dorp-plaats";

function leesPlek() {
  try {
    const p = JSON.parse(localStorage.getItem(GEKOZEN) || "null");
    if (p?.naam && Number.isFinite(p.breedte) && Number.isFinite(p.lengte)) return p;
  } catch {}
  return PLEKKEN[0];
}
let plek = leesPlek();
export const plekNu = () => plek;

export function kiesPlek(nieuw) {
  plek = nieuw;
  try {
    localStorage.setItem(GEKOZEN, JSON.stringify(nieuw));
    localStorage.removeItem("dorp-weer");
  } catch {}
}

/** Zoekt plaatsen op naam: [{ naam, streek, breedte, lengte }]. */
export async function zoekPlek(naam) {
  const antwoord = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=5&language=nl&name=${encodeURIComponent(naam)}`);
  if (!antwoord.ok) throw new Error("Zoeken lukte niet");
  const { results = [] } = await antwoord.json();
  return results.map((r) => ({ naam: r.name, streek: [r.admin1, r.country].filter(Boolean).join(", "), breedte: r.latitude, lengte: r.longitude }));
}

const RAD = Math.PI / 180;

/** Hoe hoog staat de zon, in graden? Negatief = onder de horizon. Ook of hij opkomt of ondergaat. */
export function zonNu(datum) {
  const dag = (Date.UTC(datum.getUTCFullYear(), datum.getUTCMonth(), datum.getUTCDate()) - Date.UTC(datum.getUTCFullYear(), 0, 0)) / 86400000;
  const b = ((360 / 365) * (dag - 81)) * RAD;
  const tijdsvereffening = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const helling = 23.45 * Math.sin(b) * RAD;
  const uur = datum.getUTCHours() + datum.getUTCMinutes() / 60 + datum.getUTCSeconds() / 3600;
  const zonneuur = uur + plek.lengte / 15 + tijdsvereffening / 60;
  const hoek = (zonneuur - 12) * 15 * RAD;
  const hoogte = Math.asin(
    Math.sin(plek.breedte * RAD) * Math.sin(helling) + Math.cos(plek.breedte * RAD) * Math.cos(helling) * Math.cos(hoek),
  );
  return { hoogte: hoogte / RAD, deel: klem((zonneuur - 12) / 9 / 2 + 0.5) };
}

/** 0 = nieuwe maan, 0.5 = vol, 1 = weer nieuw. */
export const maanfase = (datum) => ((((datum.getTime() / 86400000 - 10962.76) / 29.530588853) % 1) + 1) % 1;

export function seizoenVan(datum) {
  const m = datum.getMonth();
  return m < 2 || m === 11 ? "winter" : m < 5 ? "lente" : m < 9 ? "zomer" : "herfst";
}

// ---------------------------------------------------------------------------
// Weer (Open-Meteo: gratis, zonder sleutel)
// ---------------------------------------------------------------------------

const BEWAARD = "dorp-weer";
const HOUDBAAR = 20 * 60 * 1000;

const SOORTEN = {
  helder: { wolken: 0.08, naam: "helder" },
  halfbewolkt: { wolken: 0.45, naam: "af en toe wolken" },
  bewolkt: { wolken: 0.95, naam: "bewolkt" },
  mist: { wolken: 1, mist: 1, naam: "mist" },
  motregen: { wolken: 0.9, regen: 0.3, naam: "motregen" },
  regen: { wolken: 1, regen: 0.75, naam: "regen" },
  sneeuw: { wolken: 0.9, sneeuw: 0.7, naam: "sneeuw" },
  onweer: { wolken: 1, regen: 1, onweer: 1, naam: "onweer" },
  regenboog: { wolken: 0.44, regen: 0.2, regenboog: 1, naam: "zon na een bui" },
  noorderlicht: { wolken: 0.02, noorderlicht: 1, naam: "helder, met noorderlicht" },
};

function soortVan(code) {
  if (code <= 1) return "helder";
  if (code === 2) return "halfbewolkt";
  if (code === 3) return "bewolkt";
  if (code === 45 || code === 48) return "mist";
  if (code >= 51 && code <= 57) return "motregen";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "sneeuw";
  if (code >= 95) return "onweer";
  return "regen";
}

export function maakWeer(soort, { temp = 8, wind = 4, richting = 240, sneeuwdek = 0 } = {}) {
  return { mist: 0, regen: 0, sneeuw: 0, onweer: 0, regenboog: 0, noorderlicht: 0, ...SOORTEN[soort], soort, temp, wind, richting, sneeuwdek, vorst: temp <= -3 };
}

export async function haalWeer() {
  try {
    const oud = JSON.parse(localStorage.getItem(BEWAARD) || "null");
    if (oud && Date.now() - oud.op < HOUDBAAR) return oud.weer;
  } catch {}
  const antwoord = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${plek.breedte}&longitude=${plek.lengte}` +
      "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m" +
      "&minutely_15=precipitation,sunshine_duration&past_minutely_15=3&forecast_minutely_15=1" +
      "&daily=snowfall_sum&past_days=1&forecast_days=1&wind_speed_unit=ms&timezone=Europe%2FAmsterdam",
  );
  if (!antwoord.ok) throw new Error("Geen weer");
  const { current, daily, minutely_15: kwartier } = await antwoord.json();
  let soort = soortVan(current.weather_code);
  // Schijnt de zon nu, en viel er het laatste uur regen? Dan kan er een regenboog staan
  const viel = (kwartier?.precipitation || []).some((mm) => mm >= 0.1);
  const zonnig = (kwartier?.sunshine_duration || []).slice(-2).some((s) => s > 200);
  if (viel && zonnig && current.temperature_2m > 2 && soort !== "onweer" && soort !== "mist") soort = "regenboog";
  const gevallen = (daily?.snowfall_sum || []).reduce((som, cm) => som + (cm || 0), 0);
  const weer = maakWeer(soort, {
    temp: Math.round(current.temperature_2m),
    wind: current.wind_speed_10m,
    richting: current.wind_direction_10m,
    sneeuwdek: current.temperature_2m <= 2 ? klem(gevallen / 1.5) : 0,
  });
  try {
    localStorage.setItem(BEWAARD, JSON.stringify({ op: Date.now(), weer }));
  } catch {}
  return weer;
}

export function weerZin(weer) {
  if (!weer) return "Even naar buiten kijken…";
  const hard = weer.wind >= 11 ? ", harde wind" : "";
  return `${weer.temp}°, ${weer.naam}${hard}`;
}

/** Voor als je zelf aan het weer draait. */
export const WEERKEUZES = {
  helder: ["Zon", { temp: 21, wind: 3, richting: 200 }],
  halfbewolkt: ["Wolken", { temp: 14, wind: 5, richting: 240 }],
  regen: ["Regen", { temp: 9, wind: 9, richting: 230 }],
  sneeuw: ["Sneeuw", { temp: -4, wind: 3, richting: 60, sneeuwdek: 1 }],
  mist: ["Mist", { temp: 4, wind: 1, richting: 100 }],
  onweer: ["Onweer", { temp: 18, wind: 12, richting: 220 }],
  regenboog: ["Regenboog", { temp: 13, wind: 5, richting: 240 }],
  noorderlicht: ["Noorderlicht", { temp: 1, wind: 2, richting: 30 }],
};

/** Een regenboog heeft een lage zon nodig, noorderlicht een donkere lucht. Geeft het beste uur, of null als het al goed is. */
export function uurVoor(soort, datum) {
  const past = { regenboog: (h) => h > 3 && h < 30, noorderlicht: (h) => h < -9 }[soort];
  if (!past || past(zonNu(datum).hoogte)) return null;
  for (const uur of soort === "regenboog" ? [15, 16, 17, 18, 19, 14, 13] : [23, 24, 1]) {
    const d = new Date(datum);
    d.setHours(uur, 0, 0, 0);
    if (past(zonNu(d).hoogte)) return uur % 24;
  }
  return null;
}
const GEWOON = [5, 6, 9, 13, 17, 20, 22, 22, 19, 14, 9, 6]; // hoe warm het overdag ongeveer is, per maand

export function gekozenWeer(soort, datum = new Date()) {
  const keuze = WEERKEUZES[soort][1];
  // Bij zon of wolken past de temperatuur bij de maand en het uur
  const temp = soort === "helder" || soort === "halfbewolkt" ? GEWOON[datum.getMonth()] - (zonNu(datum).hoogte < 0 ? 4 : 0) : keuze.temp;
  return maakWeer(soort, { ...keuze, temp });
}

// ---------------------------------------------------------------------------
// Kleuren bij de stand van de zon
// ---------------------------------------------------------------------------

// zonshoogte, lucht boven, midden, bij de horizon
const LUCHTEN = [
  [-14, "#0c1433", "#172452", "#2b3768"],
  [-7, "#17214f", "#37447c", "#7c6c93"],
  [-3, "#2f4583", "#8f7a9e", "#ec9f80"],
  [1.5, "#4c78b0", "#d9ac9f", "#fbc88f"],
  [7, "#5f9bcb", "#a9cddc", "#f4e0bd"],
  [22, "#4e94cf", "#8fc2e2", "#dcedec"],
];

/** Alles wat de tekening moet weten over het licht van dit moment. */
export function stemming(zon, weer) {
  const h = zon.hoogte;
  let i = LUCHTEN.findIndex(([grens]) => h < grens);
  if (i < 0) i = LUCHTEN.length;
  const a = LUCHTEN[Math.max(0, i - 1)];
  const b = LUCHTEN[Math.min(LUCHTEN.length - 1, i)];
  const t = a === b ? 0 : (h - a[0]) / (b[0] - a[0]);
  let [boven, midden, onder] = [1, 2, 3].map((n) => meng(a[n], b[n], t));

  const dag = klem((h + 7) / 14); // 0 = nacht, 1 = dag
  const nacht = klem((1 - h) / 9); // hoeveel lampen er branden
  const gouden = klem(1 - Math.abs(h - 1) / 7);

  // Bewolkt: alles grijzer, en minder verschil tussen boven en onder
  const dicht = klem((weer.wolken - 0.45) / 0.55);
  const zwaar = klem(weer.regen * 0.7 + weer.onweer * 0.5); // hoe dreigend de lucht is
  const grijs = meng("#1b2442", weer.sneeuw ? "#cfd6df" : meng("#b4bec6", "#75818f", zwaar), dag);
  boven = meng(boven, meng(grijs, "#5f6f80", 0.3 * dag), dicht * 0.92);
  midden = meng(midden, grijs, dicht * 0.9);
  onder = meng(onder, meng(grijs, "#ffffff", 0.18 * dag), dicht * 0.82);

  const goud = gouden * (1 - dicht * 0.8);
  const land = [
    ["#0a1030", tussen(0.36, 0, dag)],
    ["#22347a", tussen(0.36, 0, klem(dag * 1.15))],
    ["#ff9a5a", goud * 0.16],
    ["#7f8ea2", dicht * dag * (0.13 + zwaar * 0.12)],
  ].filter(([, sterkte]) => sterkte > 0.01);

  return {
    boven,
    midden,
    onder,
    land,
    nacht,
    dag,
    goud,
    dicht,
    waas: meng(midden, onder, 0.65),
    wolk: meng(meng("#33406e", meng(dicht > 0.5 ? "#dbe1e7" : "#ffffff", "#8d98a6", zwaar), klem(dag * 1.1)), "#f7b58c", goud * 0.45),
    wolkOnder: meng(meng("#222d58", dicht > 0.5 ? "#a9b5c0" : "#d3dfe9", klem(dag * 1.1)), "#d98a86", goud * 0.4),
    water: meng(meng("#0b1534", "#2f6276", dag), midden, 0.34),
  };
}
