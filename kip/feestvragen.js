// Vragen en stellingen voor weken met een feestdag.
//
// Valt er in de week een feestdag, dan komt de vraag van die week hieruit in plaats van uit vragen.js.
// Elk jaar de volgende uit het rijtje, dus een vraag komt pas terug als het rijtje op is.
// Toevoegen mag gewoon: zet er een regel bij.
//
// De data van de feestdagen staan in dorp/feestdagen.js.

import { feestdagen } from "../dorp/feestdagen.js?v=7";

export const FEESTVRAGEN = {
  kerst: {
    label: "Speciaal voor kerst",
    vragen: [
      "Stelling: Die Hard is een kerstfilm.",
      "Stelling: gourmetten is vooral wachten op een heel klein stukje vlees.",
      "Stelling: een nepboom is gewoon beter dan een echte.",
      "Stelling: op tweede kerstdag hoef je je pyjama niet uit.",
      "Stelling: cadeaus inpakken is leuker dan uitpakken.",
      "Stelling: Home Alone wordt elk jaar beter.",
      "Stelling: kerstkransjes in de boom zijn er om voor kerst al op te eten.",
      "Stelling: een lelijke kersttrui is nooit lelijk genoeg.",
      "Wat is je beste kerstherinnering?",
      "Wat hoort er met kerst echt op tafel?",
      "Welk kerstcadeau ben je nooit vergeten?",
    ],
  },
  oudennieuw: {
    label: "Speciaal voor oud en nieuw",
    vragen: [
      "Stelling: goede voornemens zijn zonde van je tijd.",
      "Stelling: een oliebol zonder rozijnen is geen oliebol.",
      "Stelling: nieuwjaarsdag is bedoeld om niks te doen.",
      "Stelling: de beste wensen mag je tot eind januari zeggen.",
      "Stelling: een appelflap wint het altijd van een oliebol.",
      "Welk moment van het afgelopen jaar zou je zo nog een keer willen doen?",
      "Wat laat je achter in het oude jaar?",
      "Wat moet er het komende jaar echt een keer gebeuren?",
    ],
  },
  sinterklaas: {
    label: "Speciaal voor Sinterklaas",
    vragen: [
      "Stelling: pepernoten en kruidnoten zijn echt niet hetzelfde.",
      "Stelling: kruidnoten mogen vanaf augustus in de winkel liggen.",
      "Stelling: een chocoladeletter eet je in één keer op.",
      "Stelling: een slecht gedicht is leuker dan een duur cadeau.",
      "Stelling: pakjesavond is leuker dan kerst.",
      "Welk sinterklaascadeau weet je nog precies?",
      "Was jij vroeger braaf of stout?",
    ],
  },
  carnaval: {
    label: "Speciaal voor carnaval",
    vragen: [
      "Stelling: boven de rivieren snappen ze niks van carnaval.",
      "Stelling: de polonaise is een prima manier om ergens weg te komen.",
      "Als iedereen verkleed moest, wat zou jij dan aandoen?",
      "Stelling: een goed kostuum maak je zelf.",
    ],
  },
  pasen: {
    label: "Speciaal voor Pasen",
    vragen: [
      "Stelling: de paashaas krijgt alle eer, maar de kip doet het werk.",
      "Stelling: chocolade-eieren tellen als ontbijt.",
      "Stelling: bij een paashaas begin je bij de oren.",
      "Stelling: eieren zoeken is ook leuk als je volwassen bent.",
      "Stelling: de meubelboulevard op tweede paasdag is een uitje.",
      "Wat hoort er echt op tafel bij een paasontbijt?",
    ],
  },
  koningsdag: {
    label: "Speciaal voor Koningsdag",
    vragen: [
      "Stelling: op de vrijmarkt moet je altijd afdingen.",
      "Stelling: een tompouce eet je met je handen.",
      "Stelling: oranje staat niemand goed.",
      "Stelling: Koninginnedag klonk beter.",
      "Wat is de beste miskoop die je ooit op een rommelmarkt deed?",
      "Als jij één dag de baas van Nederland was, wat zou je meteen veranderen?",
    ],
  },
  vrijheid: {
    label: "Voor 4 en 5 mei",
    vragen: [
      "Wat betekent vrijheid voor jou?",
      "Welk verhaal van vroeger mag nooit vergeten worden?",
      "Wanneer voelde jij je echt vrij?",
      "Stelling: even twee minuten stil zijn zouden we vaker moeten doen.",
    ],
  },
  hemelvaart: {
    label: "Speciaal voor Hemelvaart",
    vragen: [
      "Stelling: de vrijdag na Hemelvaart hoort gewoon vrij te zijn.",
      "Stelling: dauwtrappen is geen hobby maar een straf.",
      "Hoe ziet jouw perfecte lange weekend eruit?",
    ],
  },
  ontbijt: {
    label: "", // de naam van de dag zelf, zie feestweek()
    vragen: [
      "Stelling: ontbijt op bed klinkt leuker dan het is.",
      "Stelling: een zelfgemaakt cadeau wint altijd van een gekocht cadeau.",
      "Van wie heb jij het meeste geleerd?",
      "Stelling: een kaart sturen is leuker dan een berichtje.",
    ],
  },
  pinksteren: {
    label: "Speciaal voor Pinksteren",
    vragen: [
      "Stelling: niemand weet precies wat we met Pinksteren vieren.",
      "Stelling: de tweede feestdag is altijd leuker dan de eerste.",
      "Wat is het beste wat je met een vrije maandag kunt doen?",
    ],
  },
  ketikoti: {
    label: "Voor Keti Koti",
    vragen: ["Over welk stuk geschiedenis zou je meer willen weten?", "Wat betekent vrij zijn voor jou?"],
  },
  prinsjesdag: {
    label: "Speciaal voor Prinsjesdag",
    vragen: [
      "Stelling: iedereen zou op Prinsjesdag een gekke hoed op moeten.",
      "Als jij een miljard mocht uitgeven aan Nederland, waaraan dan?",
      "Stelling: reizen per koets moet terugkomen.",
    ],
  },
  dierendag: {
    label: "Speciaal voor Dierendag",
    vragen: [
      "Stelling: een kat heeft personeel, een hond heeft een baas.",
      "Stelling: een huisdier verdient op Dierendag een cadeautje.",
      "Welk dier verdient een eigen feestdag?",
      "Als je één dag met een dier kon praten, welk dier zou je kiezen?",
    ],
  },
  halloween: {
    label: "Speciaal voor Halloween",
    vragen: [
      "Stelling: een enge film kijk je met het licht aan.",
      "Stelling: Halloween hoort niet in Nederland.",
      "Stelling: spoken bestaan.",
      "Waar was je vroeger bang voor?",
    ],
  },
  sintmaarten: {
    label: "Speciaal voor Sint-Maarten",
    vragen: [
      "Stelling: een mandarijn is geen snoep.",
      "Stelling: Sint-Maarten is leuker dan Halloween.",
      "Hoeveel snoep is te veel snoep?",
    ],
  },
};

