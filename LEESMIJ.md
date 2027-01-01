# Porsche 924 klusjeslijst: zo zet je hem online

Alles is gratis: GitHub Pages voor de website, en Firebase (het gratis Spark-abonnement) voor de inlog en de opslag. Je hoeft nergens een betaalkaart in te vullen.

Reken op ongeveer 15 minuten. Je doet dit maar één keer.

De site komt op: **https://jokemu.github.io/**

---

## Deel 1: Firebase instellen (inlog + database)

1. Ga naar **console.firebase.google.com** en log in met je Google-account.
2. Klik op **Create a project** (of *Project toevoegen*). Noem het bijvoorbeeld `porsche-924`. Google Analytics mag **uit**. Klik door tot het project klaar is.

### Inloggen aanzetten
3. Kies links **Build → Authentication** en klik op **Get started**.
4. Kies **Email/Password**, zet de eerste schakelaar **aan** en klik **Save**.
5. Ga naar het tabblad **Users** en klik **Add user**. Maak twee accounts aan. De e-mailadressen zijn nep en hoeven niet te bestaan:
   - `jochem@porsche924.app` + een wachtwoord
   - `emma@porsche924.app` + een wachtwoord (dat geef je haar)

   Wachtwoord vergeten? Dan kun je het hier bij Users zelf resetten.

### Database aanmaken
6. Kies links **Build → Firestore Database** en klik op **Create database**.
   - Vraagt hij om een *edition*? Kies **Standard**.
   - Locatie: **europe-west4 (Netherlands)**.
   - Kies **Start in production mode**.
7. Ga naar het tabblad **Rules**. Haal alles weg en plak de inhoud van **firestore.rules**. Klik **Publish**.

### De sleutels ophalen
8. Klik linksboven op het tandwieltje → **Project settings**.
9. Scroll naar **Your apps** en klik op het **</>** (Web)-icoontje. Geef een naam, bijvoorbeeld `klusapp`. Zet **Firebase Hosting niet** aan en klik **Register app**.
10. Je ziet nu een stukje code met `const firebaseConfig = { ... }`. Kopieer de waardes (apiKey, authDomain, enzovoort) naar **config.js**, op de plekken met `PLAK-HIER`.

> De gegevens in config.js zijn geen geheim. Iedereen mag ze zien. De beveiliging zit in de regels van stap 7: alleen jullie twee accounts kunnen erin.

---

## Deel 2: Online zetten via GitHub Desktop

12. Zet index.html, config.js, manifest.json en icon.png in de hoofdmap van **jokemu.github.io**.
13. Open **GitHub Desktop**. Je ziet de nieuwe bestanden staan. Typ onderin bij *Summary* bijvoorbeeld `Porsche klusjeslijst`, klik **Commit to main** en daarna **Push origin**.
14. Wacht een minuutje en open **https://jokemu.github.io/**.

---

## Deel 3: De eerste keer openen

15. Tik op je naam en typ je wachtwoord.
16. Tik op **Naar de lijst**. De lijst is nog leeg, dus tik op **Startlijst neerzetten**. Dan staan alle 37 klussen erin. Dit hoeft maar één keer.
17. Stuur haar de link en haar wachtwoord. Op de uitlegpagina staat hoe ze de site als app op haar telefoon zet.

---

## Werkt iets niet?

- **"Bijna klaar: Firebase is nog niet ingesteld"**: config.js is nog niet ingevuld (stap 10).
- **"Dit account mag de lijst (nog) niet zien"**: de regels zijn niet goed geplakt (stap 7). Vergeet niet op **Publish** te klikken.
- **"Dit account bestaat (nog) niet"** of **"Dat wachtwoord klopt niet"**: kijk bij Authentication → Users of het account precies zo heet als in config.js.
- **Je ziet een oude versie**: ververs de pagina. Op de telefoon kun je de app ook even sluiten en opnieuw openen.

---

## Hoe de code in elkaar zit

