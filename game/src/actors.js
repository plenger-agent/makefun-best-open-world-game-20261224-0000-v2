// actors.js — every living (and formerly living) thing, drawn big enough to read
// at a glance: the Warden with lantern and Tideblade, fourteen townsfolk, three
// hostile species, the Hollow Guardian, wildlife, and both vehicles.

function shadow(g, w) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(0, 4, w, w * 0.32, 0, 0, Math.PI * 2); g.fill(); }

// The Warden: teal cloak, gold-trimmed hood, swinging lantern, sword arm.
// `swing` 0..1 drives the blade arc; `hurt` flashes the cloak white.
export function drawWarden(g, p, t) {
  g.save(); g.translate(p.x, p.y); shadow(g, 26);
  const bob = Math.sin(t * (p.moving ? 11 : 2.4)) * (p.moving ? 3 : 1.2);
  g.translate(0, bob); g.scale(p.face, 1);
  // cloak
  g.fillStyle = p.hurt > 0 ? '#ffffff' : '#177e89';
  g.beginPath(); g.moveTo(-16, 16); g.quadraticCurveTo(-22, -26, 0, -34);
  g.quadraticCurveTo(22, -26, 16, 16); g.quadraticCurveTo(0, 24, -16, 16); g.fill();
  g.fillStyle = p.hurt > 0 ? '#ffe9a8' : '#0f5f68';
  g.beginPath(); g.moveTo(0, -34); g.quadraticCurveTo(22, -26, 16, 16); g.quadraticCurveTo(6, 20, 0, 18); g.fill();
  // hood + face
  g.fillStyle = '#f2c79b'; g.beginPath(); g.arc(2, -40, 13, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0f5f68'; g.beginPath(); g.arc(0, -44, 15, Math.PI * 0.95, Math.PI * 2.05); g.fill();
  g.fillStyle = '#ffcf5c'; g.fillRect(-14, -52, 28, 5);
  g.fillStyle = '#26303a'; g.beginPath(); g.arc(7, -40, 2.2, 0, Math.PI * 2); g.fill();
  // scarf tail streaming with speed
  g.strokeStyle = '#e56b4f'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-10, -30); g.quadraticCurveTo(-30 - p.speed * 0.05, -24 + Math.sin(t * 7) * 4, -42 - p.speed * 0.09, -14); g.stroke();
  // lantern arm (left)
  const sway = Math.sin(t * 3.2) * 5;
  g.strokeStyle = '#0f5f68'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-12, -18); g.lineTo(-26, -4 + sway * 0.4); g.stroke();
  g.fillStyle = '#333a4a'; g.fillRect(-33, -2 + sway * 0.4, 14, 18);
  g.fillStyle = '#ffd76a'; g.fillRect(-30, 1 + sway * 0.4, 8, 12);
  // sword arm (right): rests angled, sweeps a bright arc while swinging
  const ang = p.swing > 0 ? -2.2 + (1 - p.swing) * 2.9 : 0.75 + Math.sin(t * 2.4) * 0.08;
  g.save(); g.translate(13, -18); g.rotate(ang);
  g.strokeStyle = '#0f5f68'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(14, 4); g.stroke();
  g.strokeStyle = '#e8f4f8'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 4); g.lineTo(52, 4); g.stroke();
  g.strokeStyle = '#8fd8e8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(16, 2); g.lineTo(52, 2); g.stroke();
  g.fillStyle = '#ffcf5c'; g.fillRect(11, -3, 5, 14);
  g.restore();
  if (p.swing > 0) { // slash crescent
    g.strokeStyle = `rgba(190,240,255,${p.swing * 0.85})`; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.arc(10, -16, 62, -1.9 + (1 - p.swing) * 2.6, -0.9 + (1 - p.swing) * 2.6); g.stroke();
  }
  g.restore();
}

