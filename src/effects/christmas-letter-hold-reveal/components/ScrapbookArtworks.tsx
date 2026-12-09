import React from 'react';

/**
 * Hero top-center evergreen pine wreath with crimson berries & red satin bow
 */
export const ChristmasWreathSvg: React.FC<{ className?: string }> = ({ className }) => {
  const needles = [
    0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210, 225, 240, 255, 270, 285,
    300, 315, 330, 345,
  ];
  const berries = [
    [100, 42], [107, 45], [103, 50],
    [138, 66], [144, 72], [136, 74],
    [146, 112], [141, 118], [149, 120],
    [122, 146], [116, 151], [125, 153],
    [76, 148], [82, 153], [72, 154],
    [48, 120], [54, 125], [45, 128],
    [46, 78], [52, 72], [55, 81],
    [78, 46], [85, 42],
  ];

  return (
    <svg viewBox="0 0 190 190" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="wreathShadow" cx="50%" cy="52%" r="48%">
          <stop offset="55%" stopColor="rgba(20, 35, 18, 0.35)" />
          <stop offset="100%" stopColor="rgba(20, 35, 18, 0)" />
        </radialGradient>
        <linearGradient id="bowRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="55%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
      </defs>

      <circle cx="95" cy="100" r="76" fill="url(#wreathShadow)" />

      {/* Layered pine boughs */}
      <g transform="translate(95, 98)">
        {needles.map((deg, idx) => {
          const r = 53 + (idx % 3) * 3;
          const color = idx % 3 === 0 ? '#1c4223' : idx % 3 === 1 ? '#2e5e34' : '#437947';
          return (
            <g key={deg} transform={`rotate(${deg}) translate(0, ${-r})`}>
              <ellipse cx="0" cy="0" rx="16" ry="24" fill={color} transform="rotate(18)" opacity="0.94" />
              <ellipse cx="-6" cy="4" rx="11" ry="18" fill="#518a52" transform="rotate(-24)" opacity="0.72" />
              <path d="M-2,-18 L0,-24 L2,-18" stroke="#74a972" strokeWidth="1.4" fill="none" />
            </g>
          );
        })}
        {/* Inner darker ring for depth */}
        <circle cx="0" cy="0" r="35" fill="none" stroke="#16301b" strokeWidth="6" opacity="0.5" />
      </g>

      {/* Glossy holly berries */}
      {berries.map(([bx, by], idx) => (
        <g key={idx}>
          <circle cx={bx} cy={by} r="4.2" fill="#991b1b" />
          <circle cx={bx - 0.5} cy={by - 0.5} r="3.4" fill="#dc2626" />
          <circle cx={bx - 1.3} cy={by - 1.3} r="1.1" fill="#fecaca" />
        </g>
      ))}

      {/* Red Satin Bow at Top */}
      <g transform="translate(95, 36)">
        {/* Flowing tails */}
        <path d="M-6,6 Q-24,28 -30,44 L-16,38 Q-8,22 -2,10 Z" fill="#7f1d1d" />
        <path d="M-5,6 Q-20,25 -26,40 L-15,35 Q-7,20 -1,10 Z" fill="url(#bowRed)" />
        <path d="M6,6 Q24,28 30,44 L16,38 Q8,22 2,10 Z" fill="#7f1d1d" />
        <path d="M5,6 Q20,25 26,40 L15,35 Q7,20 1,10 Z" fill="url(#bowRed)" />

        {/* Left loop */}
        <path d="M-4,2 C-28,-22 -44,-4 -32,12 C-22,22 -8,10 -4,4 Z" fill="url(#bowRed)" stroke="#7f1d1d" strokeWidth="1" />
        <path d="M-8,2 C-22,-10 -30,-1 -24,7" fill="none" stroke="#f87171" strokeWidth="1.2" opacity="0.55" />

        {/* Right loop */}
        <path d="M4,2 C28,-22 44,-4 32,12 C22,22 8,10 4,4 Z" fill="url(#bowRed)" stroke="#7f1d1d" strokeWidth="1" />
        <path d="M8,2 C22,-10 30,-1 24,7" fill="none" stroke="#f87171" strokeWidth="1.2" opacity="0.55" />

        {/* Center knot */}
        <rect x="-8" y="-6" width="16" height="14" rx="5" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.2" />
        <path d="M-4,-2 Q0,1 4,-2" stroke="#fca5a5" strokeWidth="1.2" fill="none" opacity="0.6" />
      </g>
    </svg>
  );
};

