import React from 'react';

export const HangingStockingSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg viewBox="0 0 70 90" className={className} style={style} aria-hidden="true">
    <path
      d="M22,18 L52,18 L52,52 C52,66 44,78 26,80 C12,81 5,70 11,60 C15,54 22,52 22,45 Z"
      fill="#dc2626"
      stroke="#fff7ed"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M22,58 C32,58 40,65 37,74 C31,79 18,79 14,72 C11,66 16,59 22,58 Z" fill="#fef3c7" />
    <rect x="17" y="10" width="40" height="14" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
    <circle cx="28" cy="36" r="2.2" fill="#fef08a" />
    <circle cx="42" cy="42" r="2.2" fill="#fef08a" />
  </svg>
);

export const HangingGiftStockingSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg viewBox="0 0 76 92" className={className} style={style} aria-hidden="true">
    {/* Tiny gifts tucked inside */}
    <rect x="24" y="6" width="16" height="16" rx="2" fill="#16a34a" stroke="#fff" strokeWidth="1.5" />
    <rect x="38" y="9" width="14" height="14" rx="2" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
    <path
      d="M22,22 L54,22 L54,54 C54,68 46,80 28,82 C14,83 7,72 13,62 C17,56 22,54 22,47 Z"
      fill="#15803d"
      stroke="#ffffff"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M22,60 C34,60 42,67 39,76 C33,81 20,81 16,74 C13,68 17,61 22,60 Z" fill="#dc2626" />
    <rect x="18" y="18" width="40" height="11" rx="4" fill="#dc2626" stroke="#fff" strokeWidth="1.5" />
  </svg>
);

export const HangingSnowmanSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg viewBox="0 0 80 96" className={className} style={style} aria-hidden="true">
    {/* Sticker outline */}
    <circle cx="40" cy="64" r="22" fill="#ffffff" stroke="#f1f5f9" strokeWidth="3" />
    <circle cx="40" cy="37" r="15" fill="#ffffff" stroke="#f1f5f9" strokeWidth="3" />
    {/* Top Hat */}
    <rect x="26" y="21" width="28" height="4" rx="2" fill="#1e293b" />
    <rect x="31" y="9" width="18" height="14" rx="2" fill="#1e293b" />
    <rect x="31" y="19" width="18" height="3" fill="#dc2626" />
    {/* Face */}
    <circle cx="35" cy="34" r="1.8" fill="#0f172a" />
    <circle cx="45" cy="34" r="1.8" fill="#0f172a" />
    <polygon points="40,37 51,40 40,42" fill="#f97316" />
    {/* Red Scarf */}
    <path d="M28,47 Q40,52 52,47 L50,53 Q40,57 30,53 Z" fill="#dc2626" />
    <path d="M44,50 L49,64 L42,65 L39,51 Z" fill="#b91c1c" />
    {/* Buttons */}
    <circle cx="40" cy="60" r="2" fill="#1e293b" />
    <circle cx="40" cy="68" r="2" fill="#1e293b" />
  </svg>
);

export const HangingGingerbreadSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => (
  <svg viewBox="0 0 70 88" className={className} style={style} aria-hidden="true">
    <g fill="#c88141" stroke="#fef3c7" strokeWidth="2.5" strokeLinejoin="round">
      <circle cx="35" cy="22" r="13" />
      <path d="M12,38 Q35,32 58,38 Q62,44 55,48 L45,45 L48,74 Q42,80 37,72 L35,58 L33,72 Q28,80 22,74 L25,45 L15,48 Q8,44 12,38 Z" />
    </g>
    {/* Icing */}
    <circle cx="30" cy="20" r="1.8" fill="#ffffff" />
    <circle cx="40" cy="20" r="1.8" fill="#ffffff" />
    <path d="M30,26 Q35,30 40,26" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    <circle cx="35" cy="43" r="2.2" fill="#ef4444" />
    <circle cx="35" cy="52" r="2.2" fill="#22c55e" />
  </svg>
);

