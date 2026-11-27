// End-screen overlays for being caught by the farmer and for escaping over the
// horizon. Both show final score, distance and best.
import { FIELD, FONT, PALETTE } from './config.js';
import { drawFarmer, drawNet, drawTurkey } from './sprites.js';

function text(ctx, value, x, y, size, color, align = 'center', alpha = 1) {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillText(value, x, y);
  ctx.globalAlpha = 1;
}

function panel(ctx) {
  ctx.fillStyle = 'rgba(28,14,15,0.58)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(42, 26, 23, 0.72)';
  ctx.fillRect(300, 104, 680, 496);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 5;
  ctx.strokeRect(314, 118, 652, 468);
}

function drawCaughtScene(ctx, now) {
  const farmer = { x: 420, phase: now * 3.2 };
  drawFarmer(ctx, farmer, now);
  const net = { x: farmer.x - 28, y: FIELD.groundY - 56, phase: now * 4.5 };
  drawNet(ctx, net, now);
  const turkey = {
    x: 690,
    y: FIELD.groundY - 84,
    width: 96,
    height: 84,
    ducking: false,
    phase: now * 0.6,
    ruffle: 1,
  };
  drawTurkey(ctx, turkey, now);
}

function stats(ctx, state, best) {
  text(ctx, `SCORE  ${state.score}`, FIELD.width / 2, 252, 38, PALETTE.text);
  text(ctx, `DISTANCE  ${Math.floor(state.distance / 10)}m`, FIELD.width / 2, 306, 28, PALETTE.muted);
  text(ctx, `BEST  ${best}`, FIELD.width / 2, 352, 28, PALETTE.feather);
  text(ctx, 'PRESS R TO RUN AGAIN', FIELD.width / 2, 545, 30, PALETTE.text);
}

export function drawEnd(ctx, state, best, caught, now) {
  if (caught) drawCaughtScene(ctx, now);
  panel(ctx);
  if (caught) {
    text(ctx, 'CAUGHT!', FIELD.width / 2, 136, 66, PALETTE.red);
    text(ctx, 'THE FARMER GOT GOBBET', FIELD.width / 2, 198, 24, PALETTE.muted);
  } else {
    ctx.fillStyle = PALETTE.feather;
    ctx.beginPath();
    ctx.arc(920, 150, 52, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'ESCAPED!', FIELD.width / 2, 136, 66, PALETTE.feather);
    const turkey = {
      x: 500,
      y: 82,
      width: 124,
      height: 92,
      ducking: false,
      phase: now * 8,
      ruffle: 0,
    };
    drawTurkey(ctx, turkey, now);
    text(ctx, 'FREE OVER THE AUTUMN HORIZON', FIELD.width / 2, 198, 24, PALETTE.muted);
  }
  stats(ctx, state, best);
}
