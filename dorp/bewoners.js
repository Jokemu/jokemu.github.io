// Een handvol dorpsbewoners op de kade. Klein en rustig: ze lopen, fietsen, laten de hond uit,
// steken een paraplu op als het regent en liggen 's nachts in bed.

import { klem, toeval } from "./papier.js?v=2";

const HUID = ["#f0c9a8", "#e3b18a", "#b98058", "#8a5a3c"];
const HAAR = ["#3b2a20", "#6b4a2e", "#b98d52", "#8d8d90", "#24201f", "#9a4f2c"];
const JAS = ["#4a6378", "#7a4b42", "#5b6b4c", "#8a7046", "#54506e", "#3d4450", "#8c5f5c", "#4f7470"];
const BROEK = ["#2c3240", "#4a4238", "#38485c", "#2a2a2e"];
const PARAPLU = ["#3a4a63", "#8c3f38", "#50684f", "#c79a3e"];

const SOORTEN = ["wandelaar", "hond", "wandelaar", "fietser", "kind", "wandelaar", "hond", "fietser", "wandelaar"];

/** Maakt de bewoners voor een dorp met een kade van `van` tot `tot`. */
export function maakBewoners(van, tot) {
  const lang = tot - van;
  return SOORTEN.map((soort, i) => {
    const r = toeval(`bewoner-${i}`);
    const fiets = soort === "fietser";
    const stuk = fiets ? lang * 0.92 : Math.min(lang * 0.5, 260 + r() * 260);
    const begin = van + 14 + r() * Math.max(0, lang - stuk - 28);
    const kies = (lijst) => lijst[Math.floor(r() * lijst.length)];
    return {
      id: `bewoner-${i}`, soort: "bewoner", wie: soort, nummer: i,
      laag: "voor", y: 15 + (i % 4) * 1.9, breed: 30, hoog: 30, x: begin,
      route: { begin, stuk: fiets ? stuk : stuk, tempo: fiets ? 34 + r() * 8 : 7.5 + r() * 3, start: r() },
      kleur: { huid: kies(HUID), haar: kies(HAAR), jas: kies(JAS), broek: kies(BROEK), paraplu: kies(PARAPLU), sjaal: kies(["#c8452a", "#d8a746", "#3f7a8a", "#e7ddc8"]) },
      lengte: 0.93 + r() * 0.14, lang: r() < 0.5,
    };
  });
}

/** Hoeveel van hen er buiten zijn, van 0 tot 1. */
function drukte(uur, weer) {
  const dag = [0, 0, 0, 0, 0, 0.1, 0.25, 0.5, 0.75, 0.9, 1, 1, 1, 1, 1, 1, 1, 0.9, 0.7, 0.55, 0.45, 0.35, 0.22, 0.1];
  const [u, rest] = [Math.floor(uur) % 24, uur % 1];
  const nu = dag[u] + (dag[(u + 1) % 24] - dag[u]) * rest;
  return nu * (weer.onweer ? 0.2 : weer.regen > 0.5 ? 0.55 : weer.regen || weer.mist ? 0.75 : 1);
}

/** Zet iedereen op zijn plek voor dit moment. */
export function loopRond(items, t, datum, weer, stil) {
  const buiten = drukte(datum.getHours() + datum.getMinutes() / 60, weer) * SOORTEN.length;
  for (const b of items) {
    if (b.soort !== "bewoner") continue;
    b.zicht = klem(buiten - b.nummer);
    if (!b.zicht) continue;
    const { begin, stuk, tempo, start } = b.route;
    // Heen, even staan, terug, even staan
    const rust = b.wie === "fietser" ? 0.02 : 0.07;
    const p = (((stil ? 0 : (t / 1000) * tempo) / (stuk * 2)) * (1 - rust * 2) + start) % 1;
    const half = p < 0.5 ? p * 2 : (p - 0.5) * 2;
    const weg = klem(half / (1 - rust * 2));
    b.kant = p < 0.5 ? 1 : -1;
    b.loopt = weg < 1 && !stil;
    b.x = begin + (p < 0.5 ? weg : 1 - weg) * stuk;
    b.pas = (b.x * b.kant) / (b.wie === "fietser" ? 5.5 : 3.1);
  }
}

