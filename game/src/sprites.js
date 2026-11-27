import { FIELD, PALETTE } from './config.js';
import {
  HAZARD_CLEAVER,
  HAZARD_CROW,
  HAZARD_FENCE,
  HAZARD_KNIFE,
  HAZARD_OVEN,
  HAZARD_PUMPKIN,
  HAZARD_SCARECROW,
} from './hazards.js';
import { PICKUP_CORN, PICKUP_FEATHER, PICKUP_WISHBONE } from './pickups.js';

function roundedPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRound(ctx, x, y, w, h, r, fill) {
  roundedPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRound(ctx, x, y, w, h, r, stroke, width = 3) {
  roundedPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawTurkey(ctx, opts, time = 0) {
  const player = opts || {};
  const x = player.x ?? FIELD.width / 2;
  const w = player.width ?? 76;
  const h = player.height ?? 72;
  const y = player.y ?? FIELD.groundY - h;
  const phase = player.phase ?? Math.sin(x * 0.02) * 5;
  const t = time * 10;
  const bob = player.onGround ? Math.sin(t + phase) * 2 : 0;
  const wing = player.onGround ? Math.sin(t * 1.15 + phase) * 0.22 : Math.sin(t * 2.1 + phase) * 0.72;
  const blink = Math.sin(time * 0.9 + phase * 0.7) > 0.985;
  const stumble = player.stumble > 0;
  const bodyX = x + w * 0.42;
  const bodyY = y + h * 0.56 + bob;
  const bodyRadiusX = w * 0.34 + (stumble ? 3 : 0);
  const bodyRadiusY = h * 0.38 + (stumble ? 2 : 0);
  const neckX = x + w * 0.74;
  const neckY = y + h * 0.3 + bob;
  const headX = x + w * 0.88;
  const headY = y + h * 0.22 + bob;
  const ruffle = player.ruffle > 0;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const legSwing = Math.sin(t * 1.4 + phase) * 4;
  ctx.strokeStyle = PALETTE.wattle;
  ctx.lineWidth = Math.max(3, h * 0.07);
  ctx.beginPath();
  ctx.moveTo(bodyX - w * 0.1, y + h * 0.82 + bob);
  ctx.lineTo(bodyX - w * 0.16 + legSwing, y + h - 3);
  ctx.moveTo(bodyX + w * 0.06, y + h * 0.82 + bob);
  ctx.lineTo(bodyX + w * 0.13 - legSwing, y + h - 3);
  ctx.stroke();
  circle(ctx, bodyX - w * 0.16 + legSwing, y + h - 3, h * 0.1, PALETTE.wattle);
  circle(ctx, bodyX + w * 0.13 - legSwing, y + h - 3, h * 0.1, PALETTE.wattle);

  ctx.save();
  ctx.translate(bodyX - w * 0.28, bodyY - h * 0.08);
  for (let i = -3; i <= 3; i += 1) {
    const angle = -Math.PI * 0.52 + i * 0.18 + Math.sin(time * 3 + i) * 0.04;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.38, h * 0.2, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? PALETTE.tan : PALETTE.redDark;
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.ellipse(bodyX, bodyY, bodyRadiusX, bodyRadiusY, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(bodyX - w * 0.04, bodyY - h * 0.04, bodyRadiusX * 0.82, bodyRadiusY * 0.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.tan;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(bodyX + w * 0.12, bodyY + h * 0.14, bodyRadiusX * 0.5, bodyRadiusY * 0.52, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.creamShadow;
  ctx.fill();
  if (ruffle) {
    ctx.fillStyle = PALETTE.feather;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.ellipse(bodyX + w * 0.1 + i * 4, bodyY - h * 0.24 + Math.sin(time * 30 + i) * 2, 5, 3, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(bodyX + w * 0.02, bodyY - h * 0.06);
  ctx.rotate(-0.3 + wing);
  ctx.beginPath();
  ctx.ellipse(-w * 0.04, -h * 0.06, w * 0.2, h * 0.28, -0.12, 0, Math.PI * 2);
  ctx.fillStyle = ruffle ? PALETTE.feather : PALETTE.red;
  ctx.fill();
  ctx.strokeStyle = PALETTE.redDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.01, -h * 0.12 + i * h * 0.08);
    ctx.lineTo(-w * 0.24, -h * 0.2 + i * h * 0.12);
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = PALETTE.tan;
  ctx.lineWidth = w * 0.08;
  ctx.beginPath();
  ctx.moveTo(bodyX + w * 0.16, bodyY - h * 0.1);
  ctx.quadraticCurveTo(neckX, bodyY - h * 0.34, headX, headY);
  ctx.lineWidth = w * 0.12;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(headX, headY, h * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(headX - 2, headY - 3, h * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.tan;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(headX - 4, headY - h * 0.12);
  ctx.quadraticCurveTo(headX + 8, headY - h * 0.48, headX + 2, headY - h * 0.52);
  ctx.lineWidth = 6;
  ctx.strokeStyle = PALETTE.wattle;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(headX - 5, headY - 6);
  ctx.quadraticCurveTo(headX, headY + 18, headX - 3, headY + 8);
  ctx.lineWidth = 5;
  ctx.strokeStyle = PALETTE.wattle;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(headX + h * 0.12, headY - 3);
  ctx.quadraticCurveTo(headX + h * 0.28, headY + 2, headX + h * 0.1, headY + 9);
  ctx.closePath();
  ctx.fillStyle = PALETTE.corn;
  ctx.fill();
  ctx.strokeStyle = PALETTE.cornDark;
  ctx.lineWidth = 1;
  ctx.stroke();

  if (blink) {
    ctx.strokeStyle = PALETTE.backdrop;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(headX + h * 0.04, headY - 6);
    ctx.lineTo(headX + h * 0.14, headY - 6);
    ctx.stroke();
  } else {
    circle(ctx, headX + h * 0.08, headY - 6, h * 0.04, PALETTE.backdrop);
    circle(ctx, headX + h * 0.1, headY - 7, h * 0.015, PALETTE.text);
  }

  ctx.restore();
}

export function drawFarmer(ctx, farmer, time = 0) {
  const x = farmer.x;
  const y = farmer.y ?? FIELD.groundY - 110;
  const h = FIELD.groundY - y;
  const t = time * 5;
  const bob = Math.sin(t + farmer.phase) * 3;
  const raised = farmer.net && farmer.net.active;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = PALETTE.panel;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + h * 0.5 + bob);
  ctx.lineTo(x - 4, FIELD.groundY - 6);
  ctx.moveTo(x + 26, y + h * 0.5 + bob);
  ctx.lineTo(x + 30, FIELD.groundY - 6);
  ctx.stroke();
  fillRound(ctx, x - 14, FIELD.groundY - 8, 22, 8, 4, PALETTE.backdrop);
  fillRound(ctx, x + 20, FIELD.groundY - 8, 22, 8, 4, PALETTE.backdrop);

  fillRound(ctx, x - 11, y + h * 0.18 + bob, 60, h * 0.5, 13, PALETTE.cream);
  strokeRound(ctx, x - 11, y + h * 0.18 + bob, 60, h * 0.5, 13, PALETTE.creamShadow, 3);
  fillRound(ctx, x - 8, y + h * 0.4 + bob, 12, h * 0.34, 5, PALETTE.tan);
  fillRound(ctx, x + 38, y + h * 0.4 + bob, 12, h * 0.34, 5, PALETTE.tan);

  ctx.strokeStyle = PALETTE.panel;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h * 0.2 + bob);
  ctx.lineTo(x + 14, y + h * 0.48 + bob);
  ctx.moveTo(x + 34, y + h * 0.2 + bob);
  ctx.lineTo(x + 28, y + h * 0.48 + bob);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + 18, y + h * 0.12 + bob, 18, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.wood;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 18, y + h * 0.1 + bob, 12, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fill();
  circle(ctx, x + 13, y + h * 0.08 + bob, 2, PALETTE.text);
  circle(ctx, x + 23, y + h * 0.08 + bob, 2, PALETTE.text);

  ctx.beginPath();
  ctx.ellipse(x + 18, y + h * 0.03 + bob, 28, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.feather;
  ctx.fill();
  strokeRound(ctx, x + 4, y - h * 0.11 + bob, 28, 15, 5, PALETTE.cornDark, 3);

  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 12;
  ctx.beginPath();
  if (raised) {
    const shoulder = { x: x + 12, y: y + h * 0.28 + bob };
    const hand = { x: x - 16, y: y + h * 0.02 + bob };
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.quadraticCurveTo(x - 2, y + h * 0.05 + bob, hand.x, hand.y - 6);
    ctx.stroke();
    circle(ctx, hand.x - 2, hand.y - 7, 7, PALETTE.wood);
  } else {
    ctx.moveTo(x + 12, y + h * 0.28 + bob);
    ctx.lineTo(x - 4, y + h * 0.5 + bob);
    ctx.moveTo(x + 38, y + h * 0.28 + bob);
    ctx.lineTo(x + 52, y + h * 0.46 + bob);
    ctx.stroke();
    circle(ctx, x - 7, y + h * 0.52 + bob, 7, PALETTE.wood);
    circle(ctx, x + 53, y + h * 0.48 + bob, 7, PALETTE.wood);
  }

  ctx.restore();
}

export function drawPumpkin(ctx, x = 0, y = 0, w = 50, h = 40, time = 0) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const pulse = 1 + Math.sin(time * 3) * 0.02;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d9662a';
  ctx.fill();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * w * 0.14, 0, w * 0.16, h * 0.5, i * 0.08, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.redDark;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.05, h * 0.22, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fill();
  ctx.strokeStyle = PALETTE.backdrop;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-w * 0.03, -h * 0.16);
  ctx.quadraticCurveTo(w * 0.12, -h * 0.28, w * 0.04, -h * 0.42);
  ctx.stroke();
  ctx.restore();
}

export function drawCorn(ctx, x = 0, y = 0, w = 40, h = 26, phase = 0) {
  const cx = x + w / 2;
  const cy = y + h / 2 + Math.sin(phase) * 2;
  ctx.save();
  ctx.translate(cx, cy);
  fillRound(ctx, -w * 0.3, -h * 0.28, w * 0.72, h * 0.8, h * 0.25, PALETTE.cornDark);
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.32, h * 0.38, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.corn;
  ctx.fill();
  ctx.strokeStyle = PALETTE.cornDark;
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.2, i * h * 0.1);
    ctx.lineTo(w * 0.2, i * h * 0.1);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFeather(ctx, x = 0, y = 0, size = 22, color = PALETTE.feather, angle = -0.4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-size, size * 0.28);
  ctx.lineTo(size * 0.85, -size * 0.5);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.creamShadow;
  ctx.lineWidth = 3;
  for (let k = -3; k <= 3; k += 1) {
    ctx.beginPath();
    ctx.moveTo(-size * 0.15, -size * 0.1 + k * size * 0.16);
    ctx.lineTo(-size * (0.72 + Math.abs(k) * 0.12), -size * 0.3 + k * size * 0.24);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWishbone(ctx, x = 0, y = 0, size = 24, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(phase) * 0.18);
  ctx.strokeStyle = PALETTE.cream;
  ctx.fillStyle = PALETTE.cream;
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-size, size * 0.3);
  ctx.quadraticCurveTo(-size * 0.15, size * 0.5, 0, 0);
  ctx.quadraticCurveTo(size * 0.15, size * 0.5, size, size * 0.3);
  ctx.stroke();
  circle(ctx, -size, size * 0.3, 5, PALETTE.cream);
  circle(ctx, size, size * 0.3, 5, PALETTE.cream);
  circle(ctx, 0, 0, 5, PALETTE.cream);
  ctx.restore();
}

export function drawKnife(ctx, x = 0, y = 0, angle = 0, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const glow = 0.5 + Math.sin(time * 7) * 0.2;
  ctx.fillStyle = `rgba(255, 246, 214, ${glow})`;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(38, -8);
  ctx.quadraticCurveTo(48, 0, 38, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.knife;
  ctx.lineWidth = 2;
  ctx.stroke();
  fillRound(ctx, -20, -7, 12, 14, 4, PALETTE.handle);
  ctx.restore();
}

export function drawOven(ctx, x = 0, y = 0, w = 86, h = 74, time = 0) {
  const bx = x + w * 0.08;
  const by = y + h * 0.06;
  const bw = w * 0.84;
  const bh = h * 0.88;
  const glow = (Math.sin(time * 4) * 0.5 + 0.5) * 0.5 + 0.5;
  ctx.save();
  fillRound(ctx, bx, by, bw, bh, 9, PALETTE.wood);
  strokeRound(ctx, bx, by, bw, bh, 9, PALETTE.woodDark, 4);
  const doorX = bx + bw * 0.11;
  const doorY = by + bh * 0.11;
  const doorW = bw * 0.78;
  const doorH = bh * 0.78;
  fillRound(ctx, doorX, doorY, doorW, doorH, 6, PALETTE.backdrop);
  const windowX = doorX + doorW * 0.12;
  const windowY = doorY + doorH * 0.14;
  const windowW = doorW * 0.76;
  const windowH = doorH * 0.66;
  const ovenGlow = `rgba(255, 112, 42, ${glow})`;
  fillRound(ctx, windowX, windowY, windowW, windowH, 4, ovenGlow);
  strokeRound(ctx, windowX, windowY, windowW, windowH, 4, PALETTE.panelEdge, 3);
  circle(ctx, x + w * 0.86, by + bh * 0.42, h * 0.045, PALETTE.corn);
  ctx.restore();
}

export function drawNet(ctx, net, time = 0) {
  ctx.save();
  ctx.translate(net.x, net.y);
  ctx.rotate(Math.sin(net.phase ?? time * 4) * 0.1);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.quadraticCurveTo(0, -38, 28, 0);
  ctx.quadraticCurveTo(0, 42, -28, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(208, 168, 111, 0.85)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-26 + i * 8, -6);
    ctx.quadraticCurveTo(i * 3 - 10, i * 7 - 12, -26 + i * 8, i * 6 - 9);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time = 0) {
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  if (p.kind === PICKUP_CORN) drawCorn(ctx, p.x, p.y, p.w, p.h, p.phase);
  else if (p.kind === PICKUP_FEATHER) drawFeather(ctx, cx, cy + Math.sin(p.phase) * 2, Math.max(12, p.w * 0.55), PALETTE.feather, -0.55);
  else if (p.kind === PICKUP_WISHBONE) drawWishbone(ctx, cx, cy, Math.max(16, p.w * 0.6), p.phase);
}

function drawCrow(ctx, h, time) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2 + Math.sin(h.phase) * h.swoop;
  const flap = Math.sin(time * 14 + h.phase) * 0.6;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(flap * 0.2);
  ctx.fillStyle = PALETTE.backdrop;
  ctx.beginPath();
  ctx.ellipse(0, 0, h.w * 0.5, h.h * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-h.w * 0.3, -3);
  ctx.lineTo(-h.w * 0.7, -h.h * 0.2 - flap * 12);
  ctx.lineTo(-h.w * 0.05, -h.h * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(h.w * 0.3, -3);
  ctx.lineTo(h.w * 0.7, -h.h * 0.2 + flap * 12);
  ctx.lineTo(h.w * 0.05, -h.h * 0.05);
  ctx.closePath();
  ctx.fill();
  circle(ctx, h.w * 0.42, -h.h * 0.15, 3, PALETTE.wattle);
  ctx.restore();
}

function drawFence(ctx, h) {
  ctx.save();
  fillRound(ctx, h.x, h.y + h.h * 0.45, h.w, h.h * 0.16, 4, PALETTE.wood);
  fillRound(ctx, h.x, h.y + h.h * 0.72, h.w, h.h * 0.16, 4, PALETTE.wood);
  fillRound(ctx, h.x + h.w * 0.05, h.y, h.w * 0.14, h.h, 3, PALETTE.woodDark);
  fillRound(ctx, h.x + h.w * 0.79, h.y, h.w * 0.14, h.h, 3, PALETTE.woodDark);
  ctx.restore();
}

function drawScarecrow(ctx, h, time) {
  const x = h.x + h.w / 2;
  ctx.save();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x, h.y + h.h);
  ctx.lineTo(x, h.y + h.h * 0.3);
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x - h.w * 0.38, h.y + h.h * 0.46);
  ctx.lineTo(x + h.w * 0.38, h.y + h.h * 0.46);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, h.y + h.h * 0.22, h.w * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.corn;
  ctx.fill();
  ctx.strokeStyle = PALETTE.redDark;
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 3 + i * 6, h.y + h.h * 0.18);
    ctx.lineTo(x - 7 + i * 8, h.y + h.h * 0.1);
    ctx.stroke();
  }
  fillRound(ctx, x - h.w * 0.4, h.y + h.h * 0.45, h.w * 0.8, h.h * 0.3, 7, PALETTE.panel);
  ctx.restore();
}

export function drawHazard(ctx, h, time = 0) {
  if (h.kind === HAZARD_PUMPKIN) {
    drawPumpkin(ctx, h.x, h.y, h.w, h.h, time + (h.phase ?? 0));
  } else if (h.kind === HAZARD_FENCE) {
    drawFence(ctx, h);
  } else if (h.kind === HAZARD_CROW) {
    drawCrow(ctx, h, time);
  } else if (h.kind === HAZARD_SCARECROW) {
    drawScarecrow(ctx, h, time);
  } else if (h.kind === HAZARD_KNIFE) {
    drawKnife(ctx, h.x + h.w / 2, h.y + h.h / 2, h.rot ?? -0.6, time + (h.phase ?? 0));
  } else if (h.kind === HAZARD_CLEAVER) {
    drawKnife(ctx, h.x + h.w / 2, h.y + h.h / 2, h.rot ?? 0, time + (h.phase ?? 0));
  } else if (h.kind === HAZARD_OVEN) {
    drawOven(ctx, h.x, h.y, h.w, h.h, time + (h.phase ?? 0));
  } else {
    fillRound(ctx, h.x, h.y, h.w, h.h, 8, PALETTE.redDark);
  }
}
