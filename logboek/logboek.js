// Het logboek van de 924: tankbeurten, kilometers en het verbruik.
// Opslag: collectie "tankbeurten" in Firebase. Het rekenwerk zit in gedeeld/verbruik.js.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan } from "../gedeeld/firebase.js";
import { bijInlogWijziging } from "../gedeeld/inloggen.js";
import { markeerBezocht } from "../gedeeld/nieuw.js?v=202612202330";
import {
  berekenVerbruik,
  eenOp,
  euro,
  getal,
  korteDatum,
  opVolgorde,
} from "../gedeeld/verbruik.js?v=202612211200";
import { opgeslagen } from "../gedeeld/opslaan.js?v=1";

// Voor de "Nieuw"-bolletjes op de startpagina
markeerBezocht("logboek");

const COLLECTIE = "tankbeurten";
const $ = (id) => document.getElementById(id);

let tankbeurten = [];
let ikZelf = "";
let bewerktId = null; // null = nieuwe tankbeurt

const vandaag = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

function tekenAlles() {
  const v = berekenVerbruik(tankbeurten);
  tekenDashboard(v);
  tekenGrafiek(v);
  tekenLijst(v);
}

function tekenDashboard(v) {
  if (v.gemiddeld) {
    $("gemiddeld").innerHTML = `1 op ${getal(v.gemiddeld, 1)}`;
    const laatste = v.metingen.at(-1);
    const verschil = laatste ? laatste.kmPerLiter - v.gemiddeld : 0;
    $("gemiddeld-sub").innerHTML =
      `${getal(100 / v.gemiddeld, 1)} l/100 km` +
      (v.metingen.length > 1
        ? ` · laatste tank <b>${eenOp(laatste.kmPerLiter)}</b> ${verschil >= 0 ? "zuiniger" : "dorstiger"}`
        : "");
  } else {
    $("gemiddeld").textContent = "–";
    $("gemiddeld-sub").textContent = tankbeurten.length
      ? "Nog één keer volgetankt, dan weet je het verbruik"
      : "Tank twee keer vol om te beginnen";
  }

  rol("kmstand", v.kmStand != null ? getal(v.kmStand) : "", "", "km", true);
  if (v.totaalBedrag) rol("totaal", getal(v.totaalBedrag, 2), "€", "");
  else rol("totaal", v.totaalLiters ? getal(v.totaalLiters, 1) : "", "", "liter");
  rol("prijs", v.laatstePrijs ? getal(v.laatstePrijs, 2) : "", "€", "per liter");
}

/** Zet een getal op rolletjes, zoals de telwerken in een oude pomp. */
function rol(id, tekst, voor, na, teller = false) {
  const vak = $(id);
  if (!tekst) {
    vak.textContent = "–";
    vak.removeAttribute("aria-label");
    return;
  }
  const tekens = [...tekst];
  const cijfers = [...vak.querySelectorAll(".rol i")];
  // Zelfde vorm als net? Dan alleen de rolletjes laten draaien
  if (vak.dataset.vorm !== tekst.replace(/\d/g, "0") + voor + na) {
    vak.dataset.vorm = tekst.replace(/\d/g, "0") + voor + na;
    vak.innerHTML =
      `<span class="eenheid">${voor}</span><span class="telwerk${teller ? " teller" : ""}" aria-hidden="true">` +
      tekens
        .map((t) =>
          /\d/.test(t)
            ? `<span class="rol"><i>${[..."0123456789"].join("<br>")}</i></span>`
            : `<span class="komma">${t}</span>`,
        )
        .join("") +
      `</span><span class="eenheid">${na}</span>`;
    cijfers.splice(0, cijfers.length, ...vak.querySelectorAll(".rol i"));
    vak.offsetWidth; // eerst op nul laten staan, dan draaien
  }
  vak.setAttribute("aria-label", `${voor} ${tekst} ${na}`.trim());
  tekens
    .filter((t) => /\d/.test(t))
    .forEach((t, i) => (cijfers[i].style.transform = `translateY(${-t * 10}%)`));
}

