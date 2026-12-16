/**
 * Handles character-object interactions, resource collection, and inventory updates.
 */
export class ResourceSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  update(characters, objects, simTime = 0) {
    for (const char of characters) {
      for (const obj of objects) {
        if (obj.consumed) continue;
        if (Math.abs(char.x - obj.x) <= 22 && Math.abs(char.y - obj.y) <= 28) {
          this.applyObject(char, obj, simTime);
        }
      }
    }

    for (let i = objects.length - 1; i >= 0; i--) {
      if (objects[i].consumed) {
        objects.splice(i, 1);
      }
    }
  }

  applyObject(char, obj, simTime) {
    let desc = null;
    if (obj.type === 'food') {
      char.needs.hunger = Math.min(100, char.needs.hunger + 35);
      obj.consumed = true;
      desc = `${char.name} ate food.`;
    } else if (obj.type === 'water') {
      char.needs.thirst = Math.min(100, char.needs.thirst + 35);
      obj.consumed = true;
      desc = `${char.name} drank water.`;
    } else if (obj.type === 'coin') {
      char.inventory.coins += 1;
      char.needs.fun = Math.min(100, char.needs.fun + 15);
      obj.consumed = true;
      desc = `${char.name} collected a coin.`;
    } else if (obj.type === 'house') {
      char.needs.energy = Math.min(100, char.needs.energy + 0.4);
      char.hp = Math.min(char.maxHp, char.hp + 0.2);
    } else if ((obj.type === 'sword' || obj.type === 'club') && !char.weapon) {
      char.weapon = obj.type;
      obj.consumed = true;
      desc = `${char.name} picked up a ${obj.type}!`;
    }

    if (desc) {
      char.memory.add(desc, simTime);
      if (this.eventBus) {
        this.eventBus.emit('world:event', { text: desc, type: 'positive' });
      }
    }
  }
}
