export interface GraphemeToken {
  text: string;
  isWhitespace: boolean;
  index: number;
}

export interface WordGroup {
  wordIndex: number;
  isWhitespace: boolean;
  chars: GraphemeToken[];
}

/**
 * Splits text into grapheme clusters safely (preserving Vietnamese diacritics & multi-codepoint emojis like ❤️),
 * then groups into non-breaking words so progressive reveal never wraps mid-word or shifts layout.
 */
export function tokenizeIntoWordGroups(input: string): {
  groups: WordGroup[];
  totalGraphemes: number;
} {
  let graphemes: string[];

  if (typeof Intl !== 'undefined' && typeof (Intl as any).Segmenter === 'function') {
    const segmenter = new (Intl as any).Segmenter('vi', { granularity: 'grapheme' });
    graphemes = Array.from(segmenter.segment(input), (s: { segment: string }) => s.segment);
  } else {
    graphemes = Array.from(input);
  }

  const groups: WordGroup[] = [];
  let currentChars: GraphemeToken[] = [];
  let currentIsWs: boolean | null = null;
  let wordIndex = 0;

  graphemes.forEach((ch, index) => {
    const isWs = /\s/.test(ch);
    if (currentIsWs === null || currentIsWs === isWs) {
      currentIsWs = isWs;
      currentChars.push({ text: ch, isWhitespace: isWs, index });
    } else {
      groups.push({
        wordIndex: wordIndex++,
        isWhitespace: currentIsWs,
        chars: currentChars,
      });
      currentIsWs = isWs;
      currentChars = [{ text: ch, isWhitespace: isWs, index }];
    }
  });

  if (currentChars.length > 0 && currentIsWs !== null) {
    groups.push({
      wordIndex: wordIndex++,
      isWhitespace: currentIsWs,
      chars: currentChars,
    });
  }

  return {
    groups,
    totalGraphemes: graphemes.length,
  };
}
