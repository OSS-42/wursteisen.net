// Builds the static site: copies site/ to dist/ and finishes the pages for production.
// No dependencies, so there is nothing for npm audit to flag.
import { cp, rm, readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

const SRC = 'site';
const OUT = 'dist';

await rm(OUT, { recursive: true, force: true });
await cp(SRC, OUT, { recursive: true });

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

// "dev/index.html" -> "dev/", "index.html" -> "./", "../index.html" -> "../"
const clean = (url) => url.replace(/(^|\/)index\.html$/, (m, slash) => slash || './');
const built = new Date().toISOString();
let pages = 0;

for await (const file of htmlFiles(OUT)) {
  let html = await readFile(file, 'utf8');
  // Relative links between pages: serve clean URLs that match the canonical ones.
  html = html.replace(/href="(?![a-z]+:|\/\/|#)([^"]*index\.html)"/g, (m, url) => `href="${clean(url)}"`);
  // Side and language switch paths used by the page script.
  html = html.replace(/<script>window\.EW=(\{.*?\});<\/script>/, (m, json) => {
    const cfg = JSON.parse(json);
    for (const lang of Object.keys(cfg.paths || {}))
      for (const side of Object.keys(cfg.paths[lang])) cfg.paths[lang][side] = clean(cfg.paths[lang][side]);
    cfg.built = built;
    return `<script>window.EW=${JSON.stringify(cfg)};</script>`;
  });
  await writeFile(file, html);
  pages++;
  console.log('  ' + relative(OUT, file));
}
console.log(`Built ${pages} pages into ${OUT}/`);
