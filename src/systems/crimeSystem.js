/**
 * Handles crime witnessing, notoriety, Wanted list, mob formation, and punishment.
 */
export class CrimeSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.wantedList = new Set();
  }

  reportTheft(thief, victim, allCharacters, simTime = 0) {
    const witnesses = allCharacters.filter(
      (c) => c.id !== thief.id && c.id !== victim.id && Math.abs(c.x - thief.x) <= 180
    );
    if (witnesses.length === 0) return 0;

    thief.notoriety = Math.min(100, (thief.notoriety || 0) + witnesses.length * 20);
    if (thief.notoriety >= 30) {
      thief.isCriminal = true;
      this.wantedList.add(thief.id);
      const desc = `${thief.name} was caught stealing (${witnesses.length} witnesses) — WANTED!`;
      thief.memory.add(desc, simTime);
      this.eventBus?.emit('world:event', { text: desc, type: 'danger', criminalId: thief.id });
    }
    return witnesses.length;
  }

  update(characters, dt, simTime = 0) {
    for (const thiefId of Array.from(this.wantedList)) {
      const criminal = characters.find((c) => c.id === thiefId);
      if (!criminal) {
        this.wantedList.delete(thiefId);
        continue;
      }

      const mob = characters.filter(
        (c) => c.id !== criminal.id && !c.isCriminal && Math.abs(c.x - criminal.x) <= 160
      );

      if (mob.length >= 2) {
        // Mob punishes criminal (cartoon-style beating, non-lethal by default)
        criminal.hp = Math.max(10, criminal.hp - 25);
        criminal.vx = (criminal.x >= mob[0].x ? 1 : -1) * 180;
        criminal.isCriminal = false;
        criminal.notoriety = 0;
        this.wantedList.delete(thiefId);

        const desc = `A mob of ${mob.length} punished ${criminal.name} for crimes!`;
        criminal.memory.add(desc, simTime);
        this.eventBus?.emit('world:event', { text: desc, type: 'danger' });
      }
    }
  }
}
