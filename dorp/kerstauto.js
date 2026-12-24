// De 924 met kerst: de boom op het dak en de klaplampen.
//
//   24 december, vanaf 17.00 uur   → rendier (gewei, rode neus, en de lampen worden ogen)
//   25 december                    → de boom nog in het net van het tuincentrum
//   26 december                    → de boom opgetuigd
//
// Wanneer wat op het dak ligt staat in feestdagen.js (dakVan). De lampen doen het het hele jaar.
// Maten zijn die van de auto: x loopt van 0 (achterlicht) tot 124 (neus), de grond is y = 0.

import { meng, toeval } from "./papier.js?v=2";

const ROND = Math.PI * 2;
const GROEN = ["#1d4432", "#25523b", "#2f6246", "#3b7352"];

// ---------------------------------------------------------------------------
// Een boom op zijn kant
// ---------------------------------------------------------------------------

/** Eén tak: een nerf met naalden aan twee kanten. */
function tak(p, x, y, hoek, lang, breed, kleur, r) {
  const [cx, sx] = [Math.cos(hoek), Math.sin(hoek)];
  const stappen = Math.max(5, Math.round(lang / 1.7));
  const links = [];
  const rechts = [];
  for (let k = 0; k <= stappen; k++) {
    const deel = k / stappen;
    const w = breed * Math.sin(Math.PI * (0.16 + 0.84 * deel) ** 0.8) * (k % 2 ? 1 : 0.62) * (0.88 + r() * 0.24);
    const d = deel * lang + (k % 2 ? 0.9 : 0);
    links.push([x + cx * d - sx * w, y + sx * d + cx * w]);
    rechts.push([x + cx * d + sx * w, y + sx * d - cx * w]);
  }
  p.veel(kleur, [...links, [x + cx * (lang + 1.4), y + sx * (lang + 1.4)], ...rechts.reverse()], { diep: 0.45, rand: 0.16 });
  p.lijn(meng(kleur, "#c8dba0", 0.22), 0.32, [[x + cx * lang * 0.1, y + sx * lang * 0.1], [x + cx * lang * 0.9, y + sx * lang * 0.9]]);
}

/**
 * Een liggende boom, van de stam (`van`) via een bocht naar de punt (`naar`).
 * `half` is hoe breed hij bij de stam is, `onder` hoe plat de onderkant op het dak ligt.
 */
function boom(p, { van, via, naar, half, onder, zaad, stam = 8, hoek = 0.62, stap = 0.05 }) {
  const r = toeval(`boom-${zaad}`);
  const plek = (s) => [0, 1].map((i) => (1 - s) ** 2 * van[i] + 2 * s * (1 - s) * via[i] + s * s * naar[i]);
  const richting = (s) => {
    const [a, b] = [plek(Math.max(0, s - 0.02)), plek(Math.min(1, s + 0.02))];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
  const breedte = (s) => half * (1 - s) ** 0.82 + 0.8;

  // De stam, met zaagvlak
  const h0 = richting(0);
  const [ex, ey] = [van[0] - Math.cos(h0) * stam, van[1] - Math.sin(h0) * stam];
  p.lijn("#4f3a29", 4, [van, [ex, ey]], { diep: 0.6, rond: false });
  p.lijn("#6a4e37", 1.2, [[van[0], van[1] - 1], [ex, ey - 1]], { rond: false });
  p.vorm("#d9bb8a", (c) => c.ellipse(ex, ey, 1.1, 2.05, h0, 0, ROND), { diep: 0, rand: 0 });
  p.vorm("#b98f5c", (c) => c.ellipse(ex, ey, 0.45, 0.95, h0, 0, ROND), { diep: 0, rand: 0 });

  // Takken van de stam naar de punt, zodat de volgende steeds over de vorige valt
  for (let s = 0; s < 0.97; s += stap) {
    const [x, y] = plek(s);
    const h = richting(s);
    const w = breedte(s);
    for (const kant of [1, -1]) {
      const boven = Math.sin(h + kant * hoek) < 0;
      for (const [draai, korter, kleur] of [[1, 1, boven ? 1 : 0], [0.62, 0.95, boven ? 2 : 1]]) {
        const lang = (w / Math.sin(hoek)) * korter * (boven ? 1 : onder) * (0.86 + r() * 0.24);
        tak(p, x, y, h + kant * hoek * draai * (boven ? 1 : 0.72) + (r() - 0.5) * 0.16, lang, Math.min(2.5, lang * 0.17 + 0.6), GROEN[kleur], r);
      }
    }
    tak(p, x, y - w * 0.14, h + (r() - 0.5) * 0.36, w * 1.05 + 3, Math.min(2.4, w * 0.2 + 0.7), GROEN[r() < 0.45 ? 2 : 3], r);
  }
  const [px, py] = plek(0.95);
  tak(p, px, py, richting(0.99), 6, 1.1, GROEN[2], r);
  // Blijft er sneeuw op liggen? (alleen te zien als het echt sneeuwt)
  const boven = [0.04, 0.2, 0.36, 0.52, 0.68, 0.84].map((s) => { const [x, y] = plek(s); return [x - 3, y - breedte(s) * 0.86]; });
  p.sneeuw(boven, 3);
  return { plek, breedte };
}

export function dakdragers(p) {
  for (const x of [36, 54]) {
    p.blok("#15171b", x, -41.8, 2.4, 4.4, { diep: 0.4, rand: 0.2 });
    p.bol("#8d9097", x + 1.2, -38.6, 0.7, { diep: 0, rand: 0 });
  }
}

export const band = (p, x, boven, onder, kleur, dik = 1.5) =>
  p.lijn(kleur, dik, [[x - 1.5, boven], [x + 0.9, (boven + onder) / 2], [x + 0.2, onder]], { diep: 0.5 });

function kerstbal(p, x, y, s, kleur) {
  const { c } = p;
  p.blok("#e8c25a", x - 0.6, y - s - 0.9, 1.2, 1.2, { diep: 0, rand: 0 });
  p.bol(kleur, x, y, s, { diep: 0.7, rand: 0.25 });
  c.fillStyle = "rgba(10,10,30,0.2)";
  c.beginPath();
  c.arc(x, y, s, 0.2, 2.2);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.75)";
  c.beginPath();
  c.ellipse(x - s * 0.34, y - s * 0.38, s * 0.24, s * 0.16, -0.7, 0, ROND);
  c.fill();
}

