// main.js — Tidewarden II engine: input, quest chain, combat, two vehicles,
// day/night + weather, particles, and the four seeded screenshot scenes.
// Sail, drive and fight across 7 biomes to relight the Hollow Sun.
import { WORLD, LANDMARKS, QUESTS, NPCS, SPECIES, DENS, BOSS, SHARD_SPOTS } from './atlas.js';
import { paintWorld, isLand, biomeAt, drawLandmark, drawLandmarkLabel, rng } from './paint.js';
import { drawWarden, drawNpc, drawNpcLabel, drawEnemy, drawBoss, drawCart, drawSkiff, drawShard, drawCritter } from './actors.js';
import { drawHud, drawChart, drawWin, VW, VH } from './hud.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const painted = paintWorld();
const byName = Object.fromEntries(LANDMARKS.map(l => [l.name, l]));
const R = rng(987654);

// ---------------- state ----------------
const S = {
  t: 0, timeOfDay: 0.32, // 0=midnight .25=dawn .5=noon .75=dusk
  player: { x: 1180, y: 2440, face: 1, speed: 0, moving: false, swing: 0, hurt: 0, swingCd: 0 },
  hearts: 5, maxHearts: 5, stamina: 1, dmg: 1,
  questIndex: 0, questCount: 0, shards: 0, kills: 0,
  discovered: new Set(['Port Lumen']),
  dialogue: null, toast: null, toastT: 0, chart: false, won: false, frozen: false,
  cart: { x: 1090, y: 2560, angle: -0.5, speed: 0, wheel: 0 },
  skiff: { x: 1560, y: 3020, angle: 0.4, speed: 0, wheel: 0 },
  riding: null, // 'cart' | 'skiff' | null
  enemies: [], critters: [], particles: [], floaters: [],
  shardTaken: new Set(), bossAwake: false, drivePaces: 0, sailPaces: 0,
};
const boss = { ...BOSS, maxHp: BOSS.hp, face: -1, flash: 0, state: 'idle', stateT: 0, vx: 0, vy: 0 };
S.boss = boss;

function spawnWorld() {
  S.enemies = [];
  for (const den of DENS) {
    const lm = byName[den.place], sp = SPECIES[den.species];
    for (let i = 0; i < den.n; i++) {
      const a = R() * Math.PI * 2, d = 150 + R() * 160;
      S.enemies.push({ species: den.species, name: sp.name, x: lm.x + Math.cos(a) * d, y: lm.y + Math.sin(a) * d,
        hp: sp.hp, maxHp: sp.hp, face: 1, flash: 0, state: 'prowl', stateT: R() * 2, seed: R() * 9, homeX: lm.x, homeY: lm.y });
    }
  }
  S.critters = [];
  for (let i = 0; i < 16; i++) {
    const x = 500 + R() * 3400, y = 500 + R() * 2400;
    if (isLand(x, y)) S.critters.push({ kind: i % 3 ? 'deer' : 'fox', x, y, face: 1, fleeing: false, seed: R() * 9, vx: 0, vy: 0 });
  }
  for (let i = 0; i < 10; i++)
    S.critters.push({ kind: 'gull', x: 600 + R() * 3800, y: 2400 + R() * 800, face: 1, seed: R() * 9, vx: 40 + R() * 40, vy: 0 });
}
spawnWorld();

// ---------------- input ----------------
const keys = new Set(); let pointer = null;
addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  const k = e.key.toLowerCase();
  if (!keys.has(k)) {
    if (k === 'e') interact();
    if (k === ' ' || k === 'j') swing();
    if (k === 'm') S.chart = !S.chart;
    if (k === 'escape') S.chart = false;
    if (k === 'r' && S.won) S.won = false;
    if (k === 'enter' && S.won) location.reload();
  }
  keys.add(k);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => { pointer = [e.clientX, e.clientY]; });
