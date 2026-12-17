/** Lowercase and strip accents and punctuation: "São Bento!" → "sao bento". Used for search and slugs. */
export function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Find folded search words in original text and return their original string offsets. */
export function foldedMatchRanges(text: string, words: string[]): Array<{ start: number; end: number }> {
  let folded = '';
  const map: Array<{ start: number; end: number }> = [];

  for (let i = 0; i < text.length;) {
    const char = text[i];
    const codePoint = char.codePointAt(0);
    const size = codePoint !== undefined && codePoint > 0xffff ? 2 : 1;
    const end = i + size;
    const normalized = text.slice(i, end).normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();

    for (const part of normalized) {
      if (/[\p{L}\p{N}]/u.test(part)) {
        folded += part;
        map.push({ start: i, end });
      } else if (folded && !folded.endsWith(' ')) {
        folded += ' ';
        map.push({ start: i, end });
      }
    }
    i = end;
  }

  const ranges: Array<{ start: number; end: number }> = [];
  for (const word of words) {
    let from = 0;
    while (true) {
      const index = folded.indexOf(word, from);
      if (index < 0) break;
      const before = index === 0 || folded[index - 1] === ' ';
      const afterIndex = index + word.length;
      const after = afterIndex === folded.length || folded[afterIndex] === ' ';
      if (before && after && map[index] && map[afterIndex - 1]) {
        ranges.push({ start: map[index].start, end: map[afterIndex - 1].end });
      }
      from = index + 1;
    }
  }

  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  return ranges.reduce<Array<{ start: number; end: number }>>((merged, range) => {
    const previous = merged.at(-1);
    if (previous && range.start <= previous.end) {
      previous.end = Math.max(previous.end, range.end);
    } else {
      merged.push({ ...range });
    }
    return merged;
  }, []);
}

export function slugify(s: string): string {
  return fold(s).replace(/\s+/g, '-');
}
