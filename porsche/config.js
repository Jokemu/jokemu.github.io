// STAP 1: plak hier de gegevens uit Firebase (Project settings > Your apps > Web-app).
// Dit is geen geheim: de beveiliging zit in de regels (firestore.rules).
export const firebaseConfig = {
  apiKey: "PLAK-HIER",
  authDomain: "PLAK-HIER.firebaseapp.com",
  projectId: "PLAK-HIER",
  storageBucket: "PLAK-HIER.firebasestorage.app",
  messagingSenderId: "PLAK-HIER",
  appId: "PLAK-HIER"
};

// De twee accounts. De e-mailadressen zijn nep en hoeven niet te bestaan:
// maak ze precies zo aan in Firebase (Authentication > Users > Add user).
export const GEBRUIKERS = [
  { naam: "Jochem", email: "jochem@porsche924.app" },
  { naam: "Emma",   email: "emma@porsche924.app" }
];
