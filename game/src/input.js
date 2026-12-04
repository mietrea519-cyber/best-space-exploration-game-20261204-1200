// Keyboard and mouse: thrust and turn on keys, click to set a course,
// click a world to fly to it. The canvas translates screen clicks into
// world coordinates for the game.
export function createInput() {
  return {
    thrust: false,
    left: false,
    right: false,
    keys: new Set(),
    mouse: { x: 0, y: 0 },
    click: null, // { x, y } in world coordinates, consumed by main.js
  };
}

export function bindInput(input, canvas, toWorld) {
  const down = (e) => {
    if (e.repeat) return;
    input.keys.add(e.code);
    if (e.code === 'KeyW' || e.code === 'ArrowUp') input.thrust = true;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') input.left = true;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') input.right = true;
  };
  const up = (e) => {
    input.keys.delete(e.code);
    if (e.code === 'KeyW' || e.code === 'ArrowUp') input.thrust = false;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') input.left = false;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') input.right = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.thrust = false;
    input.left = false;
    input.right = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - rect.left;
    input.mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
    input.click = toWorld(sx, sy);
  });
}

export function pressed(input, code) {
  if (!input.keys.has(code)) return false;
  input.keys.delete(code);
  return true;
}
