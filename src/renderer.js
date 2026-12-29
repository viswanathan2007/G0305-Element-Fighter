import { ELEMENTS } from './elements.js';

export function drawElementEmblem(ctx, elementId, x, y, size) {
  const cfg = ELEMENTS[elementId];
  if (!cfg) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = cfg.color;
  ctx.strokeStyle = cfg.glow;
  ctx.lineWidth = 1.5;

  if (elementId === 'fire') {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.9, -size * 0.1, size * 0.55, size * 0.75);
    ctx.quadraticCurveTo(0, size * 1.05, -size * 0.55, size * 0.75);
    ctx.quadraticCurveTo(-size * 0.9, -size * 0.1, 0, -size);
    ctx.fill();
    ctx.stroke();
  } else if (elementId === 'water') {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.85, -size * 0.1, size * 0.75, size * 0.85, 0, size * 0.9);
    ctx.bezierCurveTo(-size * 0.75, size * 0.85, -size * 0.85, -size * 0.1, 0, -size);
    ctx.fill();
    ctx.stroke();
  } else {
    // Wind spiral / crescent
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.75, Math.PI * 0.15, Math.PI * 1.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(size * 0.15, -size * 0.1, size * 0.42, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPlayerSprite(ctx, player) {
  const cfg = ELEMENTS[player.element];
  const blink = player.invulnTimer > 0 && Math.floor(player.invulnTimer * 18) % 2 === 0;
  if (blink) return;

  const bob = player.moving ? Math.sin(player.animTime * 14) * 2.5 : Math.sin(player.animTime * 3) * 1.2;

  ctx.save();
  ctx.translate(player.x, player.y + bob);

  // Switch pulse ring
  if (player.switchPulse > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, player.radius + (1 - player.switchPulse) * 24, 0, Math.PI * 2);
    ctx.strokeStyle = cfg.glow;
    ctx.globalAlpha = player.switchPulse * 0.85;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Elemental aura
  const auraGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, player.radius + 14);
  auraGrad.addColorStop(0, cfg.glow + '55');
  auraGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, player.radius + 14, 0, Math.PI * 2);
  ctx.fill();

  // Body & cape
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = cfg.color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner core emblem
  drawElementEmblem(ctx, player.element, 0, 0, 9);

  // Aiming gauntlet / pointer
  const gx = Math.cos(player.aimAngle) * (player.radius + 6);
  const gy = Math.sin(player.aimAngle) * (player.radius + 6);
  ctx.fillStyle = cfg.glow;
  ctx.beginPath();
  ctx.arc(gx, gy, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawProjectileSprite(ctx, p) {
  const cfg = ELEMENTS[p.element];
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);

  if (p.element === 'fire') {
    ctx.fillStyle = cfg.glow;
    ctx.beginPath();
    ctx.ellipse(-6, 0, p.radius * 1.4, p.radius * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cfg.color;
    ctx.beginPath();
    ctx.arc(2, 0, p.radius * 0.85, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.element === 'water') {
    ctx.fillStyle = cfg.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(3, -2, p.radius * 0.32, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Wind crescent
    ctx.strokeStyle = cfg.glow;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-4, 0, p.radius * 1.25, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
  }

  ctx.restore();
}
