// Wat een gast ziet: één lijstje van iemand anders, zonder inloggen. De code staat achter het # in de link, dus die komt
// niet bij de server terecht. Je vult één keer je naam in en tikt op wat je op je neemt.

import { LANGSTE_EXTRA, LANGSTE_NAAM, extrasVan, isCode, laat, neem, neemExtra, volgKopie, volgNeemt, zonderInlog } from "../gedeeld/gasten.js?v=3";
import { euro, notitieInhoud } from "../gedeeld/prijs.js?v=1";
import { laatMeelopen } from "../lijstjes/meelopen.js?v=1";
import { kleurVan, magneet, stukjes } from "../lijstjes/platen.js?v=1";
import { tafereel } from "../lijstjes/tafereel.js?v=1";

const $ = (id) => document.getElementById(id);
const el = (tag, klas = "", ...inhoud) => { const e = document.createElement(tag); if (klas) e.className = klas; e.append(...inhoud.flat().filter((i) => i != null && i !== false && i !== "")); return e; };
const knop = (klas, tekst, doe, label) => { const k = el("button", klas, tekst); k.type = "button"; if (label) k.setAttribute("aria-label", label); k.addEventListener("click", doe); return k; };

zonderInlog();

const NAAM = "mee-naam";
let code = "";
let kopie;
let neemt = {};
let stoppen = [];
let plaat = null;
let getekend = "";
let van = ""; // van wie het lijstje is, zodra we dat weten
let ik = "";
try { ik = localStorage.getItem(NAAM) || ""; } catch {}

// ---------- Je naam ----------
const naam = Object.assign(el("input"), { type: "text", id: "naam", maxLength: LANGSTE_NAAM, autocomplete: "given-name", value: ik, placeholder: "Je naam", enterKeyHint: "done" });
const fout = el("p", "fout");
fout.setAttribute("role", "alert");
naam.addEventListener("input", () => { ik = naam.value.trim(); fout.textContent = ""; try { localStorage.setItem(NAAM, ik); } catch {} teken(); });
naam.addEventListener("keydown", (e) => e.key === "Enter" && naam.blur());
const wieBenJe = el("div", "wie-ben-je", Object.assign(el("label", "", "Hoe heet je?"), { htmlFor: "naam" }), naam, fout);
/** Heb je je naam al ingevuld? Zo niet, dan eerst dat. */
function metNaam(doe) {
  if (ik) return doe();
  fout.textContent = "Vul eerst je naam in, dan weten ze wie het meeneemt.";
  naam.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  naam.focus({ preventScroll: true });
}
const probeer = (belofte) => Promise.resolve(belofte).catch((e) => { console.warn(e); meld("Dat lukte niet. Misschien is de uitnodiging net gestopt."); });

let klok = 0;
function meld(tekst) { const m = $("melding"); m.textContent = tekst; m.hidden = false; clearTimeout(klok); klok = setTimeout(() => { m.hidden = true; }, 4500); }

// ---------- Iets extra's ----------
const extra = Object.assign(el("input"), { type: "text", maxLength: LANGSTE_EXTRA, autocomplete: "off", placeholder: "Bijvoorbeeld een spelletje", enterKeyHint: "enter" });
extra.setAttribute("aria-label", "Neem je nog iets anders mee?");
const extraVorm = el("form", "erbij", el("i", "plus", "+"), extra, Object.assign(el("button", "neem", "Zet erbij"), { type: "submit" }));
extraVorm.addEventListener("submit", (e) => {
  e.preventDefault();
  const tekst = extra.value.trim();
  if (!tekst) return extra.focus();
  metNaam(() => { const uit = neemExtra(code, neemt, ik, tekst); if (!uit) return meld("Er staan al twintig extra dingen op, dat is het maximum."); extra.value = ""; probeer(uit); });
});

// ---------- Het blaadje ----------
const magneetplek = el("div", "magneetplek");
const beeld = el("div", "beeld");
const kop = el("h1", "naam");
const zin = el("p", "stand");
const lijst = el("div", "secties");
const extras = el("ul");
const extraVak = el("section", "extra-vak", el("div", "kop", el("h3", "", "Neem je iets anders mee?")), extras, extraVorm);

/** De lijst is weggegooid of de uitnodiging is gestopt. Wie de pagina open had staan ziet dit ook meteen. */
function verlopen() {
  const stempel = el("span", "stempel", "Verlopen");
  stempel.setAttribute("aria-hidden", "true");
  document.title = "Deze link is verlopen";
  return [stempel, el("h1", "naam", "Deze link is verlopen"), el("p", "leeg-bericht", van ? `${van} heeft het lijstje weggehaald of de uitnodiging gestopt. Je hoeft niks meer te doen.` : "Het lijstje is weggehaald of de uitnodiging is gestopt. Wil je nog meehelpen? Vraag dan om een nieuwe link.")];
}

