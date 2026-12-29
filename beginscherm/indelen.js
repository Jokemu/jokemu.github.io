// Tegels indelen: verslepen, en groter of kleiner maken. Waar alles dan komt te liggen rekent indeling.js uit.
//
//   Slepen     met de muis meteen, met je vinger als je een tegel even vasthoudt (anders scroll je gewoon)
//   Grootte    aan het hoekje van een tegel trekken, of een tegel aantikken en het onderin kiezen
//   Toetsen    pijltjes verplaatsen de tegel waar je op staat, Escape stopt
//
// Zolang je bezig bent kun je niet per ongeluk op een andere pagina komen. Een telefoon ziet een beweging vanaf de rand
// van het scherm namelijk als terug- of vooruitvegen, en het hoekje van een brede tegel zit precies daar. Daarom staat er
// een extra stap in de geschiedenis: terug betekent dan stoppen met indelen, en vooruit is er niks meer.
//
// Elke verandering wordt meteen bewaard en is terug te draaien met het pijltje in de balk.

import { HOOGTES, alsTekst, dichtstbij, kolommen, leg, zetNeer } from "./indeling.js?v=2";

const BREEDTES = { 2: ["Half", "Heel"], 4: ["Kwart", "Half", "Driekwart", "Heel"] };
const HOOG = ["Laag", "Gewoon", "Hoog"];
const VASTHOUDEN = 200; // ms voordat een vinger een tegel optilt
const rustig = matchMedia("(prefers-reduced-motion: reduce)");
const klem = (n, min, max) => Math.min(max, Math.max(min, n));

const pijl = (pad) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${pad}" /></svg>`;
const balkHtml = (breed) => `
  <div class="indeel-kop">
    <b></b>
    <button type="button" class="indeel-pijl" data-doe="eerder" aria-label="Naar voren">${pijl("M12.500 4.500 7 10l5.500 5.500")}</button>
    <button type="button" class="indeel-pijl" data-doe="later" aria-label="Naar achteren">${pijl("M7.500 4.500 13 10l-5.500 5.500")}</button>
    <button type="button" class="indeel-pijl" data-doe="terug" aria-label="Laatste verandering terugdraaien">${pijl("M7 4.500 3.500 8 7 11.500M4 8h7.500a4 4 0 0 1 0 8H8")}</button>
    <button type="button" class="indeel-klaar" data-doe="klaar">Klaar</button>
  </div>
  <div class="indeel-maat">
    <div role="group" aria-label="Breedte">${BREEDTES[breed].map((naam, i) => `<button type="button" data-b="${i + 1}">${naam}</button>`).join("")}</div>
    <div role="group" aria-label="Hoogte">${HOOG.map((naam, i) => `<button type="button" data-h="${HOOGTES[i]}">${naam}</button>`).join("")}</div>
  </div>
  <div class="indeel-tip">
    <p>${matchMedia("(pointer: coarse)").matches ? "Houd een tegel vast om hem te verslepen." : "Sleep een tegel naar een andere plek."} Tik erop voor de grootte.</p>
    <button type="button" data-doe="standaard">Standaard</button>
  </div>
  <p class="indeel-stand" role="status"></p>`;

// Ververst tijdens het indelen: dan is die extra stap niet meer nodig
if (history.state?.deeltIn) history.replaceState(null, "");

let bezig = null;
export const stopIndelen = () => bezig?.();

/**
 * `rijen` is hoe het nu ligt, `standaard()` hoe het zou liggen als je niks veranderd had. `bewaar(rijen)` na elke
 * verandering (null: het is weer de standaard), `klaar()` als je stopt.
 */
