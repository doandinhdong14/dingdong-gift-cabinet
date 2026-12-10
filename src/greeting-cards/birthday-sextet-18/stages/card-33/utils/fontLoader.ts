import { useEffect, useState } from 'react';

const FONT_LINK_ID = 'card33-artistic-google-fonts';
const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Charm:wght@700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Dancing+Script:wght@600;700&family=Pacifico&family=Playfair+Display:ital,wght@0,700;1,600;1,700&display=swap';

let fontLoadRequested = false;

/**
 * Injects artistic Vietnamese-ready Google Fonts once in browser contexts so
 * Canvas2D calligraphy textures render with real flowing script & editorial serif.
 */
export function ensureArtisticFontsInjected(): void {
  if (typeof document === 'undefined' || fontLoadRequested) return;
  fontLoadRequested = true;

  if (!document.getElementById(FONT_LINK_ID)) {
    const link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    link.href = GOOGLE_FONTS_HREF;
    document.head.appendChild(link);
  }
}

/**
 * Returns an incrementing revision number whenever web fonts finish loading,
 * prompting Canvas2D procedural textures to re-bake cleanly with the artistic font.
 */
export function useArtisticFontsRevision(): number {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    ensureArtisticFontsInjected();

    if (typeof document === 'undefined' || !('fonts' in document) || !document.fonts) {
      return;
    }

    let cancelled = false;
    const families = [
      '700 48px "Dancing Script"',
      '400 48px "Pacifico"',
      'italic 700 48px "Cormorant Garamond"',
      '700 48px "Playfair Display"',
      '700 48px "Charm"',
    ];

    Promise.allSettled(families.map((spec) => document.fonts.load(spec))).then(() => {
      if (!cancelled) {
        setRevision((r) => r + 1);
      }
    });

    const handleLoadingDone = () => {
      if (!cancelled) {
        setRevision((r) => r + 1);
      }
    };

    document.fonts.addEventListener?.('loadingdone', handleLoadingDone);
    return () => {
      cancelled = true;
      document.fonts.removeEventListener?.('loadingdone', handleLoadingDone);
    };
  }, []);

  return revision;
}