/** Waar past "gemiddeld 9,1" langs de stippellijn, zo ver mogelijk van de rode lijn? */
function plekVoorLabel(punten, gem, [links, rechts]) {
  const breed = 84;
  // Hoogte van de rode lijn op een bepaalde x
  const lijnOp = (px) => {
    const i = Math.max(1, punten.findIndex(([qx]) => qx >= px));
    const [[x1, y1], [x2, y2]] = [punten[i - 1], punten[i]];
    return y1 + ((y2 - y1) * (px - x1)) / (x2 - x1 || 1);
  };
  let beste = { ruimte: -Infinity };
  for (let x = links + 4; x <= rechts - breed; x += 8)
    for (const onder of [false, true]) {
      const y = onder ? gem + 14 : gem - 6;
      let ruimte = Infinity;
      for (let px = x - 4; px <= x + breed + 4; px += 6) ruimte = Math.min(ruimte, Math.abs(lijnOp(px) - (y - 4)));
      if (ruimte > beste.ruimte) beste = { x, y, ruimte };
    }
  return beste;
}

/** Lijngrafiek van km per liter per volle tank, met gemiddelde en tik-tooltip. */
function tekenGrafiek(v) {
  const vak = $("grafiek-vak");
  const punten = v.metingen;
  vak.hidden = punten.length < 2;
  if (vak.hidden) return;

  // Teken op ware grootte, zodat de letters niet meeschalen
  const B = Math.max(260, Math.round($("grafiek").clientWidth || 320));
  const H = B > 560 ? 260 : 200;
  const marge = { links: 26, rechts: 6, boven: 44, onder: 24 };
  const waarden = punten.map((p) => p.kmPerLiter);
  let laag = Math.floor(Math.min(...waarden, v.gemiddeld) - 0.5);
  let hoog = Math.ceil(Math.max(...waarden, v.gemiddeld) + 0.5);
  if (hoog - laag < 2) {
    laag -= 1;
    hoog += 1;
  }
  laag = Math.max(0, laag);

  const x = (i) =>
    marge.links +
    (punten.length === 1 ? 0.5 : i / (punten.length - 1)) * (B - marge.links - marge.rechts);
  const y = (w) => marge.boven + (1 - (w - laag) / (hoog - laag)) * (H - marge.boven - marge.onder);

  const stap = Math.max(1, Math.round((hoog - laag) / 3));
  const lijnen = [];
  for (let w = laag; w <= hoog; w += stap) {
    lijnen.push(
      `<line class="rooster" x1="${marge.links}" x2="${B - marge.rechts}" y1="${y(w)}" y2="${y(w)}" />` +
        `<text class="as-tekst" x="${marge.links - 8}" y="${y(w) + 4}" text-anchor="end">${w}</text>`,
    );
  }

  const pad = punten.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.kmPerLiter)}`).join(" ");
  const vlak = `${pad} L${x(punten.length - 1)},${H - marge.onder} L${x(0)},${H - marge.onder} Z`;
  const gem = y(v.gemiddeld);
  const label = plekVoorLabel(punten.map((p, i) => [x(i), y(p.kmPerLiter)]), gem, [marge.links, B - marge.rechts]);

  // datums onderaan: eerste en laatste
  const datums = [0, punten.length - 1]
    .map(
      (i, n) =>
        `<text class="as-tekst" x="${x(i)}" y="${H - 6}" text-anchor="${n ? "end" : "start"}">${korteDatum(punten[i].datum)}</text>`,
    )
    .join("");

  const stappen = punten.length > 1 ? (B - marge.links - marge.rechts) / (punten.length - 1) : 60;
  const raak = punten
    .map(
      (p, i) =>
        `<rect class="raak" data-i="${i}" x="${x(i) - stappen / 2}" y="0" width="${stappen}" height="${H}" />`,
    )
    .join("");

  $("grafiek").innerHTML = `
    <svg viewBox="0 0 ${B} ${H}" role="img"
         aria-label="Verbruik per volle tank, van ${eenOp(waarden[0])} tot ${eenOp(waarden.at(-1))}. Gemiddeld ${eenOp(v.gemiddeld)}.">
      ${lijnen.join("")}
      <line class="gemiddelde" x1="${marge.links}" x2="${B - marge.rechts}" y1="${gem}" y2="${gem}" />
      <path class="vlak" d="${vlak}" />
      <path class="lijn" d="${pad}" />
      <text class="gemiddelde-tekst" x="${label.x}" y="${label.y}">gemiddeld ${getal(v.gemiddeld, 1)}</text>
      <line class="kruis" id="kruis" y1="${marge.boven - 8}" y2="${H - marge.onder}" visibility="hidden" />
      ${punten.map((p, i) => `<circle class="punt" data-punt="${i}" cx="${x(i)}" cy="${y(p.kmPerLiter)}" r="4" />`).join("")}
      ${datums}
      ${raak}
    </svg>
    <div class="tip" id="tip" hidden></div>`;

  // Tik of beweeg over de grafiek: welke tank was dat?
  const svg = $("grafiek").querySelector("svg");
  const toon = (i) => {
    const p = punten[i];
    const kruis = $("kruis");
    kruis.setAttribute("x1", x(i));
    kruis.setAttribute("x2", x(i));
    kruis.setAttribute("visibility", "visible");
    svg.querySelectorAll(".punt").forEach((c) => c.classList.toggle("actief", c.dataset.punt == i));
    const tip = $("tip");
    tip.innerHTML = `<b>${eenOp(p.kmPerLiter)}</b>${korteDatum(p.datum)} · ${getal(p.literPer100, 1)} l/100 km`;
    tip.hidden = false;
    const breedte = tip.offsetWidth;
    const links = Math.min(Math.max(x(i), breedte / 2), B - breedte / 2);
    tip.style.left = `${links}px`;
  };
  const verberg = () => {
    $("kruis").setAttribute("visibility", "hidden");
    $("tip").hidden = true;
    svg.querySelectorAll(".punt.actief").forEach((c) => c.classList.remove("actief"));
  };
  svg.querySelectorAll(".raak").forEach((r) => {
    r.addEventListener("pointerenter", () => toon(Number(r.dataset.i)));
    r.addEventListener("click", () => toon(Number(r.dataset.i)));
  });
  svg.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && verberg());
}

function tekenLijst(v) {
  const perId = Object.fromEntries(v.metingen.map((m) => [m.id, m]));
  const nieuwsteEerst = opVolgorde(tankbeurten).reverse();

  $("leeg").hidden = tankbeurten.length > 0;
  $("aantal").textContent = tankbeurten.length
    ? `${tankbeurten.length} ${tankbeurten.length === 1 ? "keer" : "keer"}`
    : "";

  $("lijst").replaceChildren(
    ...nieuwsteEerst.map((t) => {
      const li = document.createElement("li");
      const knop = document.createElement("button");
      knop.type = "button";
      knop.className = "regel";

      const datum = new Date(`${t.datum}T12:00:00`);
      const meting = perId[t.id];
      const details = [
        `${getal(t.liters, 2)} l`,
        t.bedrag ? euro(t.bedrag) : "",
        naamVan(t.door),
        t.notitie || "",
      ].filter(Boolean);

      knop.innerHTML = `
        <span class="regel-datum"><b></b><span></span></span>
        <span class="regel-midden">
          <span class="regel-km"></span>
          <span class="regel-details"></span>
        </span>
        <span class="verbruik"></span>`;
      knop.querySelector(".regel-datum b").textContent = datum.getDate();
      knop.querySelector(".regel-datum span").textContent = datum.toLocaleDateString("nl-NL", {
        month: "short",
      });
      knop.querySelector(".regel-km").textContent = `${getal(t.km)} km`;
      knop.querySelector(".regel-details").textContent = details.join(" · ");
      const badge = knop.querySelector(".verbruik");
      if (meting) badge.textContent = eenOp(meting.kmPerLiter);
      else {
        badge.textContent = t.vol ? "eerste volle" : "half";
        badge.classList.add("half");
      }
      knop.setAttribute("aria-label", `Tankbeurt ${korteDatum(t.datum)} aanpassen`);
      knop.addEventListener("click", () => openForm(t.id));
      li.append(knop);
      return li;
    }),
  );
}

// ---------------------------------------------------------------------------
// Formulier
// ---------------------------------------------------------------------------

function openForm(id = null) {
  bewerktId = id;
  const t = tankbeurten.find((x) => x.id === id);
  const laatste = opVolgorde(tankbeurten).at(-1);

  $("form-titel").textContent = t ? "Tankbeurt aanpassen" : "Nieuwe tankbeurt";
  $("f-datum").value = t?.datum || vandaag();
  $("f-km").value = t?.km ?? "";
  $("f-km").placeholder = laatste ? `meer dan ${getal(laatste.km)}` : "bijv. 84312";
  $("f-liters").value = t?.liters ?? "";
  $("f-bedrag").value = t?.bedrag ?? "";
  $("f-vol").checked = t ? Boolean(t.vol) : true;
  $("f-notitie").value = t?.notitie || "";
  $("fout").textContent = "";
  $("weg").hidden = !t;
  $("sheet").hidden = false;
  if (!t) setTimeout(() => $("f-km").focus(), 60);
}

function sluitForm() {
  $("sheet").hidden = true;
  bewerktId = null;
}

const leesGetal = (id) => {
  const w = String($(id).value).replace(",", ".").trim();
  return w === "" ? null : Number(w);
};

async function slaOp(event) {
  event.preventDefault();
  const km = leesGetal("f-km");
  const liters = leesGetal("f-liters");
  const bedrag = leesGetal("f-bedrag");

  // Even controleren of de kilometerstand logisch is
  const anderen = tankbeurten.filter((t) => t.id !== bewerktId);
  const datum = $("f-datum").value;
  const ervoor = anderen.filter((t) => t.datum < datum).sort((a, b) => b.km - a.km)[0];
  const erna = anderen.filter((t) => t.datum > datum).sort((a, b) => a.km - b.km)[0];

  let fout = "";
  if (!Number.isFinite(km) || km < 0) fout = "Vul de kilometerstand in.";
  else if (!Number.isFinite(liters) || liters <= 0) fout = "Hoeveel liter heb je getankt?";
  else if (liters > 80) fout = "Zoveel past er echt niet in een 924. Klopt het aantal liter?";
  else if (ervoor && km <= ervoor.km)
    fout = `De teller stond op ${korteDatum(ervoor.datum)} al op ${getal(ervoor.km)} km.`;
  else if (erna && km >= erna.km)
    fout = `Op ${korteDatum(erna.datum)} stond de teller op ${getal(erna.km)} km, dus nu moet het minder zijn.`;
  if (fout) {
    $("fout").textContent = fout;
    return;
  }

  const gegevens = {
    datum,
    km: Math.round(km),
    liters,
    bedrag: bedrag || null,
    vol: $("f-vol").checked,
    notitie: $("f-notitie").value.trim(),
  };

  const id = bewerktId;
  sluitForm();
  try {
    if (id) {
      Object.assign(
        tankbeurten.find((t) => t.id === id),
        gegevens,
      );
      tekenAlles();
      await opgeslagen(setDoc(doc(db, COLLECTIE, id), gegevens, { merge: true }));
    } else {
      await opgeslagen(addDoc(collection(db, COLLECTIE), { ...gegevens, door: ikZelf, gemaakt: Date.now() }));
      meld("Bijgeschreven. In het dorp staat een boom bij.");
    }
  } catch {
    meld("Opslaan lukte niet. Check je internet.");
  }
}

async function haalWeg() {
  if (!bewerktId || !confirm("Deze tankbeurt verwijderen?")) return;
  const id = bewerktId;
  sluitForm();
  try {
    await deleteDoc(doc(db, COLLECTIE, id));
  } catch {
    meld("Verwijderen lukte niet.");
  }
}

let meldingTimer;
function meld(tekst) {
  const melding = $("melding");
  melding.textContent = tekst;
  melding.hidden = false;
  clearTimeout(meldingTimer);
  meldingTimer = setTimeout(() => (melding.hidden = true), 3000);
}

// ---------------------------------------------------------------------------
// Opstarten
// ---------------------------------------------------------------------------

// Grafiek opnieuw tekenen als het scherm draait of de breedte verandert
let vorigeBreedte = 0;
new ResizeObserver(([e]) => {
  const breedte = Math.round(e.contentRect.width);
  if (breedte && Math.abs(breedte - vorigeBreedte) > 8) {
    vorigeBreedte = breedte;
    tekenGrafiek(berekenVerbruik(tankbeurten));
  }
}).observe($("grafiek-vak"));

$("nieuw").addEventListener("click", () => openForm());
$("form").addEventListener("submit", slaOp);
$("annuleer").addEventListener("click", sluitForm);
$("weg").addEventListener("click", haalWeg);
$("sheet").addEventListener("click", (e) => e.target === $("sheet") && sluitForm());
document.addEventListener("keydown", (e) => e.key === "Escape" && sluitForm());

let stopLuisteren = null;
bijInlogWijziging((gebruiker) => {
  if (stopLuisteren) stopLuisteren();
  if (!gebruiker) {
    location.replace("../");
    return;
  }
  ikZelf = String(gebruiker.email || "").toLowerCase();
  stopLuisteren = onSnapshot(
    collection(db, COLLECTIE),
    (snapshot) => {
      tankbeurten = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      tekenAlles();
    },
    () => meld("Laden lukte niet. Staan de regels voor 'tankbeurten' al in Firebase?"),
  );
});
