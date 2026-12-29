export function createVfxState() {
  return {
    particles: [],
    texts: [],
    shakeTime: 0,
    shakeMagnitude: 0,
  };
}

export function triggerShake(vfx, magnitude = 5, duration = 0.16) {
  vfx.shakeMagnitude = Math.max(vfx.shakeMagnitude, magnitude);
  vfx.shakeTime = Math.max(vfx.shakeTime, duration);
}

export function spawnBurst(vfx, x, y, color, count = 10, speed = 150) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const spd = speed * (0.45 + Math.random() * 0.75);
    vfx.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      radius: 2.5 + Math.random() * 3,
      color,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
    });
  }
}

export function spawnFloatingText(vfx, x, y, text, color = '#ffffff') {
  vfx.texts.push({
    x,
    y,
    vy: -42,
    text,
    color,
    life: 0.75,
    maxLife: 0.75,
  });
}

export function updateVfx(vfx, dt) {
  if (vfx.shakeTime > 0) {
    vfx.shakeTime = Math.max(0, vfx.shakeTime - dt);
    if (vfx.shakeTime === 0) vfx.shakeMagnitude = 0;
  }

  for (let i = vfx.particles.length - 1; i >= 0; i--) {
    const p = vfx.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) vfx.particles.splice(i, 1);
  }

  for (let i = vfx.texts.length - 1; i >= 0; i--) {
    const t = vfx.texts[i];
    t.y += t.vy * dt;
    t.life -= dt;
    if (t.life <= 0) vfx.texts.splice(i, 1);
  }
}

export function applyShakeTransform(ctx, vfx) {
  if (vfx.shakeTime <= 0) return;
  const dx = (Math.random() * 2 - 1) * vfx.shakeMagnitude;
  const dy = (Math.random() * 2 - 1) * vfx.shakeMagnitude;
  ctx.translate(dx, dy);
}

export function drawVfx(ctx, vfx) {
  for (const p of vfx.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.font = 'bold 14px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  for (const t of vfx.texts) {
    ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
    ctx.fillStyle = '#090d16';
    ctx.fillText(t.text, t.x + 1, t.y + 1);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.restore();
}
