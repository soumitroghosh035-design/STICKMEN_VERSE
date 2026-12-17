import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { CrimeSystem } from '../../src/systems/crimeSystem.js';
import { EventBus } from '../../src/core/eventBus.js';

test('Staged theft in front of 3 witnesses creates Wanted entry, mob, and punishment', () => {
  const bus = new EventBus();
  const f = new CharacterFactory();
  const thief = f.create({ x: 0, y: 200 });
  const victim = f.create({ x: 20, y: 200 });
  const w1 = f.create({ x: 40, y: 200 });
  const w2 = f.create({ x: -40, y: 200 });
  const w3 = f.create({ x: 60, y: 200 });
  const all = [thief, victim, w1, w2, w3];

  const crime = new CrimeSystem(bus);
  const witnessCount = crime.reportTheft(thief, victim, all, 1);

  assert.equal(witnessCount, 3);
  assert.equal(thief.isCriminal, true);
  assert.equal(crime.wantedList.has(thief.id), true);

  crime.update(all, 0.1, 2);
  assert.equal(thief.hp, 75);
  assert.equal(thief.isCriminal, false);
  assert.equal(crime.wantedList.has(thief.id), false);
});
