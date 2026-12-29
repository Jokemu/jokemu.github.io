// Een lijstje in de garage: tik op het strookje in het dashboard en het briefje schuift eruit omhoog. Je vinkt meteen af,
// zonder de garage uit te gaan. Wat er al af was staat er niet op, dat zie je op de pagina van het lijstje zelf.

import { euro, notitieInhoud } from "../gedeeld/prijs.js?v=1";
import { kleurVan } from "../lijstjes/platen.js?v=2";

const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.flat().filter((i) => i != null && i !== false && i !== ""));
  return e;
};
const rustig = matchMedia("(prefers-reduced-motion: reduce)");
const KRUISJE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>`;

let open = null; // het briefje dat nu uit het dashboard steekt

/** Vinkt iemand anders iets af, of jij op een ander apparaat, dan verandert het open briefje mee. */
export function werkBriefjeBij(lijsten) {
  if (!open) return;
  const l = lijsten.find((q) => q.id === open.id);
  if (l) vul(l);
  else dicht();
}

/** Zonder beweging weg, als het hele beginscherm verandert. */
export function haalBriefjeWeg() {
  open?.blad.remove();
  open = null;
}

/** `strook` is het strookje waar het briefje onder zit, `vink(ding, ja)` streept iets af. Geeft false als er geen plek is. */
export function openBriefje(strook, l, vink) {
  // Tot waar het briefje in het dashboard zit. Daaronder zie je het niet.
  const gleuf = strook.getBoundingClientRect().bottom;
  if (gleuf < 300) return false;
  haalBriefjeWeg();

  const o = { id: l.id, vink, hier: new Set(), regels: new Map() };
  o.naam = el("h2");
  o.stand = el("p", "lijstblad-stand");
  o.stand.setAttribute("role", "status");
  const kruis = el("button", "lijstblad-kruis");
  kruis.type = "button";
  kruis.setAttribute("aria-label", "Terug in het dashboard");
  kruis.innerHTML = KRUISJE;
  kruis.addEventListener("click", () => dicht());
  o.kop = el("header", "", el("div", "", o.naam, o.stand), kruis);
  o.lijst = el("div", "lijstblad-lijst");
  const heel = el("a", "lijstblad-heel", "Hele lijstje openen");
  heel.href = `lijstjes/#${l.id}`;
  o.papier = el("div", "lijstblad-papier", o.kop, o.lijst, heel);
  o.papier.tabIndex = -1;
  o.blad = el("dialog", "lijstblad", el("div", "lijstblad-gleuf", o.papier));
  o.blad.setAttribute("aria-label", l.naam);
  o.blad.style.setProperty("--gleuf", `${Math.round(gleuf)}px`);
  o.blad.addEventListener("click", (e) => !o.papier.contains(e.target) && dicht());
  o.blad.addEventListener("cancel", (e) => {
    e.preventDefault();
    dicht();
  });
  open = o;
  vul(l);
  document.body.append(o.blad);
  o.blad.showModal();

  // In het midden, en als er plek is recht boven zijn eigen strookje
  const [b, r] = [o.papier.offsetWidth, strook.getBoundingClientRect()];
  const midden = innerWidth < 700 ? innerWidth / 2 : r.left + r.width / 2;
  o.papier.style.left = `${Math.max(12, Math.min(innerWidth - b - 12, midden - b / 2))}px`;
  o.papier.focus({ preventScroll: true });
  beweeg([{ transform: "translateY(102%)" }, { transform: "none" }], 420, "cubic-bezier(0.2, 1.1, 0.35, 1)");
  koppelTrekken(o);
  return true;
}

function beweeg(stappen, duur, easing) {
  if (rustig.matches) return Promise.resolve();
  const spel = open.papier.animate(stappen, { duration: duur, easing, fill: "backwards" });
  return spel.finished.catch(() => {});
}

function dicht(vanaf = 0) {
  if (!open || open.gaat) return;
  const o = open;
  o.gaat = true;
  o.blad.classList.add("gaat");
  beweeg([{ transform: `translateY(${vanaf}px)` }, { transform: "translateY(102%)" }], 240, "cubic-bezier(0.5, 0, 0.9, 0.5)").then(() => {
    o.blad.close();
    o.blad.remove();
    if (open === o) open = null;
    document.querySelector(`#lijst-briefjes [data-lijst="${o.id}"]`)?.focus({ preventScroll: true });
  });
}

/** Aan de bovenkant pakken en terugduwen. */
function koppelTrekken(o) {
  let [van, dy] = [null, 0];
  o.kop.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest("button")) return;
    van = e.clientY;
    o.kop.setPointerCapture(e.pointerId);
  });
  o.kop.addEventListener("pointermove", (e) => {
    if (van == null) return;
    dy = Math.max(0, e.clientY - van);
    o.papier.style.transform = `translateY(${dy}px)`;
  });
  o.kop.addEventListener("lostpointercapture", () => {
    if (van == null) return;
    const was = dy;
    [van, dy] = [null, 0];
    o.papier.style.transform = "";
    if (was > 70) dicht(was);
    else if (was) beweeg([{ transform: `translateY(${was}px)` }, { transform: "none" }], 200, "ease-out");
  });
}

/** Zet het lijstje erop: wat nog moet, en wat je net hier hebt afgevinkt. */
function vul(l) {
  const o = open;
  o.blad.style.setProperty("--kleur", kleurVan(l.kleur));
  o.naam.textContent = l.naam;
  o.stand.textContent = !l.totaal ? "Er staat nog niks op" : l.af ? "Alles af" : `${l.klaar} van ${l.totaal} klaar`;
  o.papier.classList.toggle("alles-af", l.af);
  const zichtbaar = l.dingen.filter((d) => !d.klaarOp || o.hier.has(d.id));
  // Wat hier nog open stond en nu af is, blijft staan tot je het briefje terugstopt
  for (const d of zichtbaar) o.hier.add(d.id);
  const koppen = [{ id: "", naam: "" }, ...l.kopjes];
  o.lijst.replaceChildren(
    ...koppen.flatMap((k) => {
      const rijen = zichtbaar.filter((d) => d.kop === k.id).map((d) => regel(o, d));
      return rijen.length ? [k.naam && el("h3", "", k.naam), el("ul", "", rijen)].filter(Boolean) : [];
    }),
  );
}

function regel(o, d) {
  let r = o.regels.get(d.id);
  if (!r) {
    r = { vink: Object.assign(document.createElement("input"), { type: "checkbox" }), tekst: el("span", "lijstblad-tekst"), notitie: el("small"), prijs: el("b") };
    r.vink.addEventListener("change", () => {
      navigator.vibrate?.(r.vink.checked ? 14 : 6);
      o.vink(d.id, r.vink.checked);
    });
    r.li = el("li", "", el("label", "", r.vink, el("i"), el("span", "", r.tekst, r.notitie), r.prijs));
    o.regels.set(d.id, r);
  }
  const klaar = Boolean(d.klaarOp);
  r.vink.checked = klaar;
  r.li.classList.toggle("klaar", klaar);
  r.tekst.textContent = d.tekst;
  if (r.notitieNu !== d.notitie) r.notitie.replaceChildren(...notitieInhoud((r.notitieNu = d.notitie)));
  r.prijs.textContent = d.prijs ? euro(d.prijs) : "";
  return r.li;
}
