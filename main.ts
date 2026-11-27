// NusaStat entry program (Node 22, standard library only).
// It hands the site in: copies this repository's app/ and screenshots/
// into the output directory and writes /output/dossier.json with the
// vendored make.fun dossier library. The grader runs this program twice
// and requires byte-identical output, so it does no timestamps, no
// random work, and no network: it only copies files and builds the
// dossier from what is on disk.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Start from a clean output directory so a stale file from an earlier
// run can never leak into the entry. Never remove the output directory
// itself: in the grader /output is a mount point on a read-only parent,
// so removing it fails (EACCES/EROFS). Remove only its contents, and
// only create the directory when it does not exist yet: even mkdir on
// an already existing directory fails there, because the kernel checks
// write permission on the read-only parent before noticing the
// directory already exists.
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}

cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The gate's own caps: only text_max_bytes shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; app/ over 993 entries or 16 MiB).
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
