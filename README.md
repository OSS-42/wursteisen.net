# wursteisen.net

Eric Wursteisen's personal website. Three sides of one person, each in English and French:

| Side | English | French |
| --- | --- | --- |
| Professional | `/` | `/fr/` |
| Developer | `/dev/` | `/fr/dev/` |
| Soccer coach | `/coach/` | `/fr/coach/` |

Every page is plain, prerendered HTML with its own title, description, canonical URL, hreflang links, Open Graph and Twitter cards, and Person JSON-LD. The CSS and script are inline, so there is no framework and no runtime dependency.

## Layout

```
site/            the site as it is served
  index.html     one folder per page (fr/, dev/, fr/dev/, coach/, fr/coach/)
  img/           project screenshots, portraits, the dev map texture
  og/            1200x630 social cards, one per page
  sitemap.xml, robots.txt, CV_EW_FR.pdf, favicon.ico
scripts/
  build.mjs      copies site/ to dist/, turns links into clean URLs, stamps the build date
  serve.mjs      tiny local server
```

## Work on it

Needs Node 20 or later. There are no packages to install.

```sh
npm run dev       # serve site/ at http://localhost:5173/
npm run build     # write dist/
npm run preview   # serve dist/ at http://localhost:4173/
```

Text lives in the page files. Each page carries its English and French strings in the `window.EW` script, so a wording change has to be made in both language files of that side (for example `site/coach/index.html` and `site/fr/coach/index.html`).

## Publish

Push to `main`. GitHub Actions runs `npm ci` and `npm run build`, then rsyncs `dist/` to the droplet. Secrets live in the repo **Settings → Secrets and variables → Actions**, not in this file.

The server only needs to serve `index.html` for a folder, which nginx and Apache do by default.
