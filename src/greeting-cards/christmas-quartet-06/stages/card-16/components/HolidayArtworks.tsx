import React, { useId } from 'react';

/**
 * Handcrafted SVG Holly & Berries garland replacing emoji accent under header
 */
export const HollyGarlandSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 180 42" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-leaf`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="50%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <radialGradient id={`${uid}-berry`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="35%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>

      {/* Delicate golden flourish tendrils */}
      <path
        d="M16,20 Q42,10 68,20 M164,20 Q138,10 112,20"
        fill="none"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Left holly leaves */}
      <g transform="translate(90, 20)">
        <path
          d="M-6,0 C-18,-10 -32,-12 -44,-4 C-36,2 -36,8 -42,14 C-28,14 -16,10 -6,3 Z"
          fill={`url(#${uid}-leaf)`}
          stroke="#86efac"
          strokeWidth="0.6"
          strokeOpacity="0.45"
        />
        <path d="M-8,1 Q-24,1 -39,3" fill="none" stroke="#bbf7d0" strokeWidth="0.7" opacity="0.55" />

        <path
          d="M-5,-2 C-12,-14 -24,-20 -34,-15 C-28,-8 -28,-3 -32,3 C-20,3 -12,1 -5,-1 Z"
          fill={`url(#${uid}-leaf)`}
          stroke="#86efac"
          strokeWidth="0.6"
          strokeOpacity="0.45"
        />

        {/* Right holly leaves */}
        <path
          d="M6,0 C18,-10 32,-12 44,-4 C36,2 36,8 42,14 C28,14 16,10 6,3 Z"
          fill={`url(#${uid}-leaf)`}
          stroke="#86efac"
          strokeWidth="0.6"
          strokeOpacity="0.45"
        />
        <path d="M8,1 Q24,1 39,3" fill="none" stroke="#bbf7d0" strokeWidth="0.7" opacity="0.55" />

        <path
          d="M5,-2 C12,-14 24,-20 34,-15 C28,-8 28,-3 32,3 C20,3 12,1 5,-1 Z"
          fill={`url(#${uid}-leaf)`}
          stroke="#86efac"
          strokeWidth="0.6"
          strokeOpacity="0.45"
        />

        {/* Glossy crimson berries cluster */}
        <circle cx="-5" cy="3" r="4.5" fill={`url(#${uid}-berry)`} />
        <circle cx="-6.5" cy="1.4" r="1.2" fill="#ffffff" opacity="0.8" />
        <circle cx="5" cy="3" r="4.5" fill={`url(#${uid}-berry)`} />
        <circle cx="3.5" cy="1.4" r="1.2" fill="#ffffff" opacity="0.8" />
        <circle cx="0" cy="-2" r="5" fill={`url(#${uid}-berry)`} />
        <circle cx="-1.6" cy="-3.8" r="1.4" fill="#ffffff" opacity="0.85" />
      </g>
    </svg>
  );
};

export const HangingStockingSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 80 104" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-body`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="55%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={`${uid}-cuff`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Gold hanging ring */}
      <circle cx="40" cy="7" r="4.5" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="2.2" />
      {/* Stocking silhouette */}
      <path
        d="M25,22 L57,22 L57,58 C57,74 48,88 28,90 C13,91 5,79 12,67 C16,60 25,58 25,49 Z"
        fill={`url(#${uid}-body)`}
        stroke="#7f1d1d"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Toe & heel knitted patches */}
      <path
        d="M24,66 C34,66 42,74 39,84 C32,89 17,89 13,81 C10,74 16,67 24,66 Z"
        fill="#fef3c7"
        opacity="0.92"
      />
      <path d="M57,49 C50,51 47,58 51,65 C55,63 57,58 57,49 Z" fill="#fef3c7" opacity="0.88" />
      {/* Dashed hand-stitched trim */}
      <path
        d="M28,27 L28,49 C28,58 20,62 15,69"
        fill="none"
        stroke="#fde68a"
        strokeWidth="1"
        strokeDasharray="2.5 2.5"
        opacity="0.65"
      />
      {/* Delicate gold snowflake stitch */}
      <g transform="translate(41, 44)" stroke="#fde68a" strokeWidth="1.4" strokeLinecap="round">
        <line x1="-6" y1="0" x2="6" y2="0" />
        <line x1="0" y1="-6" x2="0" y2="6" />
        <line x1="-4.2" y1="-4.2" x2="4.2" y2="4.2" />
        <line x1="-4.2" y1="4.2" x2="4.2" y2="-4.2" />
      </g>
      {/* Fluffy shearling cuff */}
      <rect
        x="20"
        y="12"
        width="42"
        height="15"
        rx="7.5"
        fill={`url(#${uid}-cuff)`}
        stroke="#e2e8f0"
        strokeWidth="1"
      />
      <path
        d="M24,18 Q31,15 38,18 Q45,21 52,18 Q56,16 59,18"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="1"
        opacity="0.7"
      />
    </svg>
  );
};

