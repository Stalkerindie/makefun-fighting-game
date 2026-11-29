// Ironpetal Duel — shared numbers: arena geometry, round rules, and the move table.
// Every attack is data: startup, active and recovery frames, reach in pixels, damage,
// knockback and stun. The two fighters share the table but bend it differently, so the
// match-up is about reading reach and recovery, not about bigger numbers.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 598;
export const ARENA = { left: 70, right: 1210 };

export const ROUND = {
  seconds: 60,
  winsNeeded: 2,
  introFrames: 100,
  koFrames: 170,
};

export const PHYSICS = {
  gravity: 0.9,
  jumpVelocity: -16.5,
  walkSpeed: 4.6,
  dashSpeed: 11,
  dashFrames: 11,
  bodyHalfWidth: 34,
  bodyHeight: 178,
  pushApart: 62,
};

export const METER = { max: 100, specialCost: 45, onHit: 9, onBlock: 6, onHurt: 7 };

// Frame data at 60 steps a second. reach is how far past the body the strike lands.
export const MOVES = {
  light: {
    label: 'Jab',
    startup: 4,
    active: 3,
    recovery: 8,
    reach: 66,
    damage: 5,
    knockback: 3,
    hitstun: 11,
    blockstun: 7,
    hitstop: 3,
    height: 118,
  },
  heavy: {
    label: 'Roundhouse',
    startup: 11,
    active: 4,
    recovery: 17,
    reach: 98,
    damage: 11,
    knockback: 8,
    hitstun: 17,
    blockstun: 11,
    hitstop: 5,
    height: 96,
  },
  special: {
    label: 'Petal Bolt',
    startup: 13,
    active: 1,
    recovery: 20,
    reach: 0,
    damage: 9,
    knockback: 6,
    hitstun: 15,
    blockstun: 10,
    hitstop: 4,
    height: 116,
    projectileSpeed: 9.5,
  },
};

export const PROJECTILE = { radius: 13, life: 110 };

export const FIGHTER_DEFS = {
  petra: {
    id: 'petra',
    name: 'PETRA',
    title: 'the Ironpetal',
    maxHealth: 108,
    walkScale: 0.92,
    damageScale: 1.12,
    reachScale: 1.05,
    bodyScale: 1.06,
    colors: {
      main: '#e4572e',
      dark: '#8f2d16',
      light: '#ffb59d',
      accent: '#ffd23f',
      skin: '#f2c094',
      hair: '#3a2418',
    },
  },
  vesk: {
    id: 'vesk',
    name: 'VESK',
    title: 'the Ninth Bell',
    maxHealth: 96,
    walkScale: 1.12,
    damageScale: 0.94,
    reachScale: 0.97,
    bodyScale: 0.94,
    colors: {
      main: '#1b9aaa',
      dark: '#0d5c66',
      light: '#a7ece5',
      accent: '#e8f6ff',
      skin: '#e8b48c',
      hair: '#12303a',
    },
  },
};

export const MODES = [
  { id: 'cpu', label: '1P vs CPU' },
  { id: 'versus', label: '2P VERSUS' },
  { id: 'demo', label: 'CPU DEMO' },
];
