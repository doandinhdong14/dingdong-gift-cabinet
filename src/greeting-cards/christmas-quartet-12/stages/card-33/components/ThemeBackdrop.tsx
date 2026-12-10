import React, { useMemo } from 'react';
import { createSeededRandom } from '../../../shared/motionAndShaders';
import type { CardThemeId } from '../themes';

interface ThemeBackdropProps {
  theme: CardThemeId;
  seed: number;
  goldColor: string;
  accentColor: string;
  spotlightColor: string;
  paused: boolean;
  lowQuality: boolean;
}

interface AmbientItem {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  delaySec: number;
  durationSec: number;
  variant: number;
  opacity: number;
}

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({
  theme,
  seed,
  goldColor,
  accentColor,
  spotlightColor,
  paused,
  lowQuality,
}) => {
  const animState = paused ? 'paused' : 'running';

  const items = useMemo<AmbientItem[]>(() => {
    const count = lowQuality ? 10 : 20;
    const rng = createSeededRandom(seed + theme.length * 97);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: 4 + rng() * 92,
      topPct: 5 + rng() * 90,
      sizePx: 6 + Math.round(rng() * 14),
      delaySec: -(rng() * 7),
      durationSec: 4.2 + rng() * 4.5,
      variant: i % 3,
      opacity: 0.35 + rng() * 0.5,
    }));
  }, [theme, seed, lowQuality]);

  if (theme === 'cute-white') {
    return (
      <div className="card33-backdrop-layer is-cute-white" aria-hidden="true">
        {/* Soft pastel corner glow clouds */}
        <div className="card33-pastel-cloud cloud-a" />
        <div className="card33-pastel-cloud cloud-b" />
        <div className="card33-pastel-cloud cloud-c" />

        {/* Cute dotted pastel orbit behind card */}
        <div
          className="card33-cute-halo-ring"
          style={{ borderColor: 'rgba(244, 155, 184, 0.32)' }}
        />

        {/* Floating pastel hearts, stars & confetti dots */}
        {items.map((item) => {
          const colors = ['#ff8fb1', '#fbbf68', '#b8a9ff', '#8bd8f2'];
          const fill = colors[item.id % colors.length];
          return (
            <div
              key={item.id}
              className="card33-float-mote"
              style={{
                left: `${item.leftPct}%`,
                top: `${item.topPct}%`,
                animationDelay: `${item.delaySec}s`,
                animationDuration: `${item.durationSec}s`,
                animationPlayState: animState,
              }}
            >
              {item.variant === 0 ? (
                <svg width={item.sizePx + 4} height={item.sizePx + 4} viewBox="0 0 24 24">
                  <path
                    d="M12 21 C5 15.5 3 10.5 6.5 7.5 C9 5.5 11.2 7.2 12 8.8 C12.8 7.2 15 5.5 17.5 7.5 C21 10.5 19 15.5 12 21 Z"
                    fill={fill}
                    fillOpacity="0.45"
                  />
                </svg>
              ) : item.variant === 1 ? (
                <svg width={item.sizePx + 3} height={item.sizePx + 3} viewBox="0 0 24 24">
                  <path
                    d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
                    fill={fill}
                    fillOpacity="0.55"
                  />
                </svg>
              ) : (
                <span
                  style={{
                    display: 'block',
                    width: `${Math.max(6, item.sizePx * 0.55)}px`,
                    height: `${Math.max(6, item.sizePx * 0.55)}px`,
                    borderRadius: '50%',
                    backgroundColor: fill,
                    opacity: 0.45,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (theme === 'romantic-pink') {
    return (
      <div className="card33-backdrop-layer is-romantic-pink" aria-hidden="true">
        {/* Warm rose-gold silk aura */}
        <div
          className="card33-silk-wave wave-1"
          style={{
            background: `radial-gradient(ellipse at center, rgba(255, 255, 255, 0.55) 0%, rgba(232, 111, 154, 0.14) 55%, transparent 75%)`,
          }}
        />
        <div
          className="card33-silk-wave wave-2"
          style={{
            background: `radial-gradient(ellipse at center, rgba(201, 138, 60, 0.16) 0%, rgba(255, 194, 218, 0.18) 50%, transparent 74%)`,
          }}
        />

        {/* Falling translucent rose petals & soft bokeh */}
        {items.map((item) =>
          item.variant === 2 ? (
            <div
              key={item.id}
              className="card33-bokeh-orb"
              style={{
                left: `${item.leftPct}%`,
                top: `${item.topPct}%`,
                width: `${item.sizePx * 3.2}px`,
                height: `${item.sizePx * 3.2}px`,
                background:
                  item.id % 2 === 0
                    ? 'radial-gradient(circle, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0) 72%)'
                    : 'radial-gradient(circle, rgba(232,111,154,0.22) 0%, rgba(232,111,154,0) 72%)',
                animationDelay: `${item.delaySec}s`,
                animationDuration: `${item.durationSec + 2}s`,
                animationPlayState: animState,
              }}
            />
          ) : (
            <div
              key={item.id}
              className="card33-petal-drift"
              style={{
                left: `${item.leftPct}%`,
                top: `${(item.topPct * 0.7) % 75}%`,
                animationDelay: `${item.delaySec}s`,
                animationDuration: `${item.durationSec + 3}s`,
                animationPlayState: animState,
              }}
            >
              <svg width={item.sizePx + 8} height={item.sizePx + 8} viewBox="0 0 24 24">
                <path
                  d="M12 3 C18 6, 20 14, 12 21 C4 14, 6 6, 12 3 Z"
                  fill={item.variant === 0 ? '#e85d8e' : '#f7a1c0'}
                  fillOpacity="0.34"
                />
              </svg>
            </div>
          )
        )}
      </div>
    );
  }

  if (theme === 'dreamy-purple') {
    return (
      <div className="card33-backdrop-layer is-dreamy-purple" aria-hidden="true">
        {/* Ethereal aurora ribbons */}
        <div
          className="card33-aurora-ribbon aurora-a"
          style={{ animationPlayState: animState }}
        />
        <div
          className="card33-aurora-ribbon aurora-b"
          style={{ animationPlayState: animState }}
        />

        {/* Moonlit halo ring */}
        <div
          className="card33-celestial-orbit"
          style={{
            borderColor: 'rgba(216, 180, 254, 0.16)',
            animationPlayState: animState,
          }}
        />

        {/* Iridescent firefly motes */}
        {items.map((item) => (
          <div
            key={item.id}
            className="card33-firefly"
            style={{
              left: `${item.leftPct}%`,
              top: `${item.topPct}%`,
              width: `${Math.max(4, item.sizePx * 0.52)}px`,
              height: `${Math.max(4, item.sizePx * 0.52)}px`,
              backgroundColor: item.variant === 0 ? accentColor : goldColor,
              boxShadow: `0 0 12px ${item.variant === 0 ? accentColor : spotlightColor}`,
              opacity: item.opacity,
              animationDelay: `${item.delaySec}s`,
              animationDuration: `${item.durationSec}s`,
              animationPlayState: animState,
            }}
          />
        ))}
      </div>
    );
  }

  // Default: galaxy-dark
  return (
    <div className="card33-backdrop-layer is-galaxy-dark" aria-hidden="true">
      {/* Milky Way Nebula Clouds */}
      <div className="card33-nebula-cloud nebula-a" />
      <div className="card33-nebula-cloud nebula-b" />

      {/* Subtle Astrolabe Orbital Rings */}
      <div
        className="card33-celestial-orbit"
        style={{
          borderColor: 'rgba(246, 220, 150, 0.12)',
          animationPlayState: animState,
        }}
      />
      <div
        className="card33-celestial-orbit orbit-inner"
        style={{
          borderColor: 'rgba(183, 199, 255, 0.1)',
          animationPlayState: animState,
        }}
      />

      {/* Twinkling Deep Space Starfield */}
      {items.map((item) => (
        <span
          key={item.id}
          className="card33-galaxy-star"
          style={{
            left: `${item.leftPct}%`,
            top: `${item.topPct}%`,
            width: `${Math.max(2, Math.round(item.sizePx * 0.28))}px`,
            height: `${Math.max(2, Math.round(item.sizePx * 0.28))}px`,
            backgroundColor: item.variant === 0 ? goldColor : '#ffffff',
            boxShadow:
              item.variant === 0
                ? `0 0 8px ${goldColor}`
                : `0 0 6px ${accentColor}`,
            opacity: item.opacity,
            animationDelay: `${item.delaySec}s`,
            animationDuration: `${item.durationSec}s`,
            animationPlayState: animState,
          }}
        />
      ))}

      {/* Subtle Shooting Star */}
      <div
        className="card33-shooting-star"
        style={{ animationPlayState: animState }}
      />
    </div>
  );
};
