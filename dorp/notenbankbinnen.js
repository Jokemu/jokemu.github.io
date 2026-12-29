// De Notenbank van binnen: de zaal achter de balie, de kast die voor de kluis staat, de kluisdeur, en de muur met kluisjes.
// Alles van papier en één keer getekend, in gewone pixels met (0, 0) linksboven. notenbank.js zegt hoe groot.

import { doorzichtig, maakVel, toeval, zetVel } from "./papier.js?v=3";
import { NOTEN, eekhoorn, eekhoornogen, eikel } from "./notenbankgebouw.js?v=1";

const GOUD = "#d9a53a";
const GOUD_DIEP = "#a8761f";
const LIJST = "#efe6d0";
const PLAT = { diep: 0, rand: 0 };

/** Een vel van precies B bij H, met linksboven (0, 0). */
function vlak(B, H, dpr, teken) {
  const vel = maakVel(B, H, (p) => { p.c.save(); p.c.translate(0, -H); teken(p, p.c); p.c.restore(); }, { onder: 1, res: dpr, korrel: 0.9 });
  const doek = document.createElement("canvas");
  doek.width = Math.round(B * dpr);
  doek.height = Math.round(H * dpr);
  const c = doek.getContext("2d");
  c.scale(dpr, dpr);
  zetVel(c, vel, vel.basis, 0, H);
  return doek;
}
const gloed = (c, x, y, r, kleur, kracht) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, doorzichtig(kleur, kracht)); g.addColorStop(1, doorzichtig(kleur, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const verloop = (c, x, y, b, h, van, naar) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, van); g.addColorStop(1, naar); c.fillStyle = g; c.fillRect(x, y, b, h); };

/** Een verzonken paneel in hout of verf: een randje schaduw boven en links, een randje licht onder en rechts. */
function paneel(p, x, y, b, h, kleur, { rond = 2 } = {}) {
  const { c } = p;
  p.blok(kleur, x, y, b, h, { rond, ...PLAT });
  c.lineWidth = 2;
  c.strokeStyle = "rgba(10, 12, 10, 0.34)"; c.beginPath(); c.moveTo(x + 1, y + h - 1); c.lineTo(x + 1, y + 1); c.lineTo(x + b - 1, y + 1); c.stroke();
  c.strokeStyle = "rgba(255, 255, 255, 0.2)"; c.beginPath(); c.moveTo(x + 1, y + h - 1); c.lineTo(x + b - 1, y + h - 1); c.lineTo(x + b - 1, y + 1); c.stroke();
}

// ---------------------------------------------------------------------------
// De zaal
// ---------------------------------------------------------------------------