```
index.html, start.css, start.js   Startpagina: inloggen, gegevens ophalen, "Nieuw"-bolletjes, weergave
beginscherm/                      Wat je ziet na het inloggen (iedereen kiest zelf: de garage of de oude versie)
  onderdelen.js                   de lijst met alle onderdelen (iets nieuws? hier een regel erbij)
  garage.js, garage.css           de garage: je zit in de 924 en alles hangt aan de muur
  diepte.css                      hoe elk onderdeel van de garage eruitziet als het plat of echt 3D is
  briefje.js, briefje.css         een lijstje dat in de garage uit het dashboard omhoogschuift
  tegels.js, tegels.css           de oude versie: een tegel per onderdeel
  vullen.js                       hoeveel tegeltjes en briefjes er op een grote tegel passen
  indeling.js                     waar elke tegel ligt en hoe groot hij is
  indelen.js, indelen.css         tegels verslepen en groter of kleiner maken
  kiezen.js, kiezen.css           "Zelf kiezen" (achter het vraagteken) en het bewaren daarvan
  wijzer.js                       de ronde teller, voor de inlogpagina en de oude versie
  beeld/                          de 3D-beelden: tel- voor de telefoon, pc- voor breed, met de lamp aan, uit en overdag
manifest.json, safespace-*        naam en icoon van de app (Safespace)
sw.js                             de site zonder internet: houdt van alle pagina's een voorraad bij op het apparaat
klussen/                          Porsche 924 klusjeslijst
  index.html                      opbouw van de pagina
  klussen.css                     opmaak
  klussen.js                      werking (lijst, wijzers, toevoegen, afvinken)
  startklussen.js                 de klussen waarmee de lijst begon
kaart/                            Wordt vervolgd: één lange route met alle plannen
  index.html                      opbouw (de kaart, de lijst, het blad van een plan)
  kaart.css                       opmaak en de kleuren van de kaart
  kaart.js                        werking (plan openen, nieuw plan, volgorde slepen, opslaan)
  route.js                        geeft elk plan een plek en tekent land, zee en weg; verre reizen krijgen een eigen eiland
  landschap.js                    het tekenwerk: spelden, bergen, bos, bootjes
  fotos.js                        foto's bij een plek (verkleinen, tonen, weghalen)
bord/                             Ons bord
  index.html                      opbouw (bord, plakboek, nieuw briefje, briefje bekijken)
  bord.css                        opmaak
  bord.js                         werking (vervagen, tijdcapsules, bewaren, slepen)
  kurk.svg                        de kurk van het prikbord
kip/                              Ei van de week (de orakelkip)
  index.html                      opbouw (kip, ei, orakel, erf)
  kip.css                         opmaak en animaties
  kip.js                          werking (weken, ei open tikken, antwoorden, eigen vraag)
  tekeningen.js                   de kip, het ei en de kuikengenerator
  vragen.js                       alle vragen en stellingen (toevoegen mag)
  feestvragen.js                  vragen en stellingen voor weken met een feestdag (toevoegen mag)
logboek/                          Benzineverslaving: logboek van de 924 (tanken, kilometers, verbruik)
  index.html, logboek.css         opbouw en opmaak
  logboek.js                      werking (tankbeurt toevoegen, grafiek, lijst)
lijstjes/                         Lijstjes: een koelkast met zelfgemaakte lijstjes onder magneten
  index.html, lijstjes.css        opbouw en opmaak
  lijstjes.js                     werking (afvinken, regels slepen, maken en aanpassen)
  naam.svg, naam-donker.svg       het naamplaatje voor licht en donker, op de koelkast en op de tegel op het beginscherm
  platen.js, platen.css           de magneten, en de taferelen die voller worden bij elk vinkje (ook voor het beginscherm)
  meerplaten.js                   nog zeventien plaatjes (toevoegen mag, zet ze ook bij GROEPEN in platen.js)
  knipsels.js                     kleine papieren dingen waar de plaatjes uit bestaan
  sjablonen.js                    de sjablonen waarmee je kunt beginnen (toevoegen mag)
mee/                              Wat een gast ziet die is uitgenodigd voor een lijstje, zonder inloggen
quotes/                           Dat moet op een tegeltje (quotemuur)
  index.html                      opbouw (muur, uitgelicht tegeltje, nieuwe quote)
  quotes.css                      opmaak
  quotes.js                       werking (ophangen, filteren, weghalen)
  tegel.js                        tekening van het Delftsblauwe tegeltje
dorp/                             Bebouwde kom (het dorp dat groeit uit alle andere onderdelen)
  index.html, dorp.css            opbouw en opmaak
  dorp.js                         werking (lopen, tikken, dorpsnieuws, terugspelen, poetsen)
  wereld.js                       van gegevens naar dorp: wat staat waar, en waarom
  plattegrond.js                  alles wat er staat op een rij, met plaatjes en zoeken, om er meteen heen te gaan
  bouwterrein.js                  het terrein met het grote bord waar alle plannen zonder datum samen staan
  gebouwen.js                     de tekening van elk gebouw, de 924, bomen en borden
  kerstauto.js                    de 924 met kerst (boom op het dak, rendier) en de klaplampen
  verkleed.js                     de 924 verkleed op feestdagen: lak, hoeden, een spooklaken
  sneeuwpop.js                    sneeuwpop maken: losse sneeuw, ballen rollen, en de pop in het dorp
  veren.js                        hoe de 924 op verjaardagen op de maat veert
  katten.js                       de twee katten van Jochem
  zwerfkatten.js                  dezelfde twee, maar dan los in het dorp: waar ze komen en wat ze doen (namen bovenin)
  kade.js                         tostikraam, visser en de biefstuk van drie uur 's nachts
  papier.js                       de papierstijl waarin alles getekend is
  beeld.js                        lucht, water, licht en weer op het scherm zetten
  wolken.js                       de soorten wolken, welke er bij welk weer voorbijkomen en hoe ze drijven
  hemel.js                        zon, maan, vallende sterren, regenboog en noorderlicht tekenen
  nachtlucht.js                   de sterrenhemel: de melkweg en de twinkelende sterren
  schemer.js                      zonsopkomst en zonsondergang: de gouden en de vurige lucht, de gloed en het licht op het water
  sterren.js                      de sterrenkalender: rekent uit wat er wanneer te zien is
  kijker.js, kijker.css           door de sterrenkijker: ronddraaien langs de echte sterrenbeelden
  sterrenkaart.js                 de sterren en sterrenbeelden zelf (uit d3-celestial, niet zelf gemaakt)
  sterrenkunde.js                 rekenbibliotheek voor maan en planeten (Astronomy Engine, niet zelf gemaakt)
  krant.js                        De Bebouwde Bode: maakt van alles wat er in een week gebeurde een krant (advertenties toevoegen mag)
  krantblad.js, krant.css         de krant op papier: opmaak, prenten, foto's en het weer
  krantenlezer.js                 de man op het bankje die hem leest, in de regen en 's nachts ook
  verloren.js                     wat er elke week kwijtraakt en waar het ligt (dingen en plekken toevoegen mag)
  loketgebouw.js                  het loket voor gevonden voorwerpen en de dame achter de balie
  loket.js, loket.css             het loket van dichtbij: de balie en de kast met alles wat gevonden is
  notenbankgebouw.js              de Notenbank van buiten, de eekhoorn en de noten
  notenbank.js, notenbank.css     de Notenbank van binnen: potten noten, en een kluis achter de kast
  notenbankbinnen.js              de zaal, de kast, de kluisdeur en de kluisjes: alleen de tekeningen
  contract.js                     de overeenkomst uit de kluis, om te printen
  pdf.js                          klein pdf-schrijvertje
  zwengelhuis.js                  het Zwengelwerk van buiten: de werkplaats met het molentje en de etalage
                                  (staat nu uit: zet ZWENGELWERK_OPEN op true en het gebouw staat er weer)
  zwengel/                        het Zwengelwerk van binnen: houten kastjes waarin papieren figuren bewegen
    nok.js                        het rekenwerk van een schijf: vijlen, wat het wieltje doet, waar het klemt
    kast.js                       het rekenwerk van een kastje: stokken, wippen, draaien, vallen
    teken.js                      het tekenwerk: kast, achterdoeken, voorranden, schijven
    figuren.js                    de papieren figuren (toevoegen mag, dan staan ze ook in de la)
    kastjes.js                    de kastjes die er al staan (toevoegen mag)
    opdrachten.js                 de opdrachten met hun regels en een voorbeeld dat werkt (toevoegen mag)
    keuren.js                     kijkt na of een opdracht gelukt is
    werkplaats.js, zwengel.css    het scherm: draaien, vijlen, opdrachten, zelf bouwen
    etalage.js                    het kastje dat voor het raam draait, op de echte wind
    afdruk.js                     de bouwtekening op ware grootte, om na te zagen
  bewoners.js                     de mensen op de kade: hoeveel, wanneer en hoe ze eruitzien
  lucht.js                        zon, maan en het weer (standaardplaatsen: bovenin, bij PLEKKEN)
  knop.js                         Niet op drukken: wat de knop per dag doet
  moederkip.js, karren.js,        de grotere grappen achter die knop
  ijspret.js
  reserve.js                      de voorraad gebouwen voor plannen (toevoegen mag)
  plekken.js                      meer gebouwen voor plannen: de grote reizen (met iets ver achter het dorp)
  schaar.js                       knipgereedschap voor die gebouwen: licht en schaduw over een vorm, bladeren, glazen
  plannen.js                      gebouwen voor plannen met een verhaal (onder de tafel, sportpub, fotoshoot, rageroom…)
  huizen.js                       nog meer gewone gebouwen voor plannen (sushi, pizza, bowlen, hotel…)
  gedaan.js                       gebouwen voor wat jullie al deden, en het tankstation dat bij elke keer groeit (`trappen`)
  koeien.js                       dansende koeien, elke 1e van de maand (elke maand iets anders op hun kop)
  feestdagen.js                   Nederlandse feestdagen en de versiering die erbij hoort
  tegel.js                        het dorp in het klein voor de startpagina
  spel/                           drie spelletjes, achter een knop op een kaartje
    spel.js, spel.css             het scherm eromheen (stand, uitleg, sluiten)
    tosti.js                      achter de tostikraam: haal hem er op tijd uit
    kofferbak.js                  achter de 924: elke dag een nieuwe puzzel (spullen toevoegen mag, bij SPULLEN)
    slagveld.js                   achter de supermarkt: de kar stapelen (vragen van klanten toevoegen mag, bij KLANTEN)
gedeeld/                          code die meerdere pagina's gebruiken
  firebase.js                     verbinding met Firebase
  inloggen.js                     inlogformulier en uitloggen
  kaart.js                        plannen op volgorde + het eilandje van de kleine kaart op de startpagina
  offline.js, offline.css         zet sw.js aan en zegt het even als je geen internet hebt
  opslaan.js                      opslaan zonder op het internet te wachten
  thema.js                        licht/donker (volgt je apparaat, of je keuze op de startpagina)
  geheim.js                       laadt geheim/ op twee dagen per jaar, en doet anders niets
  nieuw.js                        onthoudt je laatste bezoek, voor de "Nieuw"-bolletjes
  gevonden.js, gevonden.css       legt het verloren ding van de week neer, als het op die pagina ligt
  vondsten.js                     wie wat gevonden heeft (database: `dorp`, `gevonden-<naam>`)
  notenbank.js                    wat er in de kluis ligt, en de volgorde van het slot (database: `dorp/notenbank`)
  gasten.js                       mensen uitnodigen voor een lijstje: de geheime link en wie wat neemt (database: `gastlijsten`)
  lijstjes.js                     de lijstjes bewaren (database: `dorp/lijstjes`, en `dorp/lijstjes-<naam>` voor wat alleen van jou is)
  zwengelkastjes.js               zelfgemaakte zwengelkastjes (database: `dorp`, `zwengelkastjes` en `zwengel-<naam>`)
  terug.css, terug.js             de terugknop: een rondje glas linksboven, op elke pagina hetzelfde
  proef.js                        wat nog getest wordt en wie het al mag zien (nu: niks)
  zweven.js                       laat de zwevende knoppen opzij gaan terwijl je naar beneden leest
  glas.css, glas.js               helder glas dat de pagina eronder breekt (echt breken kan alleen in Chrome, Edge en Android)
  reacties.js, reacties.css       hartje, lach, ster en duim
  verbruik.js                     rekenwerk voor het logboek (verbruik, 1 op X)
config.js                         Firebase-sleutels en de twee accounts
firestore.rules                   wie wat mag lezen en schrijven (plak in Firebase)
```

