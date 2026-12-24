// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Op elke pagina zit één kaarsje verstopt. Hier staat waar, en wat je ervoor moet doen.
// Elke verstopplek roept `vind(element)` aan als het kaarsje tevoorschijn komt.

import { kaarsje } from "./plaatjes.js?v=1";

/** De pagina's, in de volgorde van de kaarsjes op de taart. */
export const PLEKKEN = [
  { id: "klussen", titel: "Porsche 924", hint: "Er staat een klus tussen die vandaag af moet." },
  { id: "logboek", titel: "Benzineverslaving", hint: "Tik eens op het glas van de pomp." },
  { id: "kaart", titel: "Wordt vervolgd", hint: "Bij een kruisje moet je graven." },
  { id: "bord", titel: "Thought experiments", hint: "Er hangt een briefje met een verbod erop." },
  { id: "kip", titel: "Ei van de week", hint: "De kip heeft iets op haar kop." },
  { id: "quotes", titel: "Dat moet op een tegeltje", hint: "Er zit een tegeltje los." },
  { id: "dorp", titel: "Bebouwde kom", hint: "Kijk eens omhoog." },
];

const maak = (tag, klasse, html = "") => {
  const el = document.createElement(tag);
  el.className = klasse;
  if (tag === "button") el.type = "button";
  el.innerHTML = html;
  return el;
};
const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));

