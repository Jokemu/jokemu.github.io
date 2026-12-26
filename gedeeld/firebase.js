// Gedeelde Firebase-verbinding voor de startpagina en de kaart.
// (De klusjeslijst heeft nog zijn eigen verbinding in klussen/klussen.js.)

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";
import { firebaseConfig, GEBRUIKERS } from "../config.js";

export { GEBRUIKERS };

export const app = initializeApp(firebaseConfig);
// Hetzelfde als getAuth, maar zonder inloggen via Google en zo. Dat gebruiken we niet, en op een iPhone wacht Firebase
// er bij het openen wel op.
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
});
export const db = maakDatabase();

/** Database met offline-cache; valt terug op een gewone verbinding als dat niet lukt. */
function maakDatabase() {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    return initializeFirestore(app, {});
  }
}

/** "jochem@porsche924.app" -> "Jochem" */
export function naamVan(email) {
  const adres = String(email || "").toLowerCase();
  const gebruiker = GEBRUIKERS.find((g) => g.email.toLowerCase() === adres);
  return gebruiker ? gebruiker.naam : adres.split("@")[0];
}
