import { CANVAS_WIDTH } from './constants.js';
import { ELEMENTS, ELEMENT_ORDER } from './elements.js';
import { drawElementEmblem } from './renderer.js';

export const HUD_RESTART_BTN = { x: CANVAS_WIDTH - 118, y: 14, w: 94, h: 36 };

export function isPointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

export function drawHud(ctx, gameState, player) {
  ctx.save();

  // Top HUD backdrop
  ctx.fillStyle = 'rgba(11, 16, 28, 0.9)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 64);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(CANVAS_WIDTH, 64);
  ctx.stroke();

  // Level & Objective
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 13px "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`LEVEL ${gameState.level}`, 22, 24);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '13px "Segoe UI", sans-serif';
  ctx.fillText(`Targets: ${gameState.levelTargetsCleared}/${gameState.levelTargetsRequired}`, 22, 46);

  // HP Bar
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.fillText('HP', 148, 24);
  for (let i = 0; i < player.maxHp; i++) {
    ctx.fillStyle = i < player.hp ? '#f43f5e' : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(148 + i * 20, 32, 16, 12, 3);
    ctx.fill();
  }

  // Element Switcher Pills (centered)
  const pillW = 86;
  const pillGap = 10;
  const totalW = ELEMENT_ORDER.length * pillW + (ELEMENT_ORDER.length - 1) * pillGap;
  const startX = (CANVAS_WIDTH - totalW) / 2 - 20;

  ELEMENT_ORDER.forEach((elId, idx) => {
    const cfg = ELEMENTS[elId];
    const x = startX + idx * (pillW + pillGap);
    const y = 14;
    const active = player.element === elId;

    ctx.fillStyle = active ? cfg.color + '33' : 'rgba(255, 255, 255, 0.04)';
    ctx.strokeStyle = active ? cfg.glow : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = active ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y, pillW, 36, 8);
    ctx.fill();
    ctx.stroke();

    drawElementEmblem(ctx, elId, x + 18, y + 18, 8);
    ctx.fillStyle = active ? '#ffffff' : '#94a3b8';
    ctx.font = active ? 'bold 12px "Segoe UI", sans-serif' : '12px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`[${cfg.keyHint}] ${cfg.name}`, x + 31, y + 22);
  });

  // Score & Combo
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 16px "Segoe UI", sans-serif';
  ctx.fillText(`SCORE ${gameState.score}`, CANVAS_WIDTH - 235, 27);
  ctx.fillStyle = gameState.combo > 1 ? '#4ade80' : '#94a3b8';
  ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.fillText(`COMBO x${Math.max(1, gameState.combo)}`, CANVAS_WIDTH - 235, 46);

  // Timer
  const secs = Math.ceil(gameState.timer);
  ctx.fillStyle = secs <= 15 ? '#f87171' : '#f8fafc';
  ctx.font = 'bold 20px "Segoe UI", sans-serif';
  ctx.fillText(`${secs}s`, CANVAS_WIDTH - 140, 39);

  // Restart Button
  ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(HUD_RESTART_BTN.x, HUD_RESTART_BTN.y, HUD_RESTART_BTN.w, HUD_RESTART_BTN.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RESTART [R]', HUD_RESTART_BTN.x + HUD_RESTART_BTN.w / 2, HUD_RESTART_BTN.y + 22);

  ctx.restore();
}
