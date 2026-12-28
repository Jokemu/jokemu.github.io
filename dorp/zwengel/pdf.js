// Een klein pdf-schrijvertje: genoeg om op ware grootte lijnen, tekst en plaatjes af te drukken. Alles in millimeters,
// (0, 0) is linksboven. Geen bibliotheek nodig.

const PT = 72 / 25.4;
const n = (x) => (Math.round(x * 1000) / 1000).toString();
/** Tekens zoals een pdf met de ingebouwde Helvetica ze verwacht. */
const WIN = { "€": 0x80, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "•": 0x95, "–": 0x96, "…": 0x85, "×": 0xd7 };
const tekens = (tekst) => [...tekst].map((t) => { const c = WIN[t] ?? t.charCodeAt(0); const k = c > 255 ? 63 : c; return k === 40 || k === 41 || k === 92 ? `\\${String.fromCharCode(k)}` : k < 32 || k > 126 ? `\\${k.toString(8).padStart(3, "0")}` : String.fromCharCode(k); }).join("");
const rgb = (hex) => [1, 3, 5].map((i) => n(parseInt(hex.slice(i, i + 2), 16) / 255)).join(" ");
const meter = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");

export class Pdf {
  constructor() { this.paginas = []; this.beelden = []; }

  /** Nieuwe pagina, A4 staand of liggend. */
  pagina(liggend = false) {
    [this.b, this.h] = liggend ? [297, 210] : [210, 297];
    this.nu = { b: this.b, h: this.h, uit: [], beelden: new Set() };
    this.paginas.push(this.nu);
    return this;
  }
  zeg(regel) { this.nu.uit.push(regel); return this; }
  punt(x, y) { return `${n(x * PT)} ${n((this.h - y) * PT)}`; }

  /** Een pad uit punten: [[x, y], …]. */
  pad(punten, { lijn = "#000000", dik = 0.25, vul = null, dicht = false, streep = null } = {}) {
    this.zeg("q");
    if (lijn) this.zeg(`${rgb(lijn)} RG ${n(dik * PT)} w 1 J 1 j`);
    if (vul) this.zeg(`${rgb(vul)} rg`);
    if (streep) this.zeg(`[${streep.map((s) => n(s * PT)).join(" ")}] 0 d`);
    this.zeg(punten.map(([x, y], i) => `${this.punt(x, y)} ${i ? "l" : "m"}`).join(" ") + (dicht ? " h" : ""));
    return this.zeg(vul && lijn ? "B" : vul ? "f" : "S").zeg("Q");
  }
  blok(x, y, b, h, opties) { return this.pad([[x, y], [x + b, y], [x + b, y + h], [x, y + h]], { dicht: true, ...opties }); }
  cirkel(x, y, r, opties) { return this.pad(Array.from({ length: 72 }, (_, i) => [x + Math.cos((i / 36) * Math.PI) * r, y + Math.sin((i / 36) * Math.PI) * r]), { dicht: true, ...opties }); }
  /** Een kruisje om een boor op te zetten. */
  hart(x, y, m = 3) { return this.pad([[x - m, y], [x + m, y]], { dik: 0.15 }).pad([[x, y - m], [x, y + m]], { dik: 0.15 }); }

