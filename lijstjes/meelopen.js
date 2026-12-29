// Het plaatje boven een open lijstje blijft bovenaan plakken en wordt kleiner als je naar beneden gaat (zie platen.css).

const lopers = new Set();
let gevraagd = 0;

function meet() {
  gevraagd = 0;
  for (const loper of lopers) {
    const { beeld, plaat } = loper;
    if (!beeld.isConnected) { if (loper.stond) lopers.delete(loper); continue; }
    loper.stond = true;
    const [hoog, vol] = [beeld.offsetHeight, plaat.offsetHeight];
    if (!vol) continue;
    const stijl = getComputedStyle(beeld);
    const balk = Math.min(hoog, parseFloat(stijl.scrollMarginTop));
    // Waar het plaatje zou staan als het niet bleef plakken
    const boven = beeld.nextElementSibling.getBoundingClientRect().top - parseFloat(stijl.marginBottom) - hoog;
    const deel = Math.min(1, Math.max(0, -boven / (hoog - balk)));
    beeld.style.setProperty("--plak", `${balk - hoog}px`);
    beeld.style.setProperty("--maat", (1 - deel * (1 - parseFloat(stijl.scrollMarginBottom) / vol)).toFixed(4));
    beeld.style.setProperty("--klein", Math.max(0, deel * 5 - 4).toFixed(2));
  }
}
const vraag = () => { gevraagd ||= requestAnimationFrame(meet); };
addEventListener("scroll", vraag, { passive: true });
addEventListener("resize", vraag);
const maten = new ResizeObserver(vraag);

/** `beeld` is de balk, `plaat` het vak erin waar het tafereel in staat. */
export function laatMeelopen(beeld, plaat) {
  lopers.add({ beeld, plaat, stond: false });
  maten.observe(beeld);
  vraag();
}
