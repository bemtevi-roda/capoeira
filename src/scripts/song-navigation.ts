import {
  SONG_NAVIGATION_KEY,
  SONG_TURN_KEY,
  songNeighbors,
  type SongNavigationContext,
  type SongNavigationEntry,
} from '../lib/song-navigation';

function isSongEntry(value: unknown): value is SongNavigationEntry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'slug' in value &&
    typeof value.slug === 'string' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'href' in value &&
    typeof value.href === 'string'
  );
}

function readNavigationContext(locale: string, currentSlug: string): SongNavigationContext | undefined {
  let value: unknown;
  try {
    const stored = sessionStorage.getItem(SONG_NAVIGATION_KEY);
    if (!stored) return;
    value = JSON.parse(stored);
  } catch (error) {
    console.error('Could not read the song navigation list.', error);
    return;
  }

  if (
    typeof value !== 'object' ||
    value === null ||
    !('locale' in value) ||
    value.locale !== locale ||
    !('songs' in value) ||
    !Array.isArray(value.songs) ||
    !value.songs.every(isSongEntry)
  ) {
    return;
  }

  const songs = value.songs;
  const slugs = new Set(songs.map((song) => song.slug));
  if (slugs.size !== songs.length || !slugs.has(currentSlug)) return;

  try {
    if (
      songs.some((song) => {
        const url = new URL(song.href, location.href);
        return (
          !song.title ||
          url.origin !== location.origin ||
          !/\/songs\/[^/]+\/?$/.test(url.pathname)
        );
      })
    ) {
      return;
    }
  } catch {
    return;
  }

  return { locale, songs };
}

function setNeighbor(
  nav: HTMLElement,
  rel: 'prev' | 'next',
  position: number,
  song?: SongNavigationEntry,
): void {
  const existing = nav.querySelector<HTMLAnchorElement>(`a[rel="${rel}"]`);
  if (!song) {
    existing?.replaceWith(document.createElement('span'));
    return;
  }

  const link = existing ?? document.createElement('a');
  link.className = 'chip';
  link.rel = rel;
  const href = new URL(song.href, location.href);
  const query = new URL(location.href).searchParams.get('q')?.trim();
  if (query) href.searchParams.set('q', query);
  else href.searchParams.delete('q');
  link.href = `${href.pathname}${href.search}${href.hash}`;

  const title = document.createElement('span');
  title.className = 'pt-text';
  title.lang = 'pt-BR';
  title.textContent = song.title;

  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = rel === 'prev' ? '←' : '→';

  link.replaceChildren(...(rel === 'prev' ? [arrow, title] : [title, arrow]));
  if (!existing) nav.children.item(position)?.replaceWith(link);
}

export function initSongNavigation(): void {
  const article = document.querySelector<HTMLElement>('.song[data-song-slug]');
  const nav = document.querySelector<HTMLElement>('.song-nav');
  if (!article || !nav) return;

  const currentSlug = article.dataset.songSlug!;
  const locale = document.documentElement.dataset.locale ?? '';
  const context = readNavigationContext(locale, currentSlug);

  if (context) {
    const { previous, next } = songNeighbors(context.songs, currentSlug);
    setNeighbor(nav, 'prev', 0, previous);
    setNeighbor(nav, 'next', 2, next);
  }

  function showEdgeTurn(direction: 'next' | 'previous'): void {
    if (!article) return;
    article.removeAttribute('data-edge-turn');
    void article.offsetWidth;
    article.dataset.edgeTurn = direction;
  }

  try {
    const turn = sessionStorage.getItem(SONG_TURN_KEY);
    if (turn === 'next' || turn === 'previous') article.dataset.turn = turn;
    sessionStorage.removeItem(SONG_TURN_KEY);
  } catch (error) {
    console.error('Could not read the song page transition.', error);
  }

  nav.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>('a[rel="prev"], a[rel="next"]');
    if (!link) return;
    try {
      sessionStorage.setItem(SONG_TURN_KEY, link.rel === 'next' ? 'next' : 'previous');
    } catch (error) {
      console.error('Could not save the song page transition.', error);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest('input, textarea, select, [contenteditable="true"]')
    ) {
      return;
    }

    const rel = event.key === 'ArrowRight' ? 'next' : event.key === 'ArrowLeft' ? 'prev' : undefined;
    if (!rel) return;

    const link = nav.querySelector<HTMLAnchorElement>(`a[rel="${rel}"]`);
    event.preventDefault();
    if (link) link.click();
    else showEdgeTurn(rel === 'next' ? 'next' : 'previous');
  });

  let swipeStart: { x: number; y: number } | undefined;
  document.addEventListener('pointerdown', (event) => {
    const target = event.target;
    if (
      event.pointerType !== 'touch' ||
      !event.isPrimary ||
      !(target instanceof Element) ||
      target.closest('a, button, input, textarea, select, [contenteditable="true"]')
    ) {
      swipeStart = undefined;
      return;
    }
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  document.addEventListener('pointerup', (event) => {
    if (!swipeStart) return;
    const deltaX = event.clientX - swipeStart.x;
    const deltaY = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(deltaX) < 70 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;

    const rel = deltaX < 0 ? 'next' : 'prev';
    const link = nav.querySelector<HTMLAnchorElement>(`a[rel="${rel}"]`);
    if (link) link.click();
    else showEdgeTurn(rel === 'next' ? 'next' : 'previous');
  });
  document.addEventListener('pointercancel', () => {
    swipeStart = undefined;
  });
}