export function ster(p, x, y, s, draai) {
  p.vorm("#f5c84c", (c) => {
    for (let i = 0; i < 10; i++) {
      const h = draai + (i / 10) * ROND;
      const d = i % 2 ? s * 0.44 : s;
      c.lineTo(x + Math.cos(h) * d, y + Math.sin(h) * d);
    }
    c.closePath();
  }, { diep: 0.8 });
}

export function strik(p, x, y, s, rood = "#c8372c") {
  for (const k of [-1, 1]) {
    p.vorm(rood, (c) => {
      c.moveTo(x, y);
      c.quadraticCurveTo(x + k * s * 0.5, y - s * 1.05, x + k * s * 1.25, y - s * 0.65);
      c.quadraticCurveTo(x + k * s * 1.35, y + s * 0.35, x, y);
    }, { diep: 0.5 });
    p.veel(rood, [[x, y], [x + k * s * 0.35, y + s * 1.5], [x + k * s * 0.75, y + s * 1.15], [x + k * s * 0.25, y]], { diep: 0.4 });
  }
  p.bol(meng(rood, "#1a1018", 0.16), x, y, s * 0.3, { diep: 0.4 });
}

// ---------------------------------------------------------------------------
// Wat er op het dak ligt
// ---------------------------------------------------------------------------

/** 25 december: strak in het net, met het kaartje er nog aan. */
function inHetNet(p) {
  const { c } = p;
  dakdragers(p);
  c.save();
  c.translate(0, 2.8);
  boom(p, { van: [84, -49], via: [40, -51.5], naar: [-4, -50.5], half: 7.6, onder: 0.9, zaad: "net", stam: 11, hoek: 0.42, stap: 0.045 });
  const zak = () => {
    c.beginPath();
    c.moveTo(80, -56.2);
    c.bezierCurveTo(60, -61, 28, -57.6, 4, -52.4);
    c.lineTo(4, -48.4);
    c.bezierCurveTo(28, -42.6, 60, -40.4, 80, -42.2);
    c.closePath();
  };
  c.save();
  zak();
  c.clip();
  c.fillStyle = "rgba(240,246,240,0.1)";
  c.fillRect(-10, -70, 110, 40);
  c.lineWidth = 0.42;
  c.strokeStyle = "rgba(250,252,246,0.82)";
  c.beginPath();
  for (const k of [-1, 1])
    for (let x = -40; x < 130; x += 3.5) {
      c.moveTo(x - k * 9.5, -63);
      c.lineTo(x + k * 9.5, -38);
    }
  c.stroke();
  c.restore();
  zak();
  c.lineWidth = 0.5;
  c.strokeStyle = "rgba(250,252,246,0.55)";
  c.stroke();
  for (const [x, a, b] of [[80, -56.2, -42.2], [4.6, -52.6, -48.2]]) p.lijn("#f4f1e4", 1.1, [[x, a], [x + 0.7, (a + b) / 2], [x, b]], { diep: 0.4 });
  band(p, 37.6, -58.4, -42.6, "#e2882e");
  band(p, 55.6, -59.4, -42.6, "#e2882e");
  p.lijn("#efe6d2", 0.4, [[88, -47.4], [90.4, -43.6]]);
  c.translate(90.4, -43.8);
  c.rotate(0.16);
  p.blok("#fbf7ec", -3.6, 0, 13, 6.6, { rond: 0.8, diep: 0.7 });
  p.tekst("1,75 m", 2.9, 4.6, { maat: 3.5, kleur: "#25523b", dik: 800 });
  c.restore();
}

