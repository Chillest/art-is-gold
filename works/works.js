/*
  The collection. One entry per month, newest last.
  Adding a piece = copy works/_template to works/YYYY-MM, then add an entry here.
  (A plain script, not JSON, so the site also opens straight from disk.)
*/
window.ART_WORKS = [
  {
    id: '2026-12',
    no: 1,
    title: 'Aurum Flow',
    statement:
      'Thousands of gold particles follow an invisible vector field made of layered sine waves. ' +
      'The field breathes slowly; nothing is drawn twice the same way.',
    medium: 'Canvas 2D · flow field · seeded PRNG',
    interaction: 'Move to bend the field into a vortex. Click to reseed.',
    tags: ['generative', 'interactive', 'particles'],
    path: 'works/2026-12/',
  },
];
