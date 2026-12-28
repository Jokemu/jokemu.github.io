// Het slagveld: stapel de kar in de supermarkt, terwijl klanten iets willen.
//
// Slepen schuift, tikken draait, naar beneden vegen laat vallen. Een volle laag is een gevuld vak en verdwijnt.
// Tik een klant aan om te helpen. Doe je dat niet, dan zet hij zijn mandje op je kar.

import { klem, maakVel, meng, toeval } from "../papier.js?v=3";
import { ROND, knip, schrijf, schrijfBlok, zacht } from "./spel.js?v=3";

const B = 7;
const R = 11;

// Elke doos: de vakjes, en hoe één vakje eruitziet. x en y lopen van 0 tot 1.
const DOZEN = {
  tripel: { kleur: "#8a3b2a", vakken: [[0, 0], [1, 0], [0, 1], [1, 1]], op(p) { for (const [x, y] of [[8, 8], [22, 8], [8, 22], [22, 22]]) p.bol("#3b1d14", x, y, 5.4, { diep: 0.2, rand: 0 }), p.bol("#e4b94f", x, y, 3.6, { diep: 0.4 }); } },
  stokbrood: { kleur: "#dba75c", vakken: [[0, 0], [1, 0], [2, 0], [3, 0]], op(p) { for (const x of [8, 19]) p.lijn("rgba(255,236,196,0.9)", 2.6, [[x, 21], [x + 5, 9]]); } },
  bananen: { kleur: "#4f86b8", vakken: [[0, 0], [0, 1], [0, 2], [1, 2]], op(p) { p.vorm("#f4d03f", (c) => { c.moveTo(6, 11); c.quadraticCurveTo(10, 25, 25, 20); c.quadraticCurveTo(14, 19, 10, 9); c.closePath(); }, { diep: 0.5 }); } },
  melk: { kleur: "#e9edf2", vakken: [[1, 0], [1, 1], [1, 2], [0, 2]], op(p) { p.blok("#3c78c2", 9, 8, 12, 15, { rond: 2, diep: 0.4 }); p.blok("#ffffff", 9, 13, 12, 5, { diep: 0, rand: 0 }); } },
  kaas: { kleur: "#f0b93c", vakken: [[0, 0], [1, 0], [2, 0], [1, 1]], op(p) { for (const [x, y, r] of [[9, 10, 3.4], [21, 18, 4.2], [10, 22, 2.2]]) p.bol("#cf9322", x, y, r, { diep: 0, rand: 0 }); } },
  tomaten: { kleur: "#5b8f55", vakken: [[1, 0], [2, 0], [0, 1], [1, 1]], op(p) { for (const [x, y] of [[9, 9], [21, 10], [10, 21], [21, 22]]) p.bol("#d2402f", x, y, 5, { diep: 0.4 }); } },
  koffie: { kleur: "#7a4a6d", vakken: [[0, 0], [1, 0], [1, 1], [2, 1]], op(p) { p.vorm("#f3e6d2", (c) => c.ellipse(15, 15, 6, 8, 0.5, 0, ROND), { diep: 0.4 }); p.lijn("#7a4a6d", 1.6, [[12, 9.6], [15.4, 15], [18, 20.4]]); } },
  hagelslag: { kleur: "#f4e3c3", vakken: [[0, 0], [1, 0]], op(p) { const r = toeval("hagel"); for (let i = 0; i < 13; i++) { const [x, y, h] = [5 + r() * 20, 5 + r() * 20, r() * 3]; p.lijn("#5a3220", 2, [[x, y], [x + Math.cos(h) * 3.4, y + Math.sin(h) * 3.4]]); } } },
  mandje: { kleur: "#2f6fb0", vakken: [[0, 0]], op(p) { for (const x of [8, 15, 22]) p.lijn("rgba(255,255,255,0.5)", 1.8, [[x, 13], [x, 25]]); p.lijn("#22262d", 2.4, [[5, 9], [25, 9]]); } },
};
const NAMEN = Object.keys(DOZEN).filter((n) => n !== "mandje");

