// Heads-up display: score, distance, lives, stage, panic meter, feather/wishbone
// state, mute toggle and milestone toasts.
import { FEATHER_THRESHOLD, FIELD, FONT, MAX_LIVES, PALETTE } from './config.js';

function text(ctx, value, x, y, size, color, align = 'left', font = FONT, alpha = 1) {
  const key = `${size}|${font}`;
  if (!ctx.__fonts) ctx.__fonts = new Map();
  if (!ctx.__fonts.has(key)) ctx.__fonts.set(key, `${size}px ${font}`);
  ctx.font = ctx.__fonts.get(key);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(value, x, y);
  ctx.globalAlpha = 1;
}

function drawPanel(ctx, x, y, w, h, fill, edge) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function drawLife(ctx, x, y, light) {
  ctx.fillStyle = light ? '#b85332' : 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.ellipse(x + 15, y + 14, 15, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light ? PALETTE.cream : 'rgba(255,255,255,0.20)';
  ctx.fillRect(x + 22, y + 2, 8, 8);
  ctx.fillStyle = light ? PALETTE.wattle : 'rgba(255,255,255,0.20)';
  ctx.beginPath();
  ctx.ellipse(x + 27, y + 15, 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawHud(ctx, state, muted) {
  drawPanel(ctx, 22, 20, 262, 92, 'rgba(35,20,18,0.72)', 'rgba(217,147,89,0.55)');
  text(ctx, `SCORE ${state.score}`, 42, 34, 28, PALETTE.text);
  text(ctx, `DIST ${Math.floor(state.distance / 10)}m`, 42, 70, 21, PALETTE.muted);

  drawPanel(ctx, 360, 20, 560, 70, 'rgba(35,20,18,0.72)', 'rgba(217,147,89,0.55)');
  text(ctx, state.stage.name, FIELD.width / 2, 40, 29, PALETTE.text, 'center');

  drawPanel(ctx, FIELD.width - 320, 20, 298, 92, 'rgba(35,20,18,0.72)', 'rgba(217,147,89,0.55)');
  for (let i = 0; i < MAX_LIVES; i += 1) {
    drawLife(ctx, FIELD.width - 296 + i * 48, 34, i < state.lives);
  }
  const featherPart = state.feathers >= FEATHER_THRESHOLD && state.lives >= MAX_LIVES ? FEATHER_THRESHOLD : state.feathers;
  text(ctx, `FEATHERS ${featherPart}/${FEATHER_THRESHOLD}`, FIELD.width - 196, 66, 17, PALETTE.feather, 'center');

  drawPanel(ctx, 42, 128, 240, 40, 'rgba(35,20,18,0.72)', 'rgba(217,147,89,0.45)');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(52, 139, 166, 18);
  ctx.fillStyle = '#e0593f';
  ctx.fillRect(52, 139, Math.round(166 * state.panic.meter), 18);
  text(ctx, 'PANIC', 228, 140, 19, PALETTE.text, 'right');

  if (state.player.wishbone > 0) {
    drawPanel(ctx, 42, 178, 210, 46, 'rgba(255, 226, 178, 0.28)', 'rgba(244, 197, 98, 0.55)');
    text(ctx, 'WISHBONE SHIELD', 58, 190, 19, PALETTE.feather);
  }

  drawPanel(ctx, FIELD.width - 78, 128, 56, 40, 'rgba(35,20,18,0.72)', 'rgba(217,147,89,0.45)');
  text(ctx, muted ? 'M: OFF' : 'M: ON', FIELD.width - 50, 138, 17, PALETTE.muted, 'center');

  if (state.milestoneTime > 0) {
    const alpha = Math.min(1, state.milestoneTime / 0.5);
    text(ctx, state.milestoneText, FIELD.width / 2, 240, 46, PALETTE.text, 'center', FONT, alpha);
    text(ctx, 'KEEP RUNNING!', FIELD.width / 2, 300, 22, PALETTE.feather, 'center', FONT, alpha * 0.85);
  }
}
