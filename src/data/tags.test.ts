import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeTagId, TAGS } from './tags.ts';

test('tag ids are case-insensitive', () => {
  assert.equal(normalizeTagId('Benguela'), 'benguela');
  assert.equal(normalizeTagId('BENGUELA'), 'benguela');
  assert.equal(normalizeTagId('Ladainha'), 'ladainha');
  assert.equal(normalizeTagId('Maculele'), 'maculele');
  assert.equal(TAGS.maculele.label, 'Maculelê');
});
