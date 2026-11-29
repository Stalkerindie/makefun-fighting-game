// Screenshot scenes for ?shot=cover|title|block|ko. Each scene runs the real
// simulation forward with scripted intents, so the frame is a moment the game
// itself produced: a roundhouse landing, a bolt being blocked, a knockout.

import { cpuIntent } from './ai.js';
import { emptyIntent, startMatch, stepWorld } from './world.js';

function runFrames(world, frames, script) {
  for (let i = 0; i < frames; i += 1) {
    const intents = script(world, i);
    stepWorld(world, intents);
  }
}

function cpuDuel(world) {
  return [cpuIntent(world, world.fighters[0], world.fighters[1]), cpuIntent(world, world.fighters[1], world.fighters[0])];
}

export function stageShot(name, world) {
  startMatch(world);
  if (name === 'title') {
    runFrames(world, 30, cpuDuel);
    world.fighters[0].x = 235;
    world.fighters[1].x = 1045;
    return { screen: 'title', modeIndex: 1 };
  }
  if (name === 'block') {
    runFrames(world, 105, cpuDuel);
    const [petra, vesk] = world.fighters;
    petra.x = 470;
    vesk.x = 830;
    petra.meter = 80;
    world.timerFrames = 43 * 60;
    runFrames(world, 4, () => {
      const a = emptyIntent();
      a.special = true;
      const b = emptyIntent();
      b.block = true;
      return [a, b];
    });
    for (let i = 0; i < 70; i += 1) {
      const b = emptyIntent();
      b.block = true;
      stepWorld(world, [emptyIntent(), b]);
      const shot = world.projectiles[0];
      if (shot && vesk.x - shot.x < 105) break;
      if (world.events.some((event) => event.type === 'block')) break;
    }
    return { screen: 'fight' };
  }
  if (name === 'ko') {
    runFrames(world, 105, cpuDuel);
    const [petra, vesk] = world.fighters;
    petra.roundWins = 1;
    world.roundNumber = 2;
    petra.x = 560;
    vesk.x = 660;
    vesk.health = 8;
    vesk.ghostHealth = 30;
    petra.health = 64;
    petra.ghostHealth = 64;
    world.timerFrames = 18 * 60;
    runFrames(world, 6, () => {
      const a = emptyIntent();
      a.heavy = true;
      return [a, emptyIntent()];
    });
    runFrames(world, 26, () => [emptyIntent(), emptyIntent()]);
    return { screen: 'fight' };
  }
  runFrames(world, 105, cpuDuel);
  const [petra, vesk] = world.fighters;
  petra.roundWins = 1;
  world.roundNumber = 2;
  petra.x = 540;
  vesk.x = 672;
  petra.health = 82;
  petra.ghostHealth = 82;
  vesk.health = 57;
  vesk.ghostHealth = 74;
  world.timerFrames = 37 * 60;
  runFrames(world, 6, () => {
    const a = emptyIntent();
    a.heavy = true;
    return [a, emptyIntent()];
  });
  runFrames(world, 11, () => [emptyIntent(), emptyIntent()]);
  vesk.comboTaken = 3;
  vesk.comboTimer = 40;
  return { screen: 'fight' };
}
