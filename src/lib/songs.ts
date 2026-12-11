import type { CollectionEntry } from 'astro:content';
import { localePath, type Locale } from '../data/i18n.ts';
import { TAGS, type TagId } from '../data/tags.ts';
import { chooseAccent } from './song-accent.ts';

export type Song = CollectionEntry<'songs'>;

/** Song-page header colours, rotated through the alphabetical song list so neighbours differ. */
export function accent(index: number, tags: readonly TagId[] = []): string {
  return chooseAccent(index, tags.map((tag) => TAGS[tag].color));
}

export function sortSongs(songs: Song[]): Song[] {
  return [...songs].sort((a, b) => a.data.titles[0].localeCompare(b.data.titles[0], 'pt', { sensitivity: 'base' }));
}

export function songUrl(song: Song, locale: Locale): string {
  return localePath(locale, `songs/${song.id}/`);
}

export function tagUrl(tag: string, locale: Locale): string {
  return `${localePath(locale)}?tag=${encodeURIComponent(tag)}#songs`;
}

/** The song's line-for-line translation into the page's language, if it has one. */
export function translationOf(song: Song, locale: Locale): string | undefined {
  const text = locale === 'he' ? song.data.hebrew : locale === 'en' ? song.data.english : undefined;
  return text?.trim() ? text : undefined;
}

/** Localized notes for a song; Portuguese uses the English notes. */
export function notesOf(
  song: { data: { notesHebrew?: string; notesEnglish?: string } },
  locale: Locale,
): string | undefined {
  const text = locale === 'he' ? song.data.notesHebrew : song.data.notesEnglish;
  return text?.trim() ? text : undefined;
}
