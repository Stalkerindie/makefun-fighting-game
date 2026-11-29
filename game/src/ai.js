// The CPU duelist: it reads distance and the opponent's state the way a player does —
// walks into its best range, blocks when a strike is coming, throws a Petal Bolt from
// afar, and punishes a whiffed heavy during its long recovery.

import { METER, MOVES } from './config.js';
import { emptyIntent } from './world.js';

function distanceBetween(a, b) {
  return Math.abs(b.x - a.x);
}

function opponentIsAttacking(opponent) {
  return Boolean(opponent.attack);
}

function opponentIsRecovering(opponent) {
  if (!opponent.attack) return false;
  const { move, frame } = opponent.attack;
  return frame > move.startup + move.active;
}

export function cpuIntent(world, fighter, opponent) {
  const intent = emptyIntent();
  if (world.phase !== 'fight' || fighter.stun > 0) return intent;
  const memory = fighter.aiMemory;
  const distance = distanceBetween(fighter, opponent);
  const toward = opponent.x > fighter.x ? 1 : -1;
  const frame = world.frame;

  if (frame >= memory.nextThink) {
    memory.nextThink = frame + 9 + ((frame * 7 + fighter.side * 13) % 8);
    const roll = ((frame * 31 + fighter.side * 17) % 100) / 100;
    const canReact = opponent.attack && opponent.attack.frame <= opponent.attack.move.startup;
    if (opponentIsAttacking(opponent) && canReact && roll < 0.55 && distance < 210) memory.plan = 'block';
    else if (opponentIsRecovering(opponent) && distance < 190) memory.plan = 'punish';
    else if (distance > 260 && fighter.meter >= METER.specialCost) memory.plan = 'bolt';
    else if (distance > 150) memory.plan = 'approach';
    else memory.plan = frame % 3 === 0 ? 'heavy' : 'light';
    memory.planFrames = 0;
  }
  memory.planFrames += 1;

  if (memory.plan === 'block') {
    intent.block = true;
    if (memory.planFrames > 16) memory.plan = 'approach';
    return intent;
  }
  if (memory.plan === 'punish') {
    if (distance > MOVES.light.reach + 40) intent.move = toward;
    else intent.light = true;
    memory.plan = 'approach';
    return intent;
  }
  if (memory.plan === 'bolt') {
    intent.special = true;
    memory.plan = 'approach';
    return intent;
  }
  if (memory.plan === 'heavy') {
    if (distance > MOVES.heavy.reach + 30) intent.move = toward;
    else intent.heavy = true;
    memory.plan = 'approach';
    return intent;
  }
  if (memory.plan === 'light') {
    if (distance > MOVES.light.reach + 36) intent.move = toward;
    else intent.light = true;
    memory.plan = 'approach';
    return intent;
  }
  intent.move = distance > 120 ? toward : 0;
  if (distance <= 120 && frame % 37 === 0) intent.light = true;
  if (distance > 420 && frame % 90 === 0) intent.dash = true;
  if (opponentIsAttacking(opponent) && opponent.attack.frame <= opponent.attack.move.startup && distance < 150 && frame % 2 === 0) intent.block = true;
  return intent;
}
