// Gullrock Light — the hand-in program for this entry (Node 22,
// standard library only, no build step).
// It copies the game and its screenshots into the output folder and
// asks the vendored make.fun library to write the dossier there.
import { buildDossier } from './vendor/makefun-game.ts';

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The folder this file lives in is the repository root, wherever the
// checkout happens to sit on disk.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));

// Graders set MAKEFUN_OUTPUT_DIR; a plain local run falls back to
// the conventional /output mount.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this bounty scores by, passed through untouched: the
// dossier text budget, how many screenshots may ride along and how
// large each may be, and the size limits for the game tree itself.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

// buildDossier returns the exact bytes to store; nothing here adds
// timestamps or ordering of its own, so repeat runs agree byte for
// byte.
writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
