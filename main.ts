// Emberroot Deckbound — hand-in program for the make.fun roguelike
// deckbuilder bounty (Node 22+, standard library only, no network).
//
// The game is the static site under game/: index.html plus ES modules in
// game/src/ (cards, enemies, map, combat, render, audio, input, main).
// It plays offline in a desktop browser with keyboard and mouse — a
// branching room map, turn-based card combat with telegraphed enemy
// intents, an energy counter, draw/discard/exhaust piles, card drafting,
// relics, potions, a merchant, campfires and a boss at the top of the run.
//
// This program copies game/ and screenshots/ from beside this file into
// /output and writes /output/dossier.json using buildDossier from the
// kit's vendored library. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To play locally instead: `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, so a local run refuses exactly what the grader
// would: at most 4 screenshots of 256 KiB each, at most 993 files under
// game/ totalling 48 MiB, no game/ path over 1,000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handInEmberroot(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log(`Emberroot Deckbound handed in: game/, screenshots/ (cover first) and dossier.json written to ${out}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}

handInEmberroot();
