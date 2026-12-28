// Onder de grond: veeg in het dorp omhoog en je zakt langs de gracht door de lagen eronder.
// Elke klus aan de 924 die af is, is een meter. Wat er in die lagen zit staat in onderlagen.js.
//
//   const onder = maakOnder({ dorp, doek, gegevens, naamVan, rustig, klok, nacht, kwijt, pakVondst, dicht })
//   onder.trek(px)      je vinger heeft het dorp `px` omhoog getrokken
//   onder.los(snel)     en laat los: verder zakken, of terug naar boven
//   onder.daal()        in één keer naar beneden, met de knop
//   onder.boven()       terug naar het dorp

import { klem, maakVel, naarRgb, toeval } from "./papier.js?v=3";
import { BAND, ROND, aarde, doorgang, ladder, meng, verloop, vlak } from "./onderhulp.js?v=1";
import { laadStijl, plaatje } from "../gedeeld/gevonden.js?v=3";
import { GRACHT, GRAVEN, KERN, OVERKANT, laagOp } from "./onderlagen.js?v=1";

const GEZIEN = "dorp-onder"; // zoveel meter heb je al zien opengaan
const tijd = (t) => (!t ? 0 : typeof t.toMillis === "function" ? t.toMillis() : typeof t === "number" ? t : Date.parse(t) || 0);
const el = (tag, klas = "", ...inhoud) => {
  const e = document.createElement(tag);
  if (klas) e.className = klas;
  e.append(...inhoud.filter((i) => i != null && i !== ""));
  return e;
};

/** Alle klussen die af zijn, op volgorde: de eerste is de eerste meter. */
export const gegraven = (klussen = []) => klussen.filter((k) => k.klaar).sort((a, b) => tijd(a.klaarOp) - tijd(b.klaarOp) || String(a.id).localeCompare(String(b.id)));

/** Tekent wat stilstaat van een laag op een canvas van `breed` bij `hoog` css-pixels. */
export function tekenVast(doek, laag, { breed, maat, res, vorige, volgende, extra = {} }) {
  const B = breed / maat;
  const zij = (B - 200) / 2;
  const [L, R] = [-zij, 200 + zij];
  const H = laag.hoog + (laag.naam ? BAND : 0);
  const vel = maakVel(B, H, (p) => {
    p.c.translate(zij, 0);
    if (laag.kleur) aarde(p, { L, R, H, kleur: laag.kleur, boven: vorige?.kleur || (vorige ? "#6f6248" : null), zaad: laag.naam || "mol", diepte: laag.meter || 0 });
    if (laag.naam) doorgang(p, H, -laag.hoog + 16);
    laag.teken(p, { L, R, ...extra });
    if (laag.naam) ladder(p, -H - 4, laag.vloer ?? -13);
    if (laag.slot) ladder(p, -H - 4, -240);
    if (laag === GRAVEN) ladder(p, -H - 4, -38);
  }, { onder: 0, res });
  doek.width = Math.round(breed * (res / maat));
  doek.height = Math.round(H * res);
  doek.getContext("2d").drawImage(vel.basis, 9 * res, 9 * res, B * res, H * res, 0, 0, doek.width, doek.height);
  vel.basis.width = vel.sneeuw.width = 0; // het geheugen meteen weer vrij
  return H;
}

/** Zet de context zo dat (0, 0) linksonder in het tafereel ligt. */
export function naarTafereel(c, laag, { breed, maat, res }) {
  c.setTransform(res, 0, 0, res, ((breed / maat - 200) / 2) * res, (laag.hoog + (laag.naam ? BAND : 0)) * res);
}

