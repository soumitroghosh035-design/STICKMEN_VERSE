import { CONFIG } from '../core/config.js';

/**
 * Draw subtle world-space background grid and boundary markers.
 */
export function drawWorldGrid(ctx, worldWidth, worldHeight, step = 100) {
  const halfW = worldWidth / 2;
  const halfH = worldHeight / 2;

  ctx.save();
  ctx.strokeStyle = CONFIG.palette.border;
  ctx.lineWidth = 1;

  for (let x = -halfW; x <= halfW; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, -halfH);
    ctx.lineTo(x, halfH);
    ctx.stroke();
  }

  for (let y = -halfH; y <= halfH; y += step) {
    ctx.beginPath();
    ctx.moveTo(-halfW, y);
    ctx.lineTo(halfW, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#D4D4D0';
  ctx.lineWidth = 2;
  ctx.strokeRect(-halfW, -halfH, worldWidth, worldHeight);
  ctx.restore();
}

/**
 * Draw the world ground plane.
 */
export function drawGround(ctx, worldWidth, groundY) {
  const halfW = worldWidth / 2;
  ctx.save();
  ctx.strokeStyle = CONFIG.palette.inkCharacter;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-halfW, groundY);
  ctx.lineTo(halfW, groundY);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a placeable world object anchored at (obj.x, obj.y).
 */
export function drawWorldObject(ctx, obj) {
  ctx.save();
  if (obj.type === 'food') {
    ctx.fillStyle = CONFIG.palette.positive;
    ctx.beginPath();
    ctx.arc(obj.x, obj.y - 6, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (obj.type === 'water') {
    ctx.fillStyle = CONFIG.palette.water;
    ctx.beginPath();
    ctx.ellipse(obj.x, obj.y - 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (obj.type === 'coin') {
    ctx.fillStyle = CONFIG.palette.reward;
    ctx.beginPath();
    ctx.arc(obj.x, obj.y - 7, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (obj.type === 'house') {
    ctx.strokeStyle = CONFIG.palette.inkCharacter;
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x - 18, obj.y - 28, 36, 28);
    ctx.beginPath();
    ctx.moveTo(obj.x - 22, obj.y - 28);
    ctx.lineTo(obj.x, obj.y - 46);
    ctx.lineTo(obj.x + 22, obj.y - 28);
    ctx.stroke();
  } else if (obj.type === 'sword' || obj.type === 'club') {
    ctx.strokeStyle = obj.type === 'sword' ? CONFIG.palette.water : CONFIG.palette.danger;
    ctx.lineWidth = obj.type === 'sword' ? 2.5 : 3.5;
    ctx.beginPath();
    ctx.moveTo(obj.x - 8, obj.y - 4);
    ctx.lineTo(obj.x + 8, obj.y - 16);
    ctx.stroke();
  }
  ctx.restore();
}
