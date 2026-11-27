// Tiny synthesized sound effects, no asset files and no network. The first
// call to unlock() creates an AudioContext (browsers require a user gesture).
import { createRandom } from './random.js';

export function createSfx() {
  let context = null;
  let muted = false;
  let noiseBuffer = null;
  const random = createRandom(0x5eed1eaf);

  function ready() {
    if (!context) return false;
    if (context.state === 'suspended') context.resume();
    return true;
  }

  function tone(frequency, duration, type = 'sine', volume = 0.07, slideTo = frequency, delay = 0) {
    if (muted || !context) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function noise(duration, volume = 0.08, delay = 0) {
    if (muted || !context) return;
    if (!noiseBuffer) {
      const length = Math.floor(context.sampleRate * 0.3);
      noiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = random() * 2 - 1;
    }
    const start = context.currentTime + delay;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = noiseBuffer;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(gain).connect(context.destination);
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  return {
    unlock() {
      if (!context) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        context = new AudioContext();
      }
      if (context.state === 'suspended') context.resume();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      if (!ready()) return;
      tone(170, 0.1, 'triangle', 0.05, 90);
    },
    doubleFlap() {
      if (!ready()) return;
      tone(240, 0.09, 'triangle', 0.05, 120);
    },
    pickup() {
      if (!ready()) return;
      tone(660, 0.06, 'sine', 0.045, 880);
      tone(990, 0.08, 'sine', 0.04, 1180, 0.06);
    },
    feather() {
      if (!ready()) return;
      tone(740, 0.07, 'sine', 0.04, 1040);
      tone(1170, 0.1, 'sine', 0.035, 1560, 0.07);
    },
    wishbone() {
      if (!ready()) return;
      tone(520, 0.08, 'sine', 0.04, 780);
      tone(780, 0.12, 'sine', 0.04, 1160, 0.08);
    },
    hit() {
      if (!ready()) return;
      noise(0.16, 0.11);
      tone(150, 0.16, 'square', 0.05, 70);
    },
    stumble() {
      if (!ready()) return;
      tone(130, 0.12, 'sawtooth', 0.04, 75);
      noise(0.1, 0.05, 0.02);
    },
    whoosh() {
      if (!ready()) return;
      tone(900, 0.16, 'sawtooth', 0.03, 190);
    },
    netThrow() {
      if (!ready()) return;
      tone(460, 0.2, 'triangle', 0.035, 160);
      noise(0.12, 0.025, 0.03);
    },
    fanfare() {
      if (!ready()) return;
      tone(392, 0.12, 'triangle', 0.05);
      tone(494, 0.12, 'triangle', 0.05, undefined, 0.1);
      tone(587, 0.2, 'triangle', 0.055, undefined, 0.2);
    },
    caught() {
      if (!ready()) return;
      tone(320, 0.18, 'sawtooth', 0.05, 180);
      tone(200, 0.24, 'sawtooth', 0.05, 90, 0.16);
    },
    escaped() {
      if (!ready()) return;
      tone(330, 0.12, 'triangle', 0.05);
      tone(440, 0.12, 'triangle', 0.05, undefined, 0.1);
      tone(554, 0.25, 'triangle', 0.06, undefined, 0.2);
      tone(659, 0.3, 'sine', 0.05, undefined, 0.4);
    },
  };
}
