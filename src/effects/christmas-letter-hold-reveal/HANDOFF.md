# Handoff — Card 15 (`christmas-letter-hold-reveal`)

## Summary
Implemented Card 15 (`christmas-letter-hold-reveal`) as a DOM scene package in `src/effects/christmas-letter-hold-reveal/`, recreating the vintage Christmas scrapbook letter design from the user's reference image with press-and-hold wax seal opening and smooth progressive text reveal.

## Key Features
- **Press-and-Hold Wax Seal Envelope**: Interactive crimson wax seal with circular golden progress ring (`holdDuration` configurable, keyboard accessible via Space/Enter) and 3D unfolding flap.
- **Bespoke Vintage Christmas Scrapbook Card**: Red-and-oatmeal tartan plaid background, scalloped eyelet crochet lace border, evergreen pine wreath with red bow, 3 patterned Christmas stockings, top-left doodles, and bottom-left floral heart patchwork with gingham ribbon bow.
- **Smooth Grapheme-Safe Text Reveal**: `Intl.Segmenter` preserves Vietnamese diacritics and multi-codepoint emojis (`❤️`, `🎄`, `🎁`, `✨`), revealing characters progressively with a warm golden ink glow and gliding writing spark.
