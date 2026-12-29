// De werkplaats van het Zwengelwerk: het scherm waar je kastjes laat draaien, schijven vijlt, opdrachten oplost en zelf bouwt.
// Wordt pas geladen als je er naar binnen gaat.
//
//   openWerkplaats({ opslag, stand, rustig, dicht, begin })
//     opslag   { bewaar, gooiWeg, zetEtalage, opgelost } uit gedeeld/zwengelkastjes.js
//     stand    () => { kasten, etalage, opgelost, lukt }  wat er nu bewaard is
//     begin    id van het kastje dat als eerste op tafel staat

import { klem, toeval, tussen } from "../papier.js?v=4";
import { DOEKEN, KAST, KLEUREN, RANDEN, VERF, ZWENGEL, figuurVel, tekenKast, tekenSchijfGroot, vergeetVellen } from "./teken.js?v=3";
import { FIGUREN, figuur as figuurBij } from "./figuren.js?v=3";
import { AS, BAK, BEWEGERS, PLEKKEN, TONEEL, bezet, draai, heel, heleRonde, maakLoop, rol, vernieuw } from "./kast.js?v=1";
import { MAX, MIN, VORMEN, WIEL, glad, herhaal, hoogte, hout, klemt, mod, rand, rolbaar, ronde, teSmal, verzet, vijl } from "./nok.js?v=1";
import { KASTJES } from "./kastjes.js?v=1";
import { OPDRACHTEN } from "./opdrachten.js?v=1";
import { eigenNokken, kastVan, keur, schaduwKast } from "./keuren.js?v=1";

const RAD = Math.PI / 180;
const ROND = Math.PI * 2;
const LETTER = 'Overpass, "Helvetica Neue", Arial, sans-serif';
const MOTOR = 92; // graden per seconde als hij vanzelf draait
const KLEIN = 12; // zoveel graden rand mag het wieltje overslaan voor we er iets van zeggen
const PROEF = 125; // en bij proefdraaien, dan zit je te wachten
const KLEURNAAM = ["rode", "gele", "groene", "blauwe", "paarse"];
const BREED = 283; // zoveel mm is een kastje met zwengel
const HOOG = 283;

const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.flat().filter((i) => i != null && i !== false && i !== ""));
  return e;
};
const knop = (klas, inhoud, doe, naam = "") => {
  const k = el("button", klas);
  k.type = "button";
  if (typeof inhoud === "string" && inhoud.startsWith("<")) k.innerHTML = inhoud;
  else k.append(...[inhoud].flat().filter(Boolean));
  if (naam) k.setAttribute("aria-label", naam);
  k.addEventListener("click", doe);
  return k;
};
const lijntje = (pad, maat = 22) => `<svg width="${maat}" height="${maat}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pad}</svg>`;
const TEKEN = {
  kruis: lijntje('<path d="M5 5l14 14M19 5L5 19"/>', 18),
  speel: lijntje('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', 20),
  stop: lijntje('<path d="M8 5v14M16 5v14"/>', 20),
  terug: lijntje('<path d="M9 5L4 10l5 5"/><path d="M4 10h10a5 5 0 010 10h-3"/>'),
  glad: lijntje('<path d="M3 15c3-8 6-8 9 0s6 8 9 0"/>'),
  dubbel: lijntje('<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/>'),
  overnemen: lijntje('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>'),
  rond: lijntje('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'),
  breed: lijntje('<path d="M3 12h18M7 7l-4 5 4 5M17 7l4 5-4 5"/>'),
  smal: lijntje('<path d="M2 12h7M22 12h-7M6 8l4 4-4 4M18 8l-4 4 4 4"/>'),
  verzet: lijntje('<path d="M20 12a8 8 0 11-2.6-5.9"/><path d="M20 3v4.4h-4.4"/>'),
  plus: lijntje('<path d="M12 5v14M5 12h14"/>', 20),
  vink: lijntje('<path d="M4 13l5 5L20 6"/>', 18),
};

let blad = null;
let o = null; // wat er meegegeven is
let v = null; // alles van dit bezoek
let beeldje = 0;
let terugNaar = null;
export const werkplaatsOpen = () => Boolean(blad);

const diep = (x) => JSON.parse(JSON.stringify(x));
const alleKastjes = () => [...KASTJES.map((k) => ({ ...k, vast: true })), ...eigenKastjes()];
const eigenKastjes = () => Object.entries(o.stand().kasten).map(([id, k]) => [id, heel(k)]).filter(([, k]) => k).map(([id, k]) => ({ ...k, id }));

// ---------------------------------------------------------------------------
// Een kastje op tafel zetten
// ---------------------------------------------------------------------------

function zetOpTafel(kast, { modus = "kijk", id = null, opdracht = null, f = 0 } = {}) {
  Object.assign(v, {
    kast: diep(kast), id, modus, opdracht, kies: -1, deel: -1, gewijzigd: false, vijlOpen: false, terug: [], potlood: null, potloodNok: null, lijst: false, sleep: null, uitslag: null, onthuld: false, gedraaid: 0, tips: 0, proef: false, motor: false,
    effecten: [], melding: "", af: false, na: null, geschiedenis: {}, kiesBron: false, tril: null, teller: "",
  });
  v.loop = maakLoop(v.kast, f);
  if (opdracht?.schaduw) v.na = maakLoop(schaduwKast(opdracht), f);
  v.vuil = true;
  vulBlad();
}
function kiesKastje(id) {
  const kast = alleKastjes().find((k) => k.id === id) || KASTJES[0];
  const { vast, id: _, zin, ...rest } = kast;
  zetOpTafel(rest, { modus: vast ? "kijk" : "bouw", id: kast.id });
  v.bekend = vast ? null : JSON.stringify(o.stand().kasten[kast.id]);
  v.tabBouw = "delen";
  v.zin = zin || "";
  if (!o.rustig && vast) v.motor = true;
  vulBlad();
}
/** Gevijlde opdrachten blijven op het apparaat staan, ook als je de werkplaats dichtdoet. */
const leesWerk = () => { try { return JSON.parse(localStorage.getItem("zwengel-werk") || "{}") || {}; } catch { return {}; } };
const bewaarWerk = () => { try { localStorage.setItem("zwengel-werk", JSON.stringify(v.werk)); } catch {} };
function kiesOpdracht(i) {
  const opdracht = OPDRACHTEN[i];
  v.tab = "opdrachten";
  zetOpTafel(kastVan(opdracht, v.werk[opdracht.id]), { modus: "opdracht", opdracht, id: opdracht.id });
  v.nummer = i;
  vulBlad();
}

// ---------------------------------------------------------------------------
// Maten
// ---------------------------------------------------------------------------

function meet() {
  if (!blad || !v) return;
  v.sleep = null; // een vinger van voor het draaien van het scherm wijst nu ergens anders
  const { width: W, height: H } = blad.getBoundingClientRect();
  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const kop = v.kop.getBoundingClientRect().height;
  v.breed = W > 560 && W > H * 1.05;
  blad.classList.toggle("breed", v.breed);
  const zij = v.breed ? Math.round(Math.min(390, W * 0.48)) : 0;
  v.zij = zij;
  blad.style.setProperty("--zij", `${zij}px`);
  const ruimte = v.breed ? H - Math.min(40, H * 0.04) : H - kop - Math.max(252, H * 0.33);
  const S = Math.max(0.5, Math.min((W - zij - 8) / BREED, ruimte / HOOG, 2.6));
  Object.assign(v, { W, H, dpr, S, res: Math.max(1, Math.round(S * dpr * 4) / 4) });
  v.ox = (W - zij) / 2 - 22.5 * S;
  v.oy = (v.breed ? (H - HOOG * S) / 2 : kop) + 148 * S;
  blad.style.setProperty("--onder-kast", `${Math.round(kop + HOOG * S + 4)}px`);
  // De werkbank: waar de schijf ligt als je hem vijlt
  const top = v.oy + 15 * S;
  const bodem = v.breed ? H - 12 : H - 176;
  v.s = Math.min((bodem - top) / 101, (W - zij) / 2 / 46.5);
  v.vx = (W - zij) / 2;
  v.vy = top + ((bodem - top) - 101 * v.s) / 2 + 57 * v.s;
  v.doek.width = Math.round(W * dpr);
  v.doek.height = Math.round(H * dpr);
  v.vuil = true;
}

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

function teken(t) {
  const { c, W, H, dpr, S } = v;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, W, H);
  const uit = v.uit * v.uit * (3 - 2 * v.uit);
  const schud = v.schud > t && !o.rustig ? Math.sin(t / 13) * 2.4 * ((v.schud - t) / 260) : 0;
  c.save();
  c.translate(v.ox + schud, v.oy);
  c.scale(S, S);
  c.fillStyle = "rgba(60, 35, 20, 0.28)";
  c.beginPath(); c.ellipse(4, BAK + 22, 124, 6, 0, 0, ROND); c.fill();
  tekenKast(c, v.loop, { res: v.res, kies: v.kies, warm: v.sleep?.soort === "zwengel", na: v.na });
  tekenEffecten(c, t);
  if (v.wenk && !v.vijlOpen) tekenWenk(c, t);
  c.restore();
  if (uit > 0) tekenBank(c, uit);
}

