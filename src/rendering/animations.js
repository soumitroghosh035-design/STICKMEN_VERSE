import { CONFIG } from '../core/config.js';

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

  // Torso
  ctx.beginPath();
  ctx.moveTo(x, shoulderY - 2);
  ctx.lineTo(x, hipY);
  ctx.stroke();

  // Arms
  const armLen = 13;
  ctx.beginPath();
  ctx.moveTo(x, shoulderY + 2);
  ctx.lineTo(x + Math.sin(pose.armL) * armLen, shoulderY + 2 + Math.cos(pose.armL) * armLen);
  ctx.moveTo(x, shoulderY + 2);
  ctx.lineTo(x + Math.sin(pose.armR) * armLen, shoulderY + 2 + Math.cos(pose.armR) * armLen);
  ctx.stroke();

  // Legs
  const legLen = 18;
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x + Math.sin(pose.legL) * legLen, hipY + Math.cos(pose.legL) * legLen);
  ctx.moveTo(x, hipY);
  ctx.lineTo(x + Math.sin(pose.legR) * legLen, hipY + Math.cos(pose.legR) * legLen);
  ctx.stroke();

  ctx.restore();
}
