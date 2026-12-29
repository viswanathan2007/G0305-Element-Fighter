import { ARENA_BOUNDS, CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import { ELEMENTS, ELEMENT_ORDER } from './elements.js';
import { createEnemy, spawnEnemyAtEdge } from './enemies.js';
import { damagePlayer } from './player.js';
import { drawElementEmblem } from './renderer.js';

export function createLevelController() {
  return {
    spawnTimer: 0,
    waveIndex: 0,
    tutorialBanner: '',
    hazards: [],
  };
}

export function initLevel1(controller, enemies, gameState) {
  enemies.length = 0;
  controller.hazards.length = 0;
  controller.spawnTimer = 0;
  controller.waveIndex = 0;
  controller.tutorialBanner = 'WAVE 1: Press [1] FIRE to burn Wind targets!';
  gameState.levelTargetsCleared = 0;
  gameState.levelTargetsRequired = 9;

  // Structured tutorial Wave 1: 3 stationary/slow Wind targets
  const cx = CANVAS_WIDTH / 2;
  const cy = ARENA_BOUNDS.top + 95;
  for (let i = -1; i <= 1; i++) {
    enemies.push(
      createEnemy({
        x: cx + i * 160,
        y: cy,
        element: 'wind',
        speed: 24,
        hp: 36,
        behavior: 'drift',
      })
    );
  }
}

export function updateLevel1(controller, enemies, gameState, dt) {
  if (enemies.length > 0) return;

  controller.waveIndex += 1;
  if (controller.waveIndex === 1) {
    controller.tutorialBanner = 'WAVE 2: Press [2] WATER to douse Fire targets!';
    for (let i = 0; i < 3; i++) {
      enemies.push(spawnEnemyAtEdge('fire', 1));
    }
  } else if (controller.waveIndex === 2) {
    controller.tutorialBanner = 'WAVE 3: Press [3] WIND to scatter Water & mixed targets!';
    enemies.push(spawnEnemyAtEdge('water', 1));
    enemies.push(spawnEnemyAtEdge('water', 1));
    enemies.push(spawnEnemyAtEdge('wind', 1));
  }
}

export function drawTutorialBanner(ctx, controller) {
  if (!controller.tutorialBanner) return;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  const w = 560;
  const h = 32;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = ARENA_BOUNDS.top + 10;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(controller.tutorialBanner, CANVAS_WIDTH / 2, y + h / 2);
  ctx.restore();
}

export function initLevel2(controller, enemies, gameState) {
  enemies.length = 0;
  controller.hazards.length = 0;
  controller.spawnTimer = 0.6;
  controller.waveIndex = 0;
  controller.tutorialBanner = 'LEVEL 2: Counter hazards & enemies by switching elements!';
  gameState.levelTargetsCleared = 0;
  gameState.levelTargetsRequired = 14;

  // Competing sweeping elemental hazards layered over the arena
  const cx = CANVAS_WIDTH / 2;
  const cy = (ARENA_BOUNDS.top + ARENA_BOUNDS.bottom) / 2;
  ELEMENT_ORDER.forEach((el, idx) => {
    const angle = (Math.PI * 2 * idx) / 3;
    controller.hazards.push({
      element: el,
      baseAngle: angle,
      orbitRadius: 155,
      x: cx + Math.cos(angle) * 155,
      y: cy + Math.sin(angle) * 155,
      radius: 28,
      pulse: 0,
      cooldown: 0,
    });
  });

  // Initial mixed enemies
  enemies.push(spawnEnemyAtEdge('fire', 2));
  enemies.push(spawnEnemyAtEdge('water', 2));
  enemies.push(spawnEnemyAtEdge('wind', 2));
}

export function updateLevel2(controller, enemies, player, gameState, dt, callbacks = {}) {
  const cx = CANVAS_WIDTH / 2;
  const cy = (ARENA_BOUNDS.top + ARENA_BOUNDS.bottom) / 2;

  // Update orbiting hazard pattern
  for (const h of controller.hazards) {
    h.baseAngle += dt * 0.55;
    h.pulse += dt * 4;
    if (h.cooldown > 0) h.cooldown = Math.max(0, h.cooldown - dt);

    h.x = cx + Math.cos(h.baseAngle) * h.orbitRadius;
    h.y = cy + Math.sin(h.baseAngle) * (h.orbitRadius * 0.68);

    if (h.cooldown <= 0) {
      const dx = player.x - h.x;
      const dy = player.y - h.y;
      const r = player.radius + h.radius - 4;
      if (dx * dx + dy * dy <= r * r) {
        const playerCountersHazard = ELEMENTS[player.element].beats === h.element;
        if (playerCountersHazard) {
          h.cooldown = 3.0;
          if (callbacks.onHazardCountered) callbacks.onHazardCountered(h);
        } else if (damagePlayer(player, 1)) {
          if (callbacks.onPlayerHurt) callbacks.onPlayerHurt({ source: h });
        }
      }
    }
  }

  // Periodic enemy spawns up to required target count
  controller.spawnTimer -= dt;
  const remainingNeeded = gameState.levelTargetsRequired - gameState.levelTargetsCleared;
  if (controller.spawnTimer <= 0 && enemies.length < Math.min(5, remainingNeeded)) {
    const el = ELEMENT_ORDER[Math.floor(Math.random() * ELEMENT_ORDER.length)];
    enemies.push(spawnEnemyAtEdge(el, 2));
    controller.spawnTimer = 1.65;
  }
}

export function drawHazards(ctx, controller) {
  for (const h of controller.hazards) {
    const cfg = ELEMENTS[h.element];
    const active = h.cooldown <= 0;
    const pulseScale = active ? 1 + Math.sin(h.pulse) * 0.08 : 0.75;

    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.globalAlpha = active ? 0.85 : 0.25;

    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, h.radius * pulseScale);
    grad.addColorStop(0, cfg.glow + '88');
    grad.addColorStop(1, cfg.color + '11');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, h.radius * pulseScale, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = cfg.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, h.radius * pulseScale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    drawElementEmblem(ctx, h.element, 0, 0, 10);
    ctx.restore();
  }
}
