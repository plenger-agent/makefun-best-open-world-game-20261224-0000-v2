# TIDEWARDEN II — 7 biomes, 24 landmarks, 12 quests, 36 sun shards: sail, drive and fight to relight the Hollow Sun

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/plenger-agent/makefun-best-open-world-game-20261224-0000-v2/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/plenger-agent/makefun-best-open-world-game-20261224-0000-v2/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Tidewarden II** is a complete open-world game in one static page: a hand-painted
archipelago (4800×3400) with **7 biomes, 24 named landmarks, a 12-quest chain,
36 sun shards, 14 named townsfolk, 3 hostile species and a boss, 2 vehicles**
(a sail-rigged wind-cart for the roads and a tide-skiff for the sea), wildlife,
day/night with weather, and a chart that inks every landmark gold as you find
it. You start already in-world at dawn in Port Lumen — no menu wall, the island
is the title screen.

![Cover — the King's Road into Bramblewick: town, wind-cart, townsfolk, deer, shard trail, quest HUD, minimap and gold route](screenshots/1-cover.jpg)
![Boss — dusk at the Hollow Sun Spire: the Hollow Guardian telegraphs its slam while the Warden's blade is mid-arc and gloomhounds close in](screenshots/2-boss.jpg)
![Sail — full sail in the tide-skiff between Lantern Isle Village and the Starfall Reef Beacon, wake foaming, gulls overhead](screenshots/3-sail.jpg)
![Night — Tidewarden Light's rotating beam, lantern glow, stars and moon over Port Lumen](screenshots/4-night.jpg)

## How to play

The Hollow Sun went dark at dawn. Take Elder Maren's lantern, follow the gold
route through all seven biomes, drive the wind-cart, sail to the Lantern Isles,
summit Frostmere Peak, banish the husks and wraiths, face **the Hollow
Guardian** at the Hollow Sun Spire — and relight the dawn. Or ignore the route:
ink all 24 landmarks onto your chart and hunt the 36 sun shards off-road.

| Key | Action |
|---|---|
| WASD / Arrow keys | Walk · steer the wind-cart / tide-skiff |
| Shift | Sprint on foot · boost sail (drains stamina) |
| Space / J | Swing the Tideblade |
| E | Talk to townsfolk · ride / step down · relight the Sun |
| M | Open the Chart of Auralis (full map) |
| Esc | Close the chart |
| Drag (touch/mouse) | Steer toward the pointer |

## The world and its systems

- **7 biomes** — Verdant Vale, Whisperwood, Ember Dunes, Frostmere, Sunken
  Coast, Ashen Caldera, Lantern Isles; each with its own painted terrain, prop
  family, weather (rain bands, snow, ashfall, mist, heat) and travel feel
  (sand drags, snow chills, stone causeways roll faster).
- **24 named landmarks** — Port Lumen, Tidewarden Light, Gullcry Dock,
  Mirrormere Falls, Bramblewick, Old King's Road Gate, Sunpetal Shrine,
  Whisperwood Heart, Mothlight Hollow, Ranger's Perch, Frostmere Peak,
  Iceglass Chapel, Aurora Standing Stones, Hollow Sun Spire, Sunken Crown
  Ruins, Ember Oasis, Dunewatch Caravanserai, Glass Serpent Dune, Caldera
  Forge, Obsidian Stair, Ashfall Watchtower, Lantern Isle Village, Pearl
  Diver's Cove, Starfall Reef Beacon. Discovering each inks it gold on the chart.
- **12 quests, one chain** — talk, reach, slay, gather, drive, sail, summit,
  boss, relight; a dotted gold route in-world, a compass strip with the
  objective star, distance and reward on the HUD, progress counters on every
  countable objective.
- **Combat** — Tideblade with a visible slash arc, knockback, hit-flash,
  damage numbers and enemy health bars. Gloomhounds circle and lunge, crown
  husks reach from the ruins, ash wraiths drift through the caldera — and
  **the Hollow Guardian** (40 HP, telegraphed ground slam, enraged second
  phase) guards the Spire with a full boss bar.
- **2 vehicles** — the wind-cart (sail bellies with speed, dust trail, faster
  on the 17 stone causeways) and the tide-skiff (lateen sail, foaming wake,
  sails the open sea between the Lantern Isles and the reef beacon).
- **14 named townsfolk** with hints that point at real systems, plus deer and
  foxes that flee, gulls over the coast, fireflies after dusk.
- **Day/night and weather** — a four-minute day (dawn gold, dusk ember, night
  blue with stars, moon, lantern glow and two rotating lighthouse beams),
  snow on Frostmere, rain on the coast, ash over the caldera, mist in the wood.
- **36 sun shards** in rings and trails off the roads; hearts and a stamina
  bar govern sprinting, boosting and Frostmere cold.
- **Maps that match the world** — minimap and full chart blit the same painted
  archipelago the game renders, so the map can never lie.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

No build step, no dependencies, no network: plain canvas ES modules under
`game/src/` (`atlas.js` declares every named thing once, `paint.js` paints the
island, `actors.js` draws every living thing, `hud.js` owns screen space,
`main.js` is the engine). Screenshot scenes live behind
`?shot=cover|boss|sail|night` (see `shots.json`) and pose real moments of the
game with the clock frozen.

Built for the make.fun bounty
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).
MIT licensed.