export const VERSTOP = {
  /** Een klus die niemand heeft toegevoegd. */
  klussen({ vind, feest }) {
    const el = maak("button", "feest-klus", `<span class="vink"></span><span><b>Taart aansnijden</b><small>Spoed. Moet vandaag af. Toegevoegd door ${feest.naam}</small></span>`);
    document.querySelector("#main").before(el);
    el.addEventListener("click", async () => {
      el.disabled = true;
      el.classList.add("klaar");
      await wacht(700);
      vind(el.querySelector(".vink"), { blijft: true });
      await wacht(1600);
      el.classList.add("weg");
      await wacht(500);
      el.remove();
    });
  },

  /** De pomp geeft vandaag geen benzine, maar slagroom. */
  logboek({ vind, lucht }) {
    const el = maak("button", "feest-pomp");
    el.setAttribute("aria-label", "Het glas van de pomp");
    const glas = document.querySelector(".glas");
    glas.append(el);
    el.addEventListener("click", async () => {
      el.remove();
      const r = glas.getBoundingClientRect();
      const [x, y] = [r.left + r.width / 2, Math.min(r.bottom, innerHeight * 0.7)];
      const toef = maak("div", "feest-toef", `<svg viewBox="0 0 220 150" aria-hidden="true"><g class="papier" fill="#fffaf0"><path d="M10 146C-6 112 30 96 54 100 40 74 84 56 102 66 92 40 118 20 118 6c22 18 30 38 14 54 34-4 58 16 44 40 36-4 52 24 34 46Z"/></g><g fill="none" stroke="#d8cdbb" stroke-width="4" stroke-linecap="round"><path d="M34 128c44 12 110 10 152-8M66 94c30 8 62 4 90-6M104 60c12 4 22 2 32-4"/></g></svg><span>${kaarsje(1)}</span>`);
      document.body.append(toef);
      for (let i = 0; i < 26; i++) {
        lucht.snipper(x, y, 5, 150, 0.1, { kleuren: ["#fffaf0", "#fff", "#f3ead8"], rond: true });
        if (i === 5) toef.classList.add("vol");
        await wacht(70);
      }
      await wacht(500);
      vind(toef.querySelector("span"));
      await wacht(2200);
      toef.classList.remove("vol");
      await wacht(900);
      toef.remove();
    });
  },

  /** Een kruisje op de kaart, met een kist eronder. */
  kaart({ vind, lucht }) {
    const NS = "http://www.w3.org/2000/svg";
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "feest-kruis");
    g.setAttribute("transform", "translate(292 470)");
    g.setAttribute("role", "button");
    g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", "Kruisje op de kaart");
    g.innerHTML = `
      <circle r="26" fill="transparent"/>
      <path class="spoor" d="M-92 44q22-30 44-18t38-18"/>
      <path class="kruis" d="M-8-8Q0-1 8 8M8-8Q0 0-8 8"/>
      <g class="kuil"><ellipse cy="6" rx="22" ry="9"/></g>
      <g class="kist"><path class="k1" d="M-17-8h34V9h-34z"/><path class="k2" d="M-18-8q0-13 18-13t18 13z"/><path class="k3" d="M-3-10h6v8h-6zM-17-2h34"/></g>`;
    document.getElementById("kaart").append(g);
    let schep = 0;
    const graaf = async (e) => {
      e.stopPropagation();
      if (schep > 2) return;
      schep++;
      g.dataset.schep = String(schep);
      const r = g.querySelector("circle").getBoundingClientRect();
      const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
      lucht.snipper(x, y, 14, 210, 0.9, { kleuren: ["#c9a86a", "#a98448", "#e6d3a3"], rond: true });
      if (schep < 3) return;
      await wacht(500);
      vind(g.querySelector(".kist"), { blijft: true });
      await wacht(2500);
      g.classList.add("weg");
      await wacht(500);
      g.remove();
    };
    for (const s of ["pointerdown", "pointerup"]) g.addEventListener(s, (e) => e.stopPropagation());
    g.addEventListener("click", graaf);
    g.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && graaf(e));
  },

  /** Een briefje dat je echt niet mag omdraaien. */
  bord({ vind, feest }) {
    const el = maak("button", "feest-briefje", `<span class="voor"><b>Niet omdraaien!</b></span><span class="achter">Je kon het niet laten, hè?<i>${kaarsje(3)}</i></span>`);
    el.style.setProperty("--kleur", feest.kleuren[3]);
    document.getElementById("scherm").append(el);
    el.addEventListener("click", async () => {
      el.disabled = true;
      el.classList.add("om");
      await wacht(900);
      vind(el.querySelector("i"));
      await wacht(2600);
      el.classList.add("weg");
      await wacht(700);
      el.remove();
    });
  },

  /** De kip draagt een feesthoedje. */
  kip({ vind, lucht, feest }) {
    const [a, b] = feest.kleuren;
    const el = maak("button", "feest-hoedje", `<svg viewBox="0 0 60 84" aria-hidden="true"><g class="papier"><path d="M30 12 54 76q-24 8-48 0Z" fill="${a}"/></g><g fill="${b}"><circle cx="24" cy="50" r="4"/><circle cx="38" cy="60" r="4"/><circle cx="30" cy="34" r="3.4"/><circle cx="17" cy="68" r="4"/></g><circle class="papier" cx="30" cy="11" r="8" fill="#fff3cf"/></svg><i>${kaarsje(4)}</i>`);
    el.setAttribute("aria-label", "Feesthoedje van de kip");
    const toneel = document.querySelector(".toneel");
    toneel.append(el);
    // precies op haar kam, ook als de pagina een andere maat krijgt
    const zet = () => {
      const kip = document.querySelector("#kip-plek .kip")?.getBoundingClientRect();
      if (!kip?.width) return;
      const t = toneel.getBoundingClientRect();
      const m = kip.width / 320;
      Object.assign(el.style, { width: `${58 * m}px`, left: `${kip.left - t.left + (201 - 29) * m}px`, top: `${kip.top - t.top + (52 - 76) * m}px` });
    };
    new ResizeObserver(zet).observe(toneel);
    new MutationObserver(zet).observe(document.getElementById("kip-plek"), { childList: true });
    zet();
    let til = 0;
    el.addEventListener("click", async () => {
      til++;
      el.classList.remove("wip");
      void el.offsetWidth;
      el.classList.add("wip");
      if (til < 3) return;
      el.disabled = true;
      el.classList.add("af");
      const r = el.getBoundingClientRect();
      lucht.snipper(r.left + r.width / 2, r.top + r.height / 2, 24, 220, 0.6, { kleuren: ["#fff", "#f3e2c2", "#e9c98f"] });
      await wacht(900);
      vind(el.querySelector("i"));
      await wacht(1800);
      el.remove();
    });
  },

  /** Eén tegeltje zit los. Er zit iets achter. */
  quotes({ vind, wie }) {
    const TEKST = wie === "emma" ? "Wie jarig is hoeft niet af te wassen" : "Wie jarig is mag twee keer opscheppen";
    const muur = document.getElementById("muur");
    const el = maak("button", "feest-tegel", `<span class="gat"><i>${kaarsje(5)}</i></span><span class="tegel"><b>${TEKST}</b></span>`);
    const hang = () => {
      if (!muur.children.length || el.isConnected || el.dataset.op) return;
      muur.children[Math.min(2, muur.children.length - 1)].after(el);
    };
    new MutationObserver(hang).observe(muur, { childList: true });
    hang();
    el.addEventListener("click", async () => {
      el.disabled = true;
      el.classList.add("valt");
      await wacht(1000);
      vind(el.querySelector("i"));
      await wacht(2600);
      el.dataset.op = "1";
      el.remove();
    });
  },

  /** Een luchtballon met iets in het mandje. */
  dorp({ vind, feest }) {
    const [a, , c, b] = feest.kleuren;
    const el = maak("button", "feest-luchtballon", `<svg viewBox="0 0 150 230" aria-hidden="true"><g class="papier"><path d="M75 6C24 6 4 44 10 78c5 30 38 58 48 78h34c10-20 43-48 48-78C146 44 126 6 75 6Z" fill="${a}"/></g><path d="M75 6C48 20 40 60 48 96c4 24 12 44 16 60h22c4-16 12-36 16-60 8-36 0-76-27-90Z" fill="${b}"/><path d="M75 6C64 22 60 60 64 96c2 24 6 44 8 60h6c2-16 6-36 8-60 4-36 0-74-11-90Z" fill="${c}"/><path d="M60 156 64 188M90 156 86 188M75 156V188" stroke="#6b4a33" stroke-width="1.8"/><path class="papier" d="M58 186h34l-4 26H62Z" fill="#a8713f"/><path d="M59 194h32M60 202h30" stroke="#7d5029" stroke-width="2"/></svg><i>${kaarsje(6)}</i>`);
    el.setAttribute("aria-label", "Luchtballon");
    document.body.append(el);
    el.addEventListener("click", async () => {
      el.disabled = true;
      el.classList.add("raak");
      await wacht(1100);
      vind(el.querySelector("i"));
      await wacht(1200);
      el.classList.add("weg");
      await wacht(3000);
      el.remove();
    });
  },
};