export function drawNpc(g, n, t) {
  g.save(); g.translate(n.x, n.y); shadow(g, 20);
  const bob = Math.sin(t * 2 + n.x) * 1.4; g.translate(0, bob);
  g.fillStyle = n.hue;
  g.beginPath(); g.moveTo(-13, 14); g.quadraticCurveTo(-17, -20, 0, -27);
  g.quadraticCurveTo(17, -20, 13, 14); g.quadraticCurveTo(0, 20, -13, 14); g.fill();
  g.fillStyle = '#f2c79b'; g.beginPath(); g.arc(0, -33, 11, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.arc(0, -37, 11, Math.PI, Math.PI * 2); g.fill();
  g.fillStyle = '#26303a';
  g.beginPath(); g.arc(-4, -33, 1.8, 0, Math.PI * 2); g.arc(4, -33, 1.8, 0, Math.PI * 2); g.fill();
  g.restore();
}
// Name pill, drawn in a top pass, measured so it never clips.
export function drawNpcLabel(g, n) {
  g.save(); g.font = '600 14px system-ui, sans-serif'; g.textAlign = 'center';
  const w = g.measureText(n.name).width + 18;
  g.fillStyle = 'rgba(24,20,32,0.62)';
  g.beginPath(); g.roundRect(n.x - w / 2, n.y - 72, w, 21, 10); g.fill();
  g.fillStyle = '#f5eedd'; g.fillText(n.name, n.x, n.y - 57); g.restore();
}

export function drawEnemy(g, e, t) {
  g.save(); g.translate(e.x, e.y); shadow(g, e.radius + 6);
  const lunge = e.state === 'lunge' ? 8 : 0;
  g.translate(e.face * lunge, Math.sin(t * 6 + e.seed) * 2); g.scale(e.face, 1);
  const flash = e.flash > 0;
  if (e.species === 'gloomhound') {
    g.fillStyle = flash ? '#ffffff' : '#3a3f5c';
    g.beginPath(); g.ellipse(0, -14, 30, 17, 0, 0, Math.PI * 2); g.fill();          // body
    g.beginPath(); g.arc(28, -26, 15, 0, Math.PI * 2); g.fill();                   // head
    g.beginPath(); g.moveTo(18, -38); g.lineTo(24, -56); g.lineTo(32, -40); g.fill(); // ear
    g.strokeStyle = flash ? '#fff' : '#2c3049'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-28, -20); g.quadraticCurveTo(-46, -34, -40, -48); g.stroke(); // tail
    g.lineWidth = 6; g.beginPath();
    g.moveTo(-18, -2); g.lineTo(-20, 12); g.moveTo(16, -2); g.lineTo(20, 12); g.stroke(); // legs
    g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(38, -18); g.lineTo(44, -10); g.lineTo(34, -12); g.fill(); // fang
    g.fillStyle = '#ffcf5c'; g.beginPath(); g.arc(32, -29, 3.4, 0, Math.PI * 2); g.fill();
  } else if (e.species === 'husk') {
    g.fillStyle = flash ? '#ffffff' : '#7a7466';
    g.beginPath(); g.moveTo(-18, 16); g.quadraticCurveTo(-24, -34, 0, -44);
    g.quadraticCurveTo(24, -34, 18, 16); g.quadraticCurveTo(0, 22, -18, 16); g.fill();
    g.fillStyle = flash ? '#fff' : '#5d574c'; g.beginPath(); g.arc(2, -50, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffcf5c'; // broken crown
    g.beginPath(); g.moveTo(-12, -60); g.lineTo(-12, -74); g.lineTo(-4, -64); g.lineTo(2, -78);
    g.lineTo(8, -64); g.lineTo(15, -72); g.lineTo(15, -60); g.closePath(); g.fill();
    g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(-4, -50, 3, 0, Math.PI * 2); g.arc(8, -50, 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = flash ? '#fff' : '#5d574c'; g.lineWidth = 9; g.lineCap = 'round';
    const reach = e.state === 'lunge' ? 30 : 16;
    g.beginPath(); g.moveTo(14, -26); g.lineTo(14 + reach, -14); g.stroke();
  } else { // ash wraith: tattered shroud, ember eyes, no feet
    g.fillStyle = flash ? '#ffffff' : 'rgba(58,44,66,0.94)';
    g.beginPath(); g.moveTo(-20, 18);
    for (let i = 0; i <= 4; i++) g.lineTo(-20 + i * 10, 18 - (i % 2) * 12 - Math.sin(t * 5 + i) * 3);
    g.quadraticCurveTo(24, -30, 0, -46); g.quadraticCurveTo(-24, -30, -20, 18); g.fill();
    g.fillStyle = '#ff8a5c'; g.beginPath(); g.arc(-6, -34, 3.6, 0, Math.PI * 2); g.arc(7, -34, 3.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = flash ? '#fff' : 'rgba(58,44,66,0.9)'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(16, -24); g.quadraticCurveTo(38, -20, 44, -4); g.stroke();
    g.fillStyle = 'rgba(255,138,92,0.8)';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-14 + i * 13, 8 + Math.sin(t * 4 + i * 2) * 5, 2.6, 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
  // health pips above anything wounded
  if (e.hp < e.maxHp) {
    const w = 54; g.save();
    g.fillStyle = 'rgba(20,16,28,0.75)'; g.beginPath(); g.roundRect(e.x - w / 2, e.y - 86, w, 9, 4); g.fill();
    g.fillStyle = '#e5534b'; g.beginPath(); g.roundRect(e.x - w / 2 + 2, e.y - 84, (w - 4) * Math.max(0, e.hp / e.maxHp), 5, 2); g.fill();
    g.restore();
  }
}

// The Hollow Guardian: a crowned colossus of dark stone with a sun-heart core.
// Phase 2 (under half health) cracks glow hotter and it slams more often.
export function drawBoss(g, b, t) {
  g.save(); g.translate(b.x, b.y); shadow(g, 84);
  const breathe = Math.sin(t * 1.8) * 4, flash = b.flash > 0;
  g.translate(0, breathe); g.scale(b.face, 1);
  const stone = flash ? '#ffffff' : '#3c3650', stoneL = flash ? '#fff' : '#554d73';
  // legs
  g.fillStyle = stone; g.fillRect(-46, -30, 30, 44); g.fillRect(16, -30, 30, 44);
  // torso: tapered monolith
  g.beginPath(); g.moveTo(-62, -24); g.lineTo(-44, -150); g.lineTo(44, -150); g.lineTo(62, -24); g.closePath(); g.fill();
  g.fillStyle = stoneL; g.beginPath(); g.moveTo(0, -24); g.lineTo(44, -150); g.lineTo(62, -24); g.closePath(); g.fill();
  // glowing cracks
  g.strokeStyle = b.hp < b.maxHp / 2 ? '#ff8a3c' : '#ffb35c'; g.lineWidth = 3.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-30, -140); g.lineTo(-16, -104); g.lineTo(-28, -70);
  g.moveTo(34, -132); g.lineTo(22, -96); g.lineTo(36, -58); g.stroke();
  // sun-heart core
  const pulse = 1 + Math.sin(t * 4.2) * 0.14;
  const core = g.createRadialGradient(0, -104, 2, 0, -104, 34 * pulse);
  core.addColorStop(0, '#fff3c4'); core.addColorStop(0.45, '#ffcf5c'); core.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = core; g.beginPath(); g.arc(0, -104, 34 * pulse, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(0, -104, 13, 0, Math.PI * 2); g.fill();
  // arms: one raised mid-slam when telegraphing
  const raise = b.state === 'slam' ? -70 : Math.sin(t * 1.8) * 8;
  g.strokeStyle = stone; g.lineWidth = 30; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-52, -138); g.lineTo(-92, -84 + raise * 0.3); g.stroke();
  g.beginPath(); g.moveTo(52, -138); g.lineTo(96, -84 + raise); g.stroke();
  g.fillStyle = stoneL;
  g.beginPath(); g.arc(-94, -80 + raise * 0.3, 24, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(98, -80 + raise, 26, 0, Math.PI * 2); g.fill();
  // head + crown of the darkened sun
  g.fillStyle = stone; g.beginPath(); g.arc(0, -176, 34, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#171320'; g.beginPath(); g.arc(0, -172, 24, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffcf5c';
  g.beginPath(); g.arc(-10, -176, 4.5, 0, Math.PI * 2); g.arc(12, -176, 4.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffcf5c'; g.lineWidth = 6;
  for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI;
    g.beginPath(); g.moveTo(Math.cos(a) * 36, -196 + Math.sin(a) * 10);
    g.lineTo(Math.cos(a) * 52, -212 + Math.sin(a) * 16); g.stroke(); }
  g.beginPath(); g.arc(0, -196, 36, Math.PI, Math.PI * 2); g.stroke();
  g.restore();
  if (b.state === 'telegraph') { // slam ring warning on the ground
    g.save(); g.strokeStyle = 'rgba(255,90,60,0.9)'; g.lineWidth = 5; g.setLineDash([14, 10]);
    g.beginPath(); g.ellipse(b.x + b.face * 110, b.y + 26, 96, 40, 0, 0, Math.PI * 2); g.stroke(); g.restore();
  }
}

// Wind-cart: sail-rigged land vehicle; sail bellies with speed, wheels spin.
export function drawCart(g, v, t) {
  g.save(); g.translate(v.x, v.y); shadow(g, 52); g.rotate(v.angle);
  g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(-46, -26, 92, 52, 12); g.fill();
  g.fillStyle = '#a87444'; g.beginPath(); g.roundRect(-40, -20, 80, 40, 9); g.fill();
  g.fillStyle = '#5a4230';
  for (const [wx, wy] of [[-30, -30], [30, -30], [-30, 30], [30, 30]]) {
    g.save(); g.translate(wx, wy); g.rotate(v.wheel);
    g.beginPath(); g.arc(0, 0, 15, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#cbb98d'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.moveTo(0, -13); g.lineTo(0, 13); g.stroke(); g.restore();
  }
  // mast + striped sail
  g.strokeStyle = '#5a4230'; g.lineWidth = 6; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-6, -96); g.stroke();
  const belly = 14 + Math.min(30, Math.abs(v.speed) * 0.09) + Math.sin(t * 6) * 3;
  g.fillStyle = '#f5eedd';
  g.beginPath(); g.moveTo(-6, -96); g.quadraticCurveTo(-6 - belly - 34, -52, -6, -8); g.closePath(); g.fill();
  g.fillStyle = '#c94f4f';
  g.beginPath(); g.moveTo(-6, -78); g.quadraticCurveTo(-6 - belly - 24, -52, -6, -28);
  g.quadraticCurveTo(-6 - belly - 12, -52, -6, -78); g.fill();
  g.fillStyle = '#ffcf5c'; g.beginPath(); g.moveTo(-6, -96); g.lineTo(24, -88); g.lineTo(-6, -80); g.closePath(); g.fill();
  // lanterns fore and aft
  g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(48, 0, 7, 0, Math.PI * 2); g.arc(-48, 0, 6, 0, Math.PI * 2); g.fill();
  g.restore();
}

// Tide-skiff: crescent hull, lateen sail, foam at the bow when moving.
export function drawSkiff(g, v, t) {
  g.save(); g.translate(v.x, v.y); g.rotate(v.angle);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath(); g.ellipse(0, 10, 62, 20, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#7a4a2e';
  g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(0, 30, 62, -4);
  g.quadraticCurveTo(20, 8, -20, 8); g.quadraticCurveTo(-48, 6, -58, 0); g.fill();
  g.fillStyle = '#96603c'; g.beginPath(); g.ellipse(0, 2, 46, 13, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5a4230'; g.lineWidth = 6; g.beginPath(); g.moveTo(2, 0); g.lineTo(2, -104); g.stroke();
  const belly = 12 + Math.min(26, Math.abs(v.speed) * 0.08) + Math.sin(t * 5) * 3;
  g.fillStyle = '#fdf6e3';
  g.beginPath(); g.moveTo(2, -104); g.quadraticCurveTo(-belly - 40, -56, 2, -6); g.closePath(); g.fill();
  g.fillStyle = '#177e89';
  g.beginPath(); g.moveTo(2, -104); g.quadraticCurveTo(-belly - 26, -70, 2, -40);
  g.quadraticCurveTo(-belly - 10, -72, 2, -104); g.fill();
  g.fillStyle = '#ffcf5c'; g.beginPath(); g.arc(56, -6, 7, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawShard(g, x, y, t, i) {
  const bob = Math.sin(t * 2.6 + i * 1.7) * 5;
  g.save(); g.translate(x, y + bob);
  const glow = g.createRadialGradient(0, 0, 2, 0, 0, 34);
  glow.addColorStop(0, 'rgba(255,220,130,0.85)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fill();
  g.rotate(Math.sin(t * 2 + i) * 0.35);
  g.fillStyle = '#ffcf5c';
  g.beginPath(); g.moveTo(0, -20); g.lineTo(11, 0); g.lineTo(0, 20); g.lineTo(-11, 0); g.closePath(); g.fill();
  g.fillStyle = '#fff3c4';
  g.beginPath(); g.moveTo(0, -20); g.lineTo(11, 0); g.lineTo(0, 4); g.lineTo(-11, 0); g.closePath(); g.fill();
  g.restore();
}

// Wildlife: deer and foxes that flee, gulls over the coast, fireflies at dusk.
export function drawCritter(g, c, t) {
  g.save(); g.translate(c.x, c.y); shadow(g, 18); g.scale(c.face, 1);
  if (c.kind === 'deer') {
    g.fillStyle = '#b07a4a'; g.beginPath(); g.ellipse(0, -16, 26, 14, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b07a4a'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(20, -22); g.lineTo(32, -40); g.stroke();
    g.fillStyle = '#c48c58'; g.beginPath(); g.arc(36, -43, 10, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a6a48'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(32, -51); g.lineTo(26, -66); g.moveTo(28, -58); g.lineTo(18, -62);
    g.moveTo(38, -52); g.lineTo(38, -68); g.stroke();
    g.strokeStyle = '#9a6a3e'; g.lineWidth = 5;
    const run = c.fleeing ? Math.sin(t * 16) * 8 : 0;
    g.beginPath(); g.moveTo(-16, -6); g.lineTo(-18 + run, 12); g.moveTo(16, -6); g.lineTo(18 - run, 12); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-8, -20, 3, 0, Math.PI * 2); g.arc(4, -14, 3, 0, Math.PI * 2); g.fill();
  } else if (c.kind === 'fox') {
    g.fillStyle = '#d97b3f'; g.beginPath(); g.ellipse(0, -12, 22, 11, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(24, -20, 10, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(17, -27); g.lineTo(19, -38); g.lineTo(25, -29);
    g.moveTo(26, -28); g.lineTo(31, -38); g.lineTo(33, -27); g.fill();
    g.strokeStyle = '#d97b3f'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-20, -14); g.quadraticCurveTo(-38, -20, -44, -8); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-44, -8, 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#b05f2c'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-12, -4); g.lineTo(-13, 10); g.moveTo(13, -4); g.lineTo(14, 10); g.stroke();
  } else { // gull, drawn in the air with its shadow on the water
    g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(14, 46, 16, 6, 0, 0, Math.PI * 2); g.fill();
    const flap = Math.sin(t * 9 + c.seed) * 12;
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-24, -flap); g.quadraticCurveTo(-8, 2, 0, 0);
    g.quadraticCurveTo(10, 2, 26, -flap); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2a541'; g.beginPath(); g.moveTo(12, -1); g.lineTo(21, 1); g.lineTo(12, 3); g.fill();
  }
  g.restore();
}
