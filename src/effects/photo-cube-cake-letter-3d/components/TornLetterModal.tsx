import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { EffectConfig } from '../config';
import { buildTornPaperClipPath, computeSequentialTypewriter, type Card70Phase } from '../utils/card70Math';

export interface TornLetterModalProps {
  config: EffectConfig;
  phase: Card70Phase;
  isPaused: boolean;
  reducedMotion: boolean;
  speed: number;
  onClose: () => void;
}

export const TornLetterModal: React.FC<TornLetterModalProps> = ({
  config,
  phase,
  isPaused,
  reducedMotion,
  speed,
  onClose,
}) => {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const visible = phase === 'letter' || phase === 'closing';
  const tornClipPath = useMemo(() => buildTornPaperClipPath(config.seed), [config.seed]);

  useEffect(() => {
    if (phase === 'letter') {
      setPhotoIndex(0);
      setElapsedSec(reducedMotion ? 999 : 0);
      lastTimeRef.current = null;
    }
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (phase !== 'letter' || reducedMotion) return;

    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
        return;
      }
      const rawDt = Math.min(0.05, Math.max(0, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;
      if (isPaused) return;
      const mult = typeof speed === 'number' && speed > 0 ? speed : 1.0;
      setElapsedSec((prev) => prev + rawDt * mult);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, isPaused, reducedMotion, speed]);

  const { titleVisible, bodyVisible, finished } = useMemo(
    () =>
      computeSequentialTypewriter(
        config.letterTitle,
        config.letterMessage,
        elapsedSec,
        config.typingSpeed
      ),
    [config.letterTitle, config.letterMessage, elapsedSec, config.typingSpeed]
  );

  if (!visible) return null;

  const photos = config.photos;
  const activePhoto = photos[photoIndex % Math.max(1, photos.length)];

  return (
    <div
      className={`c70-curtain-backdrop ${
        phase === 'closing' ? 'is-closing' : 'is-open'
      }`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="c70-letter-frame"
        style={{ backgroundColor: config.letterFrameColor }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="c70-letter-close"
          aria-label="Đóng lá thư"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <X size={16} strokeWidth={2.5} />
        </button>

        <div
          className="c70-letter-parchment"
          style={{
            backgroundColor: config.letterPaperColor,
            clipPath: tornClipPath,
            WebkitClipPath: tornClipPath,
          }}
        >
          <h2 className="c70-letter-heading">{titleVisible}</h2>

          <div className="c70-letter-body-grid">
            {activePhoto && (
              <div
                className="c70-letter-photo-box"
                title="Nhấn để xem ảnh tiếp theo"
                onClick={() => setPhotoIndex((i) => (i + 1) % photos.length)}
              >
                <img
                  className="c70-letter-photo-img"
                  src={activePhoto.url}
                  alt={`Kỷ niệm ${(photoIndex % photos.length) + 1}`}
                />
                <span className="c70-letter-photo-badge">
                  {(photoIndex % photos.length) + 1}/{photos.length}
                </span>
              </div>
            )}

            <p className="c70-letter-message">
              {bodyVisible}
              {!finished && phase === 'letter' && (
                <span className="c70-typing-caret" aria-hidden="true" />
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
