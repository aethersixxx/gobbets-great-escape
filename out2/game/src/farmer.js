// The chunky farmer chases a little behind Gobbet early in each stage and
// lobs a rope net. He is a simulation object only; sprites.js draws him.
import { FIELD, NET } from './config.js';

export const FARMER_NET_THROW = 1;

export function createFarmer() {
  const farmer = {
    x: 120,
    y: FIELD.groundY - 96,
    phase: 0,
    cooldown: NET.first,
    active: false,
    net: { active: false, x: 0, y: NET.y, vx: 0, vy: 0, phase: 0 },
  };

  function reset() {
    farmer.x = 120;
    farmer.y = FIELD.groundY - 96;
    farmer.phase = 0;
    farmer.cooldown = NET.first;
    farmer.active = false;
    farmer.net.active = false;
    farmer.net.x = 0;
    farmer.net.y = NET.y;
    farmer.net.vx = 0;
    farmer.net.vy = 0;
    farmer.net.phase = 0;
  }

  function throwNet(turkey) {
    const net = farmer.net;
    net.active = true;
    net.x = farmer.x + 52;
    net.y = NET.y;
    net.vx = NET.speed;
    net.vy = -350;
    net.phase = 0;
  }

  /** Returns FARMER_NET_THROW on the step a net leaves the farmer's hand. */
  function step(dt, turkey, active, scrollingSpeed) {
    let events = 0;
    farmer.active = active;

    if (farmer.active) {
      const targetX = Math.max(90, Math.min(FIELD.width - 200, turkey.x - 158));
      farmer.x += (targetX - farmer.x) * Math.min(1, dt * 7);
      farmer.y = FIELD.groundY - 96 + Math.sin(farmer.phase * 0.5) * 3;
      farmer.phase += dt * 2;
      farmer.cooldown -= dt;
      if (farmer.cooldown <= 0) {
        throwNet(turkey);
        farmer.cooldown = NET.cooldown;
        events |= FARMER_NET_THROW;
      }
    }

    const net = farmer.net;
    if (net.active) {
      net.x += (net.vx + scrollingSpeed) * dt;
      net.vy += NET.gravity * dt;
      net.y += net.vy * dt;
      net.phase += dt * 8;
      if (net.x > FIELD.width + 120 || net.y > FIELD.groundY + 80) net.active = false;
    }

    return events;
  }

  return { farmer, reset, step };
}
