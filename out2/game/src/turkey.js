// The player turkey: a small platformer body with run, jump, double-flap, duck,
// stumble and temporary invincibility. No drawing lives here.
import { FIELD, PLAYER } from './config.js';

export const TURKEY_JUMP = 1;
export const TURKEY_DOUBLE_FLAP = 2;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function createTurkey() {
  const turkey = {
    x: PLAYER.x,
    y: FIELD.groundY - PLAYER.height,
    width: PLAYER.width,
    height: PLAYER.height,
    vy: 0,
    onGround: true,
    ducking: false,
    flapJumps: 0,
    stumble: 0,
    invulnerable: 0,
    wishbone: 0,
    feathers: 0,
    phase: 0,
    ruffle: 0,
  };

  function reset() {
    turkey.x = PLAYER.x;
    turkey.y = FIELD.groundY - PLAYER.height;
    turkey.width = PLAYER.width;
    turkey.height = PLAYER.height;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.ducking = false;
    turkey.flapJumps = 0;
    turkey.stumble = 0;
    turkey.invulnerable = 0;
    turkey.wishbone = 0;
    turkey.feathers = 0;
    turkey.phase = 0;
    turkey.ruffle = 0;
  }

  /** Advance by one fixed step. `input` has axis (-1/0/1), jump (one-shot) and duck (held). */
  function step(dt, input) {
    let events = 0;
    const direction = input.axis;
    const wantDuck = Boolean(input.duck && turkey.onGround);

    if (wantDuck !== turkey.ducking) {
      turkey.ducking = wantDuck;
      turkey.height = wantDuck ? PLAYER.duckHeight : PLAYER.height;
      turkey.y = FIELD.groundY - turkey.height;
    }

    const slow = turkey.stumble > 0 ? PLAYER.stumbleSlow : 1;
    const horizontal = direction * PLAYER.runSpeed * slow;
    turkey.x = clamp(turkey.x + horizontal * dt, 40, FIELD.width - turkey.width - 40);
    turkey.phase += dt * ((turkey.onGround ? 1 : 0.55) * 9 + Math.abs(direction) * 6);

    if (input.jump) {
      if (turkey.onGround) {
        turkey.vy = -PLAYER.jumpSpeed;
        turkey.onGround = false;
        turkey.ducking = false;
        turkey.height = PLAYER.height;
        turkey.y = FIELD.groundY - turkey.height;
        turkey.flapJumps = 1;
        events |= TURKEY_JUMP;
      } else if (turkey.flapJumps < 2) {
        turkey.vy = -PLAYER.doubleFlapSpeed;
        turkey.flapJumps += 1;
        events |= TURKEY_DOUBLE_FLAP;
      }
    }

    if (!turkey.onGround) {
      turkey.vy = Math.min(PLAYER.maxFall, turkey.vy + PLAYER.gravity * dt);
      turkey.y += turkey.vy * dt;
      if (turkey.y >= FIELD.groundY - turkey.height) {
        turkey.y = FIELD.groundY - turkey.height;
        if (turkey.onGround === false) turkey.flapJumps = 0;
        turkey.onGround = true;
        turkey.vy = 0;
      }
    }

    turkey.stumble = Math.max(0, turkey.stumble - dt);
    turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
    turkey.wishbone = Math.max(0, turkey.wishbone - dt);
    turkey.ruffle = Math.max(0, turkey.ruffle - dt * 4);
    return events;
  }

  return { turkey, reset, step };
}
