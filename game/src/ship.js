// The survey ship: thrust, drift and autopilot. Flying is Newtonian —
// thrust only changes velocity, so every burn is a decision about fuel.
export const SHIP = {
  thrustAccel: 150,
  turnRate: 3.4,
  maxSpeed: 280,
  fuelBurn: 7,
  fuelMax: 100,
  dockRadius: 110,
};

export function createShip(gate) {
  return {
    x: gate.x + 90,
    y: gate.y,
    vx: 0,
    vy: 0,
    angle: 0,
    fuel: SHIP.fuelMax,
    docked: true,
    thrusting: false,
    trail: [],
    autopilot: null, // { x, y, worldId } or null
  };
}

function angleTo(fromX, fromY, toX, toY) {
  return Math.atan2(toY - fromY, toX - fromX);
}

function angleDiff(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function updateShip(ship, input, dt) {
  ship.thrusting = false;
  let turn = 0;
  if (input.left) turn -= 1;
  if (input.right) turn += 1;

  // Autopilot: steer toward the target, burn only when roughly lined up,
  // and cut the burn early so drift carries the ship the last stretch.
  let wantThrust = input.thrust;
  if (ship.autopilot) {
    const dx = ship.autopilot.x - ship.x;
    const dy = ship.autopilot.y - ship.y;
    const dist = Math.hypot(dx, dy);
    const speed = Math.hypot(ship.vx, ship.vy);
    if (dist < 70) {
      ship.autopilot = null;
    } else {
      const want = angleTo(ship.x, ship.y, ship.autopilot.x, ship.autopilot.y);
      const diff = angleDiff(ship.angle, want);
      turn = Math.abs(diff) > 0.06 ? Math.sign(diff) : 0;
      const braking = dist < 260 && speed > 60;
      wantThrust = Math.abs(diff) < 0.5 && !braking;
    }
  }

  ship.angle += turn * SHIP.turnRate * dt;

  if (wantThrust && ship.fuel > 0) {
    ship.thrusting = true;
    ship.vx += Math.cos(ship.angle) * SHIP.thrustAccel * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrustAccel * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
  }

  // Gentle drag keeps drift honest without killing it.
  ship.vx *= Math.pow(0.995, dt * 60);
  ship.vy *= Math.pow(0.995, dt * 60);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(20, Math.min(3180, ship.x));
  ship.y = Math.max(20, Math.min(2380, ship.y));

  ship.trail.push({ x: ship.x, y: ship.y, life: 1 });
  if (ship.trail.length > 46) ship.trail.shift();
  for (const p of ship.trail) p.life -= dt * 1.4;
  ship.trail = ship.trail.filter((p) => p.life > 0);

  return speed;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

export function nearestWorld(ship, worlds) {
  let best = null;
  let bestDist = Infinity;
  for (const w of worlds) {
    const d = Math.hypot(w.x - ship.x, w.y - ship.y) - w.radius;
    if (d < bestDist) {
      bestDist = d;
      best = w;
    }
  }
  return { world: best, dist: bestDist };
}