/** Vijf lijstjes voor aan de muur. Elk ongeveer 36 bij 46, met (x, y) linksboven. */
const WERKJES = [
  (p, x, y) => { ovaal(p, x + 18, y + 23, 18, 23, "#8aa596"); p.c.save(); p.c.beginPath(); p.c.ellipse(x + 18, y + 23, 13.6, 18.6, 0, 0, 7); p.c.clip(); p.c.translate(x + 16, y + 43); p.c.scale(0.86, 0.86); eekhoorn(p, 0, 0); eekhoornogen(p.c, 0, 0, { dicht: true }); p.c.restore(); },
  (p, x, y) => { lijst(p, x, y + 3, 34, 40, "#f6f0df"); eikel(p, x + 17, y + 22, 2, { diep: 0.4 }); p.c.fillStyle = "rgba(70, 60, 40, 0.5)"; p.c.fillRect(x + 11, y + 35, 12, 1); },
  (p, x, y) => { klok(p, x + 19, y + 23, 19); },
  (p, x, y) => { lijst(p, x, y + 3, 34, 40, "#f6f0df"); p.c.save(); p.c.translate(x + 17, y + 21); p.c.scale(1.4, 1.4); NOTEN.walnoot(p); p.c.restore(); p.c.fillStyle = "rgba(70, 60, 40, 0.5)"; p.c.fillRect(x + 11, y + 35, 12, 1); },
  (p, x, y) => { ovaal(p, x + 18, y + 23, 18, 23, "#b49a78"); p.c.save(); p.c.beginPath(); p.c.ellipse(x + 18, y + 23, 13.6, 18.6, 0, 0, 7); p.c.clip(); p.c.translate(x + 20, y + 43); p.c.scale(-0.86, 0.86); eekhoorn(p, 0, 0); eekhoornogen(p.c, 0, 0); p.c.restore(); },
];
function lijst(p, x, y, b, h, vel) { p.blok(GOUD, x, y, b, h, { rond: 1.5, diep: 1.5 }); p.blok(GOUD_DIEP, x + 3, y + 3, b - 6, h - 6, { rond: 1, ...PLAT }); p.blok(vel, x + 4.4, y + 4.4, b - 8.8, h - 8.8, { rond: 0.6, ...PLAT }); }
function ovaal(p, x, y, rx, ry, vel) { const e = (m) => (c) => c.ellipse(x, y, rx - m, ry - m, 0, 0, 7); p.vorm(GOUD, e(0), { diep: 1.5 }); p.vorm(GOUD_DIEP, e(3), PLAT); p.vorm(vel, e(4.4), PLAT); }
function klok(p, x, y, r) {
  p.bol("#6b4529", x, y, r, { diep: 1.5 }); p.bol(GOUD, x, y, r - 2.6, { diep: 0.4 }); p.bol("#fbf6e8", x, y, r - 4.6, PLAT);
  for (let i = 0; i < 12; i++) { const [s, k] = [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)]; p.lijn("#2f3d36", i % 3 ? 0.7 : 1.5, [[x + s * (r - 8), y - k * (r - 8)], [x + s * (r - 6), y - k * (r - 6)]]); }
  const nu = new Date();
  const wijs = (deel, lang, dik) => p.lijn("#23262f", dik, [[x, y], [x + Math.sin(deel * 2 * Math.PI) * lang, y - Math.cos(deel * 2 * Math.PI) * lang]]);
  wijs(((nu.getHours() % 12) + nu.getMinutes() / 60) / 12, r * 0.38, 1.9);
  wijs(nu.getMinutes() / 60, r * 0.58, 1.3);
  p.bol(GOUD_DIEP, x, y, 1.6, PLAT);
}

/**
 * De muur, de nis achter de directeur en de balie. `x` is zijn midden, `maat` zijn schaal, `balie` hoe hoog de balie is,
 * `veilig` de ruimte bovenin die onder de camera van de telefoon valt, `vrij` waar er lijstjes mogen hangen.
 */
