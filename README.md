# Art Is Gold

A slow, design-driven gallery of coded art: **one new piece every month**, each one a
self-contained, interactive web page. Plain static files, no framework, no build step.

## Structure

```
index.html                     gallery shell: current piece full-bleed + archive + about
css/site.css, js/gallery.js    the shared frame (placard, archive grid, countdown)
exhibits.js                    the collection: one entry per month
2027-01-ritinys/                one exhibit = one root folder, self-contained (no shared deps)
_template/                     starting point for a new month
_sketches/                     unlisted experiments (e.g. aurum-flow)
```

## Preview locally

```powershell
python -m http.server 8765
```

Then open http://localhost:8765. (Opening `index.html` straight from disk also works;
only the live "source size" readout needs a server.)

## Publishing next month's piece

1. Copy `_template` to `2027-01-your-slug` and make the art in its `index.html`.
   Keep it self-contained: inline CSS/JS, or files inside that same folder.
2. Add an entry to `exhibits.js` (id = folder name, month, no, title, statement, materials, interaction).
3. Commit and push. The host redeploys automatically.

Every piece lives at its own permanent URL, e.g. `/2027-01-ritinys/`, and
`/#2027-01-ritinys` opens it inside the gallery.

## Exhibit No. 001: Pilnos akys aukso (Eyes Full of Gold)

A calm young woman in a wide visor, set entirely in lines of real poems, in front of a dark and empty city made
of the same lines. Liquid gold runs from under the glass, with circuit lines burning through it, and breaks into
falling letters. This entry is `featured: true` in `exhibits.js`, so the gallery opens on it.

Each language shows only its own poems. Lithuanian: Vytautas Mačernis. English: Stephen Crane, Percy Bysshe Shelley,
W. B. Yeats, Lord Byron. All of them died more than 70 years ago; the texts and sources are in `_sketches/eyes-poem/POEMS.md`.

She is drawn from zero, nobody's likeness. In `_sketches/eyes-poem/`, `draw.py` (Python, Pillow) draws the layers and
`build.py` puts `texts.json` into `page.html` and writes `index.html`; copy `index.html` and the six PNGs into the exhibit
folder. Earlier versions are kept in `_sketches/eyes-*`.

## Exhibit No. 002: Ritinys (the amber disc)

After ripka, or ritinis, a Lithuanian field game where a disc is rolled and the other side
stops it with sticks (said to go back to Vytautas's soldiers; the source is a sports body,
World Ethnosport, not archaeology, so the placard says "said to"). Flick the amber disc down an
endless walnut lane whose gold-inlaid bands repeat (Kainos, Gamta, Žmonės, Istorija, Oras, Keistenybės).
While it rolls you steer it (drag, tilt the phone, or arrow keys) and keep it alive with a push
(tap or space) when the gold mark on its rim comes over the top. Sticks reach in from the rails,
as the other team's would, and get denser and start to sweep the farther you go. Distance is the
score; the longest roll is remembered on the device. The band it falls in picks the category, then a fact from it is shown like a museum placard,
with its source and the date it was checked. Each fact has a share link (`#fact-12`).
The 30 facts in `2027-01-ritinys/facts.js` are hand-checked.

The earlier amber dice (CSS die, D6, D20) are kept in `_sketches/`; the old
`/2026-12-gintarinis-kauliukas/` link redirects here.

Later: a nightly GitHub Action with Python fetchers (Statistics Lithuania OSP API, meteo.lt,
data.gov.lt, Wikidata) can regenerate `facts.js`, keeping the number-to-sentence step
deterministic. The roll counter is per visitor for now; a global count needs a tiny backend.

## Hosting (free, static) with the Hostinger domain

Recommended: **GitHub Pages**. Free, HTTPS included, deploys on every push, and the
code is already in git. The domain stays registered at Hostinger; only DNS records change.

1. Repo: https://github.com/Chillest/art-is-gold (Pages is already on, serving `main` at the root).
2. Repo → Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. Same page → Custom domain: enter the domain (e.g. `artisgold.lt`). GitHub adds a `CNAME` file.
4. Hostinger hPanel → Domains → the domain → **DNS / Nameservers** → DNS records:
   - Delete the existing `A` record(s) for `@` and the `CNAME` for `www` (Hostinger parking).
   - Add four `A` records, name `@`:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Optional IPv6, four `AAAA` records, name `@`:
     `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` record, name `www`, target `chillest.github.io`
5. Wait for DNS (minutes to a few hours), then tick **Enforce HTTPS** in Settings → Pages.
6. Recommended: verify the domain in GitHub → your profile Settings → Pages, so nobody
   else can claim it on GitHub.

Alternatives:
- **Cloudflare Pages**: fastest CDN and nice analytics, but an apex domain (`artisgold.lt`
  without `www`) needs the domain's nameservers moved from Hostinger to Cloudflare (free).
- **Netlify**: similar to GitHub Pages; apex `A` record `75.2.60.5`, `www` CNAME to the
  Netlify site name. Free tier has build-minute and bandwidth caps.

## Data rights (read before adding a source)

Full research: https://claude.ai/artifact/4eSvPerVCgBsmh5gbvKDiS (practical read, not legal advice).

| Source | License | Use |
|---|---|---|
| meteo.lt **API** (LHMT) | CC BY-SA 4.0 | Yes. API only, never scrape meteo.lt pages (site content is personal-use only). |
| Statistics Lithuania / OSP API | free, name the producer | Yes. Credit "Valstybės duomenų agentūra". |
| data.gov.lt | set per dataset | Check each dataset's license when you pick it. |
| Wikidata | CC0 | Yes. |
| Wikipedia | CC BY-SA 4.0 | Facts only, in our own words, with a link. |
| LRT, VDI | all rights reserved / none stated | Facts only, own words, link; prefer the primary source they quote. |

Rules: every fact stores source name, link and date and shows them on the placard; sentences
are our own (templates, no copied text, no LLM phrasing); no institution logos; the fact list is
shared under CC BY-SA 4.0 because of the share-alike sources.

Open: confirm the OSP site license in its footer; check each data.gov.lt dataset.

## Languages

The site speaks Lithuanian and English (the quiet LT / EN switch in the top bar). Each language shows
only itself. Every page, and every piece, finds the language the same way:

1. `?lang=lt` or `?lang=en` in its URL, then
2. the visitor's saved choice, `localStorage['aig-lang']`, then
3. the browser: any `navigator.languages` entry starting with `lt` gives Lithuanian, otherwise English.

It then sets `<html lang>`. The gallery opens each piece with `?lang=…`. When the visitor switches,
it saves the choice and calls `iframe.contentWindow.postMessage({ type: 'aig-lang', lang }, location.origin)`.
A piece listens for that, and for the `storage` event, and changes its words in place without reloading.
At its own address a piece shows its own small LT / EN switch, which is hidden when it is embedded.

In `exhibits.js`, the text fields (`subtitle`, `statement`, `materials`, `interaction`, and optionally
`title`) are pairs: `{ lt: '…', en: '…' }`. A plain string still works.

## One room at a time

The front page is a single room filling the screen, with no scrolling. Only the open room runs: changing
rooms replaces the one iframe, so the previous piece is unloaded, not hidden. Once there are two rooms or
more, a quiet "Rooms" button in the top bar opens a list of stills. Each room folder keeps a `still.jpg`
(4:3, about 1200 × 900) for that list. About and the countdown to the next room live at the foot of the
panel behind the +. Old links still work: `#<room id>` opens that room, `#about` opens the panel.
