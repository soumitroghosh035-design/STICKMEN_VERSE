import { CONFIG } from '../core/config.js';
import { EMOTIONS } from '../ai/emotions.js';

/**
 * Compute procedural limb angles (in radians) for a given animation state.
 */
export function getStickmanPose(animState, t) {
  switch (animState) {
    case 'walking': {
      const swing = Math.sin(t * 6) * 0.55;
      return { bob: Math.abs(Math.sin(t * 6)) * 2, armL: swing, armR: -swing, legL: -swing, legR: swing };
    }
    case 'running': {
      const swing = Math.sin(t * 11) * 0.85;
      return { bob: Math.abs(Math.sin(t * 11)) * 4, armL: swing, armR: -swing, legL: -swing, legR: swing };
    }
    case 'celebrating': {
      const wave = Math.sin(t * 8) * 0.35;
      return { bob: Math.abs(Math.sin(t * 4)) * 5, armL: -2.4 + wave, armR: 2.4 - wave, legL: -0.2, legR: 0.2 };
    }
    case 'sitting':
      return { bob: -8, armL: 0.4, armR: -0.4, legL: -1.1, legR: 1.1 };
    case 'jumping':
      return { bob: 8, armL: -2.2, armR: 2.2, legL: -0.45, legR: 0.45 };
    case 'fighting': {
      const slash = Math.sin(t * 16) * 1.1;
      return { bob: 2, armL: -0.6, armR: 1.2 + slash, legL: -0.4, legR: 0.4 };
    }
    case 'idle':
    default: {
      const breathe = Math.sin(t * 2.5) * 0.08;
      return { bob: Math.sin(t * 2.5) * 1.2, armL: 0.25 + breathe, armR: -0.25 - breathe, legL: -0.18, legR: 0.18 };
    }
  }
}

/**
 * Draw a procedural stickman anchored at (stickman.x, stickman.y) (feet position).
 */
