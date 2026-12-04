// The Veridia Belt: every world worth reaching, its resource, its value,
// and the clue its survey leaves behind. The clue chain walks the pilot
// around the whole map: each discovery names the next richest signal.
import { mulberry32, range } from './rng.js';

export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 2400;
export const SCAN_RANGE = 260;
export const SCAN_SECONDS = 2.0;
export const MISSION_SECONDS = 8 * 60;

const WORLD_DEFS = [
  {
    id: 'veyra', name: 'VEYRA', kind: 'Dune world', x: 1500, y: 520, radius: 64,
    color: '#d9a05b', dark: '#8a5a28', glow: 'rgba(217,160,91,0.35)',
    resource: 'Sunspice dunes', value: 120,
    blurb: 'wind-carved dunes hide sunspice, a spice worth a fortune back home.',
    clue: 'Spectrometer catches a helium shimmer spinward — KESTREL RING glints in the dark.',
  },
  {
    id: 'talos', name: 'TALOS MINOR', kind: 'Cratered rock', x: 2430, y: 720, radius: 52,
    color: '#9aa3ad', dark: '#565e66', glow: 'rgba(154,163,173,0.30)',
    resource: 'Ferrite veins', value: 90,
    blurb: 'old impacts cracked the crust open; ferrite veins run like rivers.',
    clue: 'A warm current tugs the compass south — ILYS, the blue one, is calling.',
  },
  {
    id: 'ilys', name: 'ILYS', kind: 'Ocean world', x: 2720, y: 1620, radius: 72,
    color: '#3f8fd2', dark: '#1d4e7d', glow: 'rgba(63,143,210,0.40)',
    resource: 'Abyssal kelp', value: 150,
    blurb: 'abyssal kelp glows under the ice caps; the harvesters will pay well.',
    clue: 'The kelp hums at a frequency the old charts mark near the ringed giant — KESTREL RING.',
  },
  {
    id: 'kestrel', name: 'KESTREL RING', kind: 'Ringed gas giant', x: 1180, y: 1980, radius: 88,
    color: '#c98f4e', dark: '#7a4d22', glow: 'rgba(201,143,78,0.40)',
    resource: 'Helium-3 wisps', value: 200, artifact: true,
    blurb: 'helium-3 wisps drift through the rings — and something older sleeps in them.',
    clue: 'The ring ice sings back: a heat bloom burns on EMBERLINE, far to the east.',
  },
  {
    id: 'emberline', name: 'EMBERLINE', kind: 'Volcanic world', x: 1980, y: 1930, radius: 60,
    color: '#e05a33', dark: '#7d2410', glow: 'rgba(224,90,51,0.40)',
    resource: 'Magma glass', value: 170, artifact: true,
    blurb: 'rivers of magma glass cool into blades sharp enough to cut starlight.',
    clue: 'Magma glass focuses starlight into a needle pointing north — NADIR, the ice world.',
  },
  {
    id: 'nadir', name: 'NADIR', kind: 'Ice world', x: 2920, y: 2150, radius: 58,
    color: '#bfe3ef', dark: '#5d8ea3', glow: 'rgba(191,227,239,0.35)',
    resource: 'Old signal cache', value: 260, artifact: true,
    blurb: 'beneath the ice, a cache of signals from a survey that never came home.',
    clue: 'The cache decodes one last coordinate: spore forests bloom on PELL, west of here.',
  },
  {
    id: 'pell', name: 'PELL', kind: 'Jungle world', x: 880, y: 1380, radius: 66,
    color: '#5da864', dark: '#2c5c33', glow: 'rgba(93,168,100,0.38)',
    resource: 'Spore forests', value: 110,
    blurb: 'spore forests drift in slow green storms; the air itself is worth bottling.',
    clue: 'The spores settle. The belt is mapped — bring the haul home to HALCYON GATE.',
  },
];

export function buildWorld() {
  const rand = mulberry32(20261204);
  const stars = [];
  for (let i = 0; i < 520; i++) {
    stars.push({
      x: rand() * WORLD_WIDTH,
      y: rand() * WORLD_HEIGHT,
      r: range(rand, 0.5, 1.8),
      twinkle: range(rand, 0, Math.PI * 2),
      layer: Math.floor(rand() * 3),
    });
  }
  const dust = [];
  for (let i = 0; i < 90; i++) {
    dust.push({
      x: rand() * WORLD_WIDTH,
      y: rand() * WORLD_HEIGHT,
      r: range(rand, 1.5, 4),
      a: range(rand, 0.04, 0.10),
    });
  }
  const worlds = WORLD_DEFS.map((def) => ({
    ...def,
    scanned: false,
    craters: Array.from({ length: 9 }, () => ({
      dx: range(rand, -0.6, 0.6) * def.radius,
      dy: range(rand, -0.6, 0.6) * def.radius,
      r: range(rand, 3, 9),
    })),
  }));
  const gate = {
    id: 'gate', name: 'HALCYON GATE', kind: 'Home station',
    x: 420, y: 1200, radius: 46,
  };
  return { stars, dust, worlds, gate, width: WORLD_WIDTH, height: WORLD_HEIGHT };
}

export function unscannedWorlds(world) {
  return world.worlds.filter((w) => !w.scanned);
}

export function richestUnscanned(world) {
  const rest = unscannedWorlds(world);
  if (rest.length === 0) return null;
  return rest.reduce((a, b) => (b.value > a.value ? b : a));
}
