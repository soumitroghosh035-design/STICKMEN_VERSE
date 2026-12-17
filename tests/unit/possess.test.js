import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { CrimeSystem } from '../../src/systems/crimeSystem.js';
import { EventBus } from '../../src/core/eventBus.js';

test('Possessed character can steal, be caught by witnesses, and be punished by mob', () => {
  const bus = new EventBus();
  const f = new CharacterFactory();
  const player = f.create({ x: 0, y: 200 });
  const victim = f.create({ x: 20, y: 200 });
  victim.inventory.coins = 2;
  const w1 = f.create({ x: 40, y: 200 });
  const w2 = f.create({ x: -30, y: 200 });
  const all = [player, victim, w1, w2];

  const crime = new CrimeSystem(bus);
  // Simulate possessed steal
  victim.inventory.coins -= 1;
  player.inventory.coins += 1;
  crime.reportTheft(player, victim, all, 1);

  assert.equal(player.inventory.coins, 1);
  assert.equal(player.isCriminal, true);
  assert.equal(crime.wantedList.has(player.id), true);

  crime.update(all, 0.1, 2);
  assert.equal(player.hp, 75);
  assert.equal(player.isCriminal, false);
});
