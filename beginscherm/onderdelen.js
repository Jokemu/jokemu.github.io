// Alles wat er op de site te vinden is, voor beide beginschermen.
//
// `id` is ook de map van de pagina. `kort` en `icoon` (een lijntekening van 24 bij 24) zijn voor de balk in de garage,
// `stijl` is voor de tegels van de oude versie. Iets nieuws toevoegen? Zet er een regel bij. Zonder eigen stijl krijgt
// het daar een gewone tegel.

export const ONDERDELEN = [
  { id: "klussen", titel: "De 924", kort: "924", stijl: "porsche", icoon: "M4.5 17a8.5 8.5 0 1 1 15 0M12 13.5l3.6-4.6M12 14.6a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2" },
  { id: "logboek", titel: "Benzineverslaving", kort: "Tanken", stijl: "logboek", icoon: "M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M4 20h11M7.5 7.5h4v3h-4zM14 12h1.5a1.5 1.5 0 0 1 1.5 1.5v3a1.6 1.6 0 0 0 3.2 0V9.5L17.5 7" },
  { id: "lijstjes", titel: "Lijstjes", kort: "Lijstjes", stijl: "lijstjes", icoon: "M4 6.4l1.4 1.4L8 5.1M4 12.4l1.4 1.4L8 11.1M4.3 17h2.9v2.9H4.3zM11.5 6.5H20M11.5 12.5H20M11.5 18.5H20" },
  { id: "kaart", titel: "Wordt vervolgd", kort: "Kaart", stijl: "kaart", icoon: "M9 5L4 7v12.5l5-2 6 2 5-2V5l-5 2-6-2zM9 5v12.5M15 7v12.5" },
  { id: "bord", titel: "Thought experiments", kort: "Briefjes", stijl: "bord", icoon: "M5 5h14v9.5L14.5 19H5zM14.5 19v-4.5H19" },
  { id: "kip", titel: "Ei van de week", kort: "Ei", stijl: "kip", icoon: "M12 4c3.6 0 6 5 6 9a6 6 0 0 1-12 0c0-4 2.4-9 6-9z" },
  { id: "quotes", titel: "Dat moet op een tegeltje", kort: "Tegels", stijl: "quotes", icoon: "M5 5h14v14H5zM5 9a4 4 0 0 0 4-4M15 5a4 4 0 0 0 4 4M19 15a4 4 0 0 0-4 4M9 19a4 4 0 0 0-4-4" },
  { id: "dorp", titel: "Bebouwde kom", kort: "Dorp", stijl: "dorp", icoon: "M4 19.5v-7l3-2.5 3 2.5v7M10 19.5V8l2.5-4.5L15 8v11.5M15 12h5v7.5M3 19.5h18" },
];
