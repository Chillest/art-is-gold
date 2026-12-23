/*
  The collection. One exhibit per month, oldest first.
  Each exhibit lives in its own root folder, named YYYY-MM-slug, so its URL is
  artisgold.lt/2026-12-gintarinis-kauliukas/ . Never delete one: the archive is the portfolio.

  New month: copy _template/ to a new YYYY-MM-slug/ folder, build the art, add an entry here.
  The gallery opens on the entry marked featured: true, or on the newest one if none is.
  (A plain script, not JSON, so the site also opens straight from disk.)
*/
window.ART_EXHIBITS = [
  {
    id: '2026-12-pilnos-akys-aukso',
    month: '2026-12',
    no: 1,
    featured: true,                    // the gallery opens on this one, whatever came later
    title: 'Pilnos akys aukso',
    subtitle: 'Eyes Full of Gold',
    statement:
      'Lithuanian speaks of eyes full of tears. These are full of gold: bright ideas rain down, melt, and are poured ' +
      'straight in, all day, through every screen we own. It is beautiful, and it burns. Keep pouring and see what is left.',
    materials: 'three.js, hand-written shaders, a head sculpted from equations, Web Audio · no scans, no photos, no recordings',
    interaction: 'Press and hold (or hold space) to pour. Let go and it slows. Move to look around.',
  },
  {
    id: '2026-12-gintarinis-kauliukas',
    month: '2026-12',
    no: 1,
    title: 'Gintarinis kauliukas',
    subtitle: 'The Amber D20',
    statement:
      'A twenty-sided die poured from Baltic gold, with a lamp inside. Throw it across the walnut table: ' +
      'the number that lands on top picks the subject, and one true thing about Lithuania appears, with its source underneath.',
    materials: 'three.js + hand-written resin shader, bloom, cannon-es physics, Web Audio · 30 hand-checked facts',
    interaction: 'Flick or tap to throw; shake your phone. Natural 20 is a critical. Every fact becomes a bead.',
  },
];
