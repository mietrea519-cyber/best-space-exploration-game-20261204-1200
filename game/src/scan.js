// Scanning: hold still near a world, let the sweep answer, and the world
// gives up its resource, its credits — and, sometimes, an artifact.
import { SCAN_RANGE, SCAN_SECONDS } from './world.js';

export function createScan() {
  return { active: false, world: null, progress: 0 };
}

export function canScan(ship, world, scan) {
  if (scan.active) return false;
  if (!world || world.scanned) return false;
  const dist = Math.hypot(world.x - ship.x, world.y - ship.y) - world.radius;
  return dist <= SCAN_RANGE;
}

export function startScan(scan, world) {
  scan.active = true;
  scan.world = world;
  scan.progress = 0;
}

export function cancelScan(scan) {
  scan.active = false;
  scan.world = null;
  scan.progress = 0;
}

// Returns the finished world, or null while the sweep is still running.
export function updateScan(scan, ship, dt) {
  if (!scan.active || !scan.world) return null;
  const world = scan.world;
  const dist = Math.hypot(world.x - ship.x, world.y - ship.y) - world.radius;
  if (dist > SCAN_RANGE + 40) {
    cancelScan(scan);
    return null;
  }
  scan.progress += dt / SCAN_SECONDS;
  if (scan.progress >= 1) {
    world.scanned = true;
    const finished = world;
    cancelScan(scan);
    return finished;
  }
  return null;
}
