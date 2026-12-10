import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import type { Card41SyncedConfig } from '../../config';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import { BirthdayChimePlayer } from './utils/chimeAudio';
import cardImg from './assets/card.jpg';
import './card41.css';

interface ConfettiFlake {
  id: number;
  leftPct: number;
  widthPx: number;
  heightPx: number;
  tone: 'gold' | 'blush' | 'pearl';
  durationSec: number;
  delaySec: number;
}

interface BokehOrb {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  tone: 'rose' | 'champagne' | 'pearl';
  durationSec: number;
  delaySec: number;
}

export interface Card41StageProps {
  config: Card41SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card41Stage: React.FC<Card41StageProps> = ({
  config,
  runtime,
  emit,
}) => {
  const [cardEntered, setCardEntered] = useState<boolean>(false);
  const [titleVisible, setTitleVisible] = useState<boolean>(false);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [signatureVisible, setSignatureVisible] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const revealStartRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const completedRunRef = useRef<string>('');
  const rafRef = useRef<number | null>(null);
  const audioRef = useRef<BirthdayChimePlayer | null>(null);
  const textZoneRef = useRef<HTMLDivElement | null>(null);
  const activeTipRef = useRef<HTMLSpanElement | null>(null);

  const { groups, totalGraphemes } = useMemo(
    () => tokenizeIntoWordGroups(config.letterMessage),
    [config.letterMessage]
  );

  const bokehOrbs = useMemo<BokehOrb[]>(() => {
    const count = runtime.quality === 'low' ? 7 : 14;
    const tones: Array<'rose' | 'champagne' | 'pearl'> = ['rose', 'champagne', 'pearl'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 31 + 6) % 92) + 4,
      topPct: ((i * 43 + 9) % 86) + 7,
      sizePx: 48 + (i % 4) * 32,
      tone: tones[i % tones.length],
      durationSec: 7 + (i % 5) * 1.6,
      delaySec: -((i * 1.5) % 7),
    }));
  }, [runtime.quality]);

  const confettiFlakes = useMemo<ConfettiFlake[]>(() => {
    const count = runtime.quality === 'low' ? 12 : 26;
    const tones: Array<'gold' | 'blush' | 'pearl'> = ['gold', 'blush', 'pearl'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 37 + 5) % 96) + 2,
      widthPx: 4 + (i % 3) * 2,
      heightPx: 6 + (i % 3) * 3,
      tone: tones[i % tones.length],
      durationSec: 6.2 + (i % 5) * 1.4,
      delaySec: -((i * 1.4) % 8),
    }));
  }, [runtime.quality]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const startRevealSequence = useCallback(
    (playAudio: boolean) => {
      completedRunRef.current = '';
      pausedAtRef.current = null;
      setTilt({ rx: 0, ry: 0 });
      setRevealedCount(0);
      setSignatureVisible(false);

      if (runtime.reducedMotion) {
        setCardEntered(true);
        setTitleVisible(true);
        setRevealedCount(totalGraphemes);
        setSignatureVisible(true);
        revealStartRef.current = null;
        if (completedRunRef.current !== runtime.runId) {
          completedRunRef.current = runtime.runId;
          emit({ type: 'complete', runId: runtime.runId, stageId: 'card-41' });
        }
        return;
      }

      setCardEntered(false);
      setTitleVisible(false);
      revealStartRef.current = performance.now() + 720;

      if (playAudio && config.soundEnabled && !muted) {
        audioRef.current ??= new BirthdayChimePlayer();
        audioRef.current.playSparkleChime();
      }

      const t1 = window.setTimeout(() => setCardEntered(true), 40);
      const t2 = window.setTimeout(() => setTitleVisible(true), 360);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    },
    [runtime.reducedMotion, runtime.runId, totalGraphemes, config.soundEnabled, muted, emit]
  );

  useEffect(() => {
    return startRevealSequence(false);
  }, [runtime.runId, config.letterMessage, startRevealSequence]);

  useEffect(() => {
    if (runtime.isPaused) {
      if (pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
      return;
    }

    if (pausedAtRef.current !== null && revealStartRef.current !== null) {
      revealStartRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }
  }, [runtime.isPaused]);

  useEffect(() => {
    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (runtime.isPaused || revealStartRef.current === null) return;

      const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;
      const elapsedSec = ((now - revealStartRef.current) / 1000) * speedMult;

      if (elapsedSec > 0) {
        const nextCount = Math.min(totalGraphemes, Math.floor(elapsedSec * config.revealSpeed));
        setRevealedCount((prev) => (nextCount !== prev ? nextCount : prev));

        if (nextCount >= totalGraphemes) {
          setSignatureVisible(true);
          revealStartRef.current = null;
          if (completedRunRef.current !== runtime.runId) {
            completedRunRef.current = runtime.runId;
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-41' });
          }
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [config.revealSpeed, totalGraphemes, runtime.isPaused, runtime.speed, runtime.runId, emit]);

  useEffect(() => {
    const zone = textZoneRef.current;
    const tip = activeTipRef.current;
    if (!zone || !tip) return;
    const zoneRect = zone.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    if (tipRect.bottom > zoneRect.bottom - 10) {
      zone.scrollTo({ top: zone.scrollTop + (tipRect.bottom - zoneRect.bottom) + 18, behavior: 'smooth' });
    }
  }, [revealedCount]);

  const handleCardMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!config.tiltEnabled || runtime.reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({ rx: -ny * 7, ry: nx * 9 });
    },
    [config.tiltEnabled, runtime.reducedMotion]
  );

  const handleCardLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const handleRevealAll = useCallback(() => {
    revealStartRef.current = null;
    setCardEntered(true);
    setTitleVisible(true);
    setRevealedCount(totalGraphemes);
    setSignatureVisible(true);
    emit({ type: 'interaction', name: 'card-41-reveal-all' });
    if (completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({ type: 'complete', runId: runtime.runId, stageId: 'card-41' });
    }
  }, [totalGraphemes, runtime.runId, emit]);

  const handleReplayText = useCallback(() => {
    if (textZoneRef.current) textZoneRef.current.scrollTop = 0;
    emit({ type: 'interaction', name: 'card-41-replay-text' });
    startRevealSequence(true);
  }, [startRevealSequence, emit]);

  const isWriting = revealedCount < totalGraphemes;

  return (
    <div
      className={`c41-root ${runtime.isPaused ? 'is-paused' : ''}`}
      style={
        {
          '--c41-bg': config.backdropColor,
          '--c41-ink': config.inkColor,
          '--c41-title': config.titleColor,
          '--c41-accent': config.accentColor,
        } as React.CSSProperties
      }
    >
      <div className="c41-backdrop-aurora" />
      <div className="c41-backdrop-vignette" />

      {config.particlesEnabled && (
        <>
          <div className="c41-bokeh-layer" aria-hidden="true">
            {bokehOrbs.map((orb) => (
              <span
                key={orb.id}
                className={`c41-bokeh-orb is-${orb.tone}`}
                style={{
                  left: `${orb.leftPct}%`,
                  top: `${orb.topPct}%`,
                  width: `${orb.sizePx}px`,
                  height: `${orb.sizePx}px`,
                  animationDuration: `${orb.durationSec}s`,
                  animationDelay: `${orb.delaySec}s`,
                }}
              />
            ))}
          </div>

          <div className="c41-confetti-layer" aria-hidden="true">
            {confettiFlakes.map((flake) => (
              <span
                key={flake.id}
                className={`c41-confetti is-${flake.tone}`}
                style={{
                  left: `${flake.leftPct}%`,
                  width: `${flake.widthPx}px`,
                  height: `${flake.heightPx}px`,
                  animationDuration: `${flake.durationSec}s`,
                  animationDelay: `${flake.delaySec}s`,
                }}
              />
            ))}
          </div>
        </>
      )}

      <div className="c41-stage">
        <div
          className={`c41-card-shell ${cardEntered ? 'is-entered' : ''}`}
          onPointerMove={handleCardMove}
          onPointerLeave={handleCardLeave}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="c41-card-halo" aria-hidden="true" />

          <div className="c41-card-frame">
            <img
              className="c41-card-img"
              src={cardImg}
              alt="Phiếu chúc mừng sinh nhật hồng phấn & vàng champagne (Card 41)"
            />
            <div className="c41-card-sheen" aria-hidden="true" />

            <div ref={textZoneRef} className="c41-text-zone">
              <h2 className={`c41-greeting-title ${titleVisible ? 'is-visible' : ''}`}>
                {config.greetingTitle}
              </h2>

              <p
                className="c41-letter-body"
                style={{ fontSize: `clamp(11px, 2.75cqw, ${config.fontSize}px)` }}
                aria-label={config.letterMessage}
              >
                {groups.map((group) => {
                  if (group.isWhitespace) {
                    return group.chars.map((ch) => (
                      <span
                        key={ch.index}
                        className={`c41-space ${
                          ch.index < revealedCount ? 'is-settled' : 'is-hidden'
                        }`}
                      >
                        {ch.text === '\n' ? <br /> : ' '}
                      </span>
                    ));
                  }

                  return (
                    <span key={group.wordIndex} className="c41-word-wrap">
                      {group.chars.map((ch) => {
                        const isRevealed = ch.index < revealedCount;
                        const isFresh =
                          config.revealStyle !== 'ink-fade' &&
                          isRevealed &&
                          ch.index >= revealedCount - 5 &&
                          isWriting;
                        const isActiveTip = isWriting && ch.index === revealedCount - 1;

                        const charClass = !isRevealed
                          ? 'is-hidden'
                          : isFresh
                          ? config.revealStyle === 'sparkle-pen'
                            ? 'is-fresh-spark'
                            : 'is-fresh-glow'
                          : 'is-settled';

                        return (
                          <span
                            key={ch.index}
                            ref={isActiveTip ? activeTipRef : undefined}
                            className={`c41-char ${charClass}`}
                          >
                            {ch.text}
                            {isActiveTip && (
                              <span className="c41-writing-spark" aria-hidden="true" />
                            )}
                          </span>
                        );
                      })}
                    </span>
                  );
                })}
              </p>

              {config.signatureText.trim().length > 0 && (
                <div className={`c41-signature ${signatureVisible ? 'is-visible' : ''}`}>
                  {config.signatureText}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="c41-stage-actions">
          {config.soundEnabled && (
            <button
              type="button"
              className="c41-action-btn"
              onClick={() => setMuted((m) => !m)}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}
          {isWriting ? (
            <button type="button" className="c41-action-btn" onClick={handleRevealAll}>
              <Sparkles size={13} />
              <span>Hiện hết</span>
            </button>
          ) : (
            <button type="button" className="c41-action-btn" onClick={handleReplayText}>
              <RotateCcw size={13} />
              <span>Chạy lại chữ</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
