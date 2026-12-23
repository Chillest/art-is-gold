/*
  The collection. One exhibit per month, oldest first.
  Each exhibit lives in its own root folder, named YYYY-MM-slug, so its URL is
  artisgold.lt/2027-01-ritinys/ . Never delete one: the archive is the portfolio.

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
    title: { lt: 'Pilnos akys aukso', en: 'Eyes Full of Gold' },
    statement: {
      lt: 'Lietuviškai sakoma: pilnos akys ašarų. Jos akys pilnos aukso. Ji žiūri į šviesą, kurios mes nematome, o ryškios ' +
        'idėjos plūsta greičiau, nei ji spėja jas sulaikyti. Ji rami. Jai skauda. Ji sudėta iš Vytauto Mačernio eilių: ' +
        '„Kartais žemė man atrodo“, „Visi tikėjimai – fantazijos žaislai“, „Miražai“, „Kapuose“ ir „Vizijų“ pabaiga.',
      en: 'Lithuanian speaks of eyes full of tears. Hers are full of gold. She looks into a light we never see, and the bright ' +
        'ideas pour in faster than she can hold them. She stays calm. It hurts. She is made of poems: Stephen Crane, ' +
        '“A man said to the universe”; Percy Bysshe Shelley, “Ozymandias”; W. B. Yeats, “The Second Coming”; Lord Byron, “Darkness”.',
    },
    materials: {
      lt: 'WebGL2, pačių rašyti šešėliuokliai, kodu nupieštas portretas, tikri eilėraščiai · be bibliotekų, be nuotraukų',
      en: 'WebGL2, hand-written shaders, a portrait drawn in code, real poems · no libraries, no photos',
    },
    interaction: {
      lt: 'Prieikite arčiau ir skaitykite. Eilutės nušvinta viena po kitos.',
      en: 'Come closer and read. The lines light up one after another.',
    },
  },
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
