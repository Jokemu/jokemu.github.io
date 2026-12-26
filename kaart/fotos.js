// Foto's bij een plek op de kaart.
//
// Elke foto is een eigen document in de collectie "fotos":
//   { plek: "<plek-id>", data: "data:image/jpeg;base64,...", door: "<email>", gemaakt: <ms> }
// Foto's worden vóór het opslaan verkleind (max. 1200 px), zodat ze snel laden
// en ruim onder de limiet van Firestore (1 MB per document) blijven.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  where,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { db, naamVan } from "../gedeeld/firebase.js";
import { opgeslagen } from "../gedeeld/opslaan.js?v=1";

const COLLECTIE = "fotos";
const MAX_ZIJDE = 1200;
const MAX_TEKENS = 900_000; // ruim onder 1 MB per document

const $ = (id) => document.getElementById(id);

let fotos = [];
let stopLuisteren = null;
let huidigePlek = null;
let bekekenId = null;
let opties = { ikZelf: () => "", meld: () => {} };

/** Eén keer aanroepen bij het opstarten van de kaartpagina. */
export function koppelFotos({ ikZelf, meld }) {
  opties = { ikZelf, meld };

  $("foto-invoer").addEventListener("change", async (event) => {
    const bestanden = [...event.target.files];
    event.target.value = "";
    for (const bestand of bestanden) await voegToe(bestand);
  });

  $("foto-sluiten").addEventListener("click", sluitFoto);
  $("foto-achtergrond").addEventListener("click", sluitFoto);
  $("foto-weg").addEventListener("click", haalWeg);
  document.addEventListener("keydown", (e) => e.key === "Escape" && sluitFoto());
}

/** Laat de foto's van deze plek zien (en blijf luisteren naar nieuwe). */
export function toonFotosVan(plekId) {
  if (plekId === huidigePlek) return;
  stopFotos();
  huidigePlek = plekId;
  fotos = [];
  tekenStrook();
  stopLuisteren = onSnapshot(
    query(collection(db, COLLECTIE), where("plek", "==", plekId)),
    (snapshot) => {
      fotos = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.gemaakt || 0) - (b.gemaakt || 0));
      tekenStrook();
    },
    () => opties.meld("Foto's laden lukte niet. Staan de regels voor 'fotos' al in Firebase?"),
  );
}

export function stopFotos() {
  if (stopLuisteren) stopLuisteren();
  stopLuisteren = null;
  huidigePlek = null;
}

/** Bij het verwijderen van een plek de foto's ook opruimen. */
export async function verwijderFotosVan(plekId) {
  const snapshot = await getDocs(query(collection(db, COLLECTIE), where("plek", "==", plekId)));
  await Promise.all(snapshot.docs.map((d) => deleteDoc(d.ref)));
}

// ---------------------------------------------------------------------------
// Tekenen
// ---------------------------------------------------------------------------

function tekenStrook() {
  $("foto-teller").textContent = fotos.length ? `${fotos.length}` : "";
  $("foto-strook").replaceChildren(
    ...fotos.map((foto) => {
      const knop = document.createElement("button");
      knop.type = "button";
      knop.className = "foto-duim";
      knop.setAttribute("aria-label", `Foto van ${naamVan(foto.door)} bekijken`);
      const img = document.createElement("img");
      img.src = foto.data;
      img.alt = "";
      img.loading = "lazy";
      knop.append(img);
      knop.addEventListener("click", () => openFoto(foto.id));
      return knop;
    }),
    $("foto-toevoegen"),
  );
}

function openFoto(id) {
  const foto = fotos.find((f) => f.id === id);
  if (!foto) return;
  bekekenId = id;
  $("foto-groot").src = foto.data;
  $("foto-info").textContent = [
    naamVan(foto.door),
    foto.gemaakt
      ? new Date(foto.gemaakt).toLocaleDateString("nl-NL", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  $("foto-kijker").hidden = false;
  $("foto-achtergrond").hidden = false;
}

function sluitFoto() {
  bekekenId = null;
  $("foto-kijker").hidden = true;
  $("foto-achtergrond").hidden = true;
}

// ---------------------------------------------------------------------------
// Toevoegen en weghalen
// ---------------------------------------------------------------------------

async function voegToe(bestand) {
  if (!huidigePlek || !bestand.type.startsWith("image/")) return;
  const plek = huidigePlek;
  $("foto-toevoegen").classList.add("bezig");
  try {
    const data = await verklein(bestand);
    await opgeslagen(
      addDoc(collection(db, COLLECTIE), {
        plek,
        data,
        door: opties.ikZelf(),
        gemaakt: Date.now(),
      }),
    );
  } catch {
    opties.meld("Deze foto toevoegen lukte niet.");
  } finally {
    $("foto-toevoegen").classList.remove("bezig");
  }
}

async function haalWeg() {
  if (!bekekenId || !confirm("Deze foto weghalen?")) return;
  const id = bekekenId;
  sluitFoto();
  try {
    await deleteDoc(doc(db, COLLECTIE, id));
  } catch {
    opties.meld("Weghalen lukte niet.");
  }
}

/** Foto verkleinen naar max. 1200 px en als JPEG teruggeven (data-URL). */
async function verklein(bestand) {
  const beeld = await laadBeeld(bestand);
  const schaal = Math.min(1, MAX_ZIJDE / Math.max(beeld.width, beeld.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(beeld.width * schaal);
  canvas.height = Math.round(beeld.height * schaal);
  canvas.getContext("2d").drawImage(beeld, 0, 0, canvas.width, canvas.height);

  for (const kwaliteit of [0.75, 0.6, 0.45]) {
    const data = canvas.toDataURL("image/jpeg", kwaliteit);
    if (data.length < MAX_TEKENS) return data;
  }
  throw new Error("Foto te groot");
}

async function laadBeeld(bestand) {
  // createImageBitmap draait foto's van je telefoon meteen goed om
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(bestand, { imageOrientation: "from-image" });
    } catch {}
  }
  return new Promise((klaar, fout) => {
    const img = new Image();
    img.onload = () => klaar(img);
    img.onerror = fout;
    img.src = URL.createObjectURL(bestand);
  });
}
