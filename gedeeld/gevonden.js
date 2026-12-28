// Elke week ligt er ergens op de site iets raars (de lijst staat in dorp/verloren.js). Ligt het op deze pagina, dan legt
// dit bestand het neer. Tik erop en je kunt het inleveren bij het loket in het dorp.
// Is het deze week op een andere pagina, dan doet dit bestand niets.

import { kwijtIn, weekSleutel } from "../dorp/verloren.js?v=1";
import { maakVel } from "../dorp/papier.js?v=3";

const hier = location.pathname.split("/").filter((d) => d && d !== "index.html").at(-1) || "";

const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud);
  return e;
};

/** Het ding als plaatje, `maat` pixels per eenheid. */
export function plaatje(ding, maat) {
  const res = maat * Math.min(3, devicePixelRatio || 1);
  const { basis } = maakVel(ding.breed, ding.hoog, ding.teken, { onder: 5, res });
  basis.style.width = `${(basis.width / res) * maat}px`;
  basis.style.height = "auto";
  return basis;
}

let stijl = null;
export function laadStijl() {
  return (stijl ??= new Promise((klaar) => {
    const link = Object.assign(el("link"), { rel: "stylesheet", href: new URL("gevonden.css?v=1", import.meta.url).href });
    link.onload = link.onerror = klaar;
    document.head.append(link);
  }));
}

/** Je hebt het gevonden: het ding van dichtbij, met de knop om het in te leveren. */
export async function toonVondst({ ding, inleveren, daarna }) {
  await laadStijl();
  const vak = el("div", "vondst");
  const terugNaar = document.activeElement;
  const dicht = () => {
    vak.remove();
    removeEventListener("keydown", opToets, true);
    terugNaar?.isConnected && terugNaar.focus?.({ preventScroll: true });
  };
  const opToets = (e) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    dicht();
  };
  const kaart = el("section", "vondst-kaart");
  kaart.setAttribute("role", "dialog");
  kaart.setAttribute("aria-modal", "true");
  kaart.setAttribute("aria-label", ding.naam);
  kaart.tabIndex = -1;
  const knop = (tekst, klas, doe) => {
    const k = el("button", klas, tekst);
    k.type = "button";
    k.addEventListener("click", doe);
    return k;
  };
  const beeld = el("div", "vondst-beeld", plaatje(ding, Math.min(4.2, 150 / ding.hoog)));
  const titel = el("h2", "", ding.naam);
  const tekst = el("p", "", "Dat hoort hier niet. Iemand is dit kwijt, dus breng het even naar het loket in het dorp.");
  const knoppen = el("div", "vondst-knoppen",
    knop("Inleveren bij het loket", "vondst-ja", () => {
      inleveren();
      if (daarna) return dicht(), daarna();
      kaart.classList.add("ingeleverd");
      titel.textContent = "Ingeleverd";
      tekst.textContent = `${ding.naam} staat nu op de plank bij het loket, met jouw naam op het kaartje.`;
      const naar = el("a", "vondst-ja", "Naar de plank");
      naar.href = new URL("../dorp/#loket", import.meta.url).href;
      knoppen.replaceChildren(naar, knop("Hier blijven", "vondst-nee", dicht));
      naar.focus();
    }),
    knop("Laten liggen", "vondst-nee", dicht));
  kaart.append(beeld, titel, tekst, knoppen);
  vak.append(kaart);
  vak.addEventListener("click", (e) => e.target === vak && dicht());
  addEventListener("keydown", opToets, true);
  document.body.append(vak);
  kaart.focus({ preventScroll: true });
}

// ---------------------------------------------------------------------------
// Neerleggen op deze pagina
// ---------------------------------------------------------------------------

async function legNeer() {
  const week = weekSleutel();
  const kwijt = kwijtIn(week);
  if (!kwijt || kwijt.plek.pagina !== hier || hier === "dorp") return;
  const { ding, plek } = kwijt;
  const [{ volgVondsten, leverIn }, { bijInlogWijziging }] = await Promise.all([import("./vondsten.js?v=1"), import("./inloggen.js"), laadStijl()]);

  const knop = el("button", "verloren", plaatje(ding, plek.leeg != null ? 1.15 : 1.6));
  knop.type = "button";
  knop.setAttribute("aria-label", "Er ligt hier iets raars");
  if (plek.stijl) knop.style.cssText = `width: auto; position: absolute; ${plek.stijl}`;
  let wacht = null;
  let stop = null;

  /** Zet het neer, en leg het terug als de pagina zichzelf opnieuw tekent. */
  const zet = () => {
    const vak = document.querySelector(plek.in);
    if (!vak) return;
    if (plek.leeg != null) {
      const leeg = JSON.parse(vak.dataset.leeg || "[]");
      const p = leeg[Math.floor(leeg.length * plek.leeg)];
      if (!p) return;
      knop.style.cssText = `left: ${p.x - ding.breed * 0.6}px; top: ${p.y - ding.hoog * 0.7}px`;
    }
    if (knop.parentNode !== vak) vak.append(knop);
    if (plek.op) {
      const [r, v] = [vak.querySelector(plek.op).getBoundingClientRect(), vak.getBoundingClientRect()];
      knop.style.left = `${r.left - v.left + r.width * 0.62 - knop.offsetWidth / 2}px`;
      knop.style.top = `${r.top - v.top + r.height * 0.92 - knop.offsetHeight + 8}px`; // 8: de rand onder het plaatje
    }
  };
  const weg = () => {
    wacht?.disconnect();
    wacht = null;
    removeEventListener("resize", zet);
    knop.remove();
  };

  bijInlogWijziging((gebruiker) => {
    stop?.();
    weg();
    if (!gebruiker) return;
    stop = volgVondsten(gebruiker.email, (vondsten) => {
      if (vondsten[week]) return weg();
      if (wacht) return;
      zet();
      wacht = new MutationObserver(zet);
      addEventListener("resize", zet);
      wacht.observe(document.querySelector(plek.in), { childList: true, attributes: true, attributeFilter: ["data-leeg"] });
    });
    knop.onclick = () => toonVondst({ ding, inleveren: () => leverIn(gebruiker.email, week, plek.waar) });
  });
}

legNeer();
