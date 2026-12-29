import { ARENA_BOUNDS, CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import { ELEMENTS, cycleElement } from './elements.js';

export function createPlayer() {
  return {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2 + 40,
    radius: 18,
    speed: 270,
    hp: 5,
    maxHp: 5,
    element: 'fire',
    aimAngle: -Math.PI / 2,
    attackCooldown: 0,
    invulnTimer: 0,
    switchPulse: 0,
    animTime: 0,
    moving: false,
  };
}

export function resetPlayer(player) {
  player.x = CANVAS_WIDTH / 2;
  player.y = CANVAS_HEIGHT / 2 + 40;
  player.hp = player.maxHp;
  player.element = 'fire';
  player.aimAngle = -Math.PI / 2;
  player.attackCooldown = 0;
  player.invulnTimer = 0;
  player.switchPulse = 0;
  player.animTime = 0;
  player.moving = false;
}

export function updatePlayer(player, input, dt, onSwitch) {
  player.animTime += dt;
  if (player.attackCooldown > 0) player.attackCooldown = Math.max(0, player.attackCooldown - dt);
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  if (player.switchPulse > 0) player.switchPulse = Math.max(0, player.switchPulse - dt * 3);

  // Element switching: 1/2/3 or Q/E
  let nextElement = null;
  if (input.wasPressed('Digit1')) nextElement = 'fire';
  else if (input.wasPressed('Digit2')) nextElement = 'water';
  else if (input.wasPressed('Digit3')) nextElement = 'wind';
  else if (input.wasPressed('KeyQ')) nextElement = cycleElement(player.element, -1);
  else if (input.wasPressed('KeyE')) nextElement = cycleElement(player.element, 1);

  if (nextElement && nextElement !== player.element) {
    player.element = nextElement;
    player.switchPulse = 1;
    if (onSwitch) onSwitch(nextElement);
  }

  // Movement
  const { dx, dy } = input.getMoveVector();
  player.moving = dx !== 0 || dy !== 0;
  player.x += dx * player.speed * dt;
  player.y += dy * player.speed * dt;

  // Clamp to arena
  const pad = player.radius + 6;
  player.x = Math.max(ARENA_BOUNDS.left + pad, Math.min(ARENA_BOUNDS.right - pad, player.x));
  player.y = Math.max(ARENA_BOUNDS.top + pad, Math.min(ARENA_BOUNDS.bottom - pad, player.y));

  // Aim towards pointer
  const adx = input.pointer.x - player.x;
  const ady = input.pointer.y - player.y;
  if (adx * adx + ady * ady > 9) {
    player.aimAngle = Math.atan2(ady, adx);
  }
}

export function damagePlayer(player, amount = 1) {
  if (player.invulnTimer > 0) return false;
  player.hp = Math.max(0, player.hp - amount);
  player.invulnTimer = 1.05;
  return true;
}

export function getActiveElementConfig(player) {
  return ELEMENTS[player.element];
}
