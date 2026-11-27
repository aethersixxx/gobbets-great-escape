// The panic meter grows when the farmer or a kitchen knife is close. At full
// the player stumbles; the renderer uses vignette/ruffle for feedback.
import { PANIC } from './config.js';
import { HAZARD_KNIFE, HAZARD_CLEAVER } from './hazards.js';

export function createPanic() {
  return { meter: 0, vignette: 0, ruffle: 0, flash: 0, cooldown: 0, wasFull: false };
}

function closeToDanger(state) {
  const player = state.player;
  const px = player.x + player.width / 2;
  const py = player.y + player.height / 2;
  if (state.farmerActive && state.farmer) {
    const fx = state.farmer.farmer.x + 40;
    if (Math.abs(fx - px) < PANIC.farmerRange) return true;
  }
  for (const h of state.hazards.pool) {
    if (!h.active || (h.kind !== HAZARD_KNIFE && h.kind !== HAZARD_CLEAVER)) continue;
    const hx = h.x + h.w / 2;
    const hy = h.y + h.h / 2;
    if (Math.abs(hx - px) < PANIC.knifeRange && Math.abs(hy - py) < 180) return true;
  }
  return false;
}

/** Returns true once, when the meter crosses full and the turkey starts stumbling. */
export function tickPanic(panic, state, dt) {
  panic.flash = Math.max(0, panic.flash - dt);
  panic.cooldown = Math.max(0, panic.cooldown - dt);
  const danger = panic.cooldown <= 0 && closeToDanger(state);
  if (danger) panic.meter = Math.min(1, panic.meter + PANIC.fillRate * dt);
  else panic.meter = Math.max(0, panic.meter - PANIC.decayRate * dt);

  let triggered = false;
  if (panic.meter >= 1 && !panic.wasFull) {
    panic.wasFull = true;
    panic.flash = PANIC.flashSeconds;
    panic.cooldown = 1.8;
    panic.meter = 0.25;
    triggered = true;
  }
  if (panic.meter < 0.4) panic.wasFull = false;

  const target = Math.max(panic.meter, panic.flash > 0 ? 1 : 0);
  panic.vignette += (target - panic.vignette) * Math.min(1, dt * 6);
  const ruffleTarget = panic.flash > 0 ? 1 : panic.meter * 0.55;
  panic.ruffle += (ruffleTarget - panic.ruffle) * Math.min(1, dt * 7);
  return triggered;
}
