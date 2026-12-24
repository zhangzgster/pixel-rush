# Pixel Rush

**[Play Pixel Rush](https://zhangzgster.github.io/pixel-rush/)**

Jump over spikes, clear gaps, and land on platforms across six increasingly difficult courses. Finish Neon City to earn your first 30 coins and unlock Mochi in the shop. Every finish pays out, including replays.

[![Pixel Rush showing Neon City, the first level](docs/pixel-rush.png)](https://zhangzgster.github.io/pixel-rush/)

## Controls

| Action | Input |
| --- | --- |
| Choose a level | Left and right arrows or the level dots |
| Jump | Tap, click, Space, W, or Up Arrow |
| Repeat jumps | Hold the jump control |
| Pause or resume | P, Escape, or the on-screen controls |
| Restart a run | R |
| Mute or unmute | M or the sound controls in Settings and Pause |

Your browser stores coins, characters, best scores, and settings locally. The hosted and downloaded games have separate saves.

## Run and build

Open `index.html` in a browser to play offline. The game includes its artwork and sound effects in that single file.

Edit the files in `src/`, then run the following commands with Node.js.

```sh
node build.js
node tests/courses.js
```

The build uses only Node.js built-ins. The course tests check that every course gets faster-paced and remains beatable with small variations in jump timing.

For browser tests, install Google Chrome and run these commands in the project folder.

```sh
npm install --no-save --package-lock=false playwright
node tests/browser.cjs
```

The browser tests cover keyboard and pointer input, audio, all six finishes, coin rewards, character purchases, saved progress, and screen layouts.

## Project files

- `src/engine.js` defines courses, jump physics, and collisions.
- `src/game.js` runs the game, shop, and local saves.
- `src/art.js` and `src/scene.js` draw the characters, lettering, and scenery.
- `src/audio.js` plays arcade effects from `src/sound/`.
- `src/page.html` and `src/style.css` define the menus and responsive layout.

## Publishing

GitHub Pages serves the repository root on `main`. After editing the source, run `node build.js` and commit the rebuilt `index.html` alongside your changes before pushing.
