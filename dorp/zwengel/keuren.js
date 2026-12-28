// Nakijken of een opdracht gelukt is: een hele ronde uitrekenen en elke regel langslopen.

import { heleRonde } from "./kast.js?v=1";

/** Het kastje van een opdracht. `nokken` zijn de schijven die je zelf mag vijlen, op volgorde. */
export function kastVan(opdracht, nokken = null) {
  let i = 0;
  const delen = opdracht.delen.map((deel) => {
    if (!deel.nokken) return { ...deel };
    if (deel.vast) return { ...deel, nokken: deel.nokken.map((n) => [...n]) };
    return { ...deel, nokken: deel.nokken.map((n) => [...(nokken?.[i++] || n)]) };
  });
  return { naam: opdracht.naam, doek: opdracht.doek, rand: opdracht.rand, verf: opdracht.verf, delen };
}
/** De schijven die van jou zijn. */
export const eigenNokken = (kast) => kast.delen.flatMap((d) => (d.nokken && !d.vast ? d.nokken : []));

/** Uitslag per regel: { goed, f, d, zegt }. Klemt er iets, dan is dat het enige wat telt. */
export function keur(opdracht, kast) {
  const R = heleRonde(kast, 1);
  if (!R) return { klemt: true, regels: opdracht.regels.map(() => ({ goed: false })), goed: false };
  const terug = opdracht.beide ? Boolean(heleRonde(kast, -1)) : true;
  const S = opdracht.schaduw ? heleRonde(schaduwKast(opdracht), 1) : null;
  const regels = opdracht.regels.map((regel) => { const m = regel.mis(R, kast, terug, S); return m ? { goed: false, ...m } : { goed: true }; });
  return { klemt: false, regels, goed: regels.every((r) => r.goed) };
}
export const schaduwKast = (opdracht) => ({ delen: [{ ...opdracht.delen[opdracht.schaduw.deel], nokken: opdracht.schaduw.nokken }] });
