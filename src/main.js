import { CANVAS_WIDTH, CANVAS_HEIGHT, ARENA_BOUNDS, MAX_DELTA_SECONDS } from './constants.js';
import { GAME_STATES, createGameState, transitionTo } from './gameState.js';
import { InputManager } from './input.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const gameState = createGameState();
const input = new InputManager(canvas);

const engineState = {
  elapsed: 0,
  fps: 60,
  lastTimestamp: 0,
};

function update(dt) {
  engineState.elapsed += dt;
  gameState.elapsed += dt;

  if (gameState.screen === GAME_STATES.LEVEL_1_CLEAR) {
    gameState.transitionTimer += dt;
    if (gameState.transitionTimer >= 2.2) {
      gameState.level = 2;
      gameState.levelTargetsCleared = 0;
      gameState.levelTargetsRequired = 14;
      gameState.timer = 70;
      transitionTo(gameState, GAME_STATES.LEVEL_2);
    }
  }
}

function renderBackground() {
  ctx.fillStyle = '#0e1422';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle arena grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = ARENA_BOUNDS.left; x <= ARENA_BOUNDS.right; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, ARENA_BOUNDS.top);
    ctx.lineTo(x, ARENA_BOUNDS.bottom);
    ctx.stroke();
  }
  for (let y = ARENA_BOUNDS.top; y <= ARENA_BOUNDS.bottom; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(ARENA_BOUNDS.left, y);
    ctx.lineTo(ARENA_BOUNDS.right, y);
    ctx.stroke();
  }

  // Arena border
  ctx.strokeStyle = 'rgba(130, 170, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(
    ARENA_BOUNDS.left,
    ARENA_BOUNDS.top,
    ARENA_BOUNDS.right - ARENA_BOUNDS.left,
    ARENA_BOUNDS.bottom - ARENA_BOUNDS.top
  );
}

function render() {
  renderBackground();
}

function gameLoop(timestamp) {
  if (!engineState.lastTimestamp) {
    engineState.lastTimestamp = timestamp;
  }
  const rawDelta = (timestamp - engineState.lastTimestamp) / 1000;
  const dt = Math.min(rawDelta, MAX_DELTA_SECONDS);
  engineState.lastTimestamp = timestamp;
  if (rawDelta > 0) {
    engineState.fps = Math.round(1 / rawDelta);
  }

  update(dt);
  render();
  input.endFrame();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
