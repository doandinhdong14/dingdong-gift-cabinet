import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Music, VolumeX, X, BookOpen, RotateCcw } from 'lucide-react';
import type { EffectProps } from '../../effect-sdk';
import type { EffectConfig } from './config';
import { HolidayChimePlayer } from './utils/holidayAudio';
import { MagicTreeDraw } from './components/MagicTreeDraw';
import {
  HangingStockingSvg,
  HangingGiftStockingSvg,
  HangingSnowmanSvg,
  HangingGingerbreadSvg,
  SantaSleighSvg,
  MiniPostcardSvg,
  CardCoverSnowGlobeSvg,
} from './components/HolidayArtworks';
import './christmasMagic.css';

interface SnowOrb {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
}

export const Overlay: React.FC<EffectProps<EffectConfig>> = ({
  config,
  runtime,
  emit,
}) => {
  const [drawProgress, setDrawProgress] = useState<number>(0);
  const [treeDone, setTreeDone] = useState<boolean>(false);
  const [cardModalOpen, setCardModalOpen] = useState<boolean>(config.autoOpenCard);
  const [bookOpened, setBookOpened] = useState<boolean>(config.autoOpenCard);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);

  // Interactive 3D tilt state for the opened card modal
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; rx: number; ry: number }>({
    active: false,
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
  });

  const audioRef = useRef<HolidayChimePlayer | null>(null);
  const drawElapsedRef = useRef<number>(0);
  const completedRunRef = useRef<string>('');

  const snowOrbs = useMemo<SnowOrb[]>(() => {
    const count = runtime.quality === 'low' ? 12 : 24;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      leftPct: ((i * 29 + 7) % 96) + 2,
      sizePx: 6 + (i % 5) * 4,
      durationSec: 5.5 + (i % 6) * 1.4,
      delaySec: -((i * 1.1) % 7),
    }));
  }, [runtime.quality]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // Reset on runId (Replay) or autoOpenCard change
  useEffect(() => {
    drawElapsedRef.current = 0;
    completedRunRef.current = '';
    setDrawProgress(0);
    setTreeDone(false);
    setTilt({ rx: 0, ry: 0 });
    if (config.autoOpenCard) {
      setCardModalOpen(true);
      setBookOpened(true);
    } else {
      setCardModalOpen(false);
      setBookOpened(false);
    }
  }, [runtime.runId, config.autoOpenCard]);

  // Animate magic golden Christmas tree path drawing
  useEffect(() => {
    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (runtime.isPaused) return;
      const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;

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
            emit({ type: 'complete', runId: runtime.runId });
          }
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [config.treeDrawDuration, runtime.isPaused, runtime.speed, runtime.runId, emit]);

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
    setCardModalOpen(true);
    setBookOpened(false);
    setTilt({ rx: 0, ry: 0 });
    emit({ type: 'interaction', name: 'postcard-open-3d-book' });

    // Beat to admire the Snow Globe cover, then swing open the 3D cover smoothly
    window.setTimeout(() => {
      setBookOpened(true);
    }, 850);
  }, [emit]);

  const handleCloseModal = useCallback(() => {
    setCardModalOpen(false);
    setBookOpened(false);
    setTilt({ rx: 0, ry: 0 });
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
  }, []);

  return (
    <div
      className="cm16-root"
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

      {/* Falling Snow Bokeh */}
      {config.enableSnow && (
        <div className="cm16-snow-layer">
          {snowOrbs.map((orb) => (
            <span
              key={orb.id}
              className="cm16-snow-orb"
              style={{
                left: `${orb.leftPct}%`,
                width: `${orb.sizePx}px`,
                height: `${orb.sizePx}px`,
                animationDuration: `${orb.durationSec}s`,
                animationDelay: `${orb.delaySec}s`,
                animationPlayState: runtime.isPaused ? 'paused' : 'running',
              }}
            />
          ))}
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

      {/* Top Hanging Neon Calligraphy */}
      <header className="cm16-top-header">
        <div className="cm16-hanging-threads">
          <span className="cm16-thread" />
          <span className="cm16-thread" />
          <span className="cm16-thread" />
        </div>
        <h1 className="cm16-neon-title">{config.headerText}</h1>
        <div className="cm16-holly-accent" aria-hidden="true">
          🌿🍒🌿
        </div>
      </header>

      {/* Swaying Hanging Ornaments Layer */}
      {config.enableOrnaments && (
        <div className="cm16-ornaments-layer">
          <div className="cm16-hang-item" style={{ left: '12%', animationDuration: '3.2s' }}>
            <span className="cm16-hang-string" style={{ height: '108px' }} />
            <HangingStockingSvg style={{ width: '44px' }} />
          </div>

          <div className="cm16-hang-item" style={{ left: '18%', animationDuration: '3.8s' }}>
            <span className="cm16-hang-string" style={{ height: '192px' }} />
            <HangingSnowmanSvg style={{ width: '42px' }} />
          </div>

          <div className="cm16-hang-item" style={{ left: '24%', animationDuration: '4.1s' }}>
            <span className="cm16-hang-string" style={{ height: '275px' }} />
            <HangingGiftStockingSvg style={{ width: '46px' }} />
          </div>

          <div className="cm16-hang-item" style={{ right: '11%', animationDuration: '3.5s' }}>
            <span className="cm16-hang-string" style={{ height: '132px' }} />
            <HangingGingerbreadSvg style={{ width: '38px' }} />
          </div>

          <div className="cm16-hang-item" style={{ right: '25%', animationDuration: '3.1s' }}>
            <span className="cm16-hang-string" style={{ height: '104px' }} />
            <HangingStockingSvg style={{ width: '42px' }} />
          </div>

          <div className="cm16-hang-item" style={{ right: '16%', animationDuration: '4.3s' }}>
            <span className="cm16-hang-string" style={{ height: '245px' }} />
            <HangingSnowmanSvg style={{ width: '50px' }} />
          </div>
        </div>
      )}

      {/* Flying Santa Sleigh & Reindeer across upper sky */}
      {config.enableSantaSleigh && (
        <div
          className="cm16-santa-flight"
          style={{ animationPlayState: runtime.isPaused ? 'paused' : 'running' }}
        >
          <SantaSleighSvg />
        </div>
      )}

      {/* Center Magic Drawn Golden Christmas Tree + Postcard Invitation */}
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
            <MiniPostcardSvg className="cm16-postcard-svg" />
          </button>
        </div>
      </main>

      {/* Interactive 3D Flip-Open Greeting Card Modal */}
      {cardModalOpen && (
        <div className="cm16-modal-backdrop" role="dialog" aria-modal="true" aria-label="Thiệp Giáng Sinh 3D">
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
            <div
              className="cm16-book-3d"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateX(${
                  bookOpened ? '54px' : '0px'
                }) scale(${bookOpened ? 0.9 : 1})`,
              }}
            >
              {/* Inside Cream Letter Page */}
              <div className="cm16-book-inside">
                <h2 className="cm16-inside-heading">{config.insideTitle}</h2>
                <p className="cm16-inside-text">{config.insideMessage}</p>
              </div>

              {/* Hinged 3D Front Cover */}
              <div className={`cm16-book-cover-leaf ${bookOpened ? 'is-open' : ''}`}>
                <div className="cm16-cover-front">
                  <CardCoverSnowGlobeSvg
                    coverColor={config.cardCoverColor}
                    title={config.cardCoverTitle}
                    quote={config.cardCoverQuote}
                    className="cm16-cover-svg"
                  />
                </div>
                <div className="cm16-cover-back" />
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
