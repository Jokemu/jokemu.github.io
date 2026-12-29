// De koelkast: elk lijstje is een blaadje onder een magneet. Je maakt ze zelf, leeg of van een sjabloon, en streept af wat
// klaar is. Het adres van een lijstje is lijstjes/#<id>, dus een tegel op het beginscherm kan er recht naartoe.

import { GEBRUIKERS, naamVan } from "../gedeeld/firebase.js";
import { extrasVan, laat, volgNeemt } from "../gedeeld/gasten.js?v=3";
import { bijInlogWijziging } from "../gedeeld/inloggen.js";
import { WEG, volgLijstjes } from "../gedeeld/lijstjes.js?v=3";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";
import { centen, euro, kaleEuro, notitieInhoud } from "../gedeeld/prijs.js?v=1";
import { magZien } from "../gedeeld/proef.js?v=4";
import { GROEPEN, KLEUREN, PLATEN, isDonker, kleurVan, magneet, plaatVan, stukjes } from "./platen.js?v=1";
import { magneetLetters } from "./magneetletters.js?v=1";
import { laatMeelopen } from "./meelopen.js?v=1";
import { tafereel } from "./tafereel.js?v=1";
import { SJABLONEN } from "./sjablonen.js?v=1";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("lijstjes");
document.getElementById("kop").innerHTML = magneetLetters("Lijstjes");

const $ = (id) => document.getElementById(id);
const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.flat().filter((i) => i != null && i !== false && i !== ""));
  return e;
};
const knop = (klas, tekst, doe, label) => {
  const k = el("button", klas, tekst);
  k.type = "button";
  if (label) k.setAttribute("aria-label", label);
  k.addEventListener("click", doe);
  return k;
};
/** Zet kinderen op volgorde zonder ze aan te raken als ze al goed staan. Dan blijft het toetsenbord open. */
function plaats(ouder, kinderen) {
  kinderen.forEach((kind, i) => { if (ouder.children[i] !== kind) ouder.insertBefore(kind, ouder.children[i] || null); });
  while (ouder.children.length > kinderen.length) ouder.lastElementChild.remove();
}
/** Hoe scheef een blaadje hangt. Voor hetzelfde lijstje altijd even scheef. */
const scheef = (id) => ([...id].reduce((som, t) => (som * 31 + t.charCodeAt(0)) % 97, 7) / 97 - 0.5) * 3.2;

let kast = null; // volgLijstjes
let stand = { lijsten: [], sjablonen: [], lukt: true };
let ik = "";
let ander = "";
let openId = null;
let viaDeur = false; // kwam je bij het lijstje vanaf de deur, of recht vanaf het beginscherm?
let wijzigt = false; // regels aanpassen
let gasten = { code: "", neemt: {}, stop: null }; // wat gasten op zich nemen, van het open lijstje

const lijst = (id) => stand.lijsten.find((l) => l.id === id);
const hoeveel = (l) => (!l.totaal ? "Nog leeg" : l.af ? "Alles af" : `${l.klaar} van ${l.totaal}`);

// ---------------------------------------------------------------------------
// De deur met alle blaadjes
// ---------------------------------------------------------------------------

function tekenDeur() {
  const { lijsten } = stand;
  $("deur").replaceChildren(...(lijsten.length ? lijsten.map(blaadje) : [leeg()]));
}

function blaadje(l) {
  const open = l.dingen.filter((d) => !d.klaarOp);
  const a = el("a", l.af ? "blaadje af" : "blaadje",
    magneet(l.plaat, l.naam),
    el("span", "strook"),
    el("h2", "", l.naam),
    open.length > 0 && el("ul", "", ...open.slice(0, 4).map((d) => el("li", "", d.tekst))),
    el("p", "", l.af ? "Alles af" : [hoeveel(l), l.eigen && ", alleen voor jou"]));
  a.href = `#${l.id}`;
  a.addEventListener("click", () => { viaDeur = true; });
  a.style.setProperty("--kleur", kleurVan(l.kleur));
  a.classList.toggle("lang", /\S{13}/.test(l.naam));
  a.style.setProperty("--scheef", `${scheef(l.id)}deg`);
  return a;
}
function leeg() {
  const v = el("div", "blaadje leeg", magneet("slinger", "L"), el("span", "strook"), el("h2", "", "Nog niks te doen"), el("p", "", "Maak een lijstje voor een etentje, een weekendje weg of wat er nog in huis moet gebeuren. Je kunt leeg beginnen of met een sjabloon."), knop("hoofd", "Nieuw lijstje", () => openKaart()));
  v.style.setProperty("--kleur", KLEUREN.geel);
  return v;
}

// ---------------------------------------------------------------------------
// Eén lijstje van dichtbij
// ---------------------------------------------------------------------------

