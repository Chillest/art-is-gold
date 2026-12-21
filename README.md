# Art Is Gold

A slow, design-driven gallery of coded art: **one new piece every month**, each one a
self-contained, interactive web page. Plain static files, no framework, no build step.

## Structure

```
index.html            gallery shell: current piece full-bleed + archive + about
css/site.css          gallery styles
js/gallery.js         picks the piece (#YYYY-MM or newest), archive grid, countdown
works/works.js        the collection: one entry per month
works/YYYY-MM/        one artwork = one folder with its own index.html (no shared deps)
works/_template/      starting point for a new month
```

## Preview locally

```powershell
python -m http.server 8765
```

Then open http://localhost:8765. (Opening `index.html` straight from disk also works;
only the live "source size" readout needs a server.)

## Publishing next month's piece

1. Copy `works/_template` to `works/2027-01` and make the art in its `index.html`.
   Keep it self-contained: inline CSS/JS, or files inside that same folder.
2. Add an entry to `works/works.js` (id, no, title, statement, medium, interaction, path).
3. Commit and push. The host redeploys automatically.

Every piece also lives at its own URL, e.g. `/works/2026-12/`, and `/#2026-12` opens it
inside the gallery.

## Hosting (free, static) with the Hostinger domain

Recommended: **GitHub Pages**. Free, HTTPS included, deploys on every push, and the
code is already in git. The domain stays registered at Hostinger; only DNS records change.

1. Push this repo to GitHub (e.g. `Chillest/art-is-gold`).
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
