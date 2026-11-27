// Stage order and per-stage helpers. Raw numbers live in config.js.
import { STAGES } from './config.js';

export function getStage(index) {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, index))];
}

/** Distance completed in the current stage as a 0..1 fraction. */
export function stageProgress(state) {
  const stage = getStage(state.stageIndex);
  const local = Math.max(0, state.distance - state.stageBase);
  return Math.max(0, Math.min(1, local / stage.length));
}

/** The farmer is on screen and throwing only during the opening of each stage. */
export function farmerActive(state) {
  return state.status === 0 && stageProgress(state) < getStage(state.stageIndex).farmerUntil;
}

export function stageNumber(state) {
  return state.stageIndex + 1;
}

export function stageBase(index) {
  let total = 0;
  for (let i = 0; i < index; i += 1) total += STAGES[i].length;
  return total;
}

export function milestoneText(state) {
  const next = state.stageIndex + 2;
  return `STAGE ${next}: ${getStage(state.stageIndex + 1).name.replace('STAGE 1: ', '').replace('STAGE 2: ', '').replace('STAGE 3: ', '')}`;
}