/** 26 december: ballen, slingers, lampjes en een ster die achter uitsteekt. */
function opgetuigd(p) {
  dakdragers(p);
  p.c.save();
  p.c.translate(0, 5.2);
  const { plek, breedte } = boom(p, { van: [84, -52], via: [42, -55], naar: [-5, -52], half: 13.5, onder: 0.72, zaad: "feest" });
  for (const [s0, s1] of [[0.1, 0.24], [0.32, 0.45], [0.52, 0.63], [0.7, 0.79]]) {
    const [[x1, y1], [x2]] = [plek(s0), plek(s1)];
    const w = breedte((s0 + s1) / 2);
    for (let k = 0; k <= 22; k++) {
      const q = k / 22;
      p.bol(k % 2 ? "#d9a63a" : "#f0c75c", x1 + (x2 - x1) * q + Math.sin(q * Math.PI) * 4.4, y1 - w * 0.98 + q * w * 1.66, 0.82, { diep: 0.3, rand: 0.4 });
    }
  }
  const kleuren = ["#c8372c", "#e9b63c", "#2f6fa8", "#c8372c", "#f2ead8"];
  [[76, -59, 2.5], [73, -48, 2.4], [66, -55, 2.1], [60, -62.6, 2.3], [58, -48.4, 2.4], [49, -56.6, 2.4], [45, -48.8, 2], [38, -60, 2], [33, -51.4, 2.2], [24, -57, 1.8], [18, -51, 1.7], [9, -54, 1.4]]
    .forEach(([x, y, s], i) => kerstbal(p, x, y, s, kleuren[i % 5]));
  band(p, 37.8, -61, -45, "#d0402f");
  band(p, 55.8, -64, -45, "#d0402f");
  ster(p, -9.5, -52.6, 6.2, Math.PI + 0.12);
  p.c.restore();
}

/** 24 december 's avonds: strikken om de boom en een gewei in de deurruit. */
function rendier(p) {
  const { c } = p;
  dakdragers(p);
  c.save();
  c.translate(0, 4.4);
  boom(p, { van: [63, -50], via: [30, -52.5], naar: [-16, -48], half: 11, onder: 0.72, zaad: "rendier", stam: 6 });
  for (const [x, y, onder] of [[20, -56.4, -40.6], [44, -59.6, -44.4]]) {
    band(p, x, y, onder, "#c8372c", 2);
    strik(p, x - 0.8, y + 0.4, 4);
  }
  c.restore();
  for (const [ox, oy, maat, kleur] of [[71, -31.2, 0.86, "#6b4b30"], [63.6, -34.6, 1, "#96693f"]]) {
    const steel = (dik, ...q) => {
      // schaduwkant, hout, en een lichtstreepje
      for (const [verf, d, naast] of [[meng(kleur, "#1a1018", 0.45), dik + 0.7, 0.5], [kleur, dik, 0], [meng(kleur, "#f3d9b0", 0.3), dik * 0.3, -dik * 0.22]]) {
        c.strokeStyle = verf;
        c.lineWidth = d * maat;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(ox + q[0] * maat + naast * 0.4, oy + q[1] * maat + naast);
        c.bezierCurveTo(ox + q[2] * maat, oy + q[3] * maat, ox + q[4] * maat, oy + q[5] * maat, ox + q[6] * maat + naast * 0.4, oy + q[7] * maat + naast);
        c.stroke();
      }
    };
    steel(2.2, 1.6, -9, 7, -9, 11, -13, 11.5, -19);
    steel(2, -1, -18, 5, -19, 9, -23, 9.4, -29);
    steel(1.8, -4.6, -25, 0, -27, 2.4, -31, 2, -37);
    steel(2.9, 0, 0, 3.6, -11, -2, -20, -9, -34);
    p.blok("#c8372c", ox - 2.2, oy - 1.6, 5, 2.6, { rond: 1, diep: 0.5 });
  }
}

