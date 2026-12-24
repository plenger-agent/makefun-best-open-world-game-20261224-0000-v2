// atlas.js — every named thing in Auralis, declared once so the HUD, the chart,
// the quest chain and the README counts can never disagree with each other.
// Tidewarden II: 7 biomes, 24 landmarks, 12 quests, 36 sun shards, 14 townsfolk,
// 3 hostile species plus the Hollow Guardian, 2 vehicles (wind-cart + tide-skiff).

export const WORLD = { w: 4800, h: 3400 };

// Seven regions. `cx/cy/r` paint the soft biome tint; `ground` is its base colour;
// `prop` picks which scatter family grows there; `weather` is its local sky.
export const BIOMES = [
  { id: 'vale',    name: 'Verdant Vale',   cx: 1500, cy: 1900, r: 1150, ground: '#79b657', deep: '#5d9a42', prop: 'oak',    weather: 'clear' },
  { id: 'whisper', name: 'Whisperwood',    cx: 1050, cy: 950,  r: 900,  ground: '#3f7d4e', deep: '#2c5f3a', prop: 'pine',   weather: 'mist' },
  { id: 'ember',   name: 'Ember Dunes',    cx: 3300, cy: 2350, r: 1050, ground: '#e3b96a', deep: '#c99a48', prop: 'cactus', weather: 'heat' },
  { id: 'frost',   name: 'Frostmere',      cx: 3400, cy: 600,  r: 880,  ground: '#dfe9ee', deep: '#b9cfdd', prop: 'frostpine', weather: 'snow' },
  { id: 'coast',   name: 'Sunken Coast',   cx: 1750, cy: 2750, r: 1000, ground: '#e8d29a', deep: '#cdb279', prop: 'palm',   weather: 'rain' },
  { id: 'ash',     name: 'Ashen Caldera',  cx: 3950, cy: 1450, r: 850,  ground: '#8a6a58', deep: '#64483a', prop: 'obsidian', weather: 'ash' },
  { id: 'isle',    name: 'Lantern Isles',  cx: 4050, cy: 2850, r: 800,  ground: '#8fc97a', deep: '#67a856', prop: 'palm',   weather: 'clear' },
];

// Twenty-four named landmarks. `kind` selects the structure the renderer raises;
// `town: true` rings it with houses; discovering one inks it gold on the chart.
export const LANDMARKS = [
  { name: 'Port Lumen',          x: 1180, y: 2520, kind: 'town',       town: true,  biome: 'coast' },
  { name: 'Tidewarden Light',    x: 760,  y: 2820, kind: 'lighthouse', town: false, biome: 'coast' },
  { name: 'Gullcry Dock',        x: 1520, y: 2900, kind: 'dock',       town: false, biome: 'coast' },
  { name: 'Mirrormere Falls',    x: 1620, y: 1620, kind: 'falls',      town: false, biome: 'vale' },
  { name: 'Bramblewick',         x: 1980, y: 2050, kind: 'town',       town: true,  biome: 'vale' },
  { name: 'Old King’s Road Gate',x: 2280, y: 1820, kind: 'gate',       town: false, biome: 'vale' },
  { name: 'Sunpetal Shrine',     x: 1320, y: 2150, kind: 'shrine',     town: false, biome: 'vale' },
  { name: 'Whisperwood Heart',   x: 1050, y: 900,  kind: 'greattree',  town: false, biome: 'whisper' },
  { name: 'Mothlight Hollow',    x: 700,  y: 1250, kind: 'hollow',     town: false, biome: 'whisper' },
  { name: 'Ranger’s Perch',      x: 1450, y: 700,  kind: 'tower',      town: false, biome: 'whisper' },
  { name: 'Frostmere Peak',      x: 3050, y: 520,  kind: 'peak',       town: false, biome: 'frost' },
  { name: 'Iceglass Chapel',     x: 2720, y: 880,  kind: 'chapel',     town: false, biome: 'frost' },
  { name: 'Aurora Standing Stones', x: 3400, y: 760, kind: 'stones',  town: false, biome: 'frost' },
  { name: 'Hollow Sun Spire',    x: 2480, y: 1180, kind: 'spire',      town: false, biome: 'vale' },
  { name: 'Sunken Crown Ruins',  x: 2150, y: 2620, kind: 'ruins',      town: false, biome: 'coast' },
  { name: 'Ember Oasis',         x: 3150, y: 2280, kind: 'oasis',      town: false, biome: 'ember' },
  { name: 'Dunewatch Caravanserai', x: 3520, y: 2620, kind: 'town',    town: true,  biome: 'ember' },
  { name: 'Glass Serpent Dune',  x: 3680, y: 2050, kind: 'dune',       town: false, biome: 'ember' },
  { name: 'Caldera Forge',       x: 3980, y: 1380, kind: 'forge',      town: false, biome: 'ash' },
  { name: 'Obsidian Stair',      x: 3720, y: 1680, kind: 'stair',      town: false, biome: 'ash' },
  { name: 'Ashfall Watchtower',  x: 4250, y: 1150, kind: 'tower',      town: false, biome: 'ash' },
  { name: 'Lantern Isle Village',x: 4050, y: 2850, kind: 'town',       town: true,  biome: 'isle' },
  { name: 'Pearl Diver’s Cove',  x: 3680, y: 3050, kind: 'cove',       town: false, biome: 'isle' },
  { name: 'Starfall Reef Beacon',x: 4380, y: 2620, kind: 'beacon',     town: false, biome: 'isle' },
];

