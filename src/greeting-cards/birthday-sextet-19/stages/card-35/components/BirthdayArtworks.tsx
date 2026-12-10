import React, { useId } from 'react';

interface ColorPalette {
  cakePrimaryColor: string;
  icingColor: string;
  goldAccentColor: string;
  flameColor: string;
}

/**
 * Adjust hex brightness by mixing toward white (+amount) or black (-amount).
 */
function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const mix = (channel: number) => {
    if (amount >= 0) {
      return Math.round(channel + (255 - channel) * amount);
    }
    return Math.round(channel * (1 + amount));
  };

  const nr = Math.max(0, Math.min(255, mix(r)));
  const ng = Math.max(0, Math.min(255, mix(g)));
  const nb = Math.max(0, Math.min(255, mix(b)));
  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`;
}

const PENNANT_COLORS = [
  '#8ca68e', // sage green
  '#c68c97', // dusty rose
  '#c8a46c', // warm tan gold
  '#e5dbd0', // cream
  '#7e95a6', // slate blue
  '#ac8093', // muted mauve
  '#9ab09b', // soft mint sage
  '#d29ea7', // blush pink
];

export const BuntingGarlandSvg: React.FC<{
  dimFactor: number;
  swayDeg: number;
}> = ({ dimFactor, swayDeg }) => {
  // Two overlapping gentle bunting garlands along the top edge matching the video
  const leftFlags = Array.from({ length: 8 }, (_, i) => {
    const t = (i + 0.4) / 8.2;
    const x = 6 + t * 204;
    // Quadratic curve y: from (0, 8) through (110, 48) to (220, 6)
    const y = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 44 + t * t * 6;
    const slopeAngle = Math.atan2(2 * (1 - t) * (44 - 8) + 2 * t * (6 - 44), 220) * (180 / Math.PI);
    return {
      x,
      y,
      angle: slopeAngle + swayDeg * (i % 2 === 0 ? 1 : -0.75),
      color: PENNANT_COLORS[i % PENNANT_COLORS.length],
    };
  });

  const rightFlags = Array.from({ length: 8 }, (_, i) => {
    const t = (i + 0.35) / 8.2;
    const x = 152 + t * 204;
    const y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 44 + t * t * 8;
    const slopeAngle = Math.atan2(2 * (1 - t) * (44 - 6) + 2 * t * (8 - 44), 220) * (180 / Math.PI);
    return {
      x,
      y,
      angle: slopeAngle + swayDeg * (i % 2 === 0 ? -0.9 : 0.8),
      color: PENNANT_COLORS[(i + 3) % PENNANT_COLORS.length],
    };
  });

  return (
    <svg
      className="bc35-bunting-svg"
      viewBox="0 0 360 72"
      preserveAspectRatio="xMidYMin slice"
      style={{ opacity: Math.max(0.03, dimFactor) }}
      aria-hidden="true"
    >
      {/* Left swag string */}
      <path
        d="M -6 8 Q 108 46 226 6"
        fill="none"
        stroke="rgba(224, 208, 192, 0.45)"
        strokeWidth="1.2"
      />
      {/* Right swag string */}
      <path
        d="M 142 6 Q 254 46 366 8"
        fill="none"
        stroke="rgba(224, 208, 192, 0.45)"
        strokeWidth="1.2"
      />

      {leftFlags.map((flag, idx) => (
        <g key={`lf-${idx}`} transform={`translate(${flag.x.toFixed(1)}, ${flag.y.toFixed(1)}) rotate(${flag.angle.toFixed(2)})`}>
          <polygon
            points="-10,0 10,0 0,22"
            fill={flag.color}
            opacity="0.92"
          />
          <polygon
            points="0,0 10,0 0,22"
            fill="rgba(0,0,0,0.12)"
          />
        </g>
      ))}

      {rightFlags.map((flag, idx) => (
        <g key={`rf-${idx}`} transform={`translate(${flag.x.toFixed(1)}, ${flag.y.toFixed(1)}) rotate(${flag.angle.toFixed(2)})`}>
          <polygon
            points="-10,0 10,0 0,22"
            fill={flag.color}
            opacity="0.92"
          />
          <polygon
            points="0,0 10,0 0,22"
            fill="rgba(0,0,0,0.12)"
          />
        </g>
      ))}
    </svg>
  );
};

const WatercolorRose: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  rotation?: number;
  icingColor: string;
  blushColor: string;
}> = ({ cx, cy, scale = 1, rotation = 0, icingColor, blushColor }) => {
  const petalOuter = shadeHex(icingColor, -0.04);
  const petalMid = shadeHex(blushColor, 0.25);
  const petalShadow = shadeHex(blushColor, -0.14);
  const coreColor = shadeHex(blushColor, -0.22);

  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotation}) scale(${scale})`}>
      {/* Soft shadow halo */}
      <circle cx="0" cy="2" r="17" fill="rgba(42, 16, 22, 0.24)" />
      {/* Outer ring of 5 soft watercolor petals */}
      {[0, 72, 144, 216, 288].map((deg, idx) => (
        <ellipse
          key={`po-${idx}`}
          cx="0"
          cy="-9.5"
          rx="9.5"
          ry="7.5"
          transform={`rotate(${deg})`}
          fill={idx % 2 === 0 ? petalOuter : icingColor}
          stroke={petalShadow}
          strokeWidth="0.45"
          opacity="0.96"
        />
      ))}
      {/* Middle ring of 5 petals */}
      {[36, 108, 180, 252, 324].map((deg, idx) => (
        <ellipse
          key={`pm-${idx}`}
          cx="0"
          cy="-5.8"
          rx="7.2"
          ry="5.5"
          transform={`rotate(${deg})`}
          fill={idx % 2 === 0 ? petalMid : petalOuter}
          stroke={petalShadow}
          strokeWidth="0.45"
        />
      ))}
      {/* Inner spiral bud */}
      <circle cx="0" cy="0" r="5.2" fill={petalMid} />
      <path
        d="M -3 0.5 C -3 -3 3 -3 3 0 C 3 2.5 -1.5 2.8 -1.5 0.5 C -1.5 -0.8 0.8 -0.8 0.8 0.3"
        fill="none"
        stroke={coreColor}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </g>
  );
};

