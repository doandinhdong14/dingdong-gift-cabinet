import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Music, VolumeX, X, BookOpen, RotateCcw, Sparkles } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import type { Card16SyncedConfig } from '../../config';
import { HolidayChimePlayer } from './utils/holidayAudio';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import { MagicTreeDraw } from './components/MagicTreeDraw';
import {
  HollyGarlandSvg,
  HangingStockingSvg,
  HangingGiftStockingSvg,
  HangingSnowmanSvg,
  HangingGingerbreadSvg,
  HangingBaubleSvg,
  SantaSleighSvg,
  CardInsideLeftSvg,
} from './components/HolidayArtworks';
import letterPaperImg from './assets/letter-paper.jpg';
import postcardCoverImg from './assets/postcard-cover.jpg';
import cardCoverImg from './assets/card-cover.jpg';
import './christmasMagic.css';

interface SnowFlakeItem {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  isCrispFlake: boolean;
  swayPx: number;
}

interface TwinkleStarItem {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

const CHARS_PER_SEC = 28;
const COVER_OPEN_LEAD_SEC = 0.55;

export interface Card16StageProps {
  config: Card16SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card16Stage: React.FC<Card16StageProps> = ({
  config,
  runtime,
  emit,
}) => {
  const [drawProgress, setDrawProgress] = useState<number>(0);
  const [treeDone, setTreeDone] = useState<boolean>(false);
  const [cardModalOpen, setCardModalOpen] = useState<boolean>(config.autoOpenCard);
  const [bookOpened, setBookOpened] = useState<boolean>(config.autoOpenCard);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);

  // Interactive 3D tilt state for the opened card modal
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragRef = useRef<{ active: boolean; x: number; y: number; rx: number; ry: number }>({
    active: false,
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
  });

  const audioRef = useRef<HolidayChimePlayer | null>(null);
  const drawElapsedRef = useRef<number>(0);
  const revealElapsedRef = useRef<number>(0);
  const openTimerRef = useRef<number | null>(null);
  const completedRunRef = useRef<string>('');
  const letterBodyRef = useRef<HTMLDivElement>(null);

  const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;

  const { groups, totalGraphemes } = useMemo(
    () => tokenizeIntoWordGroups(config.insideMessage),
    [config.insideMessage]
  );