/** Alles mag rondom uitsteken, dus dit vel is groter dan de auto en begint `links` eerder. */
export const DAKMAAT = { breed: 178, hoog: 114, links: 28 };
export const DAKEN = {
  net: { teken: inHetNet, zin: "Met een kerstboom op het dak, nog in het net." },
  opgetuigd: {
    teken: opgetuigd,
    zin: "Met een kerstboom op het dak, helemaal opgetuigd.",
    lampjes: [[79, -55], [70, -62], [69, -51.6], [63, -58.6], [55, -65], [53, -52], [44, -61], [41, -53], [30, -58.4], [28, -53.8], [20, -54.4], [14, -56], [12, -51.4], [3, -53]]
      .map(([x, y], i) => [x, y + 5.2, ["#ffd36b", "#ff7d5c", "#8fd0ff", "#b6f29a"][i % 4]]),
  },
  rendier: { teken: rendier, zin: "Vanavond is hij even een rendier." },
};

// ---------------------------------------------------------------------------
// Klaplampen. Die bewegen, dus deze worden elk beeldje opnieuw getekend.
// ---------------------------------------------------------------------------

const LAK = "#777a82";
/** De kap draait om `scharnier`; `rand` is de voorrand als hij dicht ligt. */
const KAP = { scharnier: [109.4, -22.5], rand: [120, -18.1], hoek: 0.64 };

/** Naad in de motorkap, zodat je ziet dat daar iets open kan. */
export function kapnaad(p) {
  const { scharnier, rand } = KAP;
  p.lijn("rgba(20,20,32,0.5)", 0.32, [scharnier, [109.8, -21.4], [119.6, -17.2], rand]);
}

function lamp(c, dx, dy, op, { licht, donker = 0, vuil = 0, oog = false, wimpers = false, kleur = LAK }) {
  const [[sx, sy], [nx, ny]] = [KAP.scharnier, KAP.rand];
  const lak = (extra) => licht(meng(meng(kleur, "#7a5c38", vuil * 0.25), "#14141f", extra + donker));
  const lang = Math.hypot(nx - sx, ny - sy);
  const h = Math.atan2(ny - sy, nx - sx) - KAP.hoek * op;
  const [vx, vy] = [sx + Math.cos(h) * lang, sy + Math.sin(h) * lang];
  c.save();
  c.translate(dx, dy);

  // De kast onder de kap
  c.beginPath();
  c.moveTo(sx + 1, sy + 0.4);
  c.lineTo(vx - 0.4, vy + 0.6);
  c.quadraticCurveTo(vx + 1.1, vy + 4 * op, nx + 0.2, ny + 1.4);
  c.closePath();
  c.fillStyle = licht("#2b2d33"); // de bak zelf is zwart, alleen het deksel is gespoten
  c.fill();

  // Zwarte lijst, chroom en glas
  c.fillStyle = licht("#17191d");
  c.beginPath();
  c.moveTo(vx - 0.7, vy + 0.2);
  c.lineTo(vx + 2.3 * op, vy + 0.7);
  c.quadraticCurveTo(vx + 3.1 * op, (vy + ny) / 2, nx + 2 * op, ny + 1.3);
  c.lineTo(nx - 0.6, ny + 0.9);
  c.quadraticCurveTo(vx + 0.6, (vy + ny) / 2, vx - 0.7, vy + 0.2);
  c.fill();
  const [mx, my] = [(vx + nx) / 2 + 1.35 * op, (vy + ny) / 2 + 0.7];
  const [rx, ry] = [1.65 * op, Math.max(0, (ny - vy) / 2 - 0.7)];
  const rondje = (kleur, a, b, x = mx, y = my) => {
    c.fillStyle = kleur;
    c.beginPath();
    c.ellipse(x, y, a, b, 0.1, 0, ROND);
    c.fill();
  };
  if (ry > 0) {
    rondje(licht("#d9dbe0"), rx + 0.35, ry + 0.35);
    rondje(oog ? "#fffaf0" : "#ffeebd", rx, ry);
    if (oog) {
      rondje("#1a1310", 0.85 * op, 1.5 * op, mx + 0.5, my + 0.4);
      rondje("#ffffff", 0.4 * op, 0.4 * op, mx + 0.7, my - 0.3);
    } else {
      rondje("#fffbee", rx * 0.62, ry * 0.66);
      rondje("rgba(255,255,255,0.9)", 0.35 * op, 0.7 * op, mx - 0.5, my - ry * 0.5);
    }
  }

  // De kap zelf, met dikte en een lichtrandje
  c.lineCap = "round";
  for (const [kleur, dik, zak, begin] of [[lak(0.28), 1.8, 0.2, 0], [lak(0), 1.2, -0.1, 0], ["rgba(255,255,255,0.34)", 0.35, -0.6, 1]]) {
    c.strokeStyle = kleur;
    c.lineWidth = dik;
    c.beginPath();
    c.moveTo(sx + begin, sy + zak);
    c.lineTo(vx + 0.9 - begin * 0.4, vy + zak);
    c.stroke();
  }
  if (wimpers && op > 0.5) {
    c.strokeStyle = "#17120f";
    c.lineWidth = 0.75;
    for (const [a, b] of [[2.2, -3.8], [4.6, -3], [6, -1.4]]) {
      c.beginPath();
      c.moveTo(vx + 0.6 + a * 0.3, vy + 0.3);
      c.quadraticCurveTo(vx + a * 0.9, vy + b * 0.2, vx + a + 0.6, vy + b);
      c.stroke();
    }
  }
  c.restore();
  return [mx + dx, my + dy, ry];
}

