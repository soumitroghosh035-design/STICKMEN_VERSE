/**
 * Handles character-to-character social interactions, relationship updates, and memories.
 */
export class InteractionSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  update(characters, dt, simTime = 0) {
    for (const c of characters) {
      c.socialCooldown = Math.max(0, (c.socialCooldown || 0) - dt);
    }

    for (let i = 0; i < characters.length; i++) {
      const a = characters[i];
      if (a.socialCooldown > 0) continue;

      for (let j = i + 1; j < characters.length; j++) {
        const b = characters[j];
        if (b.socialCooldown > 0) continue;

        if (Math.abs(a.x - b.x) <= 28 && Math.abs(a.y - b.y) <= 24) {
          this.interact(a, b, simTime);
          break;
        }
      }
    }
  }

  interact(a, b, simTime) {
    const friendly = a.personality.sociability + b.personality.sociability >= 0.7;
    const delta = friendly ? 12 : -10;

    a.relationships.adjust(b.id, delta);
    b.relationships.adjust(a.id, delta);

    a.needs.social = Math.min(100, a.needs.social + 18);
    b.needs.social = Math.min(100, b.needs.social + 18);

    const desc = friendly
      ? `${a.name} chatted happily with ${b.name}.`
      : `${a.name} had a tense moment with ${b.name}.`;

    a.memory.add(desc, simTime);
    b.memory.add(desc, simTime);

    a.socialCooldown = 4.0;
    b.socialCooldown = 4.0;

    if (this.eventBus) {
      this.eventBus.emit('world:event', { text: desc, type: friendly ? 'positive' : 'danger' });
    }
  }
}
