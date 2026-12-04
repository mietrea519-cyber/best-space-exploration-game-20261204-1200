// Screenshot presets: the same game, fast-forwarded into the states its
// maker photographs — title, mid-flight survey, mission complete.
// Every preset is built from the game's own state; the loop keeps running
// and renders them live, exactly as a player would reach them.
import { addLog } from './log.js';
import { formatClock } from './hud.js';

function worldById(world, id) {
  return world.worlds.find((w) => w.id === id);
}

function markSurveyed(world, id) {
  const w = worldById(world, id);
  if (w) w.scanned = true;
  return w;
}

export function applyShot(state, mode) {
  state.shotMode = mode;
  const { world, ship, log } = state;
  if (mode === 'start') {
    state.phase = 'title';
    ship.x = world.gate.x + 90;
    ship.y = world.gate.y;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = 0;
    ship.docked = true;
    addLog(log, '08:00', 'Survey skiff <b>SS Kestrel</b> docked at HALCYON GATE.', '');
    addLog(log, '08:00', 'Briefing: survey the belt, find the <b>3 artifacts</b>, come home.', '');
    return;
  }

  if (mode === 'play') {
    state.phase = 'playing';
    const veyra = markSurveyed(world, 'veyra');
    const kestrel = markSurveyed(world, 'kestrel');
    void veyra;
    void kestrel;
    state.credits = 320;
    state.samples = 2;
    state.artifacts = 1;
    state.clockLeft = 402; // 06:42
    ship.fuel = 62;
    ship.x = 2350;
    ship.y = 950;
    ship.vx = 12;
    ship.vy = -8;
    ship.angle = Math.atan2(720 - 950, 2430 - 2350);
    ship.docked = false;
    ship.autopilot = null;
    const talos = worldById(world, 'talos');
    state.scan.active = true;
    state.scan.world = talos;
    state.scan.progress = 0.15;
    addLog(log, '07:52', 'Launched from <b>HALCYON GATE</b>. The belt is open.', '');
    addLog(log, '07:31', '<b>VEYRA</b> surveyed: Sunspice dunes secured, +120 cr.', 'good');
    addLog(
      log,
      '07:05',
      '<b>KESTREL RING</b> surveyed: Helium-3 wisps, +200 cr. <b>ARTIFACT RECOVERED — the First Key.</b>',
      'artifact',
    );
    addLog(log, '06:42', 'Closing on <b>TALOS MINOR</b> — sweep running, hold steady…', '');
    return;
  }

  if (mode === 'end') {
    state.phase = 'complete';
    for (const w of world.worlds) w.scanned = true;
    state.credits = 1100;
    state.samples = 7;
    state.artifacts = 3;
    state.clockLeft = 95; // 01:35 to spare
    ship.fuel = 34;
    ship.x = world.gate.x + 90;
    ship.y = world.gate.y;
    ship.vx = 0;
    ship.vy = 0;
    ship.angle = Math.PI;
    ship.docked = true;
    ship.autopilot = null;
    state.finalStats = computeFinalStats(state);
    addLog(log, '07:52', 'Launched from <b>HALCYON GATE</b>. The belt is open.', '');
    addLog(log, '05:10', '<b>NADIR</b> surveyed: Old signal cache, +260 cr. <b>ARTIFACT RECOVERED — the Third Key.</b>', 'artifact');
    addLog(log, '02:20', 'All three artifacts aboard. Setting course for home.', 'good');
    addLog(log, '01:35', 'Docked at <b>HALCYON GATE</b>. Survey complete — the belt is mapped.', 'good');
    return;
  }
}

export function computeFinalStats(state) {
  const timeBonus = Math.round(state.clockLeft);
  const score = state.credits + state.artifacts * 250 + timeBonus;
  return {
    credits: state.credits,
    artifacts: state.artifacts,
    samples: state.samples,
    timeLeft: formatClock(state.clockLeft),
    score,
  };
}
