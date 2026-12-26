// Opslaan, ook als je geen internet hebt.
//
// Firebase zet alles wat je opslaat meteen op het apparaat, en stuurt het door zodra er internet is, ook als je de site
// intussen dicht hebt gehad. Alleen zegt het pas "gelukt" als de server het heeft. Zonder internet zou je dus eeuwig
// wachten op iets wat allang veilig staat.

/**
 * `await opgeslagen(setDoc(...))` in plaats van `await setDoc(...)`: gaat verder als de server het heeft, of anders
 * zodra duidelijk is dat het later pas verstuurd wordt. Gaat het echt mis, dan krijg je gewoon de fout.
 */
export function opgeslagen(belofte) {
  belofte.catch((fout) => console.warn("Opslaan lukte niet:", fout?.code || fout));
  return Promise.race([belofte, new Promise((klaar) => setTimeout(klaar, navigator.onLine ? 4000 : 150))]);
}
