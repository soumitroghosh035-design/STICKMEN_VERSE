/**
 * Manages scarcity detection, coin/food trade, and partner pair-bonding.
 */
export class EconomySystem {
  constructor(eventBus, scarcityRatio = 0.7) {
    this.eventBus = eventBus;
    this.scarcityRatio = scarcityRatio;
    this.shortageTimer = 15;
    this.inShortage = false;
  }

  update(characters, objects, dt, simTime = 0) {
    // Scarcity check
    const foodCount = objects.filter((o) => o.type === 'food').length;
    const demand = Math.max(1, Math.ceil(characters.length * this.scarcityRatio));
    const nowShort = characters.length > 0 && foodCount < demand;

    this.shortageTimer -= dt;
    if (nowShort && !this.inShortage && this.shortageTimer <= 0) {
      this.inShortage = true;
      this.shortageTimer = 20;
      this.eventBus?.emit('world:event', {
        text: `Shortage: only ${foodCount} food for ${characters.length} stickmen!`,
        type: 'danger',
      });
    } else if (!nowShort) {
      this.inShortage = false;
    }

    // Trade & partner bonding among nearby peers
    for (let i = 0; i < characters.length; i++) {
      const a = characters[i];
      for (let j = i + 1; j < characters.length; j++) {
        const b = characters[j];
        if (Math.abs(a.x - b.x) > 28 || Math.abs(a.y - b.y) > 24) continue;

        // Pair bonding
        if (!a.partnerId && !b.partnerId && a.relationships.getScore(b.id) >= 12) {
          a.partnerId = b.id;
          b.partnerId = a.id;
          const desc = `${a.name} and ${b.name} became partners!`;
          a.memory.add(desc, simTime);
          b.memory.add(desc, simTime);
          this.eventBus?.emit('world:event', { text: desc, type: 'positive' });
        }

        // Coin trade for food energy
        if (a.inventory.coins >= 2 && a.needs.hunger < 60 && b.inventory.coins < 2) {
          a.inventory.coins -= 1;
          b.inventory.coins += 1;
          a.needs.hunger = Math.min(100, a.needs.hunger + 20);
          this.eventBus?.emit('world:event', {
            text: `${a.name} traded 1 coin with ${b.name} for food.`,
            type: 'reward',
          });
        }
      }
    }
  }
}
