import { CANVAS_WIDTH, CANVAS_HEIGHT, ARENA_BOUNDS, MAX_DELTA_SECONDS } from './constants.js';
import { GAME_STATES, createGameState, transitionTo, resetRunState } from './gameState.js';
import { InputManager } from './input.js';
import { ELEMENTS } from './elements.js';
import { createPlayer, resetPlayer, updatePlayer } from './player.js';
import { spawnElementalAttack, updateProjectiles } from './projectiles.js';
import { drawPlayerSprite, drawProjectileSprite } from './renderer.js';
import { updateEnemies, drawEnemySprite } from './enemies.js';
import { resolveProjectileEnemyCollisions, resolvePlayerEnemyCollisions } from './collision.js';
import { createVfxState, triggerShake, spawnBurst, spawnFloatingText, updateVfx, applyShakeTransform, drawVfx } from './vfx.js';
import { sound } from './audio.js';
import { createLevelController, initLevel1, updateLevel1, drawTutorialBanner, initLevel2, updateLevel2, drawHazards } from './levels.js';
import { registerHitScore, registerDefeatScore, registerHazardCounterScore, registerPlayerDamage, tickLevelTimer } from './scoring.js';
import { HUD_RESTART_BTN, isPointInRect, drawHud } from './hud.js';
import { TITLE_START_BTN, END_RESTART_BTN, drawTitleScreen, drawLevelClearBanner, drawPausedOverlay, drawEndScreen } from './screens.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const gameState = createGameState();
const input = new InputManager(canvas);
const player = createPlayer();
const projectiles = [];
const enemies = [];
const vfx = createVfxState();
const levelCtrl = createLevelController();

const engineState = {
  lastTimestamp: 0,
};

function startNewRun() {
  resetRunState(gameState, 1);
  resetPlayer(player);
  projectiles.length = 0;
  initLevel1(levelCtrl, enemies, gameState);
}

function handleGlobalActions() {
  if (gameState.screen === GAME_STATES.TITLE) {
    if (input.wasPressed('Enter') || input.wasPressed('Space') || (input.pointer.clicked && isPointInRect(input.pointer.x, input.pointer.y, TITLE_START_BTN))) {
      startNewRun();
    }
    return;
  }

  if (gameState.screen === GAME_STATES.WIN || gameState.screen === GAME_STATES.LOSE) {
    if (input.wasPressed('KeyR') || input.wasPressed('Enter') || (input.pointer.clicked && isPointInRect(input.pointer.x, input.pointer.y, END_RESTART_BTN))) {
      startNewRun();
    }
    return;
  }

  if (input.wasPressed('KeyR') || (input.pointer.clicked && isPointInRect(input.pointer.x, input.pointer.y, HUD_RESTART_BTN))) {
    startNewRun();
    return;
  }

  if (input.wasPressed('KeyP') || input.wasPressed('Escape')) {
    if (gameState.screen === GAME_STATES.PAUSED) {
      transitionTo(gameState, gameState.previousScreen || GAME_STATES.LEVEL_1);
    } else if (gameState.screen === GAME_STATES.LEVEL_1 || gameState.screen === GAME_STATES.LEVEL_2) {
      transitionTo(gameState, GAME_STATES.PAUSED);
    }
  }
}