/** Neemt iets. Was iemand anders net iets sneller, dan zeggen we wie. */
function pak(id) {
  neem(code, id, ik).catch((e) => {
    console.warn(e);
    setTimeout(() => { const wie = neemt[id]?.wie; meld(wie && wie !== ik ? `${wie} was je net voor.` : "Dat lukte niet. Misschien is de uitnodiging net gestopt."); }, 500);
  });
}
function regel(id, tekst, klaar, wie, { notitie, prijs } = {}) {
  const vanMij = wie && wie === ik;
  const rechts = klaar ? el("span", "geregeld", "Geregeld")
    : vanMij ? knop("neem mijn", "Jij", () => probeer(laat(code, id)), `${tekst}: toch niet meenemen`)
      : wie ? el("span", "iemand", wie)
        : knop("neem", "Neem ik", () => metNaam(() => pak(id)), `${tekst}: dit neem ik`);
  const erbij = [prijs && el("b", "prijs", euro(prijs)), notitie && el("span", "notitie", notitieInhoud(notitie))];
  return el("li", klaar ? "klaar" : "", el("span", "tekst-vak", el("span", "tekst", tekst), erbij.some(Boolean) && el("span", "erbij-info", erbij)), rechts);
}
function teken() {
  const vak = $("mee");
  if (!kopie) {
    vak.style.setProperty("--kleur", "#f1cd62");
    vak.replaceChildren(...(kopie === undefined ? [el("p", "leeg-bericht", "Even kijken…")] : verlopen()));
    return;
  }
  document.title = kopie.naam;
  van = kopie.van || "";
  vak.style.setProperty("--kleur", kleurVan(kopie.kleur));
  const dingen = Object.entries(kopie.dingen || {}).map(([id, d]) => ({ ...d, id })).sort((a, b) => a.volg - b.volg);
  const kopjes = [{ id: "", naam: "" }, ...Object.entries(kopie.kopjes || {}).map(([id, k]) => ({ ...k, id })).sort((a, b) => a.volg - b.volg)];
  // Het plaatje wordt voller van alles wat geregeld is of waar een naam bij staat
  const nu = stukjes(dingen.filter((d) => d.klaar || neemt[d.id]).length, dingen.length);
  const plaatje = `${code}|${kopie.plaat}|${kopie.naam}`;
  if (plaatje !== getekend) {
    getekend = plaatje;
    plaat = tafereel(kopie.plaat, nu, Math.min(320, innerWidth * 0.68));
    beeld.replaceChildren(plaat);
    laatMeelopen(beeld, plaat);
    plaat.klaarleggen();
    magneetplek.replaceChildren(magneet(kopie.plaat, kopie.naam, { maat: 1.3 }));
  } else plaat.zet(nu);
  kop.textContent = kopie.naam;
  const over = dingen.filter((d) => !d.klaar && !neemt[d.id]).length;
  zin.textContent = `${kopie.van} vraagt of je wilt helpen. ${over ? `Er ${over === 1 ? "is nog 1 ding" : `zijn nog ${over} dingen`} over.` : "Alles is al verdeeld."}`;
  lijst.replaceChildren(...kopjes.map((k) => { const van = dingen.filter((d) => d.kop === k.id); return van.length && el("section", "", k.naam && el("div", "kop", el("h3", "", k.naam)), el("ul", "", van.map((d) => regel(d.id, d.tekst, d.klaar, neemt[d.id]?.wie, d)))); }).filter(Boolean));
  extras.replaceChildren(...extrasVan(neemt).map((x) => regel(x.id, x.tekst, false, x.wie)));
  if (!vak.contains(naam)) vak.replaceChildren(magneetplek, beeld, kop, zin, wieBenJe, lijst, extraVak);
}

function begin() {
  stoppen.forEach((stop) => stop());
  code = decodeURIComponent(location.hash.slice(1));
  [kopie, neemt, getekend, van, stoppen] = [undefined, {}, "", "", []];
  $("mee").replaceChildren();
  teken();
  if (!isCode(code)) { kopie = null; return teken(); }
  const mis = (e) => { console.warn(e); if (!kopie) { kopie = null; teken(); } };
  stoppen = [volgKopie(code, (k) => { kopie = k; teken(); }, mis), volgNeemt(code, (n) => { neemt = n; teken(); }, mis)];
}
addEventListener("hashchange", begin);
begin();