const KLANTEN = [
  ["Waar ligt de bloem?", "U staat ervoor."],
  ["Is dit in de bonus?", "Vorige week wel."],
  ["Heb je achter nog meer?", "Achter is een muur."],
  ["Waar staat de hagelslag?", "Gangpad vier."],
  ["Is dit brood van vandaag?", "Voel maar, nog warm."],
  ["Doet de flessenmachine het?", "Nu weer wel."],
  ["Waar zijn de eieren?", "Niet bij de kip."],
  ["Werk je hier?", "Helaas wel."],
  ["Kan kassa vier open?", "Ik ga even bellen."],
  ["Is dit glutenvrij?", "Dat is een krat bier."],
  ["Mag ik er even langs?", "Rijdt u maar."],
  ["Hebben jullie ook halve?", "Halve wat?"],
  ["Hoe laat gaan jullie dicht?", "In mijn hart nu al."],
  ["Zijn deze avocado's rijp?", "Over een kwartier."],
];

const draaiVakken = (v) => {
  const h = Math.max(...v.map((q) => q[1])) + 1;
  return v.map(([x, y]) => [h - 1 - y, x]);
};

export function maakSpel(scherm) {
  let W = 0;
  let H = 0;
  let G = 40;
  let X = 0;
  let Y = 0;
  let dpr = 1;
  let S = 1;
  let achter = null;
  let tegels = {};
  let bord = [];
  let doos = null;
  let straks = null;
  let zak = [];
  let fase = "begin"; // begin, speelt, uit
  let punten = 0;
  let lagen = 0;
  let geholpen = 0;
  let valt = 0;
  let klant = null;
  let klantOver = 0;
  let laatste = null;
  let weg = []; // lagen die net gevuld zijn
  let zwevend = []; // tekstjes met punten
  let greep = null;
  let tijd = 0;
  let schok = 0;
  let nummer = 0;

  const leegBord = () => Array.from({ length: R }, () => Array(B).fill(null));
  const tempo = () => Math.max(130, 820 * 0.86 ** Math.floor(lagen / 5));

  function tabel() {
    const { jij, ander, naamAnder } = scherm.scores;
    return [["Jouw record", jij.slagveld ? String(jij.slagveld) : "nog geen"], ...(ander?.slagveld ? [[`Record van ${naamAnder}`, String(ander.slagveld)]] : [])];
  }

  function begin() {
    bord = leegBord();
    scherm.blad({
      titel: "Het slagveld",
      regels: ["Stapel de kar. Slepen schuift, tikken draait, omlaag vegen laat vallen.", "Klant? Tik hem aan. Anders zet hij zijn mandje op je kar."],
      tabel: tabel(),
      knoppen: [["Beginnen", start]],
    });
  }

  function start() {
    bord = leegBord();
    punten = lagen = geholpen = 0;
    zak = [];
    weg = [];
    zwevend = [];
    klant = null;
    klantOver = 6500;
    straks = pak();
    fase = "speelt";
    scherm.blad(null);
    toon();
    nieuweDoos();
  }

  const toon = () => scherm.stand(`${punten} ${punten === 1 ? "punt" : "punten"}`);

  /** Alle soorten komen voorbij voordat er een terugkomt. */
  function pak() {
    if (!zak.length) zak = [...NAMEN].sort(() => Math.random() - 0.5);
    return zak.pop();
  }

  function nieuweDoos() {
    const naam = straks;
    straks = pak();
    const vakken = DOZEN[naam].vakken;
    const b = Math.max(...vakken.map((v) => v[0])) + 1;
    doos = { naam, vakken, x: Math.floor((B - b) / 2), y: 0, zx: 0, zy: -1 };
    valt = 0;
    greep = greep && { ...greep, kolom: doos.x, bx: greep.x };
    if (!past(doos)) einde();
  }

  function past({ vakken, x, y }) {
    return vakken.every(([vx, vy]) => vx + x >= 0 && vx + x < B && vy + y < R && (vy + y < 0 || !bord[vy + y][vx + x]));
  }

  function schuif(dx) {
    if (!doos || !past({ ...doos, x: doos.x + dx })) return false;
    doos.x += dx;
    doos.zx -= dx;
    return true;
  }

  function draai() {
    if (!doos) return;
    const vakken = draaiVakken(doos.vakken);
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]])
      if (past({ vakken, x: doos.x + dx, y: doos.y + dy })) {
        Object.assign(doos, { vakken, x: doos.x + dx, y: doos.y + dy });
        if (greep) Object.assign(greep, { kolom: doos.x, bx: greep.x });
        return scherm.tril(8);
      }
  }

  function zakEen() {
    if (past({ ...doos, y: doos.y + 1 })) {
      doos.y++;
      doos.zy--;
      return true;
    }
    leg();
    return false;
  }

  function laatVallen() {
    if (!doos) return;
    let n = 0;
    while (past({ ...doos, y: doos.y + 1 })) doos.y++, n++;
    schok = klem(n / 8, 0.25, 1);
    scherm.tril(16);
    leg();
  }

  function leg() {
    const { naam, vakken, x, y } = doos;
    const id = ++nummer;
    for (const [vx, vy] of vakken) if (vy + y >= 0) bord[vy + y][vx + x] = { naam, id };
    const boven = vakken.some(([, vy]) => vy + y < 0);
    doos = null;
    if (boven) return einde();
    ruim();
    if (fase === "speelt") nieuweDoos();
  }

  function ruim() {
    const vol = bord.map((rij, i) => (rij.every(Boolean) ? i : -1)).filter((i) => i >= 0);
    if (!vol.length) return;
    for (const i of vol) weg.push({ i, rij: bord[i], sinds: tijd });
    bord = [...vol.map(() => Array(B).fill(null)), ...bord.filter((_, i) => !vol.includes(i))];
    const erbij = [0, 10, 30, 60, 100][vol.length];
    punten += erbij;
    lagen += vol.length;
    zwevend.push({ tekst: vol.length > 1 ? `${vol.length} lagen, +${erbij}` : `+${erbij}`, x: X + (B * G) / 2, y: Y + vol[0] * G, sinds: tijd });
    scherm.tril([14, 30, 14]);
    toon();
  }

  function einde() {
    fase = "uit";
    doos = null;
    klant = null;
    greep = null;
    schok = 1;
    scherm.tril([40, 60, 40]);
    const beter = punten > (scherm.scores.jij.slagveld || 0);
    if (beter) scherm.bewaar({ slagveld: punten });
    setTimeout(() => {
      if (fase !== "uit") return;
      scherm.blad({
        titel: beter ? `${punten} punten, een record` : `${punten} ${punten === 1 ? "punt" : "punten"}`,
        regels: [`De kar zit vol. Je vulde ${lagen} ${lagen === 1 ? "laag" : "lagen"} en hielp ${geholpen} ${geholpen === 1 ? "klant" : "klanten"}.`],
        tabel: tabel(),
        knoppen: [["Nog een keer", start], ["Sluiten", scherm.sluit]],
      });
    }, 900);
  }

  // ---------- Klanten ----------

  function nieuweKlant() {
    let n;
    do n = Math.floor(Math.random() * KLANTEN.length);
    while (n === laatste);
    laatste = n;
    const r = Math.random;
    klant = {
      vraag: KLANTEN[n][0],
      antwoord: KLANTEN[n][1],
      sinds: tijd,
      geduld: Math.max(3600, 6200 - lagen * 60),
      fase: "vraagt",
      huid: ["#f0c9a8", "#eab48c", "#c98d62", "#8d5a3b"][Math.floor(r() * 4)],
      haar: ["#5a3a26", "#2a2224", "#c9a15e", "#a8a4a0", "#8d4a2b"][Math.floor(r() * 5)],
      jas: ["#6d2431", "#2f5a58", "#c78a3b", "#4a5f8a", "#7a4a6d"][Math.floor(r() * 5)],
      lang: r() < 0.5,
      bril: r() < 0.35,
      muts: r() < 0.22,
    };
  }

  function help() {
    if (klant?.fase !== "vraagt") return false;
    Object.assign(klant, { fase: "geholpen", sinds: tijd });
    punten += 5;
    geholpen++;
    zwevend.push({ tekst: "+5", x: 62 * S, y: Y - 60 * S, sinds: tijd });
    scherm.tril(10);
    toon();
    return true;
  }

  function mandje() {
    // Op een plek waar het nog kan, liefst niet de hoogste stapel
    const hoogte = (x) => bord.findIndex((rij) => rij[x]);
    const kan = [...Array(B).keys()].filter((x) => hoogte(x) === -1 || hoogte(x) > 2);
    if (!kan.length) return;
    const x = kan[Math.floor(Math.random() * kan.length)];
    const y = (hoogte(x) === -1 ? R : hoogte(x)) - 1;
    if (doos?.vakken.some(([vx, vy]) => vx + doos.x === x && vy + doos.y >= y)) return;
    bord[y][x] = { naam: "mandje", id: ++nummer, sinds: tijd };
    schok = 0.4;
    scherm.tril(30);
    ruim();
  }

  function werkKlant(dt) {
    if (!klant) {
      if ((klantOver -= dt) < 0) nieuweKlant();
      return;
    }
    const lang = tijd - klant.sinds;
    if (klant.fase === "vraagt" && lang > klant.geduld) {
      Object.assign(klant, { fase: "boos", sinds: tijd });
      mandje();
    } else if (klant.fase !== "vraagt" && lang > 1500) {
      klant = null;
      klantOver = 6000 + Math.random() * 6500;
    }
  }

  // ---------- Aanraken ----------

  function raak(wat, x, y, e) {
    if (fase !== "speelt") return;
    if (wat === "neer") {
      if (y < Y - 6 && klant && help()) return;
      greep = { id: e.pointerId, bx: x, by: y, x, y, sinds: tijd, kolom: doos?.x ?? 0, versleept: false, klaar: false };
      return;
    }
    if (!greep || e.pointerId !== greep.id) return;
    if (wat === "sleep") {
      const snelheid = (y - greep.y) / Math.max(1, tijd - (greep.toen || tijd - 16));
      Object.assign(greep, { x, y, toen: tijd });
      if (greep.klaar || !doos) return;
      const [dx, dy] = [x - greep.bx, y - greep.by];
      if (Math.abs(dx) > 9 || Math.abs(dy) > 9) greep.versleept = true;
      if (dy > G * 0.9 && dy > Math.abs(dx) * 1.4 && (snelheid > 0.45 || dy > G * 2.6)) {
        greep.klaar = true;
        return laatVallen();
      }
      const doel = greep.kolom + Math.round(dx / (G * 0.86));
      while (doos && doos.x < doel && schuif(1));
      while (doos && doos.x > doel && schuif(-1));
      return;
    }
    const tik = !greep.versleept && tijd - greep.sinds < 400;
    greep = null;
    if (wat === "los" && tik) draai();
  }

  function toets(e) {
    if (fase !== "speelt") return;
    const doe = { ArrowLeft: () => schuif(-1), ArrowRight: () => schuif(1), ArrowUp: draai, ArrowDown: () => doos && zakEen(), " ": laatVallen, Enter: help }[e.key];
    if (!doe) return;
    e.preventDefault();
    doe();
  }

  // ---------- Tekenen ----------

  /** Het midden van de knoppen bovenin, ook op een telefoon met een inham. */
  const kopY = () => scherm.kopMidden();

  function maat(w, h, d) {
    [W, H, dpr] = [w, h, d];
    S = Math.min(1.25, w / 390, h / 760);
    const boven = 74 + 104 * S;
    G = Math.floor(Math.min((w - 52) / B, (h - boven - 62) / R, 58));
    X = Math.round((w - B * G) / 2);
    Y = Math.round(boven + (h - boven - 62 - R * G) * 0.6);
    tegels = {};
    achter = decor();
  }

  /** Magazijn met de rolkar. */
  function decor() {
    const doek = document.createElement("canvas");
    doek.width = Math.ceil(W * dpr);
    doek.height = Math.ceil(H * dpr);
    const c = doek.getContext("2d");
    c.scale(dpr, dpr);
    const vloer = Y + R * G + 26;
    const muur = c.createLinearGradient(0, 0, 0, vloer);
    muur.addColorStop(0, "#5f7f92");
    muur.addColorStop(1, "#a9bcc2");
    c.fillStyle = muur;
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#8d8a86";
    c.fillRect(0, vloer - 8, W, H);
    c.fillStyle = "rgba(255,255,255,0.14)";
    c.fillRect(0, vloer - 8, W, 3);
    const vel = maakVel(W, H, (p) => {
      p.c.translate(0, -H);
      // Schappen op de achtergrond, vaag
      const r = toeval("magazijn");
      for (let y = Y + 26; y < vloer - 40; y += 96) {
        for (let x = -6; x < W; ) {
          const [b, h] = [24 + r() * 30, 30 + r() * 38];
          p.blok(meng(["#c79a63", "#b98a55", "#8fa7b3", "#c7b28e"][Math.floor(r() * 4)], "#93a9b2", 0.55), x, y + 66 - h, b, h, { diep: 0.5, rand: 0.15 });
          x += b + 3 + r() * 9;
        }
        p.blok("#6f8794", -10, y + 66, W + 20, 6, { diep: 0.7 });
      }
      // De kar: achterwand van gaas, twee staanders en wielen
      p.blok("rgba(28,40,52,0.62)", X - 5, Y - 5, B * G + 10, R * G + 10, { rond: 3, diep: 2.4, rand: 0 });
      for (let x = 0; x <= B; x++) p.lijn("rgba(214,224,230,0.17)", 1.3, [[X + x * G, Y], [X + x * G, Y + R * G]]);
      for (let y = 1; y < R; y++) p.lijn("rgba(214,224,230,0.09)", 1, [[X, Y + y * G], [X + B * G, Y + y * G]]);
      for (const x of [X - 13, X + B * G + 4]) p.blok("#cdd5da", x, Y - 16, 9, R * G + 26, { rond: 4, diep: 1.4 });
      p.blok("#b4bec5", X - 17, Y + R * G + 4, B * G + 34, 11, { rond: 3, diep: 1.6 });
      for (const x of [X + 4, X + B * G - 4]) {
        p.bol("#26292f", x, Y + R * G + 26, 10.5, { diep: 1.2 });
        p.bol("#8b9198", x, Y + R * G + 26, 4, { diep: 0.2 });
      }
    }, { res: dpr, onder: 0 });
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(vel.basis, -9 * dpr, -9 * dpr);
    return doek;
  }

  /** Eén vakje van een doos; `buren` zegt aan welke kanten hij doorloopt. */
  function tegel(naam, buren) {
    const sleutel = `${naam}${buren}`;
    if (tegels[sleutel]) return tegels[sleutel];
    const wat = DOZEN[naam];
    const [n, o, z, w] = [1, 2, 4, 8].map((b) => buren & b);
    const doek = document.createElement("canvas");
    const m = 4;
    doek.width = doek.height = Math.ceil((G + m * 2) * dpr);
    const k = (G / 30) * dpr;
    const vel = maakVel(30, 30, (p, c) => {
      c.translate(0, -30);
      const [l, t, r2, b2] = [w ? 0 : 1.2, n ? 0 : 1.2, o ? 30 : 28.8, z ? 30 : 28.8];
      const rond = [n || w ? 0 : 3.4, n || o ? 0 : 3.4, z || o ? 0 : 3.4, z || w ? 0 : 3.4];
      p.vorm(wat.kleur, (q) => q.roundRect(l, t, r2 - l, b2 - t, rond), { diep: 0, rand: 0 });
      c.save();
      c.beginPath();
      c.roundRect(l, t, r2 - l, b2 - t, rond);
      c.clip();
      // Lichtrand boven en links, schaduwrand onder en rechts
      c.fillStyle = "rgba(255,255,255,0.32)";
      if (!n) c.fillRect(l, t, r2 - l, 1.6);
      if (!w) c.fillRect(l, t, 1.4, b2 - t);
      c.fillStyle = "rgba(24,14,30,0.26)";
      if (!z) c.fillRect(l, b2 - 2, r2 - l, 2);
      if (!o) c.fillRect(r2 - 1.6, t, 1.6, b2 - t);
      c.restore();
      wat.op(p);
    }, { res: k, onder: 0 });
    const c = doek.getContext("2d");
    c.drawImage(vel.basis, m * dpr - 9 * k, m * dpr - 9 * k);
    return (tegels[sleutel] = doek);
  }

  function zetTegel(c, naam, buren, x, y, helder = 1) {
    if (helder !== 1) c.globalAlpha = helder;
    c.drawImage(tegel(naam, buren), x - 4, y - 4, G + 8, G + 8);
    if (helder !== 1) c.globalAlpha = 1;
  }

  const burenVan = (vakken, [x, y]) => [[0, -1], [1, 0], [0, 1], [-1, 0]].reduce((a, [dx, dy], i) => a + (vakken.some(([q, r]) => q === x + dx && r === y + dy) ? 1 << i : 0), 0);

  function tekenBord(c) {
    for (let y = 0; y < R; y++)
      for (let x = 0; x < B; x++) {
        const v = bord[y][x];
        if (!v) continue;
        const buren = [[0, -1], [1, 0], [0, 1], [-1, 0]].reduce((a, [dx, dy], i) => a + (bord[y + dy]?.[x + dx]?.id === v.id ? 1 << i : 0), 0);
        const val = v.sinds ? (1 - zacht((tijd - v.sinds) / 260)) * (y + 2) * G : 0;
        zetTegel(c, v.naam, buren, X + x * G, Y + y * G - val);
      }
    weg = weg.filter((l) => tijd - l.sinds < 420);
    for (const l of weg) {
      const p = (tijd - l.sinds) / 420;
      l.rij.forEach((v, x) => zetTegel(c, v.naam, 0, X + x * G + zacht(p) * W * (x < B / 2 ? -0.3 : 0.3), Y + l.i * G, 1 - p));
      c.fillStyle = `rgba(255,248,225,${0.7 * (1 - p)})`;
      c.fillRect(X, Y + l.i * G, B * G, G);
    }
    if (!doos) return;
    // Waar hij terechtkomt
    let y = doos.y;
    while (past({ ...doos, y: y + 1 })) y++;
    c.strokeStyle = "rgba(255,255,255,0.5)";
    c.lineWidth = 2;
    c.beginPath();
    for (const [vx, vy] of doos.vakken) {
      if (vy + y < 0) continue;
      const b = burenVan(doos.vakken, [vx, vy]);
      const [l, t] = [X + (vx + doos.x) * G, Y + (vy + y) * G];
      if (!(b & 1)) c.moveTo(l, t + 1), c.lineTo(l + G, t + 1);
      if (!(b & 2)) c.moveTo(l + G - 1, t), c.lineTo(l + G - 1, t + G);
      if (!(b & 4)) c.moveTo(l, t + G - 1), c.lineTo(l + G, t + G - 1);
      if (!(b & 8)) c.moveTo(l + 1, t), c.lineTo(l + 1, t + G);
    }
    c.stroke();
    c.save();
    c.beginPath();
    c.rect(X - 6, Y - G * 0.9, B * G + 12, R * G + G);
    c.clip();
    c.shadowColor = "rgba(16,14,34,0.5)";
    c.shadowBlur = 10 * dpr;
    c.shadowOffsetY = 5 * dpr;
    for (const v of doos.vakken) zetTegel(c, doos.naam, burenVan(doos.vakken, v), X + (v[0] + doos.x + doos.zx) * G, Y + (v[1] + doos.y + doos.zy) * G);
    c.restore();
  }

  function tekenKlant(c) {
    if (!klant) return;
    const lang = tijd - klant.sinds;
    const op = klant.fase === "vraagt" ? zacht(lang / 260) : 1 - zacht((lang - 1150) / 300);
    const over = klant.fase === "vraagt" ? 1 - lang / klant.geduld : 1;
    const hups = klant.fase === "vraagt" && over < 0.4 && !scherm.rustig ? Math.sin(tijd / 45) * 1.6 : 0;
    c.save();
    c.translate(X + 38 * S + hups, Y - 16 + (1 - op) * 110 * S);
    c.scale(S, S);
    // Klem hem af op de rand van de kar
    c.save();
    c.beginPath();
    c.rect(-70, -130, 480, 130);
    c.clip();
    if (klant.lang) knip(c, klant.haar, (k) => k.roundRect(-23, -70, 46, 50, 16), 0.6);
    knip(c, klant.jas, (k) => { k.moveTo(-36, 6); k.quadraticCurveTo(-36, -28, -12, -30); k.lineTo(12, -30); k.quadraticCurveTo(36, -28, 36, 6); k.closePath(); }, 1);
    knip(c, klant.huid, (k) => k.roundRect(-7, -40, 14, 14, 5), 0.2);
    knip(c, klant.huid, (k) => k.ellipse(0, -56, 19, 21, 0, 0, ROND), 0.7);
    if (klant.muts) {
      knip(c, "#c4392d", (k) => { k.moveTo(-21, -61); k.quadraticCurveTo(-18, -86, 0, -86); k.quadraticCurveTo(18, -86, 21, -61); k.closePath(); }, 0.6);
      knip(c, "#f3ede0", (k) => k.roundRect(-23, -67, 46, 9, 4), 0.4);
    } else knip(c, klant.haar, (k) => { k.moveTo(-20, -54); k.quadraticCurveTo(-24, -82, 0, -81); k.quadraticCurveTo(24, -82, 20, -54); k.quadraticCurveTo(14, -68, 0, -68); k.quadraticCurveTo(-14, -68, -20, -54); }, 0.4);
    c.fillStyle = "#2a1c1c";
    for (const x of [-7, 7]) c.beginPath(), c.arc(x, -55, 2.2, 0, ROND), c.fill();
    c.strokeStyle = "#2a1c1c";
    c.lineWidth = 2;
    c.lineCap = "round";
    c.beginPath();
    if (klant.fase === "geholpen") c.arc(0, -48, 6, 0.3, Math.PI - 0.3);
    else if (klant.fase === "boos" || over < 0.4) {
      c.arc(0, -39, 6, Math.PI + 0.4, -0.4);
      c.moveTo(-11, -62);
      c.lineTo(-4, -59.4);
      c.moveTo(11, -62);
      c.lineTo(4, -59.4);
    } else c.moveTo(-4, -44), c.lineTo(4, -44);
    c.stroke();
    if (klant.bril) {
      c.lineWidth = 1.7;
      c.beginPath();
      c.arc(-7.4, -55, 6, 0, ROND);
      c.moveTo(13.4, -55);
      c.arc(7.4, -55, 6, 0, ROND);
      c.stroke();
    }
    c.restore();

    // Wat hij zegt, of wat jij zegt
    const zegt = klant.fase === "vraagt" ? klant.vraag : klant.fase === "geholpen" ? klant.antwoord : "Dan niet.";
    const jij = klant.fase === "geholpen";
    const b = 212;
    c.globalAlpha = op;
    knip(c, jij ? "#1f5aa6" : "#fffdf6", (k) => {
      k.roundRect(50, -84, b, 60, 14);
      if (jij) k.moveTo(50 + b - 30, -26), k.lineTo(50 + b - 8, -10), k.lineTo(50 + b - 12, -30);
      else k.moveTo(52, -62), k.lineTo(34, -52), k.lineTo(52, -46);
    }, 1.2);
    schrijfBlok(c, zegt, 50 + b / 2, klant.fase === "vraagt" ? -58 : -54, b - 26, { maat: 17, kleur: jij ? "#fff" : "#1d2433", dik: 700 });
    if (klant.fase === "vraagt") {
      c.fillStyle = "rgba(29,36,51,0.14)";
      c.beginPath();
      c.roundRect(64, -34, b - 28, 4, 2);
      c.fill();
      c.fillStyle = over < 0.4 ? "#c4392d" : "#1f5aa6";
      c.beginPath();
      c.roundRect(64, -34, Math.max(4, (b - 28) * over), 4, 2);
      c.fill();
    }
    c.restore();
  }

  /** Wat er hierna komt, klein bovenin naast het kruisje. */
  function tekenStraks(c) {
    if (fase !== "speelt") return;
    const { vakken } = DOZEN[straks];
    const [b, h] = [Math.max(...vakken.map((v) => v[0])) + 1, Math.max(...vakken.map((v) => v[1])) + 1];
    const k = Math.min(0.46, 42 / (h * G), 78 / (b * G));
    const top = kopY();
    schrijf(c, "Hierna", W > 820 ? 92 : 72, top + 5, { maat: 15, kleur: "#f3f7f9", dik: 600, lijn: "left" });
    c.save();
    c.translate((W > 820 ? 92 : 72) + 54, top - (h * G * k) / 2);
    c.scale(k, k);
    for (const v of vakken) zetTegel(c, straks, burenVan(vakken, v), v[0] * G, v[1] * G);
    c.restore();
  }

  function teken(c, w, h, t, dt) {
    tijd = t;
    if (fase === "speelt") {
      werkKlant(dt);
      if (doos && (valt += dt) > tempo()) {
        valt = 0;
        zakEen();
      }
    }
    if (doos) {
      const f = scherm.rustig ? 1 : Math.min(1, dt / 45);
      doos.zx -= doos.zx * f;
      doos.zy -= doos.zy * f;
    }
    schok = Math.max(0, schok - dt / 240);
    c.save();
    if (schok && !scherm.rustig) c.translate(0, Math.sin(t / 14) * 5 * schok);
    c.drawImage(achter, 0, 0, w, h);
    tekenKlant(c);
    tekenStraks(c);
    tekenBord(c);
    zwevend = zwevend.filter((z) => t - z.sinds < 900);
    for (const z of zwevend) {
      const p = (t - z.sinds) / 900;
      c.globalAlpha = 1 - p ** 3;
      c.shadowColor = "rgba(16,20,40,0.7)";
      c.shadowBlur = 8;
      schrijf(c, z.tekst, z.x, z.y - zacht(p) * 46, { maat: 34, kleur: "#fff3c4", letter: "Caveat" });
      c.shadowBlur = 0;
      c.globalAlpha = 1;
    }
    c.restore();
  }

  begin();
  return {
    maat,
    teken,
    raak,
    toets,
    // Voor de test
    get stand() { return { fase, punten, lagen, geholpen, G, X, Y, S, doos: doos && { naam: doos.naam, x: doos.x, y: doos.y, vakken: doos.vakken }, straks, klant: klant && { fase: klant.fase, vraag: klant.vraag }, bord: bord.map((r) => r.map((v) => (v ? v.naam[0] : ".")).join("")) }; },
    klantNu: (boos) => (boos ? klant && (klant.geduld = 0) : (klantOver = 0)),
  };
}
