// De radio van de 924. Op 19 januari jaren 80, op 23 juni techno.
//
// Er zit geen bestaand nummer in: alles wordt hier zelf in elkaar gezet met losse tonen en ruis.
// De muziek begint vanzelf, maar een browser laat geluid pas door na de eerste aanraking (`wek`).
// De auto veert ook zonder geluid op de maat; klinkt de radio wel, dan loopt hij precies gelijk.

import { klem } from "./papier.js?v=2";

const BPM = { pop: 118, techno: 145 };
const MATEN = 16; // na zoveel maten begint het weer vooraan
const STIL = [13, 14, 15]; // techno: hier valt de kick weg, en daarna komt hij terug
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

/** In welke tel we zitten als er geen geluid aan staat. `t` is in milliseconden. */
export const telZonderGeluid = (soort, t) => (t / 60000) * BPM[soort];

/**
 * Hoe de auto erbij hangt op deze tel: `y` omhoog, `draai` van neus naar kont, `wiel` als hij helemaal
 * van de grond komt, en `plat` voor de klap als hij neerkomt.
 */
export function veerstand(soort, tel) {
  const f = tel - Math.floor(tel);
  if (soort === "pop") return { y: -2.9 * Math.abs(Math.sin(Math.PI * f)), draai: 0.014 * Math.sin(Math.PI * tel), wiel: 0, plat: 1 };
  const maat = Math.floor(tel / 4) % MATEN;
  if (STIL.includes(maat)) {
    // spanning opbouwen: steeds sneller trillen
    const op = (maat - STIL[0] + (tel % 4) / 4) / STIL.length;
    return { y: -0.8 - Math.abs(Math.sin(tel * Math.PI * (2 + Math.floor(op * 3) * 2))) * (0.8 + op * 2), draai: 0.006 * Math.sin(tel * 25), wiel: 0, plat: 1 };
  }
  const sprong = 4 * f * (1 - f);
  const hoog = Math.floor(tel) % 4 === 3 || (maat === 0 && tel % 4 < 1); // elke vierde tel van de grond
  return { y: -7.4 * sprong, draai: 0.055 * Math.sin(Math.PI * tel), wiel: hoog ? -7 * sprong : 0, plat: 1 - 0.07 * Math.exp(-f * 9) };
}

