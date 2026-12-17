/**
 * Handles newcomer arrivals, conspiracy recruitment, and strikes against Elites.
 */
export class ConspiracySystem {
  constructor(eventBus, minPopulation = 6) {
    this.eventBus = eventBus;
    this.minPopulation = minPopulation;
    this.plots = [];
    this.newcomerTimer = 15;
  }

  recruitAndPlot(leader, allCharacters, simTime = 0) {
    const elite = allCharacters.find((c) => c.tier === 'Elite' && c.id !== leader.id);
    if (!elite) return null;

    const allies = allCharacters
      .filter((c) => c.id !== leader.id && c.id !== elite.id && c.tier !== 'Elite')
      .slice(0, 2);

    if (allies.length < 2) return null;

    const plot = { leaderId: leader.id, memberIds: [leader.id, ...allies.map((a) => a.id)], targetId: elite.id };
    this.plots.push(plot);

    elite.hp = Math.max(10, elite.hp - 30);
    elite.vx = (elite.x >= leader.x ? 1 : -1) * 160;
    const desc = `${leader.name} recruited 2 allies and struck Elite ${elite.name}!`;
    leader.memory.add(desc, simTime);
    elite.memory.add(desc, simTime);
    this.eventBus?.emit('world:event', { text: desc, type: 'danger' });
    return plot;
  }

  update(engine, dt, simTime = 0) {
    this.newcomerTimer -= dt;
    if (this.newcomerTimer <= 0) {
      this.newcomerTimer = 20;
      if (engine.state.characters.length < this.minPopulation) {
        const newcomer = engine.spawnCharacter();
        if (newcomer) {
          newcomer.isNewcomer = true;
          this.eventBus?.emit('world:event', { text: `${newcomer.name} arrived in town.`, type: 'water' });
        }
      }
    }
  }
}
