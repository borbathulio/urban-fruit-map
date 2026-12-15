import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inSeason, validateTree } from './src/trees.js';

test('inSeason handles normal and year-wrapping seasons', () => {
  assert.ok(inSeason(10, 12, 11));
  assert.ok(!inSeason(10, 12, 1));
  assert.ok(inSeason(11, 2, 12) && inSeason(11, 2, 1) && inSeason(11, 2, 2));
  assert.ok(!inSeason(11, 2, 6));
});

test('validateTree accepts a good tree and trims the note', () => {
  const t = validateTree({ fruit: 'mango', lat: -23.5, lng: -46.6, start: 10, end: 1, note: '  park  ', extra: 'x' });
  assert.deepEqual(t, { fruit: 'mango', lat: -23.5, lng: -46.6, start: 10, end: 1, note: 'park' });
});

test('validateTree rejects bad input', () => {
  const ok = { fruit: 'mango', lat: 0, lng: 0, start: 1, end: 2 };
  for (const bad of [null, { ...ok, fruit: 'toString' }, { ...ok, lat: 91 }, { ...ok, lng: '1' }, { ...ok, start: 13 }, { ...ok, end: 1.5 }, { ...ok, note: 'x'.repeat(201) }]) {
    assert.throws(() => validateTree(bad));
  }
});
