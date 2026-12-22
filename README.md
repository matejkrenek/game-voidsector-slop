# Voidsector Slop

A 2D pixel art space game, single player, built on [Slopforge Engine](https://github.com/matejkrenek/game-slopforge-engine).

**The rule:** this repository holds only what belongs to this game. A change that belongs to the engine is made in the engine repository, and the game then moves to the new engine version. The game imports only from `'engine'` and never patches files in `engine/`.

## Run
`npm run setup` once, then `npm start` and open http://localhost:8080. Without the artifact database nothing is saved.

`engine/` is a git submodule, its commit is the engine version the game runs on.

## Publish
`npm run files` prints the files of the page, engine included, as `[{ as, path }]`. The page uses the artifact capabilities `db` and `downloads`.

## Content
The game is built step by step from an empty canvas in the editors of the engine: sprites and effects, sounds, UI, and only then the game itself. So far it has one ship.
- `project.js` plugs the content into the engine, formats are in `engine/README.md`
- `art/` sprites drawn by code: `shapes.js` lights a shape for every one of 32 directions, `ships.js` holds the shapes, `sprites.js` registers them

The first complete version is the tag `first-version`.

## Saved data
Edits made in the editors, in the collections described in the engine README. Ids must not change.