export function indelen(vak, { rijen, standaard, bewaar, klaar }) {
  if (bezig) return;
  const breed = kolommen();
  const los = new AbortController();
  const luister = (doel, wat, doe, opties = {}) => doel.addEventListener(wat, doe, { ...opties, signal: los.signal });
  const eerder = []; // hoe het lag, voor het pijltje terug
  let gekozen = "";
  let sleep = null; // de tegel die je vasthoudt
  let trek = null; // de tegel waar je het hoekje van vasthoudt
  let vast = 0; // wanneer je voor het laatst iets vasthad

  const tegels = () => [...vak.children].filter((t) => t.dataset.tegel);
  const tegelVan = (id) => tegels().find((t) => t.dataset.tegel === id);
  const rijVan = (id) => rijen.find((t) => t.id === id);
  // Bij de koelkast is de naam een plaatje
  const naamVan = (tegel) => {
    const naam = tegel?.querySelector(".naam");
    return naam?.textContent.replace(/\u00ad/g, "").trim() || naam?.querySelector("img")?.alt || "Tegel";
  };
  const zelfde = (a, b) => alsTekst(a).join() === alsTekst(b).join();

  // ---------- Klaarzetten ----------

  const balk = document.createElement("section");
  balk.className = "indeel-balk";
  balk.setAttribute("aria-label", "Tegels indelen");
  balk.innerHTML = balkHtml(breed);
  const plekje = document.createElement("div");
  plekje.className = "plekje";
  plekje.hidden = true;
  const rondom = [...vak.parentElement.children].filter((deel) => deel !== vak);

  vak.classList.add("wordt-ingedeeld");
  document.documentElement.classList.add("deelt-in");
  for (const deel of rondom) deel.inert = true;
  for (const t of tegels()) {
    // Even geen link, anders komt je telefoon met een voorbeeld van de pagina als je hem vasthoudt
    t.dataset.href = t.getAttribute("href");
    t.removeAttribute("href");
    t.tabIndex = 0;
    t.setAttribute("role", "button");
    t.append(Object.assign(document.createElement("span"), { className: "greep" }));
  }
  vak.append(plekje);
  document.body.append(balk);

  const { scrollRestoration } = history;
  history.scrollRestoration = "manual"; // anders springt de pagina als de extra stap weer weg is
  history.pushState({ deeltIn: true }, "");
  luister(window, "popstate", () => {
    // Was je net aan het slepen, dan was het geen echte veeg terug
    if (Date.now() - vast < 1000) history.pushState({ deeltIn: true }, "");
    else stop();
  });

  // ---------- Verleggen ----------

  const glijden = new Map();
  const glij = (t, van, duur = 260) => {
    glijden.get(t)?.cancel();
    if (rustig.matches) return null;
    const spel = t.animate([{ transform: van }, { transform: "none" }], { duration: duur, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    glijden.set(t, spel);
    return spel;
  };

  /** Legt alles neer zoals in `nieuw`. Wat verschuift glijdt naar zijn nieuwe plek. */
  function verleg(nieuw, inHand = null) {
    if (zelfde(nieuw, rijen)) return;
    const was = new Map(tegels().filter((t) => t !== inHand).map((t) => [t, t.getBoundingClientRect()]));
    rijen = nieuw;
    zetNeer(vak, rijen, { volgorde: false });
    for (const t of was.keys()) glijden.get(t)?.cancel();
    const is = new Map([...was.keys()].map((t) => [t, t.getBoundingClientRect()]));
    for (const [t, van] of was) {
      const [dx, dy] = [van.left - is.get(t).left, van.top - is.get(t).top];
      if (Math.abs(dx) + Math.abs(dy) > 1) glij(t, `translate(${dx}px, ${dy}px)`);
    }
  }

  /** Een verandering die af is: onthouden voor het pijltje terug, en bewaren. */
  function legVast(begin) {
    if (!zelfde(begin, rijen)) {
      eerder.push(begin);
      bewaar(zelfde(rijen, standaard()) ? null : rijen);
    }
    werkBalkBij();
  }
  function doe(nieuw) {
    const begin = rijen;
    verleg(nieuw);
    legVast(begin);
    if (gekozen) tegelVan(gekozen)?.scrollIntoView({ block: "nearest", behavior: rustig.matches ? "instant" : "smooth" });
  }

  /** Hoe groot een vakje is, met de ruimte ertussen erbij. */
  function maten() {
    const stijl = getComputedStyle(vak);
    const kier = parseFloat(stijl.rowGap);
    return { kier, stapX: (vak.clientWidth + kier) / breed, stapY: parseFloat(stijl.gridAutoRows) + kier };
  }
  const zoek = (van, tegel, mx, my) => {
    const { stapX, stapY } = maten();
    return dichtstbij(van, tegel, mx, my, (dx, dy) => Math.hypot(dx * stapX, dy * stapY));
  };

  /** Een andere maat, op dezelfde plek. Aan de rechterkant groeit een tegel naar links. */
  function metMaat(van, id, b, h) {
    const p = leg(van).get(id);
    const x = p.x > 0 && p.x + p.b === breed ? breed - b : Math.min(p.x, breed - b);
    return zoek(van, { id, b, h }, x + b / 2, p.y + h / 2);
  }

  /** Een plek naar voren of naar achteren, voor wie niet sleept. Geeft null als dat niet kan. */
  function verderop(id, stap) {
    const tegel = rijVan(id);
    const rest = rijen.filter((t) => t !== tegel);
    const hier = leg(rijen).get(id);
    for (let i = rijen.indexOf(tegel) + stap; i >= 0 && i <= rest.length; i += stap) {
      const kans = [...rest.slice(0, i), tegel, ...rest.slice(i)];
      const daar = leg(kans).get(id);
      if (daar.x !== hier.x || daar.y !== hier.y) return kans;
    }
    return null;
  }

  // ---------- De balk onderin ----------

  const knop = (wat) => balk.querySelector(`[data-doe="${wat}"]`);

  function werkBalkBij() {
    const t = rijVan(gekozen);
    balk.classList.toggle("met-tegel", Boolean(t));
    balk.querySelector("b").textContent = t ? naamVan(tegelVan(gekozen)) : "Tegels indelen";
    knop("terug").disabled = !eerder.length;
    knop("standaard").disabled = zelfde(rijen, standaard());
    if (!t) return;
    knop("eerder").disabled = !verderop(gekozen, -1);
    knop("later").disabled = !verderop(gekozen, 1);
    for (const k of balk.querySelectorAll("[data-b]")) k.setAttribute("aria-pressed", String(+k.dataset.b === t.b));
    for (const k of balk.querySelectorAll("[data-h]")) k.setAttribute("aria-pressed", String(+k.dataset.h === t.h));
  }

  function vertel() {
    const t = rijVan(gekozen);
    if (!t) return;
    const plek = [...leg(rijen)].sort(([, a], [, b]) => a.y - b.y || a.x - b.x).findIndex(([id]) => id === gekozen) + 1;
    balk.querySelector("[role=status]").textContent = `${naamVan(tegelVan(gekozen))}: ${BREEDTES[breed][t.b - 1]}, ${HOOG[HOOGTES.indexOf(t.h)]}, plek ${plek} van ${rijen.length}`;
  }

  function kies(id) {
    gekozen = id;
    for (const t of tegels()) {
      t.classList.toggle("gekozen", t.dataset.tegel === id);
      t.setAttribute("aria-pressed", String(t.dataset.tegel === id));
    }
    werkBalkBij();
  }

  luister(balk, "click", (e) => {
    const k = e.target.closest("button");
    if (!k) return;
    const { doe: wat, b, h } = k.dataset;
    if (wat === "klaar") return stop();
    if (wat === "terug" && eerder.length) {
      verleg(eerder.pop());
      bewaar(zelfde(rijen, standaard()) ? null : rijen);
      werkBalkBij();
    }
    if (wat === "standaard") doe(standaard());
    if (wat === "eerder" || wat === "later") doe(verderop(gekozen, wat === "later" ? 1 : -1) || rijen);
    const t = rijVan(gekozen);
    if (b || h) doe(metMaat(rijen, gekozen, +b || t.b, +h || t.h));
    vertel();
  });

  // ---------- Slepen ----------

  function til(tegel, x, y) {
    const r = tegel.getBoundingClientRect();
    // Een grote tegel wordt in je hand kleiner, zodat je ziet waar hij heen gaat
    const maat = klem(Math.min(250 / r.width, 320 / r.height), 0.5, 1.03);
    sleep = { tegel, id: tegel.dataset.tegel, begin: rijen, maat, gx: x - r.left, gy: y - r.top, b: r.width, h: r.height, x, y };
    glijden.get(tegel)?.cancel();
    kies(sleep.id);
    tegel.classList.add("in-hand");
    balk.classList.add("even-weg"); // anders zit de balk in de weg
    tegel.style.transformOrigin = `${sleep.gx}px ${sleep.gy}px`;
    plekje.hidden = false;
    navigator.vibrate?.(10);
    volg();
    requestAnimationFrame(scrolMee);
  }

  function volg() {
    vast = Date.now();
    const { tegel, maat, gx, gy, x, y } = sleep;
    const kader = vak.getBoundingClientRect();
    const { stapX, stapY } = maten();
    const mx = x + (sleep.b / 2 - gx) * maat - kader.left;
    const my = y + (sleep.h / 2 - gy) * maat - kader.top;
    verleg(zoek(sleep.begin, sleep.begin.find((t) => t.id === sleep.id), mx / stapX, my / stapY), tegel);
    plekje.style.gridArea = tegel.style.gridArea;
    tegel.style.transform = `translate(${x - gx - kader.left - tegel.offsetLeft}px, ${y - gy - kader.top - tegel.offsetTop}px) scale(${maat})`;
  }

  /** Dicht bij de rand schuift de pagina mee. */
  function scrolMee() {
    if (!sleep) return;
    const onder = innerHeight - 90;
    const snel = sleep.y < 90 ? (sleep.y - 90) / 90 : sleep.y > onder ? (sleep.y - onder) / 90 : 0;
    if (snel) {
      const was = scrollY;
      scrollBy({ top: klem(snel, -1, 1) * 13, behavior: "instant" });
      if (scrollY !== was) volg();
    }
    requestAnimationFrame(scrolMee);
  }

  function laatLos(afbreken = false) {
    const { tegel, begin } = sleep;
    if (afbreken) verleg(begin, tegel);
    const kader = vak.getBoundingClientRect();
    const van = `translate(${sleep.x - sleep.gx - kader.left - tegel.offsetLeft}px, ${sleep.y - sleep.gy - kader.top - tegel.offsetTop}px) scale(${sleep.maat})`;
    sleep = null;
    balk.classList.remove("even-weg");
    tegel.style.transform = "";
    plekje.hidden = true;
    const neer = () => {
      if (sleep?.tegel === tegel) return;
      tegel.classList.remove("in-hand");
      tegel.style.transformOrigin = "";
    };
    const spel = glij(tegel, van, 220);
    if (spel) spel.finished.then(neer, neer);
    else neer();
    legVast(begin);
    vertel();
  }

  // Muis of pen: slepen kan meteen
  let muis = null;
  let netGesleept = false;
  luister(vak, "pointerdown", (e) => {
    netGesleept = false;
    const tegel = e.target.closest(".tegel");
    if (e.button || !tegel || sleep || trek) return;
    if (e.target.closest(".greep")) return pakHoek(e, tegel);
    if (e.pointerType !== "touch") muis = { id: e.pointerId, tegel, x: e.clientX, y: e.clientY };
  });
  luister(window, "pointermove", (e) => {
    if (trek?.id === e.pointerId) return trekHoek(e);
    if (muis?.id !== e.pointerId) return;
    if (sleep) {
      Object.assign(sleep, { x: e.clientX, y: e.clientY });
      volg();
    } else if (Math.hypot(e.clientX - muis.x, e.clientY - muis.y) > 5) {
      til(muis.tegel, muis.x, muis.y);
      Object.assign(sleep, { x: e.clientX, y: e.clientY });
      volg();
    }
  });
  const muisLos = (e) => {
    if (trek?.id === e.pointerId) return laatHoekLos();
    if (muis?.id !== e.pointerId) return;
    muis = null;
    if (!sleep) return;
    netGesleept = true;
    laatLos(e.type === "pointercancel");
  };
  luister(window, "pointerup", muisLos);
  luister(window, "pointercancel", muisLos);

  // Vinger: even vasthouden, zodat je ook nog kunt scrollen
  let vinger = null;
  const vingerWeg = () => {
    clearTimeout(vinger?.wacht);
    vinger = null;
  };
  luister(vak, "touchstart", (e) => {
    const tegel = e.target.closest(".tegel");
    if (e.target.closest(".greep")) {
      if (e.cancelable) e.preventDefault(); // geen veeg en geen tik, alleen trekken
      return vingerWeg();
    }
    // Schuift de pagina nog door, dan is deze vinger er om dat te stoppen (`cancelable` is dan niet waar)
    if (!e.cancelable || e.touches.length > 1 || !tegel || sleep) return vingerWeg();
    const { clientX: x, clientY: y } = e.touches[0];
    vinger = { x, y, wacht: setTimeout(() => vinger && til(tegel, vinger.x, vinger.y), VASTHOUDEN) };
  }, { passive: false });
  luister(vak, "touchmove", (e) => {
    const { clientX: x, clientY: y } = e.touches[0];
    if (sleep && vinger) {
      // De pagina scrolt toch mee: leg de tegel terug
      if (!e.cancelable) return laatLos(true), vingerWeg();
      e.preventDefault();
      Object.assign(sleep, { x, y });
      volg();
    } else if (vinger && Math.hypot(x - vinger.x, y - vinger.y) > 9) vingerWeg();
  }, { passive: false });
  const vingerLos = (e) => {
    if (sleep && vinger) {
      if (e.cancelable) e.preventDefault(); // anders telt het ook als een tik
      laatLos(e.type === "touchcancel");
    }
    vingerWeg();
  };
  luister(vak, "touchend", vingerLos, { passive: false });
  luister(vak, "touchcancel", vingerLos, { passive: false });
  luister(vak, "contextmenu", (e) => e.preventDefault());
  luister(vak, "dragstart", (e) => e.preventDefault());

  // ---------- Aan het hoekje trekken ----------

  function pakHoek(e, tegel) {
    e.preventDefault();
    const id = tegel.dataset.tegel;
    kies(id);
    e.target.setPointerCapture(e.pointerId);
    const links = tegel.classList.contains("aan-rechts");
    trek = { id: e.pointerId, tegel: id, begin: rijen, links, x: e.clientX, y: e.clientY + scrollY, breed: tegel.offsetWidth, hoog: tegel.offsetHeight, plek: leg(rijen).get(id) };
    vast = Date.now();
    tegel.classList.add("trekt");
  }
  function trekHoek(e) {
    const { kier, stapX, stapY } = maten();
    vast = Date.now();
    const dx = (e.clientX - trek.x) * (trek.links ? -1 : 1);
    const b = klem(Math.round((trek.breed + dx + kier) / stapX), 1, breed - (trek.links ? 0 : trek.plek.x));
    const hoog = (trek.hoog + e.clientY + scrollY - trek.y + kier) / stapY;
    const h = HOOGTES.reduce((beste, k) => (Math.abs(k - hoog) < Math.abs(beste - hoog) ? k : beste));
    verleg(metMaat(trek.begin, trek.tegel, b, h));
    werkBalkBij();
  }
  function laatHoekLos() {
    const { begin, tegel } = trek;
    trek = null;
    vast = Date.now();
    netGesleept = true;
    tegelVan(tegel)?.classList.remove("trekt");
    legVast(begin);
    vertel();
  }

  // ---------- Tikken en toetsen ----------

  luister(vak, "click", (e) => {
    e.preventDefault();
    if (netGesleept) return void (netGesleept = false);
    const id = e.target.closest(".tegel")?.dataset.tegel || "";
    kies(id === gekozen ? "" : id);
    vertel();
  });
  luister(document, "keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (sleep) return (muis = null), vingerWeg(), laatLos(true);
      return stop();
    }
    const tegel = document.activeElement?.closest?.(".wordt-ingedeeld > .tegel");
    if (!tegel || sleep) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      tegel.click();
    }
    const stap = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!stap) return;
    e.preventDefault();
    kies(tegel.dataset.tegel);
    doe(verderop(gekozen, stap) || rijen);
    vertel();
  });

  // ---------- Klaar ----------

  function stop() {
    if (sleep) laatLos(true);
    vingerWeg();
    los.abort();
    bezig = null;
    balk.remove();
    plekje.remove();
    vak.classList.remove("wordt-ingedeeld");
    document.documentElement.classList.remove("deelt-in");
    for (const deel of rondom) deel.inert = false;
    for (const t of tegels()) {
      if (t.dataset.href) t.setAttribute("href", t.dataset.href);
      delete t.dataset.href;
      for (const kenmerk of ["tabindex", "role", "aria-pressed"]) t.removeAttribute(kenmerk);
      t.classList.remove("gekozen", "in-hand", "trekt");
      t.querySelector(".greep")?.remove();
    }
    // Tik je twee keer op Klaar, dan komt de tweede op de tegel eronder terecht
    const even = new AbortController();
    vak.addEventListener("click", (e) => e.preventDefault(), { capture: true, signal: even.signal });
    setTimeout(() => even.abort(), 500);
    if (history.state?.deeltIn) {
      addEventListener("popstate", () => (history.scrollRestoration = scrollRestoration), { once: true });
      history.back();
    } else history.scrollRestoration = scrollRestoration;
    klaar();
  }
  bezig = stop;
  werkBalkBij();
}
