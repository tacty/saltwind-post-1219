# Saltwind Post — Coastal Ring Run

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tacty/saltwind-post-1219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tacty/saltwind-post-1219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

An original flight game for the make.fun bounty
[Make the best flight game](https://make.fun/bounty/best-flight-game-20261219-1200).
Referral code: `kwg9khhh`.

You fly the coastal mail in a red-and-cream propeller plane. Thread four
golden rings over the harbour, lighthouse, cliffs and saltpans — each ring
asks for a heading and altitude, shown on the HUD — then slow down, drop the
gear and land on Runway 27 before the fuel runs out. The chase view keeps the
aircraft in frame over recognisable terrain (sea, islands, a lighthouse,
fields, a town and the runway), with altitude, airspeed and heading across
the top and a lit instrument panel — speed, attitude, altimeter, compass and
climb gauges — along the bottom.

## Play

Open `game/index.html` in a desktop browser — static files, no network.

- **← → / A D** bank and turn · **↑ ↓ / W S** climb and descend
- **Shift / Ctrl** throttle · **mouse** steers gently
- **G** landing gear · **P** pause · **R** restart · **Enter** start

Line the ring up by matching its target heading and altitude; watch the
stall and gear warnings, and use the landing checklist on final approach.

## Layout

- `game/js/config.js` — route, palette and tuning
- `game/js/terrain.js` — procedural coast, town, runway and target rings
- `game/js/aircraft.js` — the chase-view mail plane
- `game/js/hud.js` — HUD, minimap and lit cockpit gauges
- `game/js/audio.js` — WebAudio engine hum and chimes
- `game/js/main.js` — flight model, ring route and landing judgement
- `main.ts` — hand-in entrypoint that writes the dossier