/**
 * Santa in his crimson sleigh pulled by 2 leaping reindeer
 */
export const SantaSleighSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 320 110" className={className} aria-hidden="true">
    {/* Reins */}
    <path d="M185,56 Q135,62 64,46" fill="none" stroke="#fde047" strokeWidth="1.6" strokeDasharray="3 2" />
    <path d="M185,56 Q150,55 118,45" fill="none" stroke="#fde047" strokeWidth="1.6" />

    {/* Reindeer 1 (Front) & Reindeer 2 */}
    {[
      { x: 24, y: 24, nose: '#ef4444' },
      { x: 84, y: 28, nose: '#7f1d1d' },
    ].map((deer, idx) => (
      <g key={idx} transform={`translate(${deer.x}, ${deer.y})`}>
        {/* Antlers */}
        <path d="M16,12 L10,0 M13,6 L18,2 M21,12 L25,1" stroke="#fcd34d" strokeWidth="2" strokeLinecap="round" />
        {/* Body & leaping legs */}
        <ellipse cx="32" cy="28" rx="16" ry="9" fill="#854d27" />
        <path d="M20,33 L6,44 M24,35 L14,48 M42,33 L56,42 M46,32 L60,36" stroke="#713f12" strokeWidth="3" strokeLinecap="round" />
        {/* Neck & head */}
        <ellipse cx="16" cy="18" rx="7" ry="6" fill="#9a5b2c" />
        <circle cx="10" cy="18" r="2.6" fill={deer.nose} />
        <path d="M18,24 L25,29" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
      </g>
    ))}

    {/* Sleigh + Santa + Gift Bag */}
    <g transform="translate(178, 16)">
      {/* Sack of gifts */}
      <circle cx="62" cy="40" r="18" fill="#15803d" />
      <rect x="52" y="18" width="14" height="14" fill="#fde047" transform="rotate(-12 52 18)" />
      <rect x="64" y="20" width="12" height="12" fill="#38bdf8" transform="rotate(14 64 20)" />

      {/* Santa */}
      <circle cx="38" cy="36" r="12" fill="#dc2626" />
      <circle cx="38" cy="22" r="8" fill="#fed7aa" />
      {/* Santa beard & hat */}
      <path d="M31,24 Q38,34 45,24 Z" fill="#ffffff" />
      <path d="M31,17 Q38,4 49,13 L45,18 Z" fill="#dc2626" />
      <circle cx="49" cy="13" r="3" fill="#ffffff" />
      <rect x="30" y="16" width="16" height="4" rx="2" fill="#ffffff" />

      {/* Red Sleigh Body & Gold Runners */}
      <path d="M10,36 C16,58 34,64 68,62 L86,38 C70,48 48,48 28,44 Z" fill="#b91c1c" stroke="#fde047" strokeWidth="2.5" />
      <path d="M4,66 C14,76 66,76 88,68" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="28" y1="62" x2="26" y2="71" stroke="#fde047" strokeWidth="2.5" />
      <line x1="64" y1="62" x2="64" y2="71" stroke="#fde047" strokeWidth="2.5" />
    </g>
  </svg>
);

/**
 * Miniature airmail holiday postcard trigger ("Chạm vào đây!")
 */
