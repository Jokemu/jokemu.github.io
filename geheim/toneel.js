// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Het slot: kaarsjes uitblazen, het licht gaat uit, en dan de scène op een groot doek.

import { maakGeluid } from "./geluid.js?v=1";
import { FEEST, taart } from "./plaatjes.js?v=1";

const RUSTIG = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));

export function speelSlot({ wie, ik, bijKlaar, bijSluiten }) {
  const feest = FEEST[wie];
  const geluid = maakGeluid();
  const vak = document.createElement("section");
  vak.className = "feest-slot";
  vak.setAttribute("role", "dialog");
  vak.setAttribute("aria-modal", "true");
  vak.setAttribute("aria-label", `De verjaardag van ${feest.naam}`);
  vak.innerHTML = `
    <canvas hidden></canvas>
    <div class="feest-blaas">${taart(wie, [0, 1, 2, 3, 4, 5, 6])}</div>
    <p class="feest-regel" aria-live="polite">Blaas ze uit. Veeg met je vinger over de vlammen.</p>
    <button class="feest-mic" type="button">Echt blazen</button>
    <div class="feest-knoppen"><button type="button" data-sluit>Sluiten</button><button type="button" data-geluid aria-pressed="false">Geluid uit</button></div>`;
  document.body.append(vak);
  document.documentElement.classList.add("feest-dicht");
  const regel = vak.querySelector(".feest-regel");
  const doek = vak.querySelector("canvas");
  let bezig = true;
  let microfoon = null;

  const zeg = (tekst) => {
    regel.classList.remove("nieuw");
    void regel.offsetWidth;
    regel.textContent = tekst;
    regel.classList.add("nieuw");
  };

  function sluit() {
    bezig = false;
    microfoon?.();
    geluid.stop();
    removeEventListener("keydown", toets);
    vak.remove();
    document.documentElement.classList.remove("feest-dicht");
    bijSluiten?.();
  }
  const toets = (e) => e.key === "Escape" && sluit();
  addEventListener("keydown", toets);
  vak.querySelector("[data-sluit]").addEventListener("click", sluit);
  const knopGeluid = vak.querySelector("[data-geluid]");
  knopGeluid.addEventListener("click", () => {
    geluid.zetUit(!geluid.uit);
    knopGeluid.textContent = geluid.uit ? "Geluid aan" : "Geluid uit";
    knopGeluid.setAttribute("aria-pressed", String(geluid.uit));
  });

  // ---------- Kaarsjes ----------

  const kaarsen = [...vak.querySelectorAll(".kaars")];
  let uit = 0;
  function doof(kaars) {
    if (!kaars || kaars.classList.contains("uit")) return;
    kaars.classList.add("uit");
    uit++;
    geluid.ruis({ hard: 0.16, lang: 0.3, hoog: 900, naar: 300 });
    vak.style.setProperty("--donker", String(uit / 7));
    if (uit === 7) naarScene();
  }
  const onder = (e) => {
    const [x, y] = [e.clientX, e.clientY];
    for (const k of kaarsen) {
      const r = k.querySelector(".vlam").getBoundingClientRect();
      if (Math.abs(x - (r.left + r.width / 2)) < r.width / 2 + 9 && y > r.top - 22 && y < r.bottom + 16) doof(k);
    }
  };
  const blaasvak = vak.querySelector(".feest-blaas");
  blaasvak.addEventListener("pointerdown", onder);
  blaasvak.addEventListener("pointermove", onder);

  const mic = vak.querySelector(".feest-mic");
  if (!navigator.mediaDevices?.getUserMedia) mic.hidden = true;
  mic.addEventListener("click", async () => {
    try {
      const stroom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const meter = ctx.createAnalyser();
      meter.fftSize = 512;
      ctx.createMediaStreamSource(stroom).connect(meter);
      const d = new Uint8Array(meter.fftSize);
      microfoon = () => {
        stroom.getTracks().forEach((s) => s.stop());
        ctx.close();
        microfoon = null;
      };
      if (!bezig || uit === 7) return microfoon();
      mic.hidden = true;
      zeg("Blaas maar in je microfoon.");
      let vol = 0;
      const luister = () => {
        if (!microfoon) return;
        meter.getByteTimeDomainData(d);
        const hard = Math.sqrt(d.reduce((s, v) => s + (v - 128) ** 2, 0) / d.length) / 128;
        vol = hard > 0.14 ? vol + 1 : Math.max(0, vol - 1);
        if (vol > 5) {
          vol = 0;
          doof(kaarsen.find((k) => !k.classList.contains("uit")));
        }
        requestAnimationFrame(luister);
      };
      luister();
    } catch {
      mic.hidden = true;
      zeg("De microfoon mag niet mee. Veeg met je vinger over de vlammen.");
    }
  });

  // ---------- De scène ----------

  async function naarScene() {
    microfoon?.();
    mic.hidden = true;
    regel.textContent = "";
    const naam = wie === "emma" ? "tuin" : "huis";
    const [module] = await Promise.all([
      naam === "tuin" ? import("./tuin.js?v=1") : import("./huis.js?v=1"),
      document.fonts?.load?.('800 40px "Overpass"').catch(() => {}),
      wacht(1500),
    ]);
    if (!bezig) return;
    const felicitatie = ik === wie ? `Gefeliciteerd, ${feest.naam}.` : `${feest.naam} is jarig. Feliciteer ${wie === "emma" ? "haar" : "hem"} maar even.`;
    const scene = (naam === "tuin" ? module.maakTuin : module.maakHuis)({ geluid, zeg, felicitatie, rustig: RUSTIG });
    const c = doek.getContext("2d");
    const maat = () => {
      const D = Math.min(2, devicePixelRatio || 1);
      const [w, h] = [innerWidth, innerHeight];
      doek.width = w * D;
      doek.height = h * D;
      scene.maat(w, h, D);
      c.setTransform(D, 0, 0, D, 0, 0);
    };
    maat();
    let wachtMaat = 0;
    const opnieuw = () => {
      clearTimeout(wachtMaat);
      wachtMaat = setTimeout(() => bezig && maat(), 250);
    };
    addEventListener("resize", opnieuw);
    blaasvak.remove();
    vak.classList.add("scene", naam);
    doek.hidden = false;
    zeg(scene.begin);
    bijKlaar?.();

    const vingers = new Map();
    doek.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      geluid.wakker();
      vingers.set(e.pointerId, [e.clientX, e.clientY]);
      scene.tik(e.clientX, e.clientY);
    });
    doek.addEventListener("pointermove", (e) => {
      const v = vingers.get(e.pointerId);
      if (!v || !scene.veeg) return;
      scene.veeg(e.clientX, e.clientY, v[0], v[1]);
      vingers.set(e.pointerId, [e.clientX, e.clientY]);
    });
    for (const s of ["pointerup", "pointercancel"]) doek.addEventListener(s, (e) => vingers.delete(e.pointerId));

    let vorige = 0;
    const loop = (nu) => {
      if (!bezig) return removeEventListener("resize", opnieuw);
      const dt = Math.min(0.05, (nu - (vorige || nu)) / 1000);
      vorige = nu;
      if (!document.hidden) scene.teken(c, dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
