// The flight HUD: fuel, credits, samples, artifacts, clock, target,
// velocity — the resource figures the pilot flies by.
export function formatClock(secondsLeft) {
  const s = Math.max(0, Math.ceil(secondsLeft));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function updateHud(state) {
  const { ship, credits, samples, artifacts, clockLeft, targetName } = state;
  const fuelBar = document.getElementById('fuel-bar');
  fuelBar.style.width = `${Math.max(0, ship.fuel)}%`;
  fuelBar.classList.toggle('low', ship.fuel < 25);
  document.getElementById('fuel-num').textContent = Math.round(ship.fuel);
  document.getElementById('credits-num').textContent = credits.toLocaleString('en-US');
  document.getElementById('samples-num').textContent = String(samples);
  document.getElementById('artifacts-num').textContent = `${artifacts} / 3`;
  const clockEl = document.getElementById('clock-num');
  clockEl.textContent = formatClock(clockLeft);
  clockEl.style.color = clockLeft < 60 ? '#ff6b6b' : '';
  document.getElementById('target-num').textContent = targetName || '—';
  const speed = Math.hypot(ship.vx, ship.vy);
  document.getElementById('velocity-num').textContent = `${Math.round(speed)} m/s`;
}

let toastTimer = 0;
export function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
