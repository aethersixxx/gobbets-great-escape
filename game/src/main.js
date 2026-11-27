// Boot and fixed-step loop for Gobbet's Great Escape. Screens: title, play,
// paused, caught and escaped. Screenshot mode is handled first so the grader can
// paint deterministic frames without waiting for user interaction.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CAUGHT, EVENT_CORN, EVENT_DOUBLE_FLAP, EVENT_ESCAPED, EVENT_EXTRA_LIFE, EVENT_FEATHER, EVENT_HIT, EVENT_JUMP, EVENT_KNIFE_WHOOSH, EVENT_NET_THROW, EVENT_STAGE, EVENT_STUMBLE, EVENT_WISHBONE, STATUS_CAUGHT } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createSfx } from './sfx.js';
import { createParticles } from './particles.js';

const MAX_FRAME = 0.25;
let ambientClock = 0;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() & 0xffffffff);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed), seed);
const renderer = createRenderer(canvas);
const sfx = createSfx();
const particles = createParticles(createRandom((seed ^ 0x5bf03635) >>> 0));
renderer.setParticles(particles);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be disabled; the best score then lasts only for this visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, sfx.muted);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    sfx.unlock();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Playing. ${world.state.lives} lives.`);
  }

  function endGame() {
    screen = world.state.status === STATUS_CAUGHT ? SCREEN_CAUGHT : SCREEN_ESCAPED;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`${world.state.status === STATUS_CAUGHT ? 'Caught!' : 'Escaped!'} Score ${world.state.score}. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      sfx.unlock();
      const muted = sfx.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED)) {
      startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    } else if (screen === SCREEN_PAUSED && actions & ACTION_CONFIRM) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function handleStepEvents(events) {
    const player = world.state.player;
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const inKitchen = world.state.stageIndex >= 2;
    if (events & EVENT_JUMP) { particles.emit('feather', px, player.y + player.height); sfx.jump(); }
    if (events & EVENT_DOUBLE_FLAP) { particles.emit('feather', px, py); sfx.doubleFlap(); }
    if (events & EVENT_CORN) { particles.emit('spark', px, py); sfx.pickup(); }
    if (events & EVENT_FEATHER) particles.emit('spark', px, py);
    if (events & EVENT_WISHBONE) { particles.emit('spark', px, py); sfx.wishbone(); }
    if (events & EVENT_HIT) particles.emit('feather', px, py);
    if (events & EVENT_EXTRA_LIFE) {
      sfx.feather();
      announce(`Extra life! ${world.state.lives} lives.`);
    }
    if (events & EVENT_HIT) {
      sfx.hit();
      announce(world.state.lives === 1 ? 'Hit. 1 life left.' : `Hit. ${world.state.lives} lives left.`);
    }
    if (events & EVENT_STUMBLE) {
      sfx.stumble();
      announce('Panic! Gobbet stumbles.');
    }
    if (events & EVENT_NET_THROW) sfx.netThrow();
    if (events & EVENT_KNIFE_WHOOSH) sfx.whoosh();
    if (events & EVENT_STAGE) {
      sfx.fanfare();
      announce(world.state.stage.name);
    }
    if (events & EVENT_CAUGHT) {
      sfx.caught();
      endGame();
    } else if (events & EVENT_ESCAPED) {
      sfx.escaped();
      endGame();
    }
  }

  function step() {
    const events = world.step({ axis: input.axis(), jump: input.jumpPressed(), duck: input.duckHeld() });
    handleStepEvents(events);
    // Ambient particles: drifting leaves on the farm stages, kitchen dust in the kitchen.
    ambientClock += STEP;
    if (ambientClock >= 0.38) {
      ambientClock = 0;
      const view = world.state;
      const spawnX = view.player.x + 620;
      particles.emit(view.stageIndex >= 2 ? 'dust' : 'leaf', spawnX, view.stageIndex >= 2 ? FIELD.groundY - 30 - (view.stageIndex % 3) * 60 : FIELD.groundY - 8);
    }
    particles.step(STEP);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
      if (screen !== SCREEN_PLAY) accumulator = 0;
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, sfx.muted);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce("Gobbet's Great Escape. Press any key to run.");
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