/**
 * Three patterned Christmas stockings in the top-right corner
 */
export const ChristmasStockingsSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 180 120" className={className} aria-hidden="true">
    {/* Stocking 1: Green & cream striped */}
    <g transform="translate(8, 12) rotate(-3)">
      <path d="M12,18 L34,18 L34,62 C34,74 28,82 14,84 C4,85 0,77 4,69 C7,64 12,62 12,56 Z" fill="#f3ead8" stroke="#374151" strokeWidth="1.2" />
      <path d="M12,26 L34,26 M12,36 L34,36 M12,46 L34,46 M12,56 L34,56" stroke="#2f5d3a" strokeWidth="4.5" />
      <path d="M14,68 C22,68 28,74 25,80 C20,84 10,84 7,79 C5,74 9,69 14,68 Z" fill="#2f5d3a" />
      {/* Pine sprig & white cuff */}
      <path d="M18,14 L12,3 M23,14 L23,2 M28,14 L34,4" stroke="#2f5d3a" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="9" y="12" width="28" height="11" rx="4" fill="#faf5eb" stroke="#d1c4ae" strokeWidth="1.2" />
    </g>

    {/* Stocking 2: Cream & red striped/dotted */}
    <g transform="translate(62, 10)">
      <path d="M12,18 L34,18 L34,62 C34,74 28,82 14,84 C4,85 0,77 4,69 C7,64 12,62 12,56 Z" fill="#f7efe0" stroke="#991b1b" strokeWidth="1.2" />
      <path d="M12,28 L34,28 M12,42 L34,42" stroke="#b91c1c" strokeWidth="4.5" />
      <circle cx="19" cy="54" r="2.2" fill="#dc2626" />
      <circle cx="28" cy="54" r="2.2" fill="#dc2626" />
      <circle cx="23" cy="63" r="2.2" fill="#dc2626" />
      <path d="M14,68 C22,68 28,74 25,80 C20,84 10,84 7,79 C5,74 9,69 14,68 Z" fill="#b91c1c" />
      <path d="M18,14 L12,3 M23,14 L23,2 M28,14 L34,4" stroke="#2f5d3a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="23" cy="10" r="2.6" fill="#dc2626" />
      <rect x="9" y="12" width="28" height="11" rx="4" fill="#faf5eb" stroke="#d1c4ae" strokeWidth="1.2" />
    </g>

    {/* Stocking 3: Red with white polka dots */}
    <g transform="translate(116, 12) rotate(4)">
      <path d="M12,18 L34,18 L34,62 C34,74 28,82 14,84 C4,85 0,77 4,69 C7,64 12,62 12,56 Z" fill="#c8232c" stroke="#7f1d1d" strokeWidth="1.2" />
      <circle cx="19" cy="32" r="2.2" fill="#fff7ed" />
      <circle cx="28" cy="36" r="2" fill="#fff7ed" />
      <circle cx="18" cy="46" r="2.2" fill="#fff7ed" />
      <circle cx="28" cy="52" r="2.1" fill="#fff7ed" />
      <circle cx="21" cy="62" r="2" fill="#fff7ed" />
      <path d="M14,68 C22,68 28,74 25,80 C20,84 10,84 7,79 C5,74 9,69 14,68 Z" fill="#e5d5be" />
      <path d="M18,14 L12,3 M23,14 L23,2 M28,14 L34,4" stroke="#2f5d3a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="20" cy="9" r="2.4" fill="#dc2626" />
      <rect x="9" y="12" width="28" height="11" rx="4" fill="#faf5eb" stroke="#d1c4ae" strokeWidth="1.2" />
    </g>
  </svg>
);

