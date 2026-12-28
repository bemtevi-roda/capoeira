import { fold, foldedMatchRanges } from '../lib/text';

const HIGHLIGHT_VISIBLE_MS = 15_000;
const HIGHLIGHT_FADE_MS = 15_000;

function clearMarks(root: HTMLElement): void {
  for (const mark of [...root.querySelectorAll('mark[data-search-mark]')]) {
    mark.replaceWith(...mark.childNodes);
  }
  root.normalize();
}

function highlightRoot(root: HTMLElement, words: string[]): void {
  clearMarks(root);
  if (words.length === 0) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('mark[data-search-mark]')) continue;
    if (node.textContent?.trim()) nodes.push(node as Text);
  }

  for (const node of nodes) {
    const text = node.textContent ?? '';
    const ranges = foldedMatchRanges(text, words);
    for (const range of [...ranges].reverse()) {
      if (range.start >= range.end || range.end > text.length) continue;
      const domRange = document.createRange();
      domRange.setStart(node, range.start);
      domRange.setEnd(node, range.end);
      const mark = document.createElement('mark');
      mark.dataset.searchMark = '';
      try {
        domRange.surroundContents(mark);
      } catch {
        // Leave mixed-content text nodes unchanged if the range cannot be isolated.
      }
    }
  }
}

export function initSearchHighlight(): void {
  const roots = [...document.querySelectorAll<HTMLElement>('[data-lyrics]')];
  if (roots.length === 0) return;

  let startFadeTimer: number | undefined;
  let clearMarksTimer: number | undefined;

  const apply = () => {
    window.clearTimeout(startFadeTimer);
    window.clearTimeout(clearMarksTimer);

    const query = new URL(location.href).searchParams.get('q')?.trim() ?? '';
    const words = fold(query).split(' ').filter(Boolean);
    for (const root of roots) {
      highlightRoot(root, words);
    }

    if (words.length === 0) return;

    startFadeTimer = window.setTimeout(() => {
      for (const root of roots) {
        for (const mark of root.querySelectorAll<HTMLElement>('mark[data-search-mark]')) {
          const backgroundColor = getComputedStyle(mark).backgroundColor;
          mark.animate(
            [{ backgroundColor }, { backgroundColor: 'transparent' }],
            {
              duration: HIGHLIGHT_FADE_MS,
              easing: 'linear',
              fill: 'forwards',
            },
          );
        }
      }

      clearMarksTimer = window.setTimeout(() => {
        for (const root of roots) {
          clearMarks(root);
        }
      }, HIGHLIGHT_FADE_MS);
    }, HIGHLIGHT_VISIBLE_MS);
  };

  apply();
  window.addEventListener('popstate', apply);
  window.addEventListener('pageshow', apply);
}