const RoseBud: React.FC<{
  cx: number;
  cy: number;
  rotation?: number;
  scale?: number;
  icingColor: string;
  blushColor: string;
}> = ({ cx, cy, rotation = 0, scale = 1, icingColor, blushColor }) => (
  <g transform={`translate(${cx}, ${cy}) rotate(${rotation}) scale(${scale})`}>
    <path d="M -5 4 Q 0 11 5 4 Q 0 6 -5 4 Z" fill="#6f8769" />
    <ellipse cx="0" cy="0" rx="5.2" ry="6.5" fill={shadeHex(blushColor, 0.18)} />
    <path
      d="M -4 1 C -2 -5 4 -5 4 1 C 2 -2 -2 -2 -4 1 Z"
      fill={icingColor}
      opacity="0.88"
    />
  </g>
);

const SageLeaf: React.FC<{
  x: number;
  y: number;
  rotation: number;
  scale?: number;
  tone?: 'light' | 'dark';
}> = ({ x, y, rotation, scale = 1, tone = 'light' }) => {
  const fill = tone === 'light' ? '#88a182' : '#657e61';
  const vein = tone === 'light' ? '#657d60' : '#4a6147';
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      <path
        d="M 0 0 C 5 -7 14 -7 18 0 C 14 7 5 7 0 0 Z"
        fill={fill}
        opacity="0.94"
      />
      <path
        d="M 1 0 Q 9 -1 16 0"
        fill="none"
        stroke={vein}
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </g>
  );
};

