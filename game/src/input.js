// Keyboard and pointer input. Held keys become an axis and duck state; one-shot
// presses (jump, confirm, pause, mute) are queued and consumed by the loop so no
// press between fixed steps is lost.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const JUMP = new Set(['ArrowUp', 'KeyW', 'Space']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  let left = false;
  let right = false;
  let duck = false;
  let jump = 0;
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (DOWN.has(event.code)) duck = true;
    else if (JUMP.has(event.code)) {
      if (!event.repeat) jump = 1;
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (!event.repeat) {
      actions |= ACTION_CONFIRM;
    }
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (DOWN.has(event.code)) duck = false;
  });

  window.addEventListener('blur', () => {
    left = false;
    right = false;
    duck = false;
    jump = 0;
  });

  target.addEventListener('pointerdown', () => {
    actions |= ACTION_CONFIRM;
  });

  return {
    axis() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    duckHeld() {
      return duck;
    },
    jumpPressed() {
      const pressed = jump;
      jump = 0;
      return pressed;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