let g = null; // de onderdelen van het open blaadje, zodat alleen verandert wat er verandert

function maakGroot(l) {
  const vak = $("groot");
  g = { id: l.id, klaar: 0, open: "", plaatje: "", secties: new Map(), regels: new Map() };
  g.magneet = el("div", "magneetplek");
  g.teller = el("span", "teller");
  g.teller.setAttribute("aria-hidden", "true");
  g.beeld = el("div", "beeld", g.teller);
  g.naam = el("h2");
  g.stand = el("p", "stand");
  g.lijst = el("div", "secties");
  g.nodig = knop("nodig-uit", "", () => openGasten(lijst(l.id)));
  g.extras = el("ul");
  g.extraVak = el("section", "extra-vak", el("div", "kop", el("h3", "", "Nemen gasten nog mee")), g.extras);
  g.totaal = el("dl", "totaal");
  g.kopje = erbijVeld("Nieuw kopje", "Kopje", (teksten) => { const kop = kast.kopje(l.id, teksten[0]); g.secties.get(kop)?.erbij.querySelector("input").focus(); });
  g.kopje.classList.add("nieuw-kopje");
  g.wijzig = knop("gewoon", "", () => { wijzigt = !wijzigt; werkGroot(); if (!wijzigt) document.activeElement?.blur?.(); });
  g.tegel = knop("gewoon", "", () => { const nu = lijst(l.id); kast.pasAan(l.id, { eigen: nu.eigen, tegel: !nu.tegel }); meld(nu.tegel ? `${nu.naam} is weg van je beginscherm.` : `${nu.naam} staat nu op je beginscherm.`); });
  g.onder = el("div", "onder", g.wijzig, g.tegel, knop("gewoon", "Lijstje aanpassen", () => openKaart(lijst(l.id))), knop("gewoon rood", "Weggooien", () => vraagWeg(lijst(l.id))));
  vak.replaceChildren(g.magneet, g.beeld, g.naam, el("div", "stand-rij", g.stand, g.nodig), g.lijst, g.totaal, g.extraVak, g.kopje, g.onder);
}

function werkGroot() {
  const l = lijst(openId);
  if (!l) return;
  if (g?.id !== l.id) maakGroot(l);
  const vak = $("groot");
  const kleur = kleurVan(l.kleur);
  vak.style.setProperty("--kleur", kleur);
  vak.classList.toggle("wijzigt", wijzigt);
  document.title = l.naam;
  g.naam.textContent = l.naam;
  g.stand.textContent = [l.totaal ? (l.af ? "Alles af" : `${l.klaar} van ${l.totaal} klaar`) : "Zet er maar iets op", l.prijs && `samen ${euro(l.prijs)}`, l.eigen && "alleen voor jou"].filter(Boolean).join(", ");
  g.beeld.classList.toggle("donker", isDonker(kleur));
  g.teller.textContent = !l.totaal ? "" : l.af ? "Alles af" : `${l.klaar} van ${l.totaal}`;
  const stuks = stukjes(l.klaar, l.totaal);
  const plaatje = `${plaatVan(l.plaat)}|${l.naam}`;
  if (g.plaatje !== plaatje) {
    const vak = tafereel(l.plaat, stuks, Math.min(320, innerWidth * 0.68));
    g.beeld.replaceChildren(vak, g.teller);
    laatMeelopen(g.beeld, vak);
    vak.klaarleggen();
    g.magneet.replaceChildren(magneet(l.plaat, l.naam, { maat: 1.3 }));
    Object.assign(g, { plaatje, vak, stuks });
  } else if (g.stuks !== stuks) {
    g.stuks = stuks;
    g.vak.zet(stuks);
  } else if (l.klaar > g.klaar) g.vak.hup(); // bij een lange lijst hoort niet bij elk vinkje een nieuw stukje
  g.klaar = l.klaar;
  const over = l.prijs - l.prijsKlaar;
  g.totaal.hidden = !l.prijs;
  g.totaal.replaceChildren(el("dt", "", "Samen"), el("dd", "", euro(l.prijs)), ...(l.prijsKlaar && over ? [el("dt", "nog", "Nog te gaan"), el("dd", "nog", euro(over))] : []));
  g.tegel.textContent = l.tegel ? "Haal van beginscherm" : "Zet op beginscherm";
  g.tegel.hidden = wijzigt;
  g.wijzig.textContent = wijzigt ? "Klaar met aanpassen" : "Regels aanpassen";

  volgGasten(l);
  const helpers = new Set(Object.values(gasten.neemt).map((n) => n.wie));
  g.nodig.textContent = !l.gast ? "Uitnodigen" : helpers.size ? `${helpers.size} ${helpers.size === 1 ? "gast helpt" : "gasten helpen"}` : "Uitgenodigd";
  const extras = extrasVan(gasten.neemt);
  g.extraVak.hidden = !extras.length;
  g.extras.replaceChildren(...extras.map((x) => el("li", "", el("span", "tekst", x.tekst), el("small", "", x.wie), knop("kruis", "×", () => laat(gasten.code, x.id).catch(() => {}), `${x.tekst} weghalen`))));

  // Eerst wat onder geen kopje hoort, dan de kopjes. Zonder kopjes is er gewoon één lange lijst.
  const los = l.dingen.some((d) => !d.kop);
  const koppen = [...(los || !l.kopjes.length ? [{ id: "", naam: "" }] : []), ...l.kopjes];
  for (const id of g.secties.keys()) if (!koppen.some((k) => k.id === id)) g.secties.delete(id);
  for (const id of g.regels.keys()) if (!l.dingen.some((d) => d.id === id)) g.regels.delete(id);
  plaats(g.lijst, koppen.map((k) => {
    const s = g.secties.get(k.id) || maakSectie(l.id, k.id);
    werkSectie(s, l, k);
    return s.vak;
  }));
}