**Iets nieuws op de startpagina?** Zet een regel bij `ONDERDELEN` in `beginscherm/onderdelen.js` en maak een eigen map voor de pagina, net als `kaart/`. Het staat dan meteen in de balk van de garage en als tegel in de oude versie.

**Zonder internet:** de eerste keer dat je de site opent zet `sw.js` alles klaar op je apparaat. Daarna opent de site ook zonder bereik. Wat je dan invult bewaart Firebase op het apparaat en stuurt het door zodra er weer internet is. Met internet komt alles gewoon van het internet, dus je ziet nooit een oude versie. Een nieuwe pagina moet erbij in `PAGINAS` bovenin `sw.js`. Iets opslaan? Gebruik `await opgeslagen(setDoc(...))` uit `gedeeld/opslaan.js`, anders blijft de pagina zonder internet wachten.

**Zelf kiezen:** wie nog niks gekozen heeft ziet de oude versie. Wat iemand kiest wordt bewaard op het apparaat en in de database, bij `dorp` als `beginscherm-<naam>`. Lukt het bewaren in de database niet, dan staat `dorp` nog niet in de regels: plak **firestore.rules** opnieuw in Firebase (stap 7).

**De krant:** elke zondag een nieuwe, over de zondag tot en met de zaterdag ervoor. Er wordt niks voor bewaard: hij wordt elke keer opnieuw geschreven uit de klussen, plannen, tegeltjes, briefjes, tankbeurten, kuikens, foto's en spelletjes. Haal je iets weg, dan staat het dus ook niet meer in de oude krant. Een tijdcapsule blijft geheim tot hij open mag.

**Gevonden voorwerpen:** elke zondag raakt er iets kwijt. Het ligt een week lang op één plek op de site en wie het vindt, brengt het naar het loket. Wat er kwijt is en waar het ligt gaat op volgorde door `DINGEN` en `PLEKKEN` in `dorp/verloren.js`. Zet iets nieuws onderaan `DINGEN`, anders verspringt de rest. Niet in die lijst kijken als je nog wilt zoeken.

**Spelletjes:** ieders stand staat in de database bij `dorp` als `spel-<naam>`, en ook op het apparaat zelf. Welk spelletje achter welk kaartje zit staat bij `SPELLETJES` in `dorp/dorp.js`.

**Licht en donker:** elke pagina laadt `gedeeld/thema.js` bovenin en gebruikt `light-dark(licht, donker)` voor kleuren in de css. Een nieuwe pagina? Doe hetzelfde, dan volgt hij vanzelf de keuze op de startpagina.

**Iets aangepast in een .css- of .js-bestand?** Verhoog dan het nummer achter `?v=` in de bijbehorende `index.html`. Anders blijven telefoons en computers soms nog even de oude versie gebruiken.