  const snowFlakes = useMemo<SnowFlakeItem[]>(() => {
    const count = runtime.quality === 'low' ? 14 : 32;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 29 + 5) % 96) + 2,
      sizePx: i % 3 === 0 ? 11 + (i % 4) * 3 : 5 + (i % 5) * 3,
      durationSec: (6.5 + (i % 6) * 1.6) / Math.max(0.5, speedMult),
      delaySec: -((i * 1.35) % 9),
      isCrispFlake: i % 3 === 0,
      swayPx: i % 2 === 0 ? 18 + (i % 4) * 5 : -(18 + (i % 4) * 5),
    }));
  }, [runtime.quality, speedMult]);

  const twinkleStars = useMemo<TwinkleStarItem[]>(() => {
    const count = runtime.quality === 'low' ? 8 : 18;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 37 + 11) % 92) + 4,
      topPct: ((i * 23 + 9) % 74) + 6,
      sizePx: 6 + (i % 3) * 3,
      durationSec: 2.4 + (i % 5) * 0.65,
      delaySec: -((i * 0.7) % 3),
    }));
  }, [runtime.quality]);

  // Cleanup audio and pending timers on unmount
  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // Reset on runId (Replay) or autoOpenCard change
  useEffect(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    drawElapsedRef.current = 0;
    revealElapsedRef.current = 0;
    completedRunRef.current = '';
    setDrawProgress(0);
    setTreeDone(false);
    setRevealedCount(0);
    setTilt({ rx: 0, ry: 0 });
    if (config.autoOpenCard) {
      setCardModalOpen(true);
      setBookOpened(true);
    } else {
      setCardModalOpen(false);
      setBookOpened(false);
    }
  }, [runtime.runId, config.autoOpenCard]);

  // Reset gradual letter reveal when insideMessage changes or book closes
  useEffect(() => {
    if (!cardModalOpen || !bookOpened) {
      revealElapsedRef.current = 0;
      setRevealedCount(0);
    }
  }, [cardModalOpen, bookOpened, config.insideMessage]);

  // Animate magic golden Christmas tree path drawing
  useEffect(() => {
    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (runtime.isPaused) return;

      if (drawElapsedRef.current < config.treeDrawDuration) {
        drawElapsedRef.current = Math.min(
          config.treeDrawDuration,
          drawElapsedRef.current + dt * speedMult
        );
        const p = drawElapsedRef.current / Math.max(0.5, config.treeDrawDuration);
        setDrawProgress(p);

        if (p >= 1) {
          setTreeDone(true);
          if (completedRunRef.current !== runtime.runId) {
            completedRunRef.current = runtime.runId;
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-16' });
          }
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [config.treeDrawDuration, runtime.isPaused, speedMult, runtime.runId, emit]);

  // Gradual character-by-character letter reveal once the 3D card opens
  useEffect(() => {
    if (!cardModalOpen || !bookOpened) return;

    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (runtime.isPaused) return;

      revealElapsedRef.current += dt * speedMult;
      const typingSec = Math.max(0, revealElapsedRef.current - COVER_OPEN_LEAD_SEC);
      const nextCount = Math.min(totalGraphemes, Math.floor(typingSec * CHARS_PER_SEC));

      setRevealedCount((prev) => (nextCount > prev ? nextCount : prev));
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [cardModalOpen, bookOpened, totalGraphemes, runtime.isPaused, speedMult]);

  // Keep scrolling smoothly if a long letter grows beyond the visible box
  useEffect(() => {
    const el = letterBodyRef.current;
    if (!el || revealedCount <= 0 || revealedCount >= totalGraphemes) return;
    if (el.scrollHeight > el.clientHeight) {
      el.scrollTop = el.scrollHeight - el.clientHeight;
    }
  }, [revealedCount, totalGraphemes]);

  const handleToggleMusic = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new HolidayChimePlayer();
    }
    if (musicPlaying) {
      audioRef.current.stop();
      setMusicPlaying(false);
    } else {
      audioRef.current.start();
      setMusicPlaying(true);
    }
  }, [musicPlaying]);

  const handleOpenPostcard = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    revealElapsedRef.current = 0;
    setRevealedCount(0);
    setCardModalOpen(true);
    setBookOpened(false);
    setTilt({ rx: 0, ry: 0 });
    emit({ type: 'interaction', name: 'postcard-open-3d-book', stageId: 'card-16' });

    // Beat to admire the front cover, then swing open the 3D cover smoothly
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      setBookOpened(true);
    }, 850);
  }, [emit]);

  const handleCloseModal = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setCardModalOpen(false);
    setBookOpened(false);
    setRevealedCount(0);
    revealElapsedRef.current = 0;
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const handleRevealAll = useCallback(() => {
    revealElapsedRef.current = COVER_OPEN_LEAD_SEC + totalGraphemes / CHARS_PER_SEC + 1;
    setRevealedCount(totalGraphemes);
  }, [totalGraphemes]);

  const handleReplayLetter = useCallback(() => {
    revealElapsedRef.current = COVER_OPEN_LEAD_SEC;
    setRevealedCount(0);
    if (letterBodyRef.current) {
      letterBodyRef.current.scrollTop = 0;
    }
  }, []);

  // Interactive 3D Card Tilt handlers
  const handleCardPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      dragRef.current = {
        active: true,
        x: e.clientX,
        y: e.clientY,
        rx: tilt.rx,
        ry: tilt.ry,
      };
      setIsDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    [tilt]
  );

  const handleCardPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setTilt({
      ry: Math.max(-35, Math.min(35, dragRef.current.ry + dx * 0.25)),
      rx: Math.max(-22, Math.min(22, dragRef.current.rx - dy * 0.22)),
    });
  }, []);

  const handleCardPointerUp = useCallback(() => {
    dragRef.current.active = false;
    setIsDragging(false);
  }, []);

  const sleighDurationSec = (22 / Math.max(0.4, speedMult)).toFixed(2);
  const isTyping = bookOpened && revealedCount < totalGraphemes;
  const showCustomSubheading =
    config.insideTitle.trim().length > 0 &&
    config.insideTitle.trim().toLowerCase() !== 'merry christmas';

  return (
    <div
      className={`cm16-root ${runtime.isPaused ? 'is-paused' : ''}`}
      style={
        {
          '--cm16-bg-top': config.backgroundColorTop,
          '--cm16-bg-bot': config.backgroundColorBottom,
          '--cm16-paper': config.insidePaperColor,
          '--cm16-ink': config.insideInkColor,
        } as React.CSSProperties
      }
    >
      <div className="cm16-linen-overlay" />
      <div className="cm16-warm-vignette" />

      {/* Ambient Twinkling Background Stars */}
      <div className="cm16-stars-layer" aria-hidden="true">
        {twinkleStars.map((star) => (
          <span
            key={star.id}
            className="cm16-twinkle-star"
            style={{
              left: `${star.leftPct}%`,
              top: `${star.topPct}%`,
              width: `${star.sizePx}px`,
              height: `${star.sizePx}px`,
              animationDuration: `${star.durationSec}s`,
              animationDelay: `${star.delaySec}s`,
            }}
          />
        ))}
      </div>

      {/* Multi-layered Falling Snow & Crisp Snowflakes */}
      {config.enableSnow && (
        <div className="cm16-snow-layer" aria-hidden="true">
          {snowFlakes.map((flake) =>
            flake.isCrispFlake ? (
              <svg
                key={flake.id}
                viewBox="0 0 24 24"
                className="cm16-snow-flake"
                style={
                  {
                    left: `${flake.leftPct}%`,
                    width: `${flake.sizePx}px`,
                    height: `${flake.sizePx}px`,
                    animationDuration: `${flake.durationSec}s`,
                    animationDelay: `${flake.delaySec}s`,
                    '--cm16-sway': `${flake.swayPx}px`,
                  } as React.CSSProperties
                }
              >
                <g stroke="rgba(255, 255, 255, 0.85)" strokeWidth="1.6" strokeLinecap="round">
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="5" y1="5" x2="19" y2="19" />
                  <line x1="5" y1="19" x2="19" y2="5" />
                </g>
              </svg>
            ) : (
              <span
                key={flake.id}
                className="cm16-snow-orb"
                style={
                  {
                    left: `${flake.leftPct}%`,
                    width: `${flake.sizePx}px`,
                    height: `${flake.sizePx}px`,
                    animationDuration: `${flake.durationSec}s`,
                    animationDelay: `${flake.delaySec}s`,
                    '--cm16-sway': `${flake.swayPx}px`,
                  } as React.CSSProperties
                }
              />
            )
          )}
        </div>
      )}

      {/* Top-right Music Chime Button */}
      {config.enableMusicButton && (
        <button
          type="button"
          className={`cm16-music-btn ${musicPlaying ? 'is-playing' : ''}`}
          onClick={handleToggleMusic}
          title={musicPlaying ? 'Tắt nhạc chuông Noel' : 'Bật nhạc chuông Noel'}
          aria-label={musicPlaying ? 'Tắt nhạc' : 'Bật nhạc'}
        >
          {musicPlaying ? <Music size={20} /> : <VolumeX size={20} />}
        </button>
      )}

      {/* Top Hanging White Calligraphy Header */}
      <header className="cm16-top-header">
        <div className="cm16-hanging-threads">
          <span className="cm16-thread" />
          <span className="cm16-thread" />
          <span className="cm16-thread" />
        </div>
        <h1 className="cm16-neon-title">{config.headerText}</h1>
        <HollyGarlandSvg className="cm16-holly-svg" />
      </header>

      {/* Swaying Hanging Ornaments Layer */}
      {config.enableOrnaments && (
        <div className="cm16-ornaments-layer">
          <div
            className="cm16-hang-item"
            style={{ left: '5%', animationDuration: '4.4s', animationDelay: '-0.8s' }}
          >
            <span className="cm16-hang-string" style={{ height: '74px' }} />
            <HangingBaubleSvg tone="gold" style={{ width: '32px' }} />
          </div>

          <div
            className="cm16-hang-item"
            style={{ left: '12%', animationDuration: '3.6s', animationDelay: '-1.5s' }}
          >
            <span className="cm16-hang-string" style={{ height: '112px' }} />
            <HangingStockingSvg style={{ width: '48px' }} />
          </div>

          <div
            className="cm16-hang-item"
            style={{ left: '19%', animationDuration: '4.1s', animationDelay: '-0.4s' }}
          >
            <span className="cm16-hang-string" style={{ height: '192px' }} />
            <HangingSnowmanSvg style={{ width: '46px' }} />
          </div>

          <div
            className="cm16-hang-item"
            style={{ left: '26%', animationDuration: '4.5s', animationDelay: '-2.1s' }}
          >
            <span className="cm16-hang-string" style={{ height: '270px' }} />
            <HangingGiftStockingSvg style={{ width: '48px' }} />
          </div>

          <div
            className="cm16-hang-item"
            style={{ right: '25%', animationDuration: '3.7s', animationDelay: '-1.1s' }}
          >
            <span className="cm16-hang-string" style={{ height: '104px' }} />
            <HangingStockingSvg style={{ width: '44px' }} />
          </div>

          <div
            className="cm16-hang-item"
            style={{ right: '16%', animationDuration: '4.6s', animationDelay: '-2.6s' }}
          >
            <span className="cm16-hang-string" style={{ height: '238px' }} />
            <HangingSnowmanSvg style={{ width: '50px' }} />
          </div>

          <div
            className="cm16-hang-item"
            style={{ right: '10%', animationDuration: '3.9s', animationDelay: '-0.6s' }}
          >
            <span className="cm16-hang-string" style={{ height: '132px' }} />
            <HangingGingerbreadSvg style={{ width: '42px' }} />
          </div>

          <div
            className="cm16-hang-item"
            style={{ right: '4%', animationDuration: '4.3s', animationDelay: '-1.9s' }}
          >
            <span className="cm16-hang-string" style={{ height: '78px' }} />
            <HangingBaubleSvg tone="crimson" style={{ width: '32px' }} />
          </div>
        </div>
      )}

      {/* Slow Left-to-Right Flying Santa Sleigh & Reindeer across upper sky */}
      {config.enableSantaSleigh && (
        <div
          className="cm16-santa-flight"
          style={{
            animationDuration: `${sleighDurationSec}s`,
          }}
        >
          <div className="cm16-santa-bob">
            <SantaSleighSvg className="cm16-santa-svg" />
          </div>
        </div>
      )}

      {/* Center Magic Drawn Golden Christmas Tree + Image 2 Postcard Invitation */}
      <main className="cm16-center-stage">
        <MagicTreeDraw
          goldColor={config.treeGoldColor}
          drawProgress={drawProgress}
          isPaused={runtime.isPaused}
        />

        <div className={`cm16-postcard-cta ${treeDone ? 'is-ready' : ''}`}>
          <p className="cm16-tap-script">{config.tapPromptText}</p>
          <button
            type="button"
            className="cm16-postcard-btn"
            onClick={handleOpenPostcard}
            aria-label="Mở thiệp Giáng Sinh 3D"
          >
            <span className="cm16-postcard-glint cm16-glint-1" aria-hidden="true" />
            <span className="cm16-postcard-glint cm16-glint-2" aria-hidden="true" />
            <div className="cm16-postcard-frame">
              <img
                src={postcardCoverImg}
                alt="Bưu thiếp Giáng Sinh"
                className="cm16-postcard-img"
                draggable={false}
              />
              <span className="cm16-foil-sheen" aria-hidden="true" />
            </div>
          </button>
        </div>
      </main>

      {/* Interactive 3D Flip-Open Greeting Card Modal */}
      {cardModalOpen && (
        <div
          className="cm16-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Thiệp Giáng Sinh 3D"
        >
          <button
            type="button"
            className="cm16-close-btn"
            onClick={handleCloseModal}
            aria-label="Đóng thiệp"
            title="Đóng thiệp"
          >
            <X size={20} strokeWidth={3} />
          </button>

          <div
            className="cm16-book-perspective"
            onPointerDown={handleCardPointerDown}
            onPointerMove={handleCardPointerMove}
            onPointerUp={handleCardPointerUp}
            onPointerCancel={handleCardPointerUp}
          >
            <div className={`cm16-book-float ${!isDragging ? 'is-floating' : ''}`}>
              <div
                className="cm16-book-3d"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateX(${
                    bookOpened ? '68px' : '0px'
                  }) scale(${bookOpened ? 0.88 : 1})`,
                }}
              >
                {/* Inside Right Letter Page (Image 1 Stationery + Gradual Text Reveal) */}
                <div className="cm16-book-inside">
                  <img
                    src={letterPaperImg}
                    alt="Trang giấy thư Giáng Sinh"
                    className="cm16-letter-bg-img"
                    draggable={false}
                  />
                  <div className="cm16-letter-spine-shadow" aria-hidden="true" />

                  <div ref={letterBodyRef} className="cm16-letter-text-zone">
                    {showCustomSubheading && (
                      <h2 className={`cm16-inside-heading ${bookOpened ? 'is-visible' : ''}`}>
                        {config.insideTitle}
                      </h2>
                    )}

                    <p className="cm16-inside-text" aria-label={config.insideMessage}>
                      {groups.map((group) => {
                        if (group.isWhitespace) {
                          return group.chars.map((ch) => (
                            <span
                              key={ch.index}
                              className={`cm16-space ${
                                ch.index < revealedCount ? 'is-settled' : 'is-hidden'
                              }`}
                            >
                              {ch.text === '\n' ? <br /> : ' '}
                            </span>
                          ));
                        }

                        return (
                          <span key={group.wordIndex} className="cm16-word-wrap">
                            {group.chars.map((ch) => {
                              const isRevealed = ch.index < revealedCount;
                              const isFresh =
                                isRevealed &&
                                ch.index >= revealedCount - 4 &&
                                isTyping;
                              const isActiveTip = isTyping && ch.index === revealedCount - 1;

                              const charClass = !isRevealed
                                ? 'is-hidden'
                                : isFresh
                                  ? 'is-fresh-glow'
                                  : 'is-settled';

                              return (
                                <span key={ch.index} className={`cm16-char ${charClass}`}>
                                  {ch.text}
                                  {isActiveTip && (
                                    <span className="cm16-writing-spark" aria-hidden="true" />
                                  )}
                                </span>
                              );
                            })}
                          </span>
                        );
                      })}
                    </p>
                  </div>
                </div>

                {/* Hinged 3D Front Cover (Image 3) + Decorated Inner Left Page */}
                <div className={`cm16-book-cover-leaf ${bookOpened ? 'is-open' : ''}`}>
                  <div className="cm16-cover-front">
                    <img
                      src={cardCoverImg}
                      alt="Bìa thiệp Giáng Sinh"
                      className="cm16-cover-img"
                      draggable={false}
                    />
                    <span className="cm16-cover-sheen" aria-hidden="true" />
                    <span className="cm16-cover-star-glint cm16-cover-glint-1" aria-hidden="true" />
                    <span className="cm16-cover-star-glint cm16-cover-glint-2" aria-hidden="true" />
                    <span className="cm16-cover-star-glint cm16-cover-glint-3" aria-hidden="true" />
                  </div>
                  <div className="cm16-cover-back">
                    <CardInsideLeftSvg className="cm16-cover-svg" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="cm16-modal-controls">
            <button
              type="button"
              className="cm16-pill-btn"
              onClick={() => setBookOpened((prev) => !prev)}
            >
              <BookOpen size={14} />
              {bookOpened ? 'Đóng bìa thiệp' : 'Mở trang trong'}
            </button>

            {bookOpened && isTyping && (
              <button
                type="button"
                className="cm16-pill-btn"
                onClick={handleRevealAll}
              >
                <Sparkles size={14} /> Hiện hết chữ
              </button>
            )}

            {bookOpened && !isTyping && totalGraphemes > 0 && (
              <button
                type="button"
                className="cm16-pill-btn"
                onClick={handleReplayLetter}
              >
                <RotateCcw size={14} /> Hiện chữ lại
              </button>
            )}

            {(tilt.rx !== 0 || tilt.ry !== 0) && (
              <button
                type="button"
                className="cm16-pill-btn"
                onClick={() => setTilt({ rx: 0, ry: 0 })}
              >
                <RotateCcw size={14} /> Góc thẳng
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
