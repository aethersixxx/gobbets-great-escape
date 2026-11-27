// Collectible simulation: corn cobs, golden feathers and wishbones. Pooled,
// no drawing, no browser access.
import { FIELD, POOL } from './config.js';

export const PICKUP_CORN = 'corn';
export const PICKUP_FEATHER = 'feather';
export const PICKUP_WISHBONE = 'wishbone';

export function createPickups() {
  const pool = [];
  for (let i = 0; i < POOL.pickups; i += 1) {
    pool.push({ active: false, kind: '', x: 0, y: 0, w: 0, h: 0, phase: 0 });
  }

  function free() {
    for (const p of pool) if (!p.active) return p;
    return null;
  }

  function configure(p, kind, x, random) {
    p.active = true;
    p.kind = kind;
    p.x = x;
    p.phase = random() * Math.PI * 2;
    if (kind === PICKUP_CORN) {
      p.w = 38;
      p.h = 24;
      p.y = FIELD.groundY - 20 - random() * 66;
    } else if (kind === PICKUP_FEATHER) {
      p.w = 32;
      p.h = 34;
      p.y = FIELD.groundY - 150 - random() * 90;
    } else {
      p.kind = PICKUP_WISHBONE;
      p.w = 46;
      p.h = 42;
      p.y = FIELD.groundY - 108 - random() * 70;
    }
    return p;
  }

  function spawn(kind, x, random) {
    const p = free();
    if (!p) return null;
    return configure(p, kind, x, random);
  }

  function update(dt, scroll) {
    for (const p of pool) {
      if (!p.active) continue;
      p.x -= scroll * dt;
      p.phase += dt * 4;
      p.y += Math.sin(p.phase) * 0.18;
      if (p.x + p.w < -40) p.active = false;
    }
  }

  function clear() {
    for (const p of pool) p.active = false;
  }

  return { pool, spawn, update, clear };
}