export function maakRadio() {
  let ctx, uit, filter, volume, naast, galm, ruisBuf;
  let soort = null;
  let begin = 0;
  let stap = 0;
  let wekker = 0;
  let kapot = false;

  function bouw() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const pers = ctx.createDynamicsCompressor();
    pers.threshold.value = -14;
    pers.ratio.value = 5;
    volume = ctx.createGain();
    volume.gain.value = 0;
    filter = ctx.createBiquadFilter(); // verder weg klinkt hij doffer
    filter.type = "lowpass";
    filter.frequency.value = 18000;
    pers.connect(filter).connect(volume).connect(ctx.destination);
    uit = pers;
    naast = ctx.createGain(); // alles behalve de kick, zodat dat opzij gaat als hij slaat
    naast.connect(uit);
    galm = ctx.createDelay(1);
    const terug = ctx.createGain();
    const dof = ctx.createBiquadFilter();
    terug.gain.value = 0.38;
    dof.type = "lowpass";
    dof.frequency.value = 2600;
    galm.connect(dof).connect(terug).connect(galm);
    terug.connect(naast);
    const n = ctx.sampleRate;
    ruisBuf = ctx.createBuffer(1, n, n);
    const d = ruisBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }

  // ---------- Klanken ----------

  const env = (t, hard, aan, lang, naar = naast) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(hard, t + aan);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lang);
    g.connect(naar);
    return g;
  };
  function golf(vorm, f, t, lang, naar, ontstem = 0) {
    const o = ctx.createOscillator();
    o.type = vorm;
    o.frequency.setValueAtTime(f, t);
    o.detune.value = ontstem;
    o.connect(naar);
    o.start(t);
    o.stop(t + lang + 0.03);
    return o;
  }
  function ruis(t, lang, hard, type, freq, { q = 0.8, aan = 0.001, naar = naast, vast = 0 } = {}) {
    const b = ctx.createBufferSource();
    b.buffer = ruisBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(hard, t + aan);
    if (vast) {
      // zoals de snaren uit de jaren 80: lang en dan ineens afgekapt
      g.gain.linearRampToValueAtTime(hard * 0.55, t + vast);
      g.gain.linearRampToValueAtTime(0.0001, t + vast + 0.02);
    } else g.gain.exponentialRampToValueAtTime(0.0001, t + lang);
    b.connect(f).connect(g).connect(naar);
    b.start(t, Math.random() * 0.5);
    b.stop(t + lang + 0.05);
    return f;
  }
  const bocht = new Float32Array(1024).map((_, i) => Math.tanh((i / 511.5 - 1) * 5));
  function vervorm(naar) {
    const w = ctx.createWaveShaper();
    w.curve = bocht;
    w.connect(naar);
    return w;
  }
  function trom(t, van, tot, val, lang, hard, vuil) {
    const g = env(t, hard, 0.002, lang, uit);
    const o = golf("sine", van, t, lang, vuil ? vervorm(g) : g);
    o.frequency.exponentialRampToValueAtTime(tot, t + val);
  }
  /** Opzij voor de kick. */
  function duik(t, diep, lang) {
    naast.gain.setValueAtTime(diep, t);
    naast.gain.linearRampToValueAtTime(1, t + lang);
  }

  // ---------- Jaren 80 ----------

  const AKKOORD = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]; // Am F C G
  const REFREIN = [[53, 57, 60], [55, 59, 62], [57, 60, 64], [52, 56, 59]]; // F G Am E
  // [stap in vier maten, noot, lengte in stappen]
  const MELODIE = [
    [0, 72, 3], [3, 74, 3], [6, 76, 6], [14, 72, 2], [16, 74, 3], [19, 71, 3], [22, 67, 8],
    [32, 76, 3], [35, 77, 3], [38, 76, 4], [42, 74, 2], [44, 72, 4], [48, 71, 6], [54, 68, 4], [58, 71, 5],
  ];
  function pop(s, t, d) {
    const maat = Math.floor(s / 16);
    const i = s % 16;
    const ref = maat >= 8;
    const ak = (ref ? REFREIN : AKKOORD)[maat % 4];
    const vul = maat % 8 === 7 && i >= 8;
    if (i === 0 || i === 8 || (i === 10 && maat % 2)) {
      trom(t, 150, 46, 0.09, 0.26, 0.95);
      duik(t, 0.72, 0.14);
    }
    if ((i === 4 || i === 12) && !vul) {
      ruis(t, 0.24, 0.5, "bandpass", 1900, { q: 0.5, vast: 0.17 });
      trom(t, 230, 170, 0.05, 0.12, 0.4);
    }
    if (vul && i % 2 === 0) trom(t, 260 - (i - 8) * 18, 120 - (i - 8) * 7, 0.14, 0.32, 0.75);
    if (i % 2 === 0) ruis(t, i % 4 === 2 ? 0.09 : 0.035, 0.13, "highpass", 8200);
    // bas in achtsten, met het octaaf erbij
    if (i % 2 === 0) {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(1100, t);
      f.frequency.exponentialRampToValueAtTime(300, t + d * 1.8);
      f.connect(env(t, 0.36, 0.004, d * 1.9));
      const n = ak[0] - 24 + (i % 4 === 2 ? 12 : 0);
      golf("sawtooth", hz(n), t, d * 1.9, f);
      golf("square", hz(n), t, d * 1.9, f, 6);
    }
    // zwevende toetsen
    if (i === 0) {
      const lang = d * 15.5;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(700, t);
      f.frequency.linearRampToValueAtTime(ref ? 2600 : 1500, t + lang * 0.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.052, t + 0.09);
      g.gain.setValueAtTime(0.052, t + lang - 0.12);
      g.gain.linearRampToValueAtTime(0.0001, t + lang);
      f.connect(g).connect(naast);
      for (const n of ak) for (const o of [-9, 8]) golf("sawtooth", hz(n + 12), t, lang, f, o);
    }
    // koperstoten in het refrein
    if (ref && [0, 3, 6, 10].includes(i)) {
      const g = env(t, 0.07, 0.008, d * 2.2);
      g.connect(galm);
      for (const n of ak) for (const o of [-6, 7]) golf("sawtooth", hz(n + 12), t, d * 2.2, g, o);
    }
    // gitaar: eerst afgedempt, in het refrein open
    if (ref ? i === 0 : maat >= 4 && i % 2 === 0) {
      const lang = ref ? d * 15 : d * 1.3;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = ref ? 3400 : 1500;
      f.connect(env(t, ref ? 0.12 : 0.1, 0.006, lang));
      const w = vervorm(f);
      const g = ctx.createGain();
      g.gain.value = 0.5;
      g.connect(w);
      for (const n of [ak[0] - 12, ak[0] - 5, ak[0]]) golf("sawtooth", hz(n), t, lang, g, n % 5);
    }
    // melodie, met een beetje vibrato en echo
    if (ref) {
      const deze = MELODIE.find(([k]) => k === (maat % 4) * 16 + i);
      if (deze) {
        const lang = d * deze[2] * 1.15;
        const g = env(t, 0.13, 0.012, lang);
        g.connect(galm);
        for (const o of [-5, 5]) {
          const osc = golf("sawtooth", hz(deze[1] + 12), t, lang, g, o);
          const v = ctx.createOscillator();
          const vg = ctx.createGain();
          v.frequency.value = 5.6;
          vg.gain.setValueAtTime(0, t);
          vg.gain.linearRampToValueAtTime(9, t + Math.min(lang, 0.4));
          v.connect(vg).connect(osc.detune);
          v.start(t);
          v.stop(t + lang);
        }
      }
    } else if (maat >= 2) {
      // loopje van losse tonen
      const g = env(t, 0.045, 0.003, d * 1.6);
      g.connect(galm);
      golf("square", hz(ak[[0, 1, 2, 1][i % 4]] + 24), t, d * 1.6, g);
    }
  }

  // ---------- Techno ----------

  const ZUUR = [0, 0, 12, 0, 3, 0, 0, 10, 0, 12, 0, 0, 5, 3, 0, -2];
  function techno(s, t, d) {
    const maat = Math.floor(s / 16);
    const i = s % 16;
    const stil = STIL.includes(maat);
    if (!stil && i % 4 === 0) {
      trom(t, 260, 47, 0.055, 0.3, 1, true);
      ruis(t, 0.02, 0.25, "highpass", 3000, { naar: uit });
      duik(t, 0.18, d * 3.2);
    }
    // gerommel tussen de kicks
    if (!stil && i % 4) {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 130;
      f.connect(env(t, 0.5, 0.01, d * 1.1));
      golf("sawtooth", hz(33), t, d * 1.1, f);
    }
    if (!stil && i % 4 === 2) ruis(t, 0.13, 0.26, "highpass", 7600);
    if (maat >= 2 && !stil) ruis(t, 0.022, i % 2 ? 0.05 : 0.09, "highpass", 10500);
    if (maat >= 4 && !stil && i % 8 === 4) {
      ruis(t, 0.17, 0.42, "bandpass", 1500, { q: 0.9 });
      ruis(t + 0.011, 0.1, 0.2, "bandpass", 2300, { q: 1.2 });
    }
    // zuur baslijntje dat langzaam open gaat
    if (maat >= 1) {
      const open = 0.5 - 0.5 * Math.cos((s / (MATEN * 16)) * Math.PI * 4);
      const accent = [2, 7, 9, 12].includes(i);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.Q.value = 15;
      const top = 420 + open * 2600 + (accent ? 900 : 0) + (stil ? (maat - 12) * 700 : 0);
      f.frequency.setValueAtTime(top, t);
      f.frequency.exponentialRampToValueAtTime(190, t + d * 1.2);
      f.connect(env(t, accent ? 0.2 : 0.13, 0.003, d * 1.25));
      golf("sawtooth", hz(45 + ZUUR[i]), t, d * 1.25, f);
    }
    // ravestoot met echo
    if (maat >= 8 && !stil && (i === 3 || i === 11 || (maat % 2 && i === 14))) {
      const g = env(t, 0.075, 0.004, 0.2);
      g.connect(galm);
      for (const n of [57, 60, 64, 67]) for (const o of [-14, 0, 13]) golf("sawtooth", hz(n + (maat % 4 === 3 ? -2 : 0)), t, 0.2, g, o);
    }
    if (stil) {
      // roffel en wind die oplopen naar de klap
      const op = (s - STIL[0] * 16) / (STIL.length * 16);
      if (op < 0.4 ? i % 4 === 0 : op < 0.75 ? i % 2 === 0 : true) ruis(t, 0.09, 0.1 + op * 0.28, "bandpass", 1500 + op * 1800, { q: 0.7 });
      if (s === STIL[0] * 16) {
        const lang = d * 16 * STIL.length;
        const f = ruis(t, lang, 0.0001, "bandpass", 500, { q: 2.4 });
        f.frequency.exponentialRampToValueAtTime(7000, t + lang);
        for (let k = 0; k < STIL.length; k++) ruis(t + d * 16 * k, d * 17, 0.05 + k * 0.05, "bandpass", 900 + k * 1700, { q: 1.6, aan: d * 14 });
      }
    }
    if (s === 0 || s === 128) ruis(t, 1.6, 0.3, "highpass", 5200);
  }

  // ---------- Afspelen ----------

  function plan() {
    const d = 60 / BPM[soort] / 4;
    if (begin + stap * d < ctx.currentTime - 0.3) stap = Math.ceil((ctx.currentTime - begin) / d); // even weg geweest
    while (begin + stap * d < ctx.currentTime + 0.24) {
      const t = Math.max(ctx.currentTime, begin + stap * d);
      (soort === "pop" ? pop : techno)(stap % (MATEN * 16), t, d);
      stap++;
    }
  }

  const radio = {
    get speelt() {
      return soort;
    },
    aan(welke) {
      if (soort === welke || kapot) return;
      try {
        if (!ctx) bouw();
      } catch {
        kapot = true; // geen geluid op dit apparaat, dan veert hij alleen
        return;
      }
      ctx.resume();
      soort = welke;
      galm.delayTime.value = (60 / BPM[soort]) * 0.75;
      begin = ctx.currentTime + 0.08;
      stap = 0;
      clearInterval(wekker);
      wekker = setInterval(plan, 70);
      plan();
    },
    /** Roep dit aan bij een aanraking, tot het geluid loopt. */
    wek() {
      if (soort && ctx.state !== "running") ctx.resume();
    },
    uit() {
      if (!soort) return;
      soort = null;
      clearInterval(wekker);
      volume.gain.cancelScheduledValues(ctx.currentTime);
      volume.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      setTimeout(() => !soort && ctx.suspend(), 400);
    },
    /** `dichtbij` loopt van 0 (ver weg) tot 1 (ernaast). */
    afstand(dichtbij) {
      if (!soort) return;
      const v = klem(dichtbij);
      volume.gain.setTargetAtTime(v ** 1.6 * 0.6, ctx.currentTime, 0.12);
      filter.frequency.setTargetAtTime(350 + v ** 2 * 17000, ctx.currentTime, 0.12);
    },
    /** De tel van nu, gelijk met wat je hoort. */
    tel() {
      return soort && ctx.state === "running" ? Math.max(0, ((ctx.currentTime - begin - (ctx.outputLatency || ctx.baseLatency || 0)) * BPM[soort]) / 60) : null;
    },
    /** Alleen om te testen: een stuk muziek uitrekenen zonder het af te spelen. */
    _reken: async (welke, seconden) => {
      const echt = [ctx, soort];
      const O = new OfflineAudioContext(1, 44100 * seconden, 44100);
      const AC = window.AudioContext;
      window.AudioContext = function () {
        return O;
      };
      bouw();
      window.AudioContext = AC;
      volume.gain.value = 0.6;
      soort = welke;
      galm.delayTime.value = (60 / BPM[welke]) * 0.75;
      const d = 60 / BPM[welke] / 4;
      for (let s = 0; s * d < seconden; s++) (welke === "pop" ? pop : techno)(s % (MATEN * 16), s * d, d);
      const klaar = await O.startRendering();
      [ctx, soort] = echt;
      return klaar.getChannelData(0);
    },
  };
  return radio;
}
