// De site zonder internet.
//
// Dit bestand draait in de browser op de achtergrond (een "service worker") en zit tussen de site en het internet in.
// Het houdt een voorraad bij: alle pagina's, met alles wat daarbij hoort. Zo werkt het:
//   - Is er internet? Dan komt alles gewoon van het internet, dus je ziet altijd de nieuwste versie.
//   - Geen internet, of duurt het te lang? Dan komt het uit de voorraad.
//   - Is er iets veranderd op de site, of is de voorraad een dag oud? Dan wordt hij in zijn geheel ververst.
//
// Je hoeft hier niks bij te houden: vanaf PAGINAS zoekt hij zelf uit welke bestanden erbij horen. Alleen een nieuwe
// pagina moet erbij in de lijst. Wat jullie invullen staat hier niet in, dat bewaart Firebase zelf op het apparaat.

const PAGINAS = ["", "klussen/", "logboek/", "kaart/", "bord/", "kip/", "quotes/", "lijstjes/", "dorp/"];

const NAAM = "safespace-";
const KLAAR = "https://voorraad.invalid/klaar"; // staat erin zodra een voorraad compleet is
const GEDULD = 3500; // zo lang mag het internet erover doen als er ook een voorraad is
const DAG = 24 * 60 * 60 * 1000;

const THUIS = self.registration.scope;
const FIREBASE = "https://www.gstatic.com/firebasejs/";
const LETTERS = ["https://fonts.googleapis.com/css", "https://fonts.gstatic.com/"];
const hoortErbij = (adres) => [THUIS, FIREBASE, ...LETTERS].some((begin) => adres.startsWith(begin));

// ---------------------------------------------------------------------------
// De voorraad
// ---------------------------------------------------------------------------

let open = null;

/** De nieuwste voorraad die compleet is, of null. */
async function voorraad() {
  if (open) return open;
  const namen = (await caches.keys()).filter((naam) => naam.startsWith(NAAM)).sort().reverse();
  for (const naam of namen) {
    const kast = await caches.open(naam);
    if (await kast.match(KLAAR)) return (open = kast);
  }
  return null;
}

const zoek = (kast, wat, ruim = false) => kast?.match(wat, { ignoreVary: true, ignoreSearch: ruim });

let bezig = null;
const ververs = () => (bezig ||= maakVoorraad().finally(() => (bezig = null)));

/** Haalt alles op in een nieuwe voorraad. Pas als die compleet is gaat de oude weg, dus je hebt nooit een halve. */
async function maakVoorraad() {
  const oud = await voorraad();
  const naam = NAAM + Date.now();
  const nieuw = await caches.open(naam);
  const gezien = new Set();

  async function haal(adres) {
    if (gezien.has(adres) || !hoortErbij(adres)) return;
    gezien.add(adres);
    const vanOns = adres.startsWith(THUIS);
    // Firebase en de letters veranderen niet onder hetzelfde adres, die nemen we mee uit de oude voorraad
    let antwoord = vanOns ? null : await zoek(oud, adres);
    if (!antwoord) {
      try {
        antwoord = await fetch(adres, { cache: vanOns ? "no-cache" : "default" });
      } catch (fout) {
        if (vanOns || adres.startsWith(FIREBASE)) throw fout;
        return; // zonder de mooie letters werkt alles ook
      }
    }
    if (!antwoord.ok) {
      if (antwoord.status >= 500) throw new Error(`${antwoord.status} bij ${adres}`);
      return console.warn("Niet in de voorraad:", antwoord.status, adres);
    }
    const kopie = antwoord.clone();
    const tekst = /html|javascript|css/.test(antwoord.headers.get("content-type")) ? await antwoord.text() : "";
    await nieuw.put(adres, kopie);
    await Promise.all(verwijzingen(tekst, antwoord.headers.get("content-type"), adres).map(haal));
  }

  try {
    await Promise.all(PAGINAS.map((pagina) => haal(THUIS + pagina)));
    await nieuw.put(KLAAR, new Response(String(Date.now())));
  } catch (fout) {
    await caches.delete(naam);
    throw fout;
  }
  open = nieuw;
  for (const ander of await caches.keys()) {
    if (ander.startsWith(NAAM) && ander !== naam) await caches.delete(ander);
  }
}

