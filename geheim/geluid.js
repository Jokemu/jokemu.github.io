// ============================================================================
//  VERRASSING. Wil je er zelf achter komen, op 19 januari of 23 juni? Lees dan niet verder.
// ============================================================================

// Een speeldoosje, gemaakt met losse tonen. Er wordt geen geluidsbestand geladen.

const toon = (n) => 440 * 2 ** ((n - 69) / 12);

export function maakGeluid() {
  let ctx = null;
  let bus = null;
  let uit = false;
  let klok = 0;

  function wakker() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      bus = ctx.createGain();
      bus.gain.value = uit ? 0 : 0.5;
      // een beetje galm, zodat het klinkt als een doosje in een kamer
      const galm = ctx.createDelay(1);
      const terug = ctx.createGain();
      const zacht = ctx.createBiquadFilter();
      galm.delayTime.value = 0.23;
      terug.gain.value = 0.32;
      zacht.type = "lowpass";
      zacht.frequency.value = 2400;
      bus.connect(ctx.destination);
      bus.connect(galm);
      galm.connect(zacht).connect(terug).connect(galm);
      terug.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }

  /** Eén tik van het speeldoosje. */
  function tik(noot, { over = 0, hard = 0.3, lang = 1.5 } = {}) {
    if (uit || !wakker()) return;
    const t = ctx.currentTime + over;
    for (const [keer, deel, uitklink] of [[1, 1, lang], [2.76, 0.28, lang * 0.4], [5.4, 0.1, lang * 0.2]]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = toon(noot) * keer;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(hard * deel, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0004, t + uitklink);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + uitklink + 0.05);
    }
  }

  /** Ruis: voor een knal, een plons of een zucht wind. */
  function ruis({ over = 0, hard = 0.3, lang = 0.25, hoog = 1200, soort = "lowpass", naar = null } = {}) {
    if (uit || !wakker()) return;
    const t = ctx.currentTime + over;
    const n = Math.ceil(ctx.sampleRate * lang);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const bron = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    bron.buffer = buf;
    f.type = soort;
    f.frequency.setValueAtTime(hoog, t);
    if (naar) f.frequency.exponentialRampToValueAtTime(naar, t + lang);
    g.gain.value = hard;
    bron.connect(f).connect(g).connect(bus);
    bron.start(t);
  }

  return {
    tik,
    ruis,
    knal: () => ruis({ hard: 0.5, lang: 0.09, hoog: 3200 }),
    plons: () => ruis({ hard: 0.28, lang: 0.35, hoog: 1500, naar: 300 }),
    /** Het verjaardagsliedje, één keer. Geeft terug hoe lang het duurt. */
    lied() {
      const maat = 0.42;
      const noten = [
        [67, 0.75], [67, 0.25], [69, 1], [67, 1], [72, 1], [71, 2],
        [67, 0.75], [67, 0.25], [69, 1], [67, 1], [74, 1], [72, 2],
        [67, 0.75], [67, 0.25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
        [77, 0.75], [77, 0.25], [76, 1], [72, 1], [74, 1], [72, 3],
      ];
      const onder = [[0, 48], [3, 55], [6, 55], [9, 48], [12, 48], [15, 53], [18, 55], [21, 48]];
      let t = 0.1;
      for (const [n, duur] of noten) {
        tik(n + 5, { over: t, hard: 0.24, lang: 1.9 });
        t += duur * maat;
      }
      for (const [m, n] of onder) tik(n + 5, { over: 0.1 + (m + 1) * maat, hard: 0.13, lang: 2.2 });
      return t;
    },
    /** Zacht getingel op de achtergrond; roep dit elke tel aan. */
    getingel(ladder, dt) {
      klok -= dt;
      if (klok > 0) return;
      klok = 0.35 + Math.random() * 1.5;
      tik(ladder[Math.floor(Math.random() * ladder.length)], { hard: 0.07, lang: 2.6 });
    },
    wakker,
    zetUit(waarde) {
      uit = waarde;
      if (bus) bus.gain.value = uit ? 0 : 0.5;
    },
    get uit() {
      return uit;
    },
    stop() {
      ctx?.close?.();
      ctx = null;
    },
  };
}