/** Luistert mee met wat gasten op zich nemen, zolang dit lijstje openstaat. */
function volgGasten(l) {
  const code = l?.gast?.code || "";
  if (gasten.code === code) return;
  gasten.stop?.();
  gasten = { code, neemt: {}, stop: null };
  if (code) gasten.stop = volgNeemt(code, (neemt) => { if (gasten.code === code) { gasten.neemt = neemt; werkGroot(); } }, (e) => console.warn("Gasten:", e?.code || e));
}

function maakSectie(id, kop) {
  const s = { ul: el("ul"), erbij: erbijVeld("Erbij zetten", "Zet er iets bij", (teksten) => kast.erbij(id, kop, teksten)) };
  s.ul.dataset.kop = kop;
  s.titel = el("h3");
  s.naam = Object.assign(el("input", "kopnaam"), { type: "text", maxLength: 60, autocomplete: "off" });
  s.naam.setAttribute("aria-label", "Naam van het kopje");
  s.naam.addEventListener("change", () => s.naam.value.trim() && kast.kop(id, kop, { naam: s.naam.value.trim() }));
  s.weg = knop("kruis", "×", () => {
    const [oud, l] = [kast.rauw(id), lijst(id)];
    for (const d of l.dingen.filter((q) => q.kop === kop)) kast.ding(id, d.id, WEG);
    kast.kop(id, kop, WEG);
    meld("Kopje weggehaald.", () => kast.zetTerug(id, l.eigen, oud));
  }, "Kopje weghalen, met alles eronder");
  s.kop = el("div", "kop", s.titel, s.naam, s.weg);
  s.vak = el("section", "", s.kop, s.ul, s.erbij);
  g.secties.set(kop, s);
  return s;
}
function werkSectie(s, l, k) {
  s.kop.hidden = !k.id;
  s.titel.textContent = k.naam;
  s.titel.hidden = wijzigt;
  s.naam.hidden = s.weg.hidden = !wijzigt;
  if (document.activeElement !== s.naam) s.naam.value = k.naam;
  plaats(s.ul, l.dingen.filter((d) => d.kop === k.id).map((d) => { const r = g.regels.get(d.id) || maakRegel(l.id, d.id); werkRegel(r, l, d); return r.li; }));
}

