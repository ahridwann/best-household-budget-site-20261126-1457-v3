// Rupiah Ledger — main.ts (Node 22, standard library only)
// Hands the site in: copies this directory's app/ and screenshots/ to /output and
// writes /output/dossier.json with the vendored make.fun library. The library file
// vendor/makefun-frontend.ts is the kit's copy, unchanged — the scorer rebuilds the
// dossier with its own copy and compares the two byte for byte, so this program must
// not edit the library or the bytes it writes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's own caps (from the kit's reference): only text_max_bytes shapes the
// dossier bytes; the other limits refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files. app/ counts beside /output's own 1000-entry cap, together with
// screenshots/ and dossier.json, so this entry leaves them room.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
