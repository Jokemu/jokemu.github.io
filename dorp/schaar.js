// Knipgereedschap dat meer gebouwen gebruiken: licht en schaduw over een vorm, blaadjes, een glas bier.
// Alles krijgt een Papier `p` mee (zie papier.js).

/** Voor `vorm` en `blok`: plat erop, zonder schaduw of lichtrandje. */
export const PLAT = { diep: 0, rand: 0 };

/** Een verlicht vlak: gaat 's avonds aan, met zijn eigen sterkte. */
export const verlicht = (p, x, y, w, h, zacht = 0.22, kleur = "#ffca7a", zaad = 0.02) => p.vel.ramen.push({ x, y, w, h, kolommen: 1, rijen: 1, boog: 0, zacht, kleur, zaad });

/** Iets tekenen op een andere plek, scheef of op een andere maat. */
export function los(p, x, y, teken, { draai = 0, maat = 1 } = {}) {
  p.c.save();
  p.c.translate(x, y);
  p.c.rotate(draai);
  p.c.scale(maat, maat);
  teken();
  p.c.restore();
}

/** Licht of schaduw over een vorm, zodat hij bol lijkt. `stops` zijn paren van [plek, kleur]. */
export function verloop(p, pad, [x1, y1, x2, y2], ...stops) {
  const { c } = p;
  c.save();
  c.beginPath();
  pad(c);
  c.clip();
  const g = c.createLinearGradient(x1, y1, x2, y2);
  for (const [plek, kleur] of stops) g.addColorStop(plek, kleur);
  c.fillStyle = g;
  c.fillRect(-60, -400, 700, 460);
  c.restore();
}
/** Een rechthoek als pad, voor `verloop`. */
export const vak = (x, y, b, h) => (k) => k.rect(x, y, b, h);

/** Een blad van een plant, van (x, y) naar (x + dx, y + dy), met een nerf. */
export function blad(p, x, y, dx, dy, kleur = "#4f8a55") {
  p.vorm(kleur, (k) => { k.moveTo(x, y); k.bezierCurveTo(x + dx * 0.15 - dy * 0.3, y + dy * 0.3 + dx * 0.3, x + dx * 0.7 - dy * 0.24, y + dy * 0.8 + dx * 0.24, x + dx, y + dy); k.bezierCurveTo(x + dx * 0.9 + dy * 0.22, y + dy * 0.6 - dx * 0.22, x + dx * 0.4 + dy * 0.24, y + dy * 0.15 - dx * 0.24, x, y); }, { diep: 0.4 });
  p.lijn("rgba(20,50,30,0.3)", 0.5, [[x + dx * 0.1, y + dy * 0.1], [x + dx * 0.86, y + dy * 0.86]]);
}

/** Een glas bier met schuim. */
export const glas = (p, x, y, s, kleur) => {
  const { c } = p;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  p.blok("#e6eef0", -5, -3, 10, 3, { rond: 1, diep: 0.5 });
  p.blok("#e6eef0", -1.6, -10, 3.2, 8, { diep: 0.3 });
  p.vorm(kleur, (k) => { k.moveTo(-11, -32); k.lineTo(11, -32); k.quadraticCurveTo(12, -12, 0, -9); k.quadraticCurveTo(-12, -12, -11, -32); }, { diep: 0.8, rand: 0.5 });
  p.vorm("#fffaf0", (k) => { k.moveTo(-12, -31); k.quadraticCurveTo(-14, -38, -7, -38); k.quadraticCurveTo(-3, -43, 2, -39); k.quadraticCurveTo(9, -42, 11, -37); k.quadraticCurveTo(14, -34, 12, -31); k.quadraticCurveTo(0, -27, -12, -31); }, { diep: 0.5 });
  p.lijn("rgba(255,255,255,0.6)", 1.6, [[-7.4, -27], [-6.6, -19]]);
  c.restore();
};