function maakRegel(id, ding) {
  const r = {};
  r.vink = Object.assign(el("input"), { type: "checkbox" });
  r.vink.addEventListener("change", () => { navigator.vibrate?.(r.vink.checked ? 14 : 6); kast.vink(id, ding, r.vink.checked); });
  r.tekst = el("span", "tekst");
  r.neemt = el("em");
  r.wie = el("small");
  r.notitie = el("span", "notitie");
  r.prijs = el("b", "prijs");
  r.label = el("label", "", r.vink, el("i", "vakje"), el("span", "tekst-vak", r.tekst, r.notitie, r.neemt), el("span", "rechts", r.prijs, r.wie));
  r.meer = knop("puntjes", "", () => { g.open = g.open === ding ? "" : ding; werkGroot(); if (g.open) (r.notitieVeld.value ? r.prijsVeld : r.notitieVeld).focus({ preventScroll: true }); });
  r.meer.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="18" cy="12" r="1.7" /></svg>`;
  // Notitie en prijs, uitklapbaar onder de regel
  const invul = (naam, voorbeeld, doe, meer) => {
    const veld = Object.assign(el("input"), { type: "text", autocomplete: "off", placeholder: voorbeeld, enterKeyHint: "done", ...meer });
    veld.addEventListener("change", () => doe(veld.value.trim()));
    veld.addEventListener("keydown", (e) => { if (e.key === "Enter") { veld.blur(); if (!r.fout.textContent) { g.open = ""; werkGroot(); } } });
    return veld;
  };
  r.fout = el("p", "fout");
  r.fout.setAttribute("role", "alert");
  r.notitieVeld = invul("Notitie", "Waar, welke maat, een link…", (tekst) => kast.ding(id, ding, { notitie: tekst || WEG }), { maxLength: 300 });
  r.prijsVeld = invul("Prijs", "0,00", (tekst) => {
    const prijs = centen(tekst);
    r.fout.textContent = tekst && !prijs ? "Vul een bedrag in, zoals 12,50." : "";
    if (!r.fout.textContent) kast.ding(id, ding, { prijs: prijs || WEG });
  }, { inputMode: "decimal", maxLength: 12 });
  r.paneel = el("div", "paneel", el("label", "", el("span", "", "Notitie"), r.notitieVeld), el("label", "bedrag", el("span", "", "Prijs"), el("i", "", "€"), r.prijsVeld), r.fout);
  r.sleep = knop("sleep", "", () => {}, "Verslepen");
  r.sleep.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14" /></svg>`;
  r.veld = Object.assign(el("input"), { type: "text", maxLength: 200, autocomplete: "off" });
  r.veld.setAttribute("aria-label", "Regel aanpassen");
  r.veld.addEventListener("change", () => (r.veld.value.trim() ? kast.ding(id, ding, { tekst: r.veld.value.trim() }) : weg()));
  r.veld.addEventListener("keydown", (e) => e.key === "Enter" && r.veld.blur());
  const weg = () => {
    const oud = kast.rauw(id).dingen[ding];
    kast.ding(id, ding, WEG);
    meld("Weggehaald.", () => kast.ding(id, ding, oud));
  };
  r.weg = knop("kruis", "×", weg, "Weghalen");
  r.li = el("li", "", r.label, r.meer, r.sleep, r.veld, r.weg, r.paneel);
  r.li.dataset.ding = ding;
  koppelSlepen(r.sleep, r.li, id);
  g.regels.set(ding, r);
  return r;
}
function werkRegel(r, l, d) {
  r.li.classList.toggle("klaar", Boolean(d.klaarOp));
  r.vink.checked = Boolean(d.klaarOp);
  r.tekst.textContent = d.tekst;
  const wie = gasten.neemt[d.id]?.wie;
  r.neemt.textContent = wie ? `${wie} neemt dit` : "";
  r.wie.textContent = d.klaarOp && !l.eigen && d.klaarDoor ? naamVan(d.klaarDoor) : "";
  if (document.activeElement !== r.veld) r.veld.value = d.tekst;
  if (r.notitieNu !== (d.notitie || "")) { r.notitieNu = d.notitie || ""; r.notitie.replaceChildren(...notitieInhoud(r.notitieNu)); }
  r.prijs.textContent = d.prijs ? euro(d.prijs) : "";
  const open = g.open === d.id && !wijzigt;
  r.paneel.hidden = !open;
  r.meer.hidden = wijzigt;
  r.meer.setAttribute("aria-expanded", String(open));
  r.meer.setAttribute("aria-label", `Notitie en prijs bij ${d.tekst}`);
  if (document.activeElement !== r.notitieVeld) r.notitieVeld.value = d.notitie || "";
  if (document.activeElement !== r.prijsVeld && !r.fout.textContent) r.prijsVeld.value = kaleEuro(d.prijs);
  r.label.hidden = wijzigt;
  r.sleep.hidden = r.veld.hidden = r.weg.hidden = !wijzigt;
}

/** Een veld om iets bij te zetten. Enter zet het erbij en je kunt meteen verder typen. Meer regels plakken mag ook. */
function erbijVeld(label, voorbeeld, doe) {
  const veld = Object.assign(el("input"), { type: "text", maxLength: 200, placeholder: voorbeeld, autocomplete: "off", enterKeyHint: "enter" });
  veld.setAttribute("aria-label", label);
  const zet = (tekst) => {
    const teksten = tekst.split(/\r?\n/).map((t) => t.replace(/^(?:\s*(?:[-*•☐☑✓]|\[.?\])\s*)+/, "").trim().slice(0, 200)).filter(Boolean);
    if (!teksten.length) return;
    veld.value = "";
    doe(teksten);
  };
  const vorm = el("form", "erbij", el("i", "plus", "+"), veld);
  vorm.addEventListener("submit", (e) => { e.preventDefault(); zet(veld.value); });
  veld.addEventListener("blur", () => zet(veld.value)); // vergeten op Enter te drukken? Dan staat het er toch
  veld.addEventListener("paste", (e) => { const tekst = e.clipboardData?.getData("text") || ""; if (/\n/.test(tekst.trim())) { e.preventDefault(); zet(veld.value + tekst); } });
  return vorm;
}

