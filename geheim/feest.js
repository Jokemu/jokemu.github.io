// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Het feest: een cadeau, slingers en ballonnen op elke pagina, zeven verstopte kaarsjes en een slot.
// Wat je al gevonden hebt staat alleen op dit apparaat. Er wordt niets in de database gezet.

import { GEBRUIKERS } from "../config.js";
import { maakLucht } from "./lucht.js?v=1";
import { cadeau, FEEST, kaarsje, slinger, taart } from "./plaatjes.js?v=1";
import { PLEKKEN, VERSTOP } from "./vondsten.js?v=1";

const RUSTIG = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FB = "https://www.gstatic.com/firebasejs/12.11.0";
const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));

/** Wacht tot er iemand is ingelogd. De pagina zelf maakt de verbinding, wij kijken alleen mee. */
async function wachtOpInlog() {
  const [{ getApps }, { getAuth, onAuthStateChanged }] = await Promise.all([import(`${FB}/firebase-app.js`), import(`${FB}/firebase-auth.js`)]);
  while (!getApps().length) await wacht(150);
  return new Promise((klaar) => {
    const stop = onAuthStateChanged(getAuth(getApps()[0]), (g) => {
      if (!g) return;
      klaar(String(g.email || "").toLowerCase());
      setTimeout(() => stop?.(), 0);
    });
  });
}

