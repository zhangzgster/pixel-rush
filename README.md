# Bloc City

**[Play Bloc City](https://zhangzgster.github.io/pixel-rush/)**

Jump over spikes, clear gaps, and land on platforms across 49 levels in four worlds. Yellow warning triangles mark tall spikes that spring out of the ground. Later spikes spring up faster and closer to you. Use the warning to time your jump. Follow the arrows on spinning saws. Overhead saws get lower as you progress. In World 3 levels 8–12, floor and ceiling traps have no warning markers and spring 0.1 seconds earlier. World 1 and the Run and Invert sections in World 4 mix stationary saws with saws that move up and down. Moving saws speed up with each level and as you approach the finish. Some also sweep sideways while rising and falling. Watch the blade itself to time your jump. Stay on the ground under high saws. In Worlds 2 and 3 and World 4’s Run sections, ceiling spikes drop faster as you approach the finish. In Worlds 2 and 3, clear low saws and their flanking spikes in one jump. In Worlds 1–3, the last level swaps jumps for a jetpack flight above spikes and airborne saws. In all three spam-click levels, match the displayed tap rate to fly beneath rows of spikes on the descending ceiling. Every other spike drops as you approach. Yellow chevrons mark these traps in Tap Frenzy and Tap Storm. In Tap Havoc they drop without warning and start 0.1 seconds earlier. Later spikes trigger closer and extend faster. Ceiling saws sit between the spike rows. Every other saw drops when you approach. Three yellow chevrons mark a dropping saw except in Tap Havoc, where it emerges without warning. The rows get closer together in later worlds. Tap Frenzy has the most headroom and Tap Havoc the least. Tapping too fast lifts you into it. Finish Neon City twice to earn 60 coins, enough to unlock Mochi for 50. The shop has 15 characters, including ALIEN (500 coins), MONSTER (1,000), KNIGHT (10,000), and the purple-and-gold glowing VOID KING (50,000). Every finish pays out, including replays. Clear 36 different levels across any worlds to earn the glowing Void Guardian. Starting with your next run, every level pays double coins with any character. Complete all four worlds, including Core Break, to unlock GOD, a glowing white-and-gold character with wings and a halo. Equip either reward for free in Shop → Characters.

[![Bloc City showing Neon City, the first level](docs/bloc-city.png)](https://zhangzgster.github.io/pixel-rush/)

## Worlds

Open **Worlds** next to Shop to start any of the four worlds. Each starts with level 1 available. Complete each level to unlock the next one in that world. You can replay earlier levels at any time. Clearing all 12 in Ember Circuit unlocks its 13th level, Core Break. Each world remembers your last level and best results. Your coins and purchases travel with you.

**Settings → Reset level progress** clears best percentages and attempts for all worlds after confirmation. Each world returns to Level 1. Coins, purchases, equipped items, settings and any earned Void Guardian rewards stay on this device.

| World | Levels | Obstacles and rewards | Full charge at 8 taps/sec |
| --- | --- | --- | --- |
| Neon District | 12 | 1× | 1.25 seconds |
| Prism Drift | 12 | 2× | 0.625 seconds |
| Void Core | 12 | 6× | 0.208 seconds |

The multipliers compare corresponding courses with the original world. New courses also scroll faster. Run onto white launch pads to clear extra-wide spike rows. Void Core pads launch about 32% higher than Prism Drift pads. Stay low beneath hanging spikes.

In Worlds 2–4, most descending spikes appear separately from saws. Some still drop beside a saw, so watch the ceiling even when the path ahead looks clear. In World 4 Run sections, ceiling spikes and alternating ground spike rows spring out without warning. Both trigger 0.1 seconds earlier, with ground traps timed from the first spike in the row.

In the regular running sections of Worlds 2 and 3, jump at the pink arrows and tap again at the orb to clear the tall spikes. World 2 has 2–4 of these jumps per course and World 3 has 4–7. In World 3, one to three of these jumps use two orbs. Jump once, then tap at each orb to clear both walls without landing.

Every level in Worlds 2 and 3 ends with a Twin portal, including the flight levels. Tap once to jump both runners together. Tap again at a pink orb on either rail to boost both runners over the spiked wall.

## World 4 · Ember Circuit

Ember Circuit has 12 courses and a 13th finale, **Core Break**. The finale has 28 sections and pays 5,000 base coins. Players who earned the Void Guardian in the previous 36-level edition keep it and the Void Flame. Every level here counts toward the 36 clears needed for Void Guardian.

Each level starts slow and speeds up at every portal until the last section runs at twice the starting speed. Portals show the next movement mode and the speed relative to the level's starting speed. The HUD announces the next portal. Gold rings still open optional vaults. GOD’s extra life returns you to the current portal after a crash.

| Mode | Controls |
| --- | --- |
| Run | Jump over spikes and low saws. Jump at pink chevrons and tap again at the pink orb to clear a tall barrier. Tap once per orb in a chain, up to three in the finale. |
| Invert | Run on the ceiling. Jump down and use the same pink orbs. |
| Jet | Hold to thrust upward, release to fall. Allow for momentum. |
| Wave | Hold to climb diagonally, release to dive. |
| Twin | One tap jumps both runners away from their rails. Watch the floor and ceiling together. Stay on both rails under a hanging saw. Tap again at a pink orb on either path to boost both runners. A hit on either side affects both runners. |
| Pulse | Tap in midair to bounce. |

## Analytics

The published GitHub Pages game uses Google Analytics for Firebase in the [pixel-jump project](https://console.firebase.google.com/project/pixel-jump-28583/overview). The SDK records visits and may use cookies and device identifiers. The game skips analytics on local builds and when Global Privacy Control or Do Not Track is enabled. It disables Google signals and ad personalization and sends no player names or saved profiles.

| Event | What it counts |
| --- | --- |
| `world_select` | World picked from the Worlds menu |
| `level_start` | Each attempt, including retries |
| `level_end` | Wins (success 1) and crashes (success 0), with progress percentage |
| `earn_virtual_currency` | Coins awarded for pickups, level completion or safe vault exit |
| `shop_open` | Visits to the shop |
| `spend_virtual_currency` | Coins spent on a character or trail, excluding re-equips |

## Soundtrack

All 49 levels have their own instrumental cyberpunk loops created with Sound. Neon District starts with retro synthwave, Prism Drift brings bright electro and breakbeats, and Void Core moves into darker industrial bass. Ember Circuit uses 13 distinct edits of an original 160 BPM electronic suite. The numbered MP3s in `music/` follow the course order, including the three different rapid-tap finales.

Music starts when you open the game. If your browser blocks autoplay, tap, click or press a key to start the music. The music changes as you browse levels and continues through retries. Adjust Music and Effects separately in Settings or Pause. M mutes both.

## Trails

Open **Shop → Trails** to preview trails with your current character. The 10 purchasable trails range from 30 coins for Blaze to 1,000 for Rainbow. Buying a trail equips it immediately. The glowing purple Void Flame unlocks for free with the Void Guardian after 36 distinct clears. The white-and-gold Divine Flame unlocks only with GOD. Equip either flame with any character. Character and trail selections save independently. Reduced effects hides trails during a run.

## Controls

| Action | Input |
| --- | --- |
| Choose a level | Left and right arrows or the level dots |
| Jump | Tap, click, Space, W, or Up Arrow |
| Repeat jumps in levels 1–11 | Hold the jump control |
| Fly in level 12 of Worlds 1–3 | Tap, click, or press Space repeatedly. Holding gives just one boost. |
| Pause or resume | P, Escape, or the on-screen controls |
| Set or replace a checkpoint | Tap the gold flag or press 1 during play, outside vaults |
| Delete the current checkpoint and keep playing | Tap the trash can or press 2 |
| Restart from the beginning and clear the checkpoint | R |
| Mute or unmute | M or the sound controls in Settings and Pause |

A gold mark shows your latest checkpoint. Retry or Instant retry returns you there after a crash with one second to get ready. Leaving the level, restarting, finishing, or reloading clears it. Banked coins stay collected.

Your browser stores coins, characters, best scores, and settings locally. The hosted and downloaded games have separate saves.

## Level coins

Each level has three gold coins along the route. Jump or fly through them to bank them immediately, even if you crash or lose a vault haul later. Each coin can be picked up once per attempt and is worth two with Void Guardian.

## Power-ups

Each power-up has an independent 10% chance to appear on a fresh attempt. Equipping **Divine Flame** raises each chance to 30% with any character. Retrying from a checkpoint preserves the original rolls. You may see either one, both or neither. Jump or fly through the gold **2×** token to double the remaining level coins and the finish reward for this attempt. With Void Guardian, both pay 4× their base value. The pickup leaves vault rewards unchanged.

Unlocking **GOD** gives you one automatic extra life on every fresh attempt in all 49 levels, even with another character equipped. The cyan **shield bubble** pops on impact and lets you keep moving through the obstacle. You keep control and flash cyan for two seconds of invincibility. Further hits cannot extend the timer. Reduced effects shows a steady glow instead. GOD’s revive gives you two seconds of invincibility with a white-and-gold flash, starting when the one-second ready pause ends. Retrying from a checkpoint does not restore a spent shield or life. Coins you already picked up stay collected. Both powers pause inside vaults, resume on return and reset on retry.

## Secret vaults

Look for a gold ring on the ground. Tap or press jump at the ring to enter, or pass it to skip the vault. In flight, stop tapping as you approach the vault fork, then tap at the gold ring on the lower ledge. Every exit gives you clear space before the next obstacle. The level pauses inside the vault. Tap or drag, click, or use WASD or arrow keys to move. Dodge pink spikes and moving saws. Saws speed up with each level, and later vaults add extra traps. You have 15 seconds in World 1, 12 in World 2 and 10 in Worlds 3 and 4. If time runs out or you hit a spike or saw, you immediately return to the level and lose every coin from this visit, including the Void Guardian bonus. Coins already in your wallet are safe. Choose Save & return or press Enter before the timer reaches zero to keep your coins. You return to the ground at the ring. In flight you get another approach to choose your route. Normal vaults hold 15, 25, 35 and 45 coins across the four worlds. Each flight has one hidden ring on a ledge, with 12, 20 and 28 coins respectively. Owning Void Guardian doubles pickups and level payouts.

## Rapid-tap finales

Each flight splits three times, with 3.75 seconds inside each passage. The cyan route climbs into the sky and the pink route dives underground. World 3’s gold route stays in the middle. When “Steer” appears, tap to rise or ease off to descend. Fly into the opening itself. Your height at the entrance determines the path, and hitting a divider ends the run. The charge meter pauses its drain during the approach and refills when you enter. Each route bends differently. In Worlds 2 and 3 the wider passages contain different arrangements of spikes and spinning saws. World 2 has 6, 8 and 10 hazards per route across the three forks. World 3 has 8, 10 and 12. Yellow chevrons mark spikes that spring from the floor or ceiling. They extend faster deeper into each passage and at later forks. In the final fork of Tap Havoc, all three routes hide the warning markers and spring traps trigger 0.1 seconds earlier. Each route also has two surprise saws, one rising from the floor and one dropping from the ceiling. Every other passage saw sweeps sideways as it bobs up and down. The saws get faster toward each exit and with every new fork. Tap to lift away from floor hazards and ease off briefly under ceiling hazards. Each tap lifts the jetpack inside the passage. Keep tapping at the displayed rate or you’ll fall into the lower wall. Once you enter, only your passage and its hazards stay visible. All options appear again at the next fork.

Keep the yellow charge meter above zero for 36 seconds to earn 250, 500 or 1,500 coins. Each press adds 10%, 20% or 60% charge respectively. Tap Frenzy ramps up from 4 to 8 taps per second. Tap Storm changes pace in six-second waves. Tap Havoc switches between bursts every 3.6 seconds. You can alternate fingers on a touchscreen.

## Run and build

Open `index.html` in a browser to play offline. Keep the `music/` folder beside it for the soundtrack, or use `node build.js --offline` to create a self-contained `Bloc City.html` with all 49 tracks embedded.

Edit the files in `src/`, then run the following commands with Node.js.

```sh
node build.js
node tests/courses.js
```

The build uses only Node.js built-ins. The course tests check timing, flight, vaults, recovery and the six Ember Circuit movement modes.

For browser tests, install Google Chrome and run these commands in the project folder.

```sh
npm install --no-save --package-lock=false playwright
node tests/browser.cjs
```

The browser tests cover keyboard and pointer input, audio, all 49 finishes, coin rewards, character purchases, saved progress, and screen layouts.

## Project files

- `src/engine.js` defines courses, jump physics, and collisions.
- `src/game.js` runs the game, shop, and local saves.
- `src/art.js` draws characters and lettering. `src/scene.js` , `src/ember-art.js` and `src/landscapes.js` draw the scrolling layers and landmarks for 49 distinct backgrounds.
- `src/audio.js` plays arcade effects from `src/sound/`.
- `src/page.html` and `src/style.css` define the menus and responsive layout.

## Publishing

GitHub Pages serves the repository root on `main`. After editing the source, run `node build.js` and commit the rebuilt `index.html` alongside your changes before pushing.
