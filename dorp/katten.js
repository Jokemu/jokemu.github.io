// De twee katten van Jochem: een met een witte bles en een met witte sokjes.
// Ze zitten allebei met hun voeten op (0, 0) en zijn een kleine 40 hoog.

export const VACHT = "#7d6c5c";
export const STREEP = "#3d342e";
/** Hun kop van voren: gestreept, met groene ogen. Met `bles` loopt er wit tussen de ogen omhoog, met `dicht` slapen ze. */
export function kattenkop(p, c, bles, dicht = false) {
  for (const k of [-1, 1]) {
    p.veel(VACHT, [[k * 10, -4], [k * 12.6, -16], [k * 3.4, -9]], { diep: 0.5 });
    p.veel("#c99c8a", [[k * 9, -6], [k * 11, -13], [k * 5.4, -8.6]], { diep: 0, rand: 0 });
  }
  const kop = (q) => q.ellipse(0, 0, 11, 9.4, 0, 0, 7);
  p.vorm(VACHT, kop, { diep: 0.6 });
  c.save();
  c.beginPath();
  kop(c);
  c.clip();
  c.strokeStyle = STREEP;
  c.lineWidth = 1.2;
  c.beginPath();
  for (const x of [-4.4, -1.5, 1.5, 4.4]) {
    c.moveTo(x, -10);
    c.lineTo(x * 0.8, -5);
  }
  for (const k of [-1, 1]) {
    c.moveTo(k * 7, 0);
    c.lineTo(k * 12, -1.4);
    c.moveTo(k * 6.4, 2.6);
    c.lineTo(k * 12, 3);
  }
  c.stroke();
  c.fillStyle = "#f8f3ea";
  c.beginPath();
  c.ellipse(0, 6, bles ? 6.6 : 4.6, bles ? 5 : 3.2, 0, 0, 7);
  if (bles) {
    c.moveTo(-3.6, 5);
    c.quadraticCurveTo(-1.6, -3, -1, -8.4);
    c.lineTo(1.4, -8.4);
    c.quadraticCurveTo(1.8, -3, 3.6, 5);
  }
  c.fill();
  c.restore();
  if (dicht) {
    c.strokeStyle = "#1d1a1c";
    c.lineWidth = 1.1;
    c.lineCap = "round";
    c.beginPath();
    for (const k of [-1, 1]) {
      c.moveTo(k * 7, -1);
      c.quadraticCurveTo(k * 4.6, 1.4, k * 2.4, -0.6);
    }
    c.stroke();
  } else for (const k of [-1, 1]) {
    c.fillStyle = "#c3cc7a";
    c.beginPath();
    c.ellipse(k * 4.6, -0.8, 2.5, 2.1, 0, 0, 7);
    c.fill();
    c.fillStyle = "#1d1a1c";
    c.beginPath();
    c.ellipse(k * 4.6, -0.8, bles ? 1.6 : 0.8, 1.9, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = "#d98a80";
  c.beginPath();
  c.moveTo(-1.5, 2.8);
  c.lineTo(1.5, 2.8);
  c.lineTo(0, 4.6);
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.75)";
  c.lineWidth = 0.5;
  c.beginPath();
  for (const k of [-1, 1]) for (const y of [3.4, 5]) {
    c.moveTo(k * 4, y);
    c.lineTo(k * 14, y + (y - 4) * 1.6);
  }
  c.stroke();
}
export function strepen(c, lijst) {
  c.strokeStyle = STREEP;
  c.lineWidth = 1.7;
  c.lineCap = "round";
  c.beginPath();
  for (const [x, y, x2, y2] of lijst) {
    c.moveTo(x, y);
    c.lineTo(x2, y2);
  }
  c.stroke();
}
/** Zittend, met een witte bles, borst en poten. */
export function katMetBles(p, c) {
  p.lijn(VACHT, 4, [[10, -3], [19, -2], [24, -8]], { diep: 0.4 });
  p.vorm(VACHT, (q) => {
    q.moveTo(-9, 0);
    q.bezierCurveTo(-13, -16, -8, -25, 1, -25);
    q.bezierCurveTo(13, -23, 17, -9, 14, 0);
    q.closePath();
  }, { diep: 0.6 });
  strepen(c, [[9, -20, 6, -15], [12.6, -14, 8, -11], [14, -8, 9.4, -6]]);
  p.vorm("#f8f3ea", (q) => {
    q.moveTo(-8, 0);
    q.bezierCurveTo(-11, -14, -7, -22, -2, -22);
    q.bezierCurveTo(4, -18, 4, -8, 2, 0);
    q.closePath();
  }, { diep: 0.3 });
  p.blok("#f8f3ea", -8.6, -5, 5, 5.4, { diep: 0.4, rond: 2 });
  p.blok("#f8f3ea", -2.6, -5, 5, 5.4, { diep: 0.4, rond: 2 });
  c.save();
  c.translate(-2, -30);
  c.rotate(-0.12);
  kattenkop(p, c, true);
  c.restore();
}
/** Liggend, gestreept, met witte sokjes. */
export function katMetSokjes(p, c) {
  p.lijn(VACHT, 4.4, [[15, -4], [25, -3], [29, -7]], { diep: 0.4 });
  strepen(c, [[21, -5.6, 20.6, -1.4], [25, -5, 25.4, -1]]);
  p.vorm(VACHT, (q) => {
    q.moveTo(-10, 0);
    q.bezierCurveTo(-12, -14, 2, -18, 11, -15);
    q.bezierCurveTo(20, -12, 20, -2, 17, 0);
    q.closePath();
  }, { diep: 0.6 });
  strepen(c, [[7, -15, 8, -9], [11.4, -14, 12.4, -8], [15.4, -11, 15.6, -6]]);
  p.vorm("#f8f3ea", (q) => q.ellipse(-4, -5, 5.6, 5, 0, 0, 7), { diep: 0.2 });
  p.blok("#f8f3ea", -10.6, -3.6, 6.4, 4, { diep: 0.4, rond: 2 });
  p.blok("#f8f3ea", -3.6, -3.6, 6.4, 4, { diep: 0.4, rond: 2 });
  c.save();
  c.translate(-4, -14);
  kattenkop(p, c, false);
  c.restore();
}
