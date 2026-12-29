import { ARENA_BOUNDS, CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import { createEnemy, spawnEnemyAtEdge } from './enemies.js';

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
