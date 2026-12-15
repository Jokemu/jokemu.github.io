// STAP 1: plak hier de gegevens uit Firebase (Projectinstellingen > Jouw apps > Web-app).
// Dit is geen geheim: de beveiliging zit in de regels (firestore.rules).
export const firebaseConfig = {
  apiKey: "PLAK-HIER",
  authDomain: "PLAK-HIER.firebaseapp.com",
  projectId: "PLAK-HIER",
  storageBucket: "PLAK-HIER.firebasestorage.app",
  messagingSenderId: "PLAK-HIER",
  appId: "PLAK-HIER"
};

// STAP 2: wie mag erin, en welke naam staat er bij "Afgevinkt door ...".
// E-mailadressen met kleine letters.
export const NAMEN = {
  "jouw-email@voorbeeld.nl": "Jochem",
  "haar-email@voorbeeld.nl": "HAAR NAAM"
};