canvas.addEventListener('pointermove', e => { if (pointer) pointer = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => pointer = null);

function moveVec() {
  let x = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  let y = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  if (!x && !y && pointer) {
    const dx = pointer[0] - innerWidth / 2, dy = pointer[1] - innerHeight / 2;
    if (Math.hypot(dx, dy) > 30) { x = dx / Math.hypot(dx, dy); y = dy / Math.hypot(dx, dy); }
  }
  const m = Math.hypot(x, y); return m ? [x / m, y / m] : [0, 0];
}

// ---------------- quests ----------------
function quest() { return QUESTS[S.questIndex] || null; }
function objective() {
  const q = quest(); if (!q) return null;
  if (q.type === 'talk') { const n = NPCS.find(n => n.name === q.npc); return { x: n.x, y: n.y, name: q.npc }; }
  if (q.place) { const l = byName[q.place]; return { x: l.x, y: l.y, name: q.place }; }
  if (q.type === 'boss') return { x: boss.x, y: boss.y, name: 'Hollow Sun Spire' };
  if (q.type === 'sail') return { x: byName['Lantern Isle Village'].x, y: byName['Lantern Isle Village'].y, name: 'Lantern Isle Village' };
  if (q.type === 'drive') return { x: byName['Bramblewick'].x, y: byName['Bramblewick'].y, name: 'Bramblewick' };
  // slay/gather: nearest living target or shard
  if (q.type === 'slay') {
    const e = S.enemies.filter(e => e.species === q.species && e.hp > 0)
      .sort((a, b) => dist2(a, S.player) - dist2(b, S.player))[0];
    return e ? { x: e.x, y: e.y, name: e.name + 's' } : null;
  }
  let best = null, bd = 1e18;
  SHARD_SPOTS.forEach(([x, y], i) => { if (!S.shardTaken.has(i)) { const d = (x - S.player.x) ** 2 + (y - S.player.y) ** 2; if (d < bd) { bd = d; best = { x, y, name: 'Sun shard' }; } } });
  return best;
}
function dist2(a, b) { return (a.x - b.x) ** 2 + (a.y - b.y) ** 2; }
function toast(msg) { S.toast = msg; S.toastT = 4.2; }
function completeQuest() {
  const q = quest(); if (!q) return;
  toast(`Quest complete: ${q.title} — ${q.reward}`);
  if (q.reward.includes('+1 heart')) { S.maxHearts = Math.min(7, S.maxHearts + 1); S.hearts = S.maxHearts; }
  if (q.reward.includes('+1 dmg')) S.dmg += 1;
  S.questIndex++; S.questCount = 0;
  if (S.questIndex >= QUESTS.length) S.won = true;
}
function questProgress() {
  const q = quest(); if (!q || !q.count) return '';
  const have = q.type === 'gather' ? S.shards : q.type === 'drive' ? Math.floor(S.drivePaces)
    : q.type === 'sail' ? Math.floor(S.sailPaces) : S.questCount;
  return `${Math.min(have, q.count)} / ${q.count}`;
}

// ---------------- actions ----------------
function swing() {
  const p = S.player;
  if (S.riding || p.swingCd > 0 || S.chart) return;
  p.swing = 1; p.swingCd = 0.42;
  const reach = 118;
  for (const e of S.enemies) {
    if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < reach + e.radius0()) hitEnemy(e, S.dmg);
  }
  if (boss.hp > 0 && Math.hypot(boss.x - p.x, boss.y - p.y) < reach + 78) {
    boss.hp -= S.dmg; boss.flash = 0.16; S.bossAwake = true;
    floater(boss.x, boss.y - 210, `-${S.dmg}`, '#ffd76a'); burst(boss.x, boss.y - 104, '#ffcf5c', 14);
    if (boss.hp <= 0) { burst(boss.x, boss.y - 100, '#fff3c4', 70); toast('The Hollow Guardian falls — the Sun’s heart is yours');
      if (quest()?.type === 'boss') completeQuest(); }
  }
}
for (const e of S.enemies) e.radius0 = () => SPECIES[e.species].radius;
function hitEnemy(e, dmg) {
  e.hp -= dmg; e.flash = 0.18;
  const a = Math.atan2(e.y - S.player.y, e.x - S.player.x);
  e.x += Math.cos(a) * 34; e.y += Math.sin(a) * 34;
  floater(e.x, e.y - 70, `-${dmg}`, '#ffd76a'); burst(e.x, e.y - 24, '#ffb35c', 10);
  if (e.hp <= 0) {
    S.kills++; burst(e.x, e.y - 20, '#9fe3f2', 26);
    floater(e.x, e.y - 96, `${e.name} banished`, '#9fe3f2');
    const q = quest();
    if (q?.type === 'slay' && q.species === e.species && ++S.questCount >= q.count) completeQuest();
    setTimeout(() => { if (!S.frozen) { e.hp = e.maxHp; e.x = e.homeX + (R() - 0.5) * 300; e.y = e.homeY + (R() - 0.5) * 300; } }, 45000);
  }
}
function hurtPlayer(dmg, fromX, fromY) {
  if (S.player.hurt > 0 || S.riding) return;
  S.hearts -= dmg; S.player.hurt = 0.9;
  const a = Math.atan2(S.player.y - fromY, S.player.x - fromX);
  S.player.x += Math.cos(a) * 46; S.player.y += Math.sin(a) * 46;
  burst(S.player.x, S.player.y - 30, '#e5534b', 12);
  if (S.hearts <= 0) {
    S.hearts = S.maxHearts; S.player.x = byName['Port Lumen'].x; S.player.y = byName['Port Lumen'].y - 80;
    toast('The lantern gutters… you wake in Port Lumen');
  }
}
function interact() {
  const p = S.player;
  if (S.riding) { // step down / dock
    const v = S.riding === 'cart' ? S.cart : S.skiff;
    p.x = v.x + 56; p.y = v.y + 30; S.riding = null; v.speed = 0;
    toast('You step down'); return;
  }
  const npc = NPCS.find(n => Math.hypot(n.x - p.x, n.y - p.y) < 92);
  if (npc) {
    S.dialogue = { name: npc.name, text: npc.line };
    if (quest()?.type === 'talk' && quest().npc === npc.name) completeQuest();
    return;
  }
  S.dialogue = null;
  if (Math.hypot(S.cart.x - p.x, S.cart.y - p.y) < 104) { S.riding = 'cart'; toast('Wind-cart — WASD drives, Shift boosts, E steps down'); return; }
  if (Math.hypot(S.skiff.x - p.x, S.skiff.y - p.y) < 118) { S.riding = 'skiff'; toast('Tide-skiff — WASD sails, Shift catches the gust, E docks'); return; }
  const q = quest();
  if (q?.type === 'relight' && Math.hypot(byName['Hollow Sun Spire'].x - p.x, byName['Hollow Sun Spire'].y - p.y) < 170) completeQuest();
}
function burst(x, y, colour, n) {
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, sp = 40 + R() * 190;
    S.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50, life: 0.55 + R() * 0.5, colour, r: 2.5 + R() * 3.5 }); }
}
function floater(x, y, text, colour) { S.floaters.push({ x, y, text, colour, life: 1.25 }); }

