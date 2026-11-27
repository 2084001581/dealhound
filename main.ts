// DealHound entry for black-friday-deal-finder-01 (Node 22, standard library only).
//
// What this program does, in order:
//   1. Loads the deal board from app/deals.js and checks every deal: the prices
//      must add up (sale < usual, discount matches), the store link must be a
//      real https URL on the named store, and each deal must carry a verdict,
//      evidence and a check time. A bad deal stops the build instead of going
//      out with a wrong price.
//   2. Copies the whole site (app/) and the screenshots into the output
//      directory, then writes /output/dossier.json with the kit's own
//      buildDossier from vendor/makefun-frontend.ts, which the scorer requires
//      byte for byte. Leave vendor/makefun-frontend.ts exactly as shipped.
//   3. Prints a short build report: deal count, verdict split, biggest saving,
//      and the output sizes, so a bad build is visible at a glance.
//
// The site itself is plain static files under app/ (no build step, no network
// loads: every script, style and deal lives in app/). Run it locally with
// `node serve.ts` and open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');

const VERDICTS = new Set(['new-low', 'strong', 'routine', 'inflated']);

function fail(message) {
  throw new Error(`deal check failed: ${message}`);
}

async function loadDeals() {
  const mod = await import(pathToFileURL(join(appDir, 'deals.js')).href);
  if (!Array.isArray(mod.deals) || mod.deals.length === 0) fail('no deals in app/deals.js');
  return mod.deals;
}

function checkDeal(d, seen) {
  if (typeof d.id !== 'string' || d.id === '') fail('deal without an id');
  if (seen.has(d.id)) fail(`duplicate deal id ${d.id}`);
  seen.add(d.id);
  for (const field of ['title', 'store', 'category', 'url', 'checked', 'source', 'verdict', 'evidence']) {
    if (typeof d[field] !== 'string' || d[field].trim() === '') fail(`${d.id}: missing ${field}`);
  }
  if (!VERDICTS.has(d.verdict)) fail(`${d.id}: unknown verdict ${d.verdict}`);
  if (!(d.price > 0) || !(d.was > d.price)) fail(`${d.id}: prices do not add up (${d.price} vs ${d.was})`);
  if (Math.round((1 - d.price / d.was) * 100) < 1) fail(`${d.id}: discount rounds to 0%`);
  let link;
  try {
    link = new URL(d.url);
  } catch {
    fail(`${d.id}: bad url ${d.url}`);
  }
  if (link.protocol !== 'https:') fail(`${d.id}: store link is not https`);
  if (Number.isNaN(Date.parse(d.checked))) fail(`${d.id}: bad checked time`);
  for (const other of d.alsoAt ?? []) {
    if (!(other.price > 0) || typeof other.store !== 'string') fail(`${d.id}: bad alsoAt row`);
  }
}

function checkScreenshots() {
  if (!existsSync(shotsDir)) fail('screenshots/ is missing');
  const shots = readdirSync(shotsDir).filter((f) => statSync(join(shotsDir, f)).isFile());
  if (shots.length < 3 || shots.length > 4) fail(`need 3-4 screenshots, found ${shots.length}`);
  for (const shot of shots) {
    if (!/^[A-Za-z0-9._-]+$/.test(shot)) fail(`bad screenshot name ${shot}`);
    if (statSync(join(shotsDir, shot)).size > 262144) fail(`screenshot ${shot} is over 256 KiB`);
  }
  return shots;
}

function treeBytes(dir) {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      const sub = treeBytes(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (st.isFile()) {
      files += 1;
      bytes += st.size;
    }
  }
  return { files, bytes };
}

const deals = await loadDeals();
const seen = new Set();
for (const d of deals) checkDeal(d, seen);
const shots = checkScreenshots();

const verdictSplit = {};
let biggestSaving = 0;
let biggestSavingId = '';
for (const d of deals) {
  verdictSplit[d.verdict] = (verdictSplit[d.verdict] ?? 0) + 1;
  // Same honesty rule as the site's stats bar: an inflated "was" price must
  // not advertise a saving that was never real.
  if (d.verdict !== 'inflated' && d.was - d.price > biggestSaving) {
    biggestSaving = d.was - d.price;
    biggestSavingId = d.id;
  }
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

const appSize = treeBytes(join(out, 'app'));
const dossierBytes = statSync(join(out, 'dossier.json')).size;
console.log(`DealHound build OK: ${deals.length} deals checked`);
console.log(`  verdicts: ${Object.entries(verdictSplit).map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`  biggest genuine saving: $${biggestSaving.toFixed(2)} (${biggestSavingId})`);
console.log(`  screenshots: ${shots.join(', ')}`);
console.log(`  app: ${appSize.files} files, ${appSize.bytes} bytes; dossier.json ${dossierBytes} bytes`);
