// De krant op papier: bouwt het blad op en vouwt het open. Wordt pas geladen als je de krant voor het eerst pakt.
//
//   openKrant({ gegevens, items, naamVan, fotosVan, weerPlek, rustig, dicht })
//     items     alles wat in het dorp staat, om plaatjes van te maken
//     fotosVan  (van, tot) → belofte van foto's die in die week bij een plan zijn gezet

import { NAAM, dagTekst, maakKrant, weekVerder, zondagVan } from "./krant.js?v=7";
import { klem, maakVel, zetVel } from "./papier.js?v=4";
import * as G from "./gebouwen.js?v=10";
import { PLEKGEBOUWEN } from "./reserve.js?v=13";
import { kuikenSvg, kuikenVoor } from "../kip/tekeningen.js?v=202612230900";

const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.filter((i) => i != null && i !== ""));
  return e;
};
const isDonker = () => {
  const zelf = document.documentElement.dataset.theme;
  return zelf ? zelf === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
};

let blad = null;
let opties = null;
let zondag = null;
let terugNaar = null;

export function openKrant(nieuw) {
  opties = nieuw;
  zondag = zondagVan(Date.now());
  terugNaar = document.activeElement;
  blad?.remove();
  blad = el("section", "krant");
  blad.setAttribute("role", "dialog");
  blad.setAttribute("aria-modal", "true");
  blad.setAttribute("aria-label", NAAM);
  blad.tabIndex = -1;
  const sluit = el("button", "krant-dicht");
  sluit.type = "button";
  sluit.setAttribute("aria-label", "Krant dichtvouwen");
  sluit.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  sluit.addEventListener("click", sluitKrant);
  const rol = el("div", "krant-rol");
  rol.addEventListener("click", (e) => e.target === rol && sluitKrant()); // naast de krant getikt
  blad.append(rol, sluit);
  document.body.append(blad);
  drukAf(true);
  blad.focus({ preventScroll: true });
}

export function sluitKrant() {
  if (!blad) return;
  const weg = blad;
  blad = null;
  weg.classList.add("weg");
  setTimeout(() => weg.remove(), opties.rustig ? 0 : 260);
  terugNaar?.focus?.({ preventScroll: true });
  opties.dicht?.();
}
export const krantOpen = () => Boolean(blad);

/** Zet de krant van `zondag` op het blad. */
function drukAf(eerste) {
  const krant = maakKrant(opties.gegevens, zondag, opties.naamVan);
  const [hoofd, ...rest] = krant.stukken;
  const vel = el("article", `krant-vel${eerste ? " open" : " om"}`);

  // ---------- De kop van de krant ----------
  const datum = zondag.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const stad = el("canvas", "krant-stad");
  stad.setAttribute("aria-hidden", "true");
  vel.append(
    el("header", "krant-kop",
      el("p", "krant-regel", el("span", "", datum[0].toUpperCase() + datum.slice(1)), el("span", "", `Nr. ${krant.nummer}`)),
      el("h1", "", NAAM), stad,
      el("p", "krant-regel onder", el("span", "", `Het nieuws van ${dagTekst(krant.van, new Date(krant.van).getMonth() === new Date(krant.tot - 1).getMonth() ? { day: "numeric" } : { day: "numeric", month: "long" })} tot en met ${dagTekst(krant.tot - 1, { day: "numeric", month: "long" })}`))),
  );

  // ---------- Hoofdartikel ----------
  const voor = el("section", "hoofdstuk", el("p", "rubriek", hoofd.rubriek), el("h2", "", hoofd.kop));
  const plaat = beeldBij(hoofd, true);
  if (plaat) voor.append(plaat);
  voor.append(...inhoudVan(hoofd));
  vel.append(voor);

  // ---------- De rest ----------
  const kolommen = el("div", "kolommen");
  for (const s of rest) {
    const deel = el("section", "stuk", el("p", "rubriek", s.rubriek), el("h3", "", s.kop));
    const klein = beeldBij(s, false);
    if (klein) deel.append(klein);
    deel.append(...inhoudVan(s));
    kolommen.append(deel);
  }
  const fotoVak = el("section", "stuk fotostuk");
  fotoVak.hidden = true;
  const weerVak = el("section", "stuk weerstuk");
  weerVak.hidden = true;
  kolommen.append(fotoVak, weerVak);
  const agenda = el("section", "stuk", el("p", "rubriek", "Agenda"), el("h3", "", "Deze week"));
  if (krant.agenda.length) agenda.append(lijstVan(krant.agenda.map(([dag, wat]) => [wat, dag])));
  else agenda.append(el("p", "", "Nog helemaal leeg. Er kan dus van alles."));
  kolommen.append(agenda);
  kolommen.append(el("section", "stuk", el("p", "rubriek", "Kleine advertenties"), el("dl", "advertenties", ...krant.advertenties.map(([wat, tekst]) => el("div", "", el("dt", "", wat), el("dd", "", tekst))))));
  vel.append(kolommen);

  // ---------- Bladeren ----------
  const nieuwste = zondag >= zondagVan(Date.now());
  const knop = (tekst, stap, kan) => {
    const k = el("button", "", tekst);
    k.type = "button";
    k.disabled = !kan;
    k.addEventListener("click", () => { zondag = weekVerder(zondag, stap); drukAf(false); });
    return k;
  };
  vel.append(el("footer", "krant-voet",
    el("div", "", knop("← Vorige krant", -1, krant.heeftVorige), knop("Volgende krant →", 1, !nieuwste)),
    el("p", "", nieuwste ? `De volgende ligt er op ${dagTekst(weekVerder(zondag, 1), { weekday: "long", day: "numeric", month: "long" })}.` : "Dit is een oud nummer uit de leesmap.")));

  const rol = blad.querySelector(".krant-rol");
  rol.replaceChildren(vel);
  rol.scrollTop = 0;
  tekenStad(stad);
  for (const doek of vel.querySelectorAll("canvas[data-beeld]")) tekenPrent(doek);

  // Foto's en het weer komen van internet, die mogen later binnenvallen
  const dezelfde = () => blad && vel.isConnected;
  opties.fotosVan(krant.van, krant.tot).then((fotos) => fotos.length && dezelfde() && zetFotos(fotoVak, fotos)).catch(() => {});
  haalWeekweer(krant, opties.weerPlek).then((dagen) => dagen && dezelfde() && zetWeer(weerVak, dagen, opties.weerPlek.naam)).catch(() => {});
}

