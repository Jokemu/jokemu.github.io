// Een sneeuwpop maken als er sneeuw ligt.
//
// De sneeuw is echt "los": elke vlok die landt maakt de laag een beetje dikker, een bal die je rolt
// neemt sneeuw mee en laat een spoor achter, en dat spoor sneeuwt vanzelf weer dicht.
//
//   sneeuw       hoogte van de laag, per kolom van STAP pixels
//   ballen       { x, y, r, rol, vy, onder }   `onder` is de bal waar hij op ligt
//   aan          wat de pop draagt: { naam: { dx, dy } }, in delen van de straal van het hoofd
//
// tekenPop() tekent hem ook in het dorp, dan een stuk kleiner (zie beeld.js).

import { klem, toeval, tussen } from "./papier.js?v=2";

const ROND = Math.PI * 2;
const STAP = 3;
const MINST = 8; // zoveel sneeuw blijft er altijd liggen
const MEEST = 120;

// ---------------------------------------------------------------------------
// De pop tekenen
// ---------------------------------------------------------------------------

const zelfde = (kleur) => kleur;

function bal(c, { x, y, r, rol = 0, zaad = 1 }, licht) {
  c.save();
  c.translate(x, y);
  c.fillStyle = licht("#eef2fb");
  c.beginPath();
  c.arc(0, 0, r, 0, ROND);
  c.fill();
  c.clip();
  // Kuiltjes, grasjes en blaadjes draaien mee, zo zie je hem rollen
  const t = toeval(`bal-${zaad}`);
  c.save();
  c.rotate(rol);
  for (let i = 0; i < 9; i++) {
    const [h, d, s] = [t() * ROND, Math.sqrt(t()) * r * 0.86, r * (0.1 + t() * 0.14)];
    c.fillStyle = licht(i % 2 ? "#dfe6f4" : "#ffffff");
    c.beginPath();
    c.ellipse(Math.cos(h) * d, Math.sin(h) * d, s, s * 0.7, h, 0, ROND);
    c.fill();
  }
  c.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const [h, d] = [t() * ROND, (0.3 + t() * 0.55) * r];
    c.strokeStyle = licht(i % 2 ? "#a9b48a" : "#b79a78");
    c.lineWidth = Math.max(0.4, r * 0.025);
    c.beginPath();
    c.moveTo(Math.cos(h) * d, Math.sin(h) * d);
    c.lineTo(Math.cos(h) * d + r * 0.09, Math.sin(h) * d + r * 0.05);
    c.stroke();
  }
  c.restore();
  // Schaduw rechtsonder, licht linksboven
  c.fillStyle = "rgba(96,118,176,0.26)";
  c.beginPath();
  c.arc(0, 0, r * 1.02, 0, ROND);
  c.arc(-r * 0.24, -r * 0.24, r * 1.02, 0, ROND, true);
  c.fill("evenodd");
  c.fillStyle = "rgba(255,255,255,0.65)";
  c.beginPath();
  c.ellipse(-r * 0.42, -r * 0.46, r * 0.24, r * 0.15, -0.7, 0, ROND);
  c.fill();
  c.restore();
}

/**
 * Alles wat hij aan kan. `plek` geeft het ankerpunt, `teken` tekent rond (0, 0).
 * De maat `s` is de straal van het hoofd.
 */