function updateGameplay(dt) {
  updatePlayer(player, input, dt, (newEl) => {
    sound.playSwitch(newEl);
    spawnBurst(vfx, player.x, player.y, ELEMENTS[newEl].glow, 8, 110);
  });

  if (input.isDown('Space') || input.isDown('KeyJ') || input.pointer.down) {
    if (spawnElementalAttack(projectiles, player)) {
      sound.playAttack(player.element);
    }
  }

  updateProjectiles(projectiles, dt);
  updateEnemies(enemies, player, dt);

  if (gameState.screen === GAME_STATES.LEVEL_1) {
    updateLevel1(levelCtrl, enemies, gameState, dt);
  } else if (gameState.screen === GAME_STATES.LEVEL_2) {
    updateLevel2(levelCtrl, enemies, player, gameState, dt, {
      onHazardCountered: (hazard) => {
        const pts = registerHazardCounterScore(gameState);
        sound.playHit(true);
        spawnBurst(vfx, hazard.x, hazard.y, ELEMENTS[player.element].glow, 14, 170);
        spawnFloatingText(vfx, hazard.x, hazard.y - 14, `COUNTER +${pts}`, '#4ade80');
      },
      onPlayerHurt: () => {
        sound.playHurt();
        triggerShake(vfx, 7, 0.22);
        spawnBurst(vfx, player.x, player.y, '#f43f5e', 12, 160);
        if (registerPlayerDamage(gameState, player)) {
          sound.playLose();
        }
      },
    });
  }

  resolveProjectileEnemyCollisions(projectiles, enemies, {
    onHit: ({ projectile, enemy, matchup }) => {
      registerHitScore(gameState, matchup);
      sound.playHit(matchup.isCounter);
      spawnBurst(vfx, projectile.x, projectile.y, ELEMENTS[projectile.element].glow, matchup.isCounter ? 12 : 6, 130);
      if (matchup.isCounter) {
        spawnFloatingText(vfx, enemy.x, enemy.y - 22, 'SUPER!', '#fde047');
        triggerShake(vfx, 3, 0.1);
      } else if (matchup.isResisted) {
        spawnFloatingText(vfx, enemy.x, enemy.y - 22, 'RESIST', '#94a3b8');
      }
    },
    onDefeat: ({ enemy, matchup }) => {
      const pts = registerDefeatScore(gameState, matchup);
      spawnBurst(vfx, enemy.x, enemy.y, ELEMENTS[enemy.element].color, 16, 180);
      spawnFloatingText(vfx, enemy.x, enemy.y - 10, `+${pts}`, '#ffffff');
    },
  });

  resolvePlayerEnemyCollisions(player, enemies, {
    onPlayerHurt: () => {
      sound.playHurt();
      triggerShake(vfx, 7, 0.22);
      spawnBurst(vfx, player.x, player.y, '#f43f5e', 12, 160);
      if (registerPlayerDamage(gameState, player)) {
        sound.playLose();
      }
    },
  });

  if (tickLevelTimer(gameState, dt)) {
    sound.playLose();
    return;
  }

  // Check level completion
  if (gameState.levelTargetsCleared >= gameState.levelTargetsRequired && enemies.length === 0) {
    if (gameState.screen === GAME_STATES.LEVEL_1) {
      sound.playLevelClear();
      transitionTo(gameState, GAME_STATES.LEVEL_1_CLEAR);
    } else if (gameState.screen === GAME_STATES.LEVEL_2) {
      sound.playLevelClear();
      transitionTo(gameState, GAME_STATES.WIN);
    }
  }
}

function update(dt) {
  gameState.elapsed += dt;
  handleGlobalActions();

  if (gameState.screen === GAME_STATES.LEVEL_1 || gameState.screen === GAME_STATES.LEVEL_2) {
    updateGameplay(dt);
  } else if (gameState.screen === GAME_STATES.LEVEL_1_CLEAR) {
    gameState.transitionTimer += dt;
    if (gameState.transitionTimer >= 2.2) {
      gameState.level = 2;
      gameState.timer = 70;
      projectiles.length = 0;
      initLevel2(levelCtrl, enemies, gameState);
      transitionTo(gameState, GAME_STATES.LEVEL_2);
    }
  }

  updateVfx(vfx, dt);
}

function renderArenaBackground() {
  ctx.fillStyle = '#0e1422';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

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
  ctx.save();
  applyShakeTransform(ctx, vfx);
  renderArenaBackground();

  if (gameState.screen !== GAME_STATES.TITLE) {
    if (gameState.screen === GAME_STATES.LEVEL_2) {
      drawHazards(ctx, levelCtrl);
    }
    for (const p of projectiles) drawProjectileSprite(ctx, p);
    for (const e of enemies) drawEnemySprite(ctx, e);
    drawPlayerSprite(ctx, player);
    drawVfx(ctx, vfx);
    drawHud(ctx, gameState, player);
    if (gameState.screen === GAME_STATES.LEVEL_1) {
      drawTutorialBanner(ctx, levelCtrl);
    }
  }

  ctx.restore();

  if (gameState.screen === GAME_STATES.TITLE) drawTitleScreen(ctx);
  else if (gameState.screen === GAME_STATES.LEVEL_1_CLEAR) drawLevelClearBanner(ctx);
  else if (gameState.screen === GAME_STATES.PAUSED) drawPausedOverlay(ctx);
  else if (gameState.screen === GAME_STATES.WIN) drawEndScreen(ctx, gameState, true);
  else if (gameState.screen === GAME_STATES.LOSE) drawEndScreen(ctx, gameState, false);
}

function gameLoop(timestamp) {
  if (!engineState.lastTimestamp) engineState.lastTimestamp = timestamp;
  const rawDelta = (timestamp - engineState.lastTimestamp) / 1000;
  const dt = Math.min(rawDelta, MAX_DELTA_SECONDS);
  engineState.lastTimestamp = timestamp;

  update(dt);
  render();
  input.endFrame();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
