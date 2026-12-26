// Tosti om 3 uur 's nachts: tik op het ijzer als de tosti goudbruin is.
//
// Hij gaat steeds sneller, en elke bestelling is net anders. Je ziet alleen het randje brood en de damp.

import { klem, maakVel, meng, toeval, tussen } from "../papier.js?v=2";
import { ROND, knip, schrijf, veer, zacht } from "./spel.js?v=1";

// Hoe gaar: 1 is precies goed
const GOUD = [0.92, 1.09];
const LEKKER = [0.8, 1.22];
const HEET = 1.62; // zo lang laat je hem niet liggen: dan gaat het alarm

const SOORTEN = [
  { naam: "ham kaas", snel: 1, drup: 0.62 },
  { naam: "extra kaas", snel: 1, drup: 0.24, uitleg: "lekt vroeg, trap er niet in" },
  { naam: "dik brood", snel: 0.68, drup: 0.66, dik: 9 },
  { naam: "klant heeft haast", snel: 1.55, drup: 0.6 },
  { naam: "alleen kaas", snel: 1.1, drup: 0.5, geenHam: true },
];

const KLEUREN = [[0, "#f6e6c0"], [0.45, "#efd093"], [0.8, "#dda04c"], [1, "#b9722f"], [1.2, "#7d4620"], [1.45, "#3a231a"], [1.7, "#1d1615"]];
function broodkleur(d) {
  const i = Math.max(1, KLEUREN.findIndex(([g]) => g >= d));
  if (d >= KLEUREN.at(-1)[0]) return KLEUREN.at(-1)[1];
  const [[a, ka], [b, kb]] = [KLEUREN[i - 1], KLEUREN[i]];
  return meng(ka, kb, klem((d - a) / (b - a)));
}

const UITSLAG = {
  rauw: ["Nog wit", "Dat is brood met koude kaas."],
  bleek: ["Lekker", "Mocht iets langer"],
  goud: ["Goudbruin!", "Precies goed"],
  bruin: ["Lekker", "Randje bruin"],
  zwart: ["Houtskool", "Doe het raam even open."],
};
const oordeel = (d) => (d < LEKKER[0] ? "rauw" : d < GOUD[0] ? "bleek" : d <= GOUD[1] ? "goud" : d <= LEKKER[1] ? "bruin" : "zwart");

/** De tosti van voren gezien, zoals hij uit het ijzer komt. Midden op (0, 0), 120 breed. */
function tekenTosti(c, d, soort) {
  const kleur = broodkleur(d);
  const brood = (k) => {
    k.moveTo(-54, 54);
    k.lineTo(-56, -22);
    k.quadraticCurveTo(-70, -44, -46, -56);
    k.quadraticCurveTo(0, -68, 46, -56);
    k.quadraticCurveTo(70, -44, 56, -22);
    k.lineTo(54, 54);
    k.quadraticCurveTo(0, 60, -54, 54);
  };
  c.save();
  c.translate(5, 6);
  knip(c, meng(kleur, "#2a1712", 0.25), brood, 1.6);
  c.restore();
  if (!soort.geenHam) knip(c, "#e88f88", (k) => k.roundRect(-57, 40, 118, 16, 7), 0.5);
  knip(c, d > 1.3 ? "#6d4a1c" : "#f6b73c", (k) => {
    k.moveTo(-59, 40);
    k.lineTo(60, 38);
    for (const [x, y] of [[52, 62], [38, 52], [24, 70], [6, 54], [-10, 60], [-26, 52], [-40, 66], [-56, 52]]) k.quadraticCurveTo(x + 8, y - 6, x, y);
    k.closePath();
  }, 0.5);
  knip(c, kleur, brood, 0.8);
  c.save();
  c.beginPath();
  brood(c);
  c.clip();
  // Strepen van het ijzer
  c.strokeStyle = d < 0.5 ? "rgba(150,100,50,0.25)" : `rgba(56,26,8,${klem(0.25 + d * 0.4, 0, 0.75)})`;
  c.lineWidth = 6.5;
  c.lineCap = "round";
  c.beginPath();
  for (let i = -5; i < 6; i++) {
    c.moveTo(i * 22 - 26, 70);
    c.lineTo(i * 22 + 26, -76);
  }
  c.stroke();
  c.strokeStyle = "rgba(255,235,190,0.35)";
  c.lineWidth = 2.4;
  c.beginPath();
  brood(c);
  c.stroke();
  c.restore();
}

