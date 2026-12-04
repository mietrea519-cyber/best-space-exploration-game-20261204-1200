// Starfall Survey — bootstrap, game loop and state machine.
// A survey skiff maps the Veridia Belt: scan seven worlds, recover three
// artifacts, and bring the haul home to Halcyon Gate before the clock dies.
import { buildWorld, MISSION_SECONDS } from './world.js';
import { createShip, updateShip, shipSpeed, nearestWorld, SHIP } from './ship.js';
import { createScan, canScan, startScan, updateScan } from './scan.js';
import { createLog, addLog, clearLog } from './log.js';
import { updateHud, formatClock, toast } from './hud.js';
import { render, renderMinimap } from './render.js';
import { createInput, bindInput, pressed } from './input.js';
import {
  clickSound,
  scanPing,
  discoverySound,
  artifactSound,
  dockSound,
  failSound,
  thrustSound,
  toggleMute,
} from './audio.js';
import { applyShot, computeFinalStats } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const minimap = document.getElementById('minimap');
const overlay = document.getElementById('overlay');

const state = {
  phase: 'title', // title | playing | paused | complete | failed
  world: null,
  ship: null,
  scan: null,
  log: null,
  input: null,
  particles: [],
  credits: 0,
  samples: 0,
  artifacts: 0,
  clockLeft: MISSION_SECONDS,
  camera: { x: 0, y: 0, w: 960, h: 720 },
  time: 0,
  shotMode: null,
  failReason: '',
  finalStats: null,
  lastPingStep: -1,
  wasDocked: false,
};

function initRun() {
  state.world = buildWorld();
  state.ship = createShip(state.world.gate);
  state.scan = createScan();
  state.log = createLog();
  clearLog(state.log);
  state.particles = [];
  state.credits = 0;
  state.samples = 0;
  state.artifacts = 0;
  state.clockLeft = MISSION_SECONDS;
  state.phase = 'title';
  state.failReason = '';
  state.finalStats = null;
  state.lastPingStep = -1;
  state.wasDocked = true;
  state.time = 0;
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 130;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: 1.5 + Math.random() * 2.5,
      life: 0.9 + Math.random() * 0.7,
      maxLife: 1.6,
      color,
    });
  }
}

function updateParticles(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

function clockText() {
  return formatClock(state.clockLeft);
}

function onSurveyComplete(world) {
  state.credits += world.value;
  state.samples += 1;
  addLog(
    state.log,
    clockText(),
    `<b>${world.name}</b> surveyed: ${world.resource}, +${world.value} cr.`,
    'good',
  );
  burst(world.x, world.y, '#8fe388', 26);
  if (world.artifact) {
    state.artifacts += 1;
    addLog(
      state.log,
      clockText(),
      `<b>ARTIFACT RECOVERED on ${world.name}</b> — ${state.artifacts} of 3. The old surveyors left a key here.`,
      'artifact',
    );
    burst(world.x, world.y, '#ffb454', 40);
    artifactSound();
    toast(`ARTIFACT RECOVERED — ${state.artifacts} of 3`);
  } else {
    discoverySound();
    toast(`SURVEYED ${world.name}  +${world.value} cr`);
  }
  addLog(state.log, clockText(), `Clue: ${world.clue}`, '');
  state.lastPingStep = -1;
}

function dockCheck(dt) {
  const { ship, world } = state;
  const dist = Math.hypot(ship.x - world.gate.x, ship.y - world.gate.y);
  const speed = shipSpeed(ship);
  const docked = dist < SHIP.dockRadius && speed < 45;
  if (docked && !state.wasDocked) {
    dockSound();
    if (state.samples > 0) {
      const payout = state.samples * 40;
      state.credits += payout;
      addLog(
        state.log,
        clockText(),
        `Docked at <b>HALCYON GATE</b>: sold ${state.samples} samples for +${payout} cr.`,
        'good',
      );
      state.samples = 0;
    } else {
      addLog(state.log, clockText(), 'Docked at <b>HALCYON GATE</b>. Tanks open — refuelling.', '');
    }
    toast('DOCKED — refuelling');
  }
  if (docked) {
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + 25 * dt);
    ship.docked = true;
  } else {
    ship.docked = false;
  }
  state.wasDocked = docked;
  return docked;
}

function endRun(win, reason) {
  state.phase = win ? 'complete' : 'failed';
  if (!win) failSound();
  if (win) state.finalStats = computeFinalStats(state);
  else state.failReason = reason;
  showOverlay();
}

