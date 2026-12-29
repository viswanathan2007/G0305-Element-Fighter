import { ARENA_BOUNDS } from './constants.js';
import { ELEMENTS } from './elements.js';

export function spawnElementalAttack(projectiles, player) {
  const cfg = ELEMENTS[player.element];
  if (!cfg || player.attackCooldown > 0) return false;

  player.attackCooldown = cfg.cooldown;
  const muzzleX = player.x + Math.cos(player.aimAngle) * (player.radius + 8);
  const muzzleY = player.y + Math.sin(player.aimAngle) * (player.radius + 8);

  if (player.element === 'water') {
    // Twin-stream water surge
    const spread = 0.11;
    for (const offset of [-spread, spread]) {
      const angle = player.aimAngle + offset;
      projectiles.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(angle) * cfg.projectileSpeed,
        vy: Math.sin(angle) * cfg.projectileSpeed,
        angle,
        element: 'water',
        radius: cfg.radius,
        damage: 16,
        life: 1.4,
        age: 0,
      });
    }
  } else if (player.element === 'wind') {
    // High-speed wind slash
    projectiles.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(player.aimAngle) * cfg.projectileSpeed,
      vy: Math.sin(player.aimAngle) * cfg.projectileSpeed,
      angle: player.aimAngle,
      element: 'wind',
      radius: cfg.radius,
      damage: 22,
      life: 1.1,
      age: 0,
    });
  } else {
    // Fireball
    projectiles.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(player.aimAngle) * cfg.projectileSpeed,
      vy: Math.sin(player.aimAngle) * cfg.projectileSpeed,
      angle: player.aimAngle,
      element: 'fire',
      radius: cfg.radius,
      damage: 26,
      life: 1.3,
      age: 0,
    });
  }

  return true;
}

export function updateProjectiles(projectiles, dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.age += dt;
    p.life -= dt;

    const outOfBounds =
      p.x < ARENA_BOUNDS.left - 16 ||
      p.x > ARENA_BOUNDS.right + 16 ||
      p.y < ARENA_BOUNDS.top - 16 ||
      p.y > ARENA_BOUNDS.bottom + 16;

    if (p.life <= 0 || outOfBounds) {
      projectiles.splice(i, 1);
    }
  }
}
