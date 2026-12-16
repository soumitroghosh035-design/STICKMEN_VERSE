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
    ctx.strokeStyle = obj.onFire ? CONFIG.palette.danger : CONFIG.palette.inkCharacter;
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x - 18, obj.y - 28, 36, 28);
    ctx.beginPath();
    ctx.moveTo(obj.x - 22, obj.y - 28);
    ctx.lineTo(obj.x, obj.y - 46);
    ctx.lineTo(obj.x + 22, obj.y - 28);
    ctx.stroke();
    if (obj.onFire) {
      const flicker = Math.sin(Date.now() * 0.02) * 4;
      ctx.fillStyle = CONFIG.palette.danger;
      ctx.beginPath();
      ctx.moveTo(obj.x - 12, obj.y - 28);
      ctx.lineTo(obj.x - 4, obj.y - 48 - flicker);
      ctx.lineTo(obj.x + 4, obj.y - 32);
      ctx.lineTo(obj.x + 10, obj.y - 50 + flicker);
      ctx.lineTo(obj.x + 14, obj.y - 28);
      ctx.closePath();
      ctx.fill();
    }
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

/**
 * Draw the central world Billboard with latest news and wanted criminal portrait.
 */
export function drawBillboard(ctx, groundY, state) {
  const bx = -160;
  const bw = 180;
  const bh = 68;
  const by = groundY - 96;

  ctx.save();
  // Posts
  ctx.strokeStyle = CONFIG.palette.inkCharacter;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx + 20, by + bh);
  ctx.lineTo(bx + 20, groundY);
  ctx.moveTo(bx + bw - 20, by + bh);
  ctx.lineTo(bx + bw - 20, groundY);
  ctx.stroke();

  // Board
  ctx.fillStyle = CONFIG.palette.surface;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = CONFIG.palette.inkCharacter;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  // Header
  ctx.fillStyle = CONFIG.palette.inkCharacter;
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.fillText('STICKVERSE NEWS', bx + 8, by + 13);

  const news = state?.latestNews || 'Peaceful day in STICKVERSE.';
  ctx.fillStyle = CONFIG.palette.textMain;
  ctx.font = '9px system-ui, sans-serif';
  ctx.fillText(news.slice(0, 28), bx + 8, by + 27);

  // Wanted criminal portrait
  const criminal = (state?.characters || []).find((c) => c.isCriminal);
  if (criminal) {
    ctx.fillStyle = CONFIG.palette.danger;
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText(`WANTED: ${criminal.name}`, bx + 8, by + 44);
    ctx.strokeStyle = CONFIG.palette.danger;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx + bw - 22, by + 46, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#666666';
    ctx.font = '9px system-ui, sans-serif';
    ctx.fillText('No active criminals', bx + 8, by + 46);
  }
  ctx.restore();
}
