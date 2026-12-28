// De vragen en stellingen van de orakelkip.
// Elke week kiest de kip er één, voor jullie allebei dezelfde.
// Een vraag komt pas terug als ze allemaal een keer geweest zijn.
// Toevoegen mag gewoon: zet er een regel bij.

import { toeval } from "./tekeningen.js?v=202612230900";

export const VRAGEN = [
  // Over jezelf
  "Wat is je grootste angst?",
  "Wat is je favoriete eten, en waarom juist dat?",
  "Wat is je beste herinnering?",
  "Wat zou je nooit willen vergeten?",
  "Wat zou je juist heel graag willen vergeten?",
  "Waar ben je stiekem trots op?",
  "Wat maakt jou meteen vrolijk?",
  "Waar word je echt chagrijnig van?",
  "Wat is iets wat bijna niemand van je weet?",
  "Welk liedje brengt je meteen terug naar vroeger?",
  "Wat wilde je vroeger later worden?",
  "Wat is het mooiste cadeau dat je ooit kreeg?",
  "Wat is je grootste guilty pleasure?",
  "Waar zou je nu het liefst zijn?",
  "Wat is je lievelingsgeur?",
  "Wat doe je als niemand kijkt?",
  "Welke dag zou je nog een keer willen beleven?",
  "Wat is het engste wat je ooit gedaan hebt?",
  "Wanneer heb je voor het laatst heel hard gelachen?",
  "Waar zou je een boek over kunnen schrijven?",
  "Wat is je favoriete plek in huis?",
  "Welk eten haat je echt?",
  "Wat is iets kleins waar je heel blij van wordt?",
  "Wat is de beste raad die je ooit kreeg?",
  "Waar droom je weleens van?",
  "Wat zou je doen met een dag helemaal vrij?",
  "Waar maak je je de laatste tijd druk om?",
  "Wat is je lievelingsseizoen, en waarom?",
  "Welke gewoonte zou je willen afleren?",
  "Wat is je beste jeugdherinnering?",
  "Welk dier zou je zijn?",
  "Welk fruit zou je zijn, en waarom?",
  "Welke superkracht zou je kiezen?",
  "Als je één ding aan jezelf mocht veranderen, wat zou het zijn?",
  "Wat is je lievelingsfilm aller tijden?",
  "Wat is het gekste wat je ooit hebt gegeten?",
  "Waar ben je het allerbeste in?",
  "Wat zou je nog één keer willen proberen?",
  "Wat ga je nooit meer doen?",
  "Welk moment van dit jaar wil je onthouden?",

  // Over de ander
  "Wat is je eerste herinnering aan de ander?",
  "Welk dier past het best bij de ander?",
  "Wat kan de ander beter dan jij?",
  "Wat is het grappigste wat de ander ooit deed?",
  "Wat zou de ander nooit durven?",
  "Welk liedje doet je aan de ander denken?",
  "Wat zou de ander als superheld zijn?",
  "Welk eten zou de ander zijn?",
  "Wat waardeer je het meest aan de ander?",
  "Wat moet de ander echt eens proberen?",

  // Stellingen
  "Stelling: een hotdog is een broodje.",
  "Stelling: pizza met ananas is prima.",
  "Stelling: ontbijt mag ook om 15:00.",
  "Stelling: sokken in sandalen is eigenlijk heel slim.",
  "Stelling: katten zijn beter dan honden.",
  "Stelling: kerstmuziek mag pas na Sinterklaas.",
  "Stelling: de film is altijd slechter dan het boek.",
  "Stelling: soep is een drankje.",
  "Stelling: je moet je bed elke dag opmaken.",
  "Stelling: een taco is een broodje.",
  "Stelling: koude pizza is beter dan warme.",
  "Stelling: vroeg opstaan is overrated.",
  "Stelling: een grap mag altijd, ook op een begrafenis.",
  "Stelling: mayo hoort bij friet, niet ketchup.",
  "Stelling: verjaardagen vieren is niet nodig.",
  "Stelling: je mag een serie niet zonder de ander verder kijken.",
  "Stelling: een sms'je zonder hoofdletter is boos.",
  "Stelling: wie het eten kookt, hoeft niet af te wassen.",
  "Stelling: vakantie in eigen land is net zo leuk.",
  "Stelling: dinosaurussen waren eigenlijk gewoon grote kippen.",
  "Stelling: bellen is enger dan appen.",
  "Stelling: je kunt nooit te veel kussens hebben.",
  "Stelling: regen is gezellig.",
  "Stelling: een hamburger is een broodje.",
  "Stelling: na middernacht telt eten niet.",

  // Gek
  "Als je een kip was, hoe zou je heten?",
  "Wat zou je laatste maaltijd zijn?",
  "Welk voorwerp in huis zou het meest te vertellen hebben?",
  "Als je één woord mocht verbieden, welk woord?",
  "Wat zou je doen als je een dag onzichtbaar was?",
  "Welk geluid vind je het allerfijnst?",
  "Als je een eigen land had, wat zou de eerste wet zijn?",
  "Welke smaak ijs zou je uitvinden?",
  "Met welk beroemd persoon zou je een dag willen ruilen?",
  "Als je huisdier kon praten, wat zou het als eerste zeggen?",
  "Welke drie dingen neem je mee naar een onbewoond eiland?",
  "Waar zou je spook-thuis zijn als je een spook was?",
  "Welke emoji ben jij vandaag?",
  "Als je leven een film was, wat zou de titel zijn?",
  "Welk bijgeloof heb je stiekem toch?",

  // Diep
  "Waar ben je dankbaar voor deze week?",
  "Wat zou je tegen jezelf van tien jaar geleden zeggen?",
  "Wat betekent thuis voor jou?",
  "Wat wil je ooit nog echt doen?",
  "Wanneer voelde je je het meest jezelf?",
  "Wat heb je dit jaar over jezelf geleerd?",
  "Wat zou je doen als je wist dat het niet kon mislukken?",
  "Wie heeft je het meest gevormd?",
  "Wat is iets waar je spijt van hebt?",
  "Hoe ziet jouw perfecte dag eruit?",
];

/** Vragen in een vaste, geschudde volgorde. Elke vraag komt pas terug als alles geweest is. */
const GESCHUD = (() => {
  const r = toeval("orakelkip-vragen");
  const lijst = [...VRAGEN];
  for (let i = lijst.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [lijst[i], lijst[j]] = [lijst[j], lijst[i]];
  }
  return lijst;
})();

/** De vraag van een week, als er niks bijzonders is. Weken tellen vanaf een vast punt. */
export const vasteVraag = (maandag) =>
  GESCHUD[Math.round((maandag.getTime() - new Date(2024, 0, 1).getTime()) / (7 * 86400000)) % GESCHUD.length];