// ---------------- update ----------------
function update(dt) {
  S.t += dt;
  if (!S.frozen) S.timeOfDay = (S.timeOfDay + dt / 240) % 1;
  const p = S.player, [mx, my] = S.chart || S.won ? [0, 0] : moveVec();
  const sprint = keys.has('shift') && S.stamina > 0.02;
  if (sprint && (mx || my)) S.stamina = Math.max(0, S.stamina - dt * 0.24);
  else S.stamina = Math.min(1, S.stamina + dt * 0.14);
  p.swing = Math.max(0, p.swing - dt * 3.4); p.swingCd = Math.max(0, p.swingCd - dt);
  p.hurt = Math.max(0, p.hurt - dt);
  if (S.toastT > 0 && (S.toastT -= dt) <= 0) S.toast = null;

  if (S.riding) {
    const v = S.riding === 'cart' ? S.cart : S.skiff;
    const onRoad = S.riding === 'cart' && LANDMARKS.some(l => Math.hypot(l.x - v.x, l.y - v.y) < 700);
    const top = (S.riding === 'cart' ? 335 : 360) * (sprint ? 1.45 : 1) * (onRoad ? 1.12 : 1);
    if (mx || my) {
      const target = Math.atan2(my, mx);
      let turn = target - v.angle;
      while (turn > Math.PI) turn -= Math.PI * 2; while (turn < -Math.PI) turn += Math.PI * 2;
      v.angle += Math.max(-2.6 * dt, Math.min(2.6 * dt, turn));
      v.speed = Math.min(top, v.speed + 300 * dt);
    } else v.speed = Math.max(0, v.speed - 260 * dt);
    const nx = v.x + Math.cos(v.angle) * v.speed * dt, ny = v.y + Math.sin(v.angle) * v.speed * dt;
    const ok = S.riding === 'cart' ? isLand(nx, ny) : !isLand(nx, ny);
    if (ok) { v.x = nx; v.y = ny; } else v.speed *= 0.35;
    v.wheel += v.speed * dt * 0.06;
    p.x = v.x; p.y = v.y - 8; p.face = Math.cos(v.angle) >= 0 ? 1 : -1; p.moving = v.speed > 20; p.speed = v.speed;
    if (v.speed > 60) { // dust / wake trail
      const bx = v.x - Math.cos(v.angle) * 52, by = v.y - Math.sin(v.angle) * 52 + 14;
      S.particles.push({ x: bx + (R() - 0.5) * 22, y: by + (R() - 0.5) * 12,
        vx: -Math.cos(v.angle) * 30, vy: -Math.sin(v.angle) * 30, life: 0.9,
        colour: S.riding === 'cart' ? 'rgba(216,190,140,0.8)' : 'rgba(255,255,255,0.9)', r: 5 + R() * 7, grow: true });
    }
    if (S.riding === 'cart') { S.drivePaces += v.speed * dt / 10;
      if (quest()?.type === 'drive' && S.drivePaces >= quest().count) completeQuest(); }
    else { S.sailPaces += v.speed * dt / 10;
      if (quest()?.type === 'sail' && S.sailPaces >= quest().count) completeQuest(); }
  } else {
    const biome = biomeAt(p.x, p.y);
    let speed = sprint ? 300 : 205;
    if (!isLand(p.x, p.y)) speed *= 0.45;                    // wading
    if (biome.id === 'ember') speed *= 0.88;                 // sand drag
    if (biome.id === 'frost' && !sprint) S.stamina = Math.max(0, S.stamina - dt * 0.05); // cold
    p.x = Math.max(40, Math.min(WORLD.w - 40, p.x + mx * speed * dt));
    p.y = Math.max(40, Math.min(WORLD.h - 40, p.y + my * speed * dt));
    p.moving = !!(mx || my); p.speed = p.moving ? speed : 0;
    if (mx) p.face = mx > 0 ? 1 : -1;
  }

  // discovery + reach quests
  for (const lm of LANDMARKS) {
    if (Math.hypot(lm.x - p.x, lm.y - p.y) < 260 && !S.discovered.has(lm.name)) {
      S.discovered.add(lm.name); toast(`Discovered: ${lm.name}  (${S.discovered.size}/24)`);
    }
  }
  const q = quest();
  if (q?.type === 'reach' && Math.hypot(byName[q.place].x - p.x, byName[q.place].y - p.y) < 210) completeQuest();

  // shards drift to the Warden
  SHARD_SPOTS.forEach(([x, y], i) => {
    if (S.shardTaken.has(i)) return;
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < 64) {
      S.shardTaken.add(i); S.shards++; S.stamina = 1;
      burst(x, y, '#ffcf5c', 16); floater(x, y - 44, `Sun shard ${S.shards}/36`, '#ffcf5c');
      if (quest()?.type === 'gather' && S.shards >= quest().count) completeQuest();
    }
  });

  // enemies hunt
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    e.flash = Math.max(0, e.flash - dt); e.stateT -= dt;
    const d = Math.hypot(p.x - e.x, p.y - e.y), sp = SPECIES[e.species];
    if (d < 430 && !S.riding) {
      e.face = p.x >= e.x ? 1 : -1;
      if (e.state === 'prowl' && d < 150 && e.stateT <= 0) { e.state = 'lunge'; e.stateT = 0.42; }
      else if (e.state === 'lunge') {
        e.x += (p.x - e.x) / d * sp.speed * 2.5 * dt; e.y += (p.y - e.y) / d * sp.speed * 2.5 * dt;
        if (d < 52) { hurtPlayer(sp.dmg, e.x, e.y); e.state = 'prowl'; e.stateT = 1.1; }
        if (e.stateT <= 0) { e.state = 'prowl'; e.stateT = 0.9; }
      } else if (d > 64) { e.x += (p.x - e.x) / d * sp.speed * dt; e.y += (p.y - e.y) / d * sp.speed * dt; }
    } else if (e.stateT <= 0) { e.stateT = 2 + R() * 2; e.face = R() < 0.5 ? -1 : 1; }
  }

  // boss: stalk, telegraph, slam
  if (boss.hp > 0) {
    boss.flash = Math.max(0, boss.flash - dt); boss.stateT -= dt;
    const d = Math.hypot(p.x - boss.x, p.y - boss.y);
    if (d < 620) S.bossAwake = true;
    if (S.bossAwake && !S.riding) {
      boss.face = p.x >= boss.x ? 1 : -1;
      if (boss.state === 'idle' && d > 190) { boss.x += (p.x - boss.x) / d * 78 * dt; boss.y += (p.y - boss.y) / d * 78 * dt; }
      if (boss.state === 'idle' && d < 300 && boss.stateT <= 0) { boss.state = 'telegraph'; boss.stateT = 0.85; }
      else if (boss.state === 'telegraph' && boss.stateT <= 0) {
        boss.state = 'slam'; boss.stateT = 0.5;
        burst(boss.x + boss.face * 110, boss.y + 30, '#ffb35c', 34);
        if (Math.hypot(p.x - (boss.x + boss.face * 110), p.y - (boss.y + 26)) < 130) hurtPlayer(1, boss.x, boss.y);
      } else if (boss.state === 'slam' && boss.stateT <= 0) {
        boss.state = 'idle'; boss.stateT = boss.hp < boss.maxHp / 2 ? 1.4 : 2.4;
      }
    }
  }

  // wildlife
  for (const c of S.critters) {
    if (c.kind === 'gull') { c.x += c.vx * dt; c.y += Math.sin(S.t + c.seed) * 14 * dt;
      if (c.x > WORLD.w - 100) c.x = 120; continue; }
    const d = Math.hypot(p.x - c.x, p.y - c.y);
    c.fleeing = d < 190;
    if (c.fleeing) { c.face = c.x >= p.x ? 1 : -1;
      c.x += (c.x - p.x) / d * 235 * dt; c.y += (c.y - p.y) / d * 235 * dt; }
    else { c.x += Math.sin(S.t * 0.4 + c.seed) * 16 * dt; c.y += Math.cos(S.t * 0.33 + c.seed) * 12 * dt; }
  }

  S.particles = S.particles.filter(pt => (pt.life -= dt) > 0);
  for (const pt of S.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += (pt.grow ? -12 : 130) * dt; if (pt.grow) pt.r += 14 * dt; }
  S.floaters = S.floaters.filter(f => (f.life -= dt) > 0);
  for (const f of S.floaters) f.y -= 42 * dt;
}

