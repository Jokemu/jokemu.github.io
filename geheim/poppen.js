// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

import { maakVel } from "../dorp/papier.js?v=2";

const HUID = "#f0c6a6";
const HUID_DONKER = "#e2ae8c";
const BLOS = "rgba(222, 110, 96, 0.3)";

/** Een mouw met een hand eraan: van schouder via elleboog naar hand. */
function arm(p, kleur, manchet, [sx, sy], [ex, ey], [hx, hy], dik = 15) {
  p.lijn(kleur, dik, [[sx, sy], [ex, ey]], { diep: 0.8 });
  p.lijn(kleur, dik - 1, [[ex, ey], [hx, hy]], { diep: 0.8 });
  const [dx, dy] = [hx - ex, hy - ey];
  const l = Math.hypot(dx, dy) || 1;
  p.lijn(manchet, dik - 0.5, [[hx - (dx / l) * 3, hy - (dy / l) * 3], [hx, hy]], { rond: false });
  p.bol(HUID, hx + (dx / l) * 5, hy + (dy / l) * 5, 6.2, { diep: 0.5 });
}

function gezicht(p, { lach = 1, wimpers = false, ogen = "#2c2a33", lippen = "#b9584f" }) {
  const { c } = p;
  c.fillStyle = BLOS;
  c.beginPath();
  c.ellipse(-12, -83, 5, 3.4, 0, 0, 7);
  c.ellipse(12, -83, 5, 3.4, 0, 0, 7);
  c.fill();
  c.fillStyle = ogen;
  for (const x of [-8.4, 8.4]) {
    c.beginPath();
    c.ellipse(x, -91, 2, 2.6, 0, 0, 7);
    c.fill();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(x + 0.7, -92, 0.75, 0, 7);
    c.fill();
    c.fillStyle = ogen;
  }
  if (wimpers) {
    c.strokeStyle = ogen;
    c.lineWidth = 1;
    c.beginPath();
    for (const k of [-1, 1]) {
      c.moveTo(k * 10, -92.6);
      c.lineTo(k * 12.6, -94.4);
      c.moveTo(k * 9.4, -93.4);
      c.lineTo(k * 11, -95.8);
    }
    c.stroke();
  }
  // neus
  c.strokeStyle = "#cf9474";
  c.lineWidth = 1.5;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-0.6, -88);
  c.quadraticCurveTo(3, -84.6, -0.8, -83.4);
  c.stroke();
  // mond
  c.fillStyle = "#7e2f33";
  c.strokeStyle = lippen;
  c.lineWidth = 1.7;
  c.beginPath();
  c.moveTo(-6, -78.6);
  c.quadraticCurveTo(0, -78.6 + 9.5 * lach, 6, -78.6);
  if (lach > 0.7) {
    c.quadraticCurveTo(0, -77, -6, -78.6);
    c.fill();
  }
  c.stroke();
}

function feesthoed(p, kleur, stip, x, y, draai) {
  const { c } = p;
  c.save();
  c.translate(x, y);
  c.rotate(draai);
  p.veel(kleur, [[-11, 0], [11, 0], [0, -30]], { diep: 0.8 });
  c.save();
  c.beginPath();
  c.moveTo(-11, 0);
  c.lineTo(11, 0);
  c.lineTo(0, -30);
  c.clip();
  c.fillStyle = stip;
  for (const [a, b] of [[-6, -4], [3, -8], [-2, -14], [8, -3], [2, -21]]) {
    c.beginPath();
    c.arc(a, b, 2, 0, 7);
    c.fill();
  }
  c.restore();
  for (let i = 0; i < 7; i++) p.bol(i % 2 ? "#fff" : "#fdeec6", Math.cos(i * 0.9) * 3.2, -31 + Math.sin(i * 0.9) * 3.2, 2.7, { diep: 0.2, rand: 0 });
  c.restore();
}