export const MiniPostcardSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 220 144" className={className} aria-hidden="true">
    <defs>
      <pattern id="airmailStripe" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="8" height="24" fill="#dc2626" />
        <rect x="8" width="8" height="24" fill="#faf5eb" />
        <rect x="16" width="8" height="24" fill="#15803d" />
      </pattern>
    </defs>
    <rect x="2" y="2" width="216" height="140" rx="8" fill="url(#airmailStripe)" stroke="#7f1d1d" strokeWidth="1.5" />
    <rect x="12" y="12" width="196" height="120" rx="4" fill="#fbf5e9" />

    {/* Left Santa vignette */}
    <path d="M18,74 C22,50 42,40 60,44 C78,48 84,68 82,126 L18,126 Z" fill="#b91c1c" opacity="0.14" />
    <circle cx="52" cy="74" r="18" fill="#fed7aa" />
    <path d="M36,78 Q52,102 68,78 Z" fill="#ffffff" />
    <path d="M36,64 Q52,36 70,58 L64,66 Z" fill="#dc2626" />
    <rect x="34" y="62" width="34" height="7" rx="3.5" fill="#ffffff" />
    <circle cx="70" cy="58" r="4.5" fill="#ffffff" />

    {/* Card title & lines */}
    <text x="136" y="42" textAnchor="middle" fontFamily="Georgia, serif" fontSize="19" fontWeight="bold" fill="#b91c1c">
      Merry
    </text>
    <text x="136" y="64" textAnchor="middle" fontFamily="Georgia, serif" fontSize="18" fontWeight="bold" fill="#b91c1c">
      Christmas
    </text>
    <line x1="100" y1="84" x2="184" y2="84" stroke="#cbd5e1" strokeWidth="2" />
    <line x1="100" y1="98" x2="184" y2="98" stroke="#cbd5e1" strokeWidth="2" />
    <line x1="100" y1="112" x2="164" y2="112" stroke="#cbd5e1" strokeWidth="2" />
  </svg>
);

/**
 * Rich Red 3D Book Front Cover featuring Snow Globe, Santa, Gift Boxes & Quote
 */
