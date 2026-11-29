// Drawing the duel: a quiet dusk rooftop that never fights the sprites, and two
// fighters with opposite silhouettes — Petra broad and armoured with an oversized
// gauntlet, Vesk slim with a flowing scarf and a dagger. Poses come straight from
// the simulation state, so a strike reads at the exact frame it lands.

import { GROUND_Y, MOVES, VIEW } from './config.js';

export function drawStage(ctx, frame) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#2b2a4a');
  sky.addColorStop(0.55, '#57406b');
  sky.addColorStop(1, '#a35d63');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

  ctx.fillStyle = '#f6e7c1';
  ctx.beginPath();
  ctx.arc(640, 218, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(246,231,193,0.14)';
  ctx.beginPath();
  ctx.arc(640, 218, 82, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 173) % VIEW.width;
    const y = (i * 61) % 240;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = '#3d3358';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(0, 430);
  ctx.lineTo(210, 350);
  ctx.lineTo(430, 440);
  ctx.lineTo(660, 365);
  ctx.lineTo(900, 445);
  ctx.lineTo(1120, 375);
  ctx.lineTo(VIEW.width, 440);
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2e2745';
  const towers = [40, 150, 300, 520, 720, 860, 1010, 1160];
  towers.forEach((x, i) => {
    const h = 90 + (i % 4) * 26;
    ctx.fillRect(x, GROUND_Y - h, 54, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, GROUND_Y - h);
    ctx.lineTo(x + 27, GROUND_Y - h - 26);
    ctx.lineTo(x + 62, GROUND_Y - h);
    ctx.closePath();
    ctx.fill();
  });

  ctx.strokeStyle = 'rgba(20,16,34,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 168);
  ctx.quadraticCurveTo(VIEW.width / 2, 224, VIEW.width, 168);
  ctx.stroke();
  for (let i = 0; i < 9; i += 1) {
    const x = 90 + i * 140;
    const y = 184 + Math.sin(i * 1.7 + frame * 0.01) * 3 + Math.abs(i - 4) * -5;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,179,71,0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW.height);
  floor.addColorStop(0, '#4a3a52');
  floor.addColorStop(1, '#241d33');
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.strokeStyle = 'rgba(255,220,170,0.12)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 4);
    ctx.lineTo(x - 30, VIEW.height);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,210,63,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(VIEW.width / 2, GROUND_Y + 46, 250, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#171126';
  ctx.fillRect(0, GROUND_Y - 3, VIEW.width, 5);
}

function attackExtension(fighter) {
  if (!fighter.attack) return 0;
  const { move, frame } = fighter.attack;
  if (frame <= move.startup) return (frame / move.startup) * 0.35;
  if (frame <= move.startup + move.active) return 1;
  const back = (frame - move.startup - move.active) / move.recovery;
  return Math.max(0, 1 - back);
}

function drawPetra(ctx, fighter, pose) {
  const c = fighter.def.colors;
  const bob = pose.bob;
  ctx.fillStyle = c.dark;
  ctx.fillRect(-26, -64 + pose.legLift, 20, 64 - pose.legLift);
  ctx.fillRect(8, -64 - pose.legLift, 20, 64 + pose.legLift);
  ctx.fillStyle = c.main;
  ctx.beginPath();
  ctx.moveTo(-34, -150 + bob);
  ctx.lineTo(34, -150 + bob);
  ctx.lineTo(28, -58 + bob);
  ctx.lineTo(-28, -58 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(-34, -96 + bob, 68, 8);
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(2, -168 + bob, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.hair;
  ctx.beginPath();
  ctx.arc(0, -176 + bob, 18, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-18, -176 + bob, 8, 30);
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(-30, -146 + bob, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = c.skin;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -140 + bob);
  ctx.lineTo(-40, -104 + bob + pose.guardDrop);
  ctx.stroke();
  const fistX = 34 + pose.punch * 62;
  const fistY = -128 + bob - pose.punch * 6;
  ctx.beginPath();
  ctx.moveTo(28, -140 + bob);
  ctx.lineTo(fistX - 12, fistY);
  ctx.stroke();
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.arc(fistX, fistY, 16 + pose.punch * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.beginPath();
  ctx.arc(fistX, fistY, 8, 0, Math.PI * 2);
  ctx.fill();
  if (pose.kick > 0) {
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(10, -66);
    ctx.lineTo(20 + pose.kick * 74, -96 - pose.kick * 8);
    ctx.stroke();
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(24 + pose.kick * 78, -98 - pose.kick * 8, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVesk(ctx, fighter, pose, frame) {
  const c = fighter.def.colors;
  const bob = pose.bob;
  const scarfWave = Math.sin(frame * 0.16 + fighter.x * 0.01) * 7;
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.moveTo(-6, -150 + bob);
  ctx.quadraticCurveTo(-52, -138 + scarfWave, -78, -112 + scarfWave * 1.6);
  ctx.quadraticCurveTo(-44, -116 + scarfWave, -8, -128 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.dark;
  ctx.fillRect(-16, -66 + pose.legLift, 13, 66 - pose.legLift);
  ctx.fillRect(5, -66 - pose.legLift, 13, 66 + pose.legLift);
  ctx.fillStyle = c.main;
  ctx.beginPath();
  ctx.moveTo(-20, -152 + bob);
  ctx.lineTo(20, -152 + bob);
  ctx.lineTo(15, -60 + bob);
  ctx.lineTo(-15, -60 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.light;
  ctx.fillRect(-20, -104 + bob, 40, 6);
  ctx.fillStyle = c.skin;
  ctx.beginPath();
  ctx.arc(1, -170 + bob, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.hair;
  ctx.beginPath();
  ctx.arc(-1, -178 + bob, 16, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(-15, -182 + bob, 31, 6);
  ctx.beginPath();
  ctx.moveTo(-15, -179 + bob);
  ctx.lineTo(-34, -166 + scarfWave * 0.5);
  ctx.lineTo(-14, -172 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = c.skin;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -142 + bob);
  ctx.lineTo(-30, -108 + bob + pose.guardDrop);
  ctx.stroke();
  const handX = 24 + pose.punch * 58;
  const handY = -126 + bob - pose.punch * 4;
  ctx.beginPath();
  ctx.moveTo(16, -142 + bob);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.strokeStyle = '#dfe9f5';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.lineTo(handX + 20 + pose.punch * 8, handY - 4);
  ctx.stroke();
  if (pose.kick > 0) {
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(6, -68);
    ctx.lineTo(16 + pose.kick * 70, -100 - pose.kick * 10);
    ctx.stroke();
    ctx.fillStyle = c.light;
    ctx.beginPath();
    ctx.arc(20 + pose.kick * 74, -102 - pose.kick * 10, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function poseFor(fighter, frame) {
  const extension = attackExtension(fighter);
  const moveId = fighter.attack ? fighter.attack.moveId : null;
  const pose = {
    bob: Math.sin(frame * 0.09 + fighter.side * 2) * 3,
    legLift: fighter.state === 'walk' ? Math.sin(fighter.walkPhase) * 7 : 0,
    punch: moveId === 'light' ? extension : 0,
    kick: moveId === 'heavy' ? extension : 0,
    guardDrop: fighter.state === 'block' ? -14 : 0,
  };
  if (moveId === 'special') pose.punch = extension * 0.7;
  if (fighter.state === 'jump') pose.legLift = -8;
  return pose;
}

export function drawFighter(ctx, fighter, frame) {
  const groundAt = GROUND_Y + fighter.y;
  ctx.fillStyle = 'rgba(10,6,20,0.4)';
  ctx.beginPath();
  ctx.ellipse(fighter.x, GROUND_Y + 8, 44 * fighter.def.bodyScale, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(fighter.x, groundAt);
  const drawScale = fighter.def.bodyScale * 1.18;
  ctx.scale(fighter.facing * drawScale, drawScale);

  if (fighter.state === 'ko') {
    ctx.rotate(-Math.PI / 2 + 0.12);
    ctx.translate(0, -6);
  }
  if (fighter.state === 'hurt') ctx.rotate(-0.1);
  if (fighter.state === 'dash') ctx.rotate(0.14);

  const pose = poseFor(fighter, frame);
  if (fighter.def.id === 'petra') drawPetra(ctx, fighter, pose);
  else drawVesk(ctx, fighter, pose, frame);

  if (fighter.state === 'win') {
    ctx.strokeStyle = fighter.def.colors.skin;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(24, -142);
    ctx.lineTo(38, -196);
    ctx.stroke();
  }

  if (fighter.hurtFlash > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.45;
    if (fighter.def.id === 'petra') drawPetra(ctx, fighter, pose);
    else drawVesk(ctx, fighter, pose, frame);
    ctx.restore();
  }
  ctx.restore();

  if (fighter.blocking || fighter.blockFlash > 0) {
    ctx.strokeStyle = fighter.blockFlash > 0 ? '#dff4ff' : 'rgba(160,220,255,0.55)';
    ctx.lineWidth = fighter.blockFlash > 0 ? 6 : 3;
    ctx.beginPath();
    ctx.arc(fighter.x + fighter.facing * 26, groundAt - 112, 62, -1.1, 1.1, fighter.facing < 0);
    ctx.stroke();
  }

  if (fighter.attack && fighter.attack.moveId === 'special') {
    const charge = attackExtension(fighter);
    ctx.fillStyle = `rgba(255,210,63,${0.25 + charge * 0.5})`;
    ctx.beginPath();
    ctx.arc(fighter.x + fighter.facing * 58, groundAt - MOVES.special.height, 8 + charge * 10, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawProjectiles(ctx, world) {
  for (const shot of world.projectiles) {
    const x = shot.x;
    const y = GROUND_Y + shot.y;
    ctx.fillStyle = 'rgba(255,210,63,0.25)';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    for (let i = 0; i < 5; i += 1) {
      const angle = shot.frame * 0.3 + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(angle) * 9, y + Math.sin(angle) * 9, 8, 4.5, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSparks(ctx, world) {
  for (const spark of world.sparks) {
    ctx.strokeStyle = spark.color;
    ctx.lineWidth = spark.size;
    ctx.beginPath();
    ctx.moveTo(spark.x, spark.y);
    ctx.lineTo(spark.x - spark.vx * 2.2, spark.y - spark.vy * 2.2);
    ctx.stroke();
  }
}

export function drawWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const dx = Math.sin(world.frame * 2.1) * world.shake;
    const dy = Math.cos(world.frame * 1.7) * world.shake * 0.5;
    ctx.translate(dx, dy);
  }
  drawStage(ctx, world.frame);
  const order = [...world.fighters].sort((a, b) => a.x - b.x);
  for (const fighter of order) drawFighter(ctx, fighter, world.frame);
  drawProjectiles(ctx, world);
  drawSparks(ctx, world);
  ctx.restore();
}
