// paint.js — the island is painted once onto an offscreen canvas (sea, soft-edged
// biome washes, beaches, stone causeways, thousands of scattered props), then the
// game and the minimap blit the same painting, so the chart can never lie.
import { WORLD, BIOMES, LANDMARKS, ROADS } from './atlas.js';

// Landmass: overlapping ellipses — one big island, the Lantern Isles to the
// south-east, a reef islet north-east. Everything outside is sailable sea.
const ISLES = [
  [2150, 1750, 1750, 1250], [1300, 1200, 950, 800], [3200, 1100, 1100, 800],
  [3300, 2300, 1000, 750], [1500, 2650, 900, 600], [4050, 2850, 480, 360],
  [3680, 3050, 300, 230], [4420, 2580, 220, 170], [4100, 1350, 650, 600],
];
export function isLand(x, y) {
  return ISLES.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
}
export function biomeAt(x, y) {
  let best = BIOMES[0], bd = 1e18;
  for (const b of BIOMES) { const d = (x - b.cx) ** 2 + (y - b.cy) ** 2; if (d < bd) { bd = d; best = b; } }
  return best;
}
// Small deterministic RNG so every visit paints the identical island.
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function islandPath(ctx) {
  ctx.beginPath();
  for (const [cx, cy, rx, ry] of ISLES) { ctx.moveTo(cx + rx, cy); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); }
}

export function paintWorld() {
  const c = document.createElement('canvas'); c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext('2d'); const R = rng(20261225);
  // Sea: deep teal falling to bright shallows near shore.
  const sea = g.createLinearGradient(0, 0, WORLD.w, WORLD.h);
  sea.addColorStop(0, '#1d5f7a'); sea.addColorStop(0.55, '#2a7d96'); sea.addColorStop(1, '#17506e');
  g.fillStyle = sea; g.fillRect(0, 0, WORLD.w, WORLD.h);
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 3;
  for (let i = 0; i < 900; i++) { const x = R() * WORLD.w, y = R() * WORLD.h, l = 24 + R() * 60;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
  // Shallow halo, then sand, then the biome washes clipped to land.
  islandPath(g); g.strokeStyle = 'rgba(140,220,220,0.35)'; g.lineWidth = 90; g.stroke();
  islandPath(g); g.fillStyle = '#ecd9a0'; g.fill();
  g.save(); islandPath(g); g.clip();
  g.fillStyle = '#79b657'; g.fillRect(0, 0, WORLD.w, WORLD.h);
  for (const b of BIOMES) {
    const grad = g.createRadialGradient(b.cx, b.cy, b.r * 0.15, b.cx, b.cy, b.r);
    grad.addColorStop(0, b.ground); grad.addColorStop(0.75, b.ground + 'cc'); grad.addColorStop(1, b.ground + '00');
    g.fillStyle = grad; g.beginPath(); g.arc(b.cx, b.cy, b.r, 0, Math.PI * 2); g.fill();
  }
  // Mottling: thousands of soft dabs so no biome reads as a flat colour block.
  for (let i = 0; i < 5200; i++) {
    const x = R() * WORLD.w, y = R() * WORLD.h; if (!isLand(x, y)) continue;
    const b = biomeAt(x, y);
    g.fillStyle = (R() < 0.5 ? b.deep : b.ground) + '55';
    g.beginPath(); g.ellipse(x, y, 18 + R() * 70, 12 + R() * 44, R() * 3, 0, Math.PI * 2); g.fill();
  }
  // Lakes: Mirrormere and the Ember Oasis pool.
  for (const [x, y, r] of [[1620, 1620, 150], [3150, 2280, 110], [2720, 1080, 90]]) {
    const lg = g.createRadialGradient(x, y, 10, x, y, r);
    lg.addColorStop(0, '#9fe3f2'); lg.addColorStop(1, '#3d93b8');
    g.fillStyle = lg; g.beginPath(); g.ellipse(x, y, r, r * 0.72, 0.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 4; g.stroke();
  }
  // Stone causeways between landmarks (the cart rolls faster on these).
  const byName = Object.fromEntries(LANDMARKS.map(l => [l.name, l]));
  for (const [a, b] of ROADS) {
    const A = byName[a], B = byName[b], mx = (A.x + B.x) / 2 + (R() - 0.5) * 220, my = (A.y + B.y) / 2 + (R() - 0.5) * 220;
    g.strokeStyle = '#c3ab7c'; g.lineWidth = 27; g.lineCap = 'round';
    g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo(mx, my, B.x, B.y); g.stroke();
    g.strokeStyle = '#e0cd9e'; g.lineWidth = 19; g.stroke();
    g.strokeStyle = 'rgba(120,95,60,0.35)'; g.lineWidth = 3; g.setLineDash([16, 22]); g.stroke(); g.setLineDash([]);
  }
  // Scatter props by biome family, kept off roads' endpoints and out of lakes.
  for (let i = 0; i < 2600; i++) {
    const x = 120 + R() * (WORLD.w - 240), y = 120 + R() * (WORLD.h - 240);
    if (!isLand(x, y)) continue;
    if (LANDMARKS.some(l => (l.x - x) ** 2 + (l.y - y) ** 2 < 130 ** 2)) continue;
    drawProp(g, biomeAt(x, y).prop, x, y, 0.7 + R() * 0.8, R);
  }
  // Town rings: little roofed houses around every town landmark.
  for (const lm of LANDMARKS.filter(l => l.town)) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + R() * 0.3, d = 95 + R() * 130;
      house(g, lm.x + Math.cos(a) * d, lm.y + Math.sin(a) * d, R);
    }
  }
  g.restore();
  islandPath(g); g.strokeStyle = 'rgba(255,246,214,0.85)'; g.lineWidth = 7; g.stroke();
  return c;
}