/** Jochem tot zijn middel. `armen` zijn de plekken van [elleboog, hand] links en rechts. */
export function tekenJochem(p, { hoed = true, links = [[-33, -24], [-20, -4]], rechts = [[33, -24], [20, -4]], lach = 1, bril = true, thuis = false } = {}) {
  const { c } = p;
  const trui = "#6e2331";
  const jas = thuis ? "#772738" : "#d6d2c6"; // thuis heeft hij zijn jas uit
  const haar = "#5b3d2c";
  const haarLicht = "#75523c";
  // haar achter
  p.vorm("#4c3324", (q) => {
    q.moveTo(-22, -100);
    q.bezierCurveTo(-27, -90, -25, -80, -18, -75);
    q.lineTo(18, -75);
    q.bezierCurveTo(25, -80, 27, -90, 22, -100);
    q.closePath();
  });
  // jas
  p.vorm(jas, (q) => {
    q.moveTo(-31, 6);
    q.bezierCurveTo(-34, -22, -33, -46, -22, -55);
    q.quadraticCurveTo(0, -64, 22, -55);
    q.bezierCurveTo(33, -46, 34, -22, 31, 6);
    q.closePath();
  });
  // trui
  p.vorm(trui, (q) => {
    q.moveTo(-10, 6);
    q.lineTo(-13, -54);
    q.quadraticCurveTo(0, -46, 13, -54);
    q.lineTo(10, 6);
    q.closePath();
  }, { diep: 0.4 });
  c.strokeStyle = "rgba(40, 8, 16, 0.35)";
  c.lineWidth = 1.2;
  c.strokeRect(-7, -18, 14, 12);
  p.lijn("#e9ded0", 1.4, [[-4, -50], [-4.6, -34]]);
  p.lijn("#e9ded0", 1.4, [[4, -50], [4.6, -36]]);
  if (!thuis) {
    c.fillStyle = "#4a4843";
    for (const y of [-40, -24, -8]) {
      c.beginPath();
      c.arc(-15.5, y, 1.6, 0, 7);
      c.arc(15.5, y, 1.6, 0, 7);
      c.fill();
    }
  }
  // hals en capuchon
  p.blok(HUID_DONKER, -7.5, -72, 15, 20, { diep: 0, rond: 5 });
  p.vorm(trui, (q) => {
    q.moveTo(-20, -52);
    q.bezierCurveTo(-21, -68, -10, -66, -7.5, -62);
    q.quadraticCurveTo(0, -50, 7.5, -62);
    q.bezierCurveTo(10, -66, 21, -68, 20, -52);
    q.quadraticCurveTo(0, -38, -20, -52);
  }, { diep: 0.7 });
  // koptelefoon om zijn nek
  p.vorm("#22222a", (q) => q.ellipse(-16, -57, 7, 9, 0.35, 0, 7), { diep: 0.8 });
  p.vorm("#22222a", (q) => q.ellipse(16, -57, 7, 9, -0.35, 0, 7), { diep: 0.8 });
  p.vorm("#3b3b46", (q) => q.ellipse(-16.6, -57, 4, 6, 0.35, 0, 7), { diep: 0 });
  p.vorm("#3b3b46", (q) => q.ellipse(16.6, -57, 4, 6, -0.35, 0, 7), { diep: 0 });
  // hoofd
  p.bol(HUID, -20, -89, 4.6, { diep: 0.4 });
  p.bol(HUID, 20, -89, 4.6, { diep: 0.4 });
  const hoofd = (q) => {
    q.moveTo(-19, -98);
    q.bezierCurveTo(-20.5, -80, -14, -66.5, 0, -66);
    q.bezierCurveTo(14, -66.5, 20.5, -80, 19, -98);
    q.bezierCurveTo(16, -114, -16, -114, -19, -98);
  };
  p.vorm(HUID, hoofd);
  // baardje
  c.save();
  c.beginPath();
  hoofd(c);
  c.clip();
  c.fillStyle = "rgba(132, 84, 52, 0.32)";
  c.beginPath();
  c.moveTo(-21, -86);
  c.quadraticCurveTo(-13, -80, -8.6, -80.6);
  c.quadraticCurveTo(0, -84.5, 8.6, -80.6);
  c.quadraticCurveTo(13, -80, 21, -86);
  c.lineTo(16, -62);
  c.lineTo(-16, -62);
  c.fill();
  c.restore();
  gezicht(p, { lach });
  // wenkbrauwen
  p.lijn("#5b3d2c", 2.2, [[-13, -97.4], [-8.4, -98.8], [-4.4, -97.6]]);
  p.lijn("#5b3d2c", 2.2, [[13, -97.4], [8.4, -98.8], [4.4, -97.6]]);
  if (bril) {
    c.strokeStyle = "#8a5a3a";
    c.lineWidth = 1.5;
    c.fillStyle = "rgba(255, 255, 255, 0.16)";
    for (const x of [-8.6, 8.6]) {
      c.beginPath();
      c.ellipse(x, -90.6, 7, 6.4, 0, 0, 7);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-1.7, -92);
    c.quadraticCurveTo(0, -93.4, 1.7, -92);
    c.moveTo(-15.6, -92);
    c.lineTo(-19.6, -93);
    c.moveTo(15.6, -92);
    c.lineTo(19.6, -93);
    c.stroke();
  }
  // haar met een scheiding in het midden
  for (const k of [-1, 1]) {
    p.vorm(k < 0 ? haar : haarLicht, (q) => {
      q.moveTo(k * -0.6, -108);
      q.bezierCurveTo(k * 6, -121, k * 25, -117, k * 25.5, -98);
      q.bezierCurveTo(k * 26, -93, k * 25.6, -88, k * 23.4, -84.5);
      q.bezierCurveTo(k * 22, -90, k * 20.5, -95, k * 17, -99);
      q.bezierCurveTo(k * 11, -101.5, k * 4, -104, k * -0.6, -108);
    }, { diep: 0.7 });
  }
  c.strokeStyle = "rgba(45, 26, 16, 0.35)";
  c.lineWidth = 1;
  c.beginPath();
  for (const k of [-1, 1]) {
    c.moveTo(k * 4, -110.6);
    c.bezierCurveTo(k * 13, -112, k * 21, -106, k * 22, -92);
    c.moveTo(k * 6, -106.8);
    c.quadraticCurveTo(k * 16, -105, k * 20, -96);
  }
  c.stroke();
  if (hoed) feesthoed(p, "#2f7d86", "#fbe6a8", 7, -112, 0.2);
  if (links) arm(p, jas, thuis ? "#5c1c2a" : "#c3beb0", [-27, -44], ...links);
  if (rechts) arm(p, jas, thuis ? "#5c1c2a" : "#c3beb0", [27, -44], ...rechts);
}

