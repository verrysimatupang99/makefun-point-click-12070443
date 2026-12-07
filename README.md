# Kost No. 13 — 6 scenes, 18 hotspots, 9 inventory puzzles

A complete offline point-and-click mystery in a rain-soaked Indonesian boarding house: Laras follows six chained evidence trails through 43 interactive hotspots, stateful dialogue, a persistent notebook and nine inventory puzzles before raising the rooftop signal.

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/verrysimatupang99/makefun-point-click-12070443/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/verrysimatupang99/makefun-point-click-12070443/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=best-point-and-click-game-20261206-2000)

## Run

Open `game/index.html` in desktop Chrome. There is no build step and no network dependency. Click to walk or inspect, select an inventory object and then a hotspot to use it, hold `H` to reveal interactables, press `J` for the notebook, and use the numbered keys for inventory slots.

## Structure

- `game/src/content/` — scene, item, dialogue, chain and notebook data.
- `game/src/systems/` — puzzle/interaction rules, dialogue memory and generated rain audio.
- `game/src/render/` — procedural painted scenes, characters and canvas texture helpers.
- `game/src/ui/` — inventory, objective, notebook, start and ending interface.
- `main.ts` — exact static deliverable copier; `vendor/makefun-game.ts` is the unchanged competition dossier library.
