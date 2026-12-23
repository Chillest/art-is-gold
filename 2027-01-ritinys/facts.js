/*
  Hand-checked sample facts for "Gintarinis kauliukas".
  Each fact keeps its receipts: value, sentence, source link and the date it was checked.
  Later a nightly job can regenerate this file from OSP / meteo.lt / data.gov.lt / Wikidata,
  with the number-to-sentence step kept deterministic (no LLM phrasing).

  Category keys match the six faces of the die.

  License: this fact list is shared under CC BY-SA 4.0
  (https://creativecommons.org/licenses/by-sa/4.0/), because some facts are adapted
  from share-alike sources (Wikipedia; meteo.lt API data later). Sentences are our own
  words; every fact keeps its source name, link and check date.
*/
window.CATEGORIES = [
  { key: 'kainos',      label: 'Kainos',      en: 'Prices' },
  { key: 'gamta',       label: 'Gamta',       en: 'Nature' },
  { key: 'zmones',      label: 'Žmonės',      en: 'People' },
  { key: 'istorija',    label: 'Istorija',    en: 'History' },
  { key: 'oras',        label: 'Oras',        en: 'Weather' },
  { key: 'keistenybes', label: 'Keistenybės', en: 'Oddities' },
];

window.FACTS = [
  // ── Kainos ──
  { id: 1, cat: 'kainos', value: '€1,153',
    text: 'The gross minimum monthly wage in Lithuania in 2026, up from €1,038 a year earlier.',
    source: 'State Labour Inspectorate (VDI)', url: 'https://vdi.lrv.lt/en/posting-of-workers/remuneration/', checked: '2026-12-21' },
  { id: 2, cat: 'kainos', value: '€1,245',
    text: 'The minimum monthly wage already approved for 2027, a rise of 8 percent.',
    source: 'LRT, 1 July 2026', url: 'https://www.lrt.lt/en/news-in-english/19/2977300/minimum-wage-in-lithuania-to-rise-to-eur1-245-before-tax', checked: '2026-12-21' },
  { id: 3, cat: 'kainos', value: '€2,628',
    text: 'Average gross monthly earnings in the second quarter of 2026, 10.1 percent more than a year before.',
    source: 'State Data Agency, via LRT', url: 'https://www.lrt.lt/en/news-in-english/19/3033152/lithuania-s-average-wage-rises-10-1-year-on-year', checked: '2026-12-21' },
  { id: 4, cat: 'kainos', value: '3.4528',
    text: 'Litai for one euro: the fixed rate at which Lithuania swapped its currency on 1 January 2015.',
    source: 'Wikipedia: Lithuanian litas', url: 'https://en.wikipedia.org/wiki/Lithuanian_litas', checked: '2026-12-21' },
  { id: 5, cat: 'kainos', value: '4 : 1',
    text: 'From 1994 to 2002 the litas was pegged to the US dollar at four litai per dollar, before switching its peg to the euro.',
    source: 'Wikipedia: Lithuanian litas', url: 'https://en.wikipedia.org/wiki/Lithuanian_litas', checked: '2026-12-21' },

  // ── Gamta ──
  { id: 6, cat: 'gamta', value: '293.84 m',
    text: 'Aukštojas Hill, the highest point in Lithuania. The whole country is lowland: nothing reaches 300 metres.',
    source: 'Wikipedia: Aukštojas Hill', url: 'https://en.wikipedia.org/wiki/Aukštojas_Hill', checked: '2026-12-21' },
  { id: 7, cat: 'gamta', value: '937 km',
    text: 'The full length of the Nemunas, Lithuania\u2019s longest river, which runs from Belarus to the Curonian Lagoon.',
    source: 'Wikipedia: Neman', url: 'https://en.wikipedia.org/wiki/Neman', checked: '2026-12-21' },
  { id: 8, cat: 'gamta', value: '≈ 2,800',
    text: 'Lakes in Lithuania larger than half a hectare. Count the small ones too and it is thousands more.',
    source: 'Wikipedia: List of lakes of Lithuania', url: 'https://en.wikipedia.org/wiki/List_of_lakes_of_Lithuania', checked: '2026-12-21' },
  { id: 9, cat: 'gamta', value: '62.5 m',
    text: 'The depth of Lake Tauragnas, the deepest lake in Lithuania.',
    source: 'Wikipedia: Tauragnas', url: 'https://en.wikipedia.org/wiki/Tauragnas', checked: '2026-12-21' },
  { id: 10, cat: 'gamta', value: '98 km',
    text: 'The length of the Curonian Spit, a thin ribbon of sand dunes shared with Russia and a UNESCO World Heritage Site since 2000.',
    source: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org/en/list/994/', checked: '2026-12-21' },

  // ── Žmonės ──
  { id: 11, cat: 'zmones', value: '2,886,900',
    text: 'People living in Lithuania on 1 January 2026, about 3,800 fewer than a year earlier.',
    source: 'State Data Agency', url: 'https://vda.lrv.lt/en/news/annual-press-conference-main-economic-and-social-indicators-2025-0k7', checked: '2026-12-21' },
  { id: 12, cat: 'zmones', value: '3',
    text: 'EuroBasket titles won by the Lithuanian men\u2019s team: 1937, 1939 and 2003.',
    source: 'Wikipedia: Lithuania men\u2019s national basketball team', url: 'https://en.wikipedia.org/wiki/Lithuania_men%27s_national_basketball_team', checked: '2026-12-21' },
  { id: 13, cat: 'zmones', value: '3 × bronze',
    text: 'Olympic basketball medals in a row for Lithuania: Barcelona 1992, Atlanta 1996 and Sydney 2000.',
    source: 'Wikipedia: Lithuania men\u2019s national basketball team', url: 'https://en.wikipedia.org/wiki/Lithuania_men%27s_national_basketball_team', checked: '2026-12-21' },
  { id: 14, cat: 'zmones', value: '1547',
    text: 'The first book printed in Lithuanian, Martynas Mažvydas\u2019s Catechism, came off the press in Königsberg.',
    source: 'Wikipedia: Catechism of Martynas Mažvydas', url: 'https://en.wikipedia.org/wiki/Catechism_of_Martynas_Mažvydas', checked: '2026-12-21' },
  { id: 15, cat: 'zmones', value: '1579',
    text: 'Vilnius University was founded, making it one of the oldest universities in Central and Eastern Europe.',
    source: 'Wikipedia: Vilnius University', url: 'https://en.wikipedia.org/wiki/Vilnius_University', checked: '2026-12-21' },

  // ── Istorija ──
  { id: 16, cat: 'istorija', value: '1009',
    text: 'The name of Lithuania first appears in writing, in the Annals of Quedlinburg.',
    source: 'Wikipedia: Name of Lithuania', url: 'https://en.wikipedia.org/wiki/Name_of_Lithuania', checked: '2026-12-21' },
  { id: 17, cat: 'istorija', value: '1387',
    text: 'The Grand Duchy of Lithuania was baptised, the last pagan state in Europe to adopt Christianity.',
    source: 'Wikipedia: Christianization of Lithuania', url: 'https://en.wikipedia.org/wiki/Christianization_of_Lithuania', checked: '2026-12-21' },
  { id: 18, cat: 'istorija', value: '16 Feb 1918',
    text: 'The Council of Lithuania signed the Act of Independence in Vilnius.',
    source: 'Wikipedia: Act of Independence of Lithuania', url: 'https://en.wikipedia.org/wiki/Act_of_Independence_of_Lithuania', checked: '2026-12-21' },
  { id: 19, cat: 'istorija', value: '675 km',
    text: 'The Baltic Way, 23 August 1989: about two million people held hands from Vilnius through Riga to Tallinn.',
    source: 'Wikipedia: Baltic Way', url: 'https://en.wikipedia.org/wiki/Baltic_Way', checked: '2026-12-21' },
  { id: 20, cat: 'istorija', value: '11 Mar 1990',
    text: 'Lithuania became the first Soviet republic to declare the restoration of its independence.',
    source: 'Wikipedia: Act of the Re-Establishment of the State of Lithuania', url: 'https://en.wikipedia.org/wiki/Act_of_the_Re-Establishment_of_the_State_of_Lithuania', checked: '2026-12-21' },

  // ── Oras ──
  { id: 21, cat: 'oras', value: '+37.5 °C',
    text: 'The hottest temperature ever measured in Lithuania: Zarasai, 30 July 1994.',
    source: 'Lithuanian Hydrometeorological Service', url: 'https://meteo.lt/en/climate/extreme-events', checked: '2026-12-21' },
  { id: 22, cat: 'oras', value: '−42.9 °C',
    text: 'The coldest temperature ever measured in Lithuania: Utena, 1 February 1956.',
    source: 'Lithuanian Hydrometeorological Service', url: 'https://meteo.lt/en/climate/extreme-events', checked: '2026-12-21' },
  { id: 23, cat: 'oras', value: '36.3 °C',
    text: 'A new national June heat record, set at the end of June 2026.',
    source: 'LRT, 29 June 2026', url: 'https://www.lrt.lt/en/news-in-english/19/2975164/lithuania-sets-new-june-temperature-record-at-36-3c', checked: '2026-12-21' },
  { id: 24, cat: 'oras', value: '2024',
    text: 'The warmest year in Lithuania since records began.',
    source: 'LRT, 2 January 2025', url: 'https://www.lrt.lt/en/news-in-english/19/2451440/2024-declared-warmest-year-in-lithuania-on-record', checked: '2026-12-21' },
  { id: 25, cat: 'oras', value: '17 h',
    text: 'Daylight in Vilnius on midsummer\u2019s day. In late December it is under seven.',
    source: 'timeanddate.com: Vilnius sunrise and sunset', url: 'https://www.timeanddate.com/sun/lithuania/vilnius', checked: '2026-12-21' },

  // ── Keistenybės ──
  { id: 26, cat: 'keistenybes', value: '1 Apr 1997',
    text: 'Užupis, a Vilnius neighbourhood, declared itself a republic. Its constitution says a dog has the right to be a dog.',
    source: 'Wikipedia: Užupis', url: 'https://en.wikipedia.org/wiki/Užupis', checked: '2026-12-21' },
  { id: 27, cat: 'keistenybes', value: '1995',
    text: 'Vilnius put up a bronze bust of Frank Zappa, a musician who never had any link to Lithuania.',
    source: 'Wikipedia: Frank Zappa', url: 'https://en.wikipedia.org/wiki/Frank_Zappa', checked: '2026-12-21' },
  { id: 28, cat: 'keistenybes', value: '100,000+',
    text: 'Crosses on the Hill of Crosses near Šiauliai. The Soviets bulldozed it several times; people kept bringing more.',
    source: 'Wikipedia: Hill of Crosses', url: 'https://en.wikipedia.org/wiki/Hill_of_Crosses', checked: '2026-12-21' },
  { id: 29, cat: 'keistenybes', value: '1989',
    text: 'French geographers placed the geographical centre of Europe in Lithuania, near Purnuškės, north of Vilnius.',
    source: 'Wikipedia: Geographical midpoint of Europe', url: 'https://en.wikipedia.org/wiki/Geographical_midpoint_of_Europe', checked: '2026-12-21' },
  { id: 30, cat: 'keistenybes', value: '2001',
    text: 'Grūtas Park opened near Druskininkai: a forest full of toppled Soviet statues, nicknamed \u201cStalin World\u201d.',
    source: 'Wikipedia: Grūtas Park', url: 'https://en.wikipedia.org/wiki/Grūtas_Park', checked: '2026-12-21' },
];
