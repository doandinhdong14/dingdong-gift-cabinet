import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Sliders,
  Bookmark,
  Package,
  Copy,
  Check,
  Download,
  Monitor,
  Smartphone,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { loadGreetingCardDefinition } from '../card-host/catalog';
import type { GreetingCardDefinition, GreetingCardPreset } from '../card-host/types';
import { UnifiedPhotoManager } from '../card-host/UnifiedPhotoManager';
import { AutoControls } from '../effect-host/AutoControls';
import {
  loadCustomPresets,
  saveCustomPreset,
  deleteCustomPreset,
} from '../effect-host/PresetRepository';
import type { EffectControls, Preset } from '../effect-sdk/types';

export interface GreetingCardStudioPageProps {
  cardId: string;
  onBackToList: () => void;
}

function buildGeneratedCardDataTs(
  config: Record<string, unknown>,
  options: { hasPhotoCards: boolean }
): string {
  const safeStr = (val: unknown, fallback = ''): string =>
    JSON.stringify(typeof val === 'string' ? val : fallback);
  const safePhotos = Array.isArray(config.photos)
    ? config.photos.filter((u): u is string => typeof u === 'string')
    : [];

  const optionalLines: string[] = [];
  if (typeof config.greetingTitle === 'string') {
    optionalLines.push(`  greetingTitle: ${safeStr(config.greetingTitle, '')},`);
  }
  if (typeof config.recipientName === 'string') {
    optionalLines.push(`  recipientName: ${safeStr(config.recipientName, '')},`);
  }
  if (typeof config.senderName === 'string') {
    optionalLines.push(`  senderName: ${safeStr(config.senderName, '')},`);
  }
  if (typeof config.age === 'number') {
    optionalLines.push(`  age: ${config.age},`);
  }
  if (typeof config.floatingWishes === 'string') {
    optionalLines.push(`  floatingWishes: ${safeStr(config.floatingWishes, '')},`);
  }
  if (options.hasPhotoCards) {
    optionalLines.push(`  photos: ${JSON.stringify(safePhotos, null, 2)},`);
  }
  if (typeof config.soundEnabled === 'boolean') {
    optionalLines.push(`  soundEnabled: ${config.soundEnabled},`);
  }

  return `/**
 * File cấu hình DUY NHẤT của Thiệp — Chỉnh 1 lần, đồng bộ toàn bộ các Card!
 * Copy đè file này vào thư mục thiệp đã mang sang project mới.
 */
export const cardData = {
  headline: ${safeStr(config.headline, 'MERRY CHRISTMAS')},
  subtitle: ${safeStr(config.subtitle, 'A WINTER NIGHT, WRITTEN IN LIGHT')},
  letterMessage: ${safeStr(config.letterMessage, '')},
${optionalLines.join('\n')}
  holdHintText: ${safeStr(config.holdHintText, 'Giữ vào con dấu để mở thư')},
  theme: ${safeStr(config.theme, 'classic-holiday')},
  accentColor: ${safeStr(config.accentColor, '#ff2e4c')},
  glowColor: ${safeStr(config.glowColor, '#4cc9ff')},
  snowEnabled: ${Boolean(config.snowEnabled ?? true)},
};
`;
}

export const GreetingCardStudioPage: React.FC<GreetingCardStudioPageProps> = ({
  cardId,
  onBackToList,
}) => {
  const [definition, setDefinition] = useState<GreetingCardDefinition | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    loadGreetingCardDefinition(cardId)
      .then((def) => {
        if (cancelled) return;
        if (!def) {
          setError(`Không tìm thấy thiệp "${cardId}".`);
        } else {
          setDefinition(def);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        setError(`Lỗi tải thiệp: ${msg}`);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cardId]);

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
        <p>Đang tải xưởng Thiệp "{cardId}"...</p>
      </div>
    );
  }

  if (error || !definition) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h3 style={{ color: '#ef4444' }}>Không thể mở Thiệp</h3>
        <p style={{ color: '#64748b' }}>{error || 'Thiệp không tồn tại'}</p>
        <button type="button" className="btn-primary-action" onClick={onBackToList}>
          Quay lại Kho Thiệp
        </button>
      </div>
    );
  }

  return (
    <GreetingCardStudioInner
      cardId={cardId}
      definition={definition}
      onBackToList={onBackToList}
    />
  );
};

