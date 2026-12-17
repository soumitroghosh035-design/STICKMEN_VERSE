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
      c.attackCooldown = Math.max(0, (c.attackCooldown || 0) - dt);
    }

    for (let i = 0; i < characters.length; i++) {
      const a = characters[i];
      for (let j = i + 1; j < characters.length; j++) {
        const b = characters[j];
        if (Math.abs(a.x - b.x) <= 28 && Math.abs(a.y - b.y) <= 24) {
          if ((a.weapon || b.weapon) && (a.attackCooldown <= 0 || b.attackCooldown <= 0)) {
            this.fight(a, b, simTime);
            break;
          }
          if (a.socialCooldown <= 0 && b.socialCooldown <= 0) {
            this.interact(a, b, simTime);
            break;
          }
        }
      }
    }

    for (let i = characters.length - 1; i >= 0; i--) {
      if (characters[i].hp <= 0) {
        const [ko] = characters.splice(i, 1);
        this.eventBus?.emit('world:event', { text: `${ko.name} was knocked out!`, type: 'danger' });
      }
    }
  }

  fight(a, b, simTime) {
    const attacker = a.weapon ? a : b;
    const defender = attacker === a ? b : a;
    const baseDmg = attacker.weapon === 'sword' ? 28 : 20;
    const blocked = defender.weapon && defender.personality.bravery > 0.5;
    const dmg = blocked ? Math.round(baseDmg * 0.5) : baseDmg;

    defender.hp = Math.max(0, defender.hp - dmg);
    attacker.animState = 'fighting';
    attacker.attackCooldown = 1.2;
    const awayDir = defender.x >= attacker.x ? 1 : -1;
    defender.vx = awayDir * (defender.hp < 30 ? 220 : 140);
    if (defender.hp > 0 && defender.hp < 30) {
      defender.behaviorState = 'flee';
    }

    attacker.relationships.adjust(defender.id, -25);
    defender.relationships.adjust(attacker.id, -35);

    const desc = blocked
      ? `${defender.name} blocked ${attacker.name}'s ${attacker.weapon} (${dmg} dmg)!`
      : `${attacker.name} struck ${defender.name} with a ${attacker.weapon}!`;
    attacker.memory.add(desc, simTime);
    defender.memory.add(desc, simTime);
    this.eventBus?.emit('world:event', { text: desc, type: 'danger' });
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

    a.socialCooldown = 12.0;
    b.socialCooldown = 12.0;

    if (this.eventBus) {
      this.eventBus.emit('world:event', { text: desc, type: friendly ? 'positive' : 'danger' });
    }
  }
}