function house(g, x, y, R) {
  const w = 44 + R() * 26, h = 34 + R() * 18;
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x + 6, y + h / 2 + 6, w / 2, 10, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = ['#f3e5c8', '#eed9b8', '#f7ecd4'][Math.floor(R() * 3)];
  g.fillRect(x - w / 2, y - h / 2, w, h);
  g.fillStyle = ['#b6543e', '#c96a45', '#9c4a3a', '#7d8aa0'][Math.floor(R() * 4)];
  g.beginPath(); g.moveTo(x - w / 2 - 6, y - h / 2); g.lineTo(x, y - h / 2 - 24); g.lineTo(x + w / 2 + 6, y - h / 2); g.closePath(); g.fill();
  g.fillStyle = '#5a4230'; g.fillRect(x - 6, y + 2, 12, h / 2 - 2);
  g.fillStyle = '#ffd98a'; g.fillRect(x - w / 2 + 7, y - 8, 9, 9); g.fillRect(x + w / 2 - 16, y - 8, 9, 9);
}

export function drawProp(g, kind, x, y, s, R) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.beginPath(); g.ellipse(5, 8, 20, 8, 0, 0, Math.PI * 2); g.fill();
  if (kind === 'oak' || kind === 'palm') {
    g.strokeStyle = '#6b4a2f'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, -16); g.stroke();
    const cols = kind === 'oak' ? ['#3e7d3a', '#4e9448', '#67ad55'] : ['#3f9a5c', '#55b573', '#79c98d'];
    for (let i = 0; i < 5; i++) { g.fillStyle = cols[i % 3];
      g.beginPath(); g.arc((R() - 0.5) * 34, -26 - R() * 22, 17 + R() * 13, 0, Math.PI * 2); g.fill(); }
  } else if (kind === 'pine' || kind === 'frostpine') {
    g.fillStyle = '#5a4230'; g.fillRect(-3, -6, 6, 14);
    const cols = kind === 'pine' ? ['#26543c', '#2f6b4a', '#3a7d58'] : ['#3a6b74', '#4a828c', '#e8f2f6'];
    for (let i = 0; i < 3; i++) { g.fillStyle = cols[i];
      g.beginPath(); g.moveTo(-24 + i * 6, -4 - i * 20); g.lineTo(0, -40 - i * 20); g.lineTo(24 - i * 6, -4 - i * 20); g.closePath(); g.fill(); }
  } else if (kind === 'cactus') {
    g.strokeStyle = '#4e8a4c'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -30); g.moveTo(0, -14); g.lineTo(-16, -14); g.lineTo(-16, -26);
    g.moveTo(0, -20); g.lineTo(16, -20); g.lineTo(16, -34); g.stroke();
    g.fillStyle = '#e56b8c'; g.beginPath(); g.arc(0, -36, 5, 0, Math.PI * 2); g.fill();
  } else if (kind === 'obsidian') {
    g.fillStyle = '#3c3440'; g.beginPath(); g.moveTo(-16, 10); g.lineTo(-4, -38); g.lineTo(8, -20); g.lineTo(18, 10); g.closePath(); g.fill();
    g.fillStyle = '#ff7a3c'; g.beginPath(); g.arc(0, 2, 4, 0, Math.PI * 2); g.fill();
  } else { g.fillStyle = '#8b8f96'; g.beginPath(); g.ellipse(0, 0, 18, 12, 0.4, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// Landmark structures, drawn live each frame so beams, falls and forge-glow animate.
export function drawLandmark(g, lm, t, discovered) {
  const { x, y } = lm; g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,0.20)'; g.beginPath(); g.ellipse(8, 16, 52, 16, 0, 0, Math.PI * 2); g.fill();
  const stone = '#cfc4ae', stoneD = '#a89a7e', roof = '#b6543e', gold = '#ffcf5c';
  const tower = (h, w, cap) => { g.fillStyle = stone; g.fillRect(-w / 2, -h, w, h);
    g.fillStyle = stoneD; g.fillRect(w / 2 - 8, -h, 8, h);
    g.fillStyle = cap; g.beginPath(); g.moveTo(-w / 2 - 8, -h); g.lineTo(0, -h - 34); g.lineTo(w / 2 + 8, -h); g.closePath(); g.fill();
    g.fillStyle = '#ffd98a'; g.fillRect(-6, -h + 22, 12, 16); };
  switch (lm.kind) {
    case 'lighthouse': case 'beacon': {
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#e8e2d2' : '#c94f4f';
        g.fillRect(-20 + i * 2, -120 + i * 30, 40 - i * 4, 30); }
      g.fillStyle = '#333a4a'; g.fillRect(-16, -140, 32, 22);
      const pulse = 0.75 + Math.sin(t * 2.4) * 0.25;
      g.fillStyle = `rgba(255,220,130,${pulse})`; g.beginPath(); g.arc(0, -129, 11, 0, Math.PI * 2); g.fill();
      break; }
    case 'spire': {
      g.fillStyle = '#4a4460'; g.beginPath(); g.moveTo(-46, 10); g.lineTo(-14, -190); g.lineTo(14, -190); g.lineTo(46, 10); g.closePath(); g.fill();
      g.fillStyle = '#655d85'; g.beginPath(); g.moveTo(0, 10); g.lineTo(14, -190); g.lineTo(46, 10); g.closePath(); g.fill();
      g.strokeStyle = gold; g.lineWidth = 5; g.beginPath(); g.arc(0, -212, 26, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(255,207,92,0.25)'; g.beginPath(); g.arc(0, -212, 26, 0, Math.PI * 2); g.fill();
      break; }
    case 'falls': {
      g.fillStyle = '#7d8a94'; g.beginPath(); g.moveTo(-70, 20); g.lineTo(-40, -90); g.lineTo(40, -90); g.lineTo(70, 20); g.closePath(); g.fill();
      const fg = g.createLinearGradient(0, -90, 0, 30); fg.addColorStop(0, '#cfeffb'); fg.addColorStop(1, '#5fb6d9');
      g.fillStyle = fg; g.fillRect(-20, -90, 40, 118);
      g.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 6; i++) g.fillRect(-16 + i * 6, -90 + ((t * 130 + i * 37) % 118), 3, 16);
      g.beginPath(); g.ellipse(0, 34, 56, 14, 0, 0, Math.PI * 2); g.fill();
      break; }
    case 'greattree': {
      g.strokeStyle = '#5a4230'; g.lineWidth = 26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(-8, -70, 0, -130); g.stroke();
      for (let i = 0; i < 9; i++) { g.fillStyle = ['#2c5f3a', '#3a7d4c', '#4e9a5c'][i % 3];
        const a = i * 2.4; g.beginPath(); g.arc(Math.cos(a) * 58, -160 + Math.sin(a) * 34, 52, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = gold; for (let i = 0; i < 8; i++) { const a = t * 0.7 + i;
        g.beginPath(); g.arc(Math.cos(a) * 84, -140 + Math.sin(a * 1.3) * 40, 3.5, 0, Math.PI * 2); g.fill(); }
      break; }
    case 'peak': {
      g.fillStyle = '#9db6c6'; g.beginPath(); g.moveTo(-110, 30); g.lineTo(0, -170); g.lineTo(110, 30); g.closePath(); g.fill();
      g.fillStyle = '#7d99ad'; g.beginPath(); g.moveTo(0, -170); g.lineTo(110, 30); g.lineTo(20, 30); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-34, -112); g.lineTo(0, -170); g.lineTo(34, -112);
      g.lineTo(16, -96); g.lineTo(0, -108); g.lineTo(-16, -96); g.closePath(); g.fill();
      break; }
    case 'ruins': case 'stones': case 'stair': {
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, px = Math.cos(a) * 62, py = Math.sin(a) * 34;
        g.fillStyle = i % 2 ? stone : stoneD; const h = 46 + (i % 3) * 26;
        g.fillRect(px - 11, py - h, 22, h); g.fillRect(px - 15, py - h - 8, 30, 10); }
      g.fillStyle = gold; g.beginPath(); g.arc(0, -18 + Math.sin(t * 2) * 4, 8, 0, Math.PI * 2); g.fill();
      break; }
    case 'forge': {
      g.fillStyle = '#4a3a34'; g.fillRect(-56, -60, 112, 70);
      g.fillStyle = '#33302e'; g.beginPath(); g.moveTo(-66, -60); g.lineTo(0, -104); g.lineTo(66, -60); g.closePath(); g.fill();
      g.fillRect(30, -150, 20, 62);
      const fl = 0.7 + Math.sin(t * 9) * 0.3;
      g.fillStyle = `rgba(255,122,60,${fl})`; g.beginPath(); g.ellipse(0, -16, 26, 20, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffd76a'; g.beginPath(); g.ellipse(0, -16, 13, 10, 0, 0, Math.PI * 2); g.fill();
      break; }
    case 'gate': {
      g.fillStyle = stone; g.fillRect(-64, -96, 26, 106); g.fillRect(38, -96, 26, 106); g.fillRect(-70, -118, 140, 26);
      g.fillStyle = roof; g.beginPath(); g.moveTo(-76, -118); g.lineTo(0, -152); g.lineTo(76, -118); g.closePath(); g.fill();
      g.fillStyle = gold; g.beginPath(); g.arc(0, -105, 9, 0, Math.PI * 2); g.fill();
      break; }
    case 'dock': case 'cove': {
      g.fillStyle = '#8a6a48'; for (let i = 0; i < 7; i++) g.fillRect(-70 + i * 20, 6, 16, 46);
      g.fillStyle = '#6b4f34'; g.fillRect(-76, -2, 152, 12);
      g.strokeStyle = '#5a4230'; g.lineWidth = 5; g.beginPath(); g.moveTo(-58, 0); g.lineTo(-58, -52); g.moveTo(58, 0); g.lineTo(58, -52); g.stroke();
      g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(-58, -58, 7, 0, Math.PI * 2); g.arc(58, -58, 7, 0, Math.PI * 2); g.fill();
      break; }
    case 'oasis': {
      for (let i = 0; i < 6; i++) { const a = i * 1.05; drawProp(g, 'palm', Math.cos(a) * 120, Math.sin(a) * 74, 1.25, rng(i + 7)); }
      break; }
    case 'dune': {
      g.fillStyle = '#e8c47c'; g.beginPath(); g.ellipse(0, 16, 120, 40, 0, Math.PI, 0); g.fill();
      g.strokeStyle = '#c99a48'; g.lineWidth = 6; g.beginPath(); g.arc(0, 10, 74, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
      break; }
    case 'hollow': {
      g.fillStyle = '#3a2f28'; g.beginPath(); g.ellipse(0, -30, 62, 58, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#17120e'; g.beginPath(); g.ellipse(0, -18, 34, 40, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffe9a8'; for (let i = 0; i < 10; i++) { const a = t + i * 2.2;
        g.beginPath(); g.arc(Math.cos(a) * 70, -40 + Math.sin(a * 1.7) * 36, 3, 0, Math.PI * 2); g.fill(); }
      break; }
    case 'shrine': {
      g.fillStyle = stone; g.fillRect(-40, -14, 80, 24);
      for (const px of [-34, 34]) { g.fillRect(px - 6, -74, 12, 62); }
      g.fillStyle = roof; g.beginPath(); g.moveTo(-52, -74); g.lineTo(0, -106); g.lineTo(52, -74); g.closePath(); g.fill();
      g.fillStyle = gold; g.beginPath(); g.arc(0, -44 + Math.sin(t * 2) * 3, 10, 0, Math.PI * 2); g.fill();
      break; }
    case 'chapel': tower(110, 54, '#7d99ad'); break;
    case 'tower': tower(130, 46, roof); break;
    default: { // town hall
      g.fillStyle = '#f3e5c8'; g.fillRect(-52, -66, 104, 76);
      g.fillStyle = roof; g.beginPath(); g.moveTo(-62, -66); g.lineTo(0, -112); g.lineTo(62, -66); g.closePath(); g.fill();
      g.fillStyle = '#5a4230'; g.fillRect(-11, -30, 22, 40);
      g.fillStyle = '#ffd98a'; g.fillRect(-38, -50, 14, 16); g.fillRect(24, -50, 14, 16);
      g.strokeStyle = '#5a4230'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -112); g.lineTo(0, -140); g.stroke();
      g.fillStyle = gold; g.beginPath(); g.moveTo(0, -140); g.lineTo(30, -132 + Math.sin(t * 5) * 3); g.lineTo(0, -124); g.closePath(); g.fill();
    }
  }
  g.restore();
}
// Name plate, drawn in a top pass so buildings and actors never cover it:
// always fully inside its own pill, gold once discovered.
export function drawLandmarkLabel(g, lm, discovered) {
  const { x, y } = lm;
  g.save(); g.font = '700 17px system-ui, sans-serif'; g.textAlign = 'center';
  const w = g.measureText(lm.name).width + 26;
  g.fillStyle = 'rgba(24,20,32,0.72)';
  g.beginPath(); g.roundRect(x - w / 2, y + 26, w, 26, 13); g.fill();
  g.fillStyle = discovered ? '#ffcf5c' : '#f5eedd'; g.fillText(lm.name, x, y + 44);
  g.restore();
}
