let nextObjectId = 1;

/**
 * Placeable world object or resource.
 */
export class WorldObject {
  constructor({ type, x, y, amount = 1 }) {
    this.id = `obj-${nextObjectId++}`;
    this.type = type; // 'food' | 'water' | 'coin' | 'house'
    this.x = x;
    this.y = y;
    this.amount = amount;
    this.consumed = false;
    this.occupants = [];
    this.onFire = false;
    this.fireTimer = 0;
  }
}
