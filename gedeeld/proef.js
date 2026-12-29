// Nieuwe onderdelen die nog getest worden. Alleen wie erbij staat ziet ze: op het beginscherm, in de uitleg en via de link.
// Klaar voor iedereen? Haal de regel weg.
//
// Dit is alleen om iets even stil te houden, geen beveiliging. Wie wat mag lezen staat in firestore.rules.

const PROEF = { lijstjes: ["jochem@porsche924.app"], indeling: ["jochem@porsche924.app"] };

export const magZien = (onderdeel, email) => !PROEF[onderdeel] || PROEF[onderdeel].includes(String(email || "").toLowerCase());
