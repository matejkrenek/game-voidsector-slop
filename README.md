# Voidsector Slop

A 2D pixel art space game, single player, built on [Slopforge Engine](https://github.com/matejkrenek/game-slopforge-engine).

**The rule:** this repository holds only what belongs to this game. A change that belongs to the engine is made in the engine repository, and the game then moves to the new engine version. The game imports only from `'engine'` and never patches files in `engine/`.

## Run
`npm run setup` once, then `npm start` and open http://localhost:8080. Without the artifact database nothing is saved.

`engine/` is a git submodule, its commit is the engine version the game runs on.

## Publish
`npm run files` prints the files of the page, engine included, as `[{ as, path }]`. The page uses the artifact capabilities `db` and `downloads`.

## Content
The game is built step by step from an empty canvas in the editors of the engine: sprites and effects, sounds, UI, and only then the game itself. So far it has modular ships and the UI: main menu, settings and HUD.
- `project.js` plugs the content into the engine, formats are in `engine/README.md`
- `ships/` ships made of polygons and parts. `hulls.js` core ships with their sockets, `parts.js` guns, rockets, wings, engines and equipment (a new part = one row, it shows up everywhere it fits), `build.js` turns a build `{ id, hull, parts: { 'wing-l/tip': 'missile' } }` into a ship, `view.js` the Ships view. Parts and sockets are described in `engine/2d/modular.js`, polygons in `engine/2d/polygons.js`
- `ui/` the UI in the look of a green phosphor monitor, drawn smooth at full resolution: `look.js` colours and fonts, `elements.js` kinds of elements (`crt` is the glow and scanlines over a screen), `radar.js`, `logo.js`, `screens.js` default screens, `data.js` values, settings and commands. `space` is a placeholder background
- `sound/console.js` sounds of the UI and when they play
- `game/view.js` the Game view, so far only the UI as a player sees it
- `art/` sprites drawn by code: `shapes.js` lights a shape for every one of 32 directions, `ships.js` holds the shapes, `sprites.js` registers them

The first complete version is the tag `first-version`.

## Saved data
Edits made in the editors, in the collections described in the engine README, and `ships` (the build of every hull). Ids of hulls, sockets and parts are stored in builds. Ids must not change. Settings of the player are in localStorage (`voidsector-settings`).