// ---------------- render ----------------
function darkness() { // 0 at noon, 1 at midnight, smooth through dawn/dusk
  const a = Math.cos((S.timeOfDay - 0.5) * Math.PI * 2); // 1 noon, -1 midnight
  return Math.max(0, Math.min(0.78, (0.25 - a) * 0.62));
}
function clockLabel() {
  const h = S.timeOfDay * 24;
  return h < 5 ? 'Night' : h < 8 ? 'Dawn' : h < 17 ? 'Day' : h < 20 ? 'Dusk' : 'Night';
}
function render() {
  const scale = Math.min(innerWidth / VW, innerHeight / VH);
  canvas.width = innerWidth; canvas.height = innerHeight;
  g.fillStyle = '#101828'; g.fillRect(0, 0, innerWidth, innerHeight);
  g.save();
  g.translate((innerWidth - VW * scale) / 2, (innerHeight - VH * scale) / 2); g.scale(scale, scale);
  g.save(); g.beginPath(); g.rect(0, 0, VW, VH); g.clip();

  const p = S.player;
  const camX = Math.max(0, Math.min(WORLD.w - VW, p.x - VW / 2));
  const camY = Math.max(0, Math.min(WORLD.h - VH, p.y - VH / 2));
  g.drawImage(painted, camX, camY, VW, VH, 0, 0, VW, VH);
  g.save(); g.translate(-camX, -camY);

  // gold quest route: dotted path from Warden to objective
  const obj = objective();
  if (obj && !S.won) {
    g.fillStyle = 'rgba(255,207,92,0.95)';
    const d = Math.hypot(obj.x - p.x, obj.y - p.y), steps = Math.min(26, Math.floor(d / 64));
    for (let i = 1; i <= steps; i++) {
      const x = p.x + (obj.x - p.x) * i / (steps + 1), y = p.y + (obj.y - p.y) * i / (steps + 1)
        + Math.sin(i * 1.4 + S.t * 3) * 7;
      g.beginPath(); g.arc(x, y, 5.5, 0, Math.PI * 2); g.fill();
    }
    g.font = '700 30px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillStyle = '#ffcf5c'; g.fillText('★', obj.x, obj.y - 96 + Math.sin(S.t * 3) * 6); g.textAlign = 'left';
  }

  SHARD_SPOTS.forEach(([x, y], i) => { if (!S.shardTaken.has(i)) drawShard(g, x, y, S.t, i); });

  // depth-sorted world actors
  const drawables = [];
  for (const lm of LANDMARKS) if (Math.abs(lm.x - p.x) < 900 && Math.abs(lm.y - p.y) < 620)
    drawables.push([lm.y, () => drawLandmark(g, lm, S.t, S.discovered.has(lm.name))]);
  for (const n of NPCS) if (Math.abs(n.x - p.x) < 820) drawables.push([n.y, () => drawNpc(g, n, S.t)]);
  for (const c of S.critters) if (Math.abs(c.x - p.x) < 820 && Math.abs(c.y - p.y) < 560)
    drawables.push([c.y + (c.kind === 'gull' ? 400 : 0), () => drawCritter(g, c, S.t)]);
  for (const e of S.enemies) if (e.hp > 0 && Math.abs(e.x - p.x) < 860)
    drawables.push([e.y, () => drawEnemy(g, e, S.t)]);
  if (boss.hp > 0 && Math.abs(boss.x - p.x) < 980) drawables.push([boss.y, () => drawBoss(g, boss, S.t)]);
  drawables.push([S.cart.y, () => drawCart(g, S.cart, S.t)]);
  drawables.push([S.skiff.y, () => drawSkiff(g, S.skiff, S.t)]);
  drawables.push([p.y + 1, () => drawWarden(g, p, S.t)]);
  drawables.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
  // labels in a top pass: never covered by roofs, trees or actors
  const labelVisible = (x, y) => { const sx = x - camX, sy = y - camY;
    return sx > 96 && sx < VW - 96 && sy > 176 && sy < VH - 84; };
  for (const lm of LANDMARKS) if (labelVisible(lm.x, lm.y + 40))
    drawLandmarkLabel(g, lm, S.discovered.has(lm.name));
  for (const n of NPCS) if (labelVisible(n.x, n.y - 60)) drawNpcLabel(g, n);

  for (const pt of S.particles) {
    g.globalAlpha = Math.min(1, pt.life * 1.8); g.fillStyle = pt.colour;
    g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  g.font = '700 21px system-ui, sans-serif'; g.textAlign = 'center';
  for (const f of S.floaters) {
    g.globalAlpha = Math.min(1, f.life); g.fillStyle = 'rgba(22,18,34,0.7)';
    const w = g.measureText(f.text).width + 20;
    g.beginPath(); g.roundRect(f.x - w / 2, f.y - 24, w, 32, 10); g.fill();
    g.fillStyle = f.colour; g.fillText(f.text, f.x, f.y);
  }
  g.globalAlpha = 1; g.textAlign = 'left';
  g.restore(); // camera

  // ---- sky: dusk/night tint, stars, lantern + lighthouse glow, weather ----
  const dark = darkness();
  if (dark > 0.02) {
    const warm = S.timeOfDay > 0.68 && S.timeOfDay < 0.86;
    g.fillStyle = warm ? `rgba(88,38,64,${dark * 0.72})` : `rgba(14,20,54,${dark})`;
    g.fillRect(0, 0, VW, VH);
    if (dark > 0.34) { // stars
      const SR = rng(4242); g.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 150; i++) { const x = SR() * VW, y = SR() * VH * 0.62;
        g.globalAlpha = 0.35 + SR() * 0.65 * Math.min(1, (dark - 0.3) * 2.4);
        g.beginPath(); g.arc(x, y, SR() * 1.9 + 0.6, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
      // moon
      g.fillStyle = '#f7f0d8'; g.beginPath(); g.arc(962, 148, 27, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(14,20,54,0.92)'; g.beginPath(); g.arc(974, 140, 23, 0, Math.PI * 2); g.fill();
    }
    // glows punch through the dark (screen space)
    g.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, colour) => {
      const gr = g.createRadialGradient(x, y, 4, x, y, r);
      gr.addColorStop(0, colour); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    glow(p.x - camX - 26 * p.face, p.y - camY - 6, 205, 'rgba(255,190,90,0.40)'); // lantern
    for (const name of ['Tidewarden Light', 'Starfall Reef Beacon']) {
      const lm = byName[name], x = lm.x - camX, y = lm.y - camY - 129;
      if (x < -500 || x > VW + 500) continue;
      glow(x, y, 190, 'rgba(255,220,140,0.6)');
      const a = S.t * 0.55 + (name === 'Tidewarden Light' ? 0 : 2.4);
      g.fillStyle = 'rgba(255,230,160,0.20)';
      g.beginPath(); g.moveTo(x, y);
      g.lineTo(x + Math.cos(a - 0.11) * 560, y + Math.sin(a - 0.11) * 560);
      g.lineTo(x + Math.cos(a + 0.11) * 560, y + Math.sin(a + 0.11) * 560); g.closePath(); g.fill();
    }
    if (boss.hp > 0) glow(boss.x - camX, boss.y - camY - 104, 210, 'rgba(255,160,70,0.5)');
    g.globalCompositeOperation = 'source-over';
  }
  // weather by biome
  const biome = biomeAt(p.x, p.y), WR = rng(Math.floor(S.t * 24));
  if (biome.weather === 'rain' && dark < 0.6) {
    g.strokeStyle = 'rgba(180,220,255,0.55)'; g.lineWidth = 2;
    for (let i = 0; i < 90; i++) { const x = WR() * VW, y = WR() * VH;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 22); g.stroke(); }
  } else if (biome.weather === 'snow' || biome.weather === 'ash') {
    g.fillStyle = biome.weather === 'snow' ? 'rgba(255,255,255,0.9)' : 'rgba(255,170,110,0.8)';
    for (let i = 0; i < 110; i++) { g.beginPath(); g.arc(WR() * VW, WR() * VH, 1.6 + WR() * 2.2, 0, Math.PI * 2); g.fill(); }
  } else if (biome.weather === 'mist') {
    g.fillStyle = 'rgba(220,240,230,0.13)';
    for (let i = 0; i < 7; i++) { g.beginPath();
      g.ellipse((WR() * VW + S.t * 22) % (VW + 300) - 150, WR() * VH, 260, 44, 0, 0, Math.PI * 2); g.fill(); }
  }
  // vignette for depth
  const vg = g.createRadialGradient(640, 360, 420, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,8,24,0.30)');
  g.fillStyle = vg; g.fillRect(0, 0, VW, VH);

  drawHud(g, {
    quest: quest(), questIndex: S.questIndex, questProgress: questProgress(),
    hearts: S.hearts, maxHearts: S.maxHearts, stamina: S.stamina,
    shards: S.shards, discovered: S.discovered, painted, player: p, objective: obj,
    biomeName: isLand(p.x, p.y) ? biome.name : 'The Open Sea', clockLabel: clockLabel(),
    vehicle: S.riding === 'cart' ? 'Wind-cart' : S.riding === 'skiff' ? 'Tide-skiff' : '',
    boss, bossAwake: S.bossAwake, dialogue: S.dialogue, toast: S.toast,
  });
  if (S.chart) drawChart(g, { painted, discovered: S.discovered, shards: S.shards, player: p, objective: obj });
  if (S.won) drawWin(g, S);
  g.restore(); g.restore();
}

// ---------------- screenshot scenes (?shot=cover|boss|sail|night) ----------------
// Each scene poses a real moment of the game — same code, same HUD — with the
// clock frozen so the render is deterministic.
function poseShot(name) {
  S.frozen = true; S.t = 7.3;
  const p = S.player;
  const find = (species, near) => S.enemies.filter(e => e.species === species)
    .sort((a, b) => dist2(a, near) - dist2(b, near));
  if (name === 'cover') {
    // Morning on the King's Road into Bramblewick: town, cart, townsfolk,
    // deer, shard trail and the gold route north to the Spire.
    S.timeOfDay = 0.36; S.questIndex = 4; S.drivePaces = 412; S.shards = 7; S.hearts = 6; S.maxHearts = 6;
    ['Port Lumen', 'Bramblewick', 'Sunpetal Shrine', 'Mirrormere Falls', 'Gullcry Dock', 'Tidewarden Light']
      .forEach(n => S.discovered.add(n));
    p.x = 1760; p.y = 2060; p.face = 1; p.moving = true; p.speed = 205;
    S.cart.x = 1620; S.cart.y = 2140; S.cart.angle = -0.42; S.cart.speed = 180; S.cart.wheel = 2.1;
    for (let i = 0; i < 26; i++) S.particles.push({ x: 1560 - i * 7, y: 2180 + i * 3 + (R() - 0.5) * 16,
      vx: -20, vy: -8, life: 0.9, colour: 'rgba(216,190,140,0.75)', r: 5 + i * 0.35, grow: true });
    const deer = S.critters.filter(c => c.kind === 'deer');
    deer[0].x = 2050; deer[0].y = 1860; deer[0].face = -1;
    deer[1].x = 1420; deer[1].y = 1880; deer[1].face = 1;
    const fox = S.critters.find(c => c.kind === 'fox'); fox.x = 1900; fox.y = 2260; fox.face = -1;
    SHARD_SPOTS.forEach(([x, y], i) => { if (i < 7) S.shardTaken.add(i); });
    for (const e of S.enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < 780) { e.x += 1500; e.y -= 900; }
    toast('Discovered: Bramblewick  (6/24)');
  } else if (name === 'boss') {
    // Dusk at the Hollow Sun Spire: the Guardian telegraphs its slam while
    // the Warden's blade is mid-arc and gloomhounds close in.
    S.timeOfDay = 0.79; S.questIndex = 10; S.shards = 19; S.hearts = 4; S.maxHearts = 6; S.dmg = 3;
    ['Port Lumen', 'Bramblewick', 'Mirrormere Falls', 'Hollow Sun Spire', 'Whisperwood Heart',
     'Sunken Crown Ruins', 'Frostmere Peak', 'Ember Oasis', 'Lantern Isle Village', 'Caldera Forge']
      .forEach(n => S.discovered.add(n));
    boss.x = 2570; boss.y = 1260; boss.hp = 23; boss.face = -1; boss.state = 'telegraph'; S.bossAwake = true;
    p.x = 2290; p.y = 1130; p.face = 1; p.swing = 0.55; p.moving = true; p.speed = 240;
    const hounds = find('gloomhound', boss);
    hounds[0].x = 2130; hounds[0].y = 1240; hounds[0].face = 1; hounds[0].hp = 2;
    hounds[1].x = 2380; hounds[1].y = 950; hounds[1].face = 1; hounds[1].state = 'lunge';
    for (const e of S.enemies) if (!hounds.slice(0, 2).includes(e) && Math.hypot(e.x - p.x, e.y - p.y) < 780) { e.x += 1500; e.y += 900; }
    burst(2570, 1156, '#ffcf5c', 20);
    floater(2570, 1010, '-3', '#ffd76a');
    floater(2130, 1146, 'Gloomhound banished', '#9fe3f2');
    S.cart.x = 2030; S.cart.y = 1330; S.cart.angle = 0.5;
  } else if (name === 'sail') {
    // Full sail between Lantern Isle Village and the Starfall Reef Beacon,
    // wake foaming, gulls overhead, pearl shallows below.
    S.timeOfDay = 0.44; S.questIndex = 7; S.sailPaces = 864; S.shards = 14; S.hearts = 6; S.maxHearts = 6;
    ['Port Lumen', 'Gullcry Dock', 'Lantern Isle Village', 'Pearl Diver’s Cove', 'Starfall Reef Beacon',
     'Bramblewick', 'Mirrormere Falls', 'Sunken Crown Ruins'].forEach(n => S.discovered.add(n));
    S.riding = 'skiff';
    S.skiff.x = 4440; S.skiff.y = 3120; S.skiff.angle = -0.7; S.skiff.speed = 350;
    p.x = S.skiff.x; p.y = S.skiff.y - 8; p.face = 1; p.moving = true; p.speed = 350;
    for (let i = 0; i < 42; i++) {
      const back = 54 + i * 11;
      S.particles.push({ x: S.skiff.x - Math.cos(-0.7) * back + (R() - 0.5) * (14 + i * 1.6),
        y: S.skiff.y - Math.sin(-0.7) * back + 14 + (R() - 0.5) * (10 + i),
        vx: -30, vy: 8, life: 1, colour: 'rgba(255,255,255,0.9)', r: 4 + i * 0.42, grow: true });
    }
    const gulls = S.critters.filter(c => c.kind === 'gull');
    gulls[0].x = 3980; gulls[0].y = 2960; gulls[1].x = 4560; gulls[1].y = 2900; gulls[2].x = 4150; gulls[2].y = 3280;
    for (const e of S.enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < 900) { e.x -= 1600; e.y -= 900; }
  } else if (name === 'night') {
    // Night at Tidewarden Light: rotating beam, lantern glow, stars and
    // moon over Port Lumen's lit windows, fireflies in the dark grass.
    S.timeOfDay = 0.97; S.questIndex = 5; S.shards = 11; S.hearts = 5; S.maxHearts = 6; S.t = 12.6;
    ['Port Lumen', 'Tidewarden Light', 'Gullcry Dock', 'Sunpetal Shrine', 'Bramblewick', 'Mirrormere Falls']
      .forEach(n => S.discovered.add(n));
    p.x = 1160; p.y = 2660; p.face = -1; p.moving = true; p.speed = 205;
    S.cart.x = 1300; S.cart.y = 2760; S.cart.angle = 2.7;
    for (const e of S.enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < 900) { e.x += 1500; e.y -= 900; }
    const deer = S.critters.filter(c => c.kind === 'deer');
    deer[0].x = 900; deer[0].y = 2500; deer[0].face = 1;
    for (let i = 0; i < 34; i++) S.particles.push({ x: 700 + R() * 700, y: 2420 + R() * 420,
      vx: (R() - 0.5) * 16, vy: -6 - R() * 10, life: 1.4, colour: 'rgba(255,233,168,0.95)', r: 2.6 });
    S.dialogue = { name: 'Elder Maren', text: 'The Hollow Sun went dark at dawn, Warden. Take my lantern — night is honest now.' };
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) poseShot(shot);

// ---------------- loop ----------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!S.frozen) update(dt); else S.t += 0; // posed scenes hold still
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
document.getElementById('status').textContent =
  'Tidewarden II: 7 biomes, 24 landmarks, 12 quests, 36 sun shards. WASD moves, Space swings the sword, E talks or rides, M opens the chart.';