interface GreetingCardStudioInnerProps {
  cardId: string;
  definition: GreetingCardDefinition;
  onBackToList: () => void;
}

const GreetingCardStudioInner: React.FC<GreetingCardStudioInnerProps> = ({
  cardId,
  definition,
  onBackToList,
}) => {
  const [config, setConfig] = useState<Record<string, unknown>>(() => ({
    ...definition.defaults,
  }));
  const [activeStage, setActiveStage] = useState<string>(
    definition.stages[0]?.id || 'card-13'
  );
  const [activeTab, setActiveTab] = useState<'sync' | 'presets' | 'export'>('sync');

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.0);
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('high');
  const [runId, setRunId] = useState<string>(() => `run_${Date.now()}`);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const [customPresets, setCustomPresets] = useState<Preset<Record<string, unknown>>[]>(() =>
    loadCustomPresets(`greeting_card_${cardId}`)
  );
  const [newPresetName, setNewPresetName] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const stageShellRef = useRef<HTMLDivElement>(null);
  const usedNativeFsRef = useRef<boolean>(false);

  const toggleFullscreen = useCallback(async () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    const el = stageShellRef.current;
    try {
      if (next && el && el.requestFullscreen && !document.fullscreenElement) {
        await el.requestFullscreen();
        usedNativeFsRef.current = true;
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen();
        usedNativeFsRef.current = false;
      }
    } catch {
      usedNativeFsRef.current = false;
    }
    setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
  }, [isFullscreen]);

  useEffect(() => {
    const handleFsChange = () => {
      if (document.fullscreenElement) {
        usedNativeFsRef.current = true;
        setIsFullscreen(true);
      } else if (usedNativeFsRef.current) {
        usedNativeFsRef.current = false;
        setIsFullscreen(false);
      }
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const handleReplay = useCallback(() => {
    setIsPaused(false);
    setRunId(`run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  }, []);

  const handleConfigChange = useCallback(
    (nextConfig: Record<string, unknown>) => {
      // When theme changes, harmonize accentColor & glowColor if a matching preset defines them
      if (nextConfig.theme !== config.theme) {
        const matchingPreset = definition.presets.find(
          (p) => p.config?.theme === nextConfig.theme
        );
        if (matchingPreset) {
          setConfig({
            ...nextConfig,
            accentColor: matchingPreset.config.accentColor ?? nextConfig.accentColor,
            glowColor: matchingPreset.config.glowColor ?? nextConfig.glowColor,
          });
          return;
        }
      }
      setConfig(nextConfig);
    },
    [config.theme, definition.presets]
  );

  const handleApplyPreset = (preset: GreetingCardPreset) => {
    setConfig({
      ...preset.config,
      // Keep user's inserted photos & personalized text unless preset only tweaks look,
      // wait: applying a theme preset should keep the user's uploaded photos!
      photos: Array.isArray(config.photos) && config.photos.length > 0
        ? config.photos
        : preset.config.photos,
    });
  };

  const handleSavePreset = () => {
    if (!newPresetName.trim()) return;
    const item: Preset<Record<string, unknown>> = {
      id: `custom_${Date.now()}`,
      name: newPresetName.trim(),
      config: JSON.parse(JSON.stringify(config)) as Record<string, unknown>,
    };
    saveCustomPreset(`greeting_card_${cardId}`, item);
    setCustomPresets(loadCustomPresets(`greeting_card_${cardId}`));
    setNewPresetName('');
  };

  const handleDeletePreset = (presetId: string) => {
    deleteCustomPreset(`greeting_card_${cardId}`, presetId);
    setCustomPresets(loadCustomPresets(`greeting_card_${cardId}`));
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentPhotos = useMemo<string[]>(() => {
    return Array.isArray(config.photos)
      ? config.photos.filter((u): u is string => typeof u === 'string')
      : [];
  }, [config.photos]);

  const hasPhotoCards = (definition?.manifest.photoCards?.length ?? 0) > 0;

  const generatedCardDataTs = useMemo(
    () => buildGeneratedCardDataTs(config, { hasPhotoCards }),
    [config, hasPhotoCards]
  );

  const tsxUsageSnippet = useMemo(() => {
    const snippetConfig: Record<string, unknown> = {
      headline: config.headline,
      subtitle: config.subtitle,
      ...(typeof config.greetingTitle === 'string' ? { greetingTitle: config.greetingTitle } : {}),
      ...(typeof config.recipientName === 'string' ? { recipientName: config.recipientName } : {}),
      ...(typeof config.senderName === 'string' ? { senderName: config.senderName } : {}),
      ...(typeof config.age === 'number' ? { age: config.age } : {}),
      letterMessage: config.letterMessage,
      ...(typeof config.floatingWishes === 'string' ? { floatingWishes: config.floatingWishes } : {}),
      ...(hasPhotoCards ? { photos: currentPhotos } : {}),
      theme: config.theme,
      accentColor: config.accentColor,
      glowColor: config.glowColor,
      snowEnabled: config.snowEnabled,
      ...(typeof config.soundEnabled === 'boolean' ? { soundEnabled: config.soundEnabled } : {}),
    };

    return `import GreetingCard from './${cardId}';

export function MyGreetingCardPage() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <GreetingCard
        config={${JSON.stringify(snippetConfig, null, 2)}}
      />
    </div>
  );
}`;
  }, [cardId, config, currentPhotos, hasPhotoCards]);

  const exportCliCommand = `npm run cards:export -- --id ${cardId} --out ../other-project/src/${cardId}`;

  const CardComponent = definition.Component;
  const sourceCardsLabel = definition.manifest.sourceCards
    .map((c) => `Card ${c}`)
    .join(' • ');
  const photoCardsList = definition.manifest.photoCards ?? [];
  const photoCardsLabel =
    photoCardsList.length > 0
      ? photoCardsList.map((c) => `Card ${c}`).join(' • ')
      : sourceCardsLabel;

  return (
    <div className="effect-preview-page">
      {/* Header Bar */}
      <div className="effect-preview-header">
        <div className="effect-preview-title-group">
          <button type="button" className="effect-preview-back-btn" onClick={onBackToList}>
            <ArrowLeft size={16} /> <span>Kho Thiệp</span>
          </button>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>
              {definition.manifest.name}
            </h2>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px', flexWrap: 'wrap' }}>
              <span className="studio-portable-chip">
                <CheckCircle2 size={12} /> 1-Folder Portable
              </span>
              <span className="studio-cards-chip">
                <Layers size={12} /> {sourceCardsLabel}
              </span>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                v{definition.manifest.version}
              </span>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="effect-preview-toolbar">
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="studio-tool-btn"
          >
            {isPaused ? <Play size={15} color="#d97706" /> : <Pause size={15} />}
            <span>{isPaused ? 'Tiếp tục' : 'Tạm dừng'}</span>
          </button>

          <button type="button" onClick={handleReplay} className="studio-tool-btn">
            <RotateCcw size={15} />
            <span>Chạy lại</span>
          </button>

          <select
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="studio-tool-select"
            aria-label="Tốc độ"
          >
            <option value="0.5">0.5x</option>
            <option value="1">1.0x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2.0x</option>
          </select>

          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value as 'low' | 'medium' | 'high')}
            className="studio-tool-select"
            aria-label="Chất lượng"
          >
            <option value="high">Chất lượng cao</option>
            <option value="medium">Trung bình</option>
            <option value="low">Tiết kiệm</option>
          </select>

          <div className="studio-viewport-toggle">
            <button
              type="button"
              className={viewportMode === 'desktop' ? 'active' : ''}
              onClick={() => setViewportMode('desktop')}
              title="Khung Desktop"
            >
              <Monitor size={14} />
            </button>
            <button
              type="button"
              className={viewportMode === 'mobile' ? 'active' : ''}
              onClick={() => setViewportMode('mobile')}
              title="Khung Điện thoại (390px)"
            >
              <Smartphone size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            className={`effect-fullscreen-btn ${isFullscreen ? 'active' : ''}`}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span>{isFullscreen ? 'Thu gọn' : 'Toàn màn hình'}</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="effect-studio-grid">
        <div
          ref={stageShellRef}
          className={`effect-stage-shell greeting-stage-shell ${
            isFullscreen ? 'is-fullscreen' : ''
          } ${viewportMode === 'mobile' && !isFullscreen ? 'is-mobile-frame' : ''}`}
        >
          <div className="greeting-stage-inner">
            <CardComponent
              config={config}
              activeStage={activeStage}
              onStageChange={setActiveStage}
              runtimeOverrides={{
                runId,
                isPaused,
                speed,
                quality,
              }}
            />
          </div>

          {isFullscreen && (
            <button
              type="button"
              className="btn-exit-fullscreen-float"
              onClick={toggleFullscreen}
            >
              <Minimize2 size={16} />
              <span>Thu gọn</span>
            </button>
          )}
        </div>

        {/* Control Sidebar */}
        <div className="effect-controls-sidebar">
          {/* Quick Stage Jumper */}
          <div className="studio-stage-jumper">
            <span className="studio-stage-jumper-label">Xem nhanh màn:</span>
            <div className="studio-stage-jumper-pills">
              {definition.stages.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className={activeStage === st.id ? 'active' : ''}
                  onClick={() => setActiveStage(st.id)}
                >
                  Card {st.sourceCard}
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar Tabs */}
          <div className="studio-sidebar-tabs">
            <button
              type="button"
              className={activeTab === 'sync' ? 'active' : ''}
              onClick={() => setActiveTab('sync')}
            >
              <Sliders size={14} /> Sửa 1 lần
            </button>
            <button
              type="button"
              className={activeTab === 'presets' ? 'active' : ''}
              onClick={() => setActiveTab('presets')}
            >
              <Bookmark size={14} /> Biến thể
            </button>
            <button
              type="button"
              className={activeTab === 'export' ? 'active' : ''}
              onClick={() => setActiveTab('export')}
            >
              <Package size={14} /> Mang đi
            </button>
          </div>

          {/* Tab Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
            {activeTab === 'sync' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="sync-callout-box">
                  <strong>Đồng bộ 1 lần duy nhất:</strong> Chèn ảnh và chỉnh chữ tại đây — tự động cập nhật sang cả <strong>{sourceCardsLabel}</strong>.
                </div>

                {photoCardsList.length > 0 && (
                  <UnifiedPhotoManager
                    photos={currentPhotos}
                    onChange={(nextPhotos) => setConfig((prev) => ({ ...prev, photos: nextPhotos }))}
                    photoCardsLabel={photoCardsLabel}
                  />
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="studio-mini-btn"
                    onClick={() => setConfig({ ...definition.defaults })}
                  >
                    Đặt lại mặc định
                  </button>
                  <button
                    type="button"
                    className="studio-mini-btn"
                    onClick={() => copyText('json', JSON.stringify(config, null, 2))}
                  >
                    {copiedKey === 'json' ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                    {copiedKey === 'json' ? 'Đã chép JSON' : 'Chép JSON'}
                  </button>
                </div>

                <AutoControls
                  controls={definition.controls as EffectControls}
                  config={config}
                  onChange={handleConfigChange}
                />
              </div>
            )}

            {activeTab === 'presets' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '0.875rem', color: '#1e293b' }}>
                    Chủ đề đồng bộ sẵn ({definition.presets.length})
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {definition.presets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset)}
                        className="studio-preset-card"
                      >
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{preset.name}</div>
                        {preset.description && (
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            {preset.description}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 style={{ margin: '0 0 8px', fontSize: '0.875rem', color: '#1e293b' }}>
                    Biến thể tùy lưu ({customPresets.length})
                  </h4>
                  {customPresets.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '0.8125rem', color: '#94a3b8' }}>
                      Chưa có biến thể lưu nào.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {customPresets.map((preset) => (
                        <div key={preset.id} className="studio-custom-preset-row">
                          <button
                            type="button"
                            onClick={() => setConfig({ ...preset.config })}
                          >
                            {preset.name}
                          </button>
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() => handleDeletePreset(preset.id)}
                          >
                            Xóa
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: '12px', display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      placeholder="Tên biến thể mới..."
                      value={newPresetName}
                      onChange={(e) => setNewPresetName(e.target.value)}
                      className="studio-input"
                    />
                    <button type="button" onClick={handleSavePreset} className="studio-save-btn">
                      Lưu
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'export' && (
              <div className="portable-export-tab">
                <div className="portable-status-card">
                  <div className="portable-status-title">
                    <CheckCircle2 size={16} color="#16a34a" />
                    <span>Đóng gói gọn trong 1 Folder độc lập</span>
                  </div>
                  <p>
                    Toàn bộ thiệp nằm gọn trong thư mục dưới đây (không import ra ngoài). Bạn chỉ việc copy nguyên thư mục này sang project React khác:
                  </p>
                  <code className="portable-path-box">src/greeting-cards/{cardId}/</code>
                </div>

                <div className="portable-section">
                  <h4>1. Lệnh xuất folder sang Project khác</h4>
                  <pre className="portable-code-block">{exportCliCommand}</pre>
                  <button
                    type="button"
                    className="studio-mini-btn"
                    onClick={() => copyText('cli', exportCliCommand)}
                  >
                    {copiedKey === 'cli' ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                    {copiedKey === 'cli' ? 'Đã chép lệnh' : 'Chép lệnh Export'}
                  </button>
                </div>

                <div className="portable-section">
                  <h4>2. File <code>cardData.ts</code> đã đồng bộ nội dung &amp; ảnh của bạn</h4>
                  <p className="portable-hint">
                    Thay file <code>cardData.ts</code> trong folder copy bằng nội dung này để giữ nguyên ảnh &amp; lời chúc bạn vừa chỉnh:
                  </p>
                  <div className="portable-btn-row">
                    <button
                      type="button"
                      className="studio-mini-btn"
                      onClick={() => copyText('cardData', generatedCardDataTs)}
                    >
                      {copiedKey === 'cardData' ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                      {copiedKey === 'cardData' ? 'Đã chép cardData.ts' : 'Chép cardData.ts'}
                    </button>
                    <button
                      type="button"
                      className="studio-mini-btn"
                      onClick={() =>
                        downloadFile('cardData.ts', generatedCardDataTs, 'text/typescript;charset=utf-8')
                      }
                    >
                      <Download size={12} /> Tải cardData.ts
                    </button>
                    <button
                      type="button"
                      className="studio-mini-btn"
                      onClick={() =>
                        downloadFile(
                          `${cardId}-config.json`,
                          JSON.stringify(config, null, 2),
                          'application/json'
                        )
                      }
                    >
                      <Download size={12} /> Tải JSON
                    </button>
                  </div>
                </div>

                <div className="portable-section">
                  <h4>3. Nhúng trực tiếp bằng TSX ở Project mới</h4>
                  <pre className="portable-code-block">{tsxUsageSnippet}</pre>
                  <button
                    type="button"
                    className="studio-mini-btn"
                    onClick={() => copyText('tsx', tsxUsageSnippet)}
                  >
                    {copiedKey === 'tsx' ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                    {copiedKey === 'tsx' ? 'Đã chép mã TSX' : 'Chép mã nhúng TSX'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
