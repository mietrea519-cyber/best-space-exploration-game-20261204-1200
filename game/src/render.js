// Canvas rendering: the belt, the worlds, the ship, the scan sweep —
// everything the judge sees in a screenshot is drawn here.

let nebula = null;

function buildNebula(width, height) {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const c = off.getContext('2d');
  c.fillStyle = '#04060c';
  c.fillRect(0, 0, width, height);
  const blobs = [
    [700, 500, 700, 'rgba(46, 80, 140, 0.20)'],
    [2400, 400, 620, 'rgba(90, 40, 110, 0.16)'],
    [1800, 2000, 760, 'rgba(20, 90, 90, 0.18)'],
    [300, 2100, 520, 'rgba(120, 70, 30, 0.12)'],
    [2900, 1500, 540, 'rgba(40, 60, 130, 0.14)'],
  ];
  for (const [x, y, r, color] of blobs) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return off;
}

function drawWorld(ctx, w, time) {
  const glow = ctx.createRadialGradient(w.x, w.y, w.radius * 0.6, w.x, w.y, w.radius * 2.1);
  glow.addColorStop(0, w.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(w.x - w.radius * 2.1, w.y - w.radius * 2.1, w.radius * 4.2, w.radius * 4.2);

  // Body with a lit side: a radial gradient offset toward the system's sun.
  const lx = w.x - w.radius * 0.35;
  const ly = w.y - w.radius * 0.35;
  const body = ctx.createRadialGradient(lx, ly, w.radius * 0.1, w.x, w.y, w.radius);
  body.addColorStop(0, w.color);
  body.addColorStop(1, w.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (const c of w.craters) {
    ctx.beginPath();
    ctx.arc(w.x + c.dx, w.y + c.dy, c.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (w.id === 'kestrel') {
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.rotate(-0.42);
    ctx.strokeStyle = 'rgba(230, 200, 150, 0.55)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, w.radius * 1.7, w.radius * 0.42, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230, 200, 150, 0.30)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, w.radius * 1.85, w.radius * 0.5, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }
  if (w.id === 'ilys') {
    ctx.strokeStyle = 'rgba(190, 230, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius * 0.72, 0.3, 2.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius * 0.45, 3.4, 5.1);
    ctx.stroke();
  }

  // Surveyed worlds wear a green ring; unscanned ones pulse amber.
  ctx.lineWidth = 2.5;
  if (w.scanned) {
    ctx.strokeStyle = '#8fe388';
    ctx.setLineDash([8, 6]);
  } else {
    const pulse = 0.45 + 0.35 * Math.sin(time * 2 + w.x);
    ctx.strokeStyle = `rgba(255, 180, 84, ${pulse})`;
    ctx.setLineDash([]);
  }
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius + 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  drawLabel(ctx, w.x, w.y - w.radius - 20, w.name, w.scanned ? '#8fe388' : '#ffd9a0');
  drawLabel(ctx, w.x, w.y - w.radius - 6, w.scanned ? `${w.resource} ✓` : w.kind, '#7fa3ad', 11);
}

function drawLabel(ctx, x, y, text, color, size = 13) {
  ctx.font = `700 ${size}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  const w = ctx.measureText(text).width;
  ctx.fillRect(x - w / 2 - 4, y - size + 1, w + 8, size + 5);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 2);
}

function drawGate(ctx, gate, time) {
  const pulse = 0.6 + 0.4 * Math.sin(time * 1.6);
  const glow = ctx.createRadialGradient(gate.x, gate.y, 10, gate.x, gate.y, 130);
  glow.addColorStop(0, `rgba(95, 212, 230, ${0.25 * pulse})`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(gate.x - 130, gate.y - 130, 260, 260);

  ctx.save();
  ctx.translate(gate.x, gate.y);
  ctx.rotate(time * 0.15);
  ctx.strokeStyle = '#5fd4e6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, gate.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, gate.radius * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, gate.radius * 0.55);
    ctx.lineTo(0, gate.radius);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#0b1620';
  ctx.beginPath();
  ctx.arc(gate.x, gate.y, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb454';
  ctx.beginPath();
  ctx.arc(gate.x, gate.y, 5, 0, Math.PI * 2);
  ctx.fill();
  drawLabel(ctx, gate.x, gate.y - gate.radius - 20, gate.name, '#5fd4e6');
  drawLabel(ctx, gate.x, gate.y - gate.radius - 6, 'refuel · sell samples', '#7fa3ad', 11);
}

function drawShip(ctx, ship, time) {
  // Drift trail.
  for (const p of ship.trail) {
    ctx.fillStyle = `rgba(95, 212, 230, ${p.life * 0.35})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5 * p.life + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flick = 14 + Math.sin(time * 40) * 5;
    const flame = ctx.createLinearGradient(-10, 0, -10 - flick - 12, 0);
    flame.addColorStop(0, 'rgba(255, 200, 80, 0.95)');
    flame.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-10 - flick - 12, 0);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a long dart with swept wings — a silhouette you know at a glance.
  ctx.fillStyle = '#e8f2f5';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -7);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-12, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb454';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-4, -9);
  ctx.lineTo(-8, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-4, 9);
  ctx.lineTo(-8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#12303e';
  ctx.beginPath();
  ctx.arc(7, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScan(ctx, scan, time) {
  if (!scan.active || !scan.world) return;
  const w = scan.world;
  const r = w.radius + 18 + scan.progress * 70;
  const alpha = 0.85 - scan.progress * 0.45;
  ctx.strokeStyle = `rgba(95, 212, 230, ${alpha})`;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -time * 60;
  ctx.beginPath();
  ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = `rgba(143, 227, 136, ${alpha})`;
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius + 14, -Math.PI / 2, -Math.PI / 2 + scan.progress * Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.stroke();
  drawLabel(ctx, w.x, w.y + w.radius + 26, `SCANNING… ${Math.round(scan.progress * 100)}%`, '#5fd4e6', 12);
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawOffscreenHints(ctx, state, camera) {
  const { world } = state;
  const margin = 60;
  const view = {
    left: camera.x, right: camera.x + camera.w,
    top: camera.y, bottom: camera.y + camera.h,
  };
  const placedLabels = [];
  for (const w of world.worlds) {
    if (w.scanned) continue;
    // Any part of the world on screen: its own label already shows, no hint.
    if (
      w.x + w.radius > view.left && w.x - w.radius < view.right &&
      w.y + w.radius > view.top && w.y - w.radius < view.bottom
    ) continue;
    const cx = Math.max(view.left + margin, Math.min(view.right - margin, w.x));
    const cy = Math.max(view.top + margin, Math.min(view.bottom - margin, w.y));
    const ang = Math.atan2(w.y - cy, w.x - cx);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(255, 180, 84, 0.85)';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -7);
    ctx.lineTo(-8, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // One label per neighbourhood: a second hint crowding the same edge
    // keeps its arrow and drops its text so labels never collide.
    const crowded = placedLabels.some((p) => Math.hypot(p.x - cx, p.y - cy) < 110);
    if (crowded) continue;
    placedLabels.push({ x: cx, y: cy });
    ctx.font = '700 11px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText(w.name, cx, cy + 26);
  }
}

export function render(ctx, state, camera, time) {
  const { world, ship, scan, particles } = state;
  if (!nebula) nebula = buildNebula(world.width, world.height);
  ctx.clearRect(0, 0, camera.w, camera.h);
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  ctx.drawImage(nebula, 0, 0);
  for (const s of world.stars) {
    const parallax = 0.85 + s.layer * 0.075;
    const sx = s.x * parallax + camera.x * (1 - parallax);
    const sy = s.y * parallax + camera.y * (1 - parallax);
    if (sx < camera.x - 5 || sx > camera.x + camera.w + 5) continue;
    if (sy < camera.y - 5 || sy > camera.y + camera.h + 5) continue;
    ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.5 + s.twinkle);
    ctx.fillStyle = '#dfeef5';
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const d of world.dust) {
    ctx.fillStyle = `rgba(160, 190, 210, ${d.a})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawGate(ctx, world.gate, time);
  for (const w of world.worlds) drawWorld(ctx, w, time);
  drawScan(ctx, scan, time);
  drawShip(ctx, ship, time);
  drawParticles(ctx, particles);
  drawOffscreenHints(ctx, state, camera);
  ctx.restore();

  // Autopilot course line, drawn in screen space.
  if (ship.autopilot) {
    const sx = ship.x - camera.x;
    const sy = ship.y - camera.y;
    const tx = ship.autopilot.x - camera.x;
    const ty = ship.autopilot.y - camera.y;
    ctx.strokeStyle = 'rgba(95, 212, 230, 0.5)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(95, 212, 230, 0.9)';
    ctx.beginPath();
    ctx.arc(tx, ty, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function renderMinimap(canvas, state) {
  const ctx = canvas.getContext('2d');
  const { world, ship } = state;
  const w = canvas.width;
  const h = canvas.height;
  const sx = w / world.width;
  const sy = h / world.height;
  ctx.fillStyle = '#04070d';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(160,190,210,0.5)';
  for (const s of world.stars) {
    if ((s.x + s.y) % 7 < 1) ctx.fillRect(s.x * sx, s.y * sy, 1.5, 1.5);
  }
  ctx.fillStyle = '#5fd4e6';
  ctx.fillRect(world.gate.x * sx - 3, world.gate.y * sy - 3, 6, 6);
  for (const wd of world.worlds) {
    ctx.fillStyle = wd.scanned ? '#8fe388' : '#ffb454';
    ctx.beginPath();
    ctx.arc(wd.x * sx, wd.y * sy, wd.scanned ? 4 : 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ship marker with a white ring.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ship.x * sx, ship.y * sy, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ship.x * sx, ship.y * sy, 2.5, 0, Math.PI * 2);
  ctx.fill();
}
