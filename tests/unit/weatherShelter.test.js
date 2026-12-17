import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { WorldObject } from '../../src/entities/object.js';
import { WeatherSystem } from '../../src/systems/weatherSystem.js';

test('WeatherSystem clears shelters with staggered 1-6s release', () => {
  const f = new CharacterFactory();
  const c1 = f.create({ x: 0, y: 200 });
  const c2 = f.create({ x: 10, y: 200 });
  const house = new WorldObject({ type: 'house', x: 0, y: 200 });
  house.occupants = [c1.id, c2.id];
  c1.insideHouseId = house.id;
  c2.insideHouseId = house.id;

  const w = new WeatherSystem();
  w.setWeather('storm', [c1, c2]);
  w.setWeather('clear', [c1, c2]);

  // After 1.1s, c1 (1s) is released while c2 (2s) is still inside
  w.update([c1, c2], 1.1, [house]);
  assert.equal(c1.insideHouseId, null);
  assert.equal(c2.insideHouseId, house.id);

  // After another 1.1s, c2 is also released
  w.update([c1, c2], 1.1, [house]);
  assert.equal(c2.insideHouseId, null);
  assert.equal(house.occupants.length, 0);
});