// Twelve quests, one chain across all seven biomes. Types the engine understands:
// talk (to an NPC), reach (a landmark), slay (N hostiles), gather (N shards),
// drive / sail (distance in a vehicle), boss (the Hollow Guardian), relight (win).
export const QUESTS = [
  { title: 'The Dark at Dawn',      type: 'talk',    npc: 'Elder Maren',        reward: 'Lantern of Port Lumen', text: 'Speak with Elder Maren in Port Lumen.' },
  { title: 'Road to the Falls',     type: 'reach',   place: 'Mirrormere Falls', reward: '30 gold',               text: 'Follow the gold route to Mirrormere Falls.' },
  { title: 'Hounds in the Vale',    type: 'slay',    count: 3, species: 'gloomhound', reward: 'Tideblade honed (+1 dmg)', text: 'Drive off 3 gloomhounds hunting the Vale roads.' },
  { title: 'Shards of First Light', type: 'gather',  count: 6,                    reward: '+1 heart',              text: 'Gather 6 sun shards scattered off the road.' },
  { title: 'The Wind-Cart Trial',   type: 'drive',   count: 900,                  reward: 'Sailcloth of Swiftness', text: 'Drive the wind-cart 900 paces on the King’s Road.' },
  { title: 'Whispers in the Wood',  type: 'reach',   place: 'Whisperwood Heart', reward: 'Mothlight charm',       text: 'Find the great tree at Whisperwood Heart.' },
  { title: 'Husks of the Sunken Crown', type: 'slay', count: 4, species: 'husk',   reward: 'Crownward shield',      text: 'Break 4 husks haunting the Sunken Crown Ruins.' },
  { title: 'Sail to the Lantern Isles', type: 'sail', count: 1200,                 reward: 'Pearl diver’s map',     text: 'Sail the tide-skiff 1,200 paces between the isles.' },
  { title: 'Frostmere Summit',      type: 'reach',   place: 'Frostmere Peak',    reward: 'Aurora blessing',       text: 'Summit Frostmere Peak under the aurora.' },
  { title: 'Wraiths of the Caldera',type: 'slay',    count: 4, species: 'wraith', reward: 'Obsidian edge (+1 dmg)', text: 'Banish 4 ash wraiths around the Caldera Forge.' },
  { title: 'The Hollow Guardian',   type: 'boss',                               reward: 'The Hollow Sun’s heart', text: 'Face the Hollow Guardian at the Hollow Sun Spire.' },
  { title: 'Relight the Hollow Sun',type: 'relight', place: 'Hollow Sun Spire',  reward: 'Dawn, restored',        text: 'Climb the Spire and relight the Hollow Sun.' },
];

// Fourteen named townsfolk, each with a hint that points at a real system.
export const NPCS = [
  { name: 'Elder Maren',   x: 1240, y: 2460, hue: '#c94f6d', line: 'The Hollow Sun went dark at dawn, Warden. Take my lantern — night is honest now.' },
  { name: 'Fisher Tobin',  x: 1460, y: 2840, hue: '#3e7cb1', line: 'The tide-skiff at Gullcry Dock sails anywhere the water is deep. Mind the reef.' },
  { name: 'Cartwright Ila',x: 1120, y: 2600, hue: '#e0a458', line: 'My wind-cart rolls 22% faster on stone road. Boost with Shift, watch your stamina.' },
  { name: 'Bard Sef',      x: 1960, y: 2000, hue: '#7d5ba6', line: 'Thirty-six sun shards fell when the Sun went dark. Six will mend a heart.' },
  { name: 'Herbalist Wren',x: 2040, y: 2120, hue: '#4e9a51', line: 'Gloomhounds circle before they lunge. Swing when they commit — Space, Warden.' },
  { name: 'Ranger Asha',   x: 1430, y: 760,  hue: '#2f6f5e', line: 'From my perch I count twenty-four landmarks. Ink them all gold on your chart.' },
  { name: 'Mothkeeper Lio',x: 730,  y: 1300, hue: '#b8a24a', line: 'Mothlight Hollow glows after dusk. The moths follow a lit lantern, not a hero.' },
  { name: 'Smitha Korv',   x: 4020, y: 1440, hue: '#a44a3f', line: 'Caldera wraiths hate obsidian. Slay four and I will edge your blade myself.' },
  { name: 'Dune-guide Yara',x: 3480, y: 2560, hue: '#d18f3a', line: 'Sand drags the cart, heat drains stamina. The oasis is halfway — always stop.' },
  { name: 'Pearl-diver Nia',x: 4000, y: 2800, hue: '#3aa6a0', line: 'Pearl Diver’s Cove hides shards under the shallows. Sail slow, look down.' },
  { name: 'Chapel-keeper Od',x: 2680, y: 940, hue: '#8fa3bf', line: 'Iceglass Chapel rings when the aurora is strong. Frostmere cold bites — keep moving.' },
  { name: 'Ruinscribe Pell',x: 2100, y: 2560, hue: '#6b7f59', line: 'The Sunken Crown husks were kings once. Break their guard, then their crown.' },
  { name: 'Beacon-boy Finn',x: 4330, y: 2680, hue: '#d96c4f', line: 'I keep the Starfall beacon lit so skiffs find the reef. Sail past and wave!' },
  { name: 'Hermit of the Stair', x: 3760, y: 1740, hue: '#5a5a72', line: 'The Hollow Guardian remembers every Warden. Dodge the slam, strike the heart.' },
];

