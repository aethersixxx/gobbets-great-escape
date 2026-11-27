// Parallax autumn backgrounds for the three stages. Everything is deterministic
// primitive drawing; no images, fonts or network.
import { FIELD } from './config.js';

function gradient(ctx, x, y, w, h, from, to) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function drawHillRow(ctx, offset, color, size, y, amp, spacing) {
  ctx.fillStyle = color;
  const width = Math.ceil(FIELD.width / spacing) + 2;
  for (let i = -1; i < width; i += 1) {
    const x = i * spacing - (offset % spacing);
    ctx.beginPath();
    ctx.ellipse(x, y, size + 15, amp + size * 0.12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarn(ctx, x) {
  ctx.fillStyle = '#8f422d';
  ctx.fillRect(x, 318, 170, 150);
  ctx.fillStyle = '#5a241c';
  ctx.beginPath();
  ctx.moveTo(x - 18, 322);
  ctx.lineTo(x + 85, 210);
  ctx.lineTo(x + 188, 322);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0c47c';
  ctx.fillRect(x + 68, 300, 38, 34);
  ctx.fillStyle = '#e2b060';
  ctx.fillRect(x + 72, 322, 14, 12);
  ctx.fillRect(x + 88, 322, 14, 12);
}

function drawFieldDecor(ctx, offset) {
  ctx.strokeStyle = '#8c4c2b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const x = i * 190 - (offset * 0.45) % (8 * 190) - 100;
    if (x < -160 || x > FIELD.width + 160) continue;
    ctx.beginPath();
    ctx.moveTo(x, 430);
    ctx.lineTo(x, 310);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 22, 366);
    ctx.lineTo(x + 22, 330);
    ctx.stroke();
    ctx.fillStyle = '#c78a22';
    ctx.beginPath();
    ctx.ellipse(x, 296, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKitchenWindow(ctx) {
  const x = 64;
  const y = 88;
  const w = 264;
  const h = 210;
  ctx.save();
  ctx.fillStyle = '#f6d398';
  ctx.fillRect(x, y, w, h);
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#ffe09a');
  sky.addColorStop(0.55, '#f5a14e');
  sky.addColorStop(1, '#c85d34');
  ctx.fillStyle = sky;
  ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  ctx.fillStyle = '#ffdd88';
  ctx.beginPath();
  ctx.arc(x + 190, y + 78, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c432f';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + h - 22);
  ctx.lineTo(x + 60, y + 142);
  ctx.lineTo(x + 116, y + h - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#74301f';
  ctx.beginPath();
  ctx.moveTo(x + 84, y + h - 22);
  ctx.lineTo(x + 142, y + 128);
  ctx.lineTo(x + 214, y + h - 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5b3a2b';
  ctx.lineWidth = 18;
  ctx.strokeRect(x - 8, y - 8, w + 16, h + 16);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 8);
  ctx.lineTo(x + w / 2, y - 0);
  ctx.moveTo(x + w / 2, y + h);
  ctx.lineTo(x + w / 2, y + h + 8);
  ctx.moveTo(x - 8, y + h / 2);
  ctx.lineTo(x + w + 8, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 225, 150, 0.18)';
  ctx.fillRect(x - 34, y - 24, w + 68, h + 48);
  ctx.restore();
}

function drawChefSilhouette(ctx, x, flip) {
  ctx.save();
  ctx.translate(x, 430);
  if (flip) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(36,20,17,0.78)';
  ctx.fillRect(-19, -205, 38, 34);
  ctx.beginPath();
  ctx.arc(0, -218, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -156, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -62, 41, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(36,20,17,0.78)';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(20, -86);
  ctx.lineTo(64, -146);
  ctx.stroke();
  ctx.save();
  ctx.translate(64, -146);
  ctx.rotate(-0.45);
  ctx.fillRect(-30, -5, 34, 12);
  ctx.fillRect(-5, -19, 6, 28);
  ctx.restore();
  ctx.restore();
}

function drawPotsOnHooks(ctx) {
  ctx.save();
  ctx.strokeStyle = '#2f1c17';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(430, 144);
  ctx.lineTo(1130, 144);
  ctx.stroke();
  const pots = [
    [482, '#c3623a', '#a64329'],
    [604, '#a85033', '#80321f'],
    [756, '#d7843f', '#a25328'],
    [906, '#83442f', '#632e22'],
    [1042, '#b95a38', '#7e3525'],
  ];
  for (let i = 0; i < pots.length; i += 1) {
    const [x, light, dark] = pots[i];
    ctx.strokeStyle = '#6a4a3c';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x, 144);
    ctx.lineTo(x, 184);
    ctx.stroke();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.ellipse(x, 222, 42, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(x - 36, 174, 72, 16);
    ctx.fillStyle = '#241514';
    ctx.fillRect(x - 42, 162, 22, 12);
    ctx.fillRect(x + 24, 162, 22, 12);
  }
  ctx.restore();
}

function drawKitchenCounter(ctx) {
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(36, 424, FIELD.width - 72, 26);
  ctx.fillStyle = '#a96d45';
  ctx.fillRect(36, 424, FIELD.width - 72, 7);
  ctx.fillStyle = '#4a2d22';
  ctx.fillRect(36, 450, FIELD.width - 72, 74);
  for (let x = 78; x < FIELD.width - 90; x += 158) {
    ctx.fillStyle = '#6b4230';
    ctx.fillRect(x, 458, 106, 54);
    ctx.fillStyle = '#e4a956';
    ctx.fillRect(x + 43, 464, 16, 5);
  }
  ctx.fillStyle = '#2b1814';
  ctx.fillRect(0, 508, FIELD.width, 12);
  ctx.fillStyle = '#e8bd7a';
  ctx.beginPath();
  ctx.ellipse(222, 418, 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4d09a';
  ctx.beginPath();
  ctx.ellipse(292, 420, 23, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b273';
  ctx.fillRect(210, 412, 96, 8);
  ctx.fillStyle = '#ca9f4e';
  ctx.beginPath();
  ctx.arc(830, 414, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b77832';
  ctx.beginPath();
  ctx.arc(938, 418, 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawKitchenFloor(ctx) {
  ctx.fillStyle = '#241614';
  ctx.fillRect(0, 508, FIELD.width, FIELD.height - 508);
  for (let row = 0; row < 4; row += 1) {
    const y = 522 + row * 56;
    const tileH = 52;
    for (let col = -2; col < 18; col += 1) {
      const x = col * 88 + (row % 2 ? 44 : 0) - 60;
      const shade = (row + col) % 2 === 0;
      ctx.fillStyle = shade ? '#8a5a3b' : '#5d3b2b';
      ctx.fillRect(x, y, 84, tileH);
      if (shade) {
        ctx.fillStyle = 'rgba(255, 214, 144, 0.10)';
        ctx.fillRect(x, y, 84, 10);
      }
    }
  }
}

function drawKitchen(ctx, offset) {
  ctx.fillStyle = '#5a3329';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const wall = ctx.createLinearGradient(0, 0, 0, 424);
  wall.addColorStop(0, '#6c3f30');
  wall.addColorStop(1, '#492723');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, 424);

  ctx.fillStyle = '#45241e';
  for (let row = 0; row < 8; row += 1) {
    const y = 88 + row * 44;
    for (let col = -2; col < 19; col += 1) {
      const x = col * 86 + (row % 2 ? 43 : 0) - 52;
      ctx.fillStyle = (row + col) % 2 === 0 ? '#8b573f' : '#6e4131';
      ctx.fillRect(x, y, 84, 42);
    }
  }

  const shift = (offset * 0.02) % 320;
  drawChefSilhouette(ctx, 396 - shift, false);
  drawChefSilhouette(ctx, 774 - shift * 0.7, true);
  drawKitchenWindow(ctx);
  drawPotsOnHooks(ctx);
  drawKitchenCounter(ctx);
  drawKitchenFloor(ctx);
}

export function drawBackground(ctx, state) {
  const stage = state.stage;
  gradient(ctx, 0, 0, FIELD.width, FIELD.height, stage.sky[0], stage.sky[1]);

  if (stage.id === 'kitchen') {
    drawKitchen(ctx, state.distance);
    return;
  }

  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(920 - (state.distance * 0.02) % 120, 150, 64, 0, Math.PI * 2);
  ctx.fill();
  drawHillRow(ctx, state.distance * 0.12, stage.farHills[0], 150, 310, 24, 210);
  drawHillRow(ctx, state.distance * 0.28, stage.farHills[1], 105, 352, 18, 160);
  drawHillRow(ctx, state.distance * 0.55, stage.midHills[0], 72, 404, 13, 120);
  ctx.fillStyle = stage.midHills[1];
  ctx.fillRect(0, FIELD.groundY - 18, FIELD.width, 18);
  if (stage.id === 'farmyard') {
    drawBarn(ctx, 150);
    drawBarn(ctx, 830);
  } else {
    drawFieldDecor(ctx, state.distance);
  }

  ctx.fillStyle = stage.ground[0];
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = stage.ground[1];
  ctx.fillRect(0, FIELD.groundY + 28, FIELD.width, FIELD.height - FIELD.groundY - 28);
  ctx.fillStyle = stage.groundLine;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 7);

  if (stage.id === 'farmyard') {
    ctx.fillStyle = '#d7a24c';
    for (let i = 0; i < 5; i += 1) {
      const x = i * 290 - (state.distance * 0.7) % (5 * 290) - 80;
      if (x < -200 || x > FIELD.width + 200) continue;
      ctx.beginPath();
      ctx.ellipse(x, FIELD.groundY - 6, 46, 28, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + 70, FIELD.groundY - 8, 34, 20, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.id === 'field') {
    ctx.fillStyle = '#d18a3a';
    for (let i = 0; i < 7; i += 1) {
      const x = i * 220 - (state.distance * 0.5) % (7 * 220) - 60;
      if (x < -100 || x > FIELD.width + 160) continue;
      ctx.beginPath();
      ctx.ellipse(x, FIELD.groundY - 9, 52, 30, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8f5223';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 60, FIELD.groundY);
      ctx.lineTo(x + 60, FIELD.groundY);
      ctx.stroke();
    }
  }
}