export const SPULLEN = {
  ogen: {
    naam: "Gezicht",
    plek: ({ hoofd }) => [hoofd.x, hoofd.y],
    teken(c, s, k) {
      c.fillStyle = k("#22242a");
      for (const x of [-0.36, 0.36]) {
        c.beginPath();
        c.arc(x * s, -0.24 * s, 0.11 * s, 0, ROND);
        c.fill();
      }
      for (let i = 0; i < 6; i++) {
        const h = 0.55 + i * 0.405;
        c.beginPath();
        c.arc(Math.cos(h) * 0.52 * s, 0.06 * s + Math.sin(h) * 0.5 * s, 0.062 * s, 0, ROND);
        c.fill();
      }
    },
  },
  wortel: {
    naam: "Wortel",
    plek: ({ hoofd }) => [hoofd.x + hoofd.r * 0.06, hoofd.y + hoofd.r * 0.06],
    teken(c, s, k) {
      c.fillStyle = k("#ef7f22");
      c.beginPath();
      c.moveTo(-0.08 * s, -0.15 * s);
      c.quadraticCurveTo(0.6 * s, -0.12 * s, 0.98 * s, 0.1 * s);
      c.quadraticCurveTo(0.5 * s, 0.18 * s, -0.08 * s, 0.15 * s);
      c.quadraticCurveTo(-0.2 * s, 0, -0.08 * s, -0.15 * s);
      c.fill();
      c.strokeStyle = k("#c95f10");
      c.lineWidth = 0.035 * s;
      for (const x of [0.16, 0.38, 0.6]) {
        c.beginPath();
        c.moveTo(x * s, -0.1 * s);
        c.lineTo((x + 0.05) * s, 0.02 * s);
        c.stroke();
      }
    },
  },
  knopen: {
    naam: "Knopen",
    plek: ({ romp }) => [romp.x, romp.y],
    teken(c, s, k, { romp }) {
      c.fillStyle = k("#22242a");
      for (const y of [-0.5, -0.12, 0.26]) {
        c.beginPath();
        c.arc(0.05 * romp.r, y * romp.r, 0.075 * romp.r, 0, ROND);
        c.fill();
      }
    },
  },
  armen: {
    naam: "Armen",
    achter: true,
    plek: ({ romp }) => [romp.x, romp.y - romp.r * 0.3],
    teken(c, s, k, { romp }) {
      c.strokeStyle = k("#6b4a30");
      c.lineCap = c.lineJoin = "round";
      for (const d of [-1, 1]) {
        const [x, y] = [d * romp.r * 0.8, 0];
        const lang = romp.r * 1.05;
        c.lineWidth = 0.1 * s;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + d * lang * 0.6, y - lang * 0.3);
        c.lineTo(x + d * lang, y - lang * 0.72);
        c.stroke();
        c.lineWidth = 0.065 * s;
        for (const [a, b] of [[1.28, -0.7], [1.2, -0.98], [0.94, -1.04]]) {
          c.beginPath();
          c.moveTo(x + d * lang * 0.94, y - lang * 0.66);
          c.lineTo(x + d * lang * a, y + lang * b);
          c.stroke();
        }
      }
    },
  },
  sjaal: {
    naam: "Sjaal",
    plek: ({ hoofd, romp }) => [(hoofd.x + romp.x) / 2, hoofd.y + hoofd.r * 0.82],
    teken(c, s, k) {
      const rood = k("#c23a2d");
      c.fillStyle = rood;
      c.beginPath();
      c.roundRect(0.18 * s, 0, 0.42 * s, 1.25 * s, 0.1 * s);
      c.fill();
      c.fillStyle = k("#f2e6cf");
      for (const y of [0.42, 0.78]) c.fillRect(0.18 * s, y * s, 0.42 * s, 0.13 * s);
      c.strokeStyle = rood;
      c.lineWidth = 0.05 * s;
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.moveTo((0.23 + i * 0.08) * s, 1.22 * s);
        c.lineTo((0.22 + i * 0.085) * s, 1.42 * s);
        c.stroke();
      }
      c.fillStyle = rood;
      c.beginPath();
      c.moveTo(-0.92 * s, -0.16 * s);
      c.quadraticCurveTo(0, 0.24 * s, 0.92 * s, -0.16 * s);
      c.lineTo(0.96 * s, 0.14 * s);
      c.quadraticCurveTo(0, 0.6 * s, -0.96 * s, 0.14 * s);
      c.closePath();
      c.fill();
    },
  },
  hoed: {
    naam: "Hoge hoed",
    plek: ({ hoofd }) => [hoofd.x, hoofd.y - hoofd.r * 0.78],
    teken(c, s, k) {
      c.save();
      c.rotate(-0.09);
      c.fillStyle = k("#24262d");
      c.beginPath();
      c.ellipse(0, 0, 1.08 * s, 0.2 * s, 0, 0, ROND);
      c.fill();
      c.beginPath();
      c.moveTo(-0.62 * s, 0);
      c.lineTo(-0.7 * s, -1.12 * s);
      c.quadraticCurveTo(0, -1.26 * s, 0.7 * s, -1.12 * s);
      c.lineTo(0.62 * s, 0);
      c.quadraticCurveTo(0, 0.14 * s, -0.62 * s, 0);
      c.fill();
      c.fillStyle = k("#c23a2d");
      c.beginPath();
      c.moveTo(-0.63 * s, -0.1 * s);
      c.quadraticCurveTo(0, 0.04 * s, 0.63 * s, -0.1 * s);
      c.lineTo(0.65 * s, -0.36 * s);
      c.quadraticCurveTo(0, -0.24 * s, -0.65 * s, -0.36 * s);
      c.fill();
      c.restore();
    },
  },
  muts: {
    naam: "Muts",
    plek: ({ hoofd }) => [hoofd.x, hoofd.y - hoofd.r * 0.5],
    teken(c, s, k) {
      c.fillStyle = k("#2f6f6a");
      c.beginPath();
      c.moveTo(-0.92 * s, 0);
      c.bezierCurveTo(-0.92 * s, -1.05 * s, 0.92 * s, -1.05 * s, 0.92 * s, 0);
      c.fill();
      c.fillStyle = k("#f2e6cf");
      c.beginPath();
      c.roundRect(-1 * s, -0.16 * s, 2 * s, 0.36 * s, 0.16 * s);
      c.fill();
      c.beginPath();
      c.arc(0, -0.88 * s, 0.26 * s, 0, ROND);
      c.fill();
    },
  },
  koptelefoon: {
    naam: "Koptelefoon",
    plek: ({ hoofd }) => [hoofd.x, hoofd.y],
    teken(c, s, k) {
      c.strokeStyle = k("#2b2d33");
      c.lineWidth = 0.17 * s;
      c.beginPath();
      c.arc(0, -0.06 * s, 1.08 * s, Math.PI * 1.04, Math.PI * 1.96);
      c.stroke();
      c.fillStyle = k("#1d1f24");
      for (const d of [-1, 1]) {
        c.beginPath();
        c.roundRect(d * 1.04 * s - 0.2 * s, -0.36 * s, 0.4 * s, 0.78 * s, 0.18 * s);
        c.fill();
      }
    },
  },
  bril: {
    naam: "Bril",
    plek: ({ hoofd }) => [hoofd.x, hoofd.y - hoofd.r * 0.22],
    teken(c, s, k) {
      c.strokeStyle = k("#8a5a30");
      c.lineWidth = 0.07 * s;
      for (const x of [-0.38, 0.38]) {
        c.beginPath();
        c.arc(x * s, 0, 0.3 * s, 0, ROND);
        c.fillStyle = "rgba(210,230,245,0.35)";
        c.fill();
        c.stroke();
      }
      c.beginPath();
      c.moveTo(-0.08 * s, -0.03 * s);
      c.quadraticCurveTo(0, -0.12 * s, 0.08 * s, -0.03 * s);
      c.moveTo(-0.68 * s, -0.04 * s);
      c.lineTo(-0.94 * s, -0.12 * s);
      c.moveTo(0.68 * s, -0.04 * s);
      c.lineTo(0.94 * s, -0.12 * s);
      c.stroke();
    },
  },
  zonnebril: {
    naam: "Zonnebril",
    plek: ({ hoofd }) => [hoofd.x, hoofd.y - hoofd.r * 0.18],
    teken(c, s, k) {
      c.strokeStyle = k("#d9b45a");
      c.lineWidth = 0.06 * s;
      for (const d of [-1, 1]) {
        c.beginPath();
        c.moveTo(d * 0.1 * s, -0.26 * s);
        c.quadraticCurveTo(d * 0.5 * s, -0.42 * s, d * 0.86 * s, -0.24 * s);
        c.quadraticCurveTo(d * 0.92 * s, 0.24 * s, d * 0.56 * s, 0.36 * s);
        c.quadraticCurveTo(d * 0.14 * s, 0.36 * s, d * 0.1 * s, -0.26 * s);
        c.closePath();
        c.fillStyle = "rgba(226,120,126,0.72)";
        c.fill();
        c.stroke();
      }
      c.beginPath();
      c.moveTo(-0.1 * s, -0.14 * s);
      c.lineTo(0.1 * s, -0.14 * s);
      c.stroke();
    },
  },
  bezem: {
    naam: "Bezem",
    achter: true,
    plek: ({ romp }) => [romp.x + romp.r * 1.5, romp.y],
    teken(c, s, k) {
      c.strokeStyle = k("#8a6238");
      c.lineWidth = 0.12 * s;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, 1.7 * s);
      c.lineTo(0.06 * s, -1.5 * s);
      c.stroke();
      c.fillStyle = k("#d9b26a");
      c.beginPath();
      c.moveTo(-0.12 * s, -1.4 * s);
      c.lineTo(0.24 * s, -1.4 * s);
      c.lineTo(0.5 * s, -2.4 * s);
      c.quadraticCurveTo(0.06 * s, -2.6 * s, -0.4 * s, -2.4 * s);
      c.fill();
      c.fillStyle = k("#c23a2d");
      c.fillRect(-0.17 * s, -1.56 * s, 0.46 * s, 0.13 * s);
    },
  },
  tosti: {
    naam: "Tosti",
    plek: ({ romp }) => [romp.x - romp.r * 1.62, romp.y - romp.r * 1.12],
    teken(c, s, k) {
      c.save();
      c.rotate(-0.25);
      c.fillStyle = k("#b9722f");
      c.beginPath();
      c.roundRect(-0.52 * s, -0.36 * s, 1.04 * s, 0.26 * s, 0.1 * s);
      c.roundRect(-0.52 * s, 0.06 * s, 1.04 * s, 0.26 * s, 0.1 * s);
      c.fill();
      c.fillStyle = k("#f6b73c");
      c.fillRect(-0.55 * s, -0.12 * s, 1.1 * s, 0.13 * s);
      c.beginPath();
      c.arc(0.3 * s, 0.05 * s, 0.09 * s, 0, ROND);
      c.fill();
      c.fillStyle = k("#e88f88");
      c.fillRect(-0.5 * s, 0, 1 * s, 0.07 * s);
      c.restore();
    },
  },
};

