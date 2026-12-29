// Het kastje dat in het dorp voor het raam van het Zwengelwerk staat. Draait op de wind.

import { draai, heel, maakLoop } from "./kast.js?v=1";
import { tekenKast } from "./teken.js?v=3";
import { KASTJES } from "./kastjes.js?v=1";

/** Welk kastje er staat: dat van jullie als er een gekozen is, anders elke dag een ander van de vaste. */
export function etalageKast({ kasten = {}, etalage = null } = {}, datum = new Date()) {
  const vast = KASTJES[Math.floor((datum.getTime() - datum.getTimezoneOffset() * 60000) / 86400000) % KASTJES.length];
  const eigen = heel(kasten[etalage]);
  return (eigen?.delen.length && eigen) || KASTJES.find((k) => k.id === etalage) || vast;
}
/** Het id daarvan, om de werkplaats mee te openen. */
export const etalageId = (stand, datum) => (heel(stand.kasten?.[stand.etalage])?.delen.length ? stand.etalage : etalageKast(stand, datum).id);

export function maakEtalage(kast) {
  const loop = maakLoop(JSON.parse(JSON.stringify(kast)), 40);
  let [vorige, kant, stuk] = [0, 1, false];
  return {
    teken(c, t, wind) {
      const dt = Math.min(0.08, Math.max(0, (t - vorige) / 1000));
      vorige = t;
      if (dt) {
        draai(loop, kant * (14 + wind * 8) * dt, dt);
        if (loop.klem != null) kant = -kant; // klemt hij, dan maar de andere kant op
        loop.ploffen.length = 0;
      }
      if (stuk) return;
      c.save();
      try {
        tekenKast(c, loop, { res: 1, zwengel: false });
      } catch (fout) {
        stuk = true; // liever een lege etalage dan een dorp dat stilstaat
        console.warn("Het kastje in de etalage is stuk", fout);
      }
      c.restore();
    },
  };
}
