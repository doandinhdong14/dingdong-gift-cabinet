import React from 'react';
import type { Card33ResolvedOccasion } from '../../../config';

interface MotifSvgProps {
  occasion: Card33ResolvedOccasion;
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
              fillOpacity="0.12"
              stroke={goldColor}
              strokeWidth="1.65"
            />
            <path
              d="M22 20 C23 16, 27 14, 30 15"
              stroke="#ffffff"
              strokeOpacity="0.55"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path d="M26 52 L30 52 L28 55 Z" stroke={goldColor} strokeWidth="1.3" />
          </g>
          <path
            d="M28 55 C23 68, 34 78, 25 91"
            stroke={goldColor}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.88"
          />

          <g transform="rotate(14 58 40)">
            <ellipse
              cx="58"
              cy="38"
              rx="14"
              ry="19"
              fill={accentColor}
              fillOpacity="0.14"
              stroke={accentColor}
              strokeWidth="1.55"
            />
            <path d="M56 58 L60 58 L58 61 Z" stroke={accentColor} strokeWidth="1.2" />
          </g>
          <path
            d="M56 61 C61 73, 50 82, 57 93"
            stroke={accentColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.86"
          />
          <path
            d="M71 14 L72.5 18.5 L77 20 L72.5 21.5 L71 26 L69.5 21.5 L65 20 L69.5 18.5 Z"
            fill={goldColor}
            opacity="0.85"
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
          <path
            d="M44 16 L29 37 L37 37 L23 57 L34 57 L19 77 L69 77 L54 57 L65 57 L51 37 L59 37 Z"
            fill={goldColor}
            fillOpacity="0.12"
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
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="40" cy="46" r="2.2" fill={accentColor} />
          <circle cx="50" cy="64" r="2.4" fill={accentColor} />
          <circle cx="34" cy="66" r="2" fill={goldColor} />
          <path
            d="M44 4 L45.8 9.2 L51 11 L45.8 12.8 L44 18 L42.2 12.8 L37 11 L42.2 9.2 Z"
            fill={goldColor}
          />
          <g stroke={accentColor} strokeWidth="1.3" strokeLinecap="round" opacity="0.9">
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
            fillOpacity="0.14"
            stroke={goldColor}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M58 72 C44 61, 43 45, 52 42 C57 40, 59 45, 60 47 C61 45, 63 40, 68 42 C77 45, 76 61, 58 72 Z"
            fill={accentColor}
            fillOpacity="0.14"
            stroke={accentColor}
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M66 18 L67.4 22.1 L71.5 23.5 L67.4 24.9 L66 29 L64.6 24.9 L60.5 23.5 L64.6 22.1 Z"
            fill={goldColor}
            opacity="0.82"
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
          <g stroke={goldColor} strokeWidth="1.55" strokeLinecap="round" opacity="0.92">
            <line x1="44" y1="18" x2="44" y2="31" />
            <line x1="44" y1="55" x2="44" y2="68" />
            <line x1="19" y1="43" x2="32" y2="43" />
            <line x1="56" y1="43" x2="69" y2="43" />
            <line x1="27" y1="26" x2="35" y2="34" />
            <line x1="53" y1="52" x2="61" y2="60" />
            <line x1="61" y1="26" x2="53" y2="34" />
            <line x1="35" y1="52" x2="27" y2="60" />
          </g>
          <circle cx="44" cy="43" r="17" stroke={accentColor} strokeOpacity="0.32" strokeDasharray="3 4" />
          <path
            d="M44 36 L45.8 41.2 L51 43 L45.8 44.8 L44 50 L42.2 44.8 L37 43 L42.2 41.2 Z"
            fill={goldColor}
          />
          <path
            d="M67 16 L68.3 19.7 L72 21 L68.3 22.3 L67 26 L65.7 22.3 L62 21 L65.7 19.7 Z"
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
            d="M48 22 A21 21 0 1 0 59 61 A16.5 16.5 0 1 1 48 22 Z"
            fill={goldColor}
            fillOpacity="0.14"
            stroke={goldColor}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M62 24 L63.8 29.2 L69 31 L63.8 32.8 L62 38 L60.2 32.8 L55 31 L60.2 29.2 Z"
            fill={accentColor}
          />
          <path
            d="M67 48 L68 51 L71 52 L68 53 L67 56 L66 53 L63 52 L66 51 Z"
            fill={goldColor}
            opacity="0.8"
          />
        </svg>
      );
  }
};
