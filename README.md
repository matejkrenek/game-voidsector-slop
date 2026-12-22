# Voidsector Slop

A 2D pixel art space roguelite in the browser: mine flux, bring it to your station, charge the jump drive while three factions fight around you, and jump through 8 sectors on the way home. Single player. Built on [Slopforge Engine](https://github.com/matejkrenek/game-slopforge-engine), inspired by VOIDSECTOR.

**The rule:** this repository holds only what belongs to this game. A change that belongs to the engine is made in the engine repository, and the game then moves to the new engine version. The game imports only from `'engine'` and never patches files in `engine/`.

## Run
`npm run setup` once, then `npm start` and open http://localhost:8080. Without the artifact database nothing is saved.

`engine/` is a git submodule, its commit is the engine version the game runs on.

## Publish
`npm run files` prints the files of the page, engine included, as `[{ as, path }]`. The page uses the artifact capabilities `db` and `downloads`.

## Game (`game/`)
The simulation knows nothing about drawing: `run.js` (`createRun`) steps by 1/60 s and reports what happened through `emit(type, data)`.
- `view.js` stage, controls, screens and what buttons do; `draw.js` draws a sector; `feel.js` turns events into sounds, particles and shake
- `rules.js` constants and experience, `sector.js` the star map and what a sector holds
- `ships.js` player ships, `weapons.js` weapons and abilities, `modules.js` modules and fusions offered on a new level
- `enemies.js` factions, kinds, behavior and elites, `bosses.js` the bosses of sectors 4 and 8
- `station.js` the parts, prices and power rules of the station. A reactor powers its neighbours

Ore is safe only once unloaded at the station. Threat grows the longer a sector lasts.

## Content
- `art/` sprites are drawn by code: `shapes.js` lights a shape for every one of 32 directions, `ships.js` and `things.js` hold the shapes, `sprites.js` registers them, `effects.js` particles
- `ui/` screens, elements and the `terminal` skin
- `sound/` synthesized sounds; songs `home`, `void` and `boss` are original, `python3 sound/music/soundtrack.py` renders their stems

## Saved data
Collection `progress`, record `captain`: materials, ships, station and records. Ids must not change.
