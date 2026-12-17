import test from 'node:test';
import assert from 'node:assert/strict';
import { CharacterFactory } from '../../src/entities/characterFactory.js';
import { EMOTIONS, updateEmotion } from '../../src/ai/emotions.js';

test('Emotions trigger from real state and respect 1.5s hold timer', () => {
  const f = new CharacterFactory();
  const c = f.create({ x: 0, y: 200 });

  assert.equal(updateEmotion(c, 0.1, 'clear'), EMOTIONS.HAPPY);

  c.needs.hunger = 10;
  assert.equal(updateEmotion(c, 0.1, 'clear'), EMOTIONS.HUNGRY);

  // Within 1.5s hold, emotion should not flicker
  c.needs.hunger = 90;
  assert.equal(updateEmotion(c, 0.2, 'clear'), EMOTIONS.HUNGRY);

  // After 1.5s hold expires, emotion updates
  assert.equal(updateEmotion(c, 2.0, 'storm'), EMOTIONS.SCARED);
});
