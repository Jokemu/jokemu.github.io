// Glas dat de pagina eronder echt breekt, zoals de knoppen op een iPhone.
//
//   maakGlas(element, { rand: 14, kracht: 26, waas: 0.6 })
//
// Werkt met een lens-plaatje: voor elk punt staat daarin hoe ver het beeld verschuift. Aan de rand veel, in het
// midden niks. Dat kan alleen in Chrome, Edge en op Android. Andere browsers houden het glas uit glas.css.

const NS = "http://www.w3.org/2000/svg";
const kanBreken =
  (navigator.userAgentData?.brands || []).some((m) => m.brand === "Chromium") || Boolean(window.chrome);

let kast; // de svg waar alle lenzen in zitten
let nummer = 0;

/** Afstand tot de rand van een afgerond vlak (negatief = binnen), en welke kant de rand op is. */
function totRand(x, y, b, h, r) {
  const qx = Math.abs(x - b / 2) - b / 2 + r;
  const qy = Math.abs(y - h / 2) - h / 2 + r;
  const sx = Math.sign(x - b / 2);
  const sy = Math.sign(y - h / 2);
  if (qx > 0 && qy > 0) {
    const l = Math.hypot(qx, qy) || 1;
    return [l - r, (qx / l) * sx, (qy / l) * sy];
  }
  return qx > qy ? [qx - r, sx, 0] : [qy - r, 0, sy];
}

/** Rood = hoeveel opzij, groen = hoeveel omhoog of omlaag (128 = niet verschuiven). */
function lensPlaatje(b, h, straal, rand) {
  const doek = document.createElement("canvas");
  doek.width = b;
  doek.height = h;
  const c = doek.getContext("2d");
  const beeld = c.createImageData(b, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      const [d, nx, ny] = totRand(x + 0.5, y + 0.5, b, h, straal);
      const u = Math.min(1, Math.max(0, 1 + d / rand)); // 1 op de rand, 0 verder naar binnen
      const buiging = (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 0.5; // zoals een bolle rand
      const i = (y * b + x) * 4;
      beeld.data[i] = Math.round((0.5 - nx * buiging) * 255);
      beeld.data[i + 1] = Math.round((0.5 - ny * buiging) * 255);
      beeld.data[i + 2] = 128;
      beeld.data[i + 3] = 255;
    }
  }
  c.putImageData(beeld, 0, 0);
  return doek.toDataURL();
}

const deel = (soort, waarden) => {
  const el = document.createElementNS(NS, soort);
  for (const [k, v] of Object.entries(waarden)) el.setAttribute(k, v);
  return el;
};

export function maakGlas(element, { rand = 14, kracht = 30, waas = 0.7 } = {}) {
  element.classList.add("helder");
  if (!kanBreken || matchMedia("(prefers-reduced-transparency: reduce)").matches) return;
  if (!kast) {
    kast = deel("svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute" });
    document.body.append(kast);
  }
  const id = `lens-${++nummer}`;
  let maat = "";

  function slijp() {
    const b = Math.round(element.offsetWidth);
    const h = Math.round(element.offsetHeight);
    if (!b || !h || maat === `${b}x${h}`) return;
    maat = `${b}x${h}`;
    const straal = Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, b / 2, h / 2);
    const lens = deel("filter", {
      id,
      x: 0,
      y: 0,
      width: b,
      height: h,
      filterUnits: "userSpaceOnUse",
      primitiveUnits: "userSpaceOnUse",
      "color-interpolation-filters": "sRGB",
    });
    lens.append(
      deel("feImage", { href: lensPlaatje(b, h, straal, Math.min(rand, b / 2, h / 2)), x: 0, y: 0, width: b, height: h, preserveAspectRatio: "none", result: "lens" }),
      deel("feGaussianBlur", { in: "SourceGraphic", stdDeviation: waas, result: "zacht" }),
    );
    // Rood, groen en blauw breken net niet even sterk. Dat geeft het dunne kleurrandje.
    const kleuren = [
      ["1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", 0.92],
      ["0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", 1],
      ["0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", 1.09],
    ];
    kleuren.forEach(([kleur, meer], i) =>
      lens.append(
        deel("feDisplacementMap", { in: "zacht", in2: "lens", scale: kracht * 2 * meer, xChannelSelector: "R", yChannelSelector: "G", result: `v${i}` }),
        deel("feColorMatrix", { in: `v${i}`, type: "matrix", values: kleur, result: `k${i}` }),
      ),
    );
    lens.append(
      deel("feBlend", { in: "k0", in2: "k1", mode: "screen", result: "rg" }),
      deel("feBlend", { in: "rg", in2: "k2", mode: "screen" }),
    );
    document.getElementById(id)?.remove();
    kast.append(lens);
    element.style.backdropFilter = `url(#${id}) saturate(1.35) brightness(1.04)`;
  }
  slijp();
  new ResizeObserver(slijp).observe(element);
}
