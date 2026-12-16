/**
 * 2D camera with pan, zoom-to-cursor, and world/screen coordinate transforms.
 */
export class Camera {
  constructor({ minZoom = 0.4, maxZoom = 2.5 } = {}) {
    this.minZoom = minZoom;
    this.maxZoom = maxZoom;
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
  }

  pan(dxScreen, dyScreen) {
    this.x -= dxScreen / this.zoom;
    this.y -= dyScreen / this.zoom;
  }

  zoomBy(factor, screenX, screenY, viewportWidth, viewportHeight) {
    const before = this.screenToWorld(screenX, screenY, viewportWidth, viewportHeight);
    const nextZoom = Math.min(this.maxZoom, Math.max(this.minZoom, this.zoom * factor));
    if (nextZoom === this.zoom) return;
    this.zoom = nextZoom;
    const after = this.screenToWorld(screenX, screenY, viewportWidth, viewportHeight);
    this.x += before.x - after.x;
    this.y += before.y - after.y;
  }

  screenToWorld(screenX, screenY, viewportWidth, viewportHeight) {
    return {
      x: (screenX - viewportWidth / 2) / this.zoom + this.x,
      y: (screenY - viewportHeight / 2) / this.zoom + this.y,
    };
  }

  worldToScreen(worldX, worldY, viewportWidth, viewportHeight) {
    return {
      x: (worldX - this.x) * this.zoom + viewportWidth / 2,
      y: (worldY - this.y) * this.zoom + viewportHeight / 2,
    };
  }

  applyTransform(ctx, viewportWidth, viewportHeight) {
    ctx.translate(viewportWidth / 2, viewportHeight / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }
}