export function drawStickman(ctx, stickman, isSelected = false) {
  const pose = getStickmanPose(stickman.animState, stickman.animTime);
  const x = stickman.x;
  const footY = stickman.y - pose.bob;
  const hipY = footY - 18;
  const shoulderY = hipY - 16;
  const headY = shoulderY - 8;

  ctx.save();
  if (isSelected) {
    ctx.strokeStyle = CONFIG.palette.water;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, stickman.y, 14, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = CONFIG.palette.inkCharacter;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(x, headY, 6, 0, Math.PI * 2);
  ctx.stroke();

  // Hair
  const app = stickman.appearance || {};
  if (app.hair === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(x - 5, headY - 4);
    ctx.lineTo(x - 2, headY - 10);
    ctx.lineTo(x, headY - 5);
    ctx.lineTo(x + 3, headY - 10);
    ctx.lineTo(x + 5, headY - 4);
    ctx.stroke();
  } else if (app.hair === 'bob') {
    ctx.beginPath();
    ctx.arc(x, headY - 1, 7, Math.PI, 0);
    ctx.stroke();
  }

  // Hat
  if (app.hat === 'cap') {
    ctx.fillStyle = CONFIG.palette.inkCharacter;
    ctx.fillRect(x - 6, headY - 8, 12, 3);
    ctx.fillRect(x, headY - 6, stickman.facing * 8, 2);
  } else if (app.hat === 'tophat') {
    ctx.fillStyle = CONFIG.palette.inkCharacter;
    ctx.fillRect(x - 7, headY - 7, 14, 2);
    ctx.fillRect(x - 4, headY - 14, 8, 7);
  } else if (app.hat === 'crown') {
    ctx.fillStyle = CONFIG.palette.reward;
    ctx.beginPath();
    ctx.moveTo(x - 5, headY - 6);
    ctx.lineTo(x - 5, headY - 12);
    ctx.lineTo(x, headY - 8);
    ctx.lineTo(x + 5, headY - 12);
    ctx.lineTo(x + 5, headY - 6);
    ctx.closePath();
    ctx.fill();
  }

  // Glasses
  if (app.glasses) {
    ctx.fillStyle = CONFIG.palette.inkCharacter;
    ctx.fillRect(x - 4, headY - 2, 3, 2);
    ctx.fillRect(x + 1, headY - 2, 3, 2);
  }

  // Mustache
  if (app.mustache) {
    ctx.beginPath();
    ctx.moveTo(x - 3, headY + 2);
    ctx.lineTo(x + 3, headY + 2);
    ctx.stroke();
  }

  // Expressive face & overlay mark (Stage 2)
  const emo = stickman.emotionState?.current || EMOTIONS.HAPPY;
  if (!app.glasses) {
    ctx.fillStyle = CONFIG.palette.inkCharacter;
    ctx.fillRect(x - 3, headY - 2, 1.5, 1.5);
    ctx.fillRect(x + 1.5, headY - 2, 1.5, 1.5);
  }
  ctx.save();
  ctx.font = '8px system-ui, sans-serif';
  if (emo === EMOTIONS.ANGRY) {
    ctx.fillStyle = CONFIG.palette.danger;
    ctx.fillText('💢', x + 7, headY - 6);
  } else if (emo === EMOTIONS.TIRED) {
    ctx.fillStyle = CONFIG.palette.textMain;
    ctx.fillText('Z', x + 7, headY - 6);
  } else if (emo === EMOTIONS.IN_LOVE) {
    ctx.fillStyle = CONFIG.palette.danger;
    ctx.fillText('♥', x + 7, headY - 6);
  } else if (emo === EMOTIONS.JEALOUS) {
    ctx.fillStyle = CONFIG.palette.positive;
    ctx.fillText('~', x + 7, headY - 6);
  } else if (emo === EMOTIONS.SCARED || emo === EMOTIONS.THIRSTY) {
    ctx.fillStyle = CONFIG.palette.water;
    ctx.fillText('💧', x + 7, headY - 6);
  }
  ctx.restore();

  // Torso & Shirt
  if (app.shirt && app.shirt !== 'none') {
    ctx.save();
    ctx.strokeStyle = app.shirtColor || CONFIG.palette.water;
    ctx.lineWidth = app.shirt === 'shirt' ? 5 : 4;
    ctx.beginPath();
    ctx.moveTo(x, shoulderY - 1);
    ctx.lineTo(x, hipY - 1);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(x, shoulderY - 2);
    ctx.lineTo(x, hipY);
    ctx.stroke();
  }

  // Arms
  const armLen = 13;
  const handRX = x + Math.sin(pose.armR) * armLen;
  const handRY = shoulderY + 2 + Math.cos(pose.armR) * armLen;
  ctx.beginPath();
  ctx.moveTo(x, shoulderY + 2);
  ctx.lineTo(x + Math.sin(pose.armL) * armLen, shoulderY + 2 + Math.cos(pose.armL) * armLen);
  ctx.moveTo(x, shoulderY + 2);
  ctx.lineTo(handRX, handRY);
  ctx.stroke();

  // Equipped weapon
  if (stickman.weapon) {
    ctx.save();
    ctx.strokeStyle = stickman.weapon === 'sword' ? CONFIG.palette.water : CONFIG.palette.danger;
    ctx.lineWidth = stickman.weapon === 'sword' ? 2 : 3;
    ctx.beginPath();
    ctx.moveTo(handRX, handRY);
    ctx.lineTo(handRX + stickman.facing * 12, handRY - 10);
    ctx.stroke();
    ctx.restore();
  }

  // Legs
  const legLen = 18;
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x + Math.sin(pose.legL) * legLen, hipY + Math.cos(pose.legL) * legLen);
  ctx.moveTo(x, hipY);
  ctx.lineTo(x + Math.sin(pose.legR) * legLen, hipY + Math.cos(pose.legR) * legLen);
  ctx.stroke();

  // HP bar when injured or fighting
  if (stickman.hp < stickman.maxHp || stickman.animState === 'fighting') {
    const pct = Math.max(0, stickman.hp / stickman.maxHp);
    ctx.fillStyle = '#E5E5E5';
    ctx.fillRect(x - 12, headY - 12, 24, 3);
    ctx.fillStyle = pct > 0.4 ? CONFIG.palette.positive : CONFIG.palette.danger;
    ctx.fillRect(x - 12, headY - 12, Math.round(24 * pct), 3);
  }

  ctx.restore();
}
