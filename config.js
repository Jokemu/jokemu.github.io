// STAP 1: plak hier de gegevens uit Firebase (Project settings > Your apps > Web-app).
// Dit is geen geheim: de beveiliging zit in de regels (firestore.rules).
export const firebaseConfig = {
  apiKey: "AIzaSyAVjsc2DNz3EJT5vLq4QJStxeYucXIwxAE",
  authDomain: "porsche924-lijst.firebaseapp.com",
  projectId: "porsche924-lijst",
  storageBucket: "porsche924-lijst.firebasestorage.app",
  messagingSenderId: "224355271230",
  appId: "1:224355271230:web:4a5984317e417d74c5476f"
};

// De twee accounts. De e-mailadressen zijn nep en hoeven niet te bestaan:
// maak ze precies zo aan in Firebase (Authentication > Users > Add user).
export const GEBRUIKERS = [
  { naam: "Jochem", email: "jochem@porsche924.app" },
  { naam: "Emma",   email: "emma@porsche924.app" }
];
