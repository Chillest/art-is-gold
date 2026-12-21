/*
  The collection. One exhibit per month, oldest first.
  Each exhibit lives in its own root folder, named YYYY-MM-slug, so its URL is
  artisgold.lt/2026-12-gintarinis-kauliukas/ . Never delete one: the archive is the portfolio.

  New month: copy _template/ to a new YYYY-MM-slug/ folder, build the art, add an entry here.
  (A plain script, not JSON, so the site also opens straight from disk.)
*/
window.ART_EXHIBITS = [
  {
    id: '2026-12-gintarinis-kauliukas',
    month: '2026-12',
    no: 1,
    title: 'Gintarinis kauliukas',
    subtitle: 'The Amber Die',
    statement:
      'Baltic gold, rolled like a die. Each throw turns up one true thing about Lithuania, ' +
      'from wages to weather records, with its source written underneath.',
    materials: 'HTML, CSS 3D, Web Audio · 30 hand-checked facts from OSP, meteo.lt, LRT, Wikipedia',
    interaction: 'Tap the amber to roll. Each fact has its own link.',
  },
];
