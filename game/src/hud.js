// hud.js — all screen-space drawing in a fixed 1280×720 design space, scaled to
// the window. Every panel is sized from measured text with padding, panels live
// in reserved corners, and nothing is allowed to overlap anything else:
//   quest panel top-left · title plate top-centre · minimap top-right
//   hearts+stamina under the quest · shards under the minimap
//   controls bottom-left · region/vehicle plate bottom-right · boss bar bottom-centre
import { WORLD, LANDMARKS, TITLE, TAGLINE, SLOGAN } from './atlas.js';

export const VW = 1280, VH = 720;
const INK = '#f5eedd', GOLD = '#ffcf5c', PANEL = 'rgba(22,18,34,0.78)', EDGE = 'rgba(255,207,92,0.55)';

function panel(g, x, y, w, h, r = 14) {
  g.fillStyle = PANEL; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.strokeStyle = EDGE; g.lineWidth = 1.6; g.stroke();
}
function wrap(g, text, maxW) {
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) {
    if (g.measureText(line ? line + ' ' + w : w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  return lines;
}
function heart(g, x, y, s, filled) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = filled ? '#e5534b' : 'rgba(255,255,255,0.22)';
  g.beginPath(); g.moveTo(0, 8);
  g.bezierCurveTo(-13, -4, -7, -14, 0, -6); g.bezierCurveTo(7, -14, 13, -4, 0, 8); g.fill();
  if (filled) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(-4.5, -5, 2.6, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

export function drawHud(g, s) {
  g.save(); g.textBaseline = 'alphabetic';
  // ---- quest panel (top-left, reserved 16..336) ----
  const q = s.quest;
  g.font = '600 15px system-ui, sans-serif';
  const body = wrap(g, q ? q.text : 'The dawn is restored. Free-roam Auralis!', 284);
  const qh = 62 + body.length * 20 + 26;
  panel(g, 16, 16, 320, qh);
  g.fillStyle = GOLD; g.font = '700 13px system-ui, sans-serif'; g.textAlign = 'left';
  g.fillText(q ? `QUEST ${s.questIndex + 1} OF 12` : 'QUEST COMPLETE', 32, 40);
  if (s.questProgress) { g.fillStyle = '#9fe3f2'; g.font = '700 15px system-ui, sans-serif';
    g.textAlign = 'right'; g.fillText(s.questProgress, 320, 40); g.textAlign = 'left'; }
  g.fillStyle = INK; g.font = '700 21px Georgia, serif';
  g.fillText(q ? q.title : 'Dawn, Restored', 32, 66);
  g.font = '600 15px system-ui, sans-serif'; g.fillStyle = '#e8dfc9';
  body.forEach((ln, i) => g.fillText(ln, 32, 90 + i * 20));
  const ry = 90 + body.length * 20 + 4;
  g.fillStyle = GOLD; g.font = '700 15px system-ui, sans-serif';
  g.fillText(q ? `Reward: ${q.reward}` : 'Reward: the whole island', 32, ry);

  // ---- hearts + stamina (under quest panel) ----
  const hy = 16 + qh + 14;
  panel(g, 16, hy, 320, 52);
  for (let i = 0; i < s.maxHearts; i++) heart(g, 44 + i * 34, hy + 27, 1.25, i < s.hearts);
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.beginPath(); g.roundRect(44 + s.maxHearts * 34 + 6, hy + 18, 320 - 44 - s.maxHearts * 34 - 22, 16, 8); g.fill();
  g.fillStyle = '#7dd87d';
  const sw = (320 - 44 - s.maxHearts * 34 - 26) * Math.max(0, Math.min(1, s.stamina));
  if (sw > 4) { g.beginPath(); g.roundRect(44 + s.maxHearts * 34 + 8, hy + 20, sw, 12, 6); g.fill(); }

  // ---- title plate (top-centre, 396..884 — clear of both corners) ----
  panel(g, 396, 16, 488, 96);
  g.textAlign = 'center';
  g.fillStyle = GOLD; g.font = '700 30px Georgia, serif';
  g.fillText(TITLE, 640, 50);
  g.fillStyle = INK; g.font = '700 16px system-ui, sans-serif';
  g.fillText(TAGLINE, 640, 76);
  g.fillStyle = '#e8dfc9'; g.font = 'italic 600 15px Georgia, serif';
  g.fillText(SLOGAN, 640, 98);
  g.textAlign = 'left';

  // ---- minimap (top-right, 1048..1264) with its label inside the frame ----
  const mx = 1048, my = 16, mw = 216, mh = 162;
  panel(g, mx, my, mw, mh + 30);
  g.save(); g.beginPath(); g.roundRect(mx + 8, my + 8, mw - 16, mh - 8, 9); g.clip();
  g.drawImage(s.painted, mx + 8, my + 8, mw - 16, mh - 8);
  const px = mx + 8 + (s.player.x / WORLD.w) * (mw - 16);
  const py = my + 8 + (s.player.y / WORLD.h) * (mh - 8);
  if (s.objective) {
    const ox = mx + 8 + (s.objective.x / WORLD.w) * (mw - 16);
    const oy = my + 8 + (s.objective.y / WORLD.h) * (mh - 8);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(px, py); g.lineTo(ox, oy); g.stroke(); g.setLineDash([]);
    g.fillStyle = GOLD; g.font = '700 15px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('★', ox, oy + 5); g.textAlign = 'left';
  }
  for (const lm of LANDMARKS) if (s.discovered.has(lm.name)) {
    g.fillStyle = '#fff3c4';
    g.beginPath(); g.arc(mx + 8 + (lm.x / WORLD.w) * (mw - 16), my + 8 + (lm.y / WORLD.h) * (mh - 8), 2.6, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#ffffff'; g.strokeStyle = '#177e89'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(px, py, 5.5, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
  g.fillStyle = INK; g.font = '700 14px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillText(`CHART · ${s.discovered.size}/24 landmarks`, mx + mw / 2, my + mh + 21);
  g.textAlign = 'left';

  // ---- shard counter (under minimap) ----
  panel(g, mx, my + mh + 40, mw, 44);
  g.fillStyle = GOLD;
  g.save(); g.translate(mx + 30, my + mh + 62);
  g.beginPath(); g.moveTo(0, -13); g.lineTo(8, 0); g.lineTo(0, 13); g.lineTo(-8, 0); g.closePath(); g.fill(); g.restore();
  g.fillStyle = INK; g.font = '700 19px system-ui, sans-serif';
  g.fillText(`Shards ${s.shards} / 36`, mx + 50, my + mh + 69);

  // ---- controls (bottom-left) ----
  panel(g, 16, VH - 58, 512, 42);
  g.fillStyle = '#e8dfc9'; g.font = '600 15px system-ui, sans-serif';
  g.fillText('WASD move · Shift sprint · Space sword · E talk / ride · M chart', 32, VH - 31);

  // ---- region + vehicle + clock plate (bottom-right) ----
  const clock = s.clockLabel;
  const label = `${s.biomeName} · ${clock}${s.vehicle ? ' · ' + s.vehicle : ''}`;
  g.font = '700 16px system-ui, sans-serif';
  const lw = g.measureText(label).width + 36;
  panel(g, VW - 16 - lw, VH - 58, lw, 42);
  g.fillStyle = INK; g.textAlign = 'center';
  g.fillText(label, VW - 16 - lw / 2, VH - 31); g.textAlign = 'left';

  // ---- boss bar (bottom-centre, clear of both bottom plates) ----
  if (s.boss && s.boss.hp > 0 && s.bossAwake) {
    panel(g, 390, VH - 112, 500, 46);
    g.fillStyle = '#ffb35c'; g.font = '700 17px Georgia, serif'; g.textAlign = 'center';
    g.fillText(s.boss.name, 640, VH - 88); g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.beginPath(); g.roundRect(410, VH - 80, 460, 10, 5); g.fill();
    g.fillStyle = '#e5534b';
    g.beginPath(); g.roundRect(410, VH - 80, 460 * Math.max(0, s.boss.hp / s.boss.maxHp), 10, 5); g.fill();
  }

  // ---- compass strip with objective star (under title plate) ----
  if (s.objective) {
    const dx = s.objective.x - s.player.x, dy = s.objective.y - s.player.y;
    const dist = Math.round(Math.hypot(dx, dy) / 10);
    const dirs = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
    const dir = dirs[Math.round(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) / 45) % 8];
    const txt = `★ ${s.objective.name} — ${dist} paces ${dir}`;
    g.font = '700 16px system-ui, sans-serif';
    const w = g.measureText(txt).width + 36;
    panel(g, 640 - w / 2, 122, w, 36);
    g.fillStyle = GOLD; g.textAlign = 'center'; g.fillText(txt, 640, 146); g.textAlign = 'left';
  }

  // ---- dialogue / toast (centre-low, wrapped, measured) ----
  if (s.dialogue) {
    g.font = '600 17px system-ui, sans-serif';
    const lines = wrap(g, s.dialogue.text, 560);
    const h = 44 + lines.length * 23;
    panel(g, 640 - 310, VH - 130 - h, 620, h);
    g.fillStyle = GOLD; g.font = '700 16px system-ui, sans-serif';
    g.fillText(s.dialogue.name, 640 - 286, VH - 130 - h + 30);
    g.fillStyle = INK; g.font = '600 17px system-ui, sans-serif';
    lines.forEach((ln, i) => g.fillText(ln, 640 - 286, VH - 130 - h + 58 + i * 23));
  } else if (s.toast) {
    g.font = '700 19px Georgia, serif';
    const w = g.measureText(s.toast).width + 48;
    panel(g, 640 - w / 2, VH - 178, w, 46);
    g.fillStyle = GOLD; g.textAlign = 'center'; g.fillText(s.toast, 640, VH - 148); g.textAlign = 'left';
  }
  g.restore();
}

// Full chart overlay (M): the painted island, every discovered name inked in,
// undiscovered places as faint question marks — a chart worth screenshotting.
export function drawChart(g, s) {
  g.save();
  g.fillStyle = 'rgba(16,14,28,0.82)'; g.fillRect(0, 0, VW, VH);
  panel(g, 90, 36, VW - 180, VH - 72, 20);
  g.fillStyle = GOLD; g.font = '700 30px Georgia, serif'; g.textAlign = 'center';
  g.fillText('CHART OF AURALIS', 640, 84);
  g.fillStyle = INK; g.font = '600 16px system-ui, sans-serif';
  g.fillText(`7 biomes · 24 landmarks (${s.discovered.size} discovered) · 36 sun shards (${s.shards} gathered)`, 640, 110);
  const cx = 150, cy = 128, cw = VW - 300, ch = VH - 230;
  g.save(); g.beginPath(); g.roundRect(cx, cy, cw, ch, 14); g.clip();
  g.drawImage(s.painted, cx, cy, cw, ch);
  g.restore();
  g.strokeStyle = EDGE; g.lineWidth = 2;
  g.beginPath(); g.roundRect(cx, cy, cw, ch, 14); g.stroke();
  const toX = x => cx + (x / WORLD.w) * cw, toY = y => cy + (y / WORLD.h) * ch;
  if (s.objective) {
    g.strokeStyle = GOLD; g.lineWidth = 3; g.setLineDash([8, 7]);
    g.beginPath(); g.moveTo(toX(s.player.x), toY(s.player.y)); g.lineTo(toX(s.objective.x), toY(s.objective.y)); g.stroke();
    g.setLineDash([]);
  }
  g.font = '700 14px system-ui, sans-serif';
  for (const lm of LANDMARKS) {
    const found = s.discovered.has(lm.name);
    g.fillStyle = found ? '#ffcf5c' : 'rgba(255,255,255,0.55)';
    g.beginPath(); g.arc(toX(lm.x), toY(lm.y), found ? 5 : 4, 0, Math.PI * 2); g.fill();
    if (found) {
      const w = g.measureText(lm.name).width + 14;
      g.fillStyle = 'rgba(22,18,34,0.78)';
      g.beginPath(); g.roundRect(toX(lm.x) - w / 2, toY(lm.y) + 8, w, 20, 9); g.fill();
      g.fillStyle = '#f5eedd'; g.fillText(lm.name, toX(lm.x), toY(lm.y) + 22);
    }
  }
  g.fillStyle = '#ffffff'; g.strokeStyle = '#177e89'; g.lineWidth = 3;
  g.beginPath(); g.arc(toX(s.player.x), toY(s.player.y), 8, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = '600 15px system-ui, sans-serif';
  g.fillText('You are the white dot · gold dashes lead to your quest · M or Esc closes the chart', 640, VH - 62);
  g.restore();
}

export function drawWin(g, s) {
  g.save();
  const grad = g.createRadialGradient(640, 300, 40, 640, 360, 760);
  grad.addColorStop(0, 'rgba(255,220,140,0.42)'); grad.addColorStop(1, 'rgba(20,16,36,0.72)');
  g.fillStyle = grad; g.fillRect(0, 0, VW, VH);
  panel(g, 340, 196, 600, 300, 22);
  g.textAlign = 'center';
  g.fillStyle = GOLD; g.font = '700 44px Georgia, serif';
  g.fillText('THE HOLLOW SUN RISES', 640, 272);
  g.fillStyle = INK; g.font = '600 19px system-ui, sans-serif';
  g.fillText('Dawn returns to all 7 biomes of Auralis.', 640, 312);
  g.fillText(`Landmarks discovered ${s.discovered.size}/24 · Sun shards ${s.shards}/36`, 640, 348);
  g.fillText(`Quests complete 12/12 · Hostiles banished ${s.kills}`, 640, 380);
  g.fillStyle = GOLD; g.font = '700 18px system-ui, sans-serif';
  g.fillText('Press R to keep exploring, or Enter for a new dawn', 640, 438);
  g.restore();
}
