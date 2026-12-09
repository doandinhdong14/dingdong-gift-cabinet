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

interface SegmentItem {
  segment: string;
}

interface SegmenterLike {
  segment(input: string): Iterable<SegmentItem>;
}

interface IntlWithSegmenter {
  Segmenter?: new (
    locale: string,
    options: { granularity: 'grapheme' | 'word' | 'sentence' }
  ) => SegmenterLike;
}

/**
 * Splits text into grapheme clusters safely (preserving Vietnamese diacritics & emojis),
 * then groups into non-breaking words so progressive reveal never wraps mid-word.
 */
export function tokenizeIntoWordGroups(input: string): {
  groups: WordGroup[];
  totalGraphemes: number;
} {
  let graphemes: string[];
  const intlObj = typeof Intl !== 'undefined' ? (Intl as unknown as IntlWithSegmenter) : undefined;

  if (intlObj && typeof intlObj.Segmenter === 'function') {
    const segmenter = new intlObj.Segmenter('vi', { granularity: 'grapheme' });
    graphemes = Array.from(segmenter.segment(input), (s) => s.segment);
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
