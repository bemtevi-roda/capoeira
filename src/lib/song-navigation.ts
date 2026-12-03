export const SONG_NAVIGATION_KEY = 'songbook:song-navigation';
export const SONG_TURN_KEY = 'songbook:song-turn';

export interface SongNavigationEntry {
  slug: string;
  title: string;
  href: string;
}

export interface SongNavigationContext {
  locale: string;
  songs: SongNavigationEntry[];
}

export function songNeighbors(
  songs: readonly SongNavigationEntry[],
  currentSlug: string,
): { previous?: SongNavigationEntry; next?: SongNavigationEntry } {
  const index = songs.findIndex((song) => song.slug === currentSlug);
  return {
    previous: index > 0 ? songs[index - 1] : undefined,
    next: index >= 0 && index < songs.length - 1 ? songs[index + 1] : undefined,
  };
}