// Emma's haar: lang en honingblond, met een scheiding net naast het midden, veel slag en grote krullen.
const HAAR = { diep: "#7f5a35", basis: "#9d7244", licht: "#bd9059", glans: "#dcb27a" };

/** Losse plukken in een lichtere kleur: elke pluk is een kromme van vier punten. */
function plukken(p, kleur, dikte, lijst) {
  const { c } = p;
  c.strokeStyle = kleur;
  c.lineWidth = dikte;
  c.lineCap = "round";
  c.beginPath();
  for (const [x, y, ...rest] of lijst) {
    c.moveTo(x, y);
    c.bezierCurveTo(...rest);
  }
  c.stroke();
}

function haarAchter(p) {
  p.vorm(HAAR.diep, (q) => {
    q.moveTo(4, -119);
    q.bezierCurveTo(-24, -122, -32, -102, -33, -86);
    q.bezierCurveTo(-34, -74, -43, -66, -40, -52);
    q.bezierCurveTo(-38, -42, -46, -34, -38, -22);
    q.bezierCurveTo(-28, -18, -16, -30, 0, -32);
    q.bezierCurveTo(16, -30, 26, -24, 34, -32);
    q.bezierCurveTo(40, -42, 32, -50, 36, -62);
    q.bezierCurveTo(40, -74, 31, -80, 31, -92);
    q.bezierCurveTo(30, -108, 22, -119, 4, -119);
  });
}

