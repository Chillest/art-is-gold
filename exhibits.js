/*
  The collection. One exhibit per month, oldest first.
  Each exhibit lives in its own root folder, named YYYY-MM-slug, so its URL is
  artisgold.lt/2027-01-ritinys/ . Never delete one: the archive is the portfolio.

  New month: copy _template/ to a new YYYY-MM-slug/ folder, build the art, add an entry here.
  (A plain script, not JSON, so the site also opens straight from disk.)
*/
window.ART_EXHIBITS = [
  {
    id: '2027-01-ritinys',
    month: '2027-01',
    no: 2,
    title: 'Ritinys',
    subtitle: 'The Amber Disc',
    statement:
      'After ripka, or ritinis, an old Lithuanian field game in which a disc is rolled and the other side tries to stop it. ' +
      'Here the disc is Baltic amber with a lamp inside. Roll it down the walnut lane: it slows, tips and spins down flat, ' +
      'and the band it lies in gives one true thing about Lithuania, with its source underneath.',
    materials: 'three.js + hand-written resin shader, choreographed rolling, soft shadows, Web Audio · 30 hand-checked facts',
    interaction: 'Flick up to roll down an endless lane. Steer by dragging, tilting or with the arrows; push when the gold mark comes over the top; slip past the sticks. Where it falls, a fact. Every fact becomes a bead.',
  },
];