export const HangingGiftStockingSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 84 106" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-green`} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="50%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id={`${uid}-red`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      {/* Gold loop */}
      <circle cx="42" cy="6" r="4" fill="none" stroke="#fde047" strokeWidth="2" />
      {/* Mini gifts tucked into stocking */}
      <g transform="translate(26, 8) rotate(-8)">
        <rect x="0" y="0" width="18" height="18" rx="2" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
        <rect x="7.5" y="0" width="3" height="18" fill="#b91c1c" />
        <rect x="0" y="7.5" width="18" height="3" fill="#b91c1c" />
      </g>
      <g transform="translate(42, 11) rotate(10)">
        <rect x="0" y="0" width="16" height="16" rx="2" fill="#dc2626" stroke="#fecaca" strokeWidth="1" />
        <rect x="6.5" y="0" width="3" height="16" fill="#fde047" />
        <rect x="0" y="6.5" width="16" height="3" fill="#fde047" />
      </g>
      {/* Candy cane peeking out */}
      <path
        d="M54,24 L54,10 C54,5 62,5 62,10"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M54,24 L54,10 C54,5 62,5 62,10"
        fill="none"
        stroke="#dc2626"
        strokeWidth="4.5"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      {/* Stocking body */}
      <path
        d="M24,26 L58,26 L58,62 C58,78 49,91 29,93 C14,94 6,82 13,70 C17,63 24,61 24,52 Z"
        fill={`url(#${uid}-green)`}
        stroke="#064e3b"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M24,69 C35,69 43,77 40,87 C33,92 18,92 14,84 C11,77 17,70 24,69 Z"
        fill={`url(#${uid}-red)`}
      />
      {/* Red velvet cuff with gold trim */}
      <rect x="20" y="21" width="42" height="12" rx="5" fill={`url(#${uid}-red)`} stroke="#fecaca" strokeWidth="0.9" />
      <line x1="22" y1="31" x2="60" y2="31" stroke="#fde047" strokeWidth="1.3" />
    </svg>
  );
};

export const HangingSnowmanSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 88 106" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-snow`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
        <linearGradient id={`${uid}-hat`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      {/* Hanging loop */}
      <circle cx="44" cy="6" r="3.8" fill="none" stroke="#fde047" strokeWidth="1.8" />
      {/* Twig arms */}
      <path d="M22,62 L8,52 M13,56 L9,49 M66,62 L80,52 M75,56 L79,49" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />
      {/* Body & Head with soft 3D shading */}
      <circle cx="44" cy="70" r="24" fill={`url(#${uid}-snow)`} stroke="#e2e8f0" strokeWidth="1" />
      <circle cx="44" cy="41" r="16" fill={`url(#${uid}-snow)`} stroke="#e2e8f0" strokeWidth="1" />
      {/* Top Hat */}
      <rect x="27" y="23" width="34" height="4.5" rx="2.2" fill={`url(#${uid}-hat)`} />
      <rect x="33" y="8" width="22" height="16" rx="2.5" fill={`url(#${uid}-hat)`} />
      <rect x="33" y="19.5" width="22" height="3.5" fill="#dc2626" />
      {/* Holly accent on hat */}
      <circle cx="51" cy="21" r="2" fill="#ef4444" />
      <circle cx="53" cy="19.5" r="1.6" fill="#22c55e" />
      {/* Rosy cheeks & coal eyes */}
      <circle cx="38" cy="38" r="2" fill="#0f172a" />
      <circle cx="37.4" cy="37.3" r="0.6" fill="#ffffff" />
      <circle cx="50" cy="38" r="2" fill="#0f172a" />
      <circle cx="49.4" cy="37.3" r="0.6" fill="#ffffff" />
      <ellipse cx="34.5" cy="42.5" rx="2.8" ry="1.6" fill="#fda4af" opacity="0.7" />
      <ellipse cx="53.5" cy="42.5" rx="2.8" ry="1.6" fill="#fda4af" opacity="0.7" />
      {/* Carrot nose */}
      <polygon points="44,41 56,43.5 44,46" fill="#f97316" />
      {/* Smile dots */}
      <path d="M39,47 Q44,50 49,47" fill="none" stroke="#334155" strokeWidth="1.3" strokeLinecap="round" strokeDasharray="0.5 2.5" />
      {/* Knitted scarf */}
      <path d="M30,52 Q44,57 58,52 L56,59 Q44,63 32,59 Z" fill="#dc2626" />
      <path d="M34,55 Q44,59 54,55" fill="none" stroke="#fde047" strokeWidth="1.2" strokeDasharray="2 3" />
      <path d="M49,55 L54,73 L46,74 L43,56 Z" fill="#b91c1c" />
      {/* Coal buttons */}
      <circle cx="44" cy="66" r="2.2" fill="#1e293b" />
      <circle cx="44" cy="75" r="2.2" fill="#1e293b" />
    </svg>
  );
};

export const HangingGingerbreadSvg: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 78 96" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-cookie`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#d99152" />
          <stop offset="70%" stopColor="#b4692c" />
          <stop offset="100%" stopColor="#7c3e12" />
        </radialGradient>
      </defs>
      <circle cx="39" cy="6" r="3.8" fill="none" stroke="#fde047" strokeWidth="1.8" />
      <g fill={`url(#${uid}-cookie)`} stroke="#92400e" strokeWidth="1" strokeLinejoin="round">
        <circle cx="39" cy="25" r="14" />
        <path d="M14,42 Q39,35 64,42 Q69,49 61,53 L50,50 L53,81 Q46,88 41,79 L39,64 L37,79 Q32,88 25,81 L28,50 L17,53 Q9,49 14,42 Z" />
      </g>
      {/* Royal icing waves */}
      <path d="M18,45 Q21,49 23,45" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M55,45 Q57,49 60,45" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M26,75 Q30,72 34,76" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <path d="M44,76 Q48,72 52,75" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      {/* Icing face & bow tie */}
      <circle cx="34" cy="22.5" r="2" fill="#ffffff" />
      <circle cx="34" cy="22.5" r="0.9" fill="#0f172a" />
      <circle cx="44" cy="22.5" r="2" fill="#ffffff" />
      <circle cx="44" cy="22.5" r="0.9" fill="#0f172a" />
      <ellipse cx="30" cy="26" rx="2.3" ry="1.3" fill="#fda4af" opacity="0.8" />
      <ellipse cx="48" cy="26" rx="2.3" ry="1.3" fill="#fda4af" opacity="0.8" />
      <path d="M34,29 Q39,33.5 44,29" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      {/* Bow tie */}
      <polygon points="39,40 32,36 32,44" fill="#dc2626" />
      <polygon points="39,40 46,36 46,44" fill="#dc2626" />
      <circle cx="39" cy="40" r="2" fill="#fef08a" />
      {/* Gumdrop buttons */}
      <circle cx="39" cy="50" r="2.6" fill="#ef4444" stroke="#ffffff" strokeWidth="0.8" />
      <circle cx="39" cy="59" r="2.6" fill="#22c55e" stroke="#ffffff" strokeWidth="0.8" />
    </svg>
  );
};

