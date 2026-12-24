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

function regenjas(p, rand) {
  const { c } = p;
  // trui met col
  p.veel("#f6efe0", [[-11, -55], [11, -55], [0, -26]], { diep: 0.3 });
  p.blok(HUID_DONKER, -6.5, -72, 13, 19, { diep: 0, rond: 5 });
  p.vorm("#f6efe0", (q) => q.roundRect(-9.5, -61, 19, 9, 4), { diep: 0.4 });
  // revers
  p.veel(rand, [[-20, -54], [-9, -57], [-2, -28], [-13, -36], [-17, -33], [-21, -42]], { diep: 0.7 });
  p.veel(rand, [[20, -54], [9, -57], [2, -28], [13, -36], [17, -33], [21, -42]], { diep: 0.7 });
  // ceintuur en knopen
  p.blok(rand, -27.5, -15, 55, 7.5, { diep: 0.4 });
  p.blok("#4a3626", -6, -16.4, 12, 10, { diep: 0.3, rond: 2 });
  p.blok(rand, -3.4, -13.8, 6.8, 4.8, { diep: 0 });
  c.fillStyle = "#3c2c22";
  for (const [x, y] of [[-6, -22], [7, -22], [-6, -2], [7, -2]]) {
    c.beginPath();
    c.arc(x, y, 1.9, 0, 7);
    c.fill();
  }
}

/** Een schort met blauwe takjes over haar trui. */
function schort(p) {
  const { c } = p;
  p.blok(HUID_DONKER, -6.5, -72, 13, 19, { diep: 0, rond: 5 });
  p.vorm("#34353f", (q) => q.roundRect(-10, -61, 20, 9, 4), { diep: 0.4 });
  const vorm = (q) => {
    q.moveTo(-12, -44);
    q.lineTo(12, -44);
    q.quadraticCurveTo(14, -30, 24, -24);
    q.lineTo(26, 6);
    q.lineTo(-26, 6);
    q.lineTo(-24, -24);
    q.quadraticCurveTo(-14, -30, -12, -44);
  };
  p.lijn("#f3ead8", 3, [[-11, -44], [-9, -56]]);
  p.lijn("#f3ead8", 3, [[11, -44], [9, -56]]);
  p.vorm("#f6efe0", vorm, { diep: 0.7 });
  c.save();
  c.beginPath();
  vorm(c);
  c.clip();
  for (let i = 0; i < 17; i++) {
    const [x, y] = [-22 + ((i * 13) % 46), -40 + ((i * 17) % 46)];
    c.strokeStyle = "#7f9a6b";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(x - 3, y + 3);
    c.lineTo(x + 3, y - 3);
    c.stroke();
    c.fillStyle = "#4a62a8";
    for (const [a, b] of [[3, -3], [0, -2.6], [2.6, 0.4]]) {
      c.beginPath();
      c.arc(x + a, y + b, 1.5, 0, 7);
      c.fill();
    }
  }
  c.restore();
}