/** Welke feestdag bij welk rijtje hoort. Vallen er twee in één week, dan gaat de bovenste voor. */
const THEMA = {
  "Eerste kerstdag": "kerst",
  Oudjaarsdag: "oudennieuw",
  Nieuwjaarsdag: "oudennieuw",
  Pakjesavond: "sinterklaas",
  "Eerste paasdag": "pasen",
  Dodenherdenking: "vrijheid",
  Bevrijdingsdag: "vrijheid",
  Koningsdag: "koningsdag",
  Carnaval: "carnaval",
  Halloween: "halloween",
  "Sint-Maarten": "sintmaarten",
  Dierendag: "dierendag",
  Hemelvaartsdag: "hemelvaart",
  "Eerste pinksterdag": "pinksteren",
  Moederdag: "ontbijt",
  Vaderdag: "ontbijt",
  Prinsjesdag: "prinsjesdag",
  "Keti Koti": "ketikoti",
};

/** Het rijtje voor de week die op `maandag` begint: { label, vragen, vraag }, of null zonder feestdag. */
export function feestweek(maandag) {
  const volgende = new Date(maandag.getFullYear(), maandag.getMonth(), maandag.getDate() + 7);
  const jaren = [...new Set([maandag.getFullYear(), volgende.getFullYear()])];
  const namen = jaren
    .flatMap(feestdagen)
    .filter((f) => f.datum >= maandag && f.datum < volgende)
    .map((f) => f.naam);
  const naam = Object.keys(THEMA).find((n) => namen.includes(n));
  if (!naam) return null;
  const rijtje = FEESTVRAGEN[THEMA[naam]];
  // Elk jaar één verder, te beginnen in 2026
  const nummer = Math.max(0, maandag.getFullYear() - 2026);
  return {
    label: rijtje.label || `Speciaal voor ${naam}`,
    vragen: rijtje.vragen,
    vraag: rijtje.vragen[nummer % rijtje.vragen.length],
  };
}
