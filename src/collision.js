import { getElementMatchup } from './elements.js';
import { damagePlayer } from './player.js';

export function circlesOverlap(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const r = a.radius + b.radius;
  return dx * dx + dy * dy <= r * r;
}

export function resolveProjectileEnemyCollisions(projectiles, enemies, callbacks = {}) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    let consumed = false;

    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (!circlesOverlap(p, e)) continue;

      const matchup = getElementMatchup(p.element, e.element);
      const damage = Math.round(p.damage * matchup.multiplier);
      e.hp -= damage;
      e.hitFlash = 1;
      consumed = true;

      if (callbacks.onHit) {
        callbacks.onHit({ projectile: p, enemy: e, damage, matchup });
      }

      if (e.hp <= 0) {
        enemies.splice(j, 1);
        if (callbacks.onDefeat) {
          callbacks.onDefeat({ enemy: e, matchup });
        }
      }
      break;
    }

    if (consumed) {
      projectiles.splice(i, 1);
    }
  }
}

export function resolvePlayerEnemyCollisions(player, enemies, callbacks = {}) {
  for (const e of enemies) {
    if (!circlesOverlap(player, e)) continue;

    if (damagePlayer(player, 1)) {
      // Gentle knockback away from player
      const dx = e.x - player.x;
      const dy = e.y - player.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.x += (dx / dist) * 32;
      e.y += (dy / dist) * 32;

      if (callbacks.onPlayerHurt) {
        callbacks.onPlayerHurt({ source: e });
      }
    }
  }
}
