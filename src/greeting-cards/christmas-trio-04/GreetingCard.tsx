import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { TreePine, BookOpen, Sparkles } from 'lucide-react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type GreetingCardStageId,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardRuntime } from './runtime';
import { Card14Stage } from './stages/card-14/Card14Stage';
import { Card22Stage } from './stages/card-22/Card22Stage';
import { Card25Stage } from './stages/card-25/Card25Stage';
import './greetingCard.css';

export interface GreetingCardStageInfo {
  id: GreetingCardStageId;
  sourceCard: '14' | '22' | '25';
  label: string;
  title: string;
}

export const STAGES: GreetingCardStageInfo[] = [
  { id: 'card-14', sourceCard: '14', label: 'Cây LED 3D', title: 'Cây Thông LED Ma Trận 3D (Card 14)' },
  { id: 'card-22', sourceCard: '22', label: 'Thiệp Sách Mở', title: 'Bưu Thiếp Bắc Cực Cây Thông Sách (Card 22)' },
  { id: 'card-25', sourceCard: '25', label: 'Vũ Trụ Kỷ Niệm', title: 'Vũ Trụ Giáng Sinh & Ảnh 3D (Card 25)' },
];

export interface GreetingCardProps {
  config?: Partial<UnifiedCardConfig>;
  runtime?: Partial<CardRuntime>;
  activeStage?: GreetingCardStageId;
  onStageChange?: (stageId: GreetingCardStageId) => void;
  onEvent?: (event: CardEvent) => void;
  className?: string;
}

export const GreetingCard: React.FC<GreetingCardProps> = ({
  config: configOverride,
  runtime: runtimeOverride,
  activeStage: controlledStage,
  onStageChange,
  onEvent,
  className,
}) => {
  const mergedConfig = useMemo<UnifiedCardConfig>(() => {
    const candidate = { ...defaults, ...(configOverride ?? {}) };
    const parsed = configCodec.parse(candidate);
    return parsed.success ? parsed.data : defaults;
  }, [configOverride]);

  const synced = useMemo(() => resolveSynchronizedCards(mergedConfig), [mergedConfig]);

  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(mergedConfig.initialStage);
  const [renderedStage, setRenderedStage] = useState<GreetingCardStageId>(
    controlledStage ?? mergedConfig.initialStage
  );
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [card22Opened, setCard22Opened] = useState<boolean>(mergedConfig.autoStartCard22Opened);
  const transitionTimerRef = useRef<number | null>(null);

  const currentStage = controlledStage ?? internalStage;

  useEffect(() => {
    setInternalStage(mergedConfig.initialStage);
  }, [mergedConfig.initialStage]);

  useEffect(() => {
    if (currentStage === renderedStage) return;

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    setIsTransitioning(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setRenderedStage(currentStage);
      setIsTransitioning(false);
      transitionTimerRef.current = null;
    }, 220);

    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [currentStage, renderedStage]);

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: runtimeOverride?.instanceId ?? 'christmas-trio-04',
      runId: runtimeOverride?.runId ?? '1',
      quality: runtimeOverride?.quality ?? 'high',
      reducedMotion: runtimeOverride?.reducedMotion ?? false,
      isPaused: runtimeOverride?.isPaused ?? false,
      isVisible: runtimeOverride?.isVisible ?? true,
      speed: runtimeOverride?.speed ?? 1,
    }),
    [runtimeOverride]
  );

  const emitEvent = useCallback(
    (event: CardEvent) => {
      onEvent?.(event);
    },
    [onEvent]
  );

  const goToStage = useCallback(
    (next: GreetingCardStageId) => {
      if (next === currentStage) return;
      if (controlledStage === undefined) {
        setInternalStage(next);
      }
      onStageChange?.(next);
      emitEvent({ type: 'interaction', name: `switch-stage-${next}`, stageId: next });
    },
    [currentStage, controlledStage, onStageChange, emitEvent]
  );

  return (
    <div className={`ct04-shell ${className ?? ''}`.trim()} data-active-stage={renderedStage}>
      <div className="ct04-stage-layer">
        {renderedStage === 'card-14' && (
          <Card14Stage config={synced.card14} runtime={runtime} emit={emitEvent} />
        )}
        {renderedStage === 'card-22' && (
          <Card22Stage
            config={synced.card22}
            runtime={runtime}
            emit={emitEvent}
            onOpenedChange={setCard22Opened}
          />
        )}
        {renderedStage === 'card-25' && (
          <Card25Stage config={synced.card25} runtime={runtime} emit={emitEvent} />
        )}
      </div>

      <div className={`ct04-transition-curtain ${isTransitioning ? 'is-active' : ''}`} />

      <div className="ct04-hud-overlay">
        <div className="ct04-bottom-dock">
          {renderedStage === 'card-14' && (
            <button
              type="button"
              className="ct04-cta-pill"
              onClick={() => goToStage('card-22')}
            >
              <BookOpen size={14} /> Mở bưu thiếp cây thông sách (Card 22)
            </button>
          )}

          {renderedStage === 'card-22' && card22Opened && (
            <button
              type="button"
              className="ct04-cta-pill is-highlighted"
              onClick={() => goToStage('card-25')}
            >
              <Sparkles size={14} /> Bay vào Vũ trụ Kỷ niệm 3D (Card 25)
            </button>
          )}

          {renderedStage === 'card-22' && !card22Opened && (
            <button
              type="button"
              className="ct04-cta-pill"
              onClick={() => goToStage('card-25')}
            >
              <Sparkles size={14} /> Khám phá Vũ trụ Kỷ niệm (Card 25)
            </button>
          )}

          {renderedStage === 'card-25' && (
            <button
              type="button"
              className="ct04-cta-pill"
              onClick={() => goToStage('card-14')}
            >
              <TreePine size={14} /> Xem lại từ Cây LED 3D (Card 14)
            </button>
          )}

          {mergedConfig.showStageNav && (
            <nav className="ct04-hud-bar" aria-label="Chuyển giữa các Card trong thiệp">
              {STAGES.map((stage) => {
                const isActive = stage.id === currentStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`ct04-stage-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => goToStage(stage.id)}
                    title={stage.title}
                  >
                    {stage.id === 'card-14' && <TreePine size={13} />}
                    {stage.id === 'card-22' && <BookOpen size={13} />}
                    {stage.id === 'card-25' && <Sparkles size={13} />}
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
