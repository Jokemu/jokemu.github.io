// De plannen van "Wordt vervolgd" op volgorde, en het eilandje van de kleine kaart op de startpagina
// (390 breed, 844 hoog). De grote kaart tekent zichzelf, zie kaart/route.js.

export const EILAND = [
  // Het grote eiland
  "M40 178 C60 160 92 170 110 158 C128 146 150 160 172 152 C194 144 214 162 222 182 C230 200 218 214 226 232 C234 252 222 268 238 284 C252 298 270 290 288 304 C306 318 330 306 346 324 C362 342 352 360 366 378 C380 398 362 414 370 436 C378 460 356 474 358 498 C360 524 340 534 332 558 C324 582 340 600 318 618 C296 636 300 660 276 672 C252 684 240 704 210 700 C182 696 170 716 142 708 C114 700 104 682 80 680 C56 678 48 656 40 636 C30 612 44 596 32 574 C20 552 36 534 28 510 C20 486 38 470 30 446 C22 422 40 404 30 380 C20 356 36 338 26 314 C16 290 34 270 26 246 C18 222 24 196 40 178 Z",
  // Japan
  "M288 306 C294 290 310 288 320 278 C330 268 336 254 350 248 C362 242 374 246 370 256 C366 266 352 268 344 280 C336 292 328 300 316 308 C306 316 284 320 288 306 Z",
  // Eilandje bij de kust
  "M238 118 C246 112 258 116 256 126 C254 136 240 136 236 128 Z",
  // Eilandje noord
  "M366 86 C372 82 378 88 374 94 C370 98 362 92 366 86 Z",
  // Eilandje zuidoost
  "M320 732 C330 724 348 728 346 740 C344 750 326 750 320 742 Z",
  // Eilandje zuidwest
  "M58 742 C66 736 80 740 78 750 C76 758 62 758 58 750 Z",
].join(" ");

/** Vloeiende lijn (Catmull-Rom) door een reeks punten, als SVG-pad. */
export function vloeiendeLijn(punten) {
  if (punten.length < 2) return "";
  let pad = `M${punten[0].x} ${punten[0].y}`;
  for (let i = 0; i < punten.length - 1; i++) {
    const p0 = punten[i - 1] || punten[i];
    const p1 = punten[i];
    const p2 = punten[i + 1];
    const p3 = punten[i + 2] || p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    pad += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x} ${p2.y}`;
  }
  return pad;
}

/** Wanneer iets gebeurd is, in ms. Ben je er vaker geweest (tanken), dan telt de laatste keer. */
export function gedaanOp(plek) {
  if (plek.keren?.length) return Math.max(...plek.keren);
  return plek.bezochtOp || (plek.datum ? new Date(`${plek.datum}T12:00:00`).getTime() : 0);
}

/** Alles langs de weg: wat geweest is op datum, en wat nog komt op de volgorde die jullie kiezen. */
export function langsDeWeg(plekken) {
  const volgorde = (plek) => plek.volgorde || 0;
  return {
    geweest: plekken.filter((p) => p.bezocht).sort((a, b) => gedaanOp(a) - gedaanOp(b) || volgorde(a) - volgorde(b)),
    komt: plekken.filter((p) => !p.bezocht).sort((a, b) => volgorde(a) - volgorde(b)),
  };
}

/** Voor de kleine kaart op de startpagina: de laatste drie die geweest zijn en de eerste vijf die nog komen. */
export function kleineRoute(plekken) {
  const { geweest, komt } = langsDeWeg(plekken);
  const punten = [[80, 232], [192, 288], [88, 356], [268, 376], [148, 462], [306, 500], [108, 578], [238, 642]];
  const laatste = geweest.slice(-3);
  return [...laatste, ...komt.slice(0, 5)].map((plek, i) => {
    const [x, y] = punten[i + 3 - laatste.length];
    return { bezocht: Boolean(plek.bezocht), x, y };
  });
}

/** Voorkomt dat tekst van gebruikers als HTML wordt gelezen. */
export function veiligeTekst(tekst) {
  return String(tekst ?? "").replace(
    /[&<>"']/g,
    (teken) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[teken],
  );
}
