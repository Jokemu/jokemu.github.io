// Kastjes die al draaien. Om naar te kijken, en om te verpesten. Een kastje erbij? Zet hem in de lijst.

import { VORMEN, herhaal, maakNok, trappen, verzet } from "./nok.js?v=1";

const boog = (g) => (g * Math.PI) / 180;

export const KASTJES = [
  {
    id: "onderhoud", naam: "Klein onderhoud", zin: "Het is altijd maar een klein klusje.", doek: "garage", rand: "straat", verf: "rood",
    delen: [
      { figuur: "rook", beweger: "stok", plek: 3, dx: -10, hoog: -26, nokken: [trappen([[0, 1], [110, 28, 90], [230, 1, 50]])] },
      { figuur: "monteur", beweger: "stok", plek: 1, dx: 14, hoog: -13, nokken: [trappen([[0, 26, 85], [80, 2, 30]])] },
      { figuur: "auto", beweger: "stok", plek: 2, laag: 1, hoog: 2, nokken: [maakNok((g) => (g > 95 && g < 250 ? 21 + 1.1 * Math.sin(boog(g * 14)) : 21))] },
      { figuur: "max", beweger: "stok", plek: 4, dx: 4, hoog: -8, laag: 1, nokken: [trappen([[0, 4], [150, 14, 60], [300, 4, 40]])] },
    ],
  },
  {
    id: "ochtend", naam: "Goedemorgen allemaal", zin: "De zon doet zijn best. De haan ook.", doek: "wei", rand: "gras", verf: "oker",
    delen: [
      { figuur: "zon", beweger: "stok", plek: 0, dx: 14, laag: -1, hoog: -6, nokken: [trappen([[0, 2], [120, 29, 90], [310, 2, 70]])] },
      { figuur: "haan", beweger: "spijker", plek: 1, dx: 4, kant: 1, rust: -8, hoog: 6, nokken: [trappen([[40, 20, 45], [90, 13, 20], [115, 22, 45], [175, 3, 30]])] },
      { figuur: "koe", beweger: "twee", plek: 2, nokken: [trappen([[0, 4], [200, 16, 70], [300, 4, 60]]), trappen([[0, 4], [170, 20, 80], [280, 4, 60]])] },
      { figuur: "schaap", beweger: "stok", plek: 4, dx: -4, laag: 1, hoog: -8, nokken: [herhaal(trappen([[0, 2], [120, 13, 100], [260, 2, 70]]), 2)] },
    ],
  },
  {
    id: "nachtdienst", naam: "Nachtdienst", zin: "Een rustige nacht. Op één ding na.", doek: "nacht", rand: "muur", verf: "blauw",
    delen: [
      { figuur: "maan", beweger: "stok", plek: 0, laag: -1, hoog: 42, nokken: [trappen([[0, 6], [90, 24, 120], [270, 6, 90]])] },
      { figuur: "spook", beweger: "twee", plek: 2, hoog: -34, nokken: [trappen([[0, 1], [150, 29, 90], [290, 1, 30]]), trappen([[0, 1], [170, 29, 90], [282, 1, 30]])] },
      { figuur: "mila", beweger: "stok", plek: 1, laag: 1, hoog: -24, nokken: [trappen([[165, 2, 10], [290, 24, 100]])] },
      { figuur: "ster", beweger: "draai", plek: 4, dx: -4, hoog: 70, laag: -1 },
    ],
  },
  {
    id: "ontbijt", naam: "Ontbijt", zin: "De tosti is voor jou. Daar denkt niet iedereen zo over.", doek: "keuken", rand: "toonbank", verf: "groen",
    delen: [
      { figuur: "tosti", beweger: "wip", plek: 0, kant: 1, dx: 4, hoog: 10, nokken: [trappen([[0, 28], [150, 2, 6], [270, 28, 85]])] },
      { figuur: "rooster", beweger: "vast", plek: 1, dx: 4, laag: 1, hoog: 10 },
      { figuur: "poot", beweger: "stok", plek: 2, dx: 4, hoog: -34, laag: 1, nokken: [trappen([[0, 1], [168, 29, 90], [285, 1, 20]])] },
      { figuur: "koffie", beweger: "twee", plek: 3, dx: -2, hoog: 4, nokken: [maakNok((g) => 26 + 5 * Math.sin(boog(g * 2))), maakNok((g) => 26 + 5 * Math.sin(boog(g * 2 - 40)))] },
    ],
  },
  {
    id: "badkamer", naam: "Badderen", zin: "Het bad is wat groot uitgevallen.", doek: "zee", rand: "golven", verf: "blauw",
    delen: [
      { figuur: "zon", beweger: "draai", plek: 0, dx: 6, hoog: 62, laag: -1 },
      ...[1, 2, 3].map((plek, i) => ({ figuur: "eend", beweger: "stok", plek, dx: -4 + i * 6, hoog: -2, nokken: [verzet(VORMEN.ei, i * 105)] })),
      { figuur: "wolk", beweger: "stok", plek: 4, dx: -14, hoog: 60, laag: -1, nokken: [maakNok((g) => 28 + 6 * Math.sin(boog(g)))] },
    ],
  },
  {
    id: "duvel", naam: "Duveltje", zin: "Je weet dat hij komt. Toch.", doek: "gordijn", rand: "niks", verf: "zwart",
    delen: [
      { figuur: "kist", beweger: "vast", plek: 2, laag: 1, hoog: 4, groot: 0.85 },
      { figuur: "duvel", beweger: "wip", plek: 1, kant: 1, hoog: -11, groot: 0.8, nokken: [trappen([[0, 2], [40, 29, 95], [290, 2, 6]])] },
      { figuur: "kuiken", beweger: "stok", plek: 3, dx: -6, hoog: -4, nokken: [trappen([[292, 24, 48], [342, 9, 18], [5, 14, 25], [45, 9, 25]])] },
      { figuur: "kip", beweger: "draai", plek: 4, dx: -6, begin: 60, hoog: 4 },
    ],
  },
  {
    id: "polder", naam: "Rondje polder", zin: "Nergens heen, en dan weer terug.", doek: "wei", rand: "straat", verf: "zwart",
    delen: [
      { figuur: "auto", beweger: "draai", plek: 2, arm: 62, hoog: 12 },
      { figuur: "koe", beweger: "stok", plek: 1, dx: -20, hoog: 12, laag: -1, nokken: [trappen([[320, 14, 95], [250, 2, 40]])] },
      { figuur: "boom", beweger: "spijker", plek: 3, dx: 26, kant: 1, hoog: 8, laag: -1, nokken: [maakNok((g) => 24 + 3.4 * Math.sin(boog(g * 2)))] },
      { figuur: "vogel", beweger: "stok", plek: 4, dx: -20, hoog: 54, laag: -1, nokken: [maakNok((g) => 28 + 6 * Math.sin(boog(g * 3)))] },
    ],
  },
];
