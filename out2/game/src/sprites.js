// Canvas primitive art: turkey, farmer, hazards and pickups. The playfield is
// logical 1280x720; all coordinates are logical pixels.
import { FIELD, PALETTE } from './config.js';
import { HAZARD_CLEAVER, HAZARD_CROW, HAZARD_FENCE, HAZARD_KNIFE, HAZARD_OVEN, HAZARD_PUMPKIN, HAZARD_SCARECROW } from './hazards.js';
import { PICKUP_CORN, PICKUP_FEATHER, PICKUP_WISHBONE } from './pickups.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

export function drawTurkey(ctx, player, time) {
  const x = player.x;
  const y = player.y;
  const w = player.width;
  const h = player.height;
  const cx = x + w / 2;
  const base = y + h;
  const flap = Math.sin(player.phase || time * 8) * (player.ruffle > 0 ? 0.7 : 1);
  const crouch = Math.max(0.55, h / 72);

  ctx.save();
  ctx.translate(cx, base);
  if (player.ruffle > 0) ctx.translate(Math.sin(time * 60) * 2, Math.cos(time * 70) * 1.5);
  ctx.scale(Math.min(w / 72, 1.9), Math.min(h / 72, 1.9));

  const tailColors = ['#b2462e', '#d06a34', '#f2b450', '#7f271f'];
  for (let i = 0; i < tailColors.length; i += 1) {
    const radius = 22 - i * 3.6;
    ellipse(ctx, -18, -11, radius, radius * (0.62 + i * 0.05), tailColors[i]);
  }

  if (!player.ducking) {
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, 22 * crouch);
    ctx.lineTo(-13, 32 * crouch);
    ctx.moveTo(12, 22 * crouch);
    ctx.lineTo(15, 32 * crouch);
    ctx.stroke();
  }

  ellipse(ctx, 0, 0, 24, 14 * crouch + 5, '#a6532b');
  ellipse(ctx, -4, 2, 18, 11 * crouch + 4, '#c26a35');
  ellipse(ctx, -4, 0, 13, 8 * crouch + 4, '#e08a45');

  ctx.save();
  ctx.translate(-1, 2);
  ctx.rotate(flap * 0.35);
  ellipse(ctx, -7, -5, 19, 9, '#7e2f20');
  ellipse(ctx, -10, -8, 15, 7, '#d06a34');
  ctx.restore();

  const neckX = 15;
  const headY = -18 * crouch - 10;
  ellipse(ctx, neckX, headY, 7, 8, PALETTE.cream);
  ctx.fillStyle = '#e06345';
  ctx.beginPath();
  ctx.moveTo(neckX + 4, headY - 13);
  ctx.lineTo(neckX + 13, headY - 9);
  ctx.lineTo(neckX + 3, headY - 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(neckX + 3, headY + 8, 3.6, 5.6, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, neckX + 4, headY - 4, 1.9, '#26130f');

  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const base = FIELD.groundY;
  const x = farmer.x;
  const bob = Math.sin(farmer.phase * 0.5) * 3;
  ctx.save();
  ctx.translate(x, base + bob);

  ctx.strokeStyle = '#2a110e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.lineTo(-26, -1);
  ctx.moveTo(20, -6);
  ctx.lineTo(24, -1);
  ctx.stroke();

  ctx.fillStyle = '#3a4f6a';
  ctx.beginPath();
  ctx.ellipse(0, -34, 31, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e3a4d';
  ctx.fillRect(-31, -58, 62, 10);
  ctx.fillStyle = '#c27a3c';
  ctx.beginPath();
  ctx.ellipse(0, -66, 25, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3b06a';
  ctx.fillRect(-24, -70, 48, 9);
  ctx.fillRect(-8, -94, 16, 5);
  ctx.fillStyle = '#f1d29a';
  circle(ctx, 0, -42, 15, '#e9c195');
  ctx.fillStyle = '#a86a32';
  ctx.fillRect(-7, -40, 14, 4);
  circle(ctx, 7, -47, 2.4, '#20120e');
  ctx.strokeStyle = '#8f5230';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-25, -20);
  ctx.lineTo(-44, -56);
  ctx.stroke();
  ctx.beginPath();
  ctx.fillStyle = '#caa06b';
  ctx.ellipse(-47, -58, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawNet(ctx, net, time) {
  ctx.save();
  ctx.translate(net.x, net.y);
  ctx.rotate(Math.sin(net.phase) * 0.1);
  ctx.strokeStyle = '#e7d7b5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 33, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(231, 215, 181, 0.55)';
  ctx.lineWidth = 1;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 18, -14);
    ctx.lineTo(i * 28, 14);
    ctx.moveTo(-18, i * 9);
    ctx.lineTo(18, i * 9);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHazard(ctx, h, time) {
  if (h.kind === HAZARD_PUMPKIN) {
    circle(ctx, h.x + h.w / 2, h.y + h.h / 2, h.w / 2 - 2, '#c96a25');
    ctx.fillStyle = '#e88935';
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 - 8, h.h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2ad4e';
    ctx.fillRect(h.x + h.w / 2 - 9, h.y + h.h / 2 - 3, 18, 6);
    ctx.fillStyle = '#7a3f21';
    ctx.fillRect(h.x + h.w / 2 - 4, h.y - 8, 8, 12);
  } else if (h.kind === HAZARD_FENCE) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(h.x - 4, h.y, 12, h.h);
    ctx.fillRect(h.x + h.w - 8, h.y, 12, h.h);
    ctx.fillRect(h.x, h.y + 20, h.w, 12);
    ctx.fillRect(h.x, h.y + 58, h.w, 12);
    ctx.fillStyle = '#7a4328';
    ctx.fillRect(h.x + 12, h.y + 8, h.w - 24, 8);
    ctx.fillRect(h.x + 12, h.y + 42, h.w - 24, 8);
  } else if (h.kind === HAZARD_CROW || h.kind === HAZARD_SCARECROW) {
    ctx.fillStyle = '#241515';
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    if (h.kind === HAZARD_CROW) {
      ctx.fillStyle = '#1c0d0c';
      ctx.beginPath();
      ctx.moveTo(h.x + 6, h.y + 10);
      ctx.lineTo(h.x - 10, h.y - 2);
      ctx.lineTo(h.x + 14, h.y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(h.x + h.w - 6, h.y + 10);
      ctx.lineTo(h.x + h.w + 10, h.y - 2);
      ctx.lineTo(h.x + h.w - 14, h.y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f1d29a';
      ctx.fillRect(h.x + h.w - 14, h.y + 4, 8, 4);
    } else {
      ctx.strokeStyle = '#8a5230';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(h.x + h.w / 2, h.y + h.h / 2);
      ctx.lineTo(h.x + h.w / 2 + (Math.sin(h.phase) > 0 ? 44 : -44), h.y + h.h / 2 - 28);
      ctx.stroke();
      ctx.fillStyle = '#c9a877';
      ctx.fillRect(h.x + h.w / 2 - 16, h.y + h.h / 2 - 4, 32, 8);
    }
  } else if (h.kind === HAZARD_OVEN) {
    const t = time || 0;
    const boxX = h.x - 12;
    const boxY = h.y + 8;
    const boxW = h.w + 24;
    const boxH = h.h - 8;
    ctx.save();
    ctx.fillStyle = '#1c1113';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.fillStyle = '#49302c';
    ctx.fillRect(boxX + 4, boxY + 6, boxW - 8, boxH - 16);
    ctx.fillStyle = '#6f5a55';
    ctx.fillRect(boxX, boxY, boxW, 10);
    ctx.fillStyle = '#2a1918';
    ctx.fillRect(h.x + 8, h.y + 22, h.w - 16, h.h - 34);

    const burn = 0.5 + 0.5 * Math.sin(t * 7 + h.phase * 2);
    const glow = ctx.createRadialGradient(h.x + h.w / 2, h.y + h.h - 12, 4, h.x + h.w / 2, h.y + h.h - 12, 56);
    glow.addColorStop(0, `rgba(255, ${170 + burn * 60 | 0}, 64, 0.95)`);
    glow.addColorStop(0.35, 'rgba(255, 118, 34, 0.72)');
    glow.addColorStop(1, 'rgba(255, 60, 18, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(h.x - 50, h.y + 30, h.w + 100, h.h);

    ctx.fillStyle = '#24100c';
    ctx.fillRect(h.x + 12, h.y + 42, h.w - 24, h.h - 62);
    ctx.fillStyle = '#ff7d2a';
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2, h.y + h.h - 14, 18, 11 + burn * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd076';
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2 - 4, h.y + h.h - 20, 9, 7 + burn * 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.16 + burn * 0.14;
    ctx.strokeStyle = '#ffd7a2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 3; i += 1) {
      const waveY = h.y - 14 - i * 12;
      ctx.moveTo(h.x - 15, waveY);
      ctx.quadraticCurveTo(h.x + h.w / 2, waveY + Math.sin(t * 18 + i * 2 + h.phase) * 13, h.x + h.w + 15, waveY);
    }
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#e5d9cf';
    ctx.fillRect(h.x + h.w - 4, h.y + 36, 8, 20);
    ctx.fillStyle = '#120b0b';
    ctx.fillRect(h.x + h.w - 2, h.y + 36, 3, 20);
    ctx.restore();
    if (h.burst) {
      ctx.fillStyle = 'rgba(255, 190, 80, 0.55)';
      ctx.beginPath();
      ctx.moveTo(h.x - 10, h.y + h.h);
      ctx.lineTo(h.x + h.w / 2, h.y - 15);
      ctx.lineTo(h.x + h.w + 10, h.y + h.h);
      ctx.closePath();
      ctx.fill();
    }
  } else if (h.kind === HAZARD_KNIFE) {
    ctx.save();
    const pivotX = h.x + h.w / 2;
    const pivotY = h.y - 8;
    const swing = Math.sin(h.phase) * 0.85;

    ctx.strokeStyle = '#3d211c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pivotX - 14, pivotY);
    ctx.lineTo(pivotX + 14, pivotY);
    ctx.stroke();
    ctx.strokeStyle = '#6c4538';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.translate(pivotX, pivotY);
    ctx.rotate(swing);
    ctx.fillStyle = PALETTE.handle;
    ctx.fillRect(-5, -4, 10, 24);
    ctx.fillStyle = '#e7b27a';
    ctx.fillRect(-2, 6, 4, 8);
    ctx.fillStyle = PALETTE.knife;
    ctx.fillRect(-8, 18, 16, 48);
    ctx.beginPath();
    ctx.moveTo(-8, 66);
    ctx.lineTo(8, 66);
    ctx.lineTo(0, 88);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-3, 22, 3, 40);
    ctx.restore();
  } else if (h.kind === HAZARD_CLEAVER) {
    ctx.fillStyle = PALETTE.knife;
    ctx.fillRect(h.x, h.y, h.w - 14, h.h);
    ctx.fillStyle = '#9da8b5';
    ctx.beginPath();
    ctx.moveTo(h.x + h.w - 14, h.y + 3);
    ctx.lineTo(h.x + h.w, h.y + h.h / 2);
    ctx.lineTo(h.x + h.w - 14, h.y + h.h - 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.handle;
    ctx.fillRect(h.x + h.w - 6, h.y, 8, h.h);
  }
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(p.phase) * 3;
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2 + bob;
  if (p.kind === PICKUP_CORN) {
    ctx.fillStyle = PALETTE.corn;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(p.phase * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cornDark;
    for (let i = -1; i <= 1; i += 1) ctx.fillRect(i * 8 - 1, -10, 2, 20);
    ctx.restore();
  } else if (p.kind === PICKUP_FEATHER) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.5);
    ctx.fillStyle = PALETTE.feather;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a9771f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 12);
    ctx.lineTo(cx - 3, cy + 1);
    ctx.lineTo(cx + 12, cy - 10);
    ctx.stroke();
  }
}