  breedte(tekst, maat, dik) { meter.font = `${dik ? 700 : 400} 100px Helvetica, Arial, sans-serif`; return (meter.measureText(tekst).width / 100) * maat; }
  /** Tekst van `maat` mm hoog, met (x, y) op de basislijn. */
  tekst(woorden, x, y, { maat = 3.6, dik = false, kleur = "#1d2433", lijn = "left" } = {}) {
    const x0 = lijn === "left" ? x : x - this.breedte(woorden, maat, dik) * (lijn === "center" ? 0.5 : 1);
    return this.zeg(`BT /${dik ? "F2" : "F1"} ${n(maat * PT)} Tf ${rgb(kleur)} rg ${this.punt(x0, y)} Td (${tekens(woorden)}) Tj ET`);
  }
  /** Tekst over meer regels. Geeft terug waar de volgende regel zou komen. */
  alinea(woorden, x, y, breed, { maat = 3.6, regel = 1.4, ...opties } = {}) {
    let nu = "";
    for (const w of woorden.split(" ")) {
      const samen = nu ? `${nu} ${w}` : w;
      if (nu && this.breedte(samen, maat, opties.dik) > breed) { this.tekst(nu, x, y, { maat, ...opties }); y += maat * regel; nu = w; } else nu = samen;
    }
    if (nu) { this.tekst(nu, x, y, { maat, ...opties }); y += maat * regel; }
    return y;
  }
  /** Zet een canvas neer als plaatje, met wit eronder. */
  async beeld(doek, x, y, b, h, kwaliteit = 0.92) {
    const plat = document.createElement("canvas");
    plat.width = doek.width; plat.height = doek.height;
    const c = plat.getContext("2d");
    c.fillStyle = "#fff"; c.fillRect(0, 0, plat.width, plat.height); c.drawImage(doek, 0, 0);
    const pagina = this.nu;
    const nr = this.beelden.length + 1;
    this.beelden.push(null);
    const uit = `q ${n(b * PT)} 0 0 ${n(h * PT)} ${n(x * PT)} ${n((this.h - y - h) * PT)} cm /B${nr} Do Q`;
    pagina.uit.push(uit);
    pagina.beelden.add(nr);
    const blob = await new Promise((k) => plat.toBlob(k, "image/jpeg", kwaliteit));
    this.beelden[nr - 1] = { b: plat.width, h: plat.height, data: new Uint8Array(await blob.arrayBuffer()) };
  }

  /** Het hele bestand. */
  blob(titel = "") {
    const delen = [];
    const plek = [];
    let lang = 0;
    const bytes = (tekst) => Uint8Array.from(tekst, (t) => t.charCodeAt(0) & 255);
    const zet = (x) => { const u = typeof x === "string" ? bytes(x) : x; delen.push(u); lang += u.length; };
    const ding = (nr, kop, stroom = null) => { plek[nr] = lang; zet(`${nr} 0 obj\n`); if (stroom) { zet(`<<${kop} /Length ${stroom.length}>>\nstream\n`); zet(stroom); zet("\nendstream"); } else zet(`<<${kop}>>`); zet("\nendobj\n"); };
    const B = 6; // eerste nummer van de plaatjes
    const P = B + this.beelden.length;
    zet("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
    // PrintScaling: vraag het printprogramma om niet te schalen
    ding(1, "/Type /Catalog /Pages 2 0 R /ViewerPreferences <</PrintScaling /None>>");
    ding(2, `/Type /Pages /Count ${this.paginas.length} /Kids [${this.paginas.map((_, i) => `${P + i * 2} 0 R`).join(" ")}]`);
    ding(3, "/Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding");
    ding(4, "/Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding");
    ding(5, `/Title (${tekens(titel)}) /Producer (Zwengelwerk)`);
    this.beelden.forEach((q, i) => ding(B + i, `/Type /XObject /Subtype /Image /Width ${q.b} /Height ${q.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, q.data));
    this.paginas.forEach((q, i) => {
      const beelden = [...q.beelden].map((nr) => `/B${nr} ${B + nr - 1} 0 R`).join(" ");
      ding(P + i * 2, `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(q.b * PT)} ${n(q.h * PT)}] /Resources <</Font <</F1 3 0 R /F2 4 0 R>> /XObject <<${beelden}>>>> /Contents ${P + i * 2 + 1} 0 R`);
      ding(P + i * 2 + 1, "", bytes(q.uit.join("\n")));
    });
    const start = lang;
    zet(`xref\n0 ${plek.length}\n0000000000 65535 f \n${plek.slice(1).map((x) => `${String(x).padStart(10, "0")} 00000 n \n`).join("")}`);
    zet(`trailer\n<</Size ${plek.length} /Root 1 0 R /Info 5 0 R>>\nstartxref\n${start}\n%%EOF`);
    return new Blob(delen, { type: "application/pdf" });
  }
}
