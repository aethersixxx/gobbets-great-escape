// Central tuning for Gobbet's Great Escape. All sizes are in the logical 1280x720
// playfield; the renderer scales it to fit the window.
export const FIELD = { width: 1280, height: 720, groundY: 602, horizonY: 350 };

export const STEP = 1 / 60;

export const PLAYER = {
  x: 250,
  width: 84,
  height: 72,
  duckHeight: 42,
  runSpeed: 430,
  forwardBoost: 120,
  jumpSpeed: 850,
  doubleFlapSpeed: 610,
  gravity: 2450,
  maxFall: 1180,
  stumbleSlow: 0.36,
  stumbleSeconds: 1.05,
  invulnerableSeconds: 1.25,
  wishboneSeconds: 4.0,
};

export const START_LIVES = 3;
export const MAX_LIVES = 5;
export const FEATHER_THRESHOLD = 5;
export const BEST_KEY = 'gobbet-escape.best';

export const PANIC = {
  fillRate: 1.15,
  decayRate: 0.45,
  farmerRange: 390,
  knifeRange: 170,
  flashSeconds: 1.05,
};

export const NET = {
  cooldown: 1.65,
  first: 0.7,
  speed: 560,
  gravity: 1500,
  y: 548,
  width: 66,
  height: 30,
};

export const POOL = { hazards: 72, pickups: 32 };

export const STAGES = [
  {
    id: 'farmyard',
    name: 'STAGE 1: FARM YARD',
    length: 2400,
    speed: 285,
    farmerUntil: 0.52,
    hazardStart: 0.58,
    sky: ['#f6c984', '#e88c52'],
    sun: '#ffdd88',
    farHills: ['#d47a3f', '#b8563c'],
    midHills: ['#9c5a36', '#7c402e'],
    ground: ['#9a5a33', '#6f3c28'],
    groundLine: '#4f2a20',
    accent: '#a63c2c',
    backdrop: '#2d1715',
    hazardKinds: ['pumpkin', 'pumpkin', 'fence'],
    pickups: { cornFirst: 0.7, cornMin: 0.85, cornMax: 1.6, featherFirst: 2.9, featherMin: 4.1, featherMax: 6.4, wishboneFirst: 5.8, wishboneMin: 7.5, wishboneMax: 10.2 },
    hazards: { first: 0.38, min: 0.78, max: 1.42 },
  },
  {
    id: 'field',
    name: 'STAGE 2: HARVEST FIELD',
    length: 3000,
    speed: 355,
    farmerUntil: 0.34,
    hazardStart: 0.40,
    sky: ['#ffb884', '#d15f3f'],
    sun: '#ffc478',
    farHills: ['#b9723f', '#8c452e'],
    midHills: ['#7a432f', '#5d2e26'],
    ground: ['#8c5630', '#5d3424'],
    groundLine: '#402019',
    accent: '#e0a33f',
    backdrop: '#311a16',
    hazardKinds: ['crow', 'scarecrow', 'crow'],
    pickups: { cornFirst: 0.6, cornMin: 0.72, cornMax: 1.45, featherFirst: 2.2, featherMin: 3.7, featherMax: 5.8, wishboneFirst: 5.2, wishboneMin: 6.8, wishboneMax: 9.4 },
    hazards: { first: 0.32, min: 0.62, max: 1.22 },
  },
  {
    id: 'kitchen',
    name: 'STAGE 3: KITCHEN',
    length: 3800,
    speed: 425,
    farmerUntil: 0.20,
    hazardStart: 0.26,
    sky: ['#7e4934', '#4e2928'],
    sun: '#f3bd74',
    farHills: ['#6b3b31', '#452428'],
    midHills: ['#472c29', '#331c22'],
    ground: ['#7c5138', '#51322a'],
    groundLine: '#2d181a',
    accent: '#f0b25a',
    backdrop: '#201316',
    hazardKinds: ['knife', 'oven', 'knife', 'cleaver'],
    pickups: { cornFirst: 0.55, cornMin: 0.7, cornMax: 1.4, featherFirst: 2.1, featherMin: 3.5, featherMax: 5.6, wishboneFirst: 4.8, wishboneMin: 6.5, wishboneMax: 9.0 },
    hazards: { first: 0.30, min: 0.56, max: 1.12 },
  },
];

export const PALETTE = {
  backdrop: '#201316',
  woodDark: '#6a3c28',
  wood: '#8a5230',
  cream: '#f4e3c2',
  creamShadow: '#c9a877',
  tan: '#c98250',
  red: '#c94a3c',
  redDark: '#85281f',
  wattle: '#e04937',
  feather: '#f4c562',
  text: '#fff3d7',
  muted: '#e2c294',
  panel: '#3b221f',
  panelEdge: '#d99359',
  knife: '#d9e2ee',
  handle: '#7a4a26',
  corn: '#ffd74a',
  cornDark: '#c78d24',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