/** Lichtbundel naar voren en een plas licht op straat. */
function bundel(c, [x, y, ry], sterk) {
  const geel = (a) => `rgba(255,227,160,${a * sterk})`;
  const ver = 90;
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const [deel, a] of [[1, 0.22], [0.66, 0.19], [0.36, 0.18]]) {
    const verloop = c.createLinearGradient(x, 0, x + ver, 0);
    verloop.addColorStop(0, geel(a));
    verloop.addColorStop(0.45, geel(a * 0.42));
    verloop.addColorStop(1, geel(0));
    c.fillStyle = verloop;
    c.beginPath();
    c.moveTo(x, y - ry * 0.9 * deel);
    c.quadraticCurveTo(x + ver * 0.4, y - ry - 2 * deel, x + ver, y - 17 * deel + 2);
    c.lineTo(x + ver, y + 17 * deel + 5);
    c.quadraticCurveTo(x + ver * 0.4, y + ry + 4 * deel, x, y + ry * 0.9 * deel);
    c.fill();
  }
  c.translate(x + 50, 1);
  c.scale(1, 0.1);
  const plas = c.createRadialGradient(0, 0, 0, 0, 0, 46);
  plas.addColorStop(0, geel(0.3));
  plas.addColorStop(0.5, geel(0.13));
  plas.addColorStop(1, geel(0));
  c.fillStyle = plas;
  c.beginPath();
  c.arc(0, 0, 46, 0, ROND);
  c.fill();
  c.restore();
}

/**
 * Tekent de lampen, `op` loopt van 0 (dicht) tot 1 (open).
 * `licht` kleurt mee met het uur van de dag, `nacht` is hoe donker het is, `gloei` tekent een lichtvlek.
 */
export function klaplampen(c, op, { licht, nacht, gloei, vuil = 0, ogen = false, kleur }) {
  if (op <= 0.02) return;
  const verste = lamp(c, 2.4, -1.1, op, { licht, vuil, donker: 0.25, oog: ogen, kleur });
  const voorste = lamp(c, 0, 0, op, { licht, vuil, oog: ogen, wimpers: ogen, kleur });
  const sterk = op * (0.22 + nacht * 0.78) * (ogen ? 0.55 : 1);
  if (nacht > 0.4) bundel(c, verste, sterk * 0.5);
  bundel(c, voorste, sterk);
  gloei("#ffe3a0", voorste[0] + 2, voorste[1], 16, sterk * 0.4);
}

/** De rode neus van het rendier. */
export function rodeNeus(c, { licht, nacht, gloei }) {
  const [x, y] = [124.2, -13];
  c.fillStyle = nacht > 0.4 ? "#ff3b2e" : licht("#d6301f");
  c.beginPath();
  c.arc(x, y, 3.5, 0, ROND);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.75)";
  c.beginPath();
  c.ellipse(x - 1.1, y - 1.4, 0.9, 0.6, -0.6, 0, ROND);
  c.fill();
  gloei("#ff3c28", x, y, 20, 0.25 + nacht * 0.6);
}
