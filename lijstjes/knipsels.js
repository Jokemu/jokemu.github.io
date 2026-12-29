// Knipsels: kleine papieren dingen en hulpjes waar de plaatjes bij de lijstjes uit bestaan.

export const ROND = Math.PI * 2;
export const PLAT = { diep: 0, rand: 0 };
export const el = (p, kleur, x, y, rx, ry, o = {}) => p.vorm(kleur, (c) => c.ellipse(x, y, rx, ry, o.scheef || 0, 0, ROND), { diep: 0.6, ...o });
export const pad = (p, kleur, punten, o) => p.veel(kleur, punten, { diep: 0.7, ...o });
/** Gedraaid tekenen rond (x, y). */
export const draai = (p, x, y, hoek, teken, maat = 1) => { p.c.save(); p.c.translate(x, y); p.c.rotate(hoek); p.c.scale(maat, maat); teken(p); p.c.restore(); };
export const vlam = (p, x, y, m = 1) => { p.vorm("#f3a63b", (c) => { c.moveTo(x, y - 8 * m); c.quadraticCurveTo(x + 3.6 * m, y - 2.6 * m, x, y); c.quadraticCurveTo(x - 3.6 * m, y - 2.6 * m, x, y - 8 * m); }, { diep: 0.2, rand: 0 }); p.vorm("#fff0b8", (c) => { c.moveTo(x, y - 5 * m); c.quadraticCurveTo(x + 1.7 * m, y - 1.8 * m, x, y - 0.6 * m); c.quadraticCurveTo(x - 1.7 * m, y - 1.8 * m, x, y - 5 * m); }, PLAT); };
export const glans = (p, x, y, r, kleur = "255, 214, 130") => { const g = p.c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${kleur}, 0.6)`); g.addColorStop(1, `rgba(${kleur}, 0)`); p.c.fillStyle = g; p.c.fillRect(x - r, y - r, r * 2, r * 2); };

/** Een strik van rood lint. */
export const strik = (p, x, y, m) => { for (const d of [-1, 1]) { p.veel("#a62722", [[x, y], [x + d * 2.6 * m, y + 3.4 * m], [x + d * 1.2 * m, y + 3.8 * m]], { diep: 0.2, rand: 0 }); p.vorm("#d23b33", (c) => { c.moveTo(x, y); c.bezierCurveTo(x + d * 1.6 * m, y - 3.4 * m, x + d * 4.8 * m, y - 2.8 * m, x + d * 4.4 * m, y - 0.4 * m); c.bezierCurveTo(x + d * 4 * m, y + 1.4 * m, x + d * 1.6 * m, y + 1 * m, x, y); }, { diep: 0.35, rand: 0.3 }); } p.bol("#a62722", x, y, 0.9 * m, { diep: 0.2 }); };
/** Bessen aan een takje, en een kerstster, plat op stof gedrukt. */
export const takje = (p, x, y, hoek) => draai(p, x, y, hoek, (q) => { q.lijn("#6f8168", 0.6, [[-8, 0], [8, -1]]); for (const [a, b, h] of [[-5, 0, -0.9], [-1, -0.4, 2.2], [3, -0.6, -0.8]]) draai(q, a, b, h, (r) => r.vorm("#7d9075", (c) => c.ellipse(0, -3, 1.3, 3, 0, 0, ROND), PLAT)); for (const [a, b] of [[7, -3.4], [9.4, -1.4], [6.4, 1.6], [9, 1.6]]) q.bol("#c23a34", a, b, 1.15, PLAT); });
export const kerstster = (p, x, y, m, hoek) => draai(p, x, y, hoek, (q) => {
  for (const h of [0.5, 2.7, 4.6]) draai(q, 0, 0, h, (r) => r.vorm("#4f6350", (c) => { c.moveTo(0, -2); c.quadraticCurveTo(-4, -7, 0, -12); c.quadraticCurveTo(4, -7, 0, -2); }, PLAT));
  for (const [n, lang, kleur, start] of [[6, 8.6, "#b52f2f", 0], [5, 5.6, "#d2483f", 0.5]]) for (let k = 0; k < n; k++) draai(q, 0, 0, start + (k / n) * ROND, (r) => r.vorm(kleur, (c) => { c.moveTo(0, 0); c.quadraticCurveTo(-lang * 0.42, -lang * 0.5, 0, -lang); c.quadraticCurveTo(lang * 0.42, -lang * 0.5, 0, 0); }, PLAT));
  for (const [a, b] of [[-0.9, 0], [0.9, 0.3], [0, -0.9]]) q.bol("#e9c25c", a, b, 0.7, PLAT);
}, m);
/** Waar de borden staan. */
export const BORDEN = [36, 68, 137, 169];

export const boompje = (p, x, y, m, kleur = "#3f7550") => { for (const [h, b] of [[0, 17], [-13, 14], [-25, 10.6]]) p.veel(kleur, [[x - b * m, y + h * m], [x, y + (h - 21) * m], [x + b * m, y + h * m]], { diep: 0.7 }); };
export const cadeau = (p, x, y, b, h, kleur, lint) => { p.blok(kleur, x, y - h, b, h, { diep: 0.8 }); p.blok(lint, x + b / 2 - 1.6, y - h, 3.2, h, PLAT); p.blok(lint, x, y - h * 0.62, b, 2.8, PLAT); for (const d of [-1, 1]) el(p, lint, x + b / 2 + d * 3.6, y - h - 1.8, 3.6, 2, { scheef: d * -0.4, diep: 0.4 }); };
export const doos = (p, x, y, b, h, tint = "#c69a63") => { p.blok(tint, x, y - h, b, h, { diep: 0.9 }); p.c.fillStyle = "rgba(90, 55, 20, 0.22)"; p.c.fillRect(x, y - h + 6, b, 0.8); p.blok("#e6d3a8", x + b / 2 - 3, y - h, 6, h * 0.42, { diep: 0.2, rand: 0.2 }); };
export const blad = (p, x, y, hoek, m, kleur = "#4f8a5b") => draai(p, x, y, hoek, (q) => {
  q.vorm(kleur, (c) => { c.moveTo(0, 0); c.bezierCurveTo(-12, -2, -15, -15, 0, -27); c.bezierCurveTo(15, -15, 12, -2, 0, 0); }, { diep: 0.8, rand: 0.35 });
  q.lijn("rgba(20, 50, 30, 0.35)", 0.8, [[0, -1], [0, -23]]);
  for (const d of [-1, 1]) for (const [a, b] of [[-6, -9], [-11, -15], [-16, -20]]) q.lijn("rgba(20, 50, 30, 0.28)", 0.7, [[0, a], [d * 7, b]]);
}, m);
export const FEL = ["#d5523c", "#efb83e", "#4f86b8", "#5d9b6b", "#e58a4a", "#a583c4"];

/** Een wijnglas met de voet op (x, y). */
export const glas = (p, x, y, m = 0.72) => draai(p, x, y, 0, (q) => {
  q.vorm("rgba(222, 234, 236, 0.92)", (c) => { c.moveTo(-5, -22); c.quadraticCurveTo(-5, -10, 0, -9); c.quadraticCurveTo(5, -10, 5, -22); c.closePath(); }, { diep: 0.5 });
  q.vorm("#a5303a", (c) => { c.moveTo(-4.4, -17); c.quadraticCurveTo(-4, -10.6, 0, -10); c.quadraticCurveTo(4, -10.6, 4.4, -17); c.closePath(); }, PLAT);
  q.blok("#dbe6e8", -0.7, -9, 1.4, 9, PLAT);
  el(q, "#dbe6e8", 0, 0.4, 4.4, 1.3, { diep: 0.4 });
}, m);
