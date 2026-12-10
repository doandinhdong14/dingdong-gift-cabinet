import React, { useId } from 'react';

export interface WishTagCardProps {
  wishText: string;
  paperColor: string;
  ribbonColor: string;
  isSelected: boolean;
  isDimmed: boolean;
  selectionProgress: number; // 0..1 during spotlight + morph
  morphProgress: number; // 0..1 while condensing into comet core
  swayDeg: number;
  disabled: boolean;
  onSelect: (el: HTMLButtonElement) => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}

function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const mix = (channel: number) =>
    amount >= 0
      ? Math.round(channel + (255 - channel) * amount)
      : Math.round(channel * (1 + amount));

  const nr = Math.max(0, Math.min(255, mix(r)));
  const ng = Math.max(0, Math.min(255, mix(g)));
  const nb = Math.max(0, Math.min(255, mix(b)));
  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`;
}

export const WishTagCard: React.FC<WishTagCardProps> = ({
  wishText,
  paperColor,
  ribbonColor,
  isSelected,
  isDimmed,
  selectionProgress,
  morphProgress,
  swayDeg,
  disabled,
  onSelect,
  buttonRef,
}) => {
  const uid = useId().replace(/:/g, '');
  const paperLight = shadeHex(paperColor, 0.28);
  const paperEdge = shadeHex(paperColor, -0.14);
  const ribbonLight = shadeHex(ribbonColor, 0.34);
  const ribbonDark = shadeHex(ribbonColor, -0.22);
  const ribbonShadow = shadeHex(ribbonColor, -0.38);

  // Selected card glows up, lifts, then shrinks cleanly into the comet nucleus
  const selectedScale = isSelected
    ? 1 + Math.sin(Math.min(1, selectionProgress) * Math.PI * 0.5) * 0.14 - morphProgress * 0.88
    : 1;
  const selectedOpacity = isSelected
    ? Math.max(0, 1 - Math.pow(morphProgress, 1.6))
    : isDimmed
    ? 0
    : 1;

  const glowStrength = isSelected ? 0.35 + selectionProgress * 0.65 : 0;

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`bc36-tag-btn ${isSelected ? 'is-selected' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
      disabled={disabled}
      onClick={(e) => onSelect(e.currentTarget)}
      aria-label={`Chọn điều ước: ${wishText}`}
      style={{
        opacity: selectedOpacity,
        transform: `rotate(${isSelected ? 0 : swayDeg.toFixed(2)}deg) scale(${selectedScale.toFixed(4)})`,
        filter: isSelected
          ? `drop-shadow(0 0 ${14 + glowStrength * 28}px rgba(255, 224, 168, ${
              0.55 + glowStrength * 0.4
            })) drop-shadow(0 0 ${6 + glowStrength * 14}px rgba(255, 175, 195, 0.65))`
          : undefined,
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      <svg
        className="bc36-tag-svg"
        viewBox="0 0 180 248"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`paper-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor={paperLight} />
            <stop offset="52%" stopColor={paperColor} />
            <stop offset="100%" stopColor={paperEdge} />
          </linearGradient>

          <radialGradient id={`paper-glow-${uid}`} cx="50%" cy="45%" r="58%">
            <stop offset="0%" stopColor="#fffdf6" stopOpacity={isSelected ? 0.72 : 0.25} />
            <stop offset="70%" stopColor={paperColor} stopOpacity="0" />
            <stop offset="100%" stopColor={paperEdge} stopOpacity="0.18" />
          </radialGradient>

          <linearGradient id={`ribbon-left-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={ribbonLight} />
            <stop offset="55%" stopColor={ribbonColor} />
            <stop offset="100%" stopColor={ribbonDark} />
          </linearGradient>

          <linearGradient id={`ribbon-right-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={ribbonLight} />
            <stop offset="50%" stopColor={ribbonColor} />
            <stop offset="100%" stopColor={ribbonShadow} />
          </linearGradient>

          <linearGradient id={`eyelet-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f0d399" />
            <stop offset="50%" stopColor="#be904e" />
            <stop offset="100%" stopColor="#7a5425" />
          </linearGradient>

          <radialGradient id={`petal-${uid}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffeaf0" />
            <stop offset="55%" stopColor="#f59ab0" />
            <stop offset="100%" stopColor="#d95f7e" />
          </radialGradient>

          <radialGradient id={`petal-soft-${uid}`} cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#fff2f5" />
            <stop offset="65%" stopColor="#f7b7c6" />
            <stop offset="100%" stopColor="#e27b96" />
          </radialGradient>
        </defs>

        {/* Soft ambient shadow under parchment tag */}
        <path
          d="M 48 40 C 44 50, 34 56, 22 57 L 22 224 Q 22 238 36 238 L 144 238 Q 158 238 158 224 L 158 57 C 146 56, 136 50, 132 40 L 118 34 Q 90 30 62 34 Z"
          fill="rgba(8, 2, 5, 0.42)"
          transform="translate(0, 5)"
        />

        {/* Notched vintage gift tag silhouette */}
        <path
          d="M 48 38 C 44 48, 34 54, 22 55 L 22 222 Q 22 236 36 236 L 144 236 Q 158 236 158 222 L 158 55 C 146 54, 136 48, 132 38 L 118 32 Q 90 28 62 32 Z"
          fill={`url(#paper-${uid})`}
          stroke={isSelected ? 'rgba(255, 240, 200, 0.9)' : 'rgba(196, 170, 138, 0.6)'}
          strokeWidth={isSelected ? '1.6' : '1'}
        />

        {/* Warm paper highlight / selection glow */}
        <path
          d="M 48 38 C 44 48, 34 54, 22 55 L 22 222 Q 22 236 36 236 L 144 236 Q 158 236 158 222 L 158 55 C 146 54, 136 48, 132 38 L 118 32 Q 90 28 62 32 Z"
          fill={`url(#paper-glow-${uid})`}
        />

        {/* Delicate inner border line */}
        <path
          d="M 52 45 C 48 53, 39 59, 29 60 L 29 219 Q 29 229 39 229 L 141 229 Q 151 229 151 219 L 151 60 C 141 59, 132 53, 128 45 L 115 39 Q 90 36 65 39 Z"
          fill="none"
          stroke="rgba(148, 114, 88, 0.22)"
          strokeWidth="0.9"
          strokeDasharray="3 2.5"
        />

        {/* Brass eyelet grommet at top */}
        <circle cx="90" cy="48" r="8.2" fill={`url(#eyelet-${uid})`} />
        <circle cx="90" cy="48" r="5.1" fill="#2a1118" />
        <circle
          cx="90"
          cy="48"
          r="6.6"
          fill="none"
          stroke="rgba(255, 244, 214, 0.45)"
          strokeWidth="0.7"
        />

        {/* Silky ribbon tails & loop passing through the eyelet (matching video) */}
        <g>
          {/* Back shadow of ribbon on paper */}
          <path
            d="M 84 47 C 75 34, 67 20, 62 6 L 76 3 C 81 17, 87 31, 91 45 Z"
            fill="rgba(50, 18, 26, 0.18)"
            transform="translate(1, 2)"
          />

          {/* Left ribbon tail rising upward */}
          <path
            d="M 86 48 C 77 35, 69 20, 62 5 C 67 3, 73 2, 78 4 C 81 18, 86 33, 91 46 Z"
            fill={`url(#ribbon-left-${uid})`}
          />
          {/* Left ribbon silk highlight crease */}
          <path
            d="M 87 44 C 79 32, 72 19, 67 6"
            fill="none"
            stroke="rgba(255, 244, 242, 0.55)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Right ribbon tail arching outward */}
          <path
            d="M 90 47 C 95 33, 102 20, 111 8 C 115 10, 119 13, 121 17 C 110 27, 101 36, 94 48 Z"
            fill={`url(#ribbon-right-${uid})`}
          />
          <path
            d="M 92 45 C 98 34, 105 23, 114 12"
            fill="none"
            stroke="rgba(255, 244, 242, 0.45)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* Small front knot/wrap over the eyelet */}
          <path
            d="M 83 45 Q 90 40 97 45 Q 95 52 90 52 Q 85 52 83 45 Z"
            fill={ribbonColor}
            stroke={ribbonDark}
            strokeWidth="0.7"
          />
          <path
            d="M 85 45 Q 90 42 95 45"
            fill="none"
            stroke={ribbonLight}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Tiny lower ribbon overlap tab */}
          <path
            d="M 87 51 L 83 60 L 90 57 L 96 61 L 93 51 Z"
            fill={ribbonDark}
            opacity="0.75"
          />
        </g>

        {/* Bottom-left cherry / plum blossom botanical illustration */}
        <g transform="translate(22, 166)">
          {/* Slender blossom branch */}
          <path
            d="M -2 62 C 12 52, 22 40, 36 30 C 46 23, 55 18, 66 10"
            fill="none"
            stroke="#734843"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M 18 44 C 20 34, 24 25, 30 16"
            fill="none"
            stroke="#7e524b"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M 38 29 C 48 31, 56 35, 65 42"
            fill="none"
            stroke="#7e524b"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* Small sage leaves / buds */}
          <ellipse cx="48" cy="21" rx="4.2" ry="2.1" transform="rotate(-28 48 21)" fill="#9eb08d" opacity="0.88" />
          <ellipse cx="32" cy="18" rx="3.8" ry="1.9" transform="rotate(-62 32 18)" fill="#9eb08d" opacity="0.85" />
          <circle cx="67" cy="9" r="3.2" fill="#ea7e96" />
          <circle cx="66" cy="43" r="2.7" fill="#f198ac" />

          {/* Main 5-petal blossom 1 (lower-left) */}
          <g transform="translate(20, 44)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 0 0 C -5 -6, -7 -13, 0 -15 C 7 -13, 5 -6, 0 0 Z"
                fill={`url(#petal-${uid})`}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="3.2" fill="#a83b59" />
            <circle cx="-1.5" cy="-1.5" r="0.9" fill="#ffe799" />
            <circle cx="1.8" cy="-1.1" r="0.9" fill="#ffe799" />
            <circle cx="0.2" cy="2" r="0.9" fill="#ffe799" />
          </g>

          {/* Secondary 5-petal blossom 2 (upper-center) */}
          <g transform="translate(39, 25) scale(0.84) rotate(18)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 0 0 C -5 -6, -7 -13, 0 -15 C 7 -13, 5 -6, 0 0 Z"
                fill={`url(#petal-soft-${uid})`}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="3" fill="#b44564" />
            <circle cx="-1.3" cy="-1.2" r="0.85" fill="#ffe799" />
            <circle cx="1.6" cy="0.8" r="0.85" fill="#ffe799" />
          </g>

          {/* Small blossom 3 (upper-left) */}
          <g transform="translate(28, 12) scale(0.62) rotate(-14)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M 0 0 C -5 -6, -7 -13, 0 -15 C 7 -13, 5 -6, 0 0 Z"
                fill={`url(#petal-${uid})`}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="3" fill="#a83b59" />
          </g>

          {/* Tiny floating sakura petals */}
          <path
            d="M 54 52 C 58 49, 62 51, 59 56 C 56 57, 53 55, 54 52 Z"
            fill="#f59ab0"
            opacity="0.85"
          />
          <path
            d="M 74 28 C 77 25, 81 27, 78 31 C 75 32, 73 30, 74 28 Z"
            fill="#f7b7c6"
            opacity="0.8"
          />
        </g>
      </svg>

      {/* Centered handwritten/serif wish text over the paper tag */}
      <span className="bc36-tag-label">{wishText}</span>
    </button>
  );
};
