# Voidsector Slop

A 2D pixel art space game, single player, built on [Slopforge Engine](https://github.com/matejkrenek/game-slopforge-engine).

**The rule:** this repository holds only what belongs to this game. A change that belongs to the engine is made in the engine repository, and the game then moves to the new engine version. The game imports only from `'engine'` and never patches files in `engine/`.

## Run
`npm run setup` once, then `npm start` and open http://localhost:8080. Without the artifact database nothing is saved.

`engine/` is a git submodule, its commit is the engine version the game runs on.

## Publish
`npm run files` prints the files of the page, engine included, as `[{ as, path }]`. The page uses the artifact capabilities `db` and `downloads`.

## Content
The game is built step by step from an empty canvas in the editors of the engine: sprites and effects, sounds, UI, and only then the game itself. So far it has modular ships.
- `project.js` plugs the content into the engine, formats are in `engine/README.md`
- `art/` pixel art sprites in folders of the Sprites view: `hulls.js` core ships with their sockets, `parts.js` guns, rockets, wings, engines and equipment, `flames.js`, `colors.js`. Small ones are text, one letter = one pixel, hulls and wings are drawn from polygons by `shapes.js`
- `ships/` ships put together from those sprites: `build.js` works with a build `{ id, hull, parts: { 'wing-l/tip': 'missile' } }`, `view.js` is the Ships view. A part added in the Sprites view (New, or the field Part) is offered in every socket that takes its kind. Parts, sockets and marks are described in `engine/2d/modular.js`

The first complete version is the tag `first-version`.

## Saved data
Edits made in the editors, in the collections described in the engine README, and `ships` (the build of every hull). Ids of hulls, sockets and parts are stored in builds. Ids must not change.
