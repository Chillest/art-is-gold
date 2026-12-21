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
      'A die of Baltic gold with a lamp inside. Throw it across the walnut table: whichever face lands on top ' +
      'decides, and one true thing about Lithuania appears, with its source written underneath.',
    materials: 'three.js + hand-written amber shader, bloom, cannon-es physics, Web Audio · 30 hand-checked facts',
    interaction: 'Flick or tap to throw; shake your phone. Every fact you roll becomes a bead.',
  },
];
