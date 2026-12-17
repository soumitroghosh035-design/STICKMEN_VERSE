import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { ConspiracySystem } from '../../src/systems/conspiracySystem.js';
import { EventBus } from '../../src/core/eventBus.js';

test('Newcomer with no allies recruits two others and strikes an Elite', () => {
  const bus = new EventBus();
  const f = new CharacterFactory();
  const newcomer = f.create({ x: 0, y: 200 });
  newcomer.isNewcomer = true;
  newcomer.tier = 'Struggler';

  const ally1 = f.create({ x: 20, y: 200 });
  ally1.tier = 'Struggler';
  const ally2 = f.create({ x: 40, y: 200 });
  ally2.tier = 'Citizen';

  const elite = f.create({ x: 80, y: 200 });
  elite.tier = 'Elite';

  const sys = new ConspiracySystem(bus);
  const plot = sys.recruitAndPlot(newcomer, [newcomer, ally1, ally2, elite], 1);

  assert.ok(plot);
  assert.equal(plot.memberIds.length, 3);
  assert.equal(plot.targetId, elite.id);
  assert.equal(elite.hp, 70);
});
