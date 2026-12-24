// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Dingen die beide slotscènes gebruiken: gloed, letters van stippen, lampionnen en een boot sushi.

import { maakVel } from "../dorp/papier.js?v=2";

/** Een ronde gloed die je overal op kunt leggen. */
export function gloed(kleur, r = 64) {
  const d = document.createElement("canvas");
  d.width = d.height = r * 2;
  const c = d.getContext("2d");
  const g = c.createRadialGradient(r, r, 0, r, r, r);
  const [a, b, e] = [1, 3, 5].map((i) => parseInt(kleur.slice(i, i + 2), 16));
  g.addColorStop(0, `rgba(${a},${b},${e},1)`);
  g.addColorStop(0.35, `rgba(${a},${b},${e},0.38)`);
  g.addColorStop(1, `rgba(${a},${b},${e},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, r * 2, r * 2);
  return d;
}

/** De stippen waar een woord uit bestaat, met het midden op (0, 0). */
export function woordStippen(woord, breed, stap) {
  const d = document.createElement("canvas");
  const c = d.getContext("2d");
  const lettertype = (m) => `800 ${m}px Overpass, "Helvetica Neue", Arial, sans-serif`;
  c.font = lettertype(100);
  const maat = (100 * breed) / c.measureText(woord).width;
  d.width = breed + 8;
  d.height = maat * 1.1;
  c.font = lettertype(maat);
  c.textBaseline = "middle";
  c.fillText(woord, 4, maat * 0.56);
  const { data } = c.getImageData(0, 0, d.width, d.height);
  const uit = [];
  for (let y = 0; y < d.height; y += stap)
    for (let x = (Math.round(y / stap) % 2) * (stap / 2); x < d.width; x += stap)
      if (data[(Math.floor(y) * d.width + Math.floor(x)) * 4 + 3] > 120) uit.push([x - d.width / 2, y - d.height / 2]);
  return uit;
}

export function lampionVel() {
  return maakVel(38, 50, (p, c) => {
    c.translate(19, 0);
    const vorm = (q) => {
      q.moveTo(-10, -3);
      q.bezierCurveTo(-15, -16, -18, -34, -14, -44);
      q.quadraticCurveTo(0, -52, 14, -44);
      q.bezierCurveTo(18, -34, 15, -16, 10, -3);
      q.closePath();
    };
    p.vorm("#f5a748", vorm, { diep: 0 });
    c.save();
    c.beginPath();
    vorm(c);
    c.clip();
    const g = c.createLinearGradient(0, -50, 0, 0);
    g.addColorStop(0, "#d9652c");
    g.addColorStop(0.5, "#f7ab4c");
    g.addColorStop(1, "#fff0b8");
    c.fillStyle = g;
    c.fillRect(-20, -54, 40, 54);
    c.strokeStyle = "rgba(150, 62, 20, 0.35)";
    c.lineWidth = 0.9;
    for (const x of [-8, 0, 8]) {
      c.beginPath();
      c.moveTo(x * 0.7, -2);
      c.quadraticCurveTo(x * 1.5, -26, x * 0.9, -50);
      c.stroke();
    }
    c.restore();
    p.blok("#8a4a24", -10.5, -4, 21, 3, { diep: 0.2, rond: 1.5 });
  }, { res: 2, onder: 3, korrel: 1.6 });
}

export function sushiVel(res) {
  return maakVel(250, 130, (p, c) => {
    c.translate(125, 0);
    // mast van een eetstokje, met een zeil
    p.lijn("#7c4f2e", 4, [[34, -20], [34, -122]], { diep: 0.6 });
    p.vorm("#fbf3df", (q) => {
      q.moveTo(30, -118);
      q.quadraticCurveTo(-24, -92, -16, -50);
      q.lineTo(30, -56);
      q.closePath();
    });
    p.bol("#d2402f", 6, -78, 10, { diep: 0.2 });
    // zalm, garnaal en rolletjes
    const nigiri = (x, y, vis, streep) => {
      p.vorm("#fdfbf3", (q) => q.roundRect(x - 19, y - 12, 38, 15, 7));
      p.vorm(vis, (q) => {
        q.moveTo(x - 22, y - 7);
        q.quadraticCurveTo(x, y - 27, x + 22, y - 7);
        q.quadraticCurveTo(x, y - 15, x - 22, y - 7);
      });
      c.strokeStyle = streep;
      c.lineWidth = 1.5;
      c.beginPath();
      for (const d of [-10, -2, 6]) {
        c.moveTo(x + d, y - 11);
        c.lineTo(x + d + 5, y - 16);
      }
      c.stroke();
    };
    const maki = (x, y, vulling) => {
      p.bol("#20352c", x, y, 11.5);
      p.bol("#fdfbf3", x, y, 9, { diep: 0 });
      p.bol(vulling, x, y, 4.2, { diep: 0.2 });
    };
    nigiri(-62, -26, "#f0894f", "#fbd2b0");
    nigiri(-22, -26, "#e8604c", "#fbd2b0");
    maki(62, -30, "#f0894f");
    maki(84, -32, "#7fae5a");
    maki(73, -46, "#e8604c");
    p.vorm("#8a5532", (q) => {
      q.moveTo(-114, -34);
      q.quadraticCurveTo(0, -14, 116, -42);
      q.quadraticCurveTo(100, 0, 66, 5);
      q.lineTo(-68, 5);
      q.quadraticCurveTo(-102, 0, -114, -34);
    }, { diep: 1.2 });
    c.strokeStyle = "rgba(50, 26, 10, 0.45)";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(-104, -20);
    c.quadraticCurveTo(0, -2, 108, -26);
    c.stroke();
  }, { res, onder: 12 });
}
