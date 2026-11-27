// Hazard simulation and spawn shapes. Each hazard is a pooled object; `update`
// moves it with the scrolling field and animates its current hitbox.
import { FIELD, POOL } from './config.js';

export const HAZARD_PUMPKIN = 'pumpkin';
export const HAZARD_FENCE = 'fence';
export const HAZARD_CROW = 'crow';
export const HAZARD_SCARECROW = 'scarecrow';
export const HAZARD_OVEN = 'oven';
export const HAZARD_KNIFE = 'knife';
export const HAZARD_CLEAVER = 'cleaver';

export function createHazards() {
  const pool = [];
  for (let i = 0; i < POOL.hazards; i += 1) {
    pool.push({
      active: false,
      kind: '',
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      vx: 0,
      baseY: 0,
      phase: 0,
      rot: 0,
      swoop: 0,
      sweep: 0,
      cycleSpeed: 0,
      burst: false,
      duckSafe: false,
    });
  }

  function free() {
    for (let i = 0; i < pool.length; i += 1) if (!pool[i].active) return pool[i];
    return null;
  }

  function configure(h, kind, x, random) {
    h.active = true;
    h.kind = kind;
    h.x = x;
    h.vx = 0;
    h.phase = random() * Math.PI * 2;
    h.w = 0;
    h.h = 0;
    h.duckSafe = false;
    h.burst = false;
    if (kind === HAZARD_PUMPKIN) {
      h.w = 64;
      h.h = 50;
      h.baseY = FIELD.groundY - h.h;
      h.y = h.baseY;
      h.vx = -(90 + random() * 110);
      h.rot = 7 + random() * 5;
    } else if (kind === HAZARD_FENCE) {
      h.w = 84;
      h.h = 106;
      h.baseY = FIELD.groundY - h.h;
      h.y = h.baseY;
    } else if (kind === HAZARD_CROW) {
      h.w = 58;
      h.h = 34;
      h.baseY = FIELD.groundY - 60 - random() * 22;
      h.y = h.baseY;
      h.vx = -(50 + random() * 60);
      h.swoop = 12 + random() * 10;
    } else if (kind === HAZARD_SCARECROW) {
      h.w = 100;
      h.h = 28;
      const low = random() < 0.48;
      h.baseY = low ? FIELD.groundY - 38 : FIELD.groundY - 152;
      h.y = h.baseY;
      h.sweep = 22 + random() * 20;
      h.duckSafe = !low;
    } else if (kind === HAZARD_OVEN) {
      h.w = 78;
      h.h = 120;
      h.baseY = FIELD.groundY - h.h;
      h.y = h.baseY;
      h.cycleSpeed = 3.4 + random() * 2.2;
      h.phase = 0;
    } else if (kind === HAZARD_KNIFE) {
      h.w = 22;
      h.h = 30;
      h.baseY = FIELD.groundY - 76;
      h.y = h.baseY;
      h.sweep = 26 + random() * 16;
      h.duckSafe = true;
    } else {
      h.kind = HAZARD_CLEAVER;
      h.w = 70;
      h.h = 24;
      h.baseY = FIELD.groundY - h.h;
      h.y = h.baseY;
      h.vx = -(170 + random() * 140);
    }
    return h;
  }

  function spawn(kind, x, random) {
    const h = free();
    if (!h) return null;
    return configure(h, kind, x, random);
  }

  function update(dt, scroll) {
    for (let i = 0; i < pool.length; i += 1) {
      const h = pool[i];
      if (!h.active) continue;
      h.x -= scroll * dt;
      h.x += h.vx * dt;
      if (h.kind === HAZARD_PUMPKIN) {
        h.phase += h.rot * dt;
        h.y = h.baseY;
      } else if (h.kind === HAZARD_FENCE) {
        h.y = h.baseY;
      } else if (h.kind === HAZARD_CROW) {
        h.phase += 4 * dt;
        h.y = h.baseY + Math.sin(h.phase) * h.swoop;
      } else if (h.kind === HAZARD_SCARECROW) {
        h.phase += 3.6 * dt;
        h.y = h.baseY + Math.sin(h.phase) * h.sweep;
      } else if (h.kind === HAZARD_OVEN) {
        h.phase += h.cycleSpeed * dt;
        h.burst = Math.sin(h.phase) > 0.1;
        h.y = h.baseY;
      } else if (h.kind === HAZARD_KNIFE) {
        h.phase += 5.4 * dt;
        h.y = h.baseY + Math.sin(h.phase) * h.sweep;
      } else if (h.kind === HAZARD_CLEAVER) {
        h.phase += 11 * dt;
        h.y = h.baseY;
      }
      if (h.x + h.w < -90) h.active = false;
    }
  }

  function clear() {
    for (const h of pool) h.active = false;
  }

  return { pool, spawn, update, clear };
}
