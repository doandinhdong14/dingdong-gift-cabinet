import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ArrowRight, MailOpen, RotateCcw, TreePine, Globe } from 'lucide-react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardQuality, CardRuntime } from './runtime';
import { Card13Stage } from './stages/card-13/Card13Stage';
import { Card15Stage } from './stages/card-15/Card15Stage';
import { Card25Stage } from './stages/card-25/Card25Stage';
import './greetingCard.css';

export type GreetingCardStageId = 'card-13' | 'card-15' | 'card-25';

export interface GreetingCardStageMeta {
  id: GreetingCardStageId;
  sourceCard: string;
  label: string;
  title: string;
}

export const CHRISTMAS_TRIO_STAGES: GreetingCardStageMeta[] = [
  { id: 'card-13', sourceCard: '13', label: '1. Cây thông 3D', title: 'Cây thông ASCII 3D' },
  { id: 'card-15', sourceCard: '15', label: '2. Bức thư sáp đỏ', title: 'Bức thư Scrapbook' },
  { id: 'card-25', sourceCard: '25', label: '3. Vũ trụ tuyết', title: 'Vũ trụ Giáng Sinh 3D' },
];

export interface GreetingCardProps {
  /** Unified config — editing headline, letter, wishes, photos or theme once updates the corresponding Cards */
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
  initialStage = 'card-13',
  activeStage: controlledStage,
  onStageChange,
  onEvent,
  runtimeOverrides,
  className = '',
  style,
}) => {
  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(initialStage);
  const targetStage = controlledStage ?? internalStage;

  const [renderedStage, setRenderedStage] = useState<GreetingCardStageId>(targetStage);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [treeCompleted, setTreeCompleted] = useState<boolean>(false);
  const [letterOpened, setLetterOpened] = useState<boolean>(false);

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

  const mergedConfig = useMemo<UnifiedCardConfig>(() => {
    const raw = { ...defaults, ...config };
    const parsed = configCodec.parse(raw);
    return parsed.success ? parsed.data : defaults;
  }, [config]);

  const synced = useMemo(() => resolveSynchronizedCards(mergedConfig), [mergedConfig]);

  const effectiveRunId = runtimeOverrides?.runId || internalRunId;

  useEffect(() => {
    setTreeCompleted(false);
    setLetterOpened(Boolean(mergedConfig.letterAutoOpened));
  }, [effectiveRunId, mergedConfig.letterAutoOpened]);

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: 'christmas-trio-01',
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
    goToStage('card-13');
  }, [goToStage]);

  const handleStageEvent = useCallback(
    (ev: CardEvent) => {
      if (ev.type === 'complete' && ev.stageId === 'card-13') {
        setTreeCompleted(true);
      }
      onEvent?.(ev);
    },
    [onEvent]
  );

  return (
    <div className={`ct01-shell ${className}`} style={style} data-stage={renderedStage}>
      <div className="ct01-stage-layer">
        {renderedStage === 'card-13' && (
          <Card13Stage config={synced.card13} runtime={runtime} emit={handleStageEvent} />
        )}

        {renderedStage === 'card-15' && (
          <Card15Stage
            config={synced.card15}
            runtime={runtime}
            emit={handleStageEvent}
            onOpenedChange={setLetterOpened}
          />
        )}

        {renderedStage === 'card-25' && (
          <Card25Stage config={synced.card25} runtime={runtime} emit={handleStageEvent} />
        )}
      </div>

      <div
        className={`ct01-transition-curtain ${isTransitioning ? 'is-active' : ''}`}
        aria-hidden="true"
      />

      <div className="ct01-hud-overlay">
        <div className="ct01-bottom-dock">
          {renderedStage === 'card-13' && (
            <button
              type="button"
              className={`ct01-cta-pill ${treeCompleted ? 'is-highlighted' : ''}`}
              onClick={() => goToStage('card-15')}
            >
              <MailOpen size={14} />
              <span>Mở phong thư bí mật</span>
              <ArrowRight size={14} />
            </button>
          )}

          {renderedStage === 'card-15' && letterOpened && (
            <button
              type="button"
              className="ct01-cta-pill is-highlighted"
              onClick={() => goToStage('card-25')}
            >
              <Globe size={14} />
              <span>Bước vào Vũ trụ Giáng Sinh</span>
              <ArrowRight size={14} />
            </button>
          )}

          {renderedStage === 'card-25' && (
            <button
              type="button"
              className="ct01-cta-pill"
              onClick={handleReplayAll}
              title="Xem lại toàn bộ thiệp từ Màn 1"
            >
              <RotateCcw size={13} />
              <span>Xem lại từ Màn 1</span>
            </button>
          )}

          {mergedConfig.showStageNavigation && (
            <nav className="ct01-hud-bar" aria-label="Chuyển màn trong thiệp">
              {CHRISTMAS_TRIO_STAGES.map((stage) => {
                const isActive = targetStage === stage.id;
                const Icon =
                  stage.id === 'card-13'
                    ? TreePine
                    : stage.id === 'card-15'
                    ? MailOpen
                    : Globe;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`ct01-stage-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => goToStage(stage.id)}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <Icon size={13} />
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
