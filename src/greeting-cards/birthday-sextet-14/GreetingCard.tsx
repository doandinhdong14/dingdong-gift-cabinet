import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ArrowRight, RotateCcw, Flower2, Mail, Cake, Sparkles, Orbit, Heart } from 'lucide-react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type GreetingCardStageId,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardQuality, CardRuntime } from './runtime';
import { Card3Stage } from './stages/card-3/Card3Stage';
import { Card41Stage } from './stages/card-41/Card41Stage';
import { Card60Stage } from './stages/card-60/Card60Stage';
import { Card36Stage } from './stages/card-36/Card36Stage';
import { Card2Stage } from './stages/card-2/Card2Stage';
import { Card12Stage } from './stages/card-12/Card12Stage';
import './greetingCard.css';

export type { GreetingCardStageId };

export interface GreetingCardStageMeta {
  id: GreetingCardStageId;
  sourceCard: string;
  label: string;
  title: string;
}

export const CARD_STAGES: GreetingCardStageMeta[] = [
  { id: 'card-3', sourceCard: '3', label: '1. Hoa hồng', title: 'Bông Hồng 3D Mở Quà (Card 3)' },
  { id: 'card-41', sourceCard: '41', label: '2. Thiệp thư', title: 'Thiệp Thư Hồng Phấn Vàng Kim (Card 41)' },
  { id: 'card-60', sourceCard: '60', label: '3. Bánh Tulip 3D', title: 'Bánh Kem Hoa Tulip 3D (Card 60)' },
  { id: 'card-36', sourceCard: '36', label: '4. Điều ước', title: 'Điều Ước Sao Chổi & Pháo Hoa (Card 36)' },
  { id: 'card-2', sourceCard: '2', label: '5. Vũ trụ 3D', title: 'Vũ Trụ Lời Chúc & Ảnh 3D (Card 2)' },
  { id: 'card-12', sourceCard: '12', label: '6. Trái tim 3D', title: 'Trái Tim Chữ Bay Sinh Nhật (Card 12)' },
];

export interface GreetingCardProps {
  config?: Partial<UnifiedCardConfig>;
  initialStage?: GreetingCardStageId;
  activeStage?: GreetingCardStageId;
  onStageChange?: (stageId: GreetingCardStageId) => void;
  onEvent?: (event: CardEvent) => void;
  runtimeOverrides?: {
    runId?: string;
    isPaused?: boolean;
    speed?: number;
    quality?: CardQuality;
  };
  className?: string;
  style?: React.CSSProperties;
}