/** De eerste keer: een pijl om de zwengel heen. Weg zodra je zelf een halve slag gedraaid hebt. */
function tekenWenk(c, t) {
  const p = o.rustig ? 0.5 : (t / 1500) % 1;
  const [x, y] = [ZWENGEL.x, AS];
  c.save();
  c.translate(x, y); c.scale(0.55, 1);
  c.lineWidth = 3.4; c.lineCap = "round"; c.strokeStyle = "rgba(255, 252, 240, 0.95)"; c.shadowColor = "rgba(50, 25, 10, 0.5)"; c.shadowBlur = 5;
  c.beginPath(); c.arc(0, 0, 50, -0.5, -0.5 - 1.6 * (0.35 + 0.65 * p), true); c.stroke();
  const a = -0.5 - 1.6 * (0.35 + 0.65 * p);
  c.translate(Math.cos(a) * 50, Math.sin(a) * 50); c.rotate(a - Math.PI / 2 + 0.12);
  c.beginPath(); c.moveTo(-9, -7); c.lineTo(1, 0); c.lineTo(-9, 7); c.stroke();
  c.restore();
}

/** De snijmat met de schijf erop, terwijl het toneel erboven gewoon doorgaat. */
function tekenBank(c, uit) {
  const { W, H, S, s } = v;
  const top = v.oy + 13 * S;
  const breed = W - v.zij;
  c.save();
  c.globalAlpha = uit;
  c.beginPath(); c.rect(0, top, breed, H - top); c.clip();
  c.fillStyle = "#2f5f55"; c.fillRect(0, top, breed, H - top);
  c.strokeStyle = "rgba(255,255,255,0.09)"; c.lineWidth = 1; c.beginPath();
  for (let x = v.vx % (5 * s); x < breed; x += 5 * s) { c.moveTo(x, top); c.lineTo(x, H); }
  for (let y = top + ((v.vy - top) % (5 * s)); y < H; y += 5 * s) { c.moveTo(0, y); c.lineTo(breed, y); }
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.2)"; c.beginPath();
  for (let x = v.vx % (20 * s); x < breed; x += 20 * s) { c.moveTo(x, top); c.lineTo(x, H); }
  for (let y = top + ((v.vy - top) % (20 * s)); y < H; y += 20 * s) { c.moveTo(0, y); c.lineTo(breed, y); }
  c.stroke();
  const schaduw = c.createLinearGradient(0, top, 0, top + 18); schaduw.addColorStop(0, "rgba(10,20,20,0.5)"); schaduw.addColorStop(1, "rgba(10,20,20,0)"); c.fillStyle = schaduw; c.fillRect(0, top, breed, 18);
  c.restore();

  const stok = v.loop.stokken[v.kies] || v.laatsteStok;
  if (!stok) return;
  v.laatsteStok = stok;
  const [x0, y0] = [v.ox + PLEKKEN[stok.plek] * S, v.oy + AS * S];
  const [x, y, maat, plat] = [tussen(x0, v.vx, uit), tussen(y0, v.vy, uit), tussen(S, s, uit), tussen(0.42, 1, uit)];
  const kleur = KLEUREN[stok.plek];
  c.save();
  c.translate(x, y);
  c.scale(maat, maat);
  // Zo groot en zo klein mag hij
  c.globalAlpha = uit;
  c.setLineDash([1.6, 2.2]); c.lineWidth = 0.45; c.strokeStyle = "rgba(255,255,255,0.5)";
  c.beginPath(); c.arc(0, 0, MAX, 0, ROND); c.stroke(); c.setLineDash([]);
  c.globalAlpha = 1;
  // Welke kant hij op draait: daar komt het wieltje straks
  c.globalAlpha = uit; c.lineWidth = 1.1; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "rgba(255,255,255,0.75)";
  c.beginPath(); c.arc(0, 0, 47.5, -118 * RAD, -146 * RAD, true); c.stroke();
  c.save(); c.translate(Math.cos(-146 * RAD) * 47.5, Math.sin(-146 * RAD) * 47.5); c.rotate(-146 * RAD - Math.PI / 2 + 0.06);
  c.beginPath(); c.moveTo(-3.2, -2.6); c.lineTo(0.4, 0); c.lineTo(-3.2, 2.6); c.stroke(); c.restore();
  c.globalAlpha = 1;
  // De stok met het wieltje, tot aan het kastje
  const hart = -(stok.h + MIN + WIEL);
  const boven = (top - y) / maat;
  if (uit > 0.5) {
    c.globalAlpha = (uit - 0.5) * 2;
    const v1 = c.createLinearGradient(-2.4, 0, 2.4, 0); v1.addColorStop(0, "#d9ab74"); v1.addColorStop(0.4, "#c69058"); v1.addColorStop(1, "#7f532d");
    c.fillStyle = v1; c.fillRect(-2.4, boven, 4.8, hart - boven);
    c.fillStyle = kleur; c.fillRect(-2.4, Math.max(boven + 1, hart - 14), 4.8, 4);
    c.globalAlpha = 1;
  }
  tekenSchijfGroot(c, stok.rand, v.loop.f, kleur, { plat, klem: uit > 0.9 ? v.rood : [], smal: uit > 0.9 && v.smal.length > KLEIN ? v.smal : [], potlood: v.potlood?.[v.kies] || null, vast: stok.vast });
  if (uit > 0.5) {
    c.globalAlpha = (uit - 0.5) * 2;
    c.save(); c.shadowColor = "rgba(10,25,20,0.45)"; c.shadowBlur = 9; c.shadowOffsetY = 4;
    c.fillStyle = "#c08a55"; c.beginPath(); c.arc(0, hart, WIEL, 0, ROND); c.fill(); c.restore();
    c.fillStyle = "#e9c795"; c.beginPath(); c.arc(0, hart, WIEL - 1.1, 0, ROND); c.fill();
    c.fillStyle = "#9a6b3f"; c.fillRect(-1.5, hart - 8.4, 3, 9); c.fillStyle = "#d5d8de"; c.beginPath(); c.arc(0, hart, 1.3, 0, ROND); c.fill();
    c.globalAlpha = 1;
  }
  // Krullen die van de vijl vallen
  for (const k of v.krullen) { c.save(); c.translate(k.x, k.y); c.rotate(k.r); c.globalAlpha = klem(k.leef * 2); c.strokeStyle = "#ecd2a6"; c.lineWidth = 0.7; c.beginPath(); c.arc(0, 0, k.m, 0, 4.2); c.stroke(); c.restore(); }
  c.restore();
}