// Hostile species: speed, health, damage and how they hunt.
export const SPECIES = {
  gloomhound: { name: 'Gloomhound', hp: 3, speed: 150, dmg: 1, radius: 22, body: '#3a3f5c', eye: '#ffcf5c' },
  husk:       { name: 'Crown Husk', hp: 5, speed: 95,  dmg: 1, radius: 26, body: '#7a7466', eye: '#ffd76a' },
  wraith:     { name: 'Ash Wraith', hp: 4, speed: 125, dmg: 1, radius: 24, body: '#4a3a4a', eye: '#ff8a5c' },
};
// Where packs den: each entry spawns `n` of a species around a landmark.
export const DENS = [
  { place: 'Mirrormere Falls', species: 'gloomhound', n: 3 },
  { place: 'Bramblewick', species: 'gloomhound', n: 2 },
  { place: 'Whisperwood Heart', species: 'gloomhound', n: 3 },
  { place: 'Sunken Crown Ruins', species: 'husk', n: 4 },
  { place: 'Old King’s Road Gate', species: 'husk', n: 2 },
  { place: 'Iceglass Chapel', species: 'husk', n: 2 },
  { place: 'Caldera Forge', species: 'wraith', n: 4 },
  { place: 'Obsidian Stair', species: 'wraith', n: 3 },
  { place: 'Glass Serpent Dune', species: 'wraith', n: 2 },
  { place: 'Hollow Sun Spire', species: 'gloomhound', n: 2 },
];

export const BOSS = { name: 'THE HOLLOW GUARDIAN', hp: 40, x: 2480, y: 1080, radius: 64 };

// Thirty-six sun shards: hand-placed rings and trails off the roads.
export const SHARD_SPOTS = (() => {
  const spots = [];
  const ring = (cx, cy, r, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; spots.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const trail = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) spots.push([x0 + (x1 - x0) * (i / (n - 1)), y0 + (y1 - y0) * (i / (n - 1))]); };
  ring(1620, 1620, 170, 5);            // Mirrormere Falls
  ring(1050, 900, 210, 5);             // Whisperwood Heart
  trail(1180, 2520, 1980, 2050, 5);    // Port Lumen → Bramblewick road
  ring(3050, 520, 190, 4);             // Frostmere Peak
  ring(2150, 2620, 200, 4);            // Sunken Crown Ruins
  trail(3150, 2280, 3520, 2620, 4);    // Oasis → caravanserai
  ring(4050, 2850, 230, 5);            // Lantern Isle Village
  ring(3980, 1380, 210, 4);            // Caldera Forge
  return spots; // 5+5+5+4+4+4+5+4 = 36
})();

// Roads the cart loves: landmark-to-landmark stone causeways.
export const ROADS = [
  ['Port Lumen', 'Bramblewick'], ['Bramblewick', 'Mirrormere Falls'],
  ['Mirrormere Falls', 'Hollow Sun Spire'], ['Bramblewick', 'Old King’s Road Gate'],
  ['Old King’s Road Gate', 'Hollow Sun Spire'], ['Port Lumen', 'Sunpetal Shrine'],
  ['Sunpetal Shrine', 'Mirrormere Falls'], ['Port Lumen', 'Gullcry Dock'],
  ['Bramblewick', 'Sunken Crown Ruins'], ['Old King’s Road Gate', 'Iceglass Chapel'],
  ['Iceglass Chapel', 'Frostmere Peak'], ['Hollow Sun Spire', 'Obsidian Stair'],
  ['Obsidian Stair', 'Caldera Forge'], ['Sunken Crown Ruins', 'Ember Oasis'],
  ['Ember Oasis', 'Dunewatch Caravanserai'], ['Dunewatch Caravanserai', 'Glass Serpent Dune'],
  ['Glass Serpent Dune', 'Obsidian Stair'],
];

export const COUNTS = {
  biomes: BIOMES.length, landmarks: LANDMARKS.length, quests: QUESTS.length,
  shards: SHARD_SPOTS.length, npcs: NPCS.length,
};
export const TITLE = 'TIDEWARDEN II';
export const TAGLINE = '7 biomes · 24 landmarks · 12 quests · 36 sun shards';
export const SLOGAN = 'sail, drive and fight to relight the Hollow Sun';
