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
- `art/` pixel art sprites in folders of the Sprites view: `hulls.js` core ships with their sockets, `parts.js` guns, rockets, wings, engines and equipment, `flames.js`, `shots.js` what the weapons fire, `ores.js` pieces of ore in asteroids, `colors.js`. All are text, one letter = one pixel. `colors.js` holds the one look they share: dark body, an edge that blends in, the main colour only on what glows
- `art/blocks.js` blocks of buildings on a grid of 16 pixels: cores, corridors, rooms and defences, put together from shapes by `art/shapes.js`. Green, a plan paints them in the colour of its faction
- `buildings/` bases and outposts put together from those blocks (`engine/2d/building.js`): `outposts.js` the plans of the enemy, from a listening post to gigantic ones, `view.js` the Buildings view, where they are changed and new ones built. Health and weapons of blocks are in `data/blocks.js`, the Database view. Only the look so far, nothing of it is in the game yet
- `art/enemy.js` enemies are built like the player's ships, in red, from parts of their own kinds (`enemy-hull`, `enemy-gun`…), so neither side is offered parts of the other: `enemy-hulls.js` small ones, `enemy-parts.js` parts they share. `bosses.js` five large ones with parts of their own in `boss-parts.js` (kinds `boss-gun`, `boss-wing`…), drawn by layered plates (`plates.js`) instead of text
- `art/effects.js` particle effects of the player's ship, each with its sound: trails of engines, one for every weapon and the shockwave. Both are changed in the Sprites view, tab Effects
- `data/` tables: `materials.js` (colour, ore sprites, effects and sounds of each), `weapons.js` (delay, shot, speed, spread, effect), `ships.js` (how each hull flies) `abilities.js`, `moves.js` (maneuvers: delay, time, speed, effects) and `enemies.js` (the hull, numbers and drops of every enemy, bosses have `kind: 'boss'`; so far only Fly reads how they fly) in the Database view, `asteroids.js`, `planets.js` and the background of space (`skies.js`, `auroras.js`, `galaxies.js`, `nebulae.js`, `stars.js`) are generated sprites in folders of the Sprites view. The HUD takes names and colours of materials from here too
- `space/` pictures computed from those tables and a seed: `asteroid.js` joins cut stones, each of one material, and puts its ore into them (`stones` says where each one is), `planet.js` makes small planets. `aurora.js`, `galaxy.js`, `nebula.js` and `star.js` make light in the background, animated in loops of the same length (`glow.js` turns light into flat tones), `sky.js` puts whole backgrounds together from them: `skyThings` places the things, so that a game can draw each in a layer of its own with `add: 1`. `background.js` does that: an endless background put together where the camera comes, in regions looking like the rows of the table Space, with planets and belts of asteroids
- `ships/` ships put together from those sprites: `build.js` works with a build `{ id, hull, parts: { 'wing-l/tip': 'missile' } }`, `view.js` is the Ships view, its Fly mode (`flight.js`) tries the ship out: flying, weapons, the shockwave and maneuvers (`moves.js`: barrel roll, dash, half loop, leaning into turns, lines behind the wings). `pilot.js` is that ship under the controls, for Fly (`flight.js`) and for the game. `engine-sound.js` mixes the sound of engines in flight from tracks (exhaust, rumble, turbine, crackle, rush) by thrust, speed and turning, and adds pops and puffs of side thrusters. `craft.js` is what others share with it: steering, shooting from muzzles, drawing with flames. Fitting and removing parts is heard too, and the slider Sound is the volume of effects from the settings. `weapons.js` finds the weapon of a muzzle in the Database: by its part, else by the effect at the muzzle. `pictures.js` whole ships for downloads. A part added in the Sprites view (New, or the field Part) is offered in every socket that takes its kind. Parts, sockets and marks are described in `engine/2d/modular.js`
- `sound/music.js` songs and the situations that mix their stems, `sound/music/*.py` compose and render the stems: `soundtrack.py` menu, flight and the first boss, `places.py` shop, dock, upgrades and deep space, `bosses.py` six more bosses, `band.py` instruments and drums
- `ui/` the UI in the look of a green phosphor monitor, drawn smooth at full resolution: `look.js` colours and fonts, `elements.js` kinds of elements (`crt` is the glow and scanlines over a screen), `compass.js` a small radar tube with contacts as dots, `radar.js`, `logo.js`, `screens.js` default screens, `data.js` values, settings and commands
- `sound/sounds.js` folders of sounds and what the UI plays when, one file per folder: `interface.js`, `movement.js`, `shooting.js`, `impacts.js`, `mining.js`, `progress.js`, `alerts.js`. Besides the interface, those of engines, weapons and the shockwave are heard, through the effects in `art/effects.js`
- `game/view.js` the Game view, the menu, settings and the game. So far the game is flying through the endless background with a random ship, values in the HUD are samples. `menu-scene.js` is the living space behind the menu and settings, `battle.js` the ships that fight in it, silently. The sky is the row Behind the menu of the table Space, ships of the player have their builds from the Ships view

The first complete version is the tag `first-version`.

## Saved data
Edits made in the editors, in the collections described in the engine README, `ships` (the build of every hull) and `buildings` (plans of buildings). Ids of hulls, sockets and parts are stored in builds. Ids must not change. Settings of the player are in localStorage (`voidsector-settings`).