function haarBoven(p) {
  // vanaf de scheiding in een boog naar buiten, om haar gezicht heen
  p.vorm(HAAR.basis, (q) => {
    q.moveTo(5, -119);
    q.bezierCurveTo(-20, -123, -32, -106, -31, -90);
    q.bezierCurveTo(-31, -82, -34, -76, -32, -70);
    q.bezierCurveTo(-25, -72, -20, -78, -19.4, -87);
    q.bezierCurveTo(-18, -97, -8, -103, 5, -112);
    q.closePath();
  }, { diep: 0.7 });
  p.vorm(HAAR.basis, (q) => {
    q.moveTo(4, -119);
    q.bezierCurveTo(22, -121, 31, -107, 30, -92);
    q.bezierCurveTo(30, -84, 33, -79, 31, -73);
    q.bezierCurveTo(24, -76, 20, -81, 19.4, -89);
    q.bezierCurveTo(18, -99, 12, -106, 4, -112);
    q.closePath();
  }, { diep: 0.7 });
  plukken(p, HAAR.licht, 2, [[3, -116.6, -14, -117, -25, -107, -27, -90], [2, -113.6, -10, -109, -21, -103, -23.6, -84], [6, -116.4, 18, -115, 26, -105, 26.4, -90]]);
  plukken(p, HAAR.glans, 1.1, [[0, -117.4, -14, -116, -24, -107, -25, -95], [3, -112, -8, -107, -19, -101, -22, -88], [8, -115, 17, -112, 22.6, -104, 23.6, -91]]);
}

function haarVoor(p) {
  // links valt alles over haar schouder, met krullen tot haar middel
  p.vorm(HAAR.basis, (q) => {
    q.moveTo(-20, -88);
    q.bezierCurveTo(-34, -84, -28, -74, -36, -66);
    q.bezierCurveTo(-44, -58, -33, -52, -40, -43);
    q.bezierCurveTo(-47, -34, -37, -30, -42, -22);
    q.bezierCurveTo(-39, -14, -32, -17, -30, -12);
    q.bezierCurveTo(-24, -12, -25, -19, -19, -21);
    q.bezierCurveTo(-11, -26, -17, -33, -13, -40);
    q.bezierCurveTo(-9, -48, -17, -53, -14, -61);
    q.bezierCurveTo(-12, -68, -19, -74, -19, -80);
    q.closePath();
  }, { diep: 0.9 });
  // rechts een dunnere lok
  p.vorm(HAAR.basis, (q) => {
    q.moveTo(20, -90);
    q.bezierCurveTo(33, -84, 27, -76, 33, -67);
    q.bezierCurveTo(39, -58, 30, -52, 35, -43);
    q.bezierCurveTo(37, -36, 30, -34, 29, -29);
    q.bezierCurveTo(23, -31, 26, -38, 22, -44);
    q.bezierCurveTo(18, -52, 25, -57, 22, -65);
    q.bezierCurveTo(19, -73, 21, -80, 19, -86);
    q.closePath();
  }, { diep: 0.7 });
  plukken(p, HAAR.licht, 2.4, [
    [-24, -84, -34, -74, -22, -66, -31, -56], [-31, -56, -38, -48, -27, -44, -34, -33], [-34, -33, -39, -26, -30, -23, -33, -16],
    [-18, -72, -22, -62, -14, -56, -20, -46], [-20, -46, -25, -38, -15, -34, -22, -25],
    [24, -84, 32, -74, 24, -66, 30, -56], [30, -56, 34, -48, 26, -44, 30, -34],
  ]);
  plukken(p, HAAR.glans, 1.1, [
    [-26, -80, -34, -70, -25, -63, -34, -53], [-36, -50, -40, -41, -31, -38, -37, -27], [-21, -66, -25, -57, -17, -52, -23, -41], [-24, -38, -28, -30, -20, -28, -26, -19],
    [27, -78, 33, -69, 27, -62, 32, -52],
  ]);
  // krulletjes onderaan
  const { c } = p;
  c.strokeStyle = HAAR.licht;
  c.lineWidth = 1.7;
  for (const [x, y, m, van] of [[-41, -20, 3.4, 0.4], [-31, -12.4, 3.2, 1.2], [-19, -20, 3, 5.4], [30, -29, 2.8, 1.8]]) {
    c.beginPath();
    c.arc(x, y, m, van, van + 4.2);
    c.stroke();
  }
}

