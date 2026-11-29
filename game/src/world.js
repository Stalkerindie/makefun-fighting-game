// The fight itself: fixed-step simulation of two fighters, their strikes, blocks,
// projectiles, rounds and the clock. The renderer only reads this state; the input
// and AI modules only write intents into it, so a staged screenshot scene and a real
// match run the exact same rules.

import { ARENA, GROUND_Y, METER, MOVES, PHYSICS, PROJECTILE, ROUND } from './config.js';
import { bodyBox, canAct, createFighter, gainMeter, isAirborne, resetFighterForRound, spendMeter } from './fighters.js';

export function createWorld() {
  return {
    frame: 0,
    phase: 'intro',
    phaseFrames: 0,
    roundNumber: 1,
    timerFrames: ROUND.seconds * 60,
    fighters: [createFighter('petra', 0, 400), createFighter('vesk', 1, 880)],
    projectiles: [],
    sparks: [],
    hitstop: 0,
    shake: 0,
    winner: null,
    roundWinner: null,
    banner: '',
    events: [],
  };
}

export function startMatch(world) {
  world.roundNumber = 1;
  world.fighters[0].roundWins = 0;
  world.fighters[1].roundWins = 0;
  world.winner = null;
  startRound(world);
}

export function startRound(world) {
  resetFighterForRound(world.fighters[0], 400);
  resetFighterForRound(world.fighters[1], 880);
  world.projectiles = [];
  world.sparks = [];
  world.timerFrames = ROUND.seconds * 60;
  world.phase = 'intro';
  world.phaseFrames = 0;
  world.roundWinner = null;
  world.banner = `ROUND ${world.roundNumber}`;
}

function faceOpponent(fighter, opponent) {
  if (fighter.state !== 'ko') fighter.facing = opponent.x >= fighter.x ? 1 : -1;
}

function beginAttack(world, fighter, moveId) {
  const move = MOVES[moveId];
  if (moveId === 'special' && !spendMeter(fighter, METER.specialCost)) return false;
  fighter.attack = { moveId, move, frame: 0 };
  fighter.attackHitDone = false;
  fighter.state = 'attack';
  fighter.stateFrames = 0;
  world.events.push({ type: 'swing', moveId, side: fighter.side });
  return true;
}

function spawnProjectile(world, fighter) {
  const move = MOVES.special;
  world.projectiles.push({
    x: fighter.x + fighter.facing * 52,
    y: -move.height,
    vx: fighter.facing * move.projectileSpeed,
    owner: fighter.side,
    life: PROJECTILE.life,
    frame: 0,
  });
  world.events.push({ type: 'projectile', side: fighter.side });
}

function spawnSparks(world, x, y, count, color, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + (world.frame % 7) * 0.13;
    world.sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed * (0.5 + (i % 3) * 0.3),
      vy: Math.sin(angle) * speed * 0.7 - 1.4,
      life: 12 + (i % 5),
      color,
      size: 2 + (i % 3),
    });
  }
}

function applyHit(world, attacker, defender, move, sourceX) {
  const heightY = GROUND_Y - move.height;
  if (defender.blocking && !isAirborne(defender)) {
    defender.health = Math.max(0, defender.health - 1);
    defender.stun = move.blockstun;
    defender.state = 'block';
    defender.blockFlash = 8;
    defender.x += attacker.facing * move.knockback * 0.45;
    gainMeter(defender, METER.onBlock);
    gainMeter(attacker, METER.onHit * 0.5);
    spawnSparks(world, sourceX, heightY, 8, '#bfe9ff', 3.4);
    world.events.push({ type: 'block', side: defender.side });
    return;
  }
  const damage = Math.round(move.damage * attacker.def.damageScale);
  defender.health = Math.max(0, defender.health - damage);
  defender.stun = move.hitstun;
  defender.state = 'hurt';
  defender.hurtFlash = 7;
  defender.attack = null;
  defender.x += attacker.facing * move.knockback;
  defender.comboTaken += 1;
  defender.comboTimer = 40;
  gainMeter(attacker, METER.onHit);
  gainMeter(defender, METER.onHurt);
  world.hitstop = Math.max(world.hitstop, move.hitstop);
  world.shake = Math.max(world.shake, move.damage >= 10 ? 5 : 2);
  spawnSparks(world, sourceX, heightY, 14, '#ffd23f', 4.6);
  world.events.push({ type: 'hit', side: defender.side, damage, combo: defender.comboTaken });
  if (defender.health <= 0) endRound(world, attacker, 'K.O.');
}

