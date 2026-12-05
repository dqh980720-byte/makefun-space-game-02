// Keyboard and mouse input for HELIOFALL. Keys are read as a live
// set; the game loop polls it each frame. Mouse clicks are routed to
// the HUD buttons and the chart/atlas overlays by element id.
export function newInput() {
  return {
    keys: new Set(),
    pressed: new Set(),   // keys pressed since last poll (edge-triggered)
    mouseX: 0,
    mouseY: 0,
    clicked: null,        // { x, y } of the last click, consumed by screens
    wheel: 0,             // accumulated wheel delta for camera zoom
  };
}

export const KEY_ACTIONS = {
  thrustUp: ['ArrowUp', 'KeyW'],
  thrustDown: ['ArrowDown', 'KeyS'],
  thrustLeft: ['ArrowLeft', 'KeyA'],
  thrustRight: ['ArrowRight', 'KeyD'],
  boost: ['ShiftLeft', 'ShiftRight'],
  scan: ['KeyE'],
  mine: ['KeyM'],
  refine: ['KeyR'],
  dock: ['KeyF'],
  chart: ['KeyC'],
  atlas: ['KeyX'],
  pause: ['KeyP'],
  mute: ['KeyN'],
  restart: ['KeyT'],
  help: ['KeyH'],
  rescue: ['KeyG'],
  event1: ['Digit1'],
  event2: ['Digit2'],
  confirm: ['Enter', 'Space'],
  close: ['Escape'],
};

export function bindInput(input, element) {
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys.add(e.code);
    input.pressed.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.code);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });
  element.addEventListener('mousemove', (e) => {
    input.mouseX = e.clientX;
    input.mouseY = e.clientY;
  });
  element.addEventListener('mousedown', (e) => {
    input.mouseX = e.clientX;
    input.mouseY = e.clientY;
    input.clicked = { x: e.clientX, y: e.clientY };
  });
  element.addEventListener('wheel', (e) => {
    input.wheel += e.deltaY;
    e.preventDefault();
  }, { passive: false });
  return input;
}

export function keyDown(input, action) {
  return KEY_ACTIONS[action].some((code) => input.keys.has(code));
}

export function keyPressed(input, action) {
  return KEY_ACTIONS[action].some((code) => input.pressed.has(code));
}

// Thrust vector from the held movement keys, normalised.
export function thrustVector(input) {
  let x = 0;
  let y = 0;
  if (keyDown(input, 'thrustUp')) y -= 1;
  if (keyDown(input, 'thrustDown')) y += 1;
  if (keyDown(input, 'thrustLeft')) x -= 1;
  if (keyDown(input, 'thrustRight')) x += 1;
  if (x === 0 && y === 0) return { x: 0, y: 0 };
  const len = Math.hypot(x, y);
  return { x: x / len, y: y / len };
}

// Consume the edge-triggered presses at the end of each frame.
export function endFrameInput(input) {
  input.pressed.clear();
  input.clicked = null;
  input.wheel = 0;
}
