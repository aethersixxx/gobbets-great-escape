// Screenshot staging behind ?shot=NAME&seed=N. It advances the real world by a
// fixed number of deterministic steps, then returns the screen to paint twice
// before setting window.__shotReady. No browser interaction and all randomness is seeded.
import { STEP } from './config.js';
import { HAZARD_FENCE, HAZARD_KNIFE, HAZARD_OVEN, HAZARD_PUMPKIN } from './hazards.js';
import { PICKUP_CORN, PICKUP_FEATHER, PICKUP_WISHBONE } from './pickups.js';
import { SCREEN_CAUGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function idleInput() {
  return { axis: 0, jump: false, duck: false };
}

function runSteps(world, seconds, input) {
  const steps = Math.max(1, Math.round(seconds / STEP));
  for (let i = 0; i < steps; i += 1) {
    const events = world.step(input);
    if (events & (256 | 512)) break;
  }
  return world.state;
}

function placePickup(p, kind, x, y, w, h, phase = 0) {
  Object.assign(p, { active: true, kind, x, y, w, h, phase });
}

function placeGroundHazard(h, kind, x, y, w, height, extra = {}) {
  Object.assign(h, {
    active: true,
    kind,
    x,
    y,
    w,
    h: height,
    baseY: y,
    vx: 0,
    phase: 0,
    rot: 0,
    swoop: 0,
    sweep: 0,
    cycleSpeed: 0,
    burst: false,
    duckSafe: false,
    ...extra,
  });
}

/** Set `world` to a stageable screenshot scene and return its draw settings. */
export function stageShot(name, world) {
  if (name === 'kitchen') {
    world.setShotStage(2, 0.78);
    runSteps(world, 0.42, idleInput());
    const state = world.state;
    state.score = 620;
    state.panic.meter = 0.82;
    state.panic.vignette = 0.46;
    state.panic.ruffle = Math.max(state.panic.ruffle, 0.26);
    state.pickups.clear();
    state.hazards.clear();
    state.farmer.farmer.net.active = false;
    state.player.x = 490;
    state.player.y = 530;
    state.player.width = 84;
    state.player.height = 72;
    state.player.ducking = false;
    state.player.onGround = true;
    placeGroundHazard(state.hazards.pool[0], HAZARD_KNIFE, 440, 526, 22, 30, {
      phase: 2.3,
      sweep: 34,
      duckSafe: true,
    });
    placeGroundHazard(state.hazards.pool[1], HAZARD_OVEN, 580, 482, 78, 120, {
      phase: 1.8,
      cycleSpeed: 4.4,
      burst: true,
    });
    placePickup(state.pickups.pool[0], PICKUP_WISHBONE, 780, 508, 46, 42, 0.9);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'caught' || name === 'end') {
    world.setShotStage(0, 0.17);
    runSteps(world, 0.5, idleInput());
    world.state.score = 1240;
    world.failNow();
    return { screen: SCREEN_CAUGHT, best: 1240 };
  }
  if (name === 'farm' || name === 'play') {
    world.setShotStage(0, 0.27);
    runSteps(world, 0.45, idleInput());
    const state = world.state;
    state.score = 340;
    state.panic.meter = 0.52;
    state.panic.vignette = 0.30;
    state.panic.ruffle = Math.max(state.panic.ruffle, 0.2);
    state.pickups.clear();
    state.hazards.clear();
    placePickup(state.pickups.pool[0], PICKUP_CORN, 430, 552, 38, 24, 1.2);
    placePickup(state.pickups.pool[1], PICKUP_CORN, 512, 570, 38, 24, 4.7);
    placePickup(state.pickups.pool[2], PICKUP_FEATHER, 636, 448, 32, 34, 1.9);
    placeGroundHazard(state.hazards.pool[0], HAZARD_FENCE, 782, 496, 84, 106);
    placeGroundHazard(state.hazards.pool[1], HAZARD_PUMPKIN, 1036, 552, 64, 50, { phase: 1.7, rot: 10, vx: -85 });
    const farmer = state.farmer.farmer;
    farmer.x = 165;
    farmer.y = 506;
    farmer.phase = 1.1;
    farmer.active = true;
    farmer.net.active = true;
    farmer.net.x = 484;
    farmer.net.y = 386;
    farmer.net.vy = -72;
    farmer.net.phase = 2.5;
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  world.setShotStage(0, 0.08);
  runSteps(world, 0.12, idleInput());
  return { screen: SCREEN_TITLE, best: 850 };
}