function showOverlay() {
  if (state.phase === 'title') {
    overlay.innerHTML = `
      <div class="card">
        <h1>STARFALL SURVEY</h1>
        <h2>A SPACE EXPLORATION GAME · VERIDIA BELT</h2>
        <p>Seven worlds. Three lost artifacts. One skiff, one tank of fuel,
           and eight minutes on the mission clock.</p>
        <p>Fly with <b>W A D</b> or click a world to set a course. Press
           <b>E</b> near a world to scan it — each survey pays credits and
           leaves a clue to the next rich signal. Dock at
           <b>Halcyon Gate</b> to refuel and sell samples.</p>
        <p>Bring all <b>3 artifacts</b> home before the clock runs out.</p>
        <button id="launch-btn">LAUNCH ▸</button>
      </div>`;
    document.getElementById('launch-btn').addEventListener('click', startGame);
  } else if (state.phase === 'paused') {
    overlay.innerHTML = `
      <div class="card">
        <h1>PAUSED</h1>
        <p>The belt waits. Press <b>P</b> or click below to keep flying.</p>
        <button id="resume-btn">RESUME ▸</button>
      </div>`;
    document.getElementById('resume-btn').addEventListener('click', () => {
      state.phase = 'playing';
      hideOverlay();
    });
  } else if (state.phase === 'complete') {
    const s = state.finalStats;
    overlay.innerHTML = `
      <div class="card">
        <h1 style="color:#8fe388">SURVEY COMPLETE</h1>
        <h2>ALL THREE ARTIFACTS ABOARD · DOCKED AT HALCYON GATE</h2>
        <div class="stats">
          <div><b>${s.score}</b><span>SCORE</span></div>
          <div><b>${s.credits}</b><span>CREDITS</span></div>
          <div><b>${s.artifacts} / 3</b><span>ARTIFACTS</span></div>
          <div><b>${s.timeLeft}</b><span>TO SPARE</span></div>
        </div>
        <p>The belt is mapped, the keys are home, and the old surveyors'
           road is open again.</p>
        <button id="again-btn">FLY AGAIN ▸</button>
      </div>`;
    document.getElementById('again-btn').addEventListener('click', () => {
      initRun();
      startGame();
    });
  } else if (state.phase === 'failed') {
    overlay.innerHTML = `
      <div class="card">
        <h1 class="warn">MISSION FAILED</h1>
        <h2>${state.failReason}</h2>
        <p>Credits banked: <b>${state.credits}</b> · Artifacts: <b>${state.artifacts} / 3</b> ·
           Worlds surveyed: <b>${state.world.worlds.filter((w) => w.scanned).length} / 7</b></p>
        <p>The belt keeps its secrets — for now. Fly again and spend the fuel wiser.</p>
        <button id="again-btn">FLY AGAIN ▸</button>
      </div>`;
    document.getElementById('again-btn').addEventListener('click', () => {
      initRun();
      startGame();
    });
  }
}

function hideOverlay() {
  overlay.innerHTML = '';
}

function startGame() {
  if (state.phase === 'title' || state.phase === 'complete' || state.phase === 'failed') {
    if (state.phase !== 'title') initRun();
    state.phase = 'playing';
    hideOverlay();
    addLog(state.log, clockText(), 'Launched from <b>HALCYON GATE</b>. The belt is open.', '');
    clickSound();
  }
}

function targetName() {
  const ap = state.ship.autopilot;
  if (!ap) return state.ship.docked ? 'HALCYON GATE (docked)' : '';
  return ap.worldId
    ? state.world.worlds.find((w) => w.id === ap.worldId)?.name
      || (ap.worldId === 'gate' ? 'HALCYON GATE' : '')
    : 'custom course';
}

function handleClick(point) {
  if (state.phase !== 'playing') return;
  const { ship, world } = state;
  // Clicked a world (or the Gate)? Fly to a stand-off point at its edge.
  const bodies = [...world.worlds, world.gate];
  for (const b of bodies) {
    const d = Math.hypot(point.x - b.x, point.y - b.y);
    if (d < b.radius + 40) {
      const ang = Math.atan2(ship.y - b.y, ship.x - b.x);
      const standOff = b.radius + 110;
      ship.autopilot = {
        x: b.x + Math.cos(ang) * standOff,
        y: b.y + Math.sin(ang) * standOff,
        worldId: b.id,
      };
      clickSound();
      toast(`COURSE SET — ${b.name}`);
      return;
    }
  }
  ship.autopilot = { x: point.x, y: point.y, worldId: null };
  clickSound();
}