function strikeBox(fighter) {
  const { move } = fighter.attack;
  const reach = move.reach * fighter.def.reachScale;
  const front = fighter.x + fighter.facing * PHYSICS.bodyHalfWidth;
  return {
    left: fighter.facing > 0 ? front : front - reach,
    right: fighter.facing > 0 ? front + reach : front,
    midY: -move.height,
  };
}

function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left;
}

function stepAttack(world, fighter, opponent) {
  const attack = fighter.attack;
  if (!attack) return;
  attack.frame += 1;
  const { move } = attack;
  if (attack.moveId === 'special' && attack.frame === move.startup) spawnProjectile(world, fighter);
  const activeNow = attack.frame > move.startup && attack.frame <= move.startup + move.active;
  if (activeNow && !fighter.attackHitDone && move.reach > 0) {
    const strike = strikeBox(fighter);
    const body = bodyBox(opponent);
    const heightOk = strike.midY > body.top - 30 && strike.midY < body.bottom + 10;
    if (boxesOverlap(strike, body) && heightOk) {
      fighter.attackHitDone = true;
      applyHit(world, fighter, opponent, move, opponent.x - fighter.facing * 30);
    }
  }
  if (attack.frame >= move.startup + move.active + move.recovery) {
    fighter.attack = null;
    if (fighter.state === 'attack') fighter.state = 'idle';
  }
}

function stepProjectiles(world) {
  for (const shot of world.projectiles) {
    shot.frame += 1;
    shot.x += shot.vx;
    shot.life -= 1;
    const defender = world.fighters[1 - shot.owner];
    const attacker = world.fighters[shot.owner];
    const body = bodyBox(defender);
    const hit = shot.x > body.left && shot.x < body.right && shot.y > body.top && shot.y < body.bottom + 6;
    if (hit && defender.state !== 'ko') {
      shot.life = 0;
      applyHit(world, attacker, defender, MOVES.special, shot.x);
    }
    if (shot.x < ARENA.left - 30 || shot.x > ARENA.right + 30) shot.life = 0;
  }
  world.projectiles = world.projectiles.filter((shot) => shot.life > 0);
}

function stepFighter(world, fighter, opponent, intent) {
  fighter.stateFrames += 1;
  if (fighter.hurtFlash > 0) fighter.hurtFlash -= 1;
  if (fighter.blockFlash > 0) fighter.blockFlash -= 1;
  if (fighter.comboTimer > 0) {
    fighter.comboTimer -= 1;
    if (fighter.comboTimer === 0) fighter.comboTaken = 0;
  }
  if (fighter.ghostHealth > fighter.health) fighter.ghostHealth = Math.max(fighter.health, fighter.ghostHealth - 0.35);

  if (isAirborne(fighter) || fighter.vy < 0) {
    fighter.y += fighter.vy;
    fighter.vy += PHYSICS.gravity;
    if (fighter.y >= 0) {
      fighter.y = 0;
      fighter.vy = 0;
      if (fighter.state === 'jump') fighter.state = 'idle';
    }
  }

  if (fighter.stun > 0) {
    fighter.stun -= 1;
    if (fighter.stun === 0 && (fighter.state === 'hurt' || fighter.state === 'block')) fighter.state = 'idle';
    return;
  }
  if (fighter.state === 'ko' || fighter.state === 'win') return;

  faceOpponent(fighter, opponent);
  fighter.blocking = Boolean(intent.block) && !isAirborne(fighter) && !fighter.attack;

  if (fighter.dashFrames > 0) {
    fighter.dashFrames -= 1;
    fighter.x += fighter.dashDirection * PHYSICS.dashSpeed;
    fighter.state = 'dash';
    return;
  }

  if (fighter.attack) return;

  if (intent.light) { beginAttack(world, fighter, 'light'); return; }
  if (intent.heavy) { beginAttack(world, fighter, 'heavy'); return; }
  if (intent.special) { beginAttack(world, fighter, 'special'); return; }
  if (intent.dash && !isAirborne(fighter)) {
    fighter.dashFrames = PHYSICS.dashFrames;
    fighter.dashDirection = intent.move !== 0 ? intent.move : fighter.facing;
    fighter.state = 'dash';
    return;
  }
  if (intent.jump && !isAirborne(fighter)) {
    fighter.vy = PHYSICS.jumpVelocity;
    fighter.state = 'jump';
    return;
  }
  if (fighter.blocking) {
    fighter.state = 'block';
    return;
  }
  if (intent.move !== 0) {
    fighter.x += intent.move * PHYSICS.walkSpeed * fighter.def.walkScale;
    fighter.walkPhase += 0.28;
    fighter.state = isAirborne(fighter) ? 'jump' : 'walk';
  } else if (!isAirborne(fighter)) {
    fighter.state = 'idle';
  }
}

