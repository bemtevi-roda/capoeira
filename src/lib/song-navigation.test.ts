import assert from 'node:assert/strict';
import test from 'node:test';
import { songNeighbors, type SongNavigationEntry } from './song-navigation.ts';

const songs: SongNavigationEntry[] = [
  { slug: 'first', title: 'First', href: '/songs/first/' },
  { slug: 'middle', title: 'Middle', href: '/songs/middle/' },
  { slug: 'last', title: 'Last', href: '/songs/last/' },
];

test('song navigation stops at both ends of a filtered list', () => {
  const first = songNeighbors(songs, 'first');
  assert.equal(first.previous, undefined);
  assert.equal(first.next, songs[1]);

  const last = songNeighbors(songs, 'last');
  assert.equal(last.previous, songs[1]);
  assert.equal(last.next, undefined);
});

test('song navigation stops when the filtered list contains one song', () => {
  const only = songNeighbors([songs[0]], 'first');
  assert.equal(only.previous, undefined);
  assert.equal(only.next, undefined);
});