/** Emma tot haar middel: rode coltrui, donkere broek met een riem, en haar haar los. */
export function tekenEmma(p, { hoed = false, links = [[-33, -24], [-19, -8]], rechts = [[33, -24], [19, -8]], lach = 1 } = {}) {
  const { c } = p;
  const trui = "#b5232b";
  const boord = "#98191f";
  haarAchter(p);
  // broek met riem
  p.blok("#34353b", -24, -8, 48, 14, { diep: 0.6 });
  p.blok("#15161a", -24.6, -8.6, 49.2, 4, { diep: 0.3 });
  p.blok("#dfe2e6", -4, -9.4, 8, 5.6, { diep: 0.3, rond: 1.2, rand: 0.6 });
  p.blok("#15161a", -2, -8, 4, 2.8, { diep: 0, rand: 0 });
  // wijde trui, aan de voorkant een stukje ingestopt
  const vorm = (q) => {
    q.moveTo(-29, -3);
    q.bezierCurveTo(-30, -18, -34, -44, -21, -54);
    q.quadraticCurveTo(0, -62, 21, -54);
    q.bezierCurveTo(34, -44, 30, -18, 29, -3);
    q.quadraticCurveTo(20, -1, 11, -6);
    q.quadraticCurveTo(1, -13, -8, -7);
    q.quadraticCurveTo(-18, -1, -29, -3);
  };
  p.vorm(trui, vorm);
  c.save();
  c.beginPath();
  vorm(c);
  c.clip();
  c.lineCap = "round";
  c.lineWidth = 0.8;
  for (const [kleur, dx] of [["rgba(255, 176, 160, 0.24)", 0], ["rgba(70, 4, 10, 0.28)", 1]]) {
    c.strokeStyle = kleur;
    c.beginPath();
    for (let y = -56; y < -8; y += 3.6)
      for (let x = -34; x < 34; x += 4.4) {
        c.moveTo(x + dx, y);
        c.lineTo(x + 1.5 + dx, y + 2.4);
        c.lineTo(x + 3 + dx, y);
      }
    c.stroke();
  }
  c.strokeStyle = "rgba(70, 4, 10, 0.5)";
  c.lineWidth = 0.9;
  c.beginPath();
  for (let x = -30; x < 31; x += 2.8) {
    c.moveTo(x, -9);
    c.lineTo(x, 0);
  }
  c.stroke();
  c.restore();
  // dikke col
  p.blok(HUID_DONKER, -6.5, -72, 13, 12, { diep: 0, rond: 5 });
  const col = (q) => q.roundRect(-14.5, -68, 29, 14.5, 6.5);
  p.vorm("#c12a32", col, { diep: 0.9 });
  c.save();
  c.beginPath();
  col(c);
  c.clip();
  c.strokeStyle = "rgba(70, 4, 10, 0.45)";
  c.lineWidth = 0.9;
  c.beginPath();
  for (let x = -14; x < 15; x += 2.7) {
    c.moveTo(x, -69);
    c.quadraticCurveTo(x * 1.12, -61, x, -53);
  }
  c.stroke();
  c.restore();
  // hoofd
  const hoofd = (q) => {
    q.moveTo(-18, -98);
    q.bezierCurveTo(-19.5, -80, -12, -67, 0, -66.4);
    q.bezierCurveTo(12, -67, 19.5, -80, 18, -98);
    q.bezierCurveTo(15, -114, -15, -114, -18, -98);
  };
  p.vorm("#f3ccae", hoofd);
  gezicht(p, { lach, wimpers: true, lippen: "#c65a5c", ogen: "#38424f" });
  p.lijn("#7a5538", 2, [[-13, -98], [-8.4, -100], [-4, -98.6]]);
  p.lijn("#7a5538", 2, [[13, -98], [8.4, -100], [4, -98.6]]);
  haarBoven(p);
  // dun oorbelletje
  for (const k of [-1, 1]) {
    p.lijn("#d9dbe0", 0.9, [[k * 18.2, -84], [k * 18.4, -75]]);
    p.bol("#e8eaee", k * 18.4, -73.8, 1.6, { diep: 0.2, rand: 0.6 });
  }
  if (hoed) feesthoed(p, "#e9809f", "#fff3cf", -8, -112, -0.2);
  if (links) arm(p, trui, boord, [-24, -44], ...links, 15);
  if (rechts) arm(p, trui, boord, [24, -44], ...rechts, 15);
  haarVoor(p);
}

