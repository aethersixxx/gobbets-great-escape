// Title screen art: big logotype, an idle animated turkey and the best score.
import { FIELD, FONT, PALETTE } from './config.js';
import { drawTurkey } from './sprites.js';

function text(ctx, value, x, y, size, color, align = 'center', shadow = true) {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  if (shadow) {
    ctx.fillStyle = 'rgba(31,15,15,0.85)';
    ctx.fillText(value, x + 5, y + 6);
  }
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

export function drawTitle(ctx, state, best, now) {
  ctx.fillStyle = 'rgba(43,23,22,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  const leafColors = ['#c4522e', '#e8a03c', '#8c2f22', '#f2c76a'];
  for (let i = 0; i < 24; i += 1) {
    const t = (i * 0.618033988749895 + now * 0.05) % 1;
    const x = (i * 173) % FIELD.width;
    const y = 40 + ((i * 89) % 440);
    ctx.save();
    ctx.translate(x + Math.sin(t * 6) * 8, y + t * 160);
    ctx.rotate(i * 2.3 + now * 0.3);
    ctx.fillStyle = leafColors[i % leafColors.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  text(ctx, "GOBBET'S", FIELD.width / 2, 74, 72, PALETTE.feather);
  text(ctx, 'GREAT ESCAPE', FIELD.width / 2, 140, 60, PALETTE.text);

  const gobbet = {
    x: FIELD.width / 2 - 92,
    y: 300,
    width: 184,
    height: 150,
    ducking: false,
    phase: now * 2.2,
    ruffle: 0,
  };
  drawTurkey(ctx, gobbet, now);

  text(ctx, 'PRESS ANY KEY TO RUN', FIELD.width / 2, 560, 34, PALETTE.feather);
  const bestText = best > 0 ? `BEST SCORE  ${best}` : 'NO BEST SCORE YET';
  text(ctx, bestText, FIELD.width / 2, 604, 22, PALETTE.muted, 'center', false);
  text(ctx, 'ARROWS / A D RUN AND DUCK', 26, 686, 17, PALETTE.muted, 'left', false);
  text(ctx, 'SPACE / W JUMP  ·  M MUTE', FIELD.width - 26, 686, 17, PALETTE.muted, 'right', false);
}
