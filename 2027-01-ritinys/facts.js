/*
  Hand-checked facts for "Ritinys", in English with a Lithuanian version (lt) of each.
  Each fact keeps its receipts: value, sentence, source link and the date it was checked.
  Later a nightly job can regenerate this file from OSP / meteo.lt / data.gov.lt / Wikidata,
  with the number-to-sentence step kept deterministic (no LLM phrasing).

  Category keys match the six subjects of the lane.
  Questions for the knowledge test live in questions.js.

  License: this fact list is shared under CC BY-SA 4.0
  (https://creativecommons.org/licenses/by-sa/4.0/), because some facts are adapted
  from share-alike sources (Wikipedia; meteo.lt API data later). Sentences are our own
  words; every fact keeps its source name, link and check date.
*/
window.CATEGORIES = [
  // label: the Lithuanian name, en: the English one. Each language shows only its own.
  { key: 'kainos',      label: 'Kainos',      en: 'Prices' },
  { key: 'gamta',       label: 'Gamta',       en: 'Nature' },
  { key: 'zmones',      label: 'Žmonės',      en: 'People' },
  { key: 'istorija',    label: 'Istorija',    en: 'History' },
  { key: 'oras',        label: 'Oras',        en: 'Weather' },
  { key: 'keistenybes', label: 'Keistenybės', en: 'Oddities' },
];

// Every fact now comes with a question: see questions.js (built from questions/facts-*.json).
window.FACTS = [];