/** De kip van "Ei van de week", tot haar middel, met een feesthoedje op. */
export function tekenKip(p, { hoed = true } = {}) {
  const { c } = p;
  const [veer, veer2, veer3] = ["#fbf3e0", "#eddfc0", "#d9c39a"];
  // staart
  for (const [x, y, d, kl] of [[-46, -52, -0.75, veer3], [-40, -62, -0.45, veer2], [-30, -66, -0.18, veer3]]) {
    c.save();
    c.translate(x, y);
    c.rotate(d);
    p.vorm(kl, (q) => q.ellipse(0, 0, 9, 27, 0, 0, 7), { diep: 0.7 });
    c.restore();
  }
  p.vorm(veer, (q) => {
    q.moveTo(-42, 6);
    q.bezierCurveTo(-54, -24, -44, -52, -14, -54);
    q.bezierCurveTo(-4, -56, -4, -70, 2, -84);
    q.lineTo(32, -80);
    q.bezierCurveTo(34, -60, 44, -44, 40, -20);
    q.quadraticCurveTo(38, -4, 34, 6);
    q.closePath();
  });
  p.vorm(veer2, (q) => {
    q.moveTo(-34, -34);
    q.bezierCurveTo(-14, -48, 12, -40, 16, -24);
    q.bezierCurveTo(12, -8, -12, -4, -28, -14);
    q.closePath();
  }, { diep: 0.7 });
  c.strokeStyle = "rgba(150, 120, 70, 0.4)";
  c.lineWidth = 1.4;
  c.beginPath();
  for (const [x, y] of [[-20, -30], [-6, -28], [-14, -18], [2, -16], [22, -34], [28, -22]]) {
    c.moveTo(x - 5, y);
    c.quadraticCurveTo(x, y + 6, x + 5, y);
  }
  c.stroke();
  // kop
  p.vorm("#d8452f", (q) => {
    q.moveTo(4, -104);
    q.bezierCurveTo(-2, -120, 10, -122, 13, -111);
    q.bezierCurveTo(13, -125, 27, -125, 25, -110);
    q.bezierCurveTo(32, -120, 40, -112, 32, -102);
    q.closePath();
  }, { diep: 0.6 });
  p.bol(veer, 18, -90, 20);
  p.vorm("#e9a23b", (q) => {
    q.moveTo(36, -94);
    q.lineTo(51, -87);
    q.lineTo(36, -82);
    q.closePath();
  }, { diep: 0.6 });
  p.vorm("#d8452f", (q) => q.ellipse(35, -75, 4, 7.4, 0.1, 0, 7), { diep: 0.5 });
  c.fillStyle = BLOS;
  c.beginPath();
  c.ellipse(21, -82, 5, 3.2, 0, 0, 7);
  c.fill();
  c.fillStyle = "#2c2a33";
  c.beginPath();
  c.arc(27, -92, 3, 0, 7);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(28, -93, 1.1, 0, 7);
  c.fill();
  if (hoed) feesthoed(p, "#6a8ddb", "#fff3cf", 11, -107, -0.24);
}

/** Een poppetje op een eigen vel. */
export const popVel = (wie, opties, res = 3) =>
  maakVel(120, 160, (p, c) => {
    c.translate(60, 0);
    (wie === "emma" ? tekenEmma : tekenJochem)(p, opties);
  }, { res, onder: 14 });