const lijstVan = (rijen) => el("ul", "krant-lijst", ...rijen.map(([wat, meer]) => el("li", "", el("span", "", wat), meer && el("em", "", meer))));

function inhoudVan(s) {
  const uit = s.tekst.map((t) => el("p", "", t));
  if (s.lijst) uit.push(lijstVan(s.lijst));
  if (s.gesprek) uit.push(el("dl", "gesprek", ...s.gesprek.map(([wie, tekst]) => el("div", "", el("dt", "", wie), el("dd", "", tekst)))));
  // Korte tegels hangen met z'n tweeën naast elkaar; blijft er een over, dan wordt die breed
  const kort = s.tegels?.filter((q) => q.tekst.length <= 90);
  const over = kort?.length % 2 ? kort.at(-1) : null;
  if (s.tegels) uit.push(el("div", "tegels", ...s.tegels.map((q) => el("figure", q === over || q.tekst.length > 90 ? "tegel lang" : "tegel", el("blockquote", "", q.tekst), el("figcaption", "", q.wie, q.bij && el("small", "", q.bij))))));
  if (s.brieven) uit.push(...s.brieven.map((b) => el("div", b.tekst ? "brief" : "brief kort", b.tekst && el("blockquote", "", b.tekst), el("p", "", b.bij))));
  if (s.link) {
    const a = el("a", "verder", s.link[1]);
    a.href = s.link[0];
    if (s.link[0] === "#loket") a.addEventListener("click", (e) => { e.preventDefault(); sluitKrant(); opties.naarLoket(); });
    uit.push(a);
  }
  return uit;
}

// ---------------------------------------------------------------------------
// Prenten: een knipsel van wat er in het dorp staat
// ---------------------------------------------------------------------------

function beeldBij(s, groot) {
  if (s.kuiken) {
    const vak = el("div", "krant-kuiken");
    vak.innerHTML = kuikenSvg(kuikenVoor(s.kuiken));
    return vak;
  }
  const items = (s.beeld || []).map((id) => opties.items.find((i) => i.id === id)).filter((i) => i?.teken);
  if (!items.length || (!groot && s.gewicht < 30)) return null;
  const doek = el("canvas", groot ? "prent groot" : "prent");
  doek.dataset.beeld = items.map((i) => i.id).join();
  doek.setAttribute("aria-hidden", "true");
  return el("figure", "krant-prent", doek, s.onder && groot && el("figcaption", "", `${s.onder}, gezien vanaf de kade`));
}

function doekKlaar(doek, hoog) {
  const breed = doek.clientWidth;
  const dpr = Math.min(3, devicePixelRatio || 1);
  doek.width = Math.round(breed * dpr);
  doek.height = Math.round(hoog * dpr);
  doek.style.height = `${hoog}px`;
  const c = doek.getContext("2d");
  c.scale(dpr, dpr);
  return [c, breed, dpr];
}

