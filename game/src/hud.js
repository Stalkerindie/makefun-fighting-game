// Everything the players read at a glance: health bars with a trailing ghost of the
// last hit, meter bars, round pips, the clock, combo counters, banners, the title
// screen with the move list, and the controls strip along the bottom.

import { METER, MOVES, ROUND, VIEW } from './config.js';
import { KEYMAPS } from './input.js';

function bar(ctx, x, y, width, height, fraction, fill, ghostFraction) {
  ctx.fillStyle = 'rgba(10,8,20,0.72)';
  ctx.fillRect(x - 3, y - 3, width + 6, height + 6);
  ctx.fillStyle = '#3a2430';
  ctx.fillRect(x, y, width, height);
  if (ghostFraction !== null) {
    ctx.fillStyle = '#f4f0e6';
    ctx.fillRect(x, y, width * ghostFraction, height);
  }
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, width * Math.max(0, fraction), height);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);
}

function drawFighterHud(ctx, fighter, isLeft) {
  const width = 470;
  const x = isLeft ? 36 : VIEW.width - 36 - width;
  const fraction = fighter.health / fighter.def.maxHealth;
  const ghost = fighter.ghostHealth / fighter.def.maxHealth;
  const healthColor = fraction > 0.35 ? '#7ee787' : fraction > 0.15 ? '#ffd23f' : '#ff5d5d';
  ctx.save();
  if (!isLeft) {
    ctx.translate(x + width, 0);
    ctx.scale(-1, 1);
    ctx.translate(-x, 0);
  }
  bar(ctx, x, 30, width, 26, fraction, healthColor, ghost);
  bar(ctx, x, 64, width * 0.62, 12, fighter.meter / METER.max, fighter.meter >= METER.specialCost ? '#ffd23f' : '#4cc9f0', null);
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = isLeft ? 'left' : 'right';
  ctx.fillText(`${fighter.def.name}`, isLeft ? 38 : VIEW.width - 38, 106);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText(fighter.def.title, isLeft ? 38 : VIEW.width - 38, 128);

  for (let i = 0; i < ROUND.winsNeeded; i += 1) {
    const pipX = isLeft ? 40 + i * 26 : VIEW.width - 40 - i * 26;
    ctx.beginPath();
    ctx.arc(pipX, 150, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < fighter.roundWins ? '#ffd23f' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.stroke();
  }
}

export function drawHud(ctx, world) {
  drawFighterHud(ctx, world.fighters[0], true);
  drawFighterHud(ctx, world.fighters[1], false);

  const seconds = Math.max(0, Math.ceil(world.timerFrames / 60));
  ctx.fillStyle = 'rgba(10,8,20,0.72)';
  ctx.fillRect(VIEW.width / 2 - 52, 22, 104, 62);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.strokeRect(VIEW.width / 2 - 52, 22, 104, 62);
  ctx.fillStyle = seconds <= 10 && world.phase === 'fight' ? '#ff5d5d' : '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(seconds), VIEW.width / 2, 70);
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(`ROUND ${world.roundNumber}`, VIEW.width / 2, 104);

  for (const fighter of world.fighters) {
    if (fighter.comboTaken >= 2 && fighter.comboTimer > 0) {
      const x = fighter.side === 0 ? 150 : VIEW.width - 150;
      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${fighter.comboTaken} HITS`, x, 230);
    }
  }

  if (world.banner) {
    ctx.fillStyle = 'rgba(10,8,20,0.45)';
    ctx.fillRect(0, 268, VIEW.width, 108);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.banner, VIEW.width / 2, 346);
  }
}

export function drawControlsStrip(ctx) {
  ctx.fillStyle = 'rgba(10,8,20,0.78)';
  ctx.fillRect(0, VIEW.height - 44, VIEW.width, 44);
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb59d';
  ctx.fillText(`P1  Move ${KEYMAPS[0].labels.move} · Jump ${KEYMAPS[0].labels.jump} · Block ${KEYMAPS[0].labels.block} · Jab ${KEYMAPS[0].labels.light} · Kick ${KEYMAPS[0].labels.heavy} · Bolt ${KEYMAPS[0].labels.special} · Dash ${KEYMAPS[0].labels.dash}`, 24, VIEW.height - 16);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a7ece5';
  ctx.fillText(`P2  Move ${KEYMAPS[1].labels.move} · Jump ${KEYMAPS[1].labels.jump} · Block ${KEYMAPS[1].labels.block} · Jab ${KEYMAPS[1].labels.light} · Kick ${KEYMAPS[1].labels.heavy} · Bolt ${KEYMAPS[1].labels.special} · Dash ${KEYMAPS[1].labels.dash}`, VIEW.width - 24, VIEW.height - 16);
}

export function drawTitleScreen(ctx, world, modeIndex, modes) {
  ctx.fillStyle = 'rgba(12,9,26,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('IRONPETAL DUEL', VIEW.width / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Petra, the Ironpetal, against Vesk of the Ninth Bell — best of three rounds', VIEW.width / 2, 190);

  modes.forEach((mode, i) => {
    const y = 250 + i * 52;
    ctx.fillStyle = i === modeIndex ? '#ffd23f' : 'rgba(255,255,255,0.14)';
    ctx.fillRect(VIEW.width / 2 - 190, y - 32, 380, 44);
    ctx.fillStyle = i === modeIndex ? '#241d33' : '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(mode.label, VIEW.width / 2, y);
  });

  const moves = [
    ['Jab', 'short reach · fast · 5 dmg'],
    [`Roundhouse`, 'long reach · slow recovery · 11 dmg'],
    [`Petal Bolt`, 'projectile · costs 45 meter · 9 dmg'],
    ['Block', 'hold to guard · chip damage only'],
    ['Dash', 'quick step in or out of range'],
  ];
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('MOVES — REACH AND RECOVERY DECIDE THE DUEL', VIEW.width / 2, 452);
  ctx.font = '19px system-ui, sans-serif';
  moves.forEach(([name, note], i) => {
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    ctx.fillText(name, VIEW.width / 2 - 16, 486 + i * 30);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(note, VIEW.width / 2 + 16, 486 + i * 30);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('W / S or ↑ / ↓ choose · Enter starts · first to two rounds wins', VIEW.width / 2, 668);
}

export function drawMatchEnd(ctx, world) {
  ctx.fillStyle = 'rgba(12,9,26,0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 76px system-ui, sans-serif';
  ctx.fillText(`${world.winner.def.name} WINS`, VIEW.width / 2, 320);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText(`${world.fighters[0].roundWins} — ${world.fighters[1].roundWins} · Enter for a rematch · Esc for the title`, VIEW.width / 2, 368);
}