export interface BirthdayStageArtworkProps {
  palette: ColorPalette;
  litAmount: number; // 0 = unlit, 1 = fully lit, shrinks as holdProgress grows
  matchProgress: number; // 0..1 while matchstick flies in & lights candle; <0 or >=1 hidden
  showMatch: boolean;
  holdProgress: number; // 0..1 blow-out hold progress
  isHolding: boolean;
  isExtinguished: boolean;
  smokeAge: number; // seconds since candle extinguished
  timeSec: number;
  glowIntensity: number;
  reducedMotion: boolean;
}

export const BirthdayStageArtwork: React.FC<BirthdayStageArtworkProps> = ({
  palette,
  litAmount,
  matchProgress,
  showMatch,
  holdProgress,
  isHolding,
  isExtinguished,
  smokeAge,
  timeSec,
  glowIntensity,
  reducedMotion,
}) => {
  const uid = useId().replace(/:/g, '');

  const { cakePrimaryColor, icingColor, goldAccentColor, flameColor } = palette;
  const cakeLight = shadeHex(cakePrimaryColor, 0.28);
  const cakeMid = cakePrimaryColor;
  const cakeDark = shadeHex(cakePrimaryColor, -0.34);
  const cakeDeepShadow = shadeHex(cakePrimaryColor, -0.52);

  const icingHighlight = shadeHex(icingColor, 0.35);
  const icingShadow = shadeHex(icingColor, -0.14);

  const goldLight = shadeHex(goldAccentColor, 0.42);
  const goldDark = shadeHex(goldAccentColor, -0.35);

  const flameOuter = flameColor;
  const flameMid = shadeHex(flameColor, 0.45);
  const flameCore = '#fff8dc';

  // Cake & stand darkening factor during hold-to-blow (matches frames 00:06 -> 00:09)
  const sceneBrightness = isExtinguished
    ? 0
    : Math.max(0.03, (0.56 + litAmount * 0.44) * (1 - holdProgress * 0.93));

  // Candle cylinder remains slightly more visible during the blow hold just like frame 00:08-00:09
  const candleVisibility = isExtinguished
    ? Math.max(0, 1 - smokeAge * 1.4)
    : Math.max(0.18, 1 - Math.max(0, holdProgress - 0.72) * 2.5);

  // Flame flicker & wind blow physics
  const flickerSpeed = isHolding ? 24 : 9.5;
  const flickerA = reducedMotion ? 0 : Math.sin(timeSec * flickerSpeed);
  const flickerB = reducedMotion ? 0 : Math.cos(timeSec * (flickerSpeed * 1.37));
  const windTiltDeg = isHolding
    ? -10 * holdProgress + flickerA * 9
    : flickerA * 2.6;
  const flameScaleX = Math.max(0.12, litAmount * (1 + flickerB * 0.05));
  const flameScaleY = Math.max(0.14, litAmount * (1 + flickerA * 0.065) * (1 - holdProgress * 0.35));

  // Matchstick arc path from top-right (272, 16) down to candle wick (180, 50)
  const matchT = Math.max(0, Math.min(1, matchProgress));
  const flyT = Math.min(1, matchT / 0.68);
  const easedFly = 1 - Math.pow(1 - flyT, 2.4);
  const matchTipX = 276 + (182 - 276) * easedFly;
  const matchTipY = 14 + (51 - 14) * easedFly + Math.sin(easedFly * Math.PI) * -10;
  const matchFade = matchT > 0.78 ? Math.max(0, 1 - (matchT - 0.78) / 0.22) : 1;
  const matchIgnitionSpark = matchT >= 0.62 && matchT <= 0.88
    ? Math.sin(((matchT - 0.62) / 0.26) * Math.PI)
    : 0;

  // Progress ring geometry centered on flame tip (180.5, 34)
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - holdProgress);

  return (
    <svg
      className="bc35-cake-svg"
      viewBox="0 0 360 390"
      role="img"
      aria-label="Bánh kem sinh nhật 2 tầng với nến xoắn"
    >
      <defs>
        {/* Bottom & Top tier cylindrical blush gradients */}
        <linearGradient id={`${uid}-tier`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={cakeDark} />
          <stop offset="22%" stopColor={cakeMid} />
          <stop offset="48%" stopColor={cakeLight} />
          <stop offset="78%" stopColor={cakeMid} />
          <stop offset="100%" stopColor={cakeDeepShadow} />
        </linearGradient>

        {/* Top surface shading */}
        <linearGradient id={`${uid}-top-cap`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={icingHighlight} />
          <stop offset="60%" stopColor={icingColor} />
          <stop offset="100%" stopColor={icingShadow} />
        </linearGradient>

        {/* Cream drip gradient */}
        <linearGradient id={`${uid}-drip`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={icingHighlight} />
          <stop offset="55%" stopColor={icingColor} />
          <stop offset="100%" stopColor={icingShadow} />
        </linearGradient>

        {/* Metallic gold ribbon gradient */}
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={goldDark} />
          <stop offset="25%" stopColor={goldAccentColor} />
          <stop offset="50%" stopColor={goldLight} />
          <stop offset="78%" stopColor={goldAccentColor} />
          <stop offset="100%" stopColor={goldDark} />
        </linearGradient>

        {/* Pedestal stand champagne-wood gradient */}
        <linearGradient id={`${uid}-stand`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#755a3d" />
          <stop offset="25%" stopColor="#b9996f" />
          <stop offset="48%" stopColor="#ebd8b8" />
          <stop offset="75%" stopColor="#ad8d63" />
          <stop offset="100%" stopColor="#5e462d" />
        </linearGradient>

        {/* Candle body cylindrical gradient */}
        <linearGradient id={`${uid}-candle-body`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c7baa8" />
          <stop offset="35%" stopColor="#f8f2e8" />
          <stop offset="70%" stopColor="#ece2d2" />
          <stop offset="100%" stopColor="#9c8c79" />
        </linearGradient>

        {/* Warm candlelight radial halo */}
        <radialGradient id={`${uid}-flame-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={flameMid} stopOpacity="0.65" />
          <stop offset="32%" stopColor={flameOuter} stopOpacity="0.32" />
          <stop offset="68%" stopColor={flameOuter} stopOpacity="0.08" />
          <stop offset="100%" stopColor={flameOuter} stopOpacity="0" />
        </radialGradient>

        {/* Matchstick wood gradient */}
        <linearGradient id={`${uid}-match-wood`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#d9aa73" />
          <stop offset="50%" stopColor="#b8834a" />
          <stop offset="100%" stopColor="#7a4e26" />
        </linearGradient>

        {/* Soft watercolor frosting marbling filter */}
        <filter id={`${uid}-watercolor`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>

        {/* Candle diagonal spiral stripe clip */}
        <clipPath id={`${uid}-candle-clip`}>
          <path d="M 173.5 64 C 173.5 61 186.5 61 186.5 64 L 187.5 117 C 187.5 119.5 172.5 119.5 172.5 117 Z" />
        </clipPath>

        {/* Tier clips for watercolor marble patches */}
        <clipPath id={`${uid}-bottom-tier-clip`}>
          <path d="M 78 212 L 282 212 L 282 308 C 282 320 78 320 78 308 Z" />
        </clipPath>
        <clipPath id={`${uid}-top-tier-clip`}>
          <path d="M 108 118 L 252 118 L 252 210 C 252 221 108 221 108 210 Z" />
        </clipPath>
      </defs>

      {/* Ambient warm radial light cast on cake & background when candle is lit */}
      {litAmount > 0.01 && !isExtinguished && (
        <ellipse
          cx="180"
          cy="115"
          rx="175"
          ry="155"
          fill={`url(#${uid}-flame-halo)`}
          opacity={Math.min(1, litAmount * 0.85 * glowIntensity * (1 - holdProgress * 0.9))}
          style={{ mixBlendMode: 'screen' }}
        />
      )}

      {/* === CAKE & STAND GROUP (dims during hold-to-blow) === */}
      <g style={{ opacity: sceneBrightness }}>
        {/* Ground shadow under pedestal */}
        <ellipse cx="180" cy="368" rx="88" ry="12" fill="rgba(0, 0, 0, 0.52)" />

        {/* --- PEDESTAL CAKE STAND --- */}
        {/* Flared foot base */}
        <path
          d="M 118 363 C 118 352 145 347 180 347 C 215 347 242 352 242 363 C 242 371 118 371 118 363 Z"
          fill={`url(#${uid}-stand)`}
        />
        <ellipse cx="180" cy="358" rx="46" ry="5.5" fill="rgba(255,245,225,0.22)" />

        {/* Turned baluster stem */}
        <path
          d="M 164 316 L 196 316 C 192 326 188 333 190 341 C 194 345 201 348 202 354 L 158 354 C 159 348 166 345 170 341 C 172 333 168 326 164 316 Z"
          fill={`url(#${uid}-stand)`}
        />
        {/* Stem collar ring */}
        <ellipse cx="180" cy="327" rx="19" ry="4" fill={`url(#${uid}-stand)`} />

        {/* Platter rim & base */}
        <path
          d="M 52 308 C 52 325 308 325 308 308 L 304 303 C 304 318 56 318 56 303 Z"
          fill={`url(#${uid}-stand)`}
        />
        <ellipse cx="180" cy="306" rx="128" ry="17" fill="#c7ab82" />
        <ellipse cx="180" cy="304.5" rx="122" ry="14" fill="#dfcaa7" />
        {/* Contact shadow of cake on platter */}
        <ellipse cx="180" cy="306" rx="106" ry="12" fill="rgba(45, 22, 26, 0.35)" />

        {/* --- BOTTOM TIER --- */}
        <path
          d="M 78 212 L 282 212 L 282 304 C 282 316 78 316 78 304 Z"
          fill={`url(#${uid}-tier)`}
        />
        {/* Watercolor marbling texture on bottom tier */}
        <g clipPath={`url(#${uid}-bottom-tier-clip)`} filter={`url(#${uid}-watercolor)`}>
          <ellipse cx="122" cy="245" rx="34" ry="22" fill={icingColor} opacity="0.32" />
          <ellipse cx="220" cy="272" rx="44" ry="20" fill={cakeDark} opacity="0.28" />
          <ellipse cx="164" cy="282" rx="30" ry="18" fill={cakeLight} opacity="0.36" />
          <ellipse cx="250" cy="230" rx="28" ry="18" fill={icingColor} opacity="0.24" />
        </g>
        {/* Top ellipse of bottom tier */}
        <ellipse cx="180" cy="212" rx="102" ry="12" fill={cakeLight} />
        {/* Shadow cast by top tier onto bottom tier */}
        <ellipse cx="180" cy="214" rx="75" ry="9" fill="rgba(55, 22, 30, 0.35)" />

        {/* Gold ribbon band around bottom tier base */}
        <path
          d="M 78 299 C 78 311 282 311 282 299 L 282 306 C 282 318 78 318 78 306 Z"
          fill={`url(#${uid}-gold)`}
        />

        {/* --- TOP TIER --- */}
        <path
          d="M 108 118 L 252 118 L 252 208 C 252 219 108 219 108 208 Z"
          fill={`url(#${uid}-tier)`}
        />
        {/* Watercolor marbling on top tier */}
        <g clipPath={`url(#${uid}-top-tier-clip)`} filter={`url(#${uid}-watercolor)`}>
          <ellipse cx="145" cy="162" rx="28" ry="20" fill={icingColor} opacity="0.34" />
          <ellipse cx="215" cy="182" rx="30" ry="16" fill={cakeDark} opacity="0.28" />
          <ellipse cx="185" cy="150" rx="22" ry="14" fill={cakeLight} opacity="0.35" />
        </g>

        {/* Gold ribbon band around top tier base */}
        <path
          d="M 108 203 C 108 214 252 214 252 203 L 252 209.5 C 252 220.5 108 220.5 108 209.5 Z"
          fill={`url(#${uid}-gold)`}
        />

        {/* Cream drips shadow */}
        <path
          d="M 108 122 C 112 136 116 144 120 144 C 125 144 125 129 131 129 C 137 129 137 154 143 154 C 149 154 150 132 157 132 C 164 132 164 166 171 166 C 178 166 179 135 186 135 C 193 135 193 156 200 156 C 207 156 208 134 214 134 C 221 134 221 162 228 162 C 234 162 236 133 241 133 C 246 133 247 146 252 144 L 252 120 L 108 120 Z"
          fill="rgba(70, 32, 42, 0.22)"
          transform="translate(0, 2.5)"
        />

        {/* Cream frosting top & smooth drips (kem chảy) */}
        <path
          d="M 108 118
             C 108 109 252 109 252 118
             L 252 140
             C 247 142 246 130 241 130
             C 235 130 234 159 228 159
             C 221 159 221 131 214 131
             C 208 131 207 153 200 153
             C 193 153 193 132 186 132
             C 179 132 178 163 171 163
             C 164 163 164 129 157 129
             C 150 129 149 151 143 151
             C 137 151 137 126 131 126
             C 125 126 125 141 120 141
             C 115 141 112 133 108 120 Z"
          fill={`url(#${uid}-drip)`}
        />
        {/* Top cake frosting surface */}
        <ellipse cx="180" cy="117.5" rx="72" ry="9.5" fill={`url(#${uid}-top-cap)`} />
        <ellipse cx="176" cy="116" rx="52" ry="5" fill="rgba(255,255,255,0.28)" />

        {/* --- UPPER-RIGHT FLORAL CLUSTER (on seam of top & bottom tier) --- */}
        <g>
          <SageLeaf x={212} y={194} rotation={-150} scale={1.0} tone="dark" />
          <SageLeaf x={244} y={182} rotation={-38} scale={1.1} tone="light" />
          <SageLeaf x={252} y={202} rotation={12} scale={1.05} tone="dark" />
          <SageLeaf x={228} y={214} rotation={48} scale={0.9} tone="light" />
          <SageLeaf x={196} y={212} rotation={175} scale={0.85} tone="light" />

          <RoseBud cx={256} cy={176} rotation={24} scale={0.9} icingColor={icingColor} blushColor={cakeMid} />
          <RoseBud cx={206} cy={210} rotation={-32} scale={0.85} icingColor={icingColor} blushColor={cakeMid} />

          <WatercolorRose cx={238} cy={195} scale={1.02} rotation={12} icingColor={icingColor} blushColor={cakeMid} />
          <WatercolorRose cx={218} cy={203} scale={0.88} rotation={-18} icingColor={icingColor} blushColor={cakeMid} />
          <WatercolorRose cx={249} cy={209} scale={0.78} rotation={28} icingColor={icingColor} blushColor={cakeMid} />
        </g>

        {/* --- LOWER-LEFT FLORAL CLUSTER (resting at base of bottom tier & platter) --- */}
        <g>
          <SageLeaf x={78} y={288} rotation={-142} scale={1.05} tone="dark" />
          <SageLeaf x={92} y={272} rotation={-105} scale={1.1} tone="light" />
          <SageLeaf x={122} y={295} rotation={-25} scale={1.05} tone="dark" />
          <SageLeaf x={134} y={307} rotation={16} scale={0.95} tone="light" />
          <SageLeaf x={76} y={308} rotation={175} scale={0.95} tone="light" />

          <RoseBud cx={82} cy={268} rotation={-26} scale={0.95} icingColor={icingColor} blushColor={cakeMid} />
          <RoseBud cx={136} cy={292} rotation={32} scale={0.9} icingColor={icingColor} blushColor={cakeMid} />

          <WatercolorRose cx={98} cy={294} scale={1.08} rotation={-15} icingColor={icingColor} blushColor={cakeMid} />
          <WatercolorRose cx={120} cy={302} scale={0.88} rotation={18} icingColor={icingColor} blushColor={cakeMid} />
          <WatercolorRose cx={86} cy={307} scale={0.8} rotation={-30} icingColor={icingColor} blushColor={cakeMid} />
        </g>
      </g>

      {/* === SPIRAL STRIPED CANDLE === */}
      <g style={{ opacity: candleVisibility }}>
        {/* Candle shadow on top cake surface */}
        <ellipse cx="180" cy="118.5" rx="11" ry="3.2" fill="rgba(55, 22, 30, 0.35)" />

        {/* Candle base wax body */}
        <path
          d="M 173.5 64 C 173.5 61 186.5 61 186.5 64 L 187.5 117 C 187.5 119.5 172.5 119.5 172.5 117 Z"
          fill={`url(#${uid}-candle-body)`}
        />

        {/* Diagonal spiral gold stripes */}
        <g clipPath={`url(#${uid}-candle-clip)`}>
          {[56, 68, 80, 92, 104, 116].map((yPos, idx) => (
            <path
              key={`stripe-${idx}`}
              d={`M 169 ${yPos} L 192 ${yPos - 10} L 192 ${yPos - 5.2} L 169 ${yPos + 4.8} Z`}
              fill={goldAccentColor}
              opacity="0.88"
            />
          ))}
          {/* Cylindrical shading overlay over stripes */}
          <rect x="171" y="60" width="18" height="62" fill={`url(#${uid}-candle-body)`} opacity="0.28" />
        </g>

        {/* Candle top wax rim */}
        <ellipse cx="180" cy="63.5" rx="6.5" ry="2.1" fill={icingHighlight} />

        {/* Wick */}
        <path
          d="M 180 63.5 Q 179.5 57.5 180.5 53.5"
          fill="none"
          stroke="#2c1d18"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Glowing ember on wick right after blow-out */}
        {isExtinguished && smokeAge < 0.7 && (
          <circle
            cx="180.5"
            cy="53.5"
            r="1.6"
            fill="#ff7b3b"
            opacity={Math.max(0, 1 - smokeAge / 0.7)}
          />
        )}
      </g>

      {/* === CANDLE FLAME === */}
      {litAmount > 0.01 && !isExtinguished && (
        <g
          transform={`translate(180.5, 53.5) rotate(${windTiltDeg.toFixed(2)}) scale(${flameScaleX.toFixed(3)}, ${flameScaleY.toFixed(3)})`}
        >
          {/* Inner warm radial glow right around flame */}
          <circle
            cx="0"
            cy="-16"
            r={28 * glowIntensity}
            fill={`url(#${uid}-flame-halo)`}
          />
          {/* Outer amber-orange flame */}
          <path
            d="M 0 0 C -9 -5 -10 -20 0 -33 C 10 -20 9 -5 0 0 Z"
            fill={flameOuter}
            opacity="0.92"
          />
          {/* Mid golden flame */}
          <path
            d="M 0 -1 C -6.2 -5 -6.8 -16 0 -26 C 6.8 -16 6.2 -5 0 -1 Z"
            fill={flameMid}
            opacity="0.96"
          />
          {/* White-hot core */}
          <path
            d="M 0 -2.5 C -3 -5 -3.4 -11.5 0 -17.5 C 3.4 -11.5 3 -5 0 -2.5 Z"
            fill={flameCore}
          />
        </g>
      )}

      {/* === IGNITION SPARK AT WICK CONTACT === */}
      {matchIgnitionSpark > 0.02 && (
        <g transform="translate(180.5, 53)" opacity={matchIgnitionSpark}>
          <circle cx="0" cy="0" r={14 * matchIgnitionSpark} fill={flameMid} opacity="0.5" />
          <circle cx="0" cy="0" r={5 * matchIgnitionSpark} fill="#ffffff" opacity="0.9" />
        </g>
      )}

      {/* === MATCHSTICK FLY-IN ANIMATION === */}
      {showMatch && matchT < 1 && (
        <g
          transform={`translate(${matchTipX.toFixed(2)}, ${matchTipY.toFixed(2)}) rotate(-38)`}
          opacity={matchFade}
        >
          {/* Wooden stick extending up-right from tip */}
          <rect
            x="4"
            y="-1.8"
            width="62"
            height="3.6"
            rx="1.5"
            fill={`url(#${uid}-match-wood)`}
          />
          {/* Charred match head */}
          <ellipse cx="1.5" cy="0" rx="4.5" ry="3.2" fill="#462218" />
          <ellipse cx="0.5" cy="0" rx="3.0" ry="2.2" fill="#9a331d" />
          {/* Matchstick flame */}
          <g transform="translate(0, -1) rotate(38)">
            <circle cx="0" cy="-9" r="14" fill={`url(#${uid}-flame-halo)`} opacity="0.85" />
            <path
              d="M 0 2 C -5.5 -2 -6 -11 0 -18 C 6 -11 5.5 -2 0 2 Z"
              fill={flameOuter}
            />
            <path
              d="M 0 0 C -2.8 -3 -3 -8.5 0 -13 C 3 -8.5 2.8 -3 0 0 Z"
              fill={flameCore}
            />
          </g>
        </g>
      )}

      {/* === GOLDEN BLOW-OUT PROGRESS RING === */}
      {holdProgress > 0.005 && !isExtinguished && (
        <g transform="translate(180.5, 34)">
          {/* Subtle track ring */}
          <circle
            cx="0"
            cy="0"
            r={ringRadius}
            fill="none"
            stroke={goldAccentColor}
            strokeOpacity="0.18"
            strokeWidth="1.6"
          />
          {/* Active sweeping golden ring */}
          <circle
            cx="0"
            cy="0"
            r={ringRadius}
            fill="none"
            stroke={goldLight}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringDashOffset}
            transform="rotate(-90)"
            style={{
              filter: `drop-shadow(0 0 6px ${goldAccentColor})`,
            }}
          />
        </g>
      )}

      {/* === RISING SMOKE WISP WHEN EXTINGUISHED === */}
      {isExtinguished && smokeAge < 2.2 && (
        <g
          transform="translate(180.5, 52)"
          opacity={Math.max(0, 0.72 * (1 - smokeAge / 2.2))}
        >
          <path
            d={`M 0 0 Q ${(-6 + Math.sin(smokeAge * 4) * 5).toFixed(1)} ${(-18 - smokeAge * 24).toFixed(1)} ${(4 + Math.cos(smokeAge * 3) * 6).toFixed(1)} ${(-38 - smokeAge * 42).toFixed(1)}`}
            fill="none"
            stroke="rgba(235, 228, 232, 0.65)"
            strokeWidth={2.2 + smokeAge * 2.5}
            strokeLinecap="round"
            style={{ filter: 'blur(1.5px)' }}
          />
          <path
            d={`M 0 -2 Q ${(5 + Math.cos(smokeAge * 5) * 4).toFixed(1)} ${(-14 - smokeAge * 18).toFixed(1)} ${(-3 + Math.sin(smokeAge * 3.5) * 5).toFixed(1)} ${(-30 - smokeAge * 34).toFixed(1)}`}
            fill="none"
            stroke="rgba(255, 245, 240, 0.45)"
            strokeWidth={1.4 + smokeAge * 1.8}
            strokeLinecap="round"
            style={{ filter: 'blur(2px)' }}
          />
        </g>
      )}
    </svg>
  );
};