function tekenPrent(doek) {
  const items = doek.dataset.beeld.split(",").map((id) => opties.items.find((i) => i.id === id));
  const hoog = Math.round(klem(doek.clientWidth * (doek.classList.contains("groot") ? 0.62 : 0.5), 130, 420));
  const [c, breed, dpr] = doekKlaar(doek, hoog);
  const lucht = c.createLinearGradient(0, 0, 0, hoog);
  lucht.addColorStop(0, "#a9cbdc");
  lucht.addColorStop(1, "#f1ecd6");
  c.fillStyle = lucht;
  c.fillRect(0, 0, breed, hoog);
  const grond = hoog * 0.87;
  // Wolken, heuvels en de kade, uit papier geknipt
  c.shadowColor = "rgba(50,60,70,0.22)";
  c.shadowBlur = 5 * dpr;
  c.shadowOffsetY = 2 * dpr;
  c.fillStyle = "#fbf8ee";
  for (const [wx, wy, m] of [[0.14, 0.2, 1], [0.8, 0.14, 1.25]]) {
    c.beginPath();
    for (const [dx, dy, r] of [[-20, 0, 9], [-6, -5, 12], [9, -2, 10], [21, 1, 7]]) { c.moveTo(breed * wx + (dx + r) * m, hoog * wy + dy * m); c.arc(breed * wx + dx * m, hoog * wy + dy * m, r * m, 0, 7); }
    c.fill();
  }
  for (const [kleur, h, a] of [["#b9c793", 0.72, 0.03], ["#a3b67c", 0.79, -0.035]]) {
    c.fillStyle = kleur;
    c.beginPath();
    c.moveTo(0, hoog);
    c.lineTo(0, hoog * (h + a));
    c.quadraticCurveTo(breed * 0.3, hoog * (h - 0.07), breed * 0.62, hoog * (h + a * 0.4));
    c.quadraticCurveTo(breed * 0.85, hoog * (h + 0.04), breed, hoog * (h - a));
    c.lineTo(breed, hoog);
    c.fill();
  }
  c.fillStyle = "#b7a58c";
  c.fillRect(0, grond - 4, breed, hoog);
  c.shadowColor = "transparent";
  c.fillStyle = "rgba(90,74,56,0.22)";
  for (let i = 0; i < breed / 14; i++) c.fillRect((i * 37) % breed, grond + ((i * 7) % Math.max(4, hoog - grond - 3)), 9, 2.2);

  // De gebouwen zelf, zo groot als past
  const kier = 10;
  const hoogVan = (i) => (i.id.startsWith("bouw-") ? 66 : i.hoog); // boven een leeg bouwterrein is alleen lucht
  const samen = items.reduce((s, i) => s + i.breed + kier, -kier);
  const maat = Math.min((breed * 0.86) / samen, (hoog * 0.76) / Math.max(...items.map(hoogVan)), 2.6);
  let x = (breed - samen * maat) / 2;
  for (const i of items) {
    const extra = PLEKGEBOUWEN[i.info?.gebouw]?.schets;
    const vel = maakVel(i.breed, i.hoog, (p) => { i.teken(p); extra?.(p); }, { onder: i.onder ?? 6, res: maat * dpr });
    c.save();
    c.translate(x, grond + 3);
    c.scale(maat, maat);
    zetVel(c, vel, vel.basis, 0, 0);
    c.restore();
    x += (i.breed + kier) * maat;
  }
  // Een vleugje drukinkt eroverheen, en 's avonds het licht wat lager
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#f8efdc";
  c.fillRect(0, 0, breed, hoog);
  c.globalCompositeOperation = "source-over";
  if (isDonker()) {
    c.fillStyle = "rgba(14,20,44,0.3)";
    c.fillRect(0, 0, breed, hoog);
  }
}

/** Het silhouet van het dorp onder de naam van de krant. */
function tekenStad(doek) {
  const [c, breed, dpr] = doekKlaar(doek, 58);
  const kleur = getComputedStyle(doek).color;
  const huis = (zaad) => { const s = G.huisVoor(zaad); return [s.breed, G.huisHoogte(s), (p) => G.huis(p, s)]; };
  const rij = [[G.MOLEN.breed, G.MOLEN.hoog, G.molen], [130, 64, G.boerderij], huis("molenstraat"), huis("kade"), [G.KERK.breed, G.KERK.hoog, G.kerk], huis("tuinstraat"), huis("bode"), [G.HOK.breed, G.HOK.hoog, G.kippenhok], [160, 66, (p) => G.bomenrij(p, 1, "zomer")]];
  const samen = rij.reduce((s, [b]) => s + b + 6, 0);
  const maat = Math.min(breed / samen, 54 / 300);
  let x = (breed - samen * maat) / 2;
  for (const [b, h, teken] of rij) {
    const vel = maakVel(b, h, teken, { onder: 0, res: maat * dpr });
    c.save();
    c.translate(x, 57);
    c.scale(maat, maat);
    zetVel(c, vel, vel.basis, 0, 0);
    c.restore();
    x += (b + 6) * maat;
  }
  // Molenwieken
  c.save();
  c.translate((breed - samen * maat) / 2 + G.MOLEN.as[0] * maat, 57 + G.MOLEN.as[1] * maat);
  c.rotate(0.5);
  c.fillStyle = "#000";
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillRect(-0.6, 0, 1.2, 74 * maat); c.fillRect(0.4, 14 * maat, 13 * maat, 58 * maat); }
  c.restore();
  // Alles in één kleur inkt
  c.globalCompositeOperation = "source-in";
  c.fillStyle = kleur;
  c.fillRect(0, 0, breed, 58);
  c.globalCompositeOperation = "source-over";
  c.fillRect(0, 56.6, breed, 1);
}

