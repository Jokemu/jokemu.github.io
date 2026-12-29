// De sjablonen die er altijd zijn. Eigen sjablonen staan in de database (gedeeld/lijstjes.js).

const s = (id, naam, kleur, plaat, kopjes) => ({ id, naam, kleur, plaat, kopjes: Object.entries(kopjes).map(([kop, dingen]) => ({ naam: kop, dingen })) });

export const SJABLONEN = [
  s("kerstdiner", "Kerstdiner", "groen", "tafel", {
    Gasten: ["Iedereen uitnodigen", "Vragen wat mensen niet eten", "Afspreken wie wat meeneemt"],
    Eten: ["Voorgerecht kiezen", "Hoofdgerecht kiezen", "Toetje kiezen"],
    Boodschappen: ["Drinken", "Alles wat lang goed blijft", "Verse spullen, een dag van tevoren"],
    Klaarzetten: ["Stoelen tellen", "Borden, glazen en bestek", "Kaarsen en servetten", "Muziek uitzoeken"],
  }),
  s("vakantie", "Op vakantie", "blauw", "kofferbak", {
    Regelen: ["Route bekijken", "Slaapplek boeken", "Banden en olie nakijken", "Oppas voor de dieren"],
    Inpakken: ["Kleren", "Toilettas", "Opladers", "Zwemspullen", "Zonnebrand", "Muziek voor onderweg"],
    "Voor je weggaat": ["Vuilnis buiten zetten", "Planten water geven", "Ramen dicht", "Tank vol"],
  }),
  s("weekend", "Weekendje weg", "blauw", "koffer", {
    Regelen: ["Slaapplek boeken", "Hoe komen we er?", "Oppas voor de dieren"],
    Inpakken: ["Kleren", "Toilettas", "Opladers", "Iets te lezen", "Iets voor als het regent"],
    "Voor je weggaat": ["Vuilnis buiten zetten", "Planten water geven", "Verwarming lager", "Ramen dicht"],
  }),
  s("nogdoen", "Nog te doen", "lila", "straatje", { "Deze week": [], "Kan later": [] }),
  s("schoonmaken", "Schoonmaken", "mint", "waslijn", {
    Overal: ["Opruimen", "Stoffen", "Stofzuigen", "Dweilen"],
    Keuken: ["Aanrecht", "Fornuis", "Koelkast uitzoeken"],
    Badkamer: ["Douche", "Wc", "Wastafel en spiegel"],
    Was: ["Draaien", "Ophangen", "Opvouwen"],
  }),
  s("oudennieuw", "Oud en nieuw", "lila", "vuurwerk", {
    Regelen: ["Wie komt er?", "Wie slaapt er?", "Dieren naar een rustige plek"],
    "In huis halen": ["Oliebollen", "Drinken", "Hapjes", "Iets om mee te proosten"],
    "Op de avond": ["Muziek aanzetten", "Glazen klaarzetten", "Jassen bij de deur"],
  }),
  s("verhuizen", "Verhuizen", "oranje", "dozen", {
    "Ruim van tevoren": ["Dozen regelen", "Busje huren", "Hulp vragen", "Nieuwe adres doorgeven", "Internet en stroom regelen"],
    Inpakken: ["Keuken", "Slaapkamer", "Badkamer", "Boeken en rommel", "Planten"],
    "De dag zelf": ["Doos met eerste spullen apart zetten", "Meterstanden opschrijven", "Schoonmaken", "Sleutels inleveren"],
    "In het nieuwe huis": ["Bed in elkaar zetten", "Lampen ophangen", "Gordijnen ophangen"],
  }),
  s("feestje", "Feestje", "roze", "taart", {
    Regelen: ["Dag prikken", "Mensen uitnodigen", "Plek bedenken"],
    "In huis halen": ["Taart", "Drinken", "Hapjes", "Slingers"],
    "Op de dag": ["Slingers ophangen", "Muziek aanzetten", "Koelkast vullen"],
  }),
  s("boodschappen", "Boodschappen", "mint", "wagen", { "Groente en fruit": [], Koelkast: [], Brood: [], Drinken: [], "De rest": [] }),
  s("klussen", "Klussen in huis", "geel", "bord", { Nodig: [], "Zou fijn zijn": [], "Voor de mooi": [] }),
  s("kamperen", "Kamperen", "lila", "tent", {
    Slapen: ["Tent en haringen", "Slaapzak", "Matje", "Kussen"],
    Koken: ["Gasje en pan", "Bord, beker en bestek", "Afwasspullen", "Eten voor de eerste avond"],
    "Niet vergeten": ["Zaklamp", "Zonnebrand", "Regenjas", "Wc-papier"],
  }),
  s("planten", "Planten", "roze", "plant", { "Elke week": ["Water geven", "Dode blaadjes weghalen"], "Af en toe": ["Bladeren afstoffen", "Plantenvoeding", "Verpotten", "Stekjes maken"] }),
];
