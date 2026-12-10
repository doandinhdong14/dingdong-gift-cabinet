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
 * Splits text into word groups of Unicode graphemes so Vietnamese diacritics
 * stay intact and words never break mid-word while revealing character by character.
 */
export function tokenizeIntoWordGroups(input: string): {
  groups: WordGroup[];
  totalGraphemes: number;
} {
  let graphemes: string[];

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('vi', { granularity: 'grapheme' });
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