/**
 * Top-left cute knitted apple ornament, felt/outlined stars & spiral doodle
 */
export const TopLeftDoodlesSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 150 155" className={className} aria-hidden="true">
    {/* Knitted apple/ornament */}
    <g transform="translate(10, 6)">
      <path d="M24,6 Q26,0 30,2" stroke="#5c4033" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M26,8 C10,8 4,22 7,35 C10,48 21,50 26,47 C31,50 42,48 45,35 C48,22 42,8 26,8 Z" fill="#9e1b22" stroke="#7f1d1d" strokeWidth="1.5" />
      <ellipse cx="26" cy="28" rx="12" ry="13" fill="#f5ead6" />
      <circle cx="26" cy="28" r="2.4" fill="#7c5238" />
    </g>

    {/* Fuzzy burgundy felt star */}
    <polygon
      points="36,68 42,82 57,83 45,92 49,107 36,99 23,107 27,92 15,83 30,82"
      fill="#590d16"
      stroke="#450a11"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Hand-drawn crimson outlined star */}
    <polygon
      points="88,78 93,90 106,91 96,99 99,112 88,105 77,112 80,99 70,91 83,90"
      fill="none"
      stroke="#8c151f"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Red spiral doodle */}
    <path
      d="M52,130 C52,126 57,126 57,130 C57,136 47,137 46,130 C45,121 62,119 64,129 C66,141 43,144 40,131 C37,117 65,112 70,127"
      fill="none"
      stroke="#991b1b"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Bottom-left scrapbook collage: cursive script scrap, floral heart patchwork, gingham bow & stars
 */
