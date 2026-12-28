// Het kastje dat in het dorp voor het raam van het Zwengelwerk staat. Draait op de wind.

import { draai, maakLoop } from "./kast.js?v=1";
import { tekenKast } from "./teken.js?v=1";
import { KASTJES } from "./kastjes.js?v=1";

/** Welk kastje er staat: dat van jullie als er een gekozen is, anders elke dag een ander van de vaste. */
export function etalageKast({ kasten = {}, etalage = null } = {}, datum = new Date()) {
  const vast = KASTJES[Math.floor((datum.getTime() - datum.getTimezoneOffset() * 60000) / 86400000) % KASTJES.length];
  return kasten[etalage] || KASTJES.find((k) => k.id === etalage) || vast;
}
export const etalageId = (stand, datum) => { const k = etalageKast(stand, datum); return Object.entries(stand.kasten || {}).find(([, x]) => x === k)?.[0] || k.id; };

export function maakEtalage(kast) {
  const loop = maakLoop(JSON.parse(JSON.stringify(kast)), 40);
  let [vorige, kant] = [0, 1];
  return {
    teken(c, t, wind) {
      const dt = Math.min(0.08, Math.max(0, (t - vorige) / 1000));
      vorige = t;
      if (dt) {
        draai(loop, kant * (14 + wind * 8) * dt, dt);
        if (loop.klem != null) kant = -kant; // klemt hij, dan maar de andere kant op
        loop.ploffen.length = 0;
      }
      tekenKast(c, loop, { res: 1, zwengel: false });
    },
  };
}