/** Regels verslepen, ook naar een ander kopje. */
function koppelSlepen(greep, li, id) {
  greep.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    greep.setPointerCapture(e.pointerId);
    li.classList.add("sleept");
    let [y, bezig] = [e.clientY, true];
    const schuif = () => {
      const rijen = [...g.lijst.querySelectorAll("li")].filter((q) => q !== li);
      const lijsten = [...g.lijst.querySelectorAll("ul")];
      // Het laatste kopje dat boven de vinger begint, en daarin de eerste regel onder de vinger
      const ul = lijsten.filter((q) => q.parentElement.getBoundingClientRect().top < y).at(-1) || lijsten[0];
      const na = rijen.find((q) => q.parentElement === ul && q.getBoundingClientRect().top + q.offsetHeight / 2 > y) || null;
      if (li.parentElement !== ul || li.nextElementSibling !== na) ul.insertBefore(li, na);
    };
    const beweeg = (ev) => { y = ev.clientY; schuif(); };
    const loop = () => {
      if (!bezig) return;
      const hard = y < 110 ? y - 110 : y > innerHeight - 110 ? y - innerHeight + 110 : 0;
      if (hard) { scrollBy(0, hard / 9); schuif(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    const klaar = () => {
      bezig = false;
      greep.removeEventListener("pointermove", beweeg);
      li.classList.remove("sleept");
      const volg = (q) => lijst(id)?.dingen.find((d) => d.id === q?.dataset.ding)?.volg;
      const [voor, na] = [volg(li.previousElementSibling), volg(li.nextElementSibling)];
      kast.ding(id, li.dataset.ding, { kop: li.parentElement.dataset.kop, volg: voor != null && na != null ? (voor + na) / 2 : voor != null ? voor + 1 : na != null ? na - 1 : 0 });
    };
    greep.addEventListener("pointermove", beweeg);
    greep.addEventListener("lostpointercapture", klaar, { once: true });
  });
}

// ---------------------------------------------------------------------------
// Een lijstje maken of aanpassen
// ---------------------------------------------------------------------------

function openKaart(l = null) {
  const vorm = $("kaart-vorm");
  const keuze = l ? { naam: l.naam, kleur: l.kleur, plaat: plaatVan(l.plaat), eigen: l.eigen, tegel: Boolean(l.tegel) } : { naam: "", kleur: "geel", plaat: "slinger", eigen: false, tegel: false };
  let sjabloon = null;
  let zelfNaam = Boolean(l);

  const naam = Object.assign(el("input"), { type: "text", id: "lijst-naam", maxLength: 40, autocomplete: "off", value: keuze.naam, placeholder: "Bijvoorbeeld Kerstdiner" });
  naam.addEventListener("input", () => { zelfNaam = Boolean(naam.value.trim()); fout.textContent = ""; letters(); });
  const fout = el("p", "fout");
  fout.setAttribute("role", "alert");
  /** Een rij knoppen waarvan er één aan staat. `opties` is [waarde, inhoud, label]. */
  const rij = (klas, titel, opties, nu, kies) => {
    const r = el("div", klas, ...opties.map(([waarde, inhoud, label]) => { const k = knop("", inhoud, () => { zet(waarde); kies(waarde); }, label); k.dataset.waarde = waarde; return k; }));
    r.setAttribute("role", "group");
    r.setAttribute("aria-label", titel);
    const zet = (waarde) => { for (const k of r.children) if (k.dataset.waarde != null) k.setAttribute("aria-pressed", String(k.dataset.waarde === String(waarde))); };
    zet(nu);
    return Object.assign(r, { zet });
  };

  const kleuren = rij("kleuren", "Kleur", Object.keys(KLEUREN).map((k) => [k, el("i"), k[0].toUpperCase() + k.slice(1)]), keuze.kleur, (k) => { keuze.kleur = k; eigenKleur.parentElement.setAttribute("aria-pressed", "false"); });
  [...kleuren.children].forEach((k) => k.style.setProperty("--kleur", KLEUREN[k.dataset.waarde]));
  const eigenKleur = Object.assign(el("input"), { type: "color", value: kleurVan(keuze.kleur) });
  eigenKleur.setAttribute("aria-label", "Zelf een kleur kiezen");
  const zelf = el("label", "zelf", eigenKleur);
  zelf.setAttribute("aria-pressed", String(!KLEUREN[keuze.kleur]));
  if (!KLEUREN[keuze.kleur]) zelf.style.setProperty("--kleur", kleurVan(keuze.kleur));
  eigenKleur.addEventListener("input", () => { keuze.kleur = eigenKleur.value; kleuren.zet(""); zelf.style.setProperty("--kleur", eigenKleur.value); zelf.setAttribute("aria-pressed", "true"); });
  kleuren.append(zelf);

  // De plaatjes, in groepjes
  const plaatKnop = (p) => { const k = knop("", magneet(p, naam.value || "A"), () => { keuze.plaat = p; kiesPlaat(p); }, PLATEN[p].naam); k.dataset.waarde = p; k.title = PLATEN[p].naam; return k; };
  const platen = el("div", "platen", ...Object.entries(GROEPEN).flatMap(([groep, lijst]) => { const vak = el("div", "", ...lijst.map(plaatKnop)); vak.setAttribute("role", "group"); vak.setAttribute("aria-label", groep); return [el("span", "", groep), vak]; }));
  const kiesPlaat = (p) => { for (const k of platen.querySelectorAll("button")) k.setAttribute("aria-pressed", String(k.dataset.waarde === p)); };
  kiesPlaat(keuze.plaat);
  const letters = () => platen.querySelector('[data-waarde="slinger"]').replaceChildren(magneet("slinger", naam.value || "A"));

  const alle = [...stand.sjablonen.map((s) => ({ ...s, mijn: true })), ...SJABLONEN];
  const uitleg = el("p", "uitleg");
  const sjabloonWeg = knop("stil", "Dit sjabloon weggooien", () => { kast.gooiSjabloonWeg(sjabloon.id); openKaart(); });
  sjabloonWeg.hidden = true;
  const begin = rij("sjablonen", "Begin met", [["", [el("i", "leeg-blad"), "Leeg"]], ...alle.map((s) => [s.id, [magneet(s.plaat, s.naam), s.naam]])], "", (id) => {
    sjabloon = alle.find((s) => s.id === id) || null;
    sjabloonWeg.hidden = !sjabloon?.mijn;
    const [koppen, dingen] = [sjabloon?.kopjes.filter((k) => k.naam).length, sjabloon?.kopjes.reduce((som, k) => som + (k.dingen?.length || 0), 0)];
    uitleg.textContent = sjabloon ? `${[dingen && `${dingen} dingen om te doen`, koppen && `${koppen} kopjes`].filter(Boolean).join(" en ")}. Daarna kun je alles nog veranderen.` : "";
    if (!zelfNaam) naam.value = sjabloon?.naam || "";
    if (sjabloon) { Object.assign(keuze, { kleur: sjabloon.kleur, plaat: plaatVan(sjabloon.plaat) }); kleuren.zet(sjabloon.kleur); kiesPlaat(keuze.plaat); zelf.setAttribute("aria-pressed", String(!KLEUREN[sjabloon.kleur])); if (!KLEUREN[sjabloon.kleur]) zelf.style.setProperty("--kleur", kleurVan(sjabloon.kleur)); }
    letters();
  });
  // Kleur en plaatje staan achter één regel, want een sjabloon kiest ze al
  const nu = el("span", "nu");
  const toonNu = () => { nu.style.setProperty("--kleur", kleurVan(keuze.kleur)); nu.replaceChildren(magneet(keuze.plaat, naam.value || "A")); };
  const uiterlijk = el("details", "uiterlijk", el("summary", "", nu, el("span", "", "Kleur en plaatje")), kleuren, platen);
  toonNu();
  vorm.oninput = vorm.onclick = toonNu;
  const wie = rij("wie", "Van wie", [["samen", `Samen met ${ander}`], ["eigen", "Alleen voor mij"]], keuze.eigen ? "eigen" : "samen", (w) => { keuze.eigen = w === "eigen"; });
  const tegel = Object.assign(el("input"), { type: "checkbox", checked: keuze.tegel });
  tegel.addEventListener("change", () => { keuze.tegel = tegel.checked; });

  const veld = (titel, ...inhoud) => el("div", "veld", el("span", "veldnaam", titel), ...inhoud);
  const dicht = knop("sluiten", "", () => $("kaart").close(), "Sluiten");
  dicht.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const titel = el("h2", "", l ? "Lijstje aanpassen" : "Nieuw lijstje");
  titel.id = "kaart-titel";
  vorm.replaceChildren(...[
    dicht, titel,
    !l && veld("Begin met", begin, uitleg, sjabloonWeg),
    el("div", "veld", Object.assign(el("label", "veldnaam", "Naam"), { htmlFor: "lijst-naam" }), naam, fout),
    uiterlijk,
    veld("Voor wie?", wie),
    el("label", "schuif", tegel, el("i"), el("span", "", el("b", "", "Op het beginscherm"), "Als tegel, of als strookje in het dashboard van de garage. Is alles af, dan gaat hij vanzelf weer weg.")),
    Object.assign(el("button", "hoofd", l ? "Bewaar" : "Hang op"), { type: "submit" }),
    l && el("div", "meer",
      l.klaar > 0 && knop("gewoon", "Alle vinkjes weg", () => { const oud = kast.rauw(l.id); kast.opnieuw(l.id); $("kaart").close(); meld("Alle vinkjes zijn weg.", () => kast.zetTerug(l.id, lijst(l.id)?.eigen, oud)); }),
      l.totaal + l.kopjes.length > 0 && knop("gewoon", "Bewaar als sjabloon", () => { kast.maakSjabloon(l.id); $("kaart").close(); meld(`${l.naam} staat nu bij de sjablonen.`); })),
  ].filter(Boolean));
  vorm.onsubmit = (e) => {
    e.preventDefault();
    keuze.naam = naam.value.trim();
    if (!keuze.naam) { fout.textContent = "Geef het lijstje een naam."; return naam.focus(); }
    $("kaart").close();
    if (l) return kast.pasAan(l.id, keuze);
    viaDeur = true;
    history.pushState(null, "", `#${kast.maak({ ...keuze, kopjes: sjabloon?.kopjes })}`);
    toon();
  };
  if (!$("kaart").open) $("kaart").showModal();
  $("kaart").scrollTop = 0;
  titel.tabIndex = -1;
  titel.focus({ preventScroll: true });
}
/** Mensen van buiten uitnodigen: een geheime link, en kiezen wat ze zien. */
/** Weggooien kan niet terug, en voor gasten vervalt de link. Daarom eerst vragen. */
function vraagWeg(l) {
  const vorm = $("kaart-vorm");
  const titel = el("h2", "", `${l.naam} weggooien?`);
  titel.id = "kaart-titel";
  const namen = [...new Set(Object.values(gasten.neemt).map((n) => n.wie))];
  const helpers = namen.length > 1 ? `${namen.slice(0, -1).join(", ")} en ${namen.at(-1)} helpen` : `${namen[0]} helpt`;
  const uitleg = [
    l.totaal ? `Alles wat erop staat is dan weg${l.eigen ? "" : `, ook voor ${ander}`}. Dit kun je niet terugdraaien.` : "Dit kun je niet terugdraaien.",
    l.gast && `${namen.length ? `${helpers} hier nu mee. ` : ""}De link van de uitnodiging verloopt meteen.`,
  ].filter(Boolean);
  vorm.onsubmit = (e) => e.preventDefault();
  vorm.oninput = vorm.onclick = null;
  const niet = knop("gewoon", "Toch niet", () => $("kaart").close());
  vorm.replaceChildren(titel, ...uitleg.map((zin) => el("p", "uitleg", zin)), el("div", "zeker",
    knop("hoofd gevaar", "Ja, weggooien", () => { $("kaart").close(); kast.gooiWeg(l.id, Object.keys(gasten.neemt)); naarDeur(); meld(`${l.naam} is weg.`); }), niet));
  $("kaart").showModal();
  $("kaart").scrollTop = 0;
  niet.focus({ preventScroll: true });
}

function openGasten(l) {
  const vorm = $("kaart-vorm");
  const adres = (code) => new URL(`../mee/#${code}`, location.href.split("#")[0]).href;
  const titel = el("h2", "", "Mensen uitnodigen");
  titel.id = "kaart-titel";
  const fout = el("p", "fout");
  fout.setAttribute("role", "alert");
  const dicht = knop("sluiten", "", () => $("kaart").close(), "Sluiten");
  dicht.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

  // Welke kopjes ze zien. Wat onder geen kopje staat is ook een keuze, als er kopjes zijn.
  const koppen = [...(l.dingen.some((d) => !d.kop) ? [{ id: "", naam: "Zonder kopje" }] : []), ...l.kopjes];
  const aan = new Set(l.gast?.kopjes || koppen.map((k) => k.id));
  const kiesbaar = l.kopjes.length > 0 && koppen.length > 1;
  const kopjes = () => (aan.size === koppen.length ? null : [...aan]);
  const keuzes = el("div", "zien", ...koppen.map((k) => {
    const b = knop("", k.naam, async () => {
      if (aan.has(k.id) && aan.size === 1) return;
      if (aan.has(k.id)) aan.delete(k.id); else aan.add(k.id);
      b.setAttribute("aria-pressed", String(aan.has(k.id)));
      if (lijst(l.id)?.gast) probeer();
    });
    b.setAttribute("aria-pressed", String(aan.has(k.id)));
    return b;
  }));
  keuzes.setAttribute("role", "group");
  keuzes.setAttribute("aria-label", "Wat mogen ze zien?");

  const link = Object.assign(el("input"), { type: "text", readOnly: true });
  link.setAttribute("aria-label", "De link");
  link.addEventListener("focus", () => link.select());
  const deel = knop("hoofd", "", async () => {
    if (!lijst(l.id)?.gast && !(await probeer())) return;
    const url = adres(lijst(l.id).gast.code);
    try {
      if (navigator.share) return await navigator.share({ title: l.naam, text: `${l.naam}: wat neem jij mee?`, url });
      await navigator.clipboard.writeText(url);
      deel.textContent = "Gekopieerd";
      setTimeout(() => { deel.textContent = "Kopieer de link"; }, 2500);
    } catch { link.focus(); } // afgebroken, of kopiëren mag niet: dan staat de link er nog om zelf te pakken
  });
  const stop = knop("gewoon rood", "Stop met uitnodigen", async () => {
    $("kaart").close();
    await kast.stopUitnodigen(l.id, Object.keys(gasten.neemt)).catch((e) => console.warn(e));
    meld("De link werkt niet meer.");
  });
  const linkVak = el("div", "veld", el("span", "veldnaam", "De link"), link);
  function werk() {
    const code = lijst(l.id)?.gast?.code;
    linkVak.hidden = stop.hidden = !code;
    if (code) link.value = adres(code);
    deel.textContent = !code ? "Maak een link" : navigator.share ? "Deel de link" : "Kopieer de link";
  }
  async function probeer() {
    try { await kast.nodigUit(l.id, kopjes()); fout.textContent = ""; werk(); return true; }
    catch (e) { console.warn(e); fout.textContent = e?.code === "permission-denied" ? "Dit mag nog niet van de database. Plak eerst de nieuwe regels in Firebase." : "Dat lukte niet. Check je internet en probeer het nog een keer."; return false; }
  }
  vorm.onsubmit = (e) => e.preventDefault();
  vorm.oninput = vorm.onclick = null;
  vorm.replaceChildren(...[
    dicht, titel,
    el("p", "uitleg", `Wie de link heeft, ziet alleen ${l.naam} en kan zijn naam zetten bij wat hij op zich neemt. Inloggen hoeft niet, en bij de rest van de site komen ze niet.`),
    kiesbaar && el("div", "veld", el("span", "veldnaam", "Wat mogen ze zien?"), keuzes),
    linkVak, fout, deel, stop,
  ].filter(Boolean));
  werk();
  $("kaart").showModal();
  $("kaart").scrollTop = 0;
  titel.tabIndex = -1;
  titel.focus({ preventScroll: true });
}
$("kaart").addEventListener("click", (e) => e.target === $("kaart") && $("kaart").close()); // naast de kaart getikt
$("knop-nieuw").addEventListener("click", () => openKaart());

// ---------------------------------------------------------------------------
// Heen en weer tussen de deur en een lijstje
// ---------------------------------------------------------------------------

const naarDeur = () => { if (location.hash) history.pushState(null, "", location.pathname + location.search); toon(); };

let deurStand = 0;
function toon() {
  const id = decodeURIComponent(location.hash.slice(1));
  const l = id && lijst(id);
  const was = openId;
  if (!was && l) deurStand = scrollY;
  openId = l ? id : null;
  if (was !== openId) wijzigt = false;
  $("deur").hidden = Boolean(l);
  $("groot").hidden = !l;
  $("pagina").classList.toggle("dichtbij", Boolean(l));
  $("knop-nieuw").hidden = !ik || Boolean(l) || !stand.lijsten.length;
  if (l) werkGroot();
  else { volgGasten(null); g = null; document.title = "Lijstjes"; tekenDeur(); }
  if (was !== openId) scrollTo(0, l ? 0 : deurStand);
}
addEventListener("popstate", toon); // ook bij een tik op een blaadje
// De terugknop gaat van een lijstje eerst naar de deur, tenzij je recht vanaf het beginscherm kwam
document.addEventListener("click", (e) => {
  if (!e.target.closest?.(".terug, .terug-glas") || !openId || !viaDeur) return;
  e.preventDefault();
  naarDeur();
}, true);

let meldKlok = 0;
/** Een zinnetje onderin, met de kans om het terug te draaien. */
function meld(tekst, terug) {
  const m = $("melding");
  m.replaceChildren(tekst, ...(terug ? [knop("", "Toch niet", () => { m.hidden = true; terug(); })] : []));
  m.hidden = false;
  clearTimeout(meldKlok);
  meldKlok = setTimeout(() => { m.hidden = true; }, terug ? 7000 : 3500);
}

bijInlogWijziging((gebruiker) => {
  kast?.stop();
  kast = null;
  if (!gebruiker || !magZien("lijstjes", gebruiker.email)) {
    location.replace("../"); // Inloggen gebeurt op de startpagina
    return;
  }
  ik = String(gebruiker.email || "").toLowerCase();
  ander = naamVan(GEBRUIKERS.find((q) => q.email.toLowerCase() !== ik)?.email || "");
  $("pagina").hidden = false;
  let gewaarschuwd = false;
  kast = volgLijstjes(ik, (nieuw) => {
    stand = nieuw;
    toon();
    if (!nieuw.lukt && !gewaarschuwd) { gewaarschuwd = true; meld("De database doet even niet mee. Wat je doet staat nu alleen op dit apparaat."); }
  });
  toon();
});