/** Een zacht wolkje, één keer gemaakt per kleur. */
const wolkjes = {};
function wolkje(grijs) {
  if (wolkjes[grijs]) return wolkjes[grijs];
  const doek = document.createElement("canvas");
  doek.width = doek.height = 64;
  const c = doek.getContext("2d");
  const g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  const kleur = `${grijs},${Math.round(grijs * 0.96)},${Math.round(grijs * 0.92)}`;
  g.addColorStop(0, `rgba(${kleur},0.62)`);
  g.addColorStop(0.5, `rgba(${kleur},0.3)`);
  g.addColorStop(1, `rgba(${kleur},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return (wolkjes[grijs] = doek);
}

/** Alles wat stilstaat: muur, neon, plank, voorbeeldkaart en het buffet. */
function decor(w, h, dpr, S, buffet) {
  const doek = document.createElement("canvas");
  doek.width = Math.ceil(w * dpr);
  doek.height = Math.ceil(h * dpr);
  const c = doek.getContext("2d");
  c.scale(dpr, dpr);
  const muur = c.createLinearGradient(0, 0, 0, buffet);
  muur.addColorStop(0, "#241a3a");
  muur.addColorStop(0.6, "#4a2c46");
  muur.addColorStop(1, "#8a4b3a");
  c.fillStyle = muur;
  c.fillRect(0, 0, w, h);
  // tegeltjes achter het buffet
  const r = toeval("tegels");
  const tegel = 44 * S;
  for (let y = buffet - tegel * 6; y < buffet; y += tegel)
    for (let x = (w % tegel) / 2 - tegel; x < w; x += tegel) {
      c.fillStyle = `rgba(255,214,170,${0.035 + r() * 0.05})`;
      c.fillRect(x + 1.2, y + 1.2, tegel - 2.4, tegel - 2.4);
    }
  const lamp = c.createRadialGradient(w / 2, buffet - 190 * S, 10, w / 2, buffet - 150 * S, 320 * S);
  lamp.addColorStop(0, "rgba(255,196,110,0.5)");
  lamp.addColorStop(1, "rgba(255,170,90,0)");
  c.fillStyle = lamp;
  c.fillRect(0, 0, w, h);

  const vel = maakVel(w / S, h / S, (p) => {
    const H = h / S;
    const W = w / S;
    const B = -(H - buffet / S);
    // Plank met potjes
    const pl = B - 262;
    p.blok("#6b4128", W / 2 - 172, pl, 150, 8, { diep: 1.6 });
    [["#c8372c", 34], ["#f0c14b", 26], ["#5d8a4f", 38], ["#e9e2d2", 30], ["#c8372c", 24]].forEach(([kleur, hoog], i) => {
      const x = W / 2 - 164 + i * 28;
      p.blok(kleur, x, pl - hoog, 20, hoog, { rond: 3, diep: 1 });
      p.blok("rgba(255,255,255,0.75)", x + 3, pl - hoog * 0.62, 14, hoog * 0.3, { rond: 1, diep: 0, rand: 0 });
      p.blok("#3a2620", x + 1, pl - hoog - 5, 18, 6, { rond: 2, diep: 0.5 });
    });
    // Kaart met het voorbeeld
    const kx = W / 2 + 78;
    const ky = B - 322;
    p.lijn("#2b2030", 1.4, [[kx + 16, ky + 4], [kx + 44, ky - 14], [kx + 72, ky + 4]]);
    p.blok("#fbf5e4", kx, ky, 88, 92, { diep: 1.6 });
    p.tekst("zo moet hij", kx + 44, ky + 19, { maat: 13, kleur: "#5b4636", dik: 700 });
    p.c.save();
    p.c.translate(kx + 43, ky + 54);
    p.c.scale(0.42, 0.42);
    tekenTosti(p.c, 1, SOORTEN[0]);
    p.c.restore();
    // Buffet
    p.blok("#a9713f", -20, B, W + 40, 26, { diep: 2 });
    p.blok("#2f5a58", -20, B + 26, W + 40, -B, { diep: 1 });
    for (let x = 8; x < W; x += 34) p.lijn("rgba(8,24,24,0.32)", 1.4, [[x, B + 34], [x, 0]]);
  }, { res: S * dpr, onder: 0, korrel: 1 });
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(vel.basis, -9 * S * dpr, -9 * S * dpr);
  return doek;
}

export function maakSpel(scherm) {
  let S = 1;
  let achter = null;
  let buffet = 0;
  let fase = "begin"; // begin, bakt, open, uit
  let punten = 0;
  let aantal = 0;
  let soort = SOORTEN[0];
  let duur = 4;
  let gaar = 0;
  let sinds = 0;
  let klep = 0;
  let damp = [];
  let uitslag = null;
  let tijd = 0;
  let schok = 0;
  let rij = [];
  const record = () => scherm.scores.jij.tosti || 0;

  function begin() {
    scherm.stand("");
    scherm.blad({
      titel: "Tosti om 3 uur 's nachts",
      regels: ["Tik als hij goudbruin is. Kijk naar het randje brood, want het lampje is stuk en liegt."],
      tabel: stand(),
      knoppen: [["Bakken", start]],
    });
  }

  function stand() {
    const { jij, ander, naamAnder } = scherm.scores;
    return [["Jouw record", jij.tosti ? String(jij.tosti) : "nog geen"], ...(ander?.tosti ? [[`Record van ${naamAnder}`, String(ander.tosti)]] : [])];
  }

  function start() {
    punten = aantal = 0;
    rij = [];
    scherm.blad(null);
    scherm.stand("0 punten");
    volgende();
  }

  function volgende() {
    soort = aantal < 2 ? SOORTEN[0] : SOORTEN[Math.floor(Math.random() * SOORTEN.length)];
    duur = (Math.max(1500, 4300 * 0.92 ** aantal) * (0.78 + Math.random() * 0.5)) / soort.snel;
    gaar = 0;
    fase = "bakt";
    sinds = tijd;
    uitslag = null;
  }

  function open() {
    if (fase !== "bakt" || tijd - sinds < 220) return;
    const wat = oordeel(gaar);
    const goed = wat !== "rauw" && wat !== "zwart";
    const erbij = wat === "goud" ? 3 : goed ? 1 : 0;
    punten += erbij;
    if (goed) aantal++, rij.push(gaar);
    uitslag = { wat, erbij, gaar, goed };
    fase = "open";
    sinds = tijd;
    scherm.tril(wat === "goud" ? [18, 40, 18] : 18);
    scherm.stand(`${punten} ${punten === 1 ? "punt" : "punten"}`);
    if (!goed) schok = 1;
  }

  function klaar() {
    fase = "uit";
    const beter = punten > record();
    if (beter) scherm.bewaar({ tosti: punten });
    scherm.blad({
      titel: beter && punten ? `${punten} punten, een record` : `${punten} ${punten === 1 ? "punt" : "punten"}`,
      regels: [`${UITSLAG[uitslag.wat][1]} Je bakte ${aantal} goede ${aantal === 1 ? "tosti" : "tosti's"} op rij.`],
      tabel: stand(),
      knoppen: [["Nog een keer", start], ["Sluiten", scherm.sluit]],
    });
  }

  function maat(w, h, dpr) {
    S = Math.min(w / 390, h / 720, 1.5);
    buffet = Math.min(h * 0.66, h - 200 * S);
    achter = decor(w, h, dpr, S, buffet);
  }

  /** Het ijzer, met het buffet op y = 0 en het midden op x = 0. */
  function tekenIjzer(c, t) {
    const dik = soort.dik || 0;
    const bakt = fase === "bakt";
    const beef = bakt && !scherm.rustig ? Math.sin(t / 34) * klem(gaar - 0.35) * 1.1 : 0;
    c.save();
    c.translate(beef, 0);
    // Pootjes en onderplaat
    for (const x of [-104, 88]) knip(c, "#1c1d22", (k) => k.roundRect(x, -9, 18, 10, 2), 0.6);
    knip(c, "#34373f", (k) => k.roundRect(-126, -44, 252, 36, 9), 1.6);
    knip(c, "#474b55", (k) => k.roundRect(-120, -46, 240, 9, 4), 0.4);
    // Het lampje
    const aan = Math.sin(t / 610) + Math.sin(t / 233) > 0.5;
    if (aan) {
      const g = c.createRadialGradient(102, -26, 1, 102, -26, 20);
      g.addColorStop(0, "rgba(120,255,150,0.6)");
      g.addColorStop(1, "rgba(120,255,150,0)");
      c.fillStyle = g;
      c.fillRect(80, -48, 44, 44);
    }
    knip(c, aan ? "#9bf7a8" : "#c4392d", (k) => k.arc(102, -26, 4.6, 0, ROND), 0);

    const top = -46;
    const hoog = 17 + dik / 2;
    if (fase === "bakt" || fase === "begin" || (fase === "uit" && klep < 0.5)) {
      // Onderste boterham, kaas, ham, bovenste boterham
      const kleur = broodkleur(gaar);
      knip(c, kleur, (k) => k.roundRect(-104, top - hoog, 208, hoog, 6), 0.6);
      c.fillStyle = "rgba(255,240,205,0.45)";
      c.fillRect(-99, top - hoog + 2, 198, 3);
      const kaas = gaar > 1.35 ? meng("#f6b73c", "#4d3416", klem((gaar - 1.35) * 4)) : "#f6b73c";
      const lek = klem((gaar - soort.drup) / 0.7);
      knip(c, kaas, (k) => {
        const y = top - hoog;
        k.moveTo(-107, y - 7);
        k.lineTo(107, y - 7);
        k.lineTo(106, y);
        for (const [x, lang] of [[92, 16], [66, 34], [38, 12], [8, 40], [-24, 18], [-52, 30], [-84, 14]]) {
          const diep = lang * lek + 1;
          k.quadraticCurveTo(x + 14, y, x + 6, y + diep * 0.7);
          k.quadraticCurveTo(x, y + diep * 1.25, x - 6, y + diep * 0.7);
          k.quadraticCurveTo(x - 9, y, x - 14, y);
        }
        k.lineTo(-106, y);
        k.closePath();
      }, 0.5);
      if (!soort.geenHam) knip(c, "#e88f88", (k) => k.roundRect(-106, top - hoog - 11, 212, 5.5, 2.6), 0.2);
      knip(c, kleur, (k) => k.roundRect(-104, top - hoog * 2 - 10, 208, hoog, 6), 0.5);
      c.fillStyle = "rgba(255,240,205,0.45)";
      c.fillRect(-99, top - hoog * 2 - 8, 198, 3);
    }

    // Bovenplaat, scharniert links
    c.save();
    const dicht = top - hoog * 2 - 10;
    c.translate(-122, tussen(dicht, top - 8, klep));
    c.rotate(-klep * 1.12);
    knip(c, "#1c1d22", (k) => k.roundRect(232, -21, 58, 14, 7), 1);
    knip(c, "#c8372c", (k) => k.roundRect(252, -22, 40, 16, 8), 0.6);
    knip(c, "#34373f", (k) => {
      k.moveTo(-4, 0);
      k.lineTo(-4, -16);
      k.quadraticCurveTo(10, -44, 60, -46);
      k.lineTo(184, -46);
      k.quadraticCurveTo(236, -44, 248, -16);
      k.lineTo(248, 0);
      k.closePath();
    }, 1.6);
    knip(c, "#474b55", (k) => k.roundRect(-2, -8, 248, 9, 4), 0.3);
    c.strokeStyle = "rgba(255,255,255,0.2)";
    c.lineWidth = 3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(24, -30);
    c.quadraticCurveTo(44, -39, 84, -39);
    c.stroke();
    schrijf(c, "3:00", 122, -18, { maat: 15, kleur: "rgba(255,196,120,0.9)" });
    c.restore();
    knip(c, "#1c1d22", (k) => k.arc(-122, -50, 8, 0, ROND), 0.6);
    c.restore();
  }

  function tekenDamp(c, dt) {
    if (fase === "bakt" && !scherm.rustig) {
      if (Math.random() < dt * (0.004 + gaar * 0.02))
        damp.push({ x: (Math.random() < 0.5 ? -1 : 1) * (96 + Math.random() * 22), y: -80, r: 5 + Math.random() * 7, leeft: 0, duur: 900 + Math.random() * 800, zwart: klem((gaar - 1.08) / 0.3) });
    }
    if (fase === "uit" && uitslag?.wat === "zwart" && Math.random() < dt * 0.02) damp.push({ x: Math.random() * 120 - 60, y: -190, r: 12, leeft: 0, duur: 1600, zwart: 1 });
    damp = damp.filter((d) => (d.leeft += dt) < d.duur);
    for (const d of damp) {
      const p = d.leeft / d.duur;
      const r = d.r * (1.7 + p * 3.4);
      c.globalAlpha = Math.sin(Math.PI * p);
      c.drawImage(wolkje(d.zwart > 0.66 ? 40 : d.zwart > 0.2 ? 130 : 255), d.x + Math.sin(p * 4 + d.r) * 12 - r, d.y - p * 130 - r, r * 2, r * 2);
    }
    c.globalAlpha = 1;
  }

  function tekenBon(c, w) {
    const p = zacht((tijd - sinds) / 260);
    if (fase !== "bakt") return;
    c.save();
    c.translate(w / 2 - 158 * S, buffet - 232 * S);
    c.scale(S, S);
    c.translate(0, (1 - p) * -30);
    c.globalAlpha = p;
    c.rotate(-0.04);
    knip(c, "#fffdf4", (k) => {
      k.moveTo(0, 0);
      k.lineTo(142, 0);
      k.lineTo(142, 50);
      for (let x = 142; x > 0; x -= 14.2) k.lineTo(x - 7.1, 56), k.lineTo(x - 14.2, 50);
      k.closePath();
    }, 1.4);
    schrijf(c, soort.naam, 71, soort.uitleg ? 25 : 33, { maat: 24, kleur: "#3a2620", letter: "Caveat", breed: 128 });
    if (soort.uitleg) schrijf(c, soort.uitleg, 71, 42, { maat: 13, kleur: "#7a5c4a", dik: 600, breed: 128 });
    c.restore();
  }

  function tekenUitslag(c, w) {
    if (!uitslag || fase === "bakt") return;
    const p = (tijd - sinds) / 1000;
    const op = veer(p / 0.42);
    c.save();
    c.translate(w / 2, buffet - (70 + 118 * op) * S);
    c.scale(S * (0.6 + 0.5 * op), S * (0.6 + 0.5 * op));
    c.rotate((1 - op) * 0.4 - 0.05);
    if (uitslag.wat === "goud") {
      c.save();
      c.rotate(scherm.rustig ? 0 : p * 0.5);
      c.fillStyle = `rgba(255,214,120,${0.3 * klem(p * 4)})`;
      for (let i = 0; i < 12; i++) {
        c.rotate(ROND / 12);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-13, -150);
        c.lineTo(13, -150);
        c.fill();
      }
      c.restore();
    }
    tekenTosti(c, uitslag.gaar, soort);
    c.restore();
    if (fase !== "open") return;
    const [titel, onder] = UITSLAG[uitslag.wat];
    c.save();
    c.globalAlpha = klem((p - 0.14) / 0.16);
    c.translate(w / 2, buffet + 84 * S);
    c.scale(S, S);
    schrijf(c, titel, 0, 0, { maat: 50, kleur: uitslag.wat === "goud" ? "#ffd97a" : "#fff6e4", letter: "Caveat" });
    if (uitslag.goed) schrijf(c, `${onder}, +${uitslag.erbij}`, 0, 27, { maat: 17, kleur: "#fff0dc", dik: 600 });
    c.restore();
  }

  /** Wat er al klaarligt, op een rijtje voor het buffet. */
  function tekenRij(c, w, h) {
    if (fase === "uit" || fase === "begin") return;
    const per = 8;
    const maat = 40 * S;
    const ruim = h - buffet - 140 * S;
    const laatste = rij.slice(-per * Math.max(1, Math.floor(ruim / (maat * 1.1))));
    laatste.forEach((d, i) => {
      const nu = i === laatste.length - 1 ? zacht((tijd - sinds) / 300) : 1;
      const lang = Math.min(per, laatste.length - Math.floor(i / per) * per);
      c.save();
      c.translate(w / 2 + ((i % per) - (lang - 1) / 2) * maat, buffet + 146 * S + Math.floor(i / per) * maat * 1.1);
      c.scale(0.25 * S * nu, 0.25 * S * nu);
      tekenTosti(c, d, SOORTEN[0]);
      c.restore();
    });
  }

  function teken(c, w, h, t, dt) {
    tijd = t;
    if (!achter) return;
    if (fase === "bakt") {
      gaar = ((t - sinds) / duur) ** 1.22;
      if (gaar > HEET) open();
    }
    if (fase === "open" && t - sinds > (uitslag.goed ? 1150 : 1000)) uitslag.goed ? volgende() : klaar();
    const wil = fase === "open" || fase === "uit" ? 1 : 0;
    klep += (wil - klep) * Math.min(1, dt / (wil ? 55 : 80));
    schok = Math.max(0, schok - dt / 420);

    c.save();
    if (schok && !scherm.rustig) c.translate(Math.sin(t / 16) * 7 * schok, 0);
    c.drawImage(achter, 0, 0, w, h);
    // Neon
    const flikker = !scherm.rustig && Math.sin(t / 900) > 0.985 ? 0.4 : 1;
    c.save();
    c.shadowColor = "#ff4f9a";
    c.shadowBlur = 26 * flikker;
    c.globalAlpha = 0.5 + 0.5 * flikker;
    schrijf(c, "late night", w / 2, Math.max(112, buffet - 372 * S), { maat: 50 * S, kleur: "#ffd9ec", letter: "Caveat" });
    c.restore();
    tekenBon(c, w);
    c.save();
    c.translate(w / 2 - 12 * S, buffet + 8 * S);
    c.scale(S, S);
    tekenIjzer(c, t);
    tekenDamp(c, dt);
    c.restore();
    tekenUitslag(c, w);
    tekenRij(c, w, h);
    c.restore();
  }

  begin();
  return {
    maat,
    teken,
    raak: (wat) => wat === "neer" && open(),
    toets: (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      open();
    },
    // Voor de test
    get stand() { return { fase, gaar, punten, aantal, soort: soort.naam, duur }; },
    zet: (g) => { sinds = tijd - g ** (1 / 1.22) * duur; },
  };
}