function keepInsideArena(world) {
  const [a, b] = world.fighters;
  for (const fighter of world.fighters) {
    fighter.x = Math.min(ARENA.right, Math.max(ARENA.left, fighter.x));
  }
  const gap = b.x - a.x;
  if (Math.abs(gap) < PHYSICS.pushApart && a.state !== 'ko' && b.state !== 'ko') {
    const push = (PHYSICS.pushApart - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    a.x -= dir * push;
    b.x += dir * push;
  }
}

function endRound(world, roundWinner, banner) {
  if (world.phase !== 'fight') return;
  world.phase = 'ko';
  world.phaseFrames = 0;
  world.roundWinner = roundWinner;
  world.banner = banner;
  roundWinner.roundWins += 1;
  const loser = world.fighters[1 - roundWinner.side];
  loser.state = banner === 'K.O.' ? 'ko' : 'idle';
  roundWinner.state = 'win';
  roundWinner.attack = null;
  world.events.push({ type: 'roundEnd', winner: roundWinner.side, banner });
  if (roundWinner.roundWins >= ROUND.winsNeeded) world.winner = roundWinner;
}

function stepTimer(world) {
  world.timerFrames -= 1;
  if (world.timerFrames > 0) return;
  const [a, b] = world.fighters;
  const winner = a.health === b.health ? a : a.health > b.health ? a : b;
  endRound(world, winner, 'TIME UP');
}

export function stepWorld(world, intents) {
  world.events = [];
  world.frame += 1;
  world.phaseFrames += 1;
  for (const spark of world.sparks) {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.25;
    spark.life -= 1;
  }
  world.sparks = world.sparks.filter((spark) => spark.life > 0);
  if (world.shake > 0) world.shake -= 0.4;

  if (world.hitstop > 0) {
    world.hitstop -= 1;
    return;
  }

  if (world.phase === 'intro') {
    world.banner = world.phaseFrames < 60 ? `ROUND ${world.roundNumber}` : 'FIGHT!';
    if (world.phaseFrames >= ROUND.introFrames) {
      world.phase = 'fight';
      world.phaseFrames = 0;
      world.banner = '';
    }
    return;
  }

  if (world.phase === 'ko') {
    for (const fighter of world.fighters) {
      if (fighter.hurtFlash > 0) fighter.hurtFlash -= 1;
      if (fighter.blockFlash > 0) fighter.blockFlash -= 1;
      if (fighter.ghostHealth > fighter.health) fighter.ghostHealth = Math.max(fighter.health, fighter.ghostHealth - 0.35);
    }
    if (world.phaseFrames === 90 && !world.winner) world.banner = `${world.roundWinner.def.name} TAKES THE ROUND`;
    if (world.phaseFrames >= ROUND.koFrames) {
      if (world.winner) {
        world.phase = 'matchEnd';
        world.banner = `${world.winner.def.name} WINS`;
      } else {
        world.roundNumber += 1;
        startRound(world);
      }
    }
    return;
  }

  if (world.phase !== 'fight') return;

  const [a, b] = world.fighters;
  stepFighter(world, a, b, intents[0]);
  stepFighter(world, b, a, intents[1]);
  stepAttack(world, a, b);
  stepAttack(world, b, a);
  stepProjectiles(world);
  keepInsideArena(world);
  if (world.phase === 'fight') stepTimer(world);
}

export function emptyIntent() {
  return { move: 0, jump: false, block: false, light: false, heavy: false, special: false, dash: false };
}

export { canAct };
