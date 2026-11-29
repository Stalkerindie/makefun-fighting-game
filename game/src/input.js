// Two keyboards on one desk: player one on WASD plus F, G, H; player two on the
// arrow keys plus comma, period and slash. Held keys drive movement and blocking;
// attacks fire on the press edge so inputs come out when they are meant to.

import { emptyIntent } from './world.js';

export const KEYMAPS = [
  {
    name: 'Player 1',
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    block: 'KeyS',
    light: 'KeyF',
    heavy: 'KeyG',
    special: 'KeyH',
    dash: 'ShiftLeft',
    labels: { move: 'A / D', jump: 'W', block: 'S', light: 'F', heavy: 'G', special: 'H', dash: 'Shift' },
  },
  {
    name: 'Player 2',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    block: 'ArrowDown',
    light: 'Comma',
    heavy: 'Period',
    special: 'Slash',
    dash: 'ShiftRight',
    labels: { move: '← / →', jump: '↑', block: '↓', light: ',', heavy: '.', special: '/', dash: 'R-Shift' },
  },
];

export function createKeyboard() {
  const held = new Set();
  const pressed = new Set();
  const uiPressed = new Set();
  window.addEventListener('keydown', (event) => {
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    if (!held.has(event.code)) {
      pressed.add(event.code);
      uiPressed.add(event.code);
    }
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());
  return {
    intentFor(side) {
      const map = KEYMAPS[side];
      const intent = emptyIntent();
      if (held.has(map.left)) intent.move -= 1;
      if (held.has(map.right)) intent.move += 1;
      intent.jump = pressed.has(map.jump);
      intent.block = held.has(map.block);
      intent.light = pressed.has(map.light);
      intent.heavy = pressed.has(map.heavy);
      intent.special = pressed.has(map.special);
      intent.dash = pressed.has(map.dash);
      return intent;
    },
    uiPressed(code) {
      return uiPressed.has(code);
    },
    clearPressed() {
      pressed.clear();
      uiPressed.clear();
    },
  };
}
