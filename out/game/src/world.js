// The complete game rules and state machine. It owns the turkey, farmer, hazard
// and pickup pools, advances them in fixed steps, resolves collisions, and emits
// bit flags for the boot loop (sound, UI and screen changes).
import { FEATHER_THRESHOLD, FIELD, MAX_LIVES, NET, PLAYER, START_LIVES, STEP, STAGES } from './config.js';
import { createTurkey, TURKEY_DOUBLE_FLAP, TURKEY_JUMP } from './turkey.js';
import { createFarmer, FARMER_NET_THROW } from './farmer.js';
import { createHazards, HAZARD_CLEAVER, HAZARD_KNIFE, HAZARD_OVEN } from './hazards.js';
import { createPickups, PICKUP_CORN, PICKUP_FEATHER, PICKUP_WISHBONE } from './pickups.js';
import { createPanic, tickPanic } from './panic.js';
import { farmerActive, getStage, stageBase, stageProgress } from './stages.js';

export const STATUS_RUNNING = 0;
export const STATUS_CAUGHT = 1;
export const STATUS_ESCAPED = 2;

export const EVENT_JUMP = 1;
export const EVENT_DOUBLE_FLAP = 2;
export const EVENT_CORN = 4;
export const EVENT_FEATHER = 8;
export const EVENT_WISHBONE = 16;
export const EVENT_EXTRA_LIFE = 32;
export const EVENT_HIT = 64;
export const EVENT_STUMBLE = 128;
export const EVENT_CAUGHT = 256;
export const EVENT_ESCAPED = 512;
export const EVENT_STAGE = 1024;
export const EVENT_NET_THROW = 2048;
export const EVENT_KNIFE_WHOOSH = 4096;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function overlaps(a, b) {
  const aw = a.width ?? a.w;
  const ah = a.height ?? a.h;
  const bw = b.width ?? b.w;
  const bh = b.height ?? b.h;
  return a.x < b.x + bw && a.x + aw > b.x && a.y < b.y + bh && a.y + ah > b.y;
}

