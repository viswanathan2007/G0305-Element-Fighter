import { GAME_STATES, transitionTo } from './gameState.js';

export function registerHitScore(gameState, matchup) {
  gameState.hits += 1;
  if (matchup.isCounter) {
    gameState.combo += 1;
    gameState.maxCombo = Math.max(gameState.maxCombo, gameState.combo);
  } else if (matchup.isResisted) {
    gameState.combo = 0;
  }

  const multiplier = 1 + Math.min(gameState.combo, 10) * 0.25;
  const base = matchup.isCounter ? 40 : matchup.isResisted ? 10 : 20;
  const points = Math.round(base * multiplier);
  gameState.score += points;
  return points;
}

export function registerDefeatScore(gameState, matchup) {
  gameState.levelTargetsCleared += 1;
  const bonus = matchup.isCounter ? 120 : 75;
  const multiplier = 1 + Math.min(gameState.combo, 10) * 0.2;
  const points = Math.round(bonus * multiplier);
  gameState.score += points;
  return points;
}

export function registerHazardCounterScore(gameState) {
  gameState.combo += 1;
  gameState.maxCombo = Math.max(gameState.maxCombo, gameState.combo);
  const points = 90 + Math.min(gameState.combo, 10) * 15;
  gameState.score += points;
  return points;
}

export function registerPlayerDamage(gameState, player) {
  gameState.combo = 0;
  gameState.misses += 1;
  if (player.hp <= 0) {
    gameState.loseReason = 'You ran out of health!';
    transitionTo(gameState, GAME_STATES.LOSE);
    return true;
  }
  return false;
}

export function tickLevelTimer(gameState, dt) {
  gameState.timer = Math.max(0, gameState.timer - dt);
  if (gameState.timer <= 0) {
    gameState.loseReason = 'Time expired before clearing the arena!';
    transitionTo(gameState, GAME_STATES.LOSE);
    return true;
  }
  return false;
}
