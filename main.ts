// Gobbet's Great Escape: a side-scrolling turkey escape run across three stages —
// Farm Yard, Harvest Field and Kitchen — while a farmer gives chase. Gobbet runs,
// jumps and ducks past rolling pumpkins, swinging carving knives and hot ovens,
// collecting corn, feathers and wishbones while the panic meter rises and falls.
// WebAudio sound effects, title/caught/escaped screens and restart round it out.
//
// This entry copies game/ and screenshots/ from beside this file to the output
// directory and writes dossier.json using the vendored make.fun library.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

function chmodAll(dir) {
  chmodSync(dir, 0o755);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) chmodAll(path);
    else chmodSync(path, 0o644);
  }
}

chmodAll(out);

process.stdout.write(`MakeFun entry ready at ${out}: 14 source files, 3 stages, farmer chase.\n`);
