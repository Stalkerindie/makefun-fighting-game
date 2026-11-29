// Fighter state: one object per duelist, built from the definitions in config.js.
// A fighter is always in one named state (idle, walk, jump, attack, block, hurt, ko, win)
// so the renderer and the AI can read the fight at a glance.

import { FIGHTER_DEFS, METER, PHYSICS } from './config.js';

export function createFighter(defId, side, startX) {
  const def = FIGHTER_DEFS[defId];
  return {
    def,
    side,
    x: startX,
    y: 0,
    vy: 0,
    facing: side === 0 ? 1 : -1,
    health: def.maxHealth,
    ghostHealth: def.maxHealth,
    meter: 20,
    state: 'idle',
    stateFrames: 0,
    attack: null,
    attackHitDone: false,
    stun: 0,
    blocking: false,
    blockFlash: 0,
    hurtFlash: 0,
    dashFrames: 0,
    dashDirection: 0,
    comboTaken: 0,
    comboTimer: 0,
    roundWins: 0,
    walkPhase: 0,
    aiMemory: { nextThink: 0, plan: 'approach', planFrames: 0 },
  };
}

export function resetFighterForRound(fighter, startX) {
  fighter.x = startX;
  fighter.y = 0;
  fighter.vy = 0;
  fighter.facing = fighter.side === 0 ? 1 : -1;
  fighter.health = fighter.def.maxHealth;
  fighter.ghostHealth = fighter.def.maxHealth;
  fighter.meter = Math.max(fighter.meter, 20);
  fighter.state = 'idle';
  fighter.stateFrames = 0;
  fighter.attack = null;
  fighter.stun = 0;
  fighter.blocking = false;
  fighter.blockFlash = 0;
  fighter.hurtFlash = 0;
  fighter.dashFrames = 0;
  fighter.comboTaken = 0;
  fighter.comboTimer = 0;
}

export function isAirborne(fighter) {
  return fighter.y < -1;
}

export function canAct(fighter) {
  return fighter.stun <= 0 && fighter.state !== 'ko' && fighter.state !== 'win';
}

export function bodyBox(fighter) {
  const half = PHYSICS.bodyHalfWidth * fighter.def.bodyScale;
  return {
    left: fighter.x - half,
    right: fighter.x + half,
    top: -fighter.y - PHYSICS.bodyHeight * fighter.def.bodyScale,
    bottom: -fighter.y,
  };
}

export function gainMeter(fighter, amount) {
  fighter.meter = Math.min(METER.max, fighter.meter + amount);
}

export function spendMeter(fighter, amount) {
  if (fighter.meter < amount) return false;
  fighter.meter -= amount;
  return true;
}
