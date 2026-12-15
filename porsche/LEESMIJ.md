# Porsche 924 klusjeslijst: zo zet je hem online

Alles is gratis: GitHub Pages voor de website, en Firebase (het gratis Spark-abonnement) voor de inlog en de opslag. Je hoeft nergens een betaalkaart in te vullen.

Reken op ongeveer 15 minuten. Je doet dit maar één keer.

De site komt op: **https://jokemu.github.io/porsche/**

---

## Deel 1: Firebase instellen (inlog + database)

1. Ga naar **console.firebase.google.com** en log in met je Google-account.
2. Klik op **Create a project** (of *Project toevoegen*). Noem het bijvoorbeeld `porsche-924`. Google Analytics mag **uit**. Klik door tot het project klaar is.

### Inloggen aanzetten
3. Kies links **Build → Authentication** en klik op **Get started**.
4. Kies **Email/Password**, zet de eerste schakelaar **aan** en klik **Save**.
5. Ga naar het tabblad **Users** en klik **Add user**. Maak twee accounts aan:
   - jouw e-mailadres + een wachtwoord
   - haar e-mailadres + een wachtwoord (dat geef je haar, en ze kan het later zelf veranderen via *Wachtwoord vergeten?*)

### Database aanmaken
6. Kies links **Build → Firestore Database** en klik op **Create database**.
   - Vraagt hij om een *edition*? Kies **Standard**.
   - Locatie: **europe-west4 (Netherlands)**.
   - Kies **Start in production mode**.
7. Ga naar het tabblad **Rules**. Haal alles weg en plak de inhoud van **firestore.rules**. Zet daarin jullie twee e-mailadressen, met kleine letters. Klik **Publish**.

### De sleutels ophalen
8. Klik linksboven op het tandwieltje → **Project settings**.
9. Scroll naar **Your apps** en klik op het **</>** (Web)-icoontje. Geef een naam, bijvoorbeeld `klusapp`. Zet **Firebase Hosting niet** aan en klik **Register app**.
10. Je ziet nu een stukje code met `const firebaseConfig = { ... }`. Kopieer de waardes (apiKey, authDomain, enzovoort) naar **config.js**, op de plekken met `PLAK-HIER`.
11. Zet in **config.js** onder `NAMEN` jullie e-mailadressen met de namen die je wilt zien, zoals bij "Afgevinkt door Jochem".

> De gegevens in config.js zijn geen geheim. Iedereen mag ze zien. De beveiliging zit in de regels van stap 7: alleen jullie twee e-mailadressen kunnen erin.

---

## Deel 2: Online zetten via GitHub Desktop

12. Zet de map **porsche** (met daarin index.html, config.js, manifest.json, icon.png) in je map **jokemu.github.io**.
13. Open **GitHub Desktop**. Je ziet de nieuwe bestanden staan. Typ onderin bij *Summary* bijvoorbeeld `Porsche klusjeslijst`, klik **Commit to main** en daarna **Push origin**.
14. Wacht een minuutje en open **https://jokemu.github.io/porsche/**.

---

## Deel 3: De eerste keer openen

15. Log in met je e-mailadres en wachtwoord.
16. Tik op **Naar de lijst**. De lijst is nog leeg, dus tik op **Startlijst neerzetten**. Dan staan alle 37 klussen erin. Dit hoeft maar één keer.
17. Stuur haar de link plus haar e-mailadres en wachtwoord. Op de uitlegpagina staat hoe ze de site als app op haar telefoon zet.

---

## Werkt iets niet?

- **"Bijna klaar: Firebase is nog niet ingesteld"**: config.js is nog niet ingevuld (stap 10).
- **"Dit account mag de lijst (nog) niet zien"**: het e-mailadres staat niet goed in de regels (stap 7). Let op typfouten en kleine letters, en vergeet niet op **Publish** te klikken.
- **"E-mail of wachtwoord klopt niet"**: kijk bij Authentication → Users of het account bestaat.
- **Je ziet een oude versie**: ververs de pagina. Op de telefoon kun je de app ook even sluiten en opnieuw openen.
