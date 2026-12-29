// Knoppen die boven de pagina zweven (terug, en "+ Nieuw") gaan opzij terwijl je naar beneden leest, zodat ze nooit over de
// tekst hangen. Een klein stukje terug omhoog en ze zijn er weer. De beweging staat in terug.css.

const wortel = document.documentElement;
const OMLAAG = 14; // zo ver moet je echt scrollen voor er iets gebeurt
const OMHOOG = 6;

let vorige = scrollY;
let keerpunt = scrollY;
let neer = false;

function kijk() {
  const y = Math.max(0, scrollY);
  const onder = wortel.scrollHeight - innerHeight;
  if (y > vorige !== neer) [neer, keerpunt] = [y > vorige, vorige];
  vorige = y;
  const ver = Math.abs(y - keerpunt);
  if (y < 24) wortel.classList.remove("leest", "onderaan");
  else if (neer && ver > OMLAAG) wortel.classList.add("leest");
  else if (!neer && ver > OMHOOG) wortel.classList.remove("leest");
  // Helemaal onderaan is er ruimte vrij, daar mag de knop om iets toe te voegen er weer staan
  wortel.classList.toggle("onderaan", onder > 24 && y > onder - 12);
}
addEventListener("scroll", kijk, { passive: true });
// Met het toetsenbord erheen? Dan moet je hem kunnen zien
addEventListener("focusin", (e) => e.target.matches?.(".terug-glas, .fab, .knop-nieuw") && wortel.classList.remove("leest"));
