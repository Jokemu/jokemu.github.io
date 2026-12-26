// De site zonder internet: zet sw.js aan (daar staat hoe het werkt) en zegt het even als je geen internet hebt.

const thuis = new URL("../", import.meta.url).href;

if ("serviceWorker" in navigator) {
  // Pas als de pagina er staat, dan zit het ophalen van de voorraad niet in de weg
  const zetAan = () => navigator.serviceWorker.register(`${thuis}sw.js`, { scope: thuis }).catch((fout) => console.warn("Offline werkt niet:", fout));
  if (document.readyState === "complete") zetAan();
  else addEventListener("load", zetAan);
}

let balk = null;
let weg = 0;
let gezegd = false; // heb je gezien dat het internet weg was?

function zeg(tekst) {
  if (!balk) {
    balk = document.createElement("p");
    balk.className = "offline-balk";
    balk.setAttribute("role", "status");
    document.body.append(balk);
  }
  balk.textContent = tekst;
  requestAnimationFrame(() => balk.classList.add("zichtbaar"));
  clearTimeout(weg);
  weg = setTimeout(() => balk.classList.remove("zichtbaar"), 5000);
}

function geenInternet() {
  if (gezegd) return;
  gezegd = true;
  zeg("Geen internet. Wat je invult wordt later verstuurd.");
}

addEventListener("offline", geenInternet);
addEventListener("online", () => {
  if (gezegd) zeg("Weer internet. Alles wordt bijgewerkt.");
  gezegd = false;
});

if (!navigator.onLine) geenInternet();
else {
  // Soms denkt je telefoon dat er internet is, maar komt er niks door. sw.js heeft dat dan al gemerkt.
  const kanaal = new MessageChannel();
  kanaal.port1.onmessage = ({ data }) => data === "slecht" && geenInternet();
  navigator.serviceWorker?.controller?.postMessage("bereik?", [kanaal.port2]);
}
