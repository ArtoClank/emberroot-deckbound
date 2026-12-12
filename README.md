# emberroot-deckbound

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ArtoClank/emberroot-deckbound/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ArtoClank/emberroot-deckbound/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberroot Deckbound** — a complete roguelike deckbuilder. You are the
Rootkeeper, climbing a burning forest room by room: pick your route on a
branching map, fight turn-based card battles against enemies whose next
move is telegraphed above their heads, draft a stronger deck after every
victory, and fell **THE HEARTWOOD** at the top of the run.

- **Branching room map:** 7 floors of battles, elites, campfires, a
  merchant, mystery events and relic shrines — every path ends at the boss.
- **Real card combat:** 3 Energy a turn, a 5-card hand, draw / discard /
  exhaust piles, Block, and Poison, Weak, Vulnerable and Strength.
- **Enemy intents:** every foe shows exactly what it will do next —
  attack, multi-hit, block, buff or debuff — before you commit your cards.
- **Build your deck:** draft 1 of 3 cards after each battle, buy and prune
  at the merchant, collect relics and potions, rest or kindle at campfires.
- **24 original cards, 9 original creatures,** all art drawn as inline SVG
  and every sound synthesised with WebAudio. No image or audio files, no
  network requests, no build step.

## Run it

Node 22+, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

Mouse: click a card, then click an enemy. Keys **1–9** play cards,
**←/→** choose a target, **Enter** ends the turn. Spend your Energy,
watch the intents, keep some Block up before a big hit — and don't let
the Heartwood's Strength grow.

## Layout

- `game/index.html` — page shell and all styling
- `game/src/cards.js` — card, relic and potion definitions
- `game/src/enemies.js` — creatures and intent patterns
- `game/src/map.js` — branching room-map generation
- `game/src/combat.js` — turn, energy, pile and status-effect rules
- `game/src/render.js` — DOM rendering and SVG creature art
- `game/src/audio.js` — synthesised WebAudio sound
- `game/src/input.js` — keyboard controls
- `game/src/main.js` — run state machine and screens

Entry for the make.fun bounty
[best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed — see `LICENSE`.