export function zaal(B, H, { dpr, donker, x, maat, balie, veilig, vrij }) {
  return vlak(B, H, dpr, (p, c) => {
    const G = H - balie;
    p.blok("#3f6d5e", -9, -9, B + 18, H + 18, PLAT);
    // Behang met eikels
    for (let r = 0, y = veilig + 30; y < G; y += 23, r++) for (let bx = (r % 2) * 16 - 4; bx < B + 10; bx += 32) eikel(p, bx, y, 1.15, { ...PLAT, noot: "#4b7b6b", dop: "#4b7b6b" });
    verloop(c, 0, G - 70, B, 70, "rgba(10, 24, 20, 0)", "rgba(10, 24, 20, 0.34)");

    // De nis, met stralen: hij vindt zichzelf nogal wat
    const [nx, nb, top] = [x + 6 * maat, 25 * maat, veilig + 25];
    const boog = (m) => (q) => { q.moveTo(nx - nb - m, G + 6); q.lineTo(nx - nb - m, top + nb * 0.72); q.bezierCurveTo(nx - nb - m, top - m, nx - nb * 0.5, top - m, nx, top - m); q.bezierCurveTo(nx + nb * 0.5, top - m, nx + nb + m, top - m, nx + nb + m, top + nb * 0.72); q.lineTo(nx + nb + m, G + 6); q.closePath(); };
    p.vorm(LIJST, boog(9), { diep: 2.4 });
    p.vorm(GOUD, boog(3), { diep: 0.6 });
    p.vorm("#24433a", boog(0), PLAT);
    c.save(); c.beginPath(); boog(0)(c); c.clip();
    c.fillStyle = "rgba(233, 199, 122, 0.12)";
    for (let i = 0; i < 26; i += 2) { const h = (g) => [nx + Math.cos((g / 26) * 2 * Math.PI) * 400, G - 70 + Math.sin((g / 26) * 2 * Math.PI) * 400]; c.beginPath(); c.moveTo(nx, G - 70); c.lineTo(...h(i)); c.lineTo(...h(i + 1)); c.closePath(); c.fill(); }
    gloed(c, nx, G - 90, 150, "#ffdc96", 0.34);
    c.lineWidth = 12; c.strokeStyle = "rgba(6, 16, 12, 0.3)"; c.beginPath(); boog(4)(c); c.stroke();
    c.restore();
    // Sluitsteen
    p.veel(LIJST, [[nx - 9, top - 15], [nx + 9, top - 15], [nx + 6, top + 6], [nx - 6, top + 6]], { diep: 1 });
    c.save(); c.translate(nx, top - 5); eikel(p, 0, 0, 1.1, { diep: 0.3, noot: GOUD, dop: GOUD_DIEP }); c.restore();

    // Lijstjes, zoveel als er passen
    const ruimte = vrij[1] - vrij[0];
    const n = Math.min(WERKJES.length, Math.max(0, Math.floor((ruimte + 14) / 50)));
    const stap = Math.min(76, (ruimte - 36) / Math.max(1, n - 1));
    for (let i = 0; i < n; i++) WERKJES[i](p, vrij[0] + (n === 1 ? (ruimte - 36) / 2 : i * stap), veilig + 19);

    // Zuilen aan de zijkanten, en de kroonlijst
    for (const zx of B > 620 ? [-6, B - 20] : [B - 9]) {
      p.blok(LIJST, zx, veilig, 26, G - veilig + 8, { diep: 1.8 });
      c.fillStyle = "rgba(90, 70, 40, 0.18)"; for (const d of [5, 11, 17]) c.fillRect(zx + d, veilig + 22, 2, G - veilig);
    }
    p.blok(LIJST, -12, -12, B + 24, veilig + 20, { diep: 2.2 });
    p.blok("#ddd0b2", -12, veilig + 1, B + 24, 3, PLAT);
    for (let tx = 4; tx < B; tx += 13) p.blok("#dccfb0", tx, veilig + 5, 7, 5, { diep: 0.5 });
    p.blok(GOUD, -12, veilig + 12, B + 24, 2.4, { diep: 0.7 });

    // Lampenlicht op de muur
    if (donker) { c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(8, 14, 28, 0.42)"; c.fillRect(-9, -9, B + 18, H + 18); c.globalCompositeOperation = "source-over"; gloed(c, nx, G - 84, 150, "#ffcf7a", 0.3); }

    // De balie: marmer met een koperen lijst, en houten panelen eronder
    const hout = donker ? "#5a3a24" : "#80532f";
    p.blok(hout, -12, G + 8, B + 24, balie + 6, { diep: 0 });
    const vakken = Math.max(3, Math.round(B / 130));
    for (let i = 0; i < vakken; i++) paneel(p, (i * B) / vakken + 8, G + 21, B / vakken - 16, balie - 28, donker ? "#4c301d" : "#6f4627");
    p.blok(GOUD, -12, G + 12, B + 24, 4, { diep: 1 });
    p.blok(donker ? "#cfcabf" : "#f5f1e8", -12, G - 2, B + 24, 15, { rond: 5, diep: 2 });
    const r = toeval("marmer");
    c.save(); c.beginPath(); c.rect(-12, G - 2, B + 24, 15); c.clip();
    for (let mx = -20; mx < B; mx += 26 + r() * 46) { c.strokeStyle = `rgba(105, 115, 118, ${0.16 + r() * 0.26})`; c.lineWidth = 0.6 + r() * 1.7; c.beginPath(); c.moveTo(mx, G - 4); c.bezierCurveTo(mx + 12 + r() * 12, G + 2, mx + 4, G + 6, mx + 24 + r() * 26, G + 15); c.stroke(); }
    c.fillStyle = "rgba(255, 255, 255, 0.55)"; c.fillRect(-12, G - 1, B + 24, 2.4);
    c.fillStyle = "rgba(80, 80, 90, 0.16)"; c.fillRect(-12, G + 9, B + 24, 4);
    c.restore();
    c.fillStyle = "rgba(40, 36, 40, 0.24)"; c.beginPath(); c.ellipse(x + 3 * maat, G + 2.6, 17 * maat, 3.4, 0, 0, 7); c.fill();

    // Een bel, en een schaaltje eikels
    const bx = B - (B > 620 ? 150 : 44);
    p.vorm("#2b2f38", (q) => q.ellipse(bx, G + 3, 17, 4.4, 0, 0, 7), { diep: 1 });
    p.vorm(GOUD, (q) => { q.moveTo(bx - 14, G + 1); q.bezierCurveTo(bx - 14, G - 20, bx + 14, G - 20, bx + 14, G + 1); q.closePath(); }, { diep: 0.8, rand: 0.6 });
    p.blok(GOUD_DIEP, bx - 1.6, G - 19, 3.2, 5, PLAT); p.bol(GOUD, bx, G - 20, 3, { diep: 0.6 });
    c.strokeStyle = "rgba(255, 246, 214, 0.8)"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.arc(bx, G + 1, 10, Math.PI * 1.13, Math.PI * 1.36); c.stroke();
    const sx = bx - 58;
    for (const [ex, ey] of [[-9, -5], [0, -6], [9, -5], [-4.6, -13], [4.8, -13]]) { c.save(); c.translate(sx + ex, G + ey); c.rotate(ex * 0.07 + 2.9); eikel(p, 0, 0, 1.75, { diep: 0.7 }); c.restore(); }
    p.vorm("#7f98a8", (q) => { q.moveTo(sx - 21, G - 6); q.lineTo(sx + 21, G - 6); q.quadraticCurveTo(sx + 17, G + 5, sx + 7, G + 5); q.lineTo(sx - 7, G + 5); q.quadraticCurveTo(sx - 17, G + 5, sx - 21, G - 6); }, { diep: 1 });
    if (B > 620) bureaulamp(p, c, B - 78, G + 2);
  });
}
function bureaulamp(p, c, x, y) {
  gloed(c, x, y - 50, 120, "#ffe2a0", 0.4);
  p.vorm(GOUD_DIEP, (q) => q.ellipse(x, y, 20, 5, 0, 0, 7), { diep: 1.2 });
  p.blok(GOUD, x - 2.4, y - 62, 4.8, 61, { rond: 2, diep: 0.8 });
  p.vorm("#1f6b4c", (q) => { q.moveTo(x - 38, y - 58); q.quadraticCurveTo(x - 34, y - 84, x - 18, y - 84); q.lineTo(x + 18, y - 84); q.quadraticCurveTo(x + 34, y - 84, x + 38, y - 58); q.closePath(); }, { diep: 1.6, rand: 0.5 });
  p.blok("#fff2c4", x - 34, y - 59, 68, 4, { rond: 2, ...PLAT });
}

// ---------------------------------------------------------------------------
// De kast
// ---------------------------------------------------------------------------

/** `vakken` zijn de plekken van de potten, `planken` het vak waar ze samen in staan: elk { x, y, b, h }. */
export function kast(B, H, { dpr, donker, vakken, planken }) {
  return vlak(B, H, dpr, (p, c) => {
    const [hout, licht, diep] = donker ? ["#6a4529", "#835836", "#4a2f1c"] : ["#96643c", "#b47d4d", "#6d4527"];
    const { x, y, b, h } = planken;
    const [links, rechts, onder] = [x, x + b, y + h];
    const r = toeval("nerf");
    p.blok(hout, -9, -9, B + 18, H + 18, PLAT);
    const nerf = (x0, y0, b0, h0, staand) => { c.save(); c.beginPath(); c.rect(x0, y0, b0, h0); c.clip(); for (let i = 0; i < (staand ? b0 : h0) / 3.4; i++) { const q = r() * (staand ? b0 : h0); c.strokeStyle = `rgba(${r() < 0.6 ? "52, 28, 10" : "255, 220, 170"}, ${0.05 + r() * 0.1})`; c.lineWidth = 0.5 + r() * 1.6; c.beginPath(); if (staand) { c.moveTo(x0 + q, y0); c.bezierCurveTo(x0 + q + r() * 5, y0 + h0 * 0.3, x0 + q - r() * 5, y0 + h0 * 0.7, x0 + q + r() * 3, y0 + h0); } else { c.moveTo(x0, y0 + q); c.bezierCurveTo(x0 + b0 * 0.3, y0 + q + r() * 5, x0 + b0 * 0.7, y0 + q - r() * 5, x0 + b0, y0 + q + r() * 3); } c.stroke(); } c.restore(); };

    // Achterwand van losse planken, met licht van boven in elk vak
    p.blok(diep, links - 3, y - 3, b + 6, h + 6, PLAT);
    c.fillStyle = "rgba(20, 8, 0, 0.3)"; c.fillRect(links - 3, y - 3, b + 6, h + 6);
    for (let q = links + 22; q < rechts; q += 26) { c.fillStyle = "rgba(0, 0, 0, 0.3)"; c.fillRect(q, y, 1.4, h); c.fillStyle = "rgba(255, 220, 170, 0.07)"; c.fillRect(q + 1.4, y, 1, h); }
    nerf(links, y, b, h, true);
    for (const w of vakken) {
      c.save(); c.beginPath(); c.rect(w.x, w.y, w.b, w.h); c.clip();
      const g = c.createRadialGradient(w.x + w.b / 2, w.y - 10, 6, w.x + w.b / 2, w.y + 10, w.b * 0.66); g.addColorStop(0, "rgba(255, 206, 120, 0.62)"); g.addColorStop(0.5, "rgba(255, 190, 100, 0.22)"); g.addColorStop(1, "rgba(255, 190, 100, 0)");
      c.fillStyle = g; c.fillRect(w.x, w.y, w.b, w.h);
      c.fillStyle = "rgba(10, 4, 0, 0.4)"; c.beginPath(); c.ellipse(w.x + w.b / 2, w.y + w.h - 13, Math.min(56, w.b * 0.42), 6, 0, 0, 7); c.fill();
      c.restore();
    }
    // Tussenschotten en planken
    const rijen = [...new Set(vakken.map((w) => Math.round(w.y + w.h)))];
    const kolommen = [...new Set(vakken.map((w) => Math.round(w.x)))].slice(1);
    for (const q of kolommen) { p.blok(hout, q - 4, y - 4, 8, h + 4, { rond: 1, diep: 1.8 }); c.fillStyle = "rgba(255, 220, 170, 0.16)"; c.fillRect(q - 3, y, 1.6, h); }
    for (const q of rijen) {
      p.blok(licht, links - 6, q - 12, b + 12, 12, { rond: 1.5, diep: 2.6 });
      nerf(links, q - 12, b, 12, false);
      c.fillStyle = "rgba(255, 235, 200, 0.34)"; c.fillRect(links - 6, q - 12, b + 12, 1.6);
      c.fillStyle = "rgba(40, 18, 4, 0.3)"; c.fillRect(links - 6, q - 3, b + 12, 3);
    }
    for (const q of rijen.slice(0, -1)) verloop(c, links, q, b, 16, "rgba(10, 4, 0, 0.42)", "rgba(10, 4, 0, 0)");
    verloop(c, links, y, b, 14, "rgba(10, 4, 0, 0.34)", "rgba(10, 4, 0, 0)");
    for (const w of vakken) { p.blok("#fff0c0", w.x + w.b / 2 - 13, w.y - 1, 26, 3, { rond: 1.5, ...PLAT }); }

    // De kast zelf: stijlen, zijdeuren als er ruimte is, een lade en de kroon
    for (const [sx, sb] of [[-9, links + 7], [rechts + 2, B - rechts + 7]]) {
      p.blok(hout, sx, -9, sb, H + 18, { diep: 2.8 });
      nerf(sx, 0, sb, H, true);
      if (sb > 60) {
        const [dx, db] = [sx < 0 ? 12 : rechts + 14, sb - 28];
        for (const [dy, dh] of [[y + 4, h * 0.56], [y + h * 0.56 + 18, h * 0.44 - 22]]) { p.blok(licht, dx, dy, db, dh, { rond: 2, diep: 1.4 }); nerf(dx, dy, db, dh, true); paneel(p, dx + 11, dy + 11, db - 22, dh - 22, hout); }
        p.bol(GOUD, sx < 0 ? dx + db - 5.5 : dx + 5.5, y + h * 0.3, 3.4, { diep: 0.8 });
      } else { c.fillStyle = "rgba(255, 220, 170, 0.22)"; c.fillRect(sx < 0 ? links - 5 : rechts + 3.6, 0, 1.4, H); }
    }
    p.blok(hout, -9, onder, B + 18, H - onder + 9, { diep: 2.2 });
    nerf(0, onder, B, H - onder, false);
    const lade = H - onder - 22;
    if (lade > 26) {
      p.blok(licht, 14, onder + 9, B - 28, lade, { rond: 2, diep: 1.4 }); nerf(14, onder + 9, B - 28, lade, false);
      paneel(p, 23, onder + 17, B - 46, lade - 16, hout);
      for (const gx of [B * 0.13, B * 0.87]) { p.vorm(GOUD_DIEP, (q) => q.ellipse(gx, onder + 9 + lade / 2 - 3, 11, 3, 0, 0, 7), { diep: 0.4 }); p.vorm(GOUD, (q) => { q.moveTo(gx - 11, onder + 6 + lade / 2); q.quadraticCurveTo(gx, onder + 24 + lade / 2, gx + 11, onder + 6 + lade / 2); q.closePath(); }, { diep: 1, rand: 0.5 }); }
    }
    p.blok(licht, -9, -9, B + 18, 19, { diep: 2.4 }); nerf(0, 0, B, 10, false);
    c.fillStyle = "rgba(255, 235, 200, 0.3)"; c.fillRect(0, 7.4, B, 1.2);
    p.blok(diep, -9, 10, B + 18, 4, PLAT);
    for (let q = 3; q < B; q += 11) p.blok(licht, q, 10, 6, 5, { diep: 0.5 });
  });
}

// ---------------------------------------------------------------------------
// De kluis
// ---------------------------------------------------------------------------

/** Een muur vol kluisjes, die zich herhaalt. Geeft een doek van 480 bij 384 terug. */
export function kluisjes(dpr, donker) {
  return vlak(480, 384, dpr, (p, c) => {
    const [muur, deur] = donker ? ["#16241f", "#22352e"] : ["#33493f", "#4a6358"];
    const r = toeval("kluisjes");
    p.blok(muur, -9, -9, 498, 402, PLAT);
    for (let i = 0; i < 48; i++) {
      const [x, y] = [(i % 6) * 80 + 3, Math.floor(i / 6) * 48 + 3];
      p.blok(deur, x, y, 74, 42, { rond: 2.5, diep: 0.9, rand: 0.16 });
      c.fillStyle = `rgba(${r() < 0.5 ? "255, 255, 255" : "0, 0, 0"}, ${r() * 0.06})`; c.fillRect(x, y, 74, 42);
      c.strokeStyle = "rgba(0, 0, 0, 0.2)"; c.lineWidth = 1; c.beginPath(); c.roundRect(x + 4.5, y + 4.5, 65, 33, 1.5); c.stroke();
      c.globalAlpha = donker ? 0.5 : 0.72;
      p.blok(GOUD, x + 27, y + 9, 20, 9, { rond: 1.5, diep: 0.3 });
      p.tekst(String(i + 101), x + 37, y + 16.4, { maat: 7.6, kleur: "#3a2a10", dik: 700 });
      p.bol(GOUD, x + 37, y + 28, 4.2, { diep: 0.3 });
      c.globalAlpha = 1;
      c.fillStyle = "#1a1410"; c.beginPath(); c.arc(x + 37, y + 27, 1.3, 0, 7); c.fill(); c.fillRect(x + 36.4, y + 27, 1.2, 3.6);
    }
  });
}

/** De ronde kluisdeur in twee delen, zodat het wiel kan draaien. Allebei 300 bij 300, met het midden in het midden. */
export function kluisdeur(dpr) {
  const [M, N] = [150, 24];
  const deur = vlak(300, 300, dpr, (p, c) => {
    p.bol("#56656a", M, M, 138, { diep: 3 });
    p.bol("#9fabaf", M, M, 130, { diep: 1.4, rand: 0.6 });
    p.bol("#7f8d92", M, M, 112, { diep: 0, rand: 0 });
    p.bol("#b4bfc1", M, M, 108, { diep: 1.6, rand: 0.6 });
    c.save(); c.beginPath(); c.arc(M, M, 108, 0, 7); c.clip();
    const r = toeval("staal");
    for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${r() < 0.5 ? "255, 255, 255" : "50, 64, 70"}, ${0.04 + r() * 0.08})`; c.lineWidth = 0.6 + r() * 1.4; c.beginPath(); c.arc(M, M, 8 + r() * 100, r() * 6.3, r() * 6.3); c.stroke(); }
    c.restore();
    for (let i = 0; i < N; i++) { const g = (i / N) * 2 * Math.PI; p.bol(i % 2 ? "#6f7d82" : GOUD, M + Math.cos(g) * 121, M + Math.sin(g) * 121, i % 2 ? 3.4 : 5, { diep: 0.8, rand: 0.5 }); }
    p.bol(GOUD_DIEP, M, M, 82, { diep: 1.2 }); p.bol(GOUD, M, M, 80, PLAT); p.bol("#93a1a5", M, M, 73, { diep: 0, rand: 0 });
    c.save(); c.translate(M, M);
    c.fillStyle = "#4a3410"; c.font = '700 13px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center";
    c.restore();
    for (let i = 0; i < 60; i++) { const g = (i / 60) * 2 * Math.PI; const l = i % 5 ? 3 : 6; p.lijn("rgba(58, 42, 16, 0.75)", i % 5 ? 0.6 : 1.3, [[M + Math.cos(g) * 79, M + Math.sin(g) * 79], [M + Math.cos(g) * (79 - l), M + Math.sin(g) * (79 - l)]]); }
  });
  const wiel = vlak(300, 300, dpr, (p) => {
    for (let i = 0; i < 5; i++) { const g = (i / 5) * 2 * Math.PI - Math.PI / 2; const [k, s] = [Math.cos(g), Math.sin(g)]; p.lijn(GOUD, 9, [[M, M], [M + k * 58, M + s * 58]], { diep: 1.4 }); p.lijn("rgba(255, 246, 214, 0.5)", 2, [[M + k * 14, M + s * 14 - 2], [M + k * 50, M + s * 50 - 2]]); p.bol(GOUD, M + k * 62, M + s * 62, 9, { diep: 1.6, rand: 0.6 }); }
    p.vorm(GOUD, (q) => { q.arc(M, M, 45, 0, 7); q.moveTo(M + 36, M); q.arc(M, M, 36, 0, 7, true); }, { diep: 1.2, rand: 0.5 });
    p.bol(GOUD_DIEP, M, M, 19, { diep: 1.4 }); p.bol("#f6eed8", M, M, 14.6, { diep: 0, rand: 0 });
    eikel(p, M, M + 0.6, 2.1, { diep: 0.5 });
  });
  return { deur, wiel };
}