/** Welke andere bestanden heeft dit bestand nodig? */
function verwijzingen(tekst, soort, adres) {
  let gevonden = [];
  const pak = (patroon, uit = tekst) => gevonden.push(...[...uit.matchAll(patroon)].map((m) => m[1]));
  if (/html/.test(soort)) {
    pak(/<(?:link|script|img)\b[^>]*?\s(?:src|href)="([^"]+)"/g);
  } else if (/javascript/.test(soort)) {
    pak(/\b(?:from|import)\s*\(?\s*["']((?:\.|\/|https:)[^"'\s]+)["']/g);
    // Opmaak die pas geladen wordt als je hem nodig hebt (de krant, het loket)
    pak(/\b(?:laadOpmaak|new URL)\("([^"\s]+\.css\?[^"\s]*|https:\/\/fonts\.googleapis\.com\/[^"\s]+)"/g);
  } else if (/css/.test(soort)) {
    // Google stuurt elk alfabet apart; het Latijnse is genoeg
    const deel = adres.startsWith(LETTERS[0]) ? tekst.split("/*").filter((blok) => /^\s*latin\s*\*\//.test(blok)).join("") : tekst;
    pak(/url\(\s*["']?([^"')]+)["']?\s*\)/g, deel);
  }
  return gevonden
    .filter((naar) => !/^(data:|#)/.test(naar))
    .map((naar) => new URL(naar.replaceAll("&amp;", "&"), adres).href.split("#")[0]);
}

// ---------------------------------------------------------------------------
// Antwoord geven op wat de site opvraagt
// ---------------------------------------------------------------------------

const na = (ms) => new Promise((klaar) => setTimeout(klaar, ms));
let slechtTot = 0; // net gemerkt dat het internet niks doet? Dan even niet bij elk bestand opnieuw wachten
let geopend = 0;

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const adres = request.url;
  if (request.mode === "navigate" && adres.startsWith(THUIS)) {
    geopend = Date.now();
    event.respondWith(geefPagina(event));
  } else if (request.method === "GET" && adres.startsWith(THUIS)) {
    event.respondWith(geefBestand(request));
  } else if (request.method === "GET" && hoortErbij(adres)) {
    event.respondWith(voorraad().then((kast) => zoek(kast, adres)).then((bewaard) => bewaard || fetch(request)));
  } else if (/^https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\/v1\/(accounts:lookup|token)/.test(adres)) {
    // Bij het openen vraagt Firebase of je nog ingelogd bent, en wacht daar bij slecht bereik een minuut op.
    // Duurt het te lang, dan zeggen we "geen internet": je blijft ingelogd en ziet wat er op het apparaat staat.
    if (Date.now() - geopend < 5000) {
      const geduld = Date.now() < slechtTot ? 1000 : 6000;
      event.respondWith(Promise.race([fetch(request), na(geduld).then(() => Response.error())]));
    }
  }
});

/** Eerst het internet, en de voorraad als dat niet (op tijd) lukt. */
async function geefBestand(request, bewaard) {
  const kast = await voorraad();
  bewaard ||= await zoek(kast, request);
  const net = fetch(request);
  net.catch(() => {});
  if (bewaard && Date.now() < slechtTot) return bewaard;
  try {
    const antwoord = await (bewaard ? Promise.race([net, na(GEDULD)]) : net);
    if (antwoord && antwoord.status < 500) return antwoord;
    if (!bewaard) return antwoord;
  } catch (fout) {
    bewaard ||= await zoek(kast, request, true); // liever een iets andere versie dan niks
    if (!bewaard) throw fout;
  }
  slechtTot = Date.now() + 20000;
  return bewaard;
}

async function geefPagina(event) {
  const kast = await voorraad();
  const pad = event.request.url.split(/[?#]/)[0].replace(/index\.html$/, "");
  const bewaard = (await zoek(kast, pad)) || (await zoek(kast, `${pad}/`));
  try {
    const antwoord = await geefBestand(event.request, bewaard);
    if (antwoord === bewaard) {
      // Zonder streep erachter kloppen de verwijzingen in de pagina niet
      return bewaard.url === pad ? bewaard : Response.redirect(`${pad}/`);
    }
    event.waitUntil(isVerouderd(kast, bewaard, antwoord).then((ja) => ja && ververs()).catch(() => {}));
    return antwoord;
  } catch {
    return new Response(
      `<!DOCTYPE html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Geen internet</title>
      <body style="font:17px/1.5 system-ui;margin:20vh 24px;text-align:center"><p>Voor deze pagina heb je internet nodig.</p><p><a href="${THUIS}">Naar het begin</a></p>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  }
}

/** Een andere versie van de pagina, of een voorraad van gisteren? */
async function isVerouderd(kast, bewaard, antwoord) {
  if (!kast) return true;
  const gemaakt = Number(await (await kast.match(KLAAR)).text());
  if (Date.now() - gemaakt > DAG) return true;
  const kenmerk = (a) => a.headers.get("etag") || a.headers.get("last-modified");
  return Boolean(bewaard) && antwoord.ok && kenmerk(bewaard) !== kenmerk(antwoord);
}

// ---------------------------------------------------------------------------
// Begin en vragen van de site (gedeeld/offline.js)
// ---------------------------------------------------------------------------

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(ververs());
});
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("message", (event) => {
  if (event.data === "bereik?") event.ports[0].postMessage(Date.now() < slechtTot ? "slecht" : "goed");
});
