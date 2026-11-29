// Ironpetal Duel — entry point. Wires the keyboard, the CPU and the simulation
// into one fixed-step loop, owns the screen flow (title, fight, match end), and
// stages the deterministic screenshot scenes behind ?shot=.

import { cpuIntent } from './ai.js';
import { ensureAudio, playEventSound } from './audio.js';
import { MODES, VIEW } from './config.js';
import { drawControlsStrip, drawHud, drawMatchEnd, drawTitleScreen } from './hud.js';
import { createKeyboard } from './input.js';
import { drawWorld } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, emptyIntent, startMatch, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const world = createWorld();
const keyboard = createKeyboard();
let screen = 'title';
let modeIndex = 0;
let paused = false;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  screen = staged.screen;
  if (staged.modeIndex !== undefined) modeIndex = staged.modeIndex;
  drawFrame();
  window.__shotReady = true;
}

function intentsForMode() {
  const [petra, vesk] = world.fighters;
  const mode = MODES[modeIndex].id;
  if (mode === 'versus') return [keyboard.intentFor(0), keyboard.intentFor(1)];
  if (mode === 'demo') return [cpuIntent(world, petra, vesk), cpuIntent(world, vesk, petra)];
  return [keyboard.intentFor(0), cpuIntent(world, vesk, petra)];
}

function handleUiKeys() {
  if (screen === 'title') {
    if (keyboard.uiPressed('KeyW') || keyboard.uiPressed('ArrowUp')) modeIndex = (modeIndex + MODES.length - 1) % MODES.length;
    if (keyboard.uiPressed('KeyS') || keyboard.uiPressed('ArrowDown')) modeIndex = (modeIndex + 1) % MODES.length;
    if (keyboard.uiPressed('Enter')) {
      ensureAudio();
      startMatch(world);
      screen = 'fight';
    }
  } else if (screen === 'fight') {
    if (keyboard.uiPressed('KeyP')) paused = !paused;
    if (keyboard.uiPressed('Escape')) screen = 'title';
    if (world.phase === 'matchEnd' && keyboard.uiPressed('Enter')) startMatch(world);
  }
}

function drawFrame() {
  drawWorld(ctx, world);
  if (screen === 'title') {
    drawTitleScreen(ctx, world, modeIndex, MODES);
  } else {
    drawHud(ctx, world);
    if (world.phase === 'matchEnd') drawMatchEnd(ctx, world);
    if (paused) {
      ctx.fillStyle = 'rgba(12,9,26,0.55)';
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED — P to resume', VIEW.width / 2, VIEW.height / 2);
    }
  }
  drawControlsStrip(ctx);
}

let last = performance.now();
let accumulator = 0;
const STEP_MS = 1000 / 60;

function loop(now) {
  accumulator += Math.min(100, now - last);
  last = now;
  handleUiKeys();
  while (accumulator >= STEP_MS) {
    accumulator -= STEP_MS;
    if (screen === 'fight' && !paused && !shot) {
      stepWorld(world, intentsForMode());
      for (const event of world.events) playEventSound(event);
    } else if (screen === 'title' && !shot) {
      stepWorld(world, [cpuIntent(world, world.fighters[0], world.fighters[1]), cpuIntent(world, world.fighters[1], world.fighters[0])]);
      if (world.phase === 'matchEnd') startMatch(world);
    }
  }
  keyboard.clearPressed();
  drawFrame();
  requestAnimationFrame(loop);
}

if (!shot) {
  startMatch(world);
  requestAnimationFrame(loop);
} else {
  drawFrame();
}

export { emptyIntent };
