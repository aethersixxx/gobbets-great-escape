import { FIELD, PALETTE } from './config.js';
import { createRandom } from './random.js';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function wrap(value, span) {
  return ((value % span) + span) % span;
}

function gradient(ctx, x, y, w, h, from, to) {
  const paint = ctx.createLinearGradient(x, y, x + w, y);
  paint.addColorStop(0, from);
  paint.addColorStop(1, to);
  ctx.fillStyle = paint;
  ctx.fillRect(x, y, w, h);
}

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

function sun(ctx, x, y, radius, color) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + radius * 0.2, y - radius * 0.24, radius * 0.84, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,246,214,0.35)';
  ctx.fill();
  ctx.restore();
}

function hill(ctx, baseY, amplitude, color) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.quadraticCurveTo(FIELD.width * 0.22, baseY - amplitude, FIELD.width * 0.5, baseY - amplitude * 0.42);
  ctx.quadraticCurveTo(FIELD.width * 0.78, baseY + amplitude * 0.12, FIELD.width, baseY - amplitude * 0.28);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function drawFarmyard(ctx, camera = 0, rng = createRandom(1)) {
  const groundTop = FIELD.groundY - 38;
  const barnX = (distance) => wrap(distance, FIELD.width + 520) - 260;

  // Far hills.
  hill(ctx, 384, 116, '#d47a3f');
  hill(ctx, 430, 82, '#b8563c');

  // Sun and clouds if the theme allows a little air outside the barns.
  sun(ctx, wrap(850 - camera * 0.08, FIELD.width + 180) - 90, 108, 58, '#ffdd88');
  ctx.fillStyle = 'rgba(255,238,203,0.25)';
  ctx.beginPath();
  ctx.ellipse(180, 128, 130, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(982, 88, 110, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Distant barns.
  for (let i = 0; i < 3; i += 1) {
    const span = FIELD.width + 420;
    const x0 = 120 + i * 470 - rng() * 50;
    const x = wrap(x0 - camera * 0.28, span) - 210;
    const size = 116 + rng() * 36;
    ctx.save();
    ctx.translate(x, 318);
    ctx.beginPath();
    ctx.triangle ? null : null;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.28);
    ctx.lineTo(size * 0.5, 0);
    ctx.lineTo(size, -size * 0.28);
    ctx.closePath();
    ctx.fillStyle = '#7c402e';
    ctx.fill();
    fillRound(ctx, 6, -size * 0.92, size - 12, size * 0.82, 12, '#9c5a36');
    ctx.fillStyle = '#4f2a20';
    fillRound(ctx, -8, -size * 0.1, size + 16, 22, 6, '#4f2a20');
    ctx.restore();
  }

  // Midground fences. Each segment drifts with parallax and repeats.
  ctx.save();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  for (let i = -1; i < 9; i += 1) {
    const step = 150;
    const x = wrap(i * step - camera * 0.54, FIELD.width + step) - step * 0.5;
    const y = groundTop + 72;
    ctx.beginPath();
    ctx.moveTo(x, y - 26);
    ctx.lineTo(x, y);
    ctx.stroke();
    fillRound(ctx, x - 24, y - 18, 48, 7, 3, PALETTE.wood);
  }
  ctx.restore();

  // Near row of pumpkins.
  for (let i = 0; i < 10; i += 1) {
    const step = 142;
    const x = wrap(i * step - camera * 0.72 + rng() * 24, FIELD.width + 76) - 38;
    const size = 16 + rng() * 10;
    ctx.save();
    ctx.translate(x, groundTop + 94);
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.72, 0, 0, Math.PI * 2);
    ctx.fillStyle = rng() > 0.5 ? '#d9662a' : '#c4522e';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-size * 0.08, -size * 0.42, size * 0.26, size * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fill();
    ctx.restore();
  }

  // Foreground trees and autumn leaf clusters.
  for (let i = 0; i < 5; i += 1) {
    const span = FIELD.width + 320;
    const x = wrap(60 + i * 305 - rng() * 70 - camera * 0.88, span) - 160;
    const treeY = groundTop + 82;
    ctx.save();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(x, treeY);
    ctx.lineTo(x + 20, treeY - 110 - rng() * 30);
    ctx.stroke();
    ctx.fillStyle = rng() > 0.5 ? '#c4522e' : '#e0872f';
    for (let k = 0; k < 9; k += 1) {
      ctx.beginPath();
      ctx.arc(x + 22 + (k - 4) * 17, treeY - 116 - rng() * 18, 12 + rng() * 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawField(ctx, camera = 0, rng = createRandom(2)) {
  const groundTop = FIELD.groundY - 40;
  const wrapX = (x, factor, span) => wrap(x - camera * factor, span);

  hill(ctx, 336, 122, '#b9723f');
  hill(ctx, 404, 96, '#8c452e');
  sun(ctx, wrapX(760, 0.1, FIELD.width + 200), 112, 53, '#ffc478');

  // Far wheat rows.
  ctx.save();
  for (let lane = 0; lane < 12; lane += 1) {
    const y = 288 + lane * 15;
    const x0 = lane % 2 === 0 ? 0 : 70;
    for (let i = -1; i < 12; i += 1) {
      const x = wrapX(x0 + i * 130, 0.34, FIELD.width + 130) - 65;
      ctx.strokeStyle = 'rgba(218, 151, 47, 0.52)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 22 + rng() * 8, y - 26 - rng() * 14);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Wires and crows.
  ctx.save();
  ctx.strokeStyle = 'rgba(42, 24, 20, 0.55)';
  ctx.lineWidth = 4;
  for (let wire = 0; wire < 3; wire += 1) {
    const y = 226 + wire * 29;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(FIELD.width * 0.5, y + 9, FIELD.width, y);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i += 1) {
    const x = wrapX(25 + i * 181, 0.42, FIELD.width + 90) - 45;
    const y = 226 + (i % 3) * 29 + Math.sin(i * 1.7) * 3;
    ctx.fillStyle = '#201316';
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 4);
    ctx.lineTo(x - 18, y - 18);
    ctx.lineTo(x - 2, y - 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Windmill. The hub turns with the journey, blades catch the afternoon sun.
  const millX = wrapX(948, 0.52, FIELD.width + 420) - 210;
  const millY = 408;
  ctx.save();
  ctx.translate(millX, millY);
  ctx.beginPath();
  ctx.moveTo(-56, 78);
  ctx.lineTo(-24, -124);
  ctx.lineTo(30, -122);
  ctx.lineTo(54, 80);
  ctx.closePath();
  ctx.fillStyle = '#a86d3e';
  ctx.fill();
  strokeRound(ctx, -53, 46, 104, 12, 5, '#5d2e26', 4);
  ctx.save();
  ctx.translate(6, -100);
  for (let blade = 0; blade < 4; blade += 1) {
    ctx.save();
    ctx.rotate((Math.PI / 2) * blade + camera * 0.004);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(64, -5);
    ctx.lineTo(88, -16);
    ctx.lineTo(42, 20);
    ctx.closePath();
    ctx.fillStyle = PALETTE.wood;
    ctx.fill();
    ctx.restore();
  }
  circle(ctx, 0, 0, 10, PALETTE.woodDark);
  ctx.restore();
  ctx.restore();

  // Haystacks. Warm rounded lumps with deterministic placement.
  for (let i = 0; i < 11; i += 1) {
    const span = FIELD.width + 300;
    const x = wrapX(44 + i * 152 + rng() * 58, 0.72, span) - 150;
    const y = groundTop + 74;
    const width = 74 + rng() * 44;
    const height = 50 + rng() * 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.5, height * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e0a33f';
    ctx.fill();
    ctx.strokeStyle = '#b9723f';
    ctx.lineWidth = 5;
    for (let k = -2; k <= 2; k += 1) {
      ctx.beginPath();
      ctx.moveTo(width * 0.06 * k, height * 0.45);
      ctx.lineTo(width * 0.14 * k, height * 0.17);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawKitchen(ctx, camera = 0, rng = createRandom(3)) {
  const wallBottom = 536;
  const counterTop = 560;
  const floorTop = 590;

  // Tiled wall. Two alternating warm levels simulated with grid lines.
  gradient(ctx, 0, 0, FIELD.width, wallBottom, '#7e4934', '#4e2928');
  ctx.save();
  ctx.strokeStyle = 'rgba(31, 20, 22, 0.42)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 6; row += 1) {
    const y = 70 + row * 80;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  for (let i = 0; i < 14; i += 1) {
    const x = wrap(i * 104 - camera * 0.16, FIELD.width + 104) - 52;
    ctx.beginPath();
    ctx.moveTo(x, 58);
    ctx.lineTo(x, wallBottom);
    ctx.stroke();
  }
  ctx.restore();

  // Window carved into the tile, letting in a sliver of warm daylight.
  const windowX = wrap(930 - camera * 0.22, FIELD.width + 500) - 250;
  ctx.save();
  fillRound(ctx, windowX, 92, 250, 210, 12, '#522a2c');
  strokeRound(ctx, windowX, 92, 250, 210, 12, PALETTE.wood, 8);
  gradient(ctx, windowX + 12, 104, 226, 186, '#f6c984', '#b8563c');
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(windowX + 125, 102);
  ctx.lineTo(windowX + 125, 290);
  ctx.moveTo(windowX + 12, 195);
  ctx.lineTo(windowX + 238, 195);
  ctx.stroke();
  ctx.restore();

  // Hanging pots from an iron rail near the ceiling. Handles sway subtly.
  ctx.save();
  ctx.strokeStyle = PALETTE.backdrop;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.lineTo(FIELD.width, 42);
  ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const x = wrap(55 + i * 190 - camera * 0.3, FIELD.width + 200) - 100;
    const swing = Math.sin(camera * 0.02 + i) * 4;
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, 42);
    ctx.lineTo(x + swing, 94);
    ctx.lineTo(x - swing, 94);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? PALETTE.redDark : PALETTE.woodDark;
    ctx.beginPath();
    ctx.ellipse(x, 118, 21, 17, swing * 0.02, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Counter: solid rounded wood front, bright worktop lip.
  fillRound(ctx, 0, counterTop, FIELD.width, wallBottom - counterTop, 5, PALETTE.woodDark);
  fillRound(ctx, -12, counterTop - 14, FIELD.width + 24, 20, 6, PALETTE.wood);
  ctx.fillStyle = PALETTE.panelEdge;
  for (let i = 0; i < 10; i += 1) {
    const x = wrap(38 + i * 155 - camera * 0.7, FIELD.width + 90) - 45;
    fillRound(ctx, x, counterTop - 16, 28, 10, 4, PALETTE.wood);
  }

  // Floor boards.
  gradient(ctx, 0, floorTop, FIELD.width, FIELD.height - floorTop, '#7c5138', '#51322a');
  ctx.save();
  ctx.strokeStyle = 'rgba(38, 22, 20, 0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 11; i += 1) {
    const y = floorTop + i * 16;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  ctx.restore();

  // Distant bakeware glowing on a far shelf.
  for (let i = 0; i < 5; i += 1) {
    const x = wrap(70 + i * 280 - camera * 0.42, FIELD.width + 260) - 130;
    fillRound(ctx, x, 484, 78, 10, 4, '#331c22');
    fillRound(ctx, x + 7, 468, 62, 20, 3, `rgba(243,189,116,${0.22 + rng() * 0.16})`);
  }
}

export function drawBackground(ctx, state) {
  const stage = state.stage || STAGES_FALLBACK;
  const camera = state.distance ?? 0;
  const pageCount = stage.id.length * 97 + (state.stageIndex + 1) * 421;
  const rng = createRandom((state.seed + pageCount) | 0);
  const sky = stage.sky || ['#f6c984', '#e88c52'];

  gradient(ctx, 0, 0, FIELD.width, FIELD.height, sky[0], sky[1]);

  if (stage.id === 'field') {
    drawField(ctx, camera, rng);
  } else if (stage.id === 'kitchen') {
    drawKitchen(ctx, camera, rng);
  } else {
    drawFarmyard(ctx, camera, rng);
  }

  // Shared warm foreground shade makes the playable band easy to read.
  if (stage.id !== 'kitchen') {
    gradient(ctx, 0, FIELD.groundY - 14, FIELD.width, FIELD.height - FIELD.groundY + 14, stage.ground?.[0] || '#9a5a33', stage.ground?.[1] || '#6f3c28');
  }
}

const STAGES_FALLBACK = { id: 'farmyard', sky: ['#f6c984', '#e88c52'] };