export const CardCoverSnowGlobeSvg: React.FC<{
  coverColor: string;
  title: string;
  quote: string;
  className?: string;
}> = ({ coverColor, title, quote, className }) => {
  const splitIdx = quote.length > 38 ? quote.lastIndexOf(' ', 40) : -1;
  const quoteLine1 = splitIdx > 10 ? quote.slice(0, splitIdx) : quote.slice(0, 40);
  const quoteLine2 = splitIdx > 10 ? quote.slice(splitIdx + 1) : quote.slice(40);

  return (
  <svg viewBox="0 0 320 440" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="coverGlow" cx="50%" cy="48%" r="60%">
        <stop offset="0%" stopColor="#ef4444" />
        <stop offset="55%" stopColor={coverColor} />
        <stop offset="100%" stopColor="#7f1d1d" />
      </radialGradient>
      <radialGradient id="globeGlass" cx="42%" cy="35%" r="62%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
        <stop offset="55%" stopColor="#0f172a" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#fef08a" stopOpacity="0.45" />
      </radialGradient>
    </defs>

    <rect width="320" height="440" rx="10" fill="url(#coverGlow)" />

    {/* Decorative top hanging lights */}
    <line x1="255" y1="0" x2="255" y2="38" stroke="#fde047" strokeWidth="1.5" />
    <rect x="249" y="38" width="12" height="12" rx="2" fill="#f59e0b" />
    <line x1="286" y1="0" x2="286" y2="54" stroke="#fde047" strokeWidth="1.5" />
    <circle cx="286" cy="58" r="6" fill="#22c55e" />

    {/* Top-left Santa waving in sleigh */}
    <g transform="translate(8, 12) scale(0.56)">
      <path d="M10,58 C24,96 76,102 126,90 L144,50 C110,66 64,66 30,58 Z" fill="#991b1b" stroke="#fde047" strokeWidth="3" />
      <circle cx="84" cy="48" r="22" fill="#dc2626" />
      <circle cx="84" cy="24" r="13" fill="#fed7aa" />
      <path d="M72,26 Q84,42 96,26 Z" fill="#ffffff" />
      <path d="M72,16 Q84,-4 102,10 L96,18 Z" fill="#dc2626" />
      <rect x="70" y="14" width="28" height="6" rx="3" fill="#ffffff" />
    </g>

    {/* Bold Cover Title */}
    <text
      x="180"
      y="92"
      textAnchor="middle"
      fontFamily="Georgia, serif"
      fontSize="30"
      fontWeight="bold"
      fill="#fffbeb"
      letterSpacing="2"
    >
      {title.split(' ')[0] || 'MERRY'}
    </text>
    <text
      x="160"
      y="128"
      textAnchor="middle"
      fontFamily="Georgia, serif"
      fontSize="27"
      fontWeight="bold"
      fill="#fef08a"
      letterSpacing="2"
    >
      {title.split(' ').slice(1).join(' ') || 'CHRISTMAS'}
    </text>

    {/* Glowing Snow Globe Centerpiece */}
    <g transform="translate(160, 245)">
      {/* Golden Pedestal Base */}
      <path d="M-64,64 L64,64 L78,94 L-78,94 Z" fill="#78350f" stroke="#fde047" strokeWidth="2.5" />
      <rect x="-54" y="72" width="108" height="12" rx="4" fill="#b45309" />

      {/* Outer Halo & Glass Sphere */}
      <circle cx="0" cy="-8" r="88" fill="rgba(254, 240, 138, 0.16)" />
      <circle cx="0" cy="-8" r="78" fill="url(#globeGlass)" stroke="#e0f2fe" strokeWidth="3" />

      {/* Snowy ground inside globe */}
      <path d="M-72,16 Q0,4 72,16 A78,78 0 0,1 -72,16 Z" fill="#f8fafc" />

      {/* Cozy Pine Tree & Glowing Cottage inside Globe */}
      <polygon points="-28,16 -46,16 -37,-12" fill="#15803d" />
      <polygon points="-29,-2 -44,-2 -37,-24" fill="#16a34a" />
      <polygon points="-31,-14 -42,-14 -37,-32" fill="#22c55e" />
      <circle cx="-37" cy="-34" r="3" fill="#fde047" />

      {/* Cottage */}
      <rect x="-8" y="-8" width="44" height="30" fill="#92400e" />
      <polygon points="-14,-8 14,-34 42,-8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="4" y="4" width="12" height="18" fill="#fef08a" />
      <rect x="22" y="2" width="10" height="10" fill="#fde047" />

      {/* Swirling snow inside globe */}
      <circle cx="-44" cy="-42" r="2.5" fill="#fff" />
      <circle cx="28" cy="-48" r="2" fill="#fff" />
      <circle cx="48" cy="-16" r="2.5" fill="#fff" />
      <circle cx="-12" cy="-56" r="2" fill="#fff" />
      <path d="M-50,-45 A64,64 0 0,1 -10,-72" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
    </g>

    {/* Left Green/Red Gift Box */}
    <g transform="translate(18, 286)">
      <rect x="0" y="10" width="48" height="44" rx="4" fill="#15803d" stroke="#86efac" strokeWidth="1.5" />
      <rect x="20" y="10" width="8" height="44" fill="#ef4444" />
      <rect x="0" y="28" width="48" height="8" fill="#ef4444" />
      <circle cx="20" cy="7" r="5" fill="#ef4444" />
      <circle cx="28" cy="7" r="5" fill="#ef4444" />
    </g>

    {/* Right Gold/Red Gift Box */}
    <g transform="translate(248, 294)">
      <rect x="0" y="10" width="52" height="44" rx="4" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.5" />
      <rect x="22" y="10" width="8" height="44" fill="#dc2626" />
      <rect x="0" y="28" width="52" height="8" fill="#dc2626" />
      <circle cx="22" cy="7" r="5" fill="#dc2626" />
      <circle cx="30" cy="7" r="5" fill="#dc2626" />
    </g>

    {/* Bottom Quote */}
    <text x="160" y="388" textAnchor="middle" fontFamily="Georgia, serif" fontSize="11.5" fill="#fffbeb" opacity="0.95">
      {quoteLine1}
    </text>
    {quoteLine2 && (
      <text x="160" y="405" textAnchor="middle" fontFamily="Georgia, serif" fontSize="11.5" fill="#fffbeb" opacity="0.95">
        {quoteLine2}
      </text>
    )}
  </svg>
  );
};