// ---------------------------------------------------------------------------
// Foto's en het weer van vorige week
// ---------------------------------------------------------------------------

function zetFotos(vak, fotos) {
  vak.append(el("p", "rubriek", "In beeld"), el("h3", "", fotos.length === 1 ? "De foto van de week" : "De foto's van de week"));
  for (const f of fotos) {
    const img = el("img");
    img.src = f.data;
    img.alt = f.plek ? `Foto bij ${f.plek}` : "Foto";
    img.loading = "lazy";
    vak.append(el("figure", "krant-foto", img, el("figcaption", "", [f.plek, f.door && `foto: ${f.door}`].filter(Boolean).join(", "))));
  }
  vak.hidden = false;
}

const bewaardWeer = new Map();
const isoDag = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

async function haalWeekweer({ van, tot }, plek) {
  // Verder terug dan drie maanden weet Open-Meteo het hier niet meer
  if (!plek || Date.now() - van > 88 * 86400000) return null;
  const sleutel = `${plek.naam}-${van}`;
  if (!bewaardWeer.has(sleutel)) {
    const antwoord = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${plek.breedte}&longitude=${plek.lengte}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&start_date=${isoDag(van)}&end_date=${isoDag(tot - 1)}&timezone=Europe%2FAmsterdam`);
    if (!antwoord.ok) return null;
    const { daily } = await antwoord.json();
    bewaardWeer.set(sleutel, daily.time.map((dag, i) => ({ dag, code: daily.weather_code[i], max: daily.temperature_2m_max[i], min: daily.temperature_2m_min[i], nat: daily.precipitation_sum[i] || 0 })).filter((d) => d.max != null));
  }
  return bewaardWeer.get(sleutel);
}

const wolk = `<path d="M5.5 17.5h11a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.7-1.2A4.6 4.6 0 0 0 5.5 17.5Z"/>`;
const weerTeken = (code) => {
  const delen = code <= 1 ? `<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/>`
    : code <= 3 ? wolk
      : code <= 48 ? `<path d="M4 9h16M6.5 13h13M4 17h12"/>`
        : code >= 95 ? `${wolk}<path d="M12.5 13l-2.5 4h3.5l-2.5 4.5"/>`
          : (code >= 71 && code <= 77) || code === 85 || code === 86 ? `${wolk}<path d="M8 20.5v.1M12 21.5v.1M16 20.5v.1" stroke-width="2.2"/>`
            : `${wolk}<path d="M8.5 19.5l-1 2.5M12.5 19.5l-1 2.5M16.5 19.5l-1 2.5"/>`;
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${delen}</svg>`;
};

function zetWeer(vak, dagen, plaats) {
  if (!dagen.length) return;
  const graad = (n) => `${Math.round(n)}°`.replace("-", "−");
  const warmst = dagen.reduce((a, b) => (b.max > a.max ? b : a));
  const koudst = dagen.reduce((a, b) => (b.min < a.min ? b : a));
  const nat = dagen.reduce((s, d) => s + d.nat, 0);
  const naam = (d) => dagTekst(`${d.dag}T12:00`, { weekday: "long" });
  const rij = el("ol", "weekweer", ...dagen.map((d) => {
    const li = el("li", "", el("span", "", dagTekst(`${d.dag}T12:00`, { weekday: "short" })));
    li.insertAdjacentHTML("beforeend", weerTeken(d.code));
    li.append(el("b", "", graad(d.max)), el("i", "", graad(d.min)));
    return li;
  }));
  vak.append(
    el("p", "rubriek", "Het weer van vorige week"), el("h3", "", "Deze voorspelling klopt altijd"), rij,
    el("p", "", `In ${plaats} was het ${naam(warmst)} het warmst met ${graad(warmst.max)}. De koudste nacht viel op ${naam(koudst)}, met ${graad(koudst.min)}. ${nat < 0.5 ? "Er viel geen druppel." : `Er viel ${String(Math.round(nat)).replace(".", ",")} millimeter.`}`),
  );
  vak.hidden = false;
}