/**
 * Glossy glass Christmas bauble ornament
 */
export const HangingBaubleSvg: React.FC<{
  className?: string;
  style?: React.CSSProperties;
  tone?: 'crimson' | 'gold' | 'emerald';
}> = ({ className, style, tone = 'gold' }) => {
  const uid = useId();
  const stops =
    tone === 'crimson'
      ? ['#fca5a5', '#dc2626', '#7f1d1d']
      : tone === 'emerald'
        ? ['#86efac', '#16a34a', '#064e3b']
        : ['#fef9c3', '#f59e0b', '#92400e'];

  return (
    <svg viewBox="0 0 64 82" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-orb`} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="48%" stopColor={stops[1]} />
          <stop offset="100%" stopColor={stops[2]} />
        </radialGradient>
        <linearGradient id={`${uid}-cap`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="7" r="4" fill="none" stroke="#fde047" strokeWidth="1.8" />
      <rect x="25" y="11" width="14" height="8" rx="2" fill={`url(#${uid}-cap)`} />
      <circle cx="32" cy="46" r="26" fill={`url(#${uid}-orb)`} />
      {/* Specular glass reflection */}
      <ellipse cx="22" cy="34" rx="5.5" ry="9" transform="rotate(-24 22 34)" fill="#ffffff" opacity="0.45" />
      <circle cx="19" cy="44" r="2" fill="#ffffff" opacity="0.35" />
      {/* Gold decorative equatorial band */}
      <path d="M7,46 Q32,54 57,46" fill="none" stroke="#fef08a" strokeWidth="1.8" opacity="0.7" />
      <path d="M8,50 Q32,58 56,50" fill="none" stroke="#fef08a" strokeWidth="1" opacity="0.45" />
    </svg>
  );
};

/**
 * Santa in his ornate crimson sleigh pulled by 2 leaping reindeer — facing RIGHT (moving Left -> Right)
 */
export const SantaSleighSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 380 124" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sleigh`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="55%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id={`${uid}-fur`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b46934" />
          <stop offset="65%" stopColor="#854d27" />
          <stop offset="100%" stopColor="#5c2d12" />
        </linearGradient>
        <radialGradient id={`${uid}-noseGlow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#ff3b30" />
          <stop offset="100%" stopColor="rgba(239, 68, 68, 0)" />
        </radialGradient>
      </defs>

      {/* Sparkling stardust trail behind the sleigh (on the left) */}
      <g className="cm16-sleigh-trail">
        <circle cx="14" cy="88" r="2.6" fill="#fef08a" opacity="0.85" />
        <circle cx="28" cy="78" r="1.8" fill="#ffffff" opacity="0.75" />
        <circle cx="6" cy="76" r="1.6" fill="#fde047" opacity="0.6" />
        <circle cx="38" cy="94" r="2.2" fill="#fde047" opacity="0.7" />
        <polygon points="22,66 23.5,69.5 27,71 23.5,72.5 22,76 20.5,72.5 17,71 20.5,69.5" fill="#fffbeb" opacity="0.85" />
        <polygon points="8,92 9,94.5 11.5,95.5 9,96.5 8,99 7,96.5 4.5,95.5 7,94.5" fill="#fde047" opacity="0.7" />
      </g>

      {/* Sleigh + Gift Sack + Santa (LEFT side, facing RIGHT) */}
      <g transform="translate(26, 20)">
        {/* Overflowing Sack of Toys */}
        <path
          d="M16,50 C10,32 22,16 38,20 C48,22 54,36 48,54 Z"
          fill="#15803d"
          stroke="#14532d"
          strokeWidth="1.2"
        />
        <rect x="20" y="14" width="14" height="14" rx="2" fill="#f59e0b" transform="rotate(-14 20 14)" />
        <rect x="33" y="12" width="13" height="13" rx="2" fill="#38bdf8" transform="rotate(10 33 12)" />
        <rect x="26" y="16" width="3" height="12" fill="#dc2626" transform="rotate(-14 20 14)" />

        {/* Santa Claus */}
        <g>
          {/* Santa body */}
          <path d="M46,52 C44,36 52,28 62,28 C72,28 77,38 74,52 Z" fill="#dc2626" />
          {/* Belt */}
          <rect x="49" y="42" width="23" height="4" fill="#1e293b" />
          <rect x="59" y="41" width="5" height="6" rx="1" fill="#fde047" />
          {/* Waving arm holding reins */}
          <path
            d="M66,34 L82,30"
            stroke="#dc2626"
            strokeWidth="6"
            strokeLinecap="round"
            className="cm16-santa-arm"
          />
          <circle cx="83" cy="30" r="3.4" fill="#ffffff" />
          {/* Face & fluffy beard */}
          <circle cx="60" cy="21" r="8.2" fill="#fed7aa" />
          <circle cx="64" cy="21" r="1.4" fill="#fb7185" opacity="0.6" />
          <circle cx="63.5" cy="18.5" r="1.1" fill="#1e293b" />
          <path d="M52,22 C54,35 68,35 69,22 C65,25 56,25 52,22 Z" fill="#ffffff" />
          {/* Hat with fluttering pom-pom */}
          <path d="M52,16 C54,4 66,4 68,15 Z" fill="#dc2626" />
          <g className="cm16-pom-flutter">
            <path d="M53,12 Q43,6 39,12" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="38" cy="13" r="3.6" fill="#ffffff" />
          </g>
          <rect x="50" y="14" width="19" height="4.5" rx="2.2" fill="#ffffff" />
        </g>

        {/* Ornate Crimson & Gold Sleigh */}
        <path
          d="M12,40 C26,48 44,50 68,50 C86,50 98,42 106,36 C104,54 90,68 62,70 L24,70 C12,68 8,54 12,40 Z"
          fill={`url(#${uid}-sleigh)`}
          stroke={`url(#${uid}-gold)`}
          strokeWidth="2.4"
        />
        {/* Gold filigree curve on sleigh side */}
        <path
          d="M28,58 Q56,64 86,54"
          fill="none"
          stroke="#fef08a"
          strokeWidth="1.4"
          opacity="0.75"
        />
        {/* Golden Runners */}
        <path
          d="M10,78 C36,80 86,80 112,72 C118,69 120,62 114,60"
          fill="none"
          stroke={`url(#${uid}-gold)`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <line x1="34" y1="69" x2="32" y2="78" stroke="#fde047" strokeWidth="2.6" />
        <line x1="80" y1="68" x2="82" y2="77" stroke="#fde047" strokeWidth="2.6" />
      </g>

      {/* Reins connecting Santa's hands to both reindeer */}
      <path
        d="M109,50 Q175,66 232,48"
        fill="none"
        stroke="#fde047"
        strokeWidth="1.5"
        opacity="0.9"
      />
      <path
        d="M109,50 Q210,72 308,44"
        fill="none"
        stroke="#fef08a"
        strokeWidth="1.4"
        strokeDasharray="4 2"
        opacity="0.85"
      />

      {/* Two Graceful Sculpted Reindeer facing RIGHT */}
      {[
        { x: 188, y: 24, isLead: false, phaseClass: 'cm16-deer-rear' },
        { x: 266, y: 18, isLead: true, phaseClass: 'cm16-deer-lead' },
      ].map((deer, idx) => (
        <g key={idx} transform={`translate(${deer.x}, ${deer.y})`} className={deer.phaseClass}>
          {/* Animated Hind Legs */}
          <g className="cm16-deer-hind-leg" style={{ transformOrigin: '24px 36px' }}>
            <path d="M22,35 L10,50 L4,54" fill="none" stroke="#6c3818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M26,37 L18,52 L13,58" fill="none" stroke="#854d27" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Animated Front Legs */}
          <g className="cm16-deer-front-leg" style={{ transformOrigin: '52px 34px' }}>
            <path d="M48,34 L60,46 L68,48" fill="none" stroke="#6c3818" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M52,33 L65,41 L73,39" fill="none" stroke="#854d27" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* Fluffy little tail */}
          <path d="M16,28 Q9,24 12,20 Q18,22 19,27 Z" fill="#fde68a" />

          {/* Sculpted Body & Arched Neck */}
          <path
            d="M16,30 C16,22 28,20 42,22 C48,22 52,14 55,10 C59,8 64,12 62,18 C58,24 58,34 48,38 C36,41 18,38 16,30 Z"
            fill={`url(#${uid}-fur)`}
          />
          {/* Warm cream belly highlight */}
          <path d="M24,35 Q38,38 48,34" fill="none" stroke="#e5b887" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />

          {/* Festive Red Collar & Jingle Bell */}
          <path d="M51,21 L59,28" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="59.5" cy="29" r="2.6" fill="#fde047" />

          {/* Head, Ear & Snout facing RIGHT */}
          <ellipse cx="63" cy="14" rx="7.5" ry="5.5" transform="rotate(10 63 14)" fill="#9a5b2c" />
          <ellipse cx="56" cy="9" rx="3" ry="1.6" transform="rotate(-35 56 9)" fill="#854d27" />
          <circle cx="64" cy="12.5" r="1.1" fill="#0f172a" />

          {/* Branching Antlers */}
          <path
            d="M57,9 C55,2 50,-2 46,-2 M53,3 L56,-2 M59,9 C61,2 65,-2 68,-1 M62,3 L66,4"
            fill="none"
            stroke="#e9c46a"
            strokeWidth="1.9"
            strokeLinecap="round"
          />

          {/* Nose (Rudolph glowing red nose on lead reindeer!) */}
          {deer.isLead ? (
            <g className="cm16-rudolph-nose">
              <circle cx="71" cy="15" r="9" fill={`url(#${uid}-noseGlow)`} />
              <circle cx="71" cy="15" r="3" fill="#ef4444" />
              <circle cx="70" cy="14" r="1" fill="#ffffff" opacity="0.85" />
            </g>
          ) : (
            <circle cx="71" cy="15" r="2.4" fill="#451a03" />
          )}
        </g>
      ))}
    </svg>
  );
};

/**
 * Ultra-crisp, tactile vintage Christmas airmail letter / postcard trigger
 */
export const MiniPostcardSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 280 184" className={className} aria-hidden="true">
      <defs>
        <pattern
          id={`${uid}-airmail`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="24" fill="#b91c1c" />
          <rect x="8" width="8" height="24" fill="#faf3e3" />
          <rect x="16" width="8" height="24" fill="#15803d" />
        </pattern>
        <linearGradient id={`${uid}-paper`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffdf7" />
          <stop offset="55%" stopColor="#faf2e1" />
          <stop offset="100%" stopColor="#efe2ca" />
        </linearGradient>
        <radialGradient id={`${uid}-wax`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="55%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#650d0d" />
        </radialGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="46%" stopColor="rgba(255,255,255,0)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.42)" />
          <stop offset="54%" stopColor="rgba(255,255,255,0)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <clipPath id={`${uid}-cardClip`}>
          <rect x="14" y="14" width="252" height="156" rx="5" />
        </clipPath>
      </defs>

      {/* Stacked card thickness edge */}
      <rect x="7" y="9" width="268" height="170" rx="10" fill="#d6c6ad" />
      {/* Airmail outer frame */}
      <rect
        x="4"
        y="4"
        width="272"
        height="174"
        rx="10"
        fill={`url(#${uid}-airmail)`}
        stroke="#7f1d1d"
        strokeWidth="1.4"
      />

      {/* Crisp inner cotton paper surface */}
      <rect
        x="14"
        y="14"
        width="252"
        height="156"
        rx="5"
        fill={`url(#${uid}-paper)`}
        stroke="#d6c5a7"
        strokeWidth="1"
      />
      {/* Delicate inner gold hairline border */}
      <rect
        x="20"
        y="20"
        width="240"
        height="144"
        rx="3"
        fill="none"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="0.9"
        opacity="0.7"
      />

      {/* Subtle vertical postcard divider */}
      <line x1="138" y1="30" x2="138" y2="154" stroke="#d6c5a7" strokeWidth="1" strokeDasharray="3 3" />

      {/* LEFT SIDE: Vintage Holly Sprig + Embossed Wax Seal + Postage Vibe */}
      <g transform="translate(76, 86)">
        {/* Soft wreath halo behind seal */}
        <circle cx="0" cy="0" r="38" fill="rgba(185, 28, 28, 0.05)" stroke="#d97706" strokeWidth="0.7" strokeDasharray="2 3" />

        {/* Detailed Pine & Holly Sprigs */}
        <path d="M-28,16 C-26,-2 -12,-20 6,-28" fill="none" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M26,18 C22,-4 10,-18 -8,-28" fill="none" stroke="#166534" strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M-26,-4 C-34,-14 -30,-26 -16,-24 C-18,-14 -16,-8 -26,-4 Z"
          fill="#15803d"
        />
        <path
          d="M26,-4 C34,-14 30,-26 16,-24 C18,-14 16,-8 26,-4 Z"
          fill="#166534"
        />

        {/* Glossy 3D Crimson Wax Seal */}
        <circle cx="2" cy="4" r="22" fill="rgba(69, 10, 10, 0.25)" />
        <path
          d="M0,-22 C8,-23 15,-19 20,-12 C24,-5 23,5 19,13 C14,20 6,23 -3,22 C-12,22 -19,17 -22,9 C-24,0 -22,-10 -15,-17 C-10,-21 -5,-22 0,-22 Z"
          fill={`url(#${uid}-wax)`}
          stroke="#7f1d1d"
          strokeWidth="0.8"
        />
        <circle cx="0" cy="0" r="15.5" fill="none" stroke="#fca5a5" strokeWidth="1.2" opacity="0.55" />
        <circle cx="0" cy="0" r="13.5" fill="none" stroke="#7f1d1d" strokeWidth="1" opacity="0.6" />
        {/* Embossed snowflake inside wax seal */}
        <g stroke="#fde68a" strokeWidth="1.4" strokeLinecap="round" opacity="0.9">
          <line x1="-8" y1="0" x2="8" y2="0" />
          <line x1="0" y1="-8" x2="0" y2="8" />
          <line x1="-5.6" y1="-5.6" x2="5.6" y2="5.6" />
          <line x1="-5.6" y1="5.6" x2="5.6" y2="-5.6" />
        </g>
        {/* Glossy wax reflection */}
        <ellipse cx="-7" cy="-9" rx="4.5" ry="2.2" transform="rotate(-30 -7 -9)" fill="#ffffff" opacity="0.35" />
      </g>

      {/* Top-Left Mini Label */}
      <text
        x="30"
        y="36"
        fontFamily="Georgia, serif"
        fontSize="7.5"
        fontWeight="bold"
        letterSpacing="1.4"
        fill="#991b1b"
        opacity="0.85"
      >
        PAR AVION • NOEL
      </text>

      {/* RIGHT SIDE: Vintage Postage Stamp + Postmark + Crisp Letter Lines */}
      <g transform="translate(216, 26)">
        {/* Perforated Stamp */}
        <rect x="0" y="0" width="36" height="42" rx="1" fill="#ffffff" stroke="#b91c1c" strokeWidth="1" strokeDasharray="2 2" />
        <rect x="3" y="3" width="30" height="36" fill="#991b1b" />
        {/* Tiny golden pine tree on stamp */}
        <polygon points="18,8 11,22 25,22" fill="#15803d" stroke="#fde047" strokeWidth="0.8" />
        <polygon points="18,14 9,28 27,28" fill="#16a34a" stroke="#fde047" strokeWidth="0.8" />
        <circle cx="18" cy="7" r="1.8" fill="#fde047" />
        <text x="18" y="36" textAnchor="middle" fontFamily="Georgia, serif" fontSize="6" fontWeight="bold" fill="#fffbeb">
          25 DEC
        </text>
      </g>

      {/* Circular North Pole Postmark Stamp */}
      <g transform="translate(198, 48)" opacity="0.45" stroke="#7f1d1d" fill="none">
        <circle cx="0" cy="0" r="16" strokeWidth="1" />
        <circle cx="0" cy="0" r="12" strokeWidth="0.7" />
        <text x="0" y="2" textAnchor="middle" fontFamily="sans-serif" fontSize="5" fontWeight="bold" fill="#7f1d1d" stroke="none">
          NORTH POLE
        </text>
        <path d="M16,-6 Q22,-8 28,-5 M16,0 Q22,-2 28,1 M16,6 Q22,4 28,7" strokeWidth="0.9" />
      </g>

      {/* Crisp Title & Correspondence Lines */}
      <text
        x="198"
        y="94"
        textAnchor="middle"
        fontFamily="'Brush Script MT', 'Georgia', cursive, serif"
        fontSize="18"
        fontWeight="bold"
        fill="#991b1b"
      >
        Merry Christmas
      </text>
      <path d="M158,101 Q198,104 238,101" fill="none" stroke="#d97706" strokeWidth="0.9" opacity="0.65" />

      {/* Faux handwritten ink lines */}
      <line x1="152" y1="118" x2="246" y2="118" stroke="#c7b8a1" strokeWidth="1.2" />
      <line x1="152" y1="133" x2="246" y2="133" stroke="#c7b8a1" strokeWidth="1.2" />
      <line x1="152" y1="148" x2="218" y2="148" stroke="#c7b8a1" strokeWidth="1.2" />
      <path
        d="M155,116 Q168,113 182,116 Q196,118 212,115 Q225,113 238,116"
        fill="none"
        stroke="#57534e"
        strokeWidth="1.1"
        opacity="0.55"
      />
      <path
        d="M155,131 Q172,128 190,131 Q208,133 226,130 Q235,129 242,131"
        fill="none"
        stroke="#57534e"
        strokeWidth="1.1"
        opacity="0.55"
      />
      <path
        d="M155,146 Q170,143 186,146 Q198,148 210,145"
        fill="none"
        stroke="#57534e"
        strokeWidth="1.1"
        opacity="0.55"
      />

      {/* Animated Gold Foil Sheen Sweep */}
      <g clipPath={`url(#${uid}-cardClip)`}>
        <rect
          x="-160"
          y="0"
          width="180"
          height="184"
          fill={`url(#${uid}-sheen)`}
          className="cm16-postcard-sheen"
        />
      </g>
    </svg>
  );
};

/**
 * Rich Velvet Red 3D Book Front Cover featuring Glass Snow Globe, Crisp White Title, Gift Boxes & Quote
 */
export const CardCoverSnowGlobeSvg: React.FC<{
  coverColor: string;
  title: string;
  quote: string;
  className?: string;
}> = ({ coverColor, title, quote, className }) => {
  const uid = useId();
  const splitIdx = quote.length > 38 ? quote.lastIndexOf(' ', 40) : -1;
  const quoteLine1 = splitIdx > 10 ? quote.slice(0, splitIdx) : quote.slice(0, 40);
  const quoteLine2 = splitIdx > 10 ? quote.slice(splitIdx + 1) : quote.slice(40);

  const words = title.trim().split(/\s+/);
  const firstLine = words[0] || 'MERRY';
  const secondLine = words.slice(1).join(' ') || 'CHRISTMAS';

  return (
    <svg viewBox="0 0 360 500" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-coverGlow`} cx="50%" cy="46%" r="65%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.92" />
          <stop offset="52%" stopColor={coverColor} />
          <stop offset="100%" stopColor="#580e0e" />
        </radialGradient>
        <linearGradient id={`${uid}-goldFoil`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <radialGradient id={`${uid}-globeNight`} cx="45%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#1e3a5f" />
          <stop offset="58%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <radialGradient id={`${uid}-glassSheen`} cx="32%" cy="28%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.05" />
        </radialGradient>
        <linearGradient id={`${uid}-pedestal`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#451a03" />
          <stop offset="35%" stopColor="#92400e" />
          <stop offset="65%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <clipPath id={`${uid}-globeClip`}>
          <circle cx="0" cy="-12" r="88" />
        </clipPath>
        <filter id={`${uid}-textShadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#450a0a" floodOpacity="0.7" />
        </filter>
      </defs>

      {/* Velvet Cover Background */}
      <rect width="360" height="500" rx="12" fill={`url(#${uid}-coverGlow)`} />

      {/* Subtle spine crease shadow along left edge */}
      <rect x="0" y="0" width="18" height="500" rx="6" fill="rgba(25, 2, 2, 0.32)" />
      <line x1="16" y1="10" x2="16" y2="490" stroke="rgba(255, 255, 255, 0.14)" strokeWidth="1" />

      {/* Luxury Double Gold Foil Frame */}
      <rect
        x="14"
        y="14"
        width="332"
        height="472"
        rx="8"
        fill="none"
        stroke={`url(#${uid}-goldFoil)`}
        strokeWidth="1.6"
        opacity="0.82"
      />
      <rect
        x="21"
        y="21"
        width="318"
        height="458"
        rx="5"
        fill="none"
        stroke={`url(#${uid}-goldFoil)`}
        strokeWidth="0.75"
        opacity="0.5"
      />

      {/* Corner Gold Filigree Flourishes */}
      {[
        'translate(21, 21)',
        'translate(339, 21) scale(-1, 1)',
        'translate(21, 479) scale(1, -1)',
        'translate(339, 479) scale(-1, -1)',
      ].map((tf, idx) => (
        <g key={idx} transform={tf} stroke="#fde047" strokeWidth="1.2" fill="none" opacity="0.8">
          <path d="M4,22 C4,10 10,4 22,4" />
          <circle cx="8" cy="8" r="2" fill="#fde047" />
        </g>
      ))}

      {/* Top Hanging Lights & Ornaments */}
      <g className="cm16-cover-ornament">
        <line x1="296" y1="14" x2="296" y2="54" stroke="#fde047" strokeWidth="1.3" />
        <circle cx="296" cy="60" r="8" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
        <circle cx="293.5" cy="57.5" r="2.2" fill="#ffffff" opacity="0.65" />
      </g>
      <g className="cm16-cover-ornament" style={{ animationDelay: '-1.4s' }}>
        <line x1="322" y1="14" x2="322" y2="74" stroke="#fde047" strokeWidth="1.3" />
        <circle cx="322" cy="80" r="6.5" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1" />
        <circle cx="320" cy="78" r="1.8" fill="#ffffff" opacity="0.6" />
      </g>

      {/* Top-Left Delicate Santa Silhouette Emblem */}
      <g transform="translate(30, 26) scale(0.55)" opacity="0.92">
        <path
          d="M10,58 C24,96 76,102 126,90 L144,50 C110,66 64,66 30,58 Z"
          fill="#991b1b"
          stroke="#fde047"
          strokeWidth="3"
        />
        <circle cx="84" cy="48" r="22" fill="#dc2626" />
        <circle cx="84" cy="24" r="13" fill="#fed7aa" />
        <path d="M72,26 Q84,42 96,26 Z" fill="#ffffff" />
        <path d="M72,16 Q84,-4 102,10 L96,18 Z" fill="#dc2626" />
        <rect x="70" y="14" width="28" height="6" rx="3" fill="#ffffff" />
      </g>

      {/* Crisp White "MERRY CHRISTMAS" Cover Title */}
      <g filter={`url(#${uid}-textShadow)`}>
        <text
          x="186"
          y="96"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="31"
          fontWeight="bold"
          fill="#ffffff"
          letterSpacing="3.5"
        >
          {firstLine}
        </text>
        <text
          x="180"
          y="134"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="28"
          fontWeight="bold"
          fill="#ffffff"
          letterSpacing="2.8"
        >
          {secondLine}
        </text>
      </g>
      <path d="M112,146 L248,146" stroke="#fde047" strokeWidth="1" opacity="0.7" />
      <circle cx="180" cy="146" r="2.8" fill="#fde047" />

      {/* Centerpiece Glass Snow Globe */}
      <g transform="translate(180, 274)">
        {/* Pedestal Soft Shadow */}
        <ellipse cx="0" cy="108" rx="92" ry="12" fill="rgba(25, 2, 2, 0.45)" />

        {/* Outer Soft Radiant Halo */}
        <circle cx="0" cy="-12" r="102" fill="rgba(254, 240, 138, 0.14)" />

        {/* Turned Mahogany & Brass Pedestal */}
        <path
          d="M-66,68 L66,68 L84,104 L-84,104 Z"
          fill={`url(#${uid}-pedestal)`}
          stroke="#fde047"
          strokeWidth="2"
        />
        <rect x="-72" y="64" width="144" height="9" rx="4" fill="#d97706" stroke="#fef08a" strokeWidth="1" />
        <rect x="-40" y="79" width="80" height="16" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
        <text
          x="0"
          y="91"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize="9.5"
          fontWeight="bold"
          letterSpacing="2"
          fill="#451a03"
        >
          NOEL
        </text>

        {/* Glass Sphere Interior */}
        <g clipPath={`url(#${uid}-globeClip)`}>
          <circle cx="0" cy="-12" r="88" fill={`url(#${uid}-globeNight)`} />

          {/* Tiny starry sky */}
          <circle cx="-46" cy="-64" r="1.2" fill="#fef08a" opacity="0.8" />
          <circle cx="34" cy="-68" r="1.5" fill="#ffffff" opacity="0.85" />
          <circle cx="58" cy="-42" r="1.1" fill="#fef08a" opacity="0.7" />
          <circle cx="-62" cy="-34" r="1.3" fill="#ffffff" opacity="0.7" />

          {/* Rising chimney smoke */}
          <circle cx="33" cy="-44" r="4" fill="#e2e8f0" opacity="0.35" className="cm16-globe-smoke" />
          <circle cx="37" cy="-54" r="5.5" fill="#e2e8f0" opacity="0.22" className="cm16-globe-smoke" />

          {/* Snowy Rolling Ground */}
          <path d="M-92,26 Q-24,10 24,22 Q64,30 92,18 L92,86 L-92,86 Z" fill="#f8fafc" />
          <path d="M-92,38 Q0,24 92,36 L92,86 L-92,86 Z" fill="#e2e8f0" opacity="0.6" />

          {/* Snow-dusted Multi-tiered Pine Tree */}
          <rect x="-44" y="10" width="8" height="16" fill="#78350f" />
          <polygon points="-40,-12 -64,14 -16,14" fill="#14532d" />
          <polygon points="-40,-26 -58,-2 -22,-2" fill="#15803d" />
          <polygon points="-40,-38 -52,-16 -28,-16" fill="#16a34a" />
          {/* Snow caps on tree branches */}
          <path d="M-40,-38 L-46,-28 Q-40,-25 -34,-28 Z" fill="#ffffff" opacity="0.9" />
          <circle cx="-40" cy="-40" r="3.4" fill="#fde047" />
          {/* Fairy light dots on mini tree */}
          <circle cx="-45" cy="-14" r="1.6" fill="#fef08a" />
          <circle cx="-34" cy="-6" r="1.6" fill="#fb7185" />
          <circle cx="-49" cy="6" r="1.6" fill="#38bdf8" />
          <circle cx="-31" cy="8" r="1.6" fill="#fde047" />

          {/* Cozy Timber Cottage */}
          <rect x="26" y="-34" width="9" height="18" fill="#78350f" />
          <rect x="-8" y="-8" width="52" height="34" fill="#92400e" stroke="#451a03" strokeWidth="1" />
          {/* Snow-covered pitched roof */}
          <polygon points="-14,-8 18,-38 50,-8" fill="#7f1d1d" />
          <path d="M-16,-7 L18,-40 L52,-7 Q44,-2 36,-7 L18,-29 L0,-7 Q-8,-2 -16,-7 Z" fill="#ffffff" />
          {/* Glowing warm windows & door */}
          <rect x="3" y="4" width="13" height="22" rx="1.5" fill="#fef08a" stroke="#78350f" strokeWidth="1.2" />
          <rect x="23" y="2" width="13" height="12" rx="1" fill="#fde047" stroke="#78350f" strokeWidth="1.2" />
          <line x1="29.5" y1="2" x2="29.5" y2="14" stroke="#78350f" strokeWidth="1" />
          <line x1="23" y1="8" x2="36" y2="8" stroke="#78350f" strokeWidth="1" />
          {/* Warm window light spill on snow */}
          <ellipse cx="18" cy="30" rx="22" ry="5" fill="#fef08a" opacity="0.32" />

          {/* Animated Swirling Snowflakes inside the Snow Globe */}
          <g className="cm16-globe-snow">
            <circle cx="-54" cy="-52" r="2.2" fill="#ffffff" opacity="0.9" />
            <circle cx="-18" cy="-64" r="1.8" fill="#ffffff" opacity="0.85" />
            <circle cx="14" cy="-56" r="2.4" fill="#ffffff" opacity="0.9" />
            <circle cx="48" cy="-34" r="2" fill="#ffffff" opacity="0.85" />
            <circle cx="-64" cy="-14" r="1.8" fill="#ffffff" opacity="0.8" />
            <circle cx="-6" cy="-32" r="2.2" fill="#ffffff" opacity="0.9" />
            <circle cx="62" cy="-8" r="1.9" fill="#ffffff" opacity="0.8" />
            <circle cx="-26" cy="-6" r="1.7" fill="#ffffff" opacity="0.75" />
          </g>
        </g>

        {/* Glass Specular Overlay & Rim */}
        <circle cx="0" cy="-12" r="88" fill={`url(#${uid}-glassSheen)`} stroke="#e0f2fe" strokeWidth="2.8" />
        <path
          d="M-62,-58 A76,76 0 0,1 -16,-84"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.58"
        />
        <path
          d="M52,44 A74,74 0 0,0 74,10"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.35"
        />
      </g>

      {/* Left Realistic Wrapped Gift Box */}
      <g transform="translate(28, 336)">
        <ellipse cx="26" cy="58" rx="28" ry="6" fill="rgba(25, 2, 2, 0.35)" />
        <rect x="2" y="14" width="48" height="42" rx="3" fill="#15803d" stroke="#14532d" strokeWidth="1" />
        <rect x="0" y="9" width="52" height="10" rx="2.5" fill="#16a34a" stroke="#86efac" strokeWidth="0.8" />
        <rect x="22" y="9" width="8" height="47" fill="#dc2626" />
        <rect x="2" y="30" width="48" height="7" fill="#dc2626" />
        <ellipse cx="20" cy="6" rx="7" ry="4" transform="rotate(-18 20 6)" fill="#ef4444" />
        <ellipse cx="32" cy="6" rx="7" ry="4" transform="rotate(18 32 6)" fill="#ef4444" />
        <circle cx="26" cy="8" r="3.5" fill="#b91c1c" />
      </g>

      {/* Right Realistic Wrapped Gift Box */}
      <g transform="translate(276, 342)">
        <ellipse cx="28" cy="56" rx="30" ry="6" fill="rgba(25, 2, 2, 0.35)" />
        <rect x="2" y="12" width="52" height="42" rx="3" fill="#f59e0b" stroke="#92400e" strokeWidth="1" />
        <rect x="0" y="7" width="56" height="10" rx="2.5" fill="#fbbf24" stroke="#fef08a" strokeWidth="0.8" />
        <rect x="24" y="7" width="8" height="47" fill="#dc2626" />
        <rect x="2" y="29" width="52" height="7" fill="#dc2626" />
        <ellipse cx="22" cy="4" rx="7" ry="4" transform="rotate(-18 22 4)" fill="#ef4444" />
        <ellipse cx="34" cy="4" rx="7" ry="4" transform="rotate(18 34 4)" fill="#ef4444" />
        <circle cx="28" cy="6" r="3.5" fill="#b91c1c" />
      </g>

      {/* Bottom Quote Banner */}
      <text
        x="180"
        y="436"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontStyle="italic"
        fontSize="12.5"
        fill="#fffbeb"
        opacity="0.96"
      >
        {quoteLine1}
      </text>
      {quoteLine2 && (
        <text
          x="180"
          y="455"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontSize="12.5"
          fill="#fffbeb"
          opacity="0.96"
        >
          {quoteLine2}
        </text>
      )}
    </svg>
  );
};

/**
 * Crisp Decorative Left Inside Page (back of cover) so open 3D book looks complete & authentic
 */
export const CardInsideLeftSvg: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId();
  return (
    <svg viewBox="0 0 360 500" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>

      {/* Fine double stationery frame */}
      <rect
        x="20"
        y="20"
        width="320"
        height="460"
        rx="5"
        fill="none"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.2"
        opacity="0.45"
      />
      <rect
        x="27"
        y="27"
        width="306"
        height="446"
        rx="3"
        fill="none"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="0.6"
        opacity="0.35"
      />

      {/* Centered Festive Wreath & Snowflake Medallion */}
      <g transform="translate(180, 224)">
        <circle cx="0" cy="0" r="76" fill="rgba(180, 83, 9, 0.04)" stroke="#d97706" strokeWidth="0.9" opacity="0.45" />
        <circle cx="0" cy="0" r="64" fill="none" stroke="#15803d" strokeWidth="6" strokeDasharray="10 5" opacity="0.28" />
        <circle cx="0" cy="0" r="56" fill="none" stroke="#166534" strokeWidth="4" strokeDasharray="6 8" opacity="0.32" />

        {/* Delicate Holly Berries around wreath */}
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <g key={deg} transform={`rotate(${deg}) translate(0, -60)`}>
            <circle cx="0" cy="0" r="3" fill="#b91c1c" opacity="0.72" />
            <circle cx="-3.5" cy="2" r="2.2" fill="#dc2626" opacity="0.65" />
          </g>
        ))}

        {/* Embossed Golden Snowflake */}
        <g stroke={`url(#${uid}-gold)`} strokeWidth="2.2" strokeLinecap="round" opacity="0.68">
          <line x1="-34" y1="0" x2="34" y2="0" />
          <line x1="0" y1="-34" x2="0" y2="34" />
          <line x1="-24" y1="-24" x2="24" y2="24" />
          <line x1="-24" y1="24" x2="24" y2="-24" />
          <path d="M-24,-6 L-18,0 L-24,6 M24,-6 L18,0 L24,6" fill="none" />
          <path d="M-6,-24 L0,-18 L6,-24 M-6,24 L0,18 L6,24" fill="none" />
        </g>
      </g>

      <text
        x="180"
        y="344"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontStyle="italic"
        fontSize="14"
        fill="#78350f"
        opacity="0.75"
      >
        Warmest Wishes of the Season
      </text>
      <path d="M128,360 L232,360" stroke="#d97706" strokeWidth="0.8" opacity="0.45" />
    </svg>
  );
};
