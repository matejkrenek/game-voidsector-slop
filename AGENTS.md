# For whoever works on this game

Read `README.md` first: how the game is built, where things are, languages, publishing.

## Every change has a version
The main menu shows the version of the game and opens the list of all changes. It is kept by hand, so **every pull request that a player can notice** (something new, changed, faster or repaired) also:

1. Raises the version. New things raise the middle number (0.14.0 → 0.15.0), only repairs and small adjustments the last one (0.14.0 → 0.14.1). 1.0.0 is decided by Matěj.
2. Writes it in `"version"` of `package.json` and as a new entry on top of `data/changelog.js`, with today's date and one short line in Czech for each change. The line says what the player gets, without names from the code.
3. Writes the same lines in English on top of `lang/en-changes.js`.
4. Runs `npm run changelog` and `npm run lang`, both have to pass.

Changes only in the code, tools, editors or these files need no version.

Several pull requests are often open at once. When `main` has meanwhile taken the number, merge `main` and give yours the next one. Never change or remove an entry that is already in `main`, except for a mistake in it.

## Texts
Every text for the player is written in Czech in the code and in English in `lang/` at once, see Language in `README.md`. Code, comments and documents are in English.