export async function begin({ wie, jaar, basis }) {
  const feest = FEEST[wie];
  for (const href of [new URL("feest.css?v=1", import.meta.url).href, "https://fonts.googleapis.com/css2?family=Overpass:wght@600;800&display=swap"]) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.append(link);
  }
  if (document.readyState === "loading") await new Promise((k) => addEventListener("DOMContentLoaded", k, { once: true }));
  const email = await wachtOpInlog();
  if (!GEBRUIKERS.some((g) => g.email.toLowerCase() === email)) return;
  const ik = email.split("@")[0];
  const zelf = ik === wie;
  const pagina = location.href.slice(basis.length).split(/[/?#]/)[0].replace("index.html", "") || "start";

  // ---------- Onthouden ----------

  const SLEUTEL = `feest-${wie}-${jaar}`;
  const stand = { open: false, kaarsen: [], klaar: false, geprikt: 0 };
  const lees = () => {
    try {
      Object.assign(stand, JSON.parse(localStorage.getItem(SLEUTEL) || "{}"));
    } catch {}
  };
  const bewaar = () => {
    try {
      localStorage.setItem(SLEUTEL, JSON.stringify(stand));
    } catch {}
  };
  lees();
  const nummers = () => stand.kaarsen.map((id) => PLEKKEN.findIndex((p) => p.id === id));

  // ---------- Slingers, ballonnen en de taart in de hoek ----------

  const wortel = document.documentElement;
  wortel.classList.add("feest", `feest-${wie}`, `feest-op-${pagina}`);
  wortel.style.setProperty("--f1", feest.kleuren[0]);
  wortel.style.setProperty("--f2", feest.kleuren[1]);
  const lucht = maakLucht(feest.kleuren, {
    bijPrik() {
      stand.geprikt++;
      bewaar();
    },
  });

  const slingers = document.createElement("div");
  slingers.className = "feest-slinger";
  document.body.append(slingers);
  let breed = 0;
  const hang = () => {
    if (breed === innerWidth) return;
    breed = innerWidth;
    slingers.innerHTML = slinger(breed, feest.kleuren);
  };
  hang();
  addEventListener("resize", hang);

  const hoek = document.createElement("button");
  hoek.type = "button";
  hoek.className = "feest-hoek";
  document.body.append(hoek);
  const werkHoekBij = () => {
    const n = stand.kaarsen.length;
    hoek.hidden = !stand.open;
    hoek.innerHTML = `${taart(wie, nummers())}<b>${n}/7</b>`;
    hoek.setAttribute("aria-label", `Taart: ${n} van de 7 kaarsjes gevonden`);
  };
  werkHoekBij();
  hoek.addEventListener("click", () => toonBlad());

  function melding(tekst) {
    document.querySelector(".feest-melding")?.remove();
    const el = document.createElement("p");
    el.className = "feest-melding";
    el.setAttribute("role", "status");
    el.textContent = tekst;
    document.body.append(el);
    setTimeout(() => el.classList.add("weg"), 2600);
    setTimeout(() => el.remove(), 3100);
  }

  // ---------- Een kaarsje gevonden ----------

  const hier = PLEKKEN.findIndex((p) => p.id === pagina);

  async function vind(vanaf, { blijft = false } = {}) {
    const { id } = PLEKKEN[hier];
    if (stand.kaarsen.includes(id)) return;
    const r = vanaf.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    lees();
    if (!stand.kaarsen.includes(id)) stand.kaarsen.push(id);
    bewaar();
    lucht.snipper(x, y, 46, 330, 0.7);

    // het kaarsje vliegt naar de taart
    const vlieg = document.createElement("div");
    vlieg.className = "feest-vlieg";
    vlieg.innerHTML = kaarsje(hier);
    document.body.append(vlieg);
    const h = hoek.getBoundingClientRect();
    const [nx, ny] = [h.left + h.width / 2, h.top + h.height * 0.3];
    if (!blijft) vanaf.style.visibility = "hidden";
    await vlieg.animate(
      [
        { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(0.7)` },
        { transform: `translate(${x}px, ${y - 60}px) translate(-50%, -50%) scale(1.9)`, offset: 0.32, easing: "ease-in-out" },
        { transform: `translate(${tussen(x, nx, 0.5)}px, ${Math.min(y, ny) - 90}px) translate(-50%, -50%) scale(1.5) rotate(200deg)`, offset: 0.68 },
        { transform: `translate(${nx}px, ${ny}px) translate(-50%, -50%) scale(0.4) rotate(360deg)` },
      ],
      { duration: RUSTIG ? 500 : 1500, easing: "ease-out", fill: "forwards" },
    ).finished;
    vlieg.remove();
    werkHoekBij();
    hoek.classList.remove("bons");
    void hoek.offsetWidth;
    hoek.classList.add("bons");
    lucht.snipper(nx, ny, 18, 180, 0.8);
    const n = stand.kaarsen.length;
    if (n < 7) return melding(n === 6 ? "Nog één." : `Kaarsje ${n} van de 7`);
    await wacht(700);
    lucht.feest();
    toonBlad();
  }

  // ---------- Het blad met de taart en de hints ----------

  function toonBlad() {
    document.querySelector(".feest-blad")?.remove();
    const n = stand.kaarsen.length;
    const blad = document.createElement("dialog");
    blad.className = "feest-blad";
    const titel = n === 7 ? "De taart is compleet" : n ? `Nog ${7 - n} te gaan` : "De kaarsjes zijn weg";
    const uitleg = n === 7 ? "Alle zeven kaarsjes branden. Doe het licht maar uit." : "Op elke pagina zit er één verstopt.";
    blad.innerHTML = `
      ${taart(wie, nummers())}
      <h2>${titel}</h2>
      <p>${uitleg}${stand.geprikt > 9 ? ` En je hebt ${stand.geprikt} ballonnen lekgeprikt.` : ""}</p>
      ${n === 7 ? `<button class="feest-groot" type="button" data-slot>${stand.klaar ? "Nog een keer" : "Kaarsjes uitblazen"}</button>` : `<ol>${PLEKKEN.map((p, i) => {
        const op = stand.kaarsen.includes(p.id);
        return `<li class="${op ? "op" : ""}">${kaarsje(i)}<a href="${basis}${p.id}/"><b>${p.titel}</b><span>${op ? "Gevonden" : p.hint}</span></a></li>`;
      }).join("")}</ol>`}
      <button class="feest-dichtknop" type="button" data-dicht>Sluiten</button>`;
    document.body.append(blad);
    blad.showModal();
    blad.addEventListener("click", (e) => {
      if (e.target === blad || e.target.closest("[data-dicht]")) blad.close();
      if (!e.target.closest("[data-slot]")) return;
      blad.close();
      naarSlot();
    });
    blad.addEventListener("close", () => blad.remove());
  }

  async function naarSlot() {
    lucht.stil = true;
    lucht.wis();
    const { speelSlot } = await import("./toneel.js?v=1");
    speelSlot({
      wie,
      ik,
      bijKlaar() {
        stand.klaar = true;
        bewaar();
      },
      bijSluiten() {
        lucht.stil = false;
        lucht.feest();
      },
    });
  }

  // ---------- Het cadeau, de eerste keer dat je vandaag binnenkomt ----------

  async function geefCadeau() {
    lucht.stil = true;
    const { popVel } = await import("./poppen.js?v=1");
    const vak = document.createElement("dialog");
    vak.className = "feest-cadeau";
    vak.innerHTML = `
      <div class="stralen" aria-hidden="true"></div>
      <h1 hidden>${[...feest.naam].map((l, i) => `<span style="--i:${i};--k:${feest.kleuren[i % 4]}">${l}</span>`).join("")}<em>is jarig!</em></h1>
      <button class="pak" type="button" aria-label="Cadeau openen"><span class="pop"></span>${cadeau(wie)}</button>
      <p aria-live="polite">Er is iets bezorgd. Tik erop.</p>
      <button class="feest-groot" type="button" hidden>Kaarsjes zoeken</button>`;
    document.body.append(vak);
    vak.addEventListener("cancel", (e) => e.preventDefault());
    vak.showModal();
    vak.append(lucht.doek); // zodat de snippers boven het cadeau vallen
    const pop = popVel(wie, { hoed: true, links: [[-42, -46], [-46, -74]], rechts: [[42, -46], [46, -74]] }, 3).basis;
    vak.querySelector(".pop").append(pop);
    const pak = vak.querySelector(".pak");
    const regel = vak.querySelector("p");
    let tikken = 0;
    pak.addEventListener("click", async () => {
      if (tikken > 2) return;
      tikken++;
      pak.dataset.tik = String(tikken);
      pak.classList.remove("schud");
      void pak.offsetWidth;
      pak.classList.add("schud");
      if (tikken < 3) {
        regel.textContent = tikken === 1 ? "Het beweegt. Nog een keer." : "Bijna open.";
        const r = pak.getBoundingClientRect();
        lucht.snipper(r.left + r.width / 2, r.top + r.height * 0.4, 14, 240, 0.8);
        return;
      }
      await wacht(RUSTIG ? 50 : 320);
      vak.classList.add("open");
      lucht.feest();
      vak.querySelector("h1").hidden = false;
      const voor = zelf ? "Je taart staat klaar, maar de kaarsjes zijn weg." : `${feest.bezit} taart staat klaar, maar de kaarsjes zijn weg.`;
      regel.textContent = `${voor} Op elke pagina zit er één verstopt. Zoek ze alle zeven.`;
      await wacht(1100);
      const knop = vak.querySelector(".feest-groot");
      knop.hidden = false;
      knop.addEventListener("click", () => {
        stand.open = true;
        bewaar();
        document.body.append(lucht.doek);
        vak.close();
        vak.remove();
        lucht.stil = false;
        werkHoekBij();
        toonBlad();
      });
    });
  }

  // ---------- Per pagina ----------

  if (pagina === "start") {
    document.body.style.padding = "12px 0 78px"; // ruimte voor de slinger en de taart
    // "Hoi Jochem" wordt een felicitatie
    const groet = document.getElementById("begroeting");
    const groeten = () => {
      const tekst = zelf ? `Gefeliciteerd ${feest.naam}` : `${feest.naam} is jarig`;
      if (groet.textContent !== tekst) groet.textContent = tekst;
    };
    new MutationObserver(groeten).observe(groet, { childList: true, characterData: true, subtree: true });
    groeten();
  } else if (hier >= 0 && !stand.kaarsen.includes(pagina)) {
    try {
      VERSTOP[pagina]({ vind, lucht, wie, ik, feest });
    } catch (e) {
      console.warn("Het kaarsje kon hier niet verstopt worden", e);
    }
  }
  if (!stand.open) geefCadeau();
}

const tussen = (a, b, t) => a + (b - a) * t;