const delen = (ballen) => ({ voet: ballen[0], romp: ballen[Math.max(0, ballen.length - 2)], hoofd: ballen.at(-1) });

/** Tekent ballen (van onder naar boven) met alles wat hij aanheeft. */
export function tekenPop(c, { ballen, aan = {} }, licht = zelfde) {
  if (!ballen?.length) return;
  const d = delen(ballen);
  const doe = (achter) => {
    for (const [naam, wat] of Object.entries(SPULLEN)) {
      if (!aan[naam] || !!wat.achter !== achter) continue;
      const [x, y] = wat.plek(d);
      const s = d.hoofd.r;
      c.save();
      c.translate(x + (aan[naam].dx || 0) * s, y + (aan[naam].dy || 0) * s);
      wat.teken(c, s, licht, d);
      c.restore();
    }
  };
  doe(true);
  for (const b of ballen) bal(c, b, licht);
  doe(false);
}

/** Maakt een pop klein en verplaatsbaar: voet op (0, 0), `hoog` hoog. */
export function popOpMaat({ ballen, aan }, hoog) {
  const onder = ballen[0].y + ballen[0].r;
  const top = ballen.at(-1).y - ballen.at(-1).r;
  const s = hoog / (onder - top);
  const x0 = ballen[0].x;
  return { aan, ballen: ballen.map((b, i) => ({ x: (b.x - x0) * s, y: (b.y - onder) * s, r: b.r * s, rol: b.rol, zaad: i + 1 })) };
}

