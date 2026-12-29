import { ARENA_BOUNDS } from './constants.js';
import { ELEMENTS } from './elements.js';
import { drawElementEmblem } from './renderer.js';

export function createEnemy({ x, y, element, speed = 68, hp = 40, behavior = 'chase', radius = 20 }) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    element,
    speed,
    hp,
    maxHp: hp,
    behavior,
    radius,
    hitFlash: 0,
    age: 0,
  };
}

export function spawnEnemyAtEdge(element, level = 1) {
  const side = Math.floor(Math.random() * 4);
  const pad = 28;
  let x = ARENA_BOUNDS.left + pad;
  let y = ARENA_BOUNDS.top + pad;

  if (side === 0) {
    x = ARENA_BOUNDS.left + Math.random() * (ARENA_BOUNDS.right - ARENA_BOUNDS.left);
    y = ARENA_BOUNDS.top + pad;
  } else if (side === 1) {
    x = ARENA_BOUNDS.right - pad;
    y = ARENA_BOUNDS.top + Math.random() * (ARENA_BOUNDS.bottom - ARENA_BOUNDS.top);
  } else if (side === 2) {
    x = ARENA_BOUNDS.left + Math.random() * (ARENA_BOUNDS.right - ARENA_BOUNDS.left);
    y = ARENA_BOUNDS.bottom - pad;
  } else {
    x = ARENA_BOUNDS.left + pad;
    y = ARENA_BOUNDS.top + Math.random() * (ARENA_BOUNDS.bottom - ARENA_BOUNDS.top);
  }

  const speed = level === 1 ? 52 + Math.random() * 18 : 74 + Math.random() * 28;
  const hp = level === 1 ? 36 : 44;
  return createEnemy({ x, y, element, speed, hp, behavior: level === 1 ? 'drift' : 'chase' });
}

export function updateEnemies(enemies, player, dt) {
  for (const e of enemies) {
    e.age += dt;
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 5);

    const dx = player.x - e.x;
    const dy = player.y - e.y;
    const dist = Math.hypot(dx, dy) || 1;

    if (e.behavior === 'stationary') {
      continue;
    } else if (e.behavior === 'drift') {
      // Gentle approach with slight sine weave for Level 1
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const weave = Math.sin(e.age * 2.2) * 0.45;
      e.vx = ((dx / dist) * 0.65 + perpX * weave) * e.speed;
      e.vy = ((dy / dist) * 0.65 + perpY * weave) * e.speed;
    } else {
      // Direct chase for Level 2
      e.vx = (dx / dist) * e.speed;
      e.vy = (dy / dist) * e.speed;
    }

    e.x += e.vx * dt;
    e.y += e.vy * dt;

    const pad = e.radius + 6;
    e.x = Math.max(ARENA_BOUNDS.left + pad, Math.min(ARENA_BOUNDS.right - pad, e.x));
    e.y = Math.max(ARENA_BOUNDS.top + pad, Math.min(ARENA_BOUNDS.bottom - pad, e.y));
  }
}

export function drawEnemySprite(ctx, e) {
  const cfg = ELEMENTS[e.element];
  ctx.save();
  ctx.translate(e.x, e.y);

  // Outer elemental ring
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : cfg.dark;
  ctx.strokeStyle = cfg.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Element emblem
  drawElementEmblem(ctx, e.element, 0, 0, e.radius * 0.52);

  // HP bar above enemy
  const barW = e.radius * 2;
  const barH = 4;
  const ratio = Math.max(0, e.hp / e.maxHp);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(-barW / 2, -e.radius - 10, barW, barH);
  ctx.fillStyle = cfg.glow;
  ctx.fillRect(-barW / 2, -e.radius - 10, barW * ratio, barH);

  ctx.restore();
}