/** (0, 0) is de stoep. Kijkt naar rechts; beeld.js spiegelt hem als hij terugloopt. */
export function tekenBewoner(c, b, { licht, weer, t }) {
  const { huid, haar, jas, broek, paraplu, sjaal } = b.kleur;
  const koud = weer.temp < 7;
  const nat = weer.regen > 0 && !weer.regenboog;
  const vlak = (kleur, teken) => {
    c.fillStyle = licht(kleur);
    c.beginPath();
    teken();
    c.fill();
  };
  const lijn = (kleur, dik, punten) => {
    c.strokeStyle = licht(kleur);
    c.lineWidth = dik;
    c.beginPath();
    punten.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };
  c.lineCap = c.lineJoin = "round";
  c.fillStyle = "rgba(16,14,34,0.2)";
  c.beginPath();
  c.ellipse(0, 0.4, b.wie === "fietser" ? 13 : 5, 1.1, 0, 0, 7);
  c.fill();

  const hoofd = (x, y, s = 1) => {
    vlak(huid, () => c.arc(x, y, 2.35 * s, 0, 7));
    if (koud) {
      vlak(sjaal, () => c.arc(x, y - 0.4, 2.5 * s, Math.PI, 0));
      vlak(sjaal, () => c.rect(x - 2 * s, y + 1.9 * s, 3.8 * s, 1.3 * s));
    } else {
      vlak(haar, () => c.arc(x - 0.35 * s, y - 0.5, 2.5 * s, Math.PI * 0.84, Math.PI * 1.96));
      if (b.lang) vlak(haar, () => c.roundRect(x - 2.8 * s, y - 1.2, 1.8 * s, 4.4 * s, 0.9 * s));
    }
  };
  const mens = (x, s, fase) => {
    c.save();
    c.translate(x, 0);
    c.scale(s, s);
    const zwaai = b.loopt ? Math.sin(fase) : 0.12;
    lijn(broek, 2.1, [[0, -8.6], [-zwaai * 2.9, -0.8]]);
    lijn(broek, 2.1, [[0, -8.6], [zwaai * 2.9, -0.8]]);
    vlak(jas, () => c.roundRect(-2.7, -17.2, 5.4, koud ? 10.4 : 8.8, 2.1));
    lijn(jas, 1.7, [[0, -15.6], [-zwaai * 2.4 + 0.6, -10]]);
    hoofd(0.3, -19.6);
    if (nat && s > 0.8) {
      lijn("#3a3a40", 0.7, [[2.4, -11.5], [2.4, -27]]);
      lijn(jas, 1.6, [[0.6, -15], [2.4, -12]]);
      vlak(paraplu, () => {
        c.arc(2.4, -24.4, 7.6, Math.PI, 0);
        for (let i = 2; i >= 0; i--) c.quadraticCurveTo(-5.2 + i * 5.07 + 2.5, -26, -5.2 + i * 5.07, -24.4);
      });
    }
    c.restore();
  };

  if (b.wie === "fietser") {
    for (const wx of [-7, 7]) {
      c.strokeStyle = licht("#24262e");
      c.lineWidth = 1.1;
      c.beginPath();
      c.arc(wx, -4.9, 4.7, 0, 7);
      c.stroke();
    }
    lijn(sjaal, 1.2, [[-7, -4.9], [-0.6, -4.9], [5.4, -12.4], [-3.4, -11.6], [-0.6, -4.9]]);
    lijn(sjaal, 1.2, [[7, -4.9], [5.2, -13.6], [3, -14.4]]);
    lijn("#24262e", 1.6, [[-5, -13.2], [-1.8, -13.2]]);
    for (const d of [0, Math.PI]) {
      const [vx, vy] = [-0.6 + Math.cos(b.pas + d) * 2.2, -4.9 + Math.sin(b.pas + d) * 2.2];
      lijn(broek, 1.9, [[-3, -13.6], [1.8 + (vx + 0.6) * 0.3, -9.4 + (vy + 4.9) * 0.3], [vx, vy]]);
    }
    c.save();
    c.translate(-3, -13.4);
    c.rotate(0.24);
    vlak(jas, () => c.roundRect(-2.4, -8.8, 4.9, 9.4, 2));
    c.restore();
    lijn(jas, 1.6, [[-0.6, -20], [3.2, -15]]);
    hoofd(0.2, -24.2);
    return;
  }
  if (b.wie === "kind") {
    mens(-3, b.lengte, b.pas);
    mens(5, 0.62, b.pas * 1.5);
    return;
  }
  mens(0, b.lengte, b.pas);
  if (b.wie === "hond") {
    const vacht = b.nummer % 2 ? "#8a6238" : "#3a322c";
    const dribbel = b.loopt ? Math.sin(b.pas * 1.9) : 0;
    c.strokeStyle = licht("#5a4a3c");
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(2, -10);
    c.quadraticCurveTo(7, -5, 13, -5.6);
    c.stroke();
    for (const [px, f] of [[10, 1], [15, -1]]) lijn(vacht, 1.1, [[px, -3], [px + dribbel * f * 1.4, -0.4]]);
    vlak(vacht, () => c.roundRect(8.4, -5.4, 8, 3.2, 1.5));
    vlak(vacht, () => c.arc(17, -6, 1.9, 0, 7));
    vlak(vacht, () => c.rect(17.6, -6.2, 2.2, 1.4));
    lijn(vacht, 0.9, [[8.8, -5], [6.8, -7.4 + Math.sin(t / 130) * 0.8]]);
  }
}