// ---------------------------------------------------------------------------
// Het sneeuwveld
// ---------------------------------------------------------------------------

/**
 * Start het spel op `doek`. `verandert(ballen in de grootste pop)` wordt aangeroepen als er iets
 * gestapeld wordt. Geeft { stop, zetAan, pop, schoon } terug.
 */
export function maakSneeuwveld(doek, { nacht = () => 0, verandert = () => {}, rustig = false } = {}) {
  const c = doek.getContext("2d");
  let B = 0;
  let H = 0;
  let dpr = 1;
  let sneeuw = new Float32Array(0);
  let rug = new Float32Array(0); // de sneeuw die erachter ligt, daar kom je niet aan
  let ballen = [];
  let vast = null; // { bal, px, py, rolt, dx, dy } of { spul, … }
  let aan = {};
  let stof = [];
  let vlokken = [];
  let zaad = 1;
  let vorige = 0;
  let loopt = true;
  let hoeveel = 0;
  let gewoon = 60; // hoe dik de laag is als je er niet aan zit

  const grootst = () => Math.min(B * 0.19, H * 0.12, 96);
  const kolom = (x) => klem(Math.round(x / STAP), 0, sneeuw.length - 1);
  const top = (x) => H - sneeuw[kolom(x)];

  function meet() {
    const r = doek.getBoundingClientRect();
    if (r.width === B && r.height === H) return;
    const [oudB, oudH] = [B, H];
    [B, H] = [r.width, r.height];
    dpr = Math.min(3, window.devicePixelRatio || 1);
    doek.width = Math.round(B * dpr);
    doek.height = Math.round(H * dpr);
    const n = Math.ceil(B / STAP) + 2;
    const nieuw = new Float32Array(n);
    rug = new Float32Array(n);
    const basis = klem(H * 0.17, 74, 130);
    gewoon = basis * 0.72;
    for (let i = 0; i < n; i++) {
      const bult = Math.sin(i * 0.031 + 1) * 6 + Math.sin(i * 0.083) * 3 + Math.sin(i * 0.4) * 0.8;
      nieuw[i] = oudB ? sneeuw[klem(Math.round((i / n) * sneeuw.length), 0, sneeuw.length - 1)] : gewoon + bult;
      rug[i] = basis + 16 + Math.sin(i * 0.022 + 2) * 9 + Math.sin(i * 0.06) * 3;
    }
    sneeuw = nieuw;
    for (const b of ballen) {
      b.x = (b.x / oudB) * B;
      b.y += H - oudH;
    }
    vlokken = Array.from({ length: Math.round(klem(B / 5, 70, 190)) }, () => vlok(true));
  }

  const vlok = (overal) => ({ x: Math.random() * B, y: overal ? Math.random() * H : -8, r: 1.2 + Math.random() ** 2 * 2.6, f: Math.random() * 9, v: 0.7 + Math.random() * 0.7 });

  /** Een vlok landt: de laag wordt daar een beetje dikker. */
  function land(x, r) {
    const k = kolom(x);
    for (let d = -3; d <= 3; d++) {
      const i = k + d;
      if (i < 0 || i >= sneeuw.length) continue;
      const ruimte = klem((MEEST - sneeuw[i]) / 40);
      sneeuw[i] += r * 0.55 * (1 - Math.abs(d) / 4) * ruimte;
    }
  }

  /** Te steile randen zakken in, net als echte sneeuw. */
  function zakIn(dt) {
    const n = sneeuw.length;
    // De wind stuift sporen langzaam weer dicht
    for (let i = 0; i < n; i++) if (sneeuw[i] < gewoon) sneeuw[i] += (gewoon - sneeuw[i]) * 0.0016 * dt;
    for (let i = 0; i < n - 1; i++) {
      const verschil = sneeuw[i] - sneeuw[i + 1];
      const steil = 3.4;
      if (Math.abs(verschil) > steil) {
        const schuif = (Math.abs(verschil) - steil) * 0.2 * Math.sign(verschil);
        sneeuw[i] -= schuif;
        sneeuw[i + 1] += schuif;
      }
    }
  }

  function strooi(x, y, n, kracht = 1) {
    if (rustig) return;
    for (let i = 0; i < n; i++) stof.push({ x: x + (Math.random() - 0.5) * 16, y, vx: (Math.random() - 0.5) * 3.4 * kracht, vy: -Math.random() * 3 * kracht, r: 1 + Math.random() * 2.4, t: 1 });
  }

  const erop = (b) => ballen.find((q) => q.onder === b);
  const stapelVan = (b) => {
    let voet = b;
    while (voet.onder) voet = voet.onder;
    const rij = [voet];
    while (erop(rij.at(-1))) rij.push(erop(rij.at(-1)));
    return rij;
  };
  /** De hoogste stapel is de pop. */
  function pop() {
    let beste = [];
    for (const b of ballen) if (!b.onder) {
      const s = stapelVan(b);
      if (s.length > beste.length) beste = s;
    }
    return beste;
  }

  function rol(b, naarX) {
    const max = tussen(15, 6, klem(b.r / 96));
    const dx = klem(naarX - b.x, -max, max);
    if (Math.abs(dx) < 0.2) return;
    b.x = klem(b.x + dx, b.r * 0.6, B - b.r * 0.6);
    b.rol += dx / b.r;
    // Sneeuw meenemen uit de laag onder de bal
    let mee = 0;
    const half = Math.max(7, b.r * 0.66);
    const groeit = b.r < grootst();
    for (let i = kolom(b.x - half); i <= kolom(b.x + half); i++) {
      const d = Math.abs(i * STAP - b.x) / half;
      const diep = Math.min(sneeuw[i] - MINST, (1 - d * d) * (1.5 + b.r * 0.02) * klem(Math.abs(dx) / 5, 0.15, 1));
      if (diep <= 0) continue;
      sneeuw[i] -= diep * (groeit ? 1 : 0.25);
      mee += diep * STAP;
    }
    if (groeit) b.r = Math.min(grootst(), Math.sqrt((Math.PI * b.r * b.r + mee * 2.1) / Math.PI));
    if (Math.random() < 0.4) strooi(b.x - Math.sign(dx) * b.r * 0.5, b.y + b.r * 0.8, 1, 0.6);
  }

  /** Waar komt een bal op x terecht? Op een andere bal, of op de grond. */
  function rust(b) {
    let beste = { y: top(b.x) - b.r + Math.min(9, b.r * 0.16), onder: null };
    for (const q of ballen) {
      if (q === b || q === vast?.bal || q.vy || erop(q) && erop(q) !== b) continue;
      if (stapelVan(q).includes(b)) continue;
      if (Math.abs(q.x - b.x) > q.r * 0.85 || q.y < b.y) continue;
      const y = q.y - (q.r + b.r) * 0.84;
      if (y < beste.y) beste = { y, onder: q };
    }
    return beste;
  }

  function stap(dt, t) {
    // Vlokken
    for (const v of vlokken) {
      v.y += v.v * (0.6 + v.r * 0.34) * dt;
      v.x += Math.sin(t / 900 + v.f) * 0.35 * dt;
      const raakt = ballen.find((b) => (v.x - b.x) ** 2 + (v.y - b.y) ** 2 < b.r * b.r);
      if (raakt || v.y >= top(klem(v.x, 0, B)) - 1) {
        if (!raakt) land(klem(v.x, 0, B), v.r);
        Object.assign(v, vlok(false));
      }
    }
    zakIn(dt);

    for (const b of ballen) {
      if (vast?.bal === b) {
        const grond = top(b.x);
        // Omhoog trekken tilt hem op, laag houden laat hem rollen
        if (vast.rolt && vast.py < grond - b.r * 2.6 - 14) {
          vast.rolt = false;
          b.onder = null;
          strooi(b.x, grond - 4, 8);
        } else if (!vast.rolt && vast.py > grond - b.r * 0.9 && !rust(b).onder) vast.rolt = true;
        if (vast.rolt) {
          rol(b, vast.px);
          b.y += (top(b.x) - b.r + Math.min(9, b.r * 0.16) - b.y) * Math.min(1, 0.4 * dt);
        } else {
          const vx = (vast.px - b.x) * Math.min(1, 0.3 * dt);
          b.x += vx;
          b.y += (vast.py - b.y) * Math.min(1, 0.3 * dt);
          b.rol += vx * 0.004;
        }
        continue;
      }
      if (b.onder) {
        // Ligt op een ander: meebewegen
        const q = b.onder;
        b.x += (q.x + (b.scheef || 0) - b.x) * Math.min(1, 0.3 * dt);
        b.y = q.y - (q.r + b.r) * 0.84;
        continue;
      }
      const doel = rust(b);
      if (b.y < doel.y - 0.5) {
        b.vy = (b.vy || 0) + 0.9 * dt;
        b.y += b.vy * dt;
        if (b.y >= doel.y) {
          b.y = doel.y;
          strooi(b.x, b.y + b.r * 0.86, Math.min(26, 6 + b.vy * 1.6), klem(b.vy / 9, 0.6, 2));
          if (!doel.onder) {
            // Een plof drukt de sneeuw opzij
            const half = b.r * 0.7;
            for (let i = kolom(b.x - half); i <= kolom(b.x + half); i++) sneeuw[i] = Math.max(MINST, sneeuw[i] - Math.min(7, b.vy * 0.5));
          }
          b.vy = 0;
          b.onder = doel.onder;
          if (doel.onder) b.scheef = klem((b.x - doel.onder.x) * 0.4, -doel.onder.r * 0.16, doel.onder.r * 0.16);
          telPop();
        }
      } else {
        b.vy = 0;
        b.y += (doel.y - b.y) * Math.min(1, 0.2 * dt);
        // Precies op de vorige neergezet: dan hoort hij er ook bij
        if (doel.onder && Math.abs(b.y - doel.y) < 3) {
          b.onder = doel.onder;
          b.scheef = klem((b.x - doel.onder.x) * 0.4, -doel.onder.r * 0.16, doel.onder.r * 0.16);
          telPop();
        }
      }
    }

    for (const s of stof) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 0.16 * dt;
      s.t -= 0.022 * dt;
    }
    stof = stof.filter((s) => s.t > 0 && s.y < H);
  }

  function telPop() {
    const n = pop().length;
    if (n === hoeveel) return;
    hoeveel = n;
    if (n < 2) aan = {};
    verandert(n);
  }

  function lijnVan(hoogtes, extra = 0) {
    c.beginPath();
    c.moveTo(0, H + 5);
    for (let i = 0; i < hoogtes.length; i++) c.lineTo(i * STAP, H - hoogtes[i] - extra);
    c.lineTo(B + 5, H + 5);
    c.closePath();
  }

  function teken() {
    const donker = nacht();
    const kleur = (dag, nachts) => (donker > 0.5 ? nachts : dag);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, B, H);

    // Achterste laag
    const v1 = c.createLinearGradient(0, H - 170, 0, H);
    v1.addColorStop(0, kleur("#e3eaf7", "#7c8cc0"));
    v1.addColorStop(1, kleur("#b9c7e4", "#4b5a92"));
    c.fillStyle = v1;
    lijnVan(rug);
    c.fill();

    // De laag waar je in rolt
    const v2 = c.createLinearGradient(0, H - 130, 0, H);
    v2.addColorStop(0, kleur("#ffffff", "#c3cdf0"));
    v2.addColorStop(0.5, kleur("#eef3fc", "#95a3d6"));
    v2.addColorStop(1, kleur("#c6d3ec", "#5f6fae"));
    c.fillStyle = v2;
    lijnVan(sneeuw);
    c.fill();
    c.strokeStyle = kleur("rgba(255,255,255,0.95)", "rgba(226,233,255,0.75)");
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i < sneeuw.length; i++) c.lineTo(i * STAP, H - sneeuw[i] + 1);
    c.stroke();
    // Glinsters
    c.fillStyle = kleur("rgba(140,165,220,0.5)", "rgba(240,244,255,0.5)");
    const r = toeval("glinster");
    for (let i = 0; i < 60; i++) {
      const [x, d] = [r() * B, 6 + r() * 60];
      if (d < sneeuw[kolom(x)]) c.fillRect(x, H - sneeuw[kolom(x)] + d, 1.4, 1.4);
    }

    // Schaduw onder de ballen
    for (const b of ballen) {
      if (b.onder) continue;
      const g = top(b.x);
      const dichtbij = klem(1 - (g - b.y - b.r) / 160);
      c.fillStyle = `rgba(70,90,150,${0.24 * dichtbij})`;
      c.beginPath();
      c.ellipse(b.x + b.r * 0.12, g + 3, b.r * (0.95 - 0.2 * (1 - dichtbij)), b.r * 0.16, 0, 0, ROND);
      c.fill();
    }

    const licht = (k) => (donker > 0.5 ? mengNacht(k) : k);
    const mijn = pop();
    for (const b of ballen) if (!mijn.includes(b) || mijn.length < 2) bal(c, b, licht);
    if (mijn.length > 1) tekenPop(c, { ballen: mijn, aan }, licht);
    // Een randje sneeuw voor de onderste ballen langs, zodat ze erin staan
    c.save();
    c.beginPath();
    for (const b of ballen) if (!b.onder && b !== vast?.bal && !b.vy) c.rect(b.x - b.r, b.y + b.r * 0.62, b.r * 2, b.r);
    c.clip();
    c.fillStyle = v2;
    lijnVan(sneeuw, -5);
    c.fill();
    c.restore();

    c.fillStyle = kleur("#ffffff", "#dfe6ff");
    for (const s of stof) {
      c.globalAlpha = klem(s.t);
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, ROND);
      c.fill();
    }
    c.globalAlpha = 0.95;
    for (const v of vlokken) {
      c.beginPath();
      c.arc(v.x, v.y, v.r, 0, ROND);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  const kast = new Map();
  /** 's Nachts alles wat blauwer en donkerder. */
  function mengNacht(k) {
    if (!kast.has(k)) {
      const d = [1, 3, 5].map((i) => parseInt(k.slice(i, i + 2), 16));
      const n = [34, 44, 96];
      kast.set(k, `rgb(${d.map((w, i) => Math.round(w * 0.72 + n[i] * 0.28)).join(",")})`);
    }
    return kast.get(k);
  }

  function beeldje(t) {
    if (!loopt) return;
    requestAnimationFrame(beeldje);
    if (document.hidden) return;
    meet();
    const dt = vorige ? klem((t - vorige) / 16.7, 0.2, 3) : 1;
    vorige = t;
    stap(dt, t);
    teken();
  }

  // ---------- Vingers en muis ----------

  const plek = (e) => {
    const r = doek.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  function neer(e) {
    if (e.button || vast) return;
    doek.setPointerCapture(e.pointerId);
    const [x, y] = plek(e);
    // Iets wat hij draagt? Dan kun je dat verschuiven
    const mijn = pop();
    if (mijn.length > 1) {
      const d = delen(mijn);
      const s = d.hoofd.r;
      const dichtst = Object.keys(aan)
        .map((naam) => {
          const [ax, ay] = SPULLEN[naam].plek(d);
          return { naam, d: Math.hypot(ax + aan[naam].dx * s - x, ay + aan[naam].dy * s - y) };
        })
        .sort((p, q) => p.d - q.d)[0];
      if (dichtst && dichtst.d < Math.max(16, s * 0.42)) {
        vast = { id: e.pointerId, spul: dichtst.naam, px: x, py: y, s };
        return;
      }
    }
    const raak = ballen.filter((b) => Math.hypot(b.x - x, b.y - y) < b.r + 14).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
    if (raak) {
      // Altijd de bovenste van de stapel pakken, anders valt alles om
      const b = stapelVan(raak).at(-1);
      vast = { id: e.pointerId, bal: b, px: x, py: y, rolt: !b.onder };
      b.onder = null;
      b.vy = 0;
      telPop();
      return;
    }
    if (y < top(x) - 40 || ballen.length >= 7) return;
    const b = { x, y: top(x) - 8, r: 9, rol: 0, vy: 0, onder: null, zaad: zaad++ };
    ballen.push(b);
    vast = { id: e.pointerId, bal: b, px: x, py: y, rolt: true, nieuw: true };
    strooi(x, top(x), 5);
  }

  function beweeg(e) {
    if (!vast || vast.id !== e.pointerId) return;
    const [x, y] = plek(e);
    if (vast.spul) {
      const w = aan[vast.spul];
      w.dx += (x - vast.px) / vast.s;
      w.dy += (y - vast.py) / vast.s;
    }
    [vast.px, vast.py] = [x, y];
  }

  function los(e) {
    if (!vast || vast.id !== e.pointerId) return;
    // Een tik maakt nog geen bal
    if (vast.nieuw && vast.bal.r < 13) ballen = ballen.filter((b) => b !== vast.bal);
    vast = null;
    telPop();
  }

  doek.addEventListener("pointerdown", neer);
  doek.addEventListener("pointermove", beweeg);
  doek.addEventListener("pointerup", los);
  doek.addEventListener("pointercancel", los);
  meet();
  requestAnimationFrame(beeldje);

  return {
    /** Iets aan- of uittrekken. Geeft terug of hij het nu draagt. */
    zetAan(naam) {
      if (aan[naam]) delete aan[naam];
      else {
        aan[naam] = { dx: 0, dy: 0 };
        const [, wat] = [naam, { hoed: "muts", muts: "hoed", bril: "zonnebril", zonnebril: "bril" }[naam]];
        if (wat) delete aan[wat];
      }
      return { ...aan };
    },
    aan: () => ({ ...aan }),
    /** De pop zoals hij er nu staat, klein genoeg om te bewaren. */
    pop() {
      const mijn = pop();
      if (mijn.length < 2) return null;
      const klein = popOpMaat({ ballen: mijn, aan }, 100);
      const rond = (w) => Math.round(w * 100) / 100;
      return {
        ballen: klein.ballen.map((b) => ({ x: rond(b.x), y: rond(b.y), r: rond(b.r), rol: rond(b.rol % ROND) })),
        aan: Object.fromEntries(Object.entries(aan).map(([k, w]) => [k, { dx: rond(w.dx), dy: rond(w.dy) }])),
        groot: rond(klem((mijn[0].y + mijn[0].r - mijn.at(-1).y + mijn.at(-1).r) / (H * 0.5), 0.45, 1)),
      };
    },
    opnieuw() {
      ballen = [];
      aan = {};
      telPop();
    },
    stop() {
      loopt = false;
      doek.removeEventListener("pointerdown", neer);
      doek.removeEventListener("pointermove", beweeg);
      doek.removeEventListener("pointerup", los);
      doek.removeEventListener("pointercancel", los);
    },
  };
}
