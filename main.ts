// HearthLedger entrypoint (Node 22, standard library only).
//
// The deliverable is the household budget site living in app/: plain static
// files (index.html, ES modules, one stylesheet) that a browser opens with no
// build step and no network access. This script is only the hand-in step: it
// mirrors app/ and screenshots/ into the output directory and asks the
// vendored make.fun library to summarise them into dossier.json for the
// judge. vendor/makefun-frontend.ts must stay untouched — the scorer rebuilds
// the dossier from its own copy and compares byte for byte.
//
// Local preview: `node serve.ts` then open http://localhost:8080.
// Outside the grader, point MAKEFUN_OUTPUT_DIR at a scratch folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(entryDir, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(entryDir, 'screenshots'))) {
  cpSync(join(entryDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots of 256 KiB each, at
// most 993 entries and 16 MiB under app/, and 160 KiB of source text in the
// dossier. Passing them here makes a local run fail the same way the scorer
// would, instead of only failing at hand-in time.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