function tekenEffecten(c, t) {
  for (const e of v.effecten) {
    const p = (t - e.t0) / e.duur;
    if (p < 0 || p > 1) continue;
    c.save();
    c.translate(e.x, e.y);
    if (e.soort === "plof") {
      c.globalAlpha = (1 - p) * 0.75; c.fillStyle = "#fff8e8";
      for (const k of [-1, 1]) for (const j of [0, 1]) { c.beginPath(); c.arc(k * (5 + p * (9 + j * 5)) * e.hard, -p * (2 + j * 4), (2.4 - j) * (1 - p * 0.5) * (0.6 + e.hard * 0.6), 0, ROND); c.fill(); }
    } else if (e.soort === "ster") {
      const m = o.rustig ? 1 : 0.6 + 0.55 * Math.sin(Math.min(1, p * 5) * Math.PI * 0.62);
      c.globalAlpha = p > 0.75 ? (1 - p) * 4 : 1; c.scale(m, m); c.rotate(-0.12);
      for (const [r1, r2, k] of [[17, 10, "#c8352b"], [13.6, 8, "#f6cf57"]]) { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 18; i++) { const [a, r] = [(i / 18) * ROND, i % 2 ? r2 : r1 * (i % 4 ? 0.86 : 1)]; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
      c.fillStyle = "#7a1f18"; c.font = `800 9px ${LETTER}`; c.textAlign = "center"; c.fillText("oeps", 0, 3.2);
    } else if (e.soort === "snipper") {
      const q = p * (e.duur / 1000);
      c.globalAlpha = p > 0.8 ? (1 - p) * 5 : 1; c.translate(e.vx * q, e.vy * q + 60 * q * q); c.rotate(e.r + q * e.dr); c.fillStyle = e.kleur; c.fillRect(-2, -1.2 * Math.abs(Math.cos(q * 7 + e.r)), 4, 2.4 * Math.abs(Math.cos(q * 7 + e.r)) + 0.3);
    }
    c.restore();
  }
}

/** Waar staat een figuur nu, voor een ster of een wolkje stof? */
function plekVan(d) {
  const deel = v.kast.delen[d];
  const h = v.loop.stokken.filter((s) => s.d === d).map((s) => s.h);
  const x = (PLEKKEN[deel.plek] ?? 0) + (deel.dx || 0) + (deel.beweger === "twee" ? 19 : deel.beweger === "wip" ? 38 * (deel.kant || 1) : 0);
  return [klem(x, -88, 88), -(deel.hoog || 0) - (deel.beweger === "wip" ? 30 - h[0] : h[0] || 0)];
}

// ---------------------------------------------------------------------------
// De lus
// ---------------------------------------------------------------------------

function lus(t) {
  beeldje = requestAnimationFrame(lus);
  if (!v || document.hidden) return;
  const dt = Math.min(0.05, (t - (v.vorige || t)) / 1000);
  v.vorige = t;
  const { loop } = v;
  const wasF = loop.f;

  if (v.sleep?.draait) {
    const { graden } = v.sleep;
    const gelukt = draai(loop, graden, dt);
    if (v.sleep.graden) v.sleep.w = v.sleep.w * 0.6 + (gelukt / Math.max(dt, 0.008)) * 0.4;
    else v.sleep.w *= 0.7;
    if (loop.klem != null && Math.abs(graden) > 1) klemtNu(t, graden < 0);
    v.sleep.graden = 0;
  } else {
    rol(loop, dt, !v.motor ? 0 : v.modus === "opdracht" && !v.af ? PROEF : MOTOR, v.vijlOpen);
    if (loop.klem != null && v.motor) { v.motor = false; klemtNu(t); werkKnoppenBij(); }
  }
  if (v.na) for (const s of v.na.stokken) s.h = hoogte(s.baan, loop.f);
  const verschil = loop.f - wasF;
  if (verschil) volgProef(verschil, wasF);
  if (v.wenk && v.sleep?.draait && (v.wenk -= Math.abs(verschil)) <= 0) { v.wenk = 0; try { localStorage.setItem("zwengel-gedraaid", "ja"); } catch {} }

  for (const p of loop.ploffen.splice(0)) { const [x, y] = plekVan(p.d); v.effecten.push({ soort: "plof", x, y: Math.min(0, y), hard: p.hard, t0: t, duur: 420 }); if (p.hard > 0.7) navigator.vibrate?.(8); if (p.hard > 0.25) luid(p.d, t); }
  if (v.tril) { const e = (t - v.tril.t0) / 700; loop.tril = e < 1 ? { [v.tril.d]: Math.sin(e * 34) * 8 * (1 - e) } : null; if (e >= 1) v.tril = null; v.vuil = true; }
  v.effecten = v.effecten.filter((e) => t < e.t0 + e.duur);
  for (const k of v.krullen) { k.vy += 130 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.r += k.dr * dt; k.leef -= dt; }
  v.krullen = v.krullen.filter((k) => k.leef > 0);
  const naar = v.vijlOpen ? 1 : 0;
  const uitWas = v.uit;
  v.uit = o.rustig ? naar : v.uit + klem(naar - v.uit, -dt * 4.2, dt * 4.2);

  const beweegt = verschil || loop.stokken.some((s) => s.los) || v.effecten.length || v.krullen.length || v.uit !== uitWas || v.schud > t || v.sleep || (v.wenk && !o.rustig);
  if (!beweegt && !v.vuil) return;
  v.vuil = false;
  teken(t);
}

/** Valt er een hamer, dan schudt de bel. Horen doe je hem niet, het is een stille straat. */
function luid(d, t) {
  if (o.rustig || v.kast.delen[d]?.figuur !== "hamer") return;
  const bel = v.kast.delen.findIndex((x) => x.figuur === "bel");
  if (bel >= 0) v.tril = { d: bel, t0: t };
}
function klemtNu(t, achteruit = false) {
  if (v.schud > t) return;
  v.schud = t + 260;
  navigator.vibrate?.([12, 30, 12]);
  v.effecten = v.effecten.filter((e) => e.soort !== "plof");
  if (achteruit) return zeg(v.opdracht?.beide ? "Achteruit klemt hij hier, dat stuk is te steil." : "Achteruit klemt hij hier. Draai de andere kant op.");
  const s = v.loop.stokken[v.loop.klem];
  zeg(v.vijlOpen && v.loop.klem === v.kies ? "Hij klemt op het rode stuk. Dat is te steil om tegenop te rollen." : `De ${KLEURNAAM[s.plek]} schijf klemt, daar is hij te steil. Tik erop om hem te vijlen.`);
}

/** Bij een opdracht: heb je sinds de laatste streek een hele ronde vooruit gedraaid, dan volgt de uitslag. */
function volgProef(verschil, was) {
  if (v.modus !== "opdracht" || v.af || (v.vijlOpen && !v.motor)) return;
  if (!v.uitslag) v.uitslag = keur(v.opdracht, v.kast);
  // Een ster op het moment dat het misgaat
  for (const r of v.uitslag.regels) if (!r.goed && r.f != null && verschil > 0 && mod(r.f - was, 360) < verschil && !r.gezien) { r.gezien = true; const [x, y] = plekVan(r.d); v.effecten.push({ soort: "ster", x, y: klem(y - 28, -96, -20), t0: performance.now(), duur: 1300 }); }
  v.gedraaid = Math.max(0, v.gedraaid + verschil);
  if (v.gedraaid >= 360 && !v.onthuld) {
    v.onthuld = true;
    v.motor = false;
    if (v.uitslag.goed) {
      if (v.vijlOpen) sluitVijl();
      gelukt();
    } else if (v.vijlOpen) return misOpDeBank();
    roep(v.uitslag.goed ? `Gelukt. ${v.opdracht.klaar}` : v.uitslag.regels.filter((r) => !r.goed).map((r) => r.zegt).join(" "));
    vulBlad();
    v.inhoud.scrollTop = 0;
  }
}
/** Niet goed, maar je staat nog aan de werkbank: blijf daar, met het stuk dat misgaat onder het wieltje. */
function misOpDeBank() {
  const { regels } = v.uitslag;
  const u = regels.find((r) => !r.goed) || {};
  const tekst = `${regels.length > 1 ? `${regels.filter((r) => r.goed).length} van de ${regels.length} goed. ` : ""}${u.zegt || "Hij klemt."}`;
  if (u.f != null) zetAs(u);
  werkKnoppenBij();
  zeg(tekst);
  roep(tekst);
}
function gelukt() {
  v.af = true;
  v.motor = !o.rustig; // hij draait door, zodat je kunt zien wat je gemaakt hebt
  for (const d of v.kast.delen) d.figuur = v.opdracht.wissel?.[d.figuur] || d.figuur;
  o.opslag.opgelost(v.opdracht.id);
  navigator.vibrate?.([15, 60, 15, 60, 30]);
  if (o.rustig) return;
  const r = toeval(`${v.opdracht.id}${Date.now()}`);
  const t0 = performance.now();
  for (let i = 0; i < 70; i++) v.effecten.push({ soort: "snipper", x: (r() - 0.5) * 190, y: -TONEEL.hoog + 12 + r() * 20, vx: (r() - 0.5) * 60, vy: -10 - r() * 30, r: r() * 6, dr: (r() - 0.5) * 12, kleur: KLEUREN[i % 5], t0: t0 + r() * 260, duur: 1500 + r() * 900 });
}

// ---------------------------------------------------------------------------
// Vijlen
// ---------------------------------------------------------------------------

const schijfNu = () => v.loop.stokken[v.kies];

function openVijl(i) {
  const s = v.loop.stokken[i];
  if (!s) return;
  if (s.vast && v.modus === "opdracht") return zeg("Deze grijze schijf zit vast. Die hoort zo.");
  v.lijst = false; // je werkt weer verder aan wat er op tafel staat
  Object.assign(v, { kies: i, vijlOpen: true, motor: false, kiesBron: false, terug: (v.geschiedenis[i] ||= []) });
  v.loop.w = 0;
  kijkNa();
  vulBlad();
}
function sluitVijl() {
  v.vijlOpen = false;
  v.sleep = null;
  if (v.opdracht) bewaarWerk();
  v.laatsteStok = schijfNu();
  v.kies = -1;
  v.melding = "";
  v.vuil = true;
  vulBlad();
  v.doek.focus({ preventScroll: true, focusVisible: false });
}
/** Kleurt de stukken die klemmen of te smal zijn, en zegt er iets over. */
function kijkNa() {
  const s = schijfNu();
  if (!s) return;
  // `klemt` geeft de stand van de as; het stuk rand dat dan onder het wieltje zit ligt daar vlak bij
  const [vooruit, achteruit] = [klemt(s.baan, 1), v.opdracht?.beide ? klemt(s.baan, -1) : []];
  v.rood = [...vooruit, ...achteruit];
  v.smal = teSmal(s.nok);
  const grens = v.opdracht?.regels.find((r) => r.hout)?.hout;
  v.teveel = grens && hout(s.nok) > grens;
  v.teller = grens ? `${Math.ceil(hout(s.nok))} van ${grens} cm²` : "";
  const teller = blad.querySelector(".zw-teller");
  if (teller) { teller.textContent = v.teller; teller.classList.toggle("teveel", v.teveel); }
  zeg(vooruit.length ? "Op het rode stuk klemt hij: te steil om tegenop te rollen." : achteruit.length ? "Op het rode stuk klemt hij als je achteruit draait." : v.smal.length > KLEIN ? "In de zwarte hoekjes past het wieltje niet. Die slaat hij over." : "Trek voor een bult, duw voor een kuil. Draaien doe je in het midden of ernaast.");
}
function zetNok(nok, i = v.kies) {
  const s = v.loop.stokken[i];
  s.deel.nokken[s.n] = nok;
  vernieuw(v.loop, i);
  v.loop.stokken[i].rand = rand(nok);
  Object.assign(v, { gewijzigd: true, uitslag: null, onthuld: false, gedraaid: 0, af: false, vuil: true });
  if (v.opdracht) v.werk[v.opdracht.id] = eigenNokken(v.kast);
  else if (v.modus === "bouw") bewaarStraks();
}
const onthoud = () => { v.terug.push([...schijfNu().nok]); if (v.terug.length > 60) v.terug.shift(); };

function gereedschap(doe) {
  onthoud();
  const s = schijfNu();
  zetNok(doe(s.nok));
  kijkNa();
  werkKnoppenBij();
}

// ---------------------------------------------------------------------------
// Vingers
// ---------------------------------------------------------------------------

const opKast = (e) => { const r = v.doek.getBoundingClientRect(); return [(e.clientX - r.left - v.ox) / v.S, (e.clientY - r.top - v.oy) / v.S]; };
const opBank = (e) => { const r = v.doek.getBoundingClientRect(); return [(e.clientX - r.left - v.vx) / v.s, (e.clientY - r.top - v.vy) / v.s]; };
const hoekZwengel = (x, y) => Math.atan2(-(x - ZWENGEL.x) / 0.55, -(y - AS)) / RAD;

function bedien(doek) {
  doek.addEventListener("pointerdown", (e) => {
    if (v.sleep) return;
    doek.setPointerCapture(e.pointerId);
    const s = { id: e.pointerId, x0: e.clientX, y0: e.clientY, y: e.clientY, t0: e.timeStamp, ver: 0, graden: 0, w: 0, soort: "rol" };
    v.sleep = s;
    if (v.vijlOpen) {
      if (v.motor) { v.motor = false; v.loop.w = 0; werkKnoppenBij(); }
      const [x, y] = opBank(e);
      const [r, a] = [Math.hypot(x, y), Math.atan2(x, -y) / RAD];
      if (y < -MAX - 12 || r > MAX + 16) { s.soort = "rol"; s.draait = true; v.motor = false; return; }
      const g = mod(v.loop.f + a, 360);
      const nuRand = schijfNu().rand[Math.floor(g)];
      s.a = a;
      if (r > Math.min(nuRand * 0.62, nuRand - 6) && r < nuRand + 10) {
        s.soort = "vijl"; s.g = g; s.verzet = klem(nuRand - r, -5, 5); // pak hem vast waar je hem raakt
        onthoud();
      } else { s.soort = "schijf"; s.draait = true; }
      return;
    }
    const [x, y] = opKast(e);
    s.plek = [x, y];
    if (x > TONEEL.breed / 2 + 6 && Math.abs(y - AS) < 62) { s.soort = "zwengel"; s.a = hoekZwengel(x, y); s.draait = true; v.motor = false; werkKnoppenBij(); }
  });
  doek.addEventListener("pointermove", (e) => {
    const s = v?.sleep;
    if (!s || s.id !== e.pointerId) return;
    s.ver = Math.max(s.ver, Math.hypot(e.clientX - s.x0, e.clientY - s.y0));
    if (s.soort === "vijl") {
      for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) haal(s, q);
      kijkNa();
      return;
    }
    if (s.soort === "schijf" || s.soort === "zwengel") {
      const a = s.soort === "schijf" ? (([x, y]) => Math.atan2(x, -y) / RAD)(opBank(e)) : hoekZwengel(...opKast(e));
      const boog = mod(a - s.a + 180, 360) - 180;
      s.graden += s.soort === "schijf" ? -boog : boog;
      s.a = a;
      return;
    }
    if (!s.draait) {
      if (s.ver < 7) return;
      s.draait = true;
      s.y = e.clientY;
      v.motor = false;
      werkKnoppenBij();
    }
    // Over de schijven strijken: omlaag is vooruit
    s.graden += ((e.clientY - s.y) / (v.S * 30)) / RAD;
    s.y = e.clientY;
  });
  const los = (e) => {
    const s = v?.sleep;
    if (!s || s.id !== e.pointerId) return;
    v.sleep = null;
    v.vuil = true;
    if (s.draait) v.loop.w = klem(s.w, -700, 700);
    if (s.soort === "vijl") { werkKnoppenBij(); return kijkNa(); }
    if (s.ver < 8 && e.type === "pointerup" && e.timeStamp - s.t0 < 500 && s.plek) tikOp(...s.plek);
  };
  doek.addEventListener("pointerup", los);
  doek.addEventListener("pointercancel", los);
  doek.addEventListener("wheel", (e) => { e.preventDefault(); v.motor = false; v.loop.w = klem(v.loop.w + e.deltaY * 2.4, -700, 700); }, { passive: false });
  doek.addEventListener("keydown", (e) => {
    const { key } = e;
    if (key === " " || key === "Enter") { v.vijlOpen ? sluitVijl() : wisselMotor(); }
    else if (key === "ArrowRight") v.loop.w = Math.min(260, v.loop.w + 110);
    else if (key === "ArrowLeft") v.loop.w = Math.max(-260, v.loop.w - 110);
    else if (v.vijlOpen && (key === "ArrowUp" || key === "ArrowDown")) { const g = mod(v.loop.f, 360); const op = key === "ArrowUp"; gereedschap((n) => rolbaar(vijl(n, g, schijfNu().rand[Math.floor(g)] + (op ? 2 : -2), v.breedte), op, v.opdracht?.beide)); }
    else return;
    e.preventDefault();
  });
}