/** Emma tot haar middel. */
export function tekenEmma(p, { hoed = false, links = [[-32, -24], [-19, -4]], rechts = [[32, -24], [19, -4]], lach = 1, thuis = false } = {}) {
  const { c } = p;
  const jas = thuis ? "#2b2c36" : "#d9bd92"; // thuis een zwarte trui en haar schort
  const rand = thuis ? "#3a3b47" : "#c4a477";
  const haar = "#6b4630";
  const lok = "#80573c";
  // lang golvend haar achter
  p.vorm("#583826", (q) => {
    q.moveTo(-20, -104);
    q.bezierCurveTo(-32, -92, -25, -80, -31, -68);
    q.bezierCurveTo(-37, -56, -29, -48, -33, -36);
    q.bezierCurveTo(-24, -28, -14, -34, 0, -34);
    q.bezierCurveTo(14, -34, 24, -28, 33, -36);
    q.bezierCurveTo(29, -48, 37, -56, 31, -68);
    q.bezierCurveTo(25, -80, 32, -92, 20, -104);
    q.closePath();
  });
  // trenchcoat
  p.vorm(jas, (q) => {
    q.moveTo(-28, 6);
    q.bezierCurveTo(-24, -14, -32, -44, -20, -54);
    q.quadraticCurveTo(0, -62, 20, -54);
    q.bezierCurveTo(32, -44, 24, -14, 28, 6);
    q.closePath();
  });
  if (thuis) schort(p);
  else regenjas(p, rand);
  // hoofd
  const hoofd = (q) => {
    q.moveTo(-18, -98);
    q.bezierCurveTo(-19.5, -80, -12, -67, 0, -66.4);
    q.bezierCurveTo(12, -67, 19.5, -80, 18, -98);
    q.bezierCurveTo(15, -114, -15, -114, -18, -98);
  };
  p.vorm("#f3ccae", hoofd);
  gezicht(p, { lach, wimpers: true, lippen: "#c65a5c" });
  p.lijn(haar, 1.8, [[-12.4, -99], [-8, -101], [-4, -99.6]]);
  p.lijn(haar, 1.8, [[12.4, -99], [8, -101], [4, -99.6]]);
  // grote roze bril met gouden rand
  c.lineWidth = 1.6;
  for (const k of [-1, 1]) {
    c.beginPath();
    c.moveTo(k * 2, -96);
    c.quadraticCurveTo(k * 10, -100, k * 17.6, -96.4);
    c.quadraticCurveTo(k * 18.8, -86, k * 13, -83);
    c.quadraticCurveTo(k * 5, -81.6, k * 2.6, -87.4);
    c.closePath();
    c.fillStyle = "rgba(232, 120, 124, 0.42)";
    c.fill();
    c.strokeStyle = "#c99a3f";
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.6)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(k * 10 - 4, -95);
    c.lineTo(k * 10 - 6.4, -90.6);
    c.stroke();
    c.lineWidth = 1.6;
  }
  c.strokeStyle = "#c99a3f";
  c.beginPath();
  c.moveTo(-2, -94.4);
  c.quadraticCurveTo(0, -96, 2, -94.4);
  c.stroke();
  // haar voor: strak uit het gezicht, lokken langs de wangen
  p.vorm(haar, (q) => {
    q.moveTo(-20, -90);
    q.bezierCurveTo(-26, -118, 26, -118, 20, -90);
    q.bezierCurveTo(18, -102, 12, -108, 0, -108.4);
    q.bezierCurveTo(-12, -108, -18, -102, -20, -90);
  }, { diep: 0.6 });
  for (const k of [-1, 1]) {
    p.vorm(lok, (q) => {
      q.moveTo(k * 17, -103);
      q.bezierCurveTo(k * 27, -94, k * 20, -84, k * 25, -72);
      q.bezierCurveTo(k * 31, -60, k * 22, -52, k * 27, -40);
      q.bezierCurveTo(k * 18, -41, k * 16, -52, k * 19, -62);
      q.bezierCurveTo(k * 21, -72, k * 15, -78, k * 18.4, -90);
      q.closePath();
    }, { diep: 0.6 });
  }
  // gouden oorringen
  c.strokeStyle = "#e0b04a";
  c.lineWidth = 1.9;
  for (const k of [-1, 1]) {
    c.beginPath();
    c.arc(k * 19.4, -76, 4.6, 0, 7);
    c.stroke();
  }
  // haarband van bolletjes
  for (let i = 0; i <= 8; i++) {
    const h = Math.PI * (1.12 + (i / 8) * 0.76);
    p.bol(i % 2 ? "#f3b99a" : "#f0ab8a", Math.cos(h) * 21.5, -97 + Math.sin(h) * 17.6, 5.2, { diep: 0.5 });
  }
  if (hoed) feesthoed(p, "#e9809f", "#fff3cf", -8, -116, -0.2);
  if (links) arm(p, jas, rand, [-23, -44], ...links, 14);
  if (rechts) arm(p, jas, rand, [23, -44], ...rechts, 14);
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
