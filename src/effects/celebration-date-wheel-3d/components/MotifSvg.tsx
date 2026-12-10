import React from 'react';
import type { ResolvedOccasion } from '../config';

interface MotifSvgProps {
  occasion: ResolvedOccasion;
  goldColor: string;
  accentColor: string;
}

export const MotifSvg: React.FC<MotifSvgProps> = ({ occasion, goldColor, accentColor }) => {
  switch (occasion) {
    case 'birthday':
      return (
        <svg
          className="card33-motif-svg"
          viewBox="0 0 88 96"
          fill="none"
          aria-hidden="true"
        >
          <g transform="rotate(-11 28 32)">
            <ellipse
              cx="28"
              cy="30"
              rx="16"
              ry="21"
              fill={goldColor}
              fillOpacity="0.06"
              stroke={goldColor}
              strokeWidth="1.6"
            />
            <path d="M26 52 L30 52 L28 55 Z" stroke={goldColor} strokeWidth="1.3" />
          </g>
          <path
            d="M28 55 C23 68, 34 78, 25 91"
            stroke={goldColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.85"
          />

          <g transform="rotate(14 58 40)">
            <ellipse
              cx="58"
              cy="38"
              rx="14"
              ry="19"
              fill={accentColor}
              fillOpacity="0.06"
              stroke={accentColor}
              strokeWidth="1.5"
            />
            <path d="M56 58 L60 58 L58 61 Z" stroke={accentColor} strokeWidth="1.2" />
          </g>
          <path
            d="M56 61 C61 73, 50 82, 57 93"
            stroke={accentColor}
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.82"
          />
        </svg>
      );

    case 'christmas':
      return (
        <svg
          className="card33-motif-svg"
          viewBox="0 0 88 96"
          fill="none"
          aria-hidden="true"
        >
          {/* Minimalist line-art pine tree */}
          <path
            d="M44 16 L29 37 L37 37 L23 57 L34 57 L19 77 L69 77 L54 57 L65 57 L51 37 L59 37 Z"
            fill={goldColor}
            fillOpacity="0.06"
            stroke={goldColor}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <line
            x1="44"
            y1="77"
            x2="44"
            y2="89"
            stroke={goldColor}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          {/* Small star topper */}
          <path
            d="M44 4 L45.8 9.2 L51 11 L45.8 12.8 L44 18 L42.2 12.8 L37 11 L42.2 9.2 Z"
            fill={goldColor}
          />
          {/* Delicate snowflake accent */}
          <g stroke={accentColor} strokeWidth="1.25" strokeLinecap="round" opacity="0.85">
            <line x1="72" y1="22" x2="72" y2="34" />
            <line x1="66.8" y1="25" x2="77.2" y2="31" />
            <line x1="77.2" y1="25" x2="66.8" y2="31" />
          </g>
        </svg>
      );

    case 'valentine':
      return (
        <svg
          className="card33-motif-svg"
          viewBox="0 0 88 96"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M36 62 C18 48, 16 28, 28 24 C34 22, 37 28, 38 31 C39 28, 42 22, 48 24 C60 28, 58 48, 36 62 Z"
            fill={goldColor}
            fillOpacity="0.06"
            stroke={goldColor}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M58 72 C44 61, 43 45, 52 42 C57 40, 59 45, 60 47 C61 45, 63 40, 68 42 C77 45, 76 61, 58 72 Z"
            fill={accentColor}
            fillOpacity="0.06"
            stroke={accentColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'new-year':
      return (
        <svg
          className="card33-motif-svg"
          viewBox="0 0 88 96"
          fill="none"
          aria-hidden="true"
        >
          <g stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.9">
            <line x1="44" y1="20" x2="44" y2="32" />
            <line x1="44" y1="54" x2="44" y2="66" />
            <line x1="21" y1="43" x2="33" y2="43" />
            <line x1="55" y1="43" x2="67" y2="43" />
            <line x1="28" y1="27" x2="36" y2="35" />
            <line x1="52" y1="51" x2="60" y2="59" />
            <line x1="60" y1="27" x2="52" y2="35" />
            <line x1="36" y1="51" x2="28" y2="59" />
          </g>
          <path
            d="M44 37 L45.5 41.5 L50 43 L45.5 44.5 L44 49 L42.5 44.5 L38 43 L42.5 41.5 Z"
            fill={goldColor}
          />
          <path
            d="M66 18 L67.2 21.8 L71 23 L67.2 24.2 L66 28 L64.8 24.2 L61 23 L64.8 21.8 Z"
            fill={accentColor}
          />
        </svg>
      );

    case 'celebration':
    default:
      return (
        <svg
          className="card33-motif-svg"
          viewBox="0 0 88 96"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M48 24 A20 20 0 1 0 58 60 A16 16 0 1 1 48 24 Z"
            fill={goldColor}
            fillOpacity="0.06"
            stroke={goldColor}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M62 24 L63.6 28.4 L68 30 L63.6 31.6 L62 36 L60.4 31.6 L56 30 L60.4 28.4 Z"
            fill={accentColor}
          />
        </svg>
      );
  }
};
