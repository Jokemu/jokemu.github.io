// "Nieuw"-bolletjes op de startpagina.
//
// Elke pagina onthoudt (op dit apparaat) wanneer je er voor het laatst was.
// De startpagina kijkt of de ander daarna nog iets heeft toegevoegd of aangepast.

const sleutel = (id) => `bezocht-${id}`;

/** Roep dit aan op een pagina: "ik heb dit nu gezien". Ook bij weggaan, zodat wat je
 *  terwijl de pagina openstond binnenkwam niet als nieuw blijft staan. */
export function markeerBezocht(id) {
  const zet = () => {
    try {
      localStorage.setItem(sleutel(id), String(Date.now()));
    } catch (e) {}
  };
  zet();
  document.addEventListener("visibilitychange", () => document.hidden && zet());
  window.addEventListener("pagehide", zet);
}

/** Wanneer je hier voor het laatst was (0 = nog nooit op dit apparaat). */
export function laatstBezocht(id) {
  try {
    return Number(localStorage.getItem(sleutel(id))) || 0;
  } catch (e) {
    return 0;
  }
}

/** Zet een Firestore-tijd, getal of leeg om naar milliseconden. */
export function tijdVan(t) {
  if (!t) return 0;
  if (typeof t.toMillis === "function") return t.toMillis();
  return Number(t) || 0;
}

/** De laatste reactie van iemand op een item (zie gedeeld/reacties.js). */
export function laatsteReactieVan(item, email) {
  return tijdVan(item?.reacties?.[email]?.op);
}