export const BottomLeftCollageSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 280 260" className={className} aria-hidden="true">
    <defs>
      <pattern id="ginghamBrown" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="#f3ebd9" />
        <rect width="6" height="12" fill="#5b4330" fillOpacity="0.68" />
        <rect width="12" height="6" fill="#463222" fillOpacity="0.65" />
      </pattern>
      <clipPath id="scrapClip">
        <path d="M0,42 C35,52 75,85 110,128 C142,168 158,215 170,260 L0,260 Z" />
      </clipPath>
    </defs>

    {/* Torn vintage manuscript paper scrap */}
    <g clipPath="url(#scrapClip)">
      <rect x="0" y="38" width="180" height="222" fill="#dec8a4" />
      <g stroke="#785c3f" strokeWidth="1" opacity="0.45" fill="none">
        <path d="M8,68 Q40,62 72,70 T118,68" />
        <path d="M6,84 Q42,78 78,86 T128,84" />
        <path d="M10,100 Q45,94 84,102 T138,100" />
        <path d="M8,116 Q50,110 92,118 T148,116" />
        <path d="M12,132 Q55,126 98,134 T152,132" />
      </g>

      {/* Patchwork floral heart fabric square */}
      <g transform="translate(8, 146) rotate(-5)">
        <rect x="0" y="0" width="92" height="86" rx="3" fill="#c7ad83" stroke="#856542" strokeWidth="1.5" strokeDasharray="3 2" />
        <path
          d="M46,66 C28,54 16,42 16,28 C16,18 24,12 33,12 C39,12 44,16 46,20 C48,16 53,12 59,12 C68,12 76,18 76,28 C76,42 64,54 46,66 Z"
          fill="#f2e4cc"
          stroke="#9e2a2b"
          strokeWidth="1.5"
          strokeDasharray="2 2"
        />
        {/* Tiny red flowers inside heart */}
        <circle cx="34" cy="30" r="4.5" fill="#b91c1c" />
        <circle cx="56" cy="36" r="4" fill="#dc2626" />
        <circle cx="44" cy="48" r="3.5" fill="#991b1b" />
        <circle cx="14" cy="70" r="4" fill="#d8c39e" stroke="#8c6c4a" strokeWidth="1" />
        <circle cx="76" cy="68" r="4" fill="#d8c39e" stroke="#8c6c4a" strokeWidth="1" />
      </g>
    </g>

    {/* Diagonal Brown Gingham Ribbon */}
    <path
      d="M-6,102 L152,265 L170,265 L-6,84 Z"
      fill="url(#ginghamBrown)"
      stroke="#3d2b1d"
      strokeWidth="1.2"
    />

    {/* Gingham Double-Loop Bow */}
    <g transform="translate(46, 148) rotate(-25)">
      <path d="M0,4 C-28,-22 -48,-4 -36,14 C-24,26 -8,12 0,6 Z" fill="url(#ginghamBrown)" stroke="#3d2b1d" strokeWidth="1.4" />
      <path d="M0,4 C28,-22 48,-4 36,14 C24,26 8,12 0,6 Z" fill="url(#ginghamBrown)" stroke="#3d2b1d" strokeWidth="1.4" />
      <path d="M-2,6 L-26,48 L-12,50 L2,10 Z" fill="url(#ginghamBrown)" stroke="#3d2b1d" strokeWidth="1.2" />
      <path d="M2,6 L28,48 L14,50 L-2,10 Z" fill="url(#ginghamBrown)" stroke="#3d2b1d" strokeWidth="1.2" />
      <rect x="-8" y="-5" width="16" height="15" rx="4" fill="url(#ginghamBrown)" stroke="#3d2b1d" strokeWidth="1.4" />
    </g>

    {/* Burgundy Felt Stars & Outlined Star */}
    <polygon
      points="34,12 40,24 53,25 43,34 46,47 34,40 22,47 25,34 15,25 28,24"
      fill="#590d16"
    />
    <polygon
      points="66,46 70,55 80,56 72,63 74,73 66,68 58,73 60,63 52,56 62,55"
      fill="none"
      stroke="#8c151f"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <polygon
      points="88,92 94,104 108,105 97,114 100,127 88,120 76,127 79,114 68,105 82,104"
      fill="#590d16"
    />

    {/* Scattered hand-drawn white stars */}
    <polygon points="154,84 158,92 167,93 160,99 162,108 154,103 146,108 148,99 141,93 150,92" fill="#faf5eb" opacity="0.92" />
    <polygon points="178,108 181,114 188,115 183,119 184,126 178,122 172,126 173,119 168,115 175,114" fill="#faf5eb" opacity="0.88" />
    <polygon points="146,118 148,123 154,124 149,127 151,133 146,130 141,133 143,127 138,124 144,123" fill="#faf5eb" opacity="0.85" />
  </svg>
);

/**
 * Tactile Crimson Wax Seal with embossed holly leaf emblem
 */
export const WaxSealSvg: React.FC<{ color: string; className?: string }> = ({ color, className }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="waxGrad" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#e11d48" />
        <stop offset="55%" stopColor={color} />
        <stop offset="100%" stopColor="#4c0519" />
      </radialGradient>
    </defs>
    {/* Organic melted wax edge */}
    <path
      d="M50,6 C62,5 72,10 80,17 C89,24 94,35 94,48 C95,61 90,74 81,82 C72,91 59,95 47,94 C34,94 22,88 14,78 C7,69 5,56 7,44 C8,31 14,19 25,12 C33,7 41,7 50,6 Z"
      fill="url(#waxGrad)"
      stroke="rgba(255,255,255,0.18)"
      strokeWidth="1.5"
    />
    {/* Embossed inner seal ring */}
    <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(254, 240, 138, 0.55)" strokeWidth="2.2" />
    <circle cx="50" cy="50" r="25" fill="rgba(0,0,0,0.12)" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
    {/* Golden Holiday Snowflake/Star Emblem */}
    <g stroke="#fde68a" strokeWidth="2.6" strokeLinecap="round" opacity="0.92">
      <line x1="50" y1="33" x2="50" y2="67" />
      <line x1="35" y1="41" x2="65" y2="59" />
      <line x1="65" y1="41" x2="35" y2="59" />
    </g>
    <circle cx="50" cy="50" r="4.5" fill="#fef08a" opacity="0.92" />
  </svg>
);
