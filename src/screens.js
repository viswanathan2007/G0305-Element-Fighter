import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import { drawElementEmblem } from './renderer.js';

export const TITLE_START_BTN = { x: CANVAS_WIDTH / 2 - 110, y: 405, w: 220, h: 48 };
export const END_RESTART_BTN = { x: CANVAS_WIDTH / 2 - 120, y: 375, w: 240, h: 48 };

export function drawTitleScreen(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 28, 0.92)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 44px "Segoe UI", sans-serif';
  ctx.fillText('ELEMENT FIGHTER', CANVAS_WIDTH / 2, 110);

  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 16px "Segoe UI", sans-serif';
  ctx.fillText('G0305 Core • Switch between Fire, Water, and Wind attacks', CANVAS_WIDTH / 2, 146);

  // Element Matchup Card
  const cardW = 620;
  const cardH = 148;
  const cardX = (CANVAS_WIDTH - cardW) / 2;
  const cardY = 178;
  ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px "Segoe UI", sans-serif';
  ctx.fillText('ELEMENTAL MATCHUP (2x SUPER EFFECTIVE)', CANVAS_WIDTH / 2, cardY + 26);

  const rows = [
    { atk: 'fire', def: 'wind', label: '[1] Fire  >  Wind' },
    { atk: 'water', def: 'fire', label: '[2] Water  >  Fire' },
    { atk: 'wind', def: 'water', label: '[3] Wind  >  Water' },
  ];
  rows.forEach((r, idx) => {
    const rx = cardX + 108 + idx * 202;
    const ry = cardY + 78;
    drawElementEmblem(ctx, r.atk, rx - 32, ry, 13);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 14px "Segoe UI", sans-serif';
    ctx.fillText('>', rx, ry + 5);
    drawElementEmblem(ctx, r.def, rx + 32, ry, 13);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.fillText(r.label, rx, ry + 40);
  });

  // Controls line
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px "Segoe UI", sans-serif';
  ctx.fillText('Move: WASD / Arrows   •   Switch: 1 / 2 / 3 or Q / E   •   Attack: Space / Click   •   Pause: P', CANVAS_WIDTH / 2, 366);

  // Start Button
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(TITLE_START_BTN.x, TITLE_START_BTN.y, TITLE_START_BTN.w, TITLE_START_BTN.h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Segoe UI", sans-serif';
  ctx.fillText('START GAME [ENTER]', CANVAS_WIDTH / 2, TITLE_START_BTN.y + 30);

  ctx.restore();
}

export function drawLevelClearBanner(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 28, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 38px "Segoe UI", sans-serif';
  ctx.fillText('LEVEL 1 COMPLETE!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 14);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px "Segoe UI", sans-serif';
  ctx.fillText('Preparing Level 2: Arena Hazard Patterns...', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 26);
  ctx.restore();
}

export function drawPausedOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 28, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 36px "Segoe UI", sans-serif';
  ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px "Segoe UI", sans-serif';
  ctx.fillText('Press P or Esc to resume  •  R to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 26);
  ctx.restore();
}

export function drawEndScreen(ctx, gameState, isWin) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 28, 0.88)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.textAlign = 'center';
  ctx.fillStyle = isWin ? '#4ade80' : '#f87171';
  ctx.font = 'bold 42px "Segoe UI", sans-serif';
  ctx.fillText(isWin ? 'VICTORY!' : 'DEFEAT', CANVAS_WIDTH / 2, 135);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px "Segoe UI", sans-serif';
  const subtitle = isWin
    ? 'You mastered Fire, Water, and Wind across both levels!'
    : gameState.loseReason || 'Better luck next run!';
  ctx.fillText(subtitle, CANVAS_WIDTH / 2, 175);

  // Stats card
  const cardW = 380;
  const cardH = 140;
  const cardX = (CANVAS_WIDTH - cardW) / 2;
  const cardY = 205;
  ctx.fillStyle = 'rgba(30, 41, 59, 0.82)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  ctx.fillText(`Final Score: ${gameState.score}`, CANVAS_WIDTH / 2, cardY + 42);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '15px "Segoe UI", sans-serif';
  ctx.fillText(`Max Combo: x${Math.max(1, gameState.maxCombo)}`, CANVAS_WIDTH / 2, cardY + 78);
  ctx.fillText(`Hits: ${gameState.hits}   •   Level Reached: ${gameState.level}`, CANVAS_WIDTH / 2, cardY + 108);

  // Restart Button
  ctx.fillStyle = '#2563eb';
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(END_RESTART_BTN.x, END_RESTART_BTN.y, END_RESTART_BTN.w, END_RESTART_BTN.h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px "Segoe UI", sans-serif';
  ctx.fillText('PLAY AGAIN [R]', CANVAS_WIDTH / 2, END_RESTART_BTN.y + 30);

  ctx.restore();
}