export function createWorld(random, seed = 1) {
  const turkeySystem = createTurkey();
  const farmerSystem = createFarmer();
  const hazards = createHazards();
  const pickups = createPickups();
  const panic = createPanic();
  const state = {
    status: STATUS_RUNNING,
    player: turkeySystem.turkey,
    farmer: farmerSystem,
    hazards,
    pickups,
    panic,
    score: 0,
    distance: 0,
    seed,
    lives: START_LIVES,
    feathers: 0,
    stageIndex: 0,
    stage: STAGES[0],
    stageBase: 0,
    stageTime: 0,
    farmerActive: false,
    milestoneText: '',
    milestoneTime: 0,
    time: 0,
  };
  const timers = { corn: 0, feather: 0, wishbone: 0, hazard: 0 };

  function resetTimers(stage) {
    timers.corn = stage.pickups.cornFirst + random() * 0.25;
    timers.feather = stage.pickups.featherFirst + random() * 0.4;
    timers.wishbone = stage.pickups.wishboneFirst + random() * 0.5;
    timers.hazard = stage.hazards.first + random() * 0.35;
  }

  function prepareStage(index, progress) {
    state.stageIndex = index;
    state.stage = getStage(index);
    state.stageBase = stageBase(index);
    state.distance = state.stageBase + state.stage.length * clamp(progress, 0, 0.999);
    state.stageTime = 0;
    state.farmerActive = false;
    state.milestoneText = '';
    state.milestoneTime = 0;
    resetTimers(state.stage);
    hazards.clear();
    pickups.clear();
    farmerSystem.reset();
  }

  function reset() {
    state.status = STATUS_RUNNING;
    state.score = 0;
    state.lives = START_LIVES;
    state.feathers = 0;
    state.time = 0;
    turkeySystem.reset();
    Object.assign(panic, { meter: 0, vignette: 0, ruffle: 0, flash: 0, cooldown: 0, wasFull: false });
    prepareStage(0, 0);
  }

  function setShotStage(index, progress) {
    reset();
    prepareStage(index, progress);
  }

  function failNow() {
    state.lives = 0;
    state.status = STATUS_CAUGHT;
  }

  function currentStage() {
    return state.stage;
  }

  function spawnTimedPickups(dt) {
    timers.corn -= dt;
    if (timers.corn <= 0) {
      pickups.spawn(PICKUP_CORN, FIELD.width + 25 + random() * 230, random);
      timers.corn = currentStage().pickups.cornMin + random() * (currentStage().pickups.cornMax - currentStage().pickups.cornMin);
    }
    timers.feather -= dt;
    if (timers.feather <= 0) {
      pickups.spawn(PICKUP_FEATHER, FIELD.width + 25 + random() * 230, random);
      timers.feather = currentStage().pickups.featherMin + random() * (currentStage().pickups.featherMax - currentStage().pickups.featherMin);
    }
    timers.wishbone -= dt;
    if (timers.wishbone <= 0) {
      pickups.spawn(PICKUP_WISHBONE, FIELD.width + 25 + random() * 230, random);
      timers.wishbone = currentStage().pickups.wishboneMin + random() * (currentStage().pickups.wishboneMax - currentStage().pickups.wishboneMin);
    }
  }

  function spawnHazardIfDue(dt) {
    if (stageProgress(state) < currentStage().hazardStart) return 0;
    timers.hazard -= dt;
    if (timers.hazard > 0) return 0;
    const kinds = currentStage().hazardKinds;
    const kind = kinds[Math.floor(random() * kinds.length)];
    hazards.spawn(kind, FIELD.width + 30 + random() * 190, random);
    timers.hazard = currentStage().hazards.min + random() * (currentStage().hazards.max - currentStage().hazards.min);
    return kind === HAZARD_KNIFE || kind === HAZARD_CLEAVER ? EVENT_KNIFE_WHOOSH : 0;
  }

  function handleHit() {
    if (state.player.invulnerable > 0 || state.player.wishbone > 0) return 0;
    state.lives -= 1;
    state.player.invulnerable = PLAYER.invulnerableSeconds;
    if (state.lives <= 0) {
      state.lives = 0;
      state.status = STATUS_CAUGHT;
      return EVENT_HIT | EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }

  function resolveCollisions() {
    let events = 0;
    const player = state.player;
    for (const p of pickups.pool) {
      if (!p.active) continue;
      if (!overlaps(p, player)) continue;
      p.active = false;
      if (p.kind === PICKUP_CORN) {
        state.score += 10;
        events |= EVENT_CORN;
      } else if (p.kind === PICKUP_FEATHER) {
        state.score += 25;
        state.feathers += 1;
        if (state.feathers >= FEATHER_THRESHOLD && state.lives < MAX_LIVES) {
          state.feathers = 0;
          state.lives += 1;
          events |= EVENT_FEATHER | EVENT_EXTRA_LIFE;
        } else {
          events |= EVENT_FEATHER;
        }
      } else {
        state.score += 50;
        state.player.wishbone = PLAYER.wishboneSeconds;
        events |= EVENT_WISHBONE;
      }
    }

    for (const h of hazards.pool) {
      if (!h.active || !overlaps(h, player)) continue;
      if (h.kind === HAZARD_OVEN && !h.burst) continue;
      if (h.duckSafe && player.ducking) continue;
      h.active = false;
      events |= handleHit();
      if (state.status === STATUS_CAUGHT) return events;
    }

    const net = state.farmer.farmer.net;
    if (net.active && !player.ducking) {
      const rect = { x: net.x - NET.width / 2, y: net.y - NET.height / 2, width: NET.width, height: NET.height };
      if (overlaps(rect, player)) {
        net.active = false;
        events |= handleHit();
      }
    }
    return events;
  }

  function advanceStage() {
    const next = state.stageIndex + 1;
    if (next >= STAGES.length) {
      state.status = STATUS_ESCAPED;
      state.farmerActive = false;
      return EVENT_ESCAPED;
    }
    prepareStage(next, 0);
    state.stageIndex = next;
    state.stage = getStage(next);
    state.milestoneText = state.stage.name;
    state.milestoneTime = 2.6;
    return EVENT_STAGE;
  }

  /** One fixed 1/60 s simulation step. `input` has axis, jump and duck. */
  function step(input = { axis: 0, jump: false, duck: false }) {
    if (state.status !== STATUS_RUNNING) return 0;
    let events = 0;
    const axis = clamp(Number(input.axis) || 0, -1, 1);
    const stage = currentStage();
    const scroll = Math.max(stage.speed * 0.35, stage.speed + axis * PLAYER.forwardBoost);
    state.time += STEP;
    state.stageTime += STEP;
    state.distance += scroll * STEP;
    state.milestoneTime = Math.max(0, state.milestoneTime - STEP);

    state.farmerActive = farmerActive(state);
    const farmerEvent = state.farmer.step(STEP, state.player, state.farmerActive, scroll);
    if (farmerEvent & FARMER_NET_THROW) events |= EVENT_NET_THROW;

    hazards.update(STEP, scroll);
    pickups.update(STEP, scroll);

    if (tickPanic(panic, state, STEP)) {
      state.player.stumble = PLAYER.stumbleSeconds;
      state.player.ruffle = 1;
      events |= EVENT_STUMBLE;
    }

    const turkeyEvents = turkeySystem.step(STEP, input);
    if (turkeyEvents & TURKEY_JUMP) events |= EVENT_JUMP;
    if (turkeyEvents & TURKEY_DOUBLE_FLAP) events |= EVENT_DOUBLE_FLAP;

    spawnTimedPickups(STEP);
    events |= spawnHazardIfDue(STEP);
    events |= resolveCollisions();

    if (state.status === STATUS_RUNNING && stageProgress(state) >= 1) events |= advanceStage();
    return events;
  }

  reset();
  return {
    state,
    reset,
    step,
    setShotStage,
    failNow,
    currentStage,
    stageProgress: () => stageProgress(state),
    farmerActive: () => farmerActive(state),
  };
}