export function maakOnder({ dorp, doek, gegevens, naamVan, rustig, klok, nacht, kwijt, pakVondst, letters, dicht }) {
  let blad = null;
  let rol, beeld, meter, licht;
  let lagen = [];
  let H = 0;
  let breedte = 0;
  let maat = 2;
  let teller = 0;
  let glijden = null;
  let los = true; // je vinger is niet (meer) met het dorp bezig
  let laatste = 0;
  let zwijgen = 0;
  let vinger = false; // op het scherm
  let stilte = 0;
  let tik = null; // een vinger die misschien ergens op tikt
  let geraakt = -Infinity;

  function open() {
    if (blad) return;
    letters();
    H = dorp.clientHeight;
    const W = (breedte = dorp.clientWidth);
    maat = klem(W / 200, 1.6, 2.5);
    const klussen = gegevens().klussen || [];
    const klaar = gegraven(klussen);
    let gezien = 0;
    try {
      gezien = Number(localStorage.getItem(GEZIEN)) || 0;
    } catch {}

    const lucht = el("div", "onder-lucht");
    beeld = el("canvas", "onder-dorp");
    beeld.setAttribute("aria-hidden", "true");
    beeld.width = doek.width;
    beeld.height = doek.height;
    rol = el("div", "onder-rol", lucht);
    rol.tabIndex = -1;
    const water = kleurOnderaan();
    // De weerspiegeling lost op in het water eronder
    const waas = el("div", "onder-waas");
    waas.style.background = `linear-gradient(transparent, ${water})`;
    lucht.append(beeld, waas);

    // Alles af? Dan is de mol aan de andere kant uitgekomen
    const af = klussen.length > 0 && klaar.length === klussen.length;
    const rij = [GRACHT, ...klaar.map((_, i) => laagOp(i + 1)), ...(af ? [KERN, OVERKANT] : [GRAVEN])];
    lagen = rij.map((laag, i) => {
      const klus = klaar[i - 1];
      const echt = Math.min(i, klaar.length);
      const vak = el("section", laag === GRACHT ? "laag gracht" : laag === GRAVEN ? "laag graven" : "laag");
      const vast = el("canvas", "laag-vast");
      const leven = el("canvas", "laag-leven");
      vast.setAttribute("aria-hidden", "true");
      leven.setAttribute("aria-hidden", "true");
      const hoog = (laag.hoog + (laag.naam ? BAND : 0)) * maat;
      vak.style.height = `${hoog}px`;
      vak.append(vast, leven);
      if (laag.naam) {
        const kop = el("header", "laag-kop", el("b", "", klus ? `${i} m` : "Kern"), klus && el("h2", "", laag.naam), klus && el("p", "", klus.titel), klus && el("p", "wie", [klus.klaarDoor && naamVan(klus.klaarDoor), tijd(klus.klaarOp) && new Date(tijd(klus.klaarOp)).toLocaleDateString("nl-NL", { day: "numeric", month: "long" })].filter(Boolean).join(", ")));
        kop.style.maxWidth = `${Math.min(W * 0.8, 160 * maat)}px`;
        kop.style.left = `${W / 2 - 90 * maat}px`;
        kop.style.height = `${BAND * maat}px`;
        vak.append(kop);
      }
      if (laag === GRAVEN) vak.append(onderaan(klaar.length, klussen.length));
      if (laag === OVERKANT) vak.classList.add("overkant");
      const nieuw = klus && i > gezien;
      const mij = { laag, vak, vast, leven, hoog, meter: echt, tel: {}, beurt: {}, getekend: false, nodig: false, zicht: false, nieuw, opengaan: null, extra: laag === GRACHT ? { water, diep: diepWater(), nacht: nacht() } : { meters: klaar.length, datum: klok(), maand: klok().getMonth(), uur: klok().getHours() } };
      if (nieuw) vak.classList.add("dichtgegooid");
      // Kleine dingen bovenop de grote
      for (const [x, y, b, h, tekst, sleutel] of [...(laag.raak || [])].sort((a, b) => b[2] * b[3] - a[2] * a[3])) {
        const k = el("button", "laag-raak");
        k.type = "button";
        k.setAttribute("aria-label", `Bekijk iets in ${laag.naam || (laag === GRAVEN ? "de kuil" : "de gracht")}`);
        k.style.cssText = `left:${W / 2 + (x - 100) * maat}px;bottom:${(-y - h) * maat}px;width:${b * maat}px;height:${h * maat}px`;
        k.addEventListener("click", () => zeg(mij, x + b / 2, y, tekst, sleutel, h));
        vak.append(k);
      }
      // Ligt het verloren ding van deze week hier beneden?
      const zoek = kwijt();
      if (zoek && klus && i === zoek.plek.onder) {
        laadStijl();
        const k = el("button", "verloren", plaatje(zoek.ding, maat * 0.62));
        k.type = "button";
        k.setAttribute("aria-label", "Er ligt hier iets raars");
        k.style.cssText = `left:${W / 2 + (zoek.plek.dx - 100) * maat}px;bottom:${8 * maat}px`;
        k.addEventListener("click", () => pakVondst(zoek, () => k.remove()));
        vak.append(k);
      }
      rol.append(vak);
      return mij;
    });

    const omhoog = el("button", "onder-omhoog");
    omhoog.type = "button";
    omhoog.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Naar boven`;
    omhoog.addEventListener("click", boven);
    meter = el("p", "onder-meter", "0 m");
    licht = el("div", "onder-licht");
    blad = el("section", "onder", rol, licht, omhoog, meter);
    blad.setAttribute("aria-label", "Onder de grond");
    dorp.append(blad);
    document.body.classList.add("onder-open");
    kopieer();

    const kijker = new IntersectionObserver((rij) => {
      for (const { target, isIntersecting } of rij) {
        const l = lagen.find((x) => x.vak === target);
        if (l) l.zicht = isIntersecting;
      }
    }, { root: rol, rootMargin: "120px 0px" });
    const ruim = new IntersectionObserver((rij) => {
      for (const { target, isIntersecting } of rij) {
        const l = lagen.find((x) => x.vak === target);
        if (!l) continue;
        l.nodig = isIntersecting;
        if (!isIntersecting && l.getekend) [l.vast.width, l.leven.width, l.getekend] = [0, 0, false];
      }
    }, { root: rol, rootMargin: "110% 0px" });
    lagen.forEach((l) => { kijker.observe(l.vak); ruim.observe(l.vak); });
    rol.addEventListener("scroll", opRol, { passive: true });
    for (const soort of ["pointerdown", "wheel", "touchstart"]) rol.addEventListener(soort, () => (glijden = null), { passive: true });
    rol.addEventListener("touchstart", (e) => {
      vinger = true;
      const { clientX: x, clientY: y } = e.touches[0];
      tik = e.touches.length === 1 ? { x, y, tijd: e.timeStamp } : null;
    }, { passive: true });
    rol.addEventListener("touchmove", (e) => {
      const { clientX: x, clientY: y } = e.touches[0];
      if (tik && Math.hypot(x - tik.x, y - tik.y) > 12) tik = null;
    }, { passive: true });
    for (const soort of ["touchend", "touchcancel"]) rol.addEventListener(soort, (e) => {
      vinger = false;
      if (tik && soort === "touchend" && e.timeStamp - tik.tijd < 500) raak(tik.x, tik.y);
      tik = null;
      opRol();
    }, { passive: true });
    // De browser stuurt zelf ook nog een klik, als het beeld stilstond. Eén keer is genoeg.
    blad.addEventListener("click", (e) => {
      if (!e.isTrusted || performance.now() - geraakt > 700) return;
      e.stopPropagation();
      e.preventDefault();
    }, true);
    teller = requestAnimationFrame(leef);
  }

  /** De kleur van het water op de onderste rij van het dorp, zodat de gracht er naadloos onder past. */
  function kleurOnderaan() {
    try {
      const c = doek.getContext("2d");
      let som = [0, 0, 0];
      for (let i = 0; i < 12; i++) {
        const d = c.getImageData(Math.floor(((i + 0.5) / 12) * doek.width), doek.height - 3, 1, 1).data;
        som = som.map((s, k) => s + d[k] / 12);
      }
      return `#${som.map((s) => Math.round(s).toString(16).padStart(2, "0")).join("")}`;
    } catch {
      return "#4a7a92";
    }
  }
  const diepWater = () => meng("#1f4a54", "#0c1b30", nacht());

  const vorigeVan = (l) => lagen[lagen.indexOf(l) - 1]?.laag;
  function werkAf(l) {
    const dpr = Math.min(3, devicePixelRatio || 1);
    const breed = dorp.clientWidth;
    tekenVast(l.vast, Object.assign(l.laag, { meter: l.meter }), { breed, maat, res: maat * Math.min(dpr, 2.6), vorige: vorigeVan(l), extra: l.extra });
    l.res = maat * Math.min(dpr, 2);
    l.leven.width = Math.round(breed * (l.res / maat));
    l.leven.height = Math.round(l.hoog * (l.res / maat));
    l.getekend = true;
  }

  function onderaan(klaar, totaal) {
    const { hint } = laagOp(klaar + 1);
    const vak = el("div", "onder-voet",
      el("p", "", `Verder is de mol nog niet. Elke klus aan de 924 is een meter en er ${totaal - klaar === 1 ? "is er nog één" : `zijn er nog ${totaal - klaar}`}.`),
      hint && el("p", "hint", hint));
    const naar = el("a", "", "Naar de klussen");
    naar.href = "../klussen/";
    vak.append(naar);
    return vak;
  }

  /**
   * Tikken terwijl het beeld nog doorrolt: de browser stopt dan alleen het scrollen en stuurt geen klik. Daarom kijken we
   * zelf wat er onder je vinger zit, en nemen we iets wat er vlak naast ligt ook goed.
   */
  function raak(x, y) {
    let doel = document.elementFromPoint(x, y)?.closest("button, a");
    if (doel && !rol.contains(doel)) return;
    if (!doel) {
      let dichtst = 18;
      for (const k of rol.querySelectorAll(".laag:not(.dichtgegooid) .laag-raak")) {
        const r = k.getBoundingClientRect();
        const ver = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (ver < dichtst) [dichtst, doel] = [ver, k];
      }
    }
    if (!doel) return;
    geraakt = performance.now();
    doel.click();
  }

  // ---------- Praten ----------

  function zeg(l, x, y, tekst, sleutel = String(x), h = 0) {
    l.tel[sleutel] = performance.now();
    navigator.vibrate?.(8);
    let zin = typeof tekst === "function" ? tekst({ ...l.extra, t: performance.now(), tel: l.tel }) : tekst;
    if (Array.isArray(zin)) zin = zin[(l.beurt[sleutel] = (l.beurt[sleutel] ?? -1) + 1) % zin.length];
    blad.querySelector(".zegje")?.remove();
    if (!zin) return;
    const z = el("p", "zegje", zin);
    z.setAttribute("role", "status");
    l.vak.append(z);
    const W = dorp.clientWidth;
    const midden = W / 2 + (x - 100) * maat;
    const links = klem(midden - z.offsetWidth / 2, 12, W - z.offsetWidth - 12);
    z.style.left = `${links}px`;
    z.style.setProperty("--punt", `${klem(midden - links, 16, z.offsetWidth - 16)}px`);
    // Boven het ding, maar niet door de naam van de laag heen
    let top = Math.max((l.laag.naam ? BAND - 6 : 2) * maat, l.hoog + y * maat - z.offsetHeight - 9);
    // Zit het zo hoog in beeld dat de knoppen ervoor hangen, dan komt het eronder
    if (l.vak.offsetTop + top - rol.scrollTop < 66) {
      top = Math.min(l.hoog - z.offsetHeight - 4, l.hoog + (y + h) * maat + 9);
      z.classList.add("eronder");
    }
    z.style.top = `${top}px`;
    clearTimeout(zwijgen);
    zwijgen = setTimeout(() => z.remove(), 2400 + zin.length * 55);
  }

  // ---------- Bewegen ----------

  function kopieer() {
    if (rol.scrollTop > H) return;
    if (beeld.width !== doek.width || beeld.height !== doek.height) [beeld.width, beeld.height] = [doek.width, doek.height];
    beeld.getContext("2d").drawImage(doek, 0, 0);
  }

  function opRol() {
    const y = rol.scrollTop;
    blad.classList.toggle("onderweg", y > H * 0.35);
    const midden = y + H * 0.5;
    let m = 0;
    for (const l of lagen) if (l.vak.offsetTop + BAND * maat * 0.6 < midden) m = l.meter;
    if (meter.textContent !== `${m} m`) meter.textContent = `${m} m`;
    const diep = klem((y - H * 0.7) / (H * 1.1));
    // Aan de andere kant is het weer dag
    const buiten = lagen.at(-1).laag === OVERKANT ? klem((y + H - lagen.at(-1).vak.offsetTop) / (H * 0.8)) : 0;
    licht.style.opacity = diep * klem(0.62 + m * 0.03, 0, 0.95) * (1 - buiten);
    if (y <= 0 && los && !glijden) return sluit();
    // Blijf je bijna boven hangen, dan ben je weer in het dorp
    clearTimeout(stilte);
    stilte = setTimeout(() => blad && los && !vinger && !glijden && rol.scrollTop < H * 0.45 && glijd(0, 320, sluit), 170);
  }

  function glijd(naar, duur, klaar) {
    if (rustig()) {
      rol.scrollTop = naar;
      opRol();
      return klaar?.();
    }
    const van = rol.scrollTop;
    const begin = performance.now();
    const ik = (glijden = () => {
      const v = klem((performance.now() - begin) / duur);
      rol.scrollTop = van + (naar - van) * (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
      if (v < 1) return;
      if (glijden === ik) glijden = null;
      klaar?.();
    });
  }

  function trek(px) {
    if (!blad) open();
    los = false;
    glijden = null;
    rol.scrollTop = Math.max(0, px);
  }
  function laatLos(snel) {
    if (!blad) return;
    los = true;
    const y = rol.scrollTop;
    if (y < 56 && snel < 0.35) return glijd(0, 220, sluit);
    glijd(Math.max(y + 40, H * 0.93), 720);
  }
  function daal() {
    if (!blad) open();
    los = true;
    glijd(H * 0.93, 1500);
    rol.focus({ preventScroll: true });
  }
  function boven() {
    if (!blad) return;
    glijd(0, klem(500 + rol.scrollTop * 0.28, 700, 2400), sluit);
  }
  function sluit() {
    if (!blad) return;
    cancelAnimationFrame(teller);
    clearTimeout(zwijgen);
    clearTimeout(stilte);
    vinger = false;
    lagen.forEach((l) => ([l.vast.width, l.leven.width] = [0, 0]));
    blad.remove();
    blad = null;
    lagen = [];
    glijden = null;
    document.body.classList.remove("onder-open");
    dicht?.();
  }

  // ---------- Leven ----------

  function leef(t) {
    teller = requestAnimationFrame(leef);
    glijden?.();
    if (!blad) return;
    // Hooguit één laag per beeldje tekenen, die in beeld is eerst. Dan blijft het scrollen soepel.
    const wacht = lagen.find((l) => l.zicht && !l.getekend) || lagen.find((l) => l.nodig && !l.getekend);
    if (wacht) werkAf(wacht);
    if (t - laatste < (rustig() ? 400 : 30) || document.hidden) return;
    laatste = t;
    kopieer();
    const breed = dorp.clientWidth;
    for (const l of lagen) {
      if (!l.zicht || !l.getekend) continue;
      const c = l.leven.getContext("2d");
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, l.leven.width, l.leven.height);
      naarTafereel(c, l.laag, { breed, maat, res: l.res });
      l.laag.leef?.(c, { t, stil: rustig(), tel: l.tel, ...l.extra, datum: klok() });
      if (l.nieuw) stortIn(l, c, t, breed);
    }
  }

  /** Een meter die je nog niet gezien hebt zit nog vol aarde, tot je erbij bent. */
  function stortIn(l, c, t, breed) {
    const top = l.vak.offsetTop - rol.scrollTop;
    if (!l.opengaan && top < H * 0.62 && top + l.hoog > H * 0.18 && !glijden) {
      l.opengaan = t;
      navigator.vibrate?.([12, 60, 18]);
      try {
        localStorage.setItem(GEZIEN, Math.max(l.meter, Number(localStorage.getItem(GEZIEN)) || 0));
      } catch {}
      l.vak.classList.remove("dichtgegooid");
    }
    const v = l.opengaan == null ? 0 : (t - l.opengaan) / (rustig() ? 1 : 1900);
    if (v >= 1) return (l.nieuw = false);
    const r = toeval(`kluit-${l.meter}`);
    const zij = (breed / maat - 200) / 2;
    const [kol, rijen] = [Math.ceil((200 + zij * 2) / 21) + 2, Math.ceil((l.laag.hoog + 6) / 19)];
    const punt = (i, j) => { const q = toeval(`punt-${l.meter}-${i}-${j}`); return [-zij - 18 + i * 21 + (q() - 0.5) * 13, -l.laag.hoog - 2 + j * 19 + (q() - 0.5) * 11]; };
    for (let j = 0; j < rijen; j++) for (let i = 0; i < kol; i++) {
      const hoeken = [punt(i, j), punt(i + 1, j), punt(i + 1, j + 1), punt(i, j + 1)];
      const tint = meng(l.laag.kleur, r() < 0.5 ? "#e8cfa8" : "#1a1018", r() * 0.2);
      const [mx, my] = [hoeken.reduce((s, q) => s + q[0], 0) / 4, hoeken.reduce((s, q) => s + q[1], 0) / 4];
      const wacht = Math.min(0.5, Math.hypot(mx - 100, (my + l.laag.hoog * 0.5) * 1.2) / 260 + r() * 0.12);
      const s = Math.max(0, (v - wacht) / (1 - wacht)) * 1.3;
      const draai = (r() - 0.5) * 5 * s;
      if (s > 1.25) continue;
      c.save();
      c.translate(mx + (mx - 100) * 0.25 * s, my + 200 * s * s - 14 * s);
      c.rotate(draai);
      const m = v ? 1 - s * 0.35 : 1.06;
      c.scale(m, m);
      c.globalAlpha = klem((1.25 - s) * 5);
      vlak(c, tint, (q) => { hoeken.forEach(([x, y], k) => (k ? q.lineTo(x - mx, y - my) : q.moveTo(x - mx, y - my))); q.closePath(); });
      c.strokeStyle = "rgba(255, 236, 205, 0.09)";
      c.lineWidth = 0.7;
      c.stroke();
      c.restore();
    }
  }

  /** Het scherm is gedraaid of groter geworden: alles opnieuw op maat, op dezelfde diepte. */
  function pas() {
    if (!blad) return;
    if (Math.abs(dorp.clientWidth - breedte) < 2) return void (H = dorp.clientHeight);
    const deel = rol.scrollTop / Math.max(1, rol.scrollHeight - H);
    const dichtDaarna = dicht;
    dicht = null;
    sluit();
    dicht = dichtDaarna;
    open();
    rol.scrollTop = deel * (rol.scrollHeight - H);
    los = true;
    opRol();
  }

  return { open, trek, los: laatLos, daal, boven, sluit, pas, isOpen: () => Boolean(blad), dorpWeg: () => Boolean(blad) && rol.scrollTop > H };
}
