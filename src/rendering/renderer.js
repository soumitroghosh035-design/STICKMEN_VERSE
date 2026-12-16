import { CONFIG } from '../core/config.js';
import { drawGround, drawWorldGrid, drawWorldObject } from './drawing.js';
import { drawStickman } from './animations.js';

/**
 * Renders the STICKVERSE world using the active Camera.
 */
export class Renderer {
  constructor(camera) {
    this.camera = camera;
  }

  render(ctx, viewportWidth, viewportHeight, state) {
    if (viewportWidth <= 0 || viewportHeight <= 0) return;

    ctx.fillStyle = CONFIG.palette.bgMain;
    ctx.fillRect(0, 0, viewportWidth, viewportHeight);

    ctx.save();
    this.camera.applyTransform(ctx, viewportWidth, viewportHeight);

    const groundY = Math.floor(CONFIG.worldHeight * (CONFIG.groundRatio - 0.5));
    drawWorldGrid(ctx, CONFIG.worldWidth, CONFIG.worldHeight);
    drawGround(ctx, CONFIG.worldWidth, groundY);

    if (state && state.objects) {
      for (const obj of state.objects) {
        drawWorldObject(ctx, obj);
      }
    }

    if (state && state.characters) {
      for (const char of state.characters) {
        drawStickman(ctx, char, char.id === state.selectedCharacterId);
      }
    }

    ctx.restore();

    // Screen-space rain overlay
    if (state && (state.weather === 'rain' || state.weather === 'storm')) {
      ctx.save();
      ctx.strokeStyle = CONFIG.palette.water;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      const offset = (state.tickCount * 7) % 40;
      for (let x = -40; x < viewportWidth + 40; x += 36) {
        for (let y = offset - 40; y < viewportHeight; y += 40) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 6, y + 14);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Screen-space HUD overlay
    ctx.save();
    ctx.fillStyle = CONFIG.palette.textMain;
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    const zoomPct = Math.round(this.camera.zoom * 100);
    const weather = state?.weather || 'clear';
    ctx.fillText(
      `Zoom: ${zoomPct}%  |  Cam: (${Math.round(this.camera.x)}, ${Math.round(this.camera.y)})  |  Weather: ${weather}`,
      16,
      24
    );
    ctx.restore();
  }
}