function tryScan() {
  if (state.phase !== 'playing') return;
  const { world: near } = nearestWorld(state.ship, state.world.worlds);
  if (canScan(state.ship, near, state.scan)) {
    startScan(state.scan, near);
    toast(`SCANNING ${near.name}…`);
  } else if (near && near.scanned) {
    toast(`${near.name} already surveyed`);
  } else {
    toast('No unscanned world in scan range — fly closer');
  }
}

function resize() {
  const stage = canvas.parentElement;
  canvas.width = Math.max(320, stage.clientWidth);
  canvas.height = Math.max(240, stage.clientHeight);
  state.camera.w = canvas.width;
  state.camera.h = canvas.height;
}

function updateCamera() {
  const cam = state.camera;
  const focus = state.phase === 'title' ? state.world.gate : state.ship;
  cam.x = Math.max(0, Math.min(state.world.width - cam.w, focus.x - cam.w / 2));
  cam.y = Math.max(0, Math.min(state.world.height - cam.h, focus.y - cam.h / 2));
  if (state.world.width < cam.w) cam.x = (state.world.width - cam.w) / 2;
  if (state.world.height < cam.h) cam.y = (state.world.height - cam.h) / 2;
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  const input = state.input;

  if (pressed(input, 'KeyM')) {
    const muted = toggleMute();
    toast(muted ? 'Sound off' : 'Sound on');
  }
  if (pressed(input, 'KeyR') && state.phase !== 'title') {
    initRun();
    startGame();
  }
  if (state.phase === 'title' && (pressed(input, 'Enter') || pressed(input, 'Space'))) {
    startGame();
  }
  if (pressed(input, 'KeyP')) {
    if (state.phase === 'playing') {
      state.phase = 'paused';
      showOverlay();
    } else if (state.phase === 'paused') {
      state.phase = 'playing';
      hideOverlay();
    }
  }
  if (state.phase === 'playing') {
    if (pressed(input, 'KeyE') || pressed(input, 'Space')) tryScan();
    if (input.thrust || input.left || input.right) state.ship.autopilot = null;
    if (input.click) {
      handleClick(input.click);
      input.click = null;
    } else {
      input.click = null;
    }

    updateShip(state.ship, input, dt);
    if (state.shotMode === 'play') state.ship.thrusting = true;
    if (state.ship.thrusting) thrustSound(state.time);

    const finished = updateScan(state.scan, state.ship, dt);
    if (finished) onSurveyComplete(finished);
    if (state.scan.active) {
      const step = Math.floor(state.scan.progress * 8);
      if (step !== state.lastPingStep) {
        state.lastPingStep = step;
        scanPing(state.scan.progress);
      }
    }

    state.clockLeft -= dt;
    const docked = dockCheck(dt);

    // Win: all three artifacts aboard and docked at home.
    if (state.artifacts >= 3 && docked) {
      endRun(true);
    } else if (state.clockLeft <= 0) {
      state.clockLeft = 0;
      endRun(false, 'THE MISSION CLOCK RAN OUT');
    } else if (
      state.ship.fuel <= 0 &&
      shipSpeed(state.ship) < 15 &&
      !docked &&
      Math.hypot(state.ship.x - state.world.gate.x, state.ship.y - state.world.gate.y) > SHIP.dockRadius
    ) {
      endRun(false, 'STRANDED — OUT OF FUEL, FAR FROM HOME');
    }
  }

  updateParticles(dt);
  updateCamera();
  render(ctx, state, state.camera, state.time);
  renderMinimap(minimap, state);
  updateHud({
    ship: state.ship,
    credits: state.credits,
    samples: state.samples,
    artifacts: state.artifacts,
    clockLeft: state.clockLeft,
    targetName: targetName(),
  });
  requestAnimationFrame(frame);
}

function boot() {
  initRun();
  state.input = createInput();
  bindInput(state.input, canvas, (sx, sy) => ({
    x: sx + state.camera.x,
    y: sy + state.camera.y,
  }));
  window.addEventListener('resize', resize);
  resize();

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'play' || shot === 'end') {
    applyShot(state, shot);
  }
  if (state.phase === 'title' || state.phase === 'complete' || state.phase === 'failed') {
    showOverlay();
  }
  // If the shot is 'play' the phase is already 'playing'; no overlay.
  requestAnimationFrame(frame);
}

boot();
