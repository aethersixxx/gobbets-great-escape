// Pixel output only: scales the logical playfield to the window, draws the
// background, world objects, HUD, panic vignette and each screen overlay.
import { FIELD, FONT, PALETTE } from './config.js';
import { drawBackground } from './background.js';
import { drawEnd } from './endscreens.js';
import { drawHud } from './hud.js';
import { drawTitle } from './title.js';
import { drawFarmer, drawHazard, drawNet, drawPickup, drawTurkey } from './sprites.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'center') {
    context.font = `900 ${size}px ${FONT}`;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'top';
    context.fillText(value, x, y);
  }

  function drawWorld(state, now) {
    for (const p of state.pickups.pool) if (p.active) drawPickup(context, p, now);
    for (const h of state.hazards.pool) if (h.active) drawHazard(context, h, now);

    const player = state.player;
    if (state.farmerActive) drawFarmer(context, state.farmer.farmer, now);
    if (state.farmer.farmer.net.active) drawNet(context, state.farmer.farmer.net, now);

    const blink = player.invulnerable > 0 && Math.floor(player.invulnerable * 10) % 2 === 1;
    if (!blink) drawTurkey(context, player, now);
    drawPlayerEffects(state, now);
  }

  function drawPlayerEffects(state, now) {
    const player = state.player;
    const cx = player.x + player.width / 2;
    const cy = player.y + player.height / 2;
    context.save();
    context.lineCap = 'round';
    if (player.wishbone > 0) {
      for (let i = 0; i < 8; i += 1) {
        const angle = now * 5 + i * 2.399;
        const x = cx + Math.cos(angle) * (54 + Math.sin(i * 3) * 8);
        const y = cy + Math.sin(angle) * 78;
        const size = 6 + Math.sin(now * 14 + i) * 3;
        context.fillStyle = i % 2 ? '#ffe9a3' : '#f7c66a';
        context.beginPath();
        context.ellipse(x, y, size, size * 0.5, angle, 0, Math.PI * 2);
        context.fill();
      }
    }
    if (player.ruffle > 0) {
      for (let i = 0; i < 10; i += 1) {
        const angle = -Math.PI * 0.75 + i * 0.22 + Math.sin(now * 25 + i) * 0.2;
        const x = cx - 36 + Math.cos(angle) * 40;
        const y = cy - 18 + Math.sin(angle) * 32;
        context.fillStyle = i % 2 ? '#f2b450' : '#c4522e';
        context.beginPath();
        context.ellipse(x, y, 8, 4, angle, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.restore();
  }

  function wrap(value, span) {
    return ((value % span) + span) % span;
  }

  function drawStageAtmosphere(ctx, state) {
    const t = state.time || 0;
    const seed = state.seed ?? 7;
    if (state.stage.id === 'kitchen') {
      const random = createRandom((seed + state.stageIndex * 911 + 17) | 0);
      ctx.save();
      for (let i = 0; i < 28; i += 1) {
        const baseX = random() * FIELD.width;
        const baseY = random() * FIELD.height;
        const driftX = random() * 58 - 29;
        const rise = 9 + random() * 32;
        const amp = 16 + random() * 72;
        const freq = 0.35 + random() * 1.4;
        const phase = random() * Math.PI * 2;
        const size = 0.8 + random() * 3.2;
        const y = wrap(baseY - t * rise - phase * 6, FIELD.height + 50) - 25;
        const x = wrap(baseX + Math.sin(t * freq + phase) * amp + t * driftX, FIELD.width + 90) - 45;
        const alpha = 0.08 + random() * 0.14 + Math.sin(t * 3.4 + phase) * 0.04;
        ctx.fillStyle = i % 3 === 0 ? `rgba(255, 222, 172, ${alpha})` : `rgba(255, 164, 88, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const random = createRandom((seed + state.stageIndex * 977 + 41) | 0);
    ctx.save();
    ctx.lineWidth = 2;
    for (let i = 0; i < 30; i += 1) {
      const baseX = random() * FIELD.width;
      const baseY = random() * FIELD.height;
      const speed = 48 + random() * 92;
      const amp = 22 + random() * 66;
      const freq = 0.6 + random() * 1.5;
      const spin = (random() * 2 - 1) * 3.6;
      const phase = random() * Math.PI * 2;
      const size = 4 + random() * 8;
      const y = wrap(baseY + t * speed + phase * 60, FIELD.height + 80) - 40;
      const x = wrap(baseX + Math.sin(t * freq + phase) * amp, FIELD.width + 120) - 60;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * spin + phase);
      ctx.fillStyle = i % 3 === 0 ? '#d9a23c' : (i % 3 === 1 ? '#c2572e' : '#e0bd4a');
      ctx.globalAlpha = 0.26 + ((i * 37) % 17) / 90;
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7f351f';
      ctx.fillRect(-1, 0, 2, size * 0.55);
      ctx.restore();
    }
    ctx.restore();

    const vignette = ctx.createRadialGradient(FIELD.width / 2, FIELD.height / 2, 220, FIELD.width / 2, FIELD.height / 2, 760);
    vignette.addColorStop(0, 'rgba(36, 14, 8, 0)');
    vignette.addColorStop(0.72, 'rgba(36, 14, 8, 0.04)');
    vignette.addColorStop(1, 'rgba(36, 14, 8, 0.28)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawPanicOverlay(state) {
    const amount = state.panic.vignette;
    if (amount <= 0.01) return;
    const gradient = context.createRadialGradient(FIELD.width / 2, FIELD.height / 2, 240, FIELD.width / 2, FIELD.height / 2, 660);
    gradient.addColorStop(0, `rgba(120, 20, 18, 0)`);
    gradient.addColorStop(1, `rgba(120, 20, 18, ${0.38 * amount})`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.strokeStyle = `rgba(255, 90, 60, ${0.55 * amount})`;
    context.lineWidth = 14;
    context.strokeRect(7, 7, FIELD.width - 14, FIELD.height - 14);
  }

  function drawPaused() {
    context.fillStyle = 'rgba(28, 14, 15, 0.6)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    context.fillRect(400, 244, 480, 160);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 4;
    context.strokeRect(410, 254, 460, 140);
    text('PAUSED', FIELD.width / 2, 278, 54, PALETTE.text);
    text('PRESS P TO RESUME', FIELD.width / 2, 348, 24, PALETTE.feather);
  }

  /** Paint one frame: the world, then the screen's own layer. */
  function draw(state, screen, best, muted) {
    const now = performance.now() / 1000;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    drawBackground(context, state);

    if (screen === SCREEN_TITLE) {
      drawTitle(context, state, best, now);
      return;
    }

    drawWorld(state, now);
    if (particleLayer) particleLayer.draw(context);
    drawStageAtmosphere(context, state);
    drawPanicOverlay(state);

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(context, state, muted);
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_CAUGHT) drawEnd(context, state, best, true, now);
    if (screen === SCREEN_ESCAPED) drawEnd(context, state, best, false, now);
  }

  let particleLayer = null;
  function setParticles(p) { particleLayer = p; }
  resize();
  window.addEventListener('resize', resize);
  return { draw, setParticles };
}