export const GreetingCard: React.FC<GreetingCardProps> = ({
  config,
  initialStage,
  activeStage: controlledStage,
  onStageChange,
  onEvent,
  runtimeOverrides,
  className = '',
  style,
}) => {
  const mergedConfig = useMemo<UnifiedCardConfig>(() => {
    const raw = { ...defaults, ...config };
    const parsed = configCodec.parse(raw);
    return parsed.success ? parsed.data : defaults;
  }, [config]);

  const defaultStage = initialStage ?? mergedConfig.initialStage ?? 'card-3';
  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(defaultStage);
  const targetStage = controlledStage ?? internalStage;

  const [renderedStage, setRenderedStage] = useState<GreetingCardStageId>(targetStage);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  const [internalRunId, setInternalRunId] = useState<string>(
    () => `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  );
  const [isVisible, setIsVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const transitionTimerRef = useRef<number | null>(null);
  const fadeInTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onVis = () => setIsVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    let mq: MediaQueryList | null = null;
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onMotion);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      mq?.removeEventListener('change', onMotion);
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
      if (fadeInTimerRef.current !== null) window.clearTimeout(fadeInTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (targetStage === renderedStage) return;

    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    if (fadeInTimerRef.current !== null) window.clearTimeout(fadeInTimerRef.current);

    setIsTransitioning(true);

    transitionTimerRef.current = window.setTimeout(() => {
      setRenderedStage(targetStage);
      fadeInTimerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 36);
    }, 220);
  }, [targetStage, renderedStage]);

  const synced = useMemo(() => resolveSynchronizedCards(mergedConfig), [mergedConfig]);
  const effectiveRunId = runtimeOverrides?.runId || internalRunId;

  useEffect(() => {
    setCompletedMap({});
  }, [effectiveRunId]);

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: 'birthday-sextet-14',
      runId: effectiveRunId,
      quality: runtimeOverrides?.quality || 'high',
      reducedMotion,
      isPaused: Boolean(runtimeOverrides?.isPaused),
      isVisible,
      speed: runtimeOverrides?.speed ?? 1.0,
    }),
    [effectiveRunId, runtimeOverrides, reducedMotion, isVisible]
  );

  const goToStage = useCallback(
    (nextStage: GreetingCardStageId) => {
      if (controlledStage === undefined) {
        setInternalStage(nextStage);
      }
      onStageChange?.(nextStage);
    },
    [controlledStage, onStageChange]
  );

  const handleReplayAll = useCallback(() => {
    setInternalRunId(`run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    goToStage('card-3');
  }, [goToStage]);

  const handleStageEvent = useCallback(
    (ev: CardEvent) => {
      if (ev.type === 'complete' && ev.stageId) {
        setCompletedMap((prev) => ({ ...prev, [ev.stageId!]: true }));
      }
      onEvent?.(ev);
    },
    [onEvent]
  );

  return (
    <div className={`bs14-shell ${className}`} style={style} data-stage={renderedStage}>
      <div className="bs14-stage-layer">
        {renderedStage === 'card-3' && (
          <Card3Stage config={synced.card3} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-41' && (
          <Card41Stage config={synced.card41} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-60' && (
          <Card60Stage config={synced.card60} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-36' && (
          <Card36Stage config={synced.card36} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-2' && (
          <Card2Stage config={synced.card2} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-12' && (
          <Card12Stage config={synced.card12} runtime={runtime} emit={handleStageEvent} />
        )}
      </div>

      <div
        className={`bs14-transition-curtain ${isTransitioning ? 'is-active' : ''}`}
        aria-hidden="true"
      />

      <div className="bs14-hud-overlay">
        <div className="bs14-bottom-dock">
          {renderedStage === 'card-3' && (
            <button
              type="button"
              className={`bs14-cta-pill ${completedMap['card-3'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-41')}
            >
              <Mail size={14} />
              <span>Mở Thiệp Chúc Mừng (Card 41)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-41' && (
            <button
              type="button"
              className={`bs14-cta-pill ${completedMap['card-41'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-60')}
            >
              <Cake size={14} />
              <span>Đến Bánh Sinh Nhật (Card 60)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-60' && (
            <button
              type="button"
              className={`bs14-cta-pill ${completedMap['card-60'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-36')}
            >
              <Sparkles size={14} />
              <span>Chọn Điều Ước Sao Chổi (Card 36)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-36' && (
            <button
              type="button"
              className={`bs14-cta-pill ${completedMap['card-36'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-2')}
            >
              <Orbit size={14} />
              <span>Vào Vũ Trụ Kỷ Niệm (Card 2)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-2' && (
            <button
              type="button"
              className={`bs14-cta-pill ${completedMap['card-2'] ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-12')}
            >
              <Heart size={14} />
              <span>Xem Trái Tim Kết Thúc (Card 12)</span>
              <ArrowRight size={14} />
            </button>
          )}
          {renderedStage === 'card-12' && (
            <button
              type="button"
              className="bs14-cta-pill"
              onClick={handleReplayAll}
              title="Xem lại toàn bộ thiệp từ Màn 1"
            >
              <RotateCcw size={13} />
              <span>Xem lại từ Màn 1</span>
            </button>
          )}

          {mergedConfig.showStageNavigation && (
            <nav className="bs14-hud-bar" aria-label="Chuyển màn trong thiệp">
              {CARD_STAGES.map((stage) => {
                const isActive = targetStage === stage.id;
                const Icon =
                  stage.id === 'card-3' ? Flower2 :
                  stage.id === 'card-41' ? Mail :
                  stage.id === 'card-60' ? Cake :
                  stage.id === 'card-36' ? Sparkles :
                  stage.id === 'card-2' ? Orbit :
                  stage.id === 'card-12' ? Heart :
                  RotateCcw;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`bs14-stage-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => goToStage(stage.id)}
                    title={stage.title}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <Icon size={12} />
                    <span>{stage.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};

export default GreetingCard;
