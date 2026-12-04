# Starfall Survey

[![Best Space Exploration Game](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/mietrea519-cyber/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/mietrea519-cyber/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

A complete, original space exploration game, built for the
[Best Space Exploration Game bounty on make.fun](https://make.fun/c/best-space-exploration-game-20261204-1200).

## The game

You fly the survey skiff **SS Kestrel** through the Veridia Belt: seven
worlds, three lost artifacts, one tank of fuel, and eight minutes on the
mission clock.

- **Fly** with `W A D` (thrust / turn) or click a world to set a course —
  the ship drifts on Newtonian physics, so every burn is a decision.
- **Scan** with `E` near a world: each survey pays credits, banks a sample,
  and leaves a clue pointing to the next rich signal.
- **Dock** at Halcyon Gate to refuel and sell samples.
- **Win** by recovering all 3 artifacts and bringing them home before the
  clock runs out.

## Play it

Open `game/index.html` in a desktop browser — the game is plain static
files with no build step and no network requests. `P` pauses, `M` toggles
sound, `R` restarts.

## Layout

- `game/index.html` — page, HUD and survey log
- `game/style.css` — the flight-deck styling
- `game/src/main.js` — bootstrap, game loop, state machine
- `game/src/world.js` — the Veridia Belt: worlds, resources, clue chain
- `game/src/ship.js` — thrust, drift and autopilot
- `game/src/scan.js` — the survey sweep
- `game/src/log.js` — the survey log
- `game/src/hud.js` — fuel, credits, artifacts, clock
- `game/src/render.js` — canvas drawing: belt, worlds, ship, minimap
- `game/src/audio.js` — synthesized sound, no audio files
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — screenshot presets (`?shot=start|play|end`)
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`
- `screenshots/` — renders of the game's own code in a browser

## License

MIT — see [LICENSE](LICENSE).
