import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { generatePersonality } from '../../src/ai/personality.js';
import { createNeeds, updateNeeds } from '../../src/ai/needs.js';
import { MemoryStore } from '../../src/ai/memory.js';
import { RelationshipMap } from '../../src/ai/relationships.js';
import { DecisionEngine } from '../../src/ai/decisionEngine.js';
import { Camera } from '../../src/rendering/camera.js';
import { deserializeWorld, serializeWorld } from '../../src/storage/serialization.js';

test('CharacterFactory generates unique IDs', () => {
  const f = new CharacterFactory();
  const ids = new Set(Array.from({ length: 15 }, (_, i) => f.create({ x: i * 10, y: 200 }).id));
  assert.equal(ids.size, 15);
});

test('Personality and need decay work', () => {
  const p = generatePersonality();
  assert.ok(p.traitLabel);
  const n = createNeeds();
  const h0 = n.hunger;
  updateNeeds(n, p, 4);
  assert.ok(n.hunger < h0 && n.hunger >= 0);
});

test('MemoryStore enforces maxEntries bound', () => {
  const m = new MemoryStore(5);
  for (let i = 0; i < 10; i++) m.add(`ev-${i}`, i);
  assert.equal(m.entries.length, 5);
  assert.equal(m.getRecent(1)[0].text, 'ev-9');
});

test('RelationshipMap clamps scores between -100 and 100', () => {
  const r = new RelationshipMap();
  assert.equal(r.adjust('a', 150), 100);
  assert.equal(r.adjust('a', -250), -100);
  assert.equal(r.getLabel('a'), 'Rival');
});

test('DecisionEngine prioritizes low energy with rest', () => {
  const f = new CharacterFactory();
  const d = new DecisionEngine();
  const a = f.create({ x: 0, y: 200 });
  a.needs.energy = 5;
  a.decisionCooldown = 0;
  d.update([a], 0.1, []);
  assert.equal(a.behaviorState, 'rest');
});

test('Camera clamps zoom and resets cleanly', () => {
  const c = new Camera();
  c.zoomBy(10, 400, 300, 800, 600);
  assert.equal(c.zoom, 2.5);
  c.zoomBy(0.01, 400, 300, 800, 600);
  assert.equal(c.zoom, 0.4);
  c.reset();
  assert.deepEqual({ x: c.x, y: c.y, zoom: c.zoom }, { x: 0, y: 0, zoom: 1 });
});

test('Serialization roundtrip and invalid JSON rejection', () => {
  const f = new CharacterFactory();
  const c = f.create({ x: 25, y: 200 });
  c.inventory.coins = 2;
  const json = serializeWorld({ mode: 'Chaos', weather: 'wind', simTimeSeconds: 15, characters: [c], objects: [] });
  const res = deserializeWorld(json);
  assert.equal(res.ok, true);
  assert.equal(res.world.characters[0].inventory.coins, 2);
  assert.equal(deserializeWorld('{invalid').ok, false);
});