/** Een haal langs de rand, in kleine stapjes zodat er geen gaten vallen. */
function haal(s, e) {
  if (!schijfNu()) return;
  const [x, y] = opBank(e);
  const straal = klem(Math.hypot(x, y) + s.verzet, MIN, MAX);
  const g = mod(v.loop.f + Math.atan2(x, -y) / RAD, 360);
  const boog = mod(g - s.g + 180, 360) - 180;
  const oud = schijfNu().rand[Math.floor(g)];
  if (Math.abs(boog) < 90) {
    const stappen = Math.max(1, Math.ceil(Math.abs(boog) / 5));
    let nok = schijfNu().nok;
    for (let i = 1; i <= stappen; i++) nok = vijl(nok, s.g + (boog * i) / stappen, straal, v.breedte, 0.72);
    if (v.breedte > 12) nok = rolbaar(nok, straal > oud, v.opdracht?.beide);
    // Staat er een potloodlijn, dan springt de rand er vanzelf op als je er dichtbij komt
    const lijn = v.potloodNok?.[v.kies];
    if (lijn) nok = nok.map((r, i) => (Math.abs(mod(i * 5 - g + 180, 360) - 180) < 13 + Math.abs(boog) && Math.abs(r - lijn[i]) < 45 ? lijn[i] : r));
    zetNok(nok);
  }
  s.g = g;
  // Een krul als er hout af gaat
  if (oud - straal > 0.5 && v.krullen.length < 24 && !o.rustig) v.krullen.push({ x, y, vx: x * 0.6 + (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 20, r: Math.random() * 6, dr: (Math.random() - 0.5) * 14, m: 0.9 + Math.random() * 1.6, leef: 0.9 });
}

function tikOp(x, y) {
  if (y > 6 && y < BAK && Math.abs(x) < TONEEL.breed / 2) {
    let [beste, af] = [-1, 21];
    v.loop.stokken.forEach((s, i) => { const d = Math.abs(PLEKKEN[s.plek] - x); if (d < af) [beste, af] = [i, d]; });
    if (beste >= 0) return openVijl(beste);
    if (v.modus === "bouw") return kiesPlek(PLEKKEN.reduce((b, p, i) => (Math.abs(p - x) < Math.abs(PLEKKEN[b] - x) ? i : b), 0));
    return;
  }
  if (y > -TONEEL.hoog && y <= 6) {
    let [beste, af] = [-1, 30];
    v.kast.delen.forEach((deel, d) => { const [px, py] = plekVan(d); const w = Math.hypot(px - x, py - (FIGUREN[deel.figuur]?.hoog || 30) * 0.6 - y); if (w < af) [beste, af] = [d, w]; });
    if (beste < 0) return;
    if (v.modus === "bouw") { v.deel = beste; v.tabBouw = "deel"; return vulBlad(); }
    const zijn = v.loop.stokken.findIndex((s) => s.d === beste && !(s.vast && v.modus === "opdracht"));
    if (zijn >= 0) return openVijl(zijn);
    // Een tikje tegen een figuur dat niet van jou is: hij wipt even op
    for (const s of v.loop.stokken) if (s.d === beste) { s.v = 190; s.los = true; }
    v.vuil = true;
  }
}

// ---------------------------------------------------------------------------
// Het blad onder het kastje
// ---------------------------------------------------------------------------

function zeg(tekst) {
  v.melding = tekst;
  const r = blad.querySelector(".zw-melding");
  if (r && r.textContent !== tekst) { r.textContent = tekst; r.hidden = !tekst; }
}
function wisselMotor(aan = !v.motor) {
  v.motor = aan;
  if (aan && v.modus === "opdracht" && !v.af) Object.assign(v, { gedraaid: 0, onthuld: false, uitslag: null });
  if (!aan) v.loop.w *= 0.4;
  zeg("");
  werkKnoppenBij();
}
/** Alleen de knoppen die van stand veranderen, zonder alles opnieuw op te bouwen. */
function werkKnoppenBij() {
  const speel = blad.querySelector("[data-speel]");
  if (speel) { speel.innerHTML = (v.motor ? TEKEN.stop : TEKEN.speel) + `<span>${v.motor ? "Stop" : speel.dataset.speel === "kort" ? "Proef" : v.modus === "opdracht" && !v.af ? "Proefdraaien" : "Laat draaien"}</span>`; }
  const terug = blad.querySelector("[data-terug]");
  if (terug) terug.disabled = !v.terug.length;
  for (const k of blad.querySelectorAll("[data-vijl]")) k.setAttribute("aria-pressed", String(k.dataset.vijl === (v.breedte > 12 ? "breed" : "smal")));
}
const speelKnop = (klas = "zw-hoofd") => { const k = knop(klas, "", () => wisselMotor()); k.dataset.speel = ""; return k; };

/** De gekleurde rondjes: tik erop om die schijf op de werkbank te leggen. */
function schijfjes() {
  if (!v.loop.stokken.length) return null;
  const rij = el("div", "zw-schijven", el("span", "", "Vijl"));
  const opAs = v.loop.stokken.map((s, i) => [s, i]).sort(([a], [b]) => a.plek - b.plek);
  opAs.forEach(([s, i]) => {
    if (s.vast && v.modus === "opdracht") return;
    const { naam } = figuurBij(s.deel.figuur);
    const k = knop("zw-schijf", "", () => openVijl(i), `Schijf van ${naam}${s.deel.beweger === "twee" ? (s.n ? ", rechter stok" : ", linker stok") : ""}`);
    k.style.setProperty("--verf", KLEUREN[s.plek]);
    rij.append(k);
  });
  return rij;
}

/** Een plaatje van een kastje. Wordt een voor een getekend, zodat het blad meteen openklapt. */
function plaatje(kast, sleutel) {
  const doek = el("canvas", "zw-plaatje");
  doek.width = 208; doek.height = 204;
  doek.setAttribute("aria-hidden", "true");
  v.wachtrij.push(() => {
    const c = doek.getContext("2d");
    const maat = 208 / (KAST.breed + 10);
    c.scale(maat, maat); c.translate(-KAST.x + 5, -KAST.y + 5);
    tekenKast(c, maakLoop(kast, kast.mooi ?? 200), { res: 1, zwengel: false });
  });
  if (v.wachtrij.length === 1) requestAnimationFrame(tekenWachtrij);
  return doek;
}
function tekenWachtrij() {
  if (!v?.wachtrij.length) return;
  v.wachtrij.shift()();
  if (v.wachtrij.length) requestAnimationFrame(tekenWachtrij);
}

function vulBlad() {
  if (!blad) return;
  const { inhoud } = v;
  blad.classList.toggle("vijlt", v.vijlOpen);
  v.wachtrij = [];
  const [stand, naast] = [inhoud.scrollTop, inhoud.querySelector(".zw-kaarten")?.scrollLeft || 0];
  const had = inhoud.contains(document.activeElement) ? naamVanKnop(document.activeElement) : null;
  const soort = v.vijlOpen ? "vijl" : v.kiezer ? "kiezer" : v.lijst || v.modus === "kijk" ? `kijk-${v.tab}` : v.modus === "opdracht" ? `opdracht-${v.id}` : `bouw-${v.id}-${v.tabBouw}-${v.deel}`;
  const delen = v.vijlOpen ? vijlBlad() : v.kiezer ? v.kiezer() : v.lijst || v.modus === "kijk" ? kijkBlad() : v.modus === "opdracht" ? opdrachtBlad() : bouwBlad();
  inhoud.replaceChildren(...delen.flat().filter(Boolean));
  // Blijf je op hetzelfde blad, dan springt er niks onder je vinger weg
  const zelfde = v.soort === soort;
  v.soort = soort;
  inhoud.scrollTop = zelfde ? stand : 0;
  const rij = inhoud.querySelector(".zw-kaarten");
  if (rij) { rij.scrollLeft = naast; const open = !zelfde && rij.querySelector('[aria-pressed="true"]'); if (open) rij.scrollLeft = open.offsetLeft - rij.offsetLeft - (rij.clientWidth - open.offsetWidth) / 2; }
  if (had != null) ([...inhoud.querySelectorAll("button, a, input")].find((k) => naamVanKnop(k) === had) || inhoud.querySelector("button"))?.focus({ preventScroll: true });
  werkKnoppenBij();
  v.vuil = true;
}
const naamVanKnop = (k) => k.getAttribute("aria-label") || (k.dataset.speel != null ? "speel" : k.textContent);
/** Voor wie het niet ziet: zegt de uitslag hardop. */
const roep = (tekst) => { v.stem.textContent = tekst; };
const melding = () => { const p = el("p", "zw-melding", v.melding); p.setAttribute("role", "status"); p.hidden = !v.melding; return p; };

function tabs() {
  const rij = el("div", "zw-tabs");
  rij.setAttribute("role", "group");
  rij.setAttribute("aria-label", "Wat wil je doen?");
  for (const [id, naam] of [["kastjes", "Kijken"], ["opdrachten", "Opdrachten"], ["eigen", "Zelf bouwen"]]) {
    const k = knop("", naam, () => { v.tab = id; if (id === "kastjes" && !KASTJES.some((k) => k.id === v.id)) return kiesKastje(KASTJES[0].id); v.lijst = id !== "kastjes"; vulBlad(); });
    k.setAttribute("aria-pressed", String(v.tab === id));
    rij.append(k);
  }
  return rij;
}

function kaartRij(kaarten) { return el("div", "zw-kaarten", ...kaarten); }
function kastKaart(kast, id, actief) {
  const k = knop("zw-kaart", [plaatje(kast), el("span", "", kast.naam || "Zonder naam")], () => kiesKastje(id));
  if (actief) k.setAttribute("aria-pressed", "true");
  return k;
}

function kijkBlad() {
  const { opgelost, lukt } = o.stand();
  const eigen = eigenKastjes();
  if (v.tab === "opdrachten") {
    const eerste = OPDRACHTEN.findIndex((x) => !opgelost[x.id]);
    return [tabs(), el("p", "zw-uitleg", eerste < 0 ? "Alle opdrachten zijn af. Je mag ze nog een keer slechter doen." : "Er is iets mis met deze kastjes. Vijl de schijven tot het klopt."),
      el("div", "zw-lijst", ...OPDRACHTEN.map((x, i) => { const k = knop("zw-regel", [el("b", "", String(i + 1)), el("span", "", x.naam)], () => kiesOpdracht(i)); if (opgelost[x.id]) { k.classList.add("af"); k.insertAdjacentHTML("beforeend", TEKEN.vink); k.setAttribute("aria-label", `${i + 1}. ${x.naam}, af`); } else if (i === eerste) k.classList.add("volgende"); return k; }))];
  }
  if (v.tab === "eigen") {
    const nieuw = knop("zw-kaart zw-nieuw", TEKEN.plus + "<span>Nieuw kastje</span>", nieuwKastje);
    return [tabs(), el("p", "zw-uitleg", eigen.length ? "Tik er een aan om verder te bouwen." : "Vijf plekken op de as, een la vol papieren figuren. Ga je gang."), lukt === false && el("p", "zw-melding", "De database doet even niet mee. Wat je maakt staat nu alleen op dit apparaat."), kaartRij([nieuw, ...eigen.map((k) => kastKaart(k, k.id, k.id === v.id && v.modus === "bouw"))])];
  }
  return [tabs(), melding(), el("div", "zw-rij", speelKnop(), schijfjes()), v.gewijzigd ? el("div", "zw-rij", knop("zw-gewoon", "Zet terug", () => kiesKastje(v.id)), knop("zw-gewoon", "Bewaar als nieuw kastje", bewaarAlsEigen), knop("zw-gewoon", "Namaken", drukAf)) : el("div", "zw-rij", el("p", "zw-uitleg", v.eerste ? "Draai aan de zwengel, dan duwen de schijven alles omhoog. Tik op een schijf om hem bij te vijlen." : v.zin), !v.eerste && knop("zw-gewoon", "Namaken", drukAf)),
    kaartRij(KASTJES.map((k) => kastKaart(k, k.id, k.id === v.id && !v.gewijzigd)))];
}

function opdrachtBlad() {
  const { opdracht: x, uitslag, onthuld } = v;
  const lijst = el("ul", "zw-regels", ...x.regels.map((r, i) => {
    const u = onthuld ? uitslag.regels[i] : null;
    const li = el("li", u ? (u.goed ? "goed" : "mis") : "", el("span", "zw-bol"), el("div", "", r.tekst, u && !u.goed && u.zegt && el("em", "", u.zegt)));
    if (u) li.firstChild.innerHTML = u.goed ? TEKEN.vink : TEKEN.kruis;
    if (u && !u.goed && u.f != null) li.append(knop("zw-gewoon zw-waar", "Waar?", () => laatZien(u), `Laat zien waar het misgaat: ${r.tekst}`));
    return li;
  }));
  const kop = el("div", "zw-titel", el("h2", "", `${v.nummer + 1}. ${x.naam}`), knop("zw-gewoon", "Alle opdrachten", () => { v.lijst = true; v.motor = false; v.tab = "opdrachten"; vulBlad(); }));
  if (v.af) {
    const volgende = OPDRACHTEN[v.nummer + 1];
    return [kop, el("p", "zw-klaar", x.klaar), el("div", "zw-rij", volgende ? knop("zw-hoofd", "Volgende", () => kiesOpdracht(v.nummer + 1)) : null, speelKnop("zw-gewoon zw-speel"), knop("zw-gewoon", "Namaken", drukAf), knop("zw-gewoon", "Bewaar als nieuw kastje", bewaarAlsEigen)), lijst];
  }
  const tip = v.tips ? el("p", "zw-tip", x.tip, v.tips > 1 && " Op de werkbank staat nu een vorm in potlood. Overtrekken mag.") : null;
  const vraag = el("p", "zw-vraag", x.vraag);
  const mis = onthuld && !uitslag.goed;
  // Na het proefdraaien staat de uitslag bovenaan, de vraag kende je al
  return [kop, melding(), mis ? [lijst, tip, vraag] : [vraag, tip, lijst],
    el("div", "zw-rij zw-vast", speelKnop(), schijfjes()),
    el("div", "zw-rij", v.tips < 2 && knop("zw-gewoon", v.tips ? "Nog een tip" : "Tip", () => { v.tips++; if (v.tips > 1) zetPotlood(); vulBlad(); v.inhoud.querySelector(".zw-tip")?.scrollIntoView({ block: "nearest" }); }), knop("zw-gewoon", "Opnieuw beginnen", () => { delete v.werk[x.id]; bewaarWerk(); kiesOpdracht(v.nummer); }))];
}
/** Zet de as stil op het moment dat het misgaat, met een ster erbij. */
function zetAs(u) {
  const { loop } = v;
  v.motor = false;
  loop.w = 0;
  loop.f = Math.floor(loop.f / 360) * 360 + u.f;
  for (const s of loop.stokken) Object.assign(s, { h: hoogte(s.baan, loop.f), v: 0, los: false });
  if (v.na) for (const s of v.na.stokken) s.h = hoogte(s.baan, loop.f);
  if (v.na) v.na.f = loop.f;
  const [x, y] = plekVan(u.d);
  v.effecten = [{ soort: "ster", x, y: klem(y - 28, -96, -20), t0: performance.now(), duur: 1500 }];
  v.vuil = true;
}
/** En leg de schijf op de werkbank: het stuk dat misgaat ligt dan onder het wieltje. */
function laatZien(u) {
  zetAs(u);
  const i = v.loop.stokken.findIndex((s) => s.d === u.d && !s.vast);
  if (i < 0) return werkKnoppenBij();
  openVijl(i);
  zeg(u.zegt);
}
function zetPotlood() {
  let i = 0;
  v.potloodNok = v.loop.stokken.map((s) => (s.vast ? null : v.opdracht.voorbeeld[i++]));
  v.potlood = v.potloodNok.map((n) => n && rand(n));
}

function vijlBlad() {
  const s = schijfNu();
  const anderen = v.loop.stokken.map((q, i) => [q, i]).filter(([q]) => q !== s);
  const g = (teken, naam, doe, data, waarde = "") => { const k = knop("zw-tool", "", doe); k.innerHTML = `${teken}<span>${naam}</span>`; if (data) k.dataset[data] = waarde; return k; };
  const vijlen = (naam, breedte) => g(TEKEN[naam], naam === "breed" ? "Breed" : "Smal", () => { v.breedte = breedte; werkKnoppenBij(); }, "vijl", naam);
  const neem = (i) => { v.kiesBron = false; gereedschap(() => [...v.loop.stokken[i].nok]); vulBlad(); zeg(`De vorm van de ${KLEURNAAM[v.loop.stokken[i].plek]} schijf overgenomen, in dezelfde stand. Met Verzet draai je hem een stukje verder.`); };
  const naam = el("b", "zw-wie", figuurBij(s.deel.figuur).naam, s.deel.beweger === "twee" ? (s.n ? ", rechts" : ", links") : "");
  naam.style.setProperty("--verf", KLEUREN[s.plek]);
  const teller = el("span", "zw-teller", v.teller);
  teller.classList.toggle("teveel", v.teveel);
  const stap = knop("zw-stapterug", TEKEN.terug, () => { const n = v.terug.pop(); if (n) zetNok(n); kijkNa(); werkKnoppenBij(); }, "Stap terug");
  stap.dataset.terug = "";
  const proef = knop("zw-hoofd", "", () => wisselMotor());
  proef.dataset.speel = "kort";
  return [
    el("div", "zw-vijlkop", naam, stap, knop("zw-gewoon", "Klaar", sluitVijl), proef),
    v.kiesBron
      ? el("div", "zw-bron", el("span", "", "Van welke schijf?"), ...anderen.sort(([a], [b]) => a.plek - b.plek).map(([q, i]) => { const k = knop("zw-schijf", "", () => neem(i), `De ${KLEURNAAM[q.plek]} schijf, van ${figuurBij(q.deel.figuur).naam}`); k.style.setProperty("--verf", KLEUREN[q.plek]); return k; }), knop("zw-gewoon", "Laat maar", () => { v.kiesBron = false; vulBlad(); }))
      : el("div", "zw-zegt", teller, melding()),
    el("div", "zw-tools",
      vijlen("breed", 17), vijlen("smal", 8),
      g(TEKEN.glad, "Glad", () => gereedschap((n) => glad(n, 3))),
      g(TEKEN.dubbel, "Twee keer", () => gereedschap((n) => herhaal(n, 2))),
      g(TEKEN.verzet, "Verzet", () => gereedschap((n) => verzet(n, 15))),
      anderen.length && !v.opdracht?.zelfDoen ? g(TEKEN.overnemen, "Neem over", () => { if (anderen.length === 1) return neem(anderen[0][1]); v.kiesBron = !v.kiesBron; vulBlad(); }) : null,
      g(TEKEN.rond, "Rond", () => gereedschap(() => ronde(24)))),
  ];
}

// ---------------------------------------------------------------------------
// Zelf bouwen
// ---------------------------------------------------------------------------

let straks = 0;
function bewaarStraks() {
  clearTimeout(straks);
  const { id, kast } = v;
  v.bewaarNu = () => { clearTimeout(straks); if (v) { v.bewaarNu = null; v.bekend = JSON.stringify(kast); } o.opslag.bewaar(id, diep(kast)); };
  straks = setTimeout(v.bewaarNu, 700);
}
const nieuwId = () => `k${Date.now().toString(36)}`;
function nieuwKastje() {
  const doeken = Object.keys(DOEKEN);
  v.tab = "eigen";
  zetOpTafel({ naam: "Nieuw kastje", doek: doeken[0], rand: "gras", verf: "blauw", delen: [{ figuur: "kip", beweger: "stok", plek: 2, nokken: [[...VORMEN.ei]] }] }, { modus: "bouw", id: nieuwId() });
  v.tabBouw = "delen";
  vulBlad();
}
function bewaarAlsEigen() {
  const id = nieuwId();
  v.tab = "eigen";
  const kast = diep(v.kast);
  for (const d of kast.delen) delete d.vast;
  zetOpTafel(kast, { modus: "bouw", id, f: v.loop.f });
  v.bekend = JSON.stringify(v.kast);
  o.opslag.bewaar(id, diep(v.kast));
  zeg("Staat nu bij Zelf bouwen.");
  vulBlad();
}
function verander(doe) {
  doe(v.kast);
  const { f } = v.loop;
  const oud = v.loop;
  v.loop = maakLoop(v.kast, f);
  v.loop.w = oud.w;
  v.gewijzigd = true;
  bewaarStraks();
  vulBlad();
}

function kiesPlek(plek) {
  const d = v.kast.delen.findIndex((x) => x.beweger !== "vast" && (x.plek === plek || (x.beweger === "twee" && x.plek + 1 === plek)));
  if (d >= 0) { v.deel = d; v.tabBouw = "deel"; return vulBlad(); }
  v.kiezer = () => figuurKiezer((figuur) => verander((k) => { k.delen.push({ figuur, beweger: "stok", plek, ...passend(figuur, plek), nokken: [verzet(VORMEN.ei, plek * 72)] }); v.deel = k.delen.length - 1; v.tabBouw = "deel"; }));
  vulBlad();
}
/** Zo groot dat hij naast zijn buren past; groter kan altijd nog. */
function passend(naam, plek) {
  const breed = figuurBij(naam).breed * 1.22;
  const groot = klem(Math.round((50 / breed) * 20) / 20, 0.6, 1);
  const over = Math.abs(PLEKKEN[plek]) + (breed * groot) / 2 - 98; // zoveel steekt hij buiten het toneel
  return { groot, ...(over > 0 && { dx: -Math.sign(PLEKKEN[plek]) * Math.min(24, Math.ceil(over / 6) * 6) }) };
}
function figuurKiezer(doe) {
  const cel = ([id, f]) => {
    const vel = figuurVel(id, 2);
    const doek = el("canvas");
    doek.width = doek.height = 128;
    const m = Math.min(112 / vel.basis.width, 112 / vel.basis.height);
    const c = doek.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(vel.basis, 64 - (vel.basis.width * m) / 2, 64 - (vel.basis.height * m) / 2, vel.basis.width * m, vel.basis.height * m);
    return knop("zw-figuur", [doek, el("span", "", f.naam)], () => { v.kiezer = null; doe(id); });
  };
  return [el("div", "zw-titel", el("h2", "", "Kies een figuur"), knop("zw-gewoon", "Terug", () => { v.kiezer = null; vulBlad(); })), el("div", "zw-la", ...Object.entries(FIGUREN).filter(([, f]) => !f.apart).map(cel))];
}

function bouwBlad() {
  const { kast } = v;
  const bezig = v.tabBouw === "deel" && kast.delen[v.deel];
  const kop = el("div", "zw-titel", bezig ? knop("zw-gewoon", "Terug", () => { v.deel = -1; v.tabBouw = "delen"; vulBlad(); }) : el("h2", "", kast.naam || "Zonder naam"),
    bezig ? null : knop("zw-gewoon", "Alle kastjes", () => { v.lijst = true; v.motor = false; v.tab = "eigen"; vulBlad(); }));
  if (bezig) return [kop, ...deelBlad(kast.delen[v.deel], v.deel)];
  if (v.tabBouw === "decor") return [el("div", "zw-titel", el("h2", "", "Aankleding"), knop("zw-gewoon", "Klaar", () => { v.tabBouw = "delen"; vulBlad(); })), ...decorBlad()];

  const vol = bezet(kast);
  const rij = el("div", "zw-plekken");
  PLEKKEN.forEach((_, plek) => {
    const deel = kast.delen.find((x) => x.beweger !== "vast" && (x.plek === plek || (x.beweger === "twee" && x.plek + 1 === plek)));
    const k = knop("zw-plek", "", () => kiesPlek(plek), deel ? `Plek ${plek + 1}: ${figuurBij(deel.figuur).naam}` : `Plek ${plek + 1} is leeg. Zet er een figuur op.`);
    k.style.setProperty("--verf", KLEUREN[plek]);
    if (vol.has(plek)) k.append(kopje(deel.figuur));
    else k.innerHTML = TEKEN.plus;
    rij.append(k);
  });
  const los = kast.delen.map((x, d) => [x, d]).filter(([x]) => x.beweger === "vast");
  const inEtalage = o.stand().etalage === v.id;
  return [kop, melding(), rij,
    el("div", "zw-rij", speelKnop(), schijfjes()),
    los.length > 0 && el("div", "zw-rij", el("span", "zw-klein", "Staat vast:"), ...los.map(([x, d]) => knop("zw-gewoon", figuurBij(x.figuur).naam, () => { v.deel = d; v.tabBouw = "deel"; vulBlad(); }))),
    el("div", "zw-rij",
      knop("zw-gewoon", "Aankleding", () => { v.tabBouw = "decor"; vulBlad(); }),
      knop("zw-gewoon", "Vast figuur erbij", () => { v.kiezer = () => figuurKiezer((figuur) => verander((k) => { k.delen.push({ figuur, beweger: "vast", plek: 2, laag: -1 }); v.deel = k.delen.length - 1; v.tabBouw = "deel"; })); vulBlad(); }),
      knop("zw-gewoon", inEtalage ? "Haal uit de etalage" : "Zet in de etalage", () => { v.inhoud.scrollTop = 0; if (!inEtalage && !heleRonde(kast, 1)) return zeg("Dit kastje loopt nog vast. Vijl eerst de schijf die klemt, dan mag hij voor het raam."); v.bewaarNu?.(); o.opslag.zetEtalage(inEtalage ? null : v.id); zeg(inEtalage ? "Uit de etalage gehaald." : "Hij staat nu voor het raam in het dorp en draait op de wind."); vulBlad(); }),
      knop("zw-gewoon", "Namaken", drukAf),
      tweeKeer("Weggooien", "Echt? Dan is hij overal weg", () => { clearTimeout(straks); v.bewaarNu = null; o.opslag.gooiWeg(v.id); v.tab = "eigen"; kiesKastje(KASTJES[0].id); v.motor = false; v.lijst = true; vulBlad(); }))];
}
const tweeKeer = (naam, zeker, doe) => { let sinds = 0; const k = knop("zw-gewoon", naam, () => { if (!sinds) { sinds = performance.now(); k.dataset.zeker = "ja"; k.textContent = zeker; } else if (performance.now() - sinds > 500) doe(); }); return k; };
function kopje(figuur) {
  const vel = figuurVel(figuur, 2);
  const doek = el("canvas");
  doek.width = doek.height = 88;
  const m = Math.min(86 / vel.basis.width, 86 / vel.basis.height);
  doek.getContext("2d").drawImage(vel.basis, 44 - (vel.basis.width * m) / 2, 44 - (vel.basis.height * m) / 2, vel.basis.width * m, vel.basis.height * m);
  return doek;
}

function deelBlad(deel, d) {
  const f = figuurBij(deel.figuur);
  const vol = bezet({ delen: v.kast.delen.filter((_, i) => i !== d) });
  const past = (b) => {
    if (b === "vast") return deel.plek;
    if (b === "twee") return deel.plek < 4 && !vol.has(deel.plek) && !vol.has(deel.plek + 1) ? deel.plek : deel.plek > 0 && !vol.has(deel.plek - 1) && !vol.has(deel.plek) ? deel.plek - 1 : -1;
    return !vol.has(deel.plek) ? deel.plek : PLEKKEN.findIndex((_, i) => !vol.has(i));
  };
  const wissel = el("div", "zw-keuzes");
  for (const [b, w] of Object.entries(BEWEGERS)) {
    const plek = past(b);
    const k = knop("", [el("b", "", w.naam), el("small", "", w.kort)], () => verander(() => {
      const nokken = [...(deel.nokken || [])];
      while (nokken.length < w.nokken) nokken.push([...(nokken[0] || VORMEN.ei)]);
      Object.assign(deel, { beweger: b, plek, nokken: nokken.slice(0, w.nokken) });
      if (!w.nokken) delete deel.nokken;
      if (b !== "draai") delete deel.arm;
      if (b === "wip" || b === "spijker") deel.kant = plek < 2 ? (b === "wip" ? 1 : -1) : plek > 2 ? (b === "wip" ? -1 : 1) : deel.kant || 1; // naar het midden toe, anders valt hij buiten beeld
      if (b === "spijker" && deel.rust == null) Object.assign(deel, { rust: -deel.kant * 10, hoog: Math.max(deel.hoog || 0, 14) });
      if (b !== "spijker") delete deel.rust;
      v.motor = !o.rustig; // meteen zien wat het doet
    }));
    k.setAttribute("aria-pressed", String(deel.beweger === b));
    k.disabled = plek < 0;
    wissel.append(k);
  }
  const stap = (naam, sleutel, zet, van, tot, begin, tekens = ["−", "+"], woorden = ["minder", "meer"]) => el("div", "zw-stap", knop("", tekens[0], () => verander(() => (deel[sleutel] = Math.max(van, Math.round(((deel[sleutel] ?? begin) - zet) * 100) / 100))), `${naam} ${woorden[0]}`), el("span", "", naam), knop("", tekens[1], () => verander(() => (deel[sleutel] = Math.min(tot, Math.round(((deel[sleutel] ?? begin) + zet) * 100) / 100))), `${naam} ${woorden[1]}`));
  const mijn = v.loop.stokken.map((s, i) => [s, i]).filter(([s]) => s.d === d);
  return [
    el("div", "zw-rij zw-deelkop", kopje(deel.figuur), el("h2", "", f.naam), knop("zw-gewoon", "Ander figuur", () => { v.kiezer = () => figuurKiezer((figuur) => verander(() => (deel.figuur = figuur))); vulBlad(); })),
    mijn.length > 0 && el("div", "zw-rij", ...mijn.map(([s, i]) => { const k = knop("zw-hoofd zw-metverf", mijn.length > 1 ? (s.n ? "Vijl rechts" : "Vijl links") : "Vijl de schijf", () => openVijl(i)); k.style.setProperty("--verf", KLEUREN[s.plek]); return k; })),
    wissel,
    el("div", "zw-stappen", stap("Hoogte", "hoog", 6, -42, 84, 0), stap("Grootte", "groot", 0.15, 0.55, 1.6, 1), stap("Opzij", "dx", 6, deel.beweger === "vast" ? -160 : -24, deel.beweger === "vast" ? 160 : 24, 0, ["←", "→"], ["naar links", "naar rechts"])),
    el("div", "zw-rij",
      knop("zw-gewoon", "Spiegelen", () => verander(() => (deel.spiegel = !deel.spiegel))),
      knop("zw-gewoon", (deel.laag || 0) > 0 ? "Naar achteren" : "Naar voren", () => verander(() => (deel.laag = (deel.laag || 0) > 0 ? -1 : (deel.laag || 0) + 1))),
      (deel.beweger === "spijker" || deel.beweger === "wip") && knop("zw-gewoon", "Andere kant op", () => verander(() => { deel.kant = -(deel.kant || 1); if (deel.rust) deel.rust = -deel.rust; })),
      deel.beweger === "draai" && knop("zw-gewoon", deel.arm ? "Op zijn plek draaien" : "Rondjes maken", () => verander(() => (deel.arm = deel.arm ? 0 : 58))),
      deel.beweger === "draai" && knop("zw-gewoon", deel.keer === 2 ? "Eén keer per ronde" : "Twee keer per ronde", () => verander(() => (deel.keer = deel.keer === 2 ? 1 : 2))),
      tweeKeer("Weghalen", "Zeker weten?", () => { v.deel = -1; v.tabBouw = "delen"; verander((k) => k.delen.splice(d, 1)); })),
  ];
}

/** Welke voorkant bij een achterdoek hoort. Heb je zelf een andere gekozen, dan blijft die staan. */
const HOORTBIJ = { wei: "gras", nacht: "muur", gracht: "straat", keuken: "toonbank", zee: "golven", garage: "straat", gordijn: "niks", papier: "niks" };
function decorBlad() {
  const keuze = (titel, lijst, sleutel, kleur) => {
    const rij = el("div", "zw-chips");
    for (const [id, w] of Object.entries(lijst)) {
      const k = knop(kleur ? "zw-verf" : "", kleur ? "" : w.naam, () => verander((x) => { if (sleutel === "doek" && x.rand === HOORTBIJ[x.doek]) x.rand = HOORTBIJ[id]; x[sleutel] = id; }), kleur ? `Verf ${id}` : "");
      if (kleur) k.style.setProperty("--verf", w);
      k.setAttribute("aria-pressed", String(v.kast[sleutel] === id));
      rij.append(k);
    }
    return el("div", "zw-groep", el("h3", "", titel), rij);
  };
  const naam = el("input");
  Object.assign(naam, { type: "text", maxLength: 24, value: v.kast.naam || "", autocomplete: "off" });
  naam.addEventListener("input", () => { v.kast.naam = naam.value.trimStart(); v.vuil = true; bewaarStraks(); });
  return [el("label", "zw-naam", "Naam op het bordje", naam), keuze("Achterdoek", DOEKEN, "doek"), keuze("Voorkant", RANDEN, "rand"), keuze("Verf", VERF, "verf", true)];
}

// ---------------------------------------------------------------------------
// Namaken van hout
// ---------------------------------------------------------------------------

/** Kies een figuur, en je krijgt een bouwtekening op ware grootte. */
function namaakBlad(kast, delen, maakPdf, reken) {
  const kop = el("div", "zw-titel", el("h2", "", "Namaken van hout"), knop("zw-gewoon", "Terug", () => { v.kiezer = null; vulBlad(); }));
  if (!delen.length) return [kop, el("p", "zw-uitleg", "Dat kan met figuren die op één stok staan, en die heeft dit kastje niet.")];
  const rij = el("div", "zw-rij");
  const kies = (deel, k) => {
    for (const x of la.children) x.setAttribute("aria-pressed", String(x === k));
    const maak = knop("zw-hoofd", "Maak de bouwtekening", async () => {
      maak.disabled = true;
      maak.textContent = "Even tekenen…";
      try {
        const blob = await maakPdf(kast, deel);
        const naam = `${figuurBij(deel.figuur).naam.replace(/[^\p{L}\p{N} _-]+/gu, "")} van hout.pdf`;
        const adres = URL.createObjectURL(blob);
        const open = Object.assign(el("a", "zw-hoofd", "Open de pdf"), { href: adres, target: "_blank", rel: "noopener" });
        const haal = Object.assign(el("a", "zw-gewoon zw-link", "Bewaar"), { href: adres, download: naam });
        const bestand = new File([blob], naam, { type: "application/pdf" });
        const stuur = navigator.canShare?.({ files: [bestand] }) && knop("zw-gewoon", "Delen", () => navigator.share({ files: [bestand], title: naam }).catch(() => {}));
        rij.replaceChildren(...[open, haal, stuur].filter(Boolean));
        open.focus();
      } catch (fout) {
        console.warn(fout);
        maak.disabled = false;
        maak.textContent = "Maak de bouwtekening";
        zeg("Dat lukte niet. Probeer het nog een keer.");
      }
    });
    rij.replaceChildren(maak);
    zeg(reken(deel, kast.rand).zwaarst >= 1 ? "Op het scherm draait deze schijf, maar in echt hout is hij te steil. Vijl hem eerst wat flauwer." : "");
  };
  const la = el("div", "zw-la", ...delen.map((deel) => { const k = knop("zw-figuur", [kopje(deel.figuur), el("span", "", figuurBij(deel.figuur).naam)], () => kies(deel, k)); return k; }));
  kies(delen[0], la.firstChild);
  const m = melding();
  return [kop, el("p", "zw-uitleg", "Een doosje met een zwengel, jouw schijf en één figuur, op ware grootte. Vier A4'tjes: twee met uitleg, en twee om op triplex te plakken en uit te zagen."), m, la, rij,
    el("ul", "zw-punten", el("li", "", "Print op 100%, niet passend maken. Op het eerste blad controleer je dat met een pinpas."), el("li", "", "Je hebt een figuurzaag, een boor, wat triplex en een vrije dag nodig."), el("li", "", "De maten zijn nagerekend, maar niemand heeft hem nog gebouwd."))];
}

async function drukAf() {
  try {
    const { maakPdf, reken, teMaken } = await import("./afdruk.js?v=4");
    v.motor = false;
    const kast = diep(v.kast);
    v.kiezer = () => namaakBlad(kast, teMaken(kast), maakPdf, reken);
    v.melding = "";
    vulBlad();
  } catch (fout) {
    console.warn(fout);
    zeg("Afdrukken lukt nu niet. Check je internet.");
  }
}

// ---------------------------------------------------------------------------
// Open en dicht
// ---------------------------------------------------------------------------

export function sluitWerkplaats() {
  if (!blad) return;
  if (v.vijlOpen) return sluitVijl();
  if (v.kiezer) { v.kiezer = null; return vulBlad(); }
  v.bewaarNu?.();
  const weg = blad;
  blad = null;
  cancelAnimationFrame(beeldje);
  removeEventListener("resize", meet);
  removeEventListener("pagehide", bewaarAlles);
  document.removeEventListener("visibilitychange", bewaarAlles);
  v = null;
  weg.classList.add("weg");
  setTimeout(() => { weg.remove(); vergeetVellen(); }, o.rustig ? 0 : 240);
  terugNaar?.focus?.({ preventScroll: true });
  o.dicht?.();
}
/** Alles wat nog in de wacht staat meteen wegschrijven, bijvoorbeeld als je de app wegveegt. */
function bewaarAlles() {
  if (!v) return;
  v.bewaarNu?.();
  if (v.opdracht) bewaarWerk();
}

/**
 * Er is iets bewaard, hier of op een ander apparaat. Is het kastje op tafel ergens anders veranderd en heb jij niks
 * openstaan, dan komt de nieuwe versie op tafel. Had je zelf ook iets veranderd, dan wordt jouw versie een nieuw kastje.
 */
export function werkStandBij() {
  if (!v) return;
  if (v.modus === "bouw" && v.bekend) {
    const daar = o.stand().kasten[v.id];
    const tekst = daar ? JSON.stringify(daar) : null;
    if (tekst !== v.bekend) {
      if (v.bewaarNu || v.vijlOpen) {
        clearTimeout(straks);
        v.id = nieuwId();
        v.bekend = null;
        bewaarStraks();
        zeg(daar ? "Dit kastje is net op een ander apparaat veranderd. Jouw versie wordt een nieuw kastje." : "Dit kastje is net op een ander apparaat weggegooid. Jouw versie wordt een nieuw kastje.");
      } else if (daar && heel(daar)) {
        const { lijst, tabBouw, deel } = v; // blijf waar je was
        kiesKastje(v.id);
        const past = tabBouw !== "deel" || v.kast.delen[deel];
        Object.assign(v, { lijst, tabBouw: past ? tabBouw : "delen", deel: past ? deel : -1 });
        return vulBlad();
      }
      else { v.tab = "eigen"; kiesKastje(KASTJES[0].id); v.motor = false; v.lijst = true; return vulBlad(); }
    }
  }
  if (!v.vijlOpen && !v.kiezer && v.lijst) vulBlad();
}

export function openWerkplaats(opties) {
  o = opties;
  terugNaar = document.activeElement;
  blad?.remove();
  cancelAnimationFrame(beeldje);
  blad = el("section", "zwengel");
  blad.setAttribute("role", "dialog");
  blad.setAttribute("aria-modal", "true");
  blad.setAttribute("aria-label", "Het Zwengelwerk");
  const doek = el("canvas", "zw-doek");
  doek.tabIndex = 0;
  doek.setAttribute("role", "img");
  doek.setAttribute("aria-label", "Een zwengelkastje. Draai met de pijltjes naar links en rechts, spatie laat hem vanzelf draaien.");
  const kop = el("header", "zw-kop", el("h1", "", "Zwengelwerk"), knop("zw-dicht", TEKEN.kruis, () => { v.vijlOpen = false; v.kiezer = null; sluitWerkplaats(); }, "Weg uit de werkplaats"));
  const inhoud = el("div", "zw-inhoud");
  const stem = el("div", "zw-stem");
  stem.setAttribute("role", "status");
  blad.append(doek, kop, el("div", "zw-blad", inhoud), stem);
  document.body.append(blad);
  v = { doek, c: doek.getContext("2d"), kop, inhoud, stem, tab: "kastjes", tabBouw: "delen", werk: leesWerk(), krullen: [], effecten: [], rood: [], smal: [], wachtrij: [], uit: 0, breedte: 17, schud: 0, sleep: null, kiezer: null, wenk: 0 };
  try { v.wenk = localStorage.getItem("zwengel-gedraaid") ? 0 : 180; } catch {}
  v.eerste = v.wenk > 0;
  meet();
  try {
    kiesKastje(opties.begin || KASTJES[0].id);
    v.tab = v.modus === "bouw" ? "eigen" : "kastjes";
  } catch (fout) {
    console.warn("Dit kastje wil niet open", fout);
    kiesKastje(KASTJES[0].id);
  }
  bedien(doek);
  addEventListener("pagehide", bewaarAlles);
  document.addEventListener("visibilitychange", bewaarAlles);
  blad.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const alle = [...blad.querySelectorAll("canvas[tabindex], button:not(:disabled), input, a[href]")].filter((x) => x.offsetParent !== null || x === doek);
    const [eerste, laatste] = [alle[0], alle.at(-1)];
    if (e.shiftKey && document.activeElement === eerste) e.preventDefault(), laatste.focus();
    else if (!e.shiftKey && document.activeElement === laatste) e.preventDefault(), eerste.focus();
  });
  addEventListener("resize", meet);
  doek.focus({ preventScroll: true, focusVisible: false });
  document.fonts?.load("700 12px Overpass").then(() => { vergeetVellen(); if (v) vulBlad(); });
  beeldje = requestAnimationFrame(lus);
}
