import React from 'react';
import { Sparkles, Type, Palette, Compass, Hand, Sun, Moon } from 'lucide-react';
import { AssetConfig, Card12OccasionTheme, Card12BackgroundMode } from '../../types';
import { CARD12_THEMES } from './types';
import { card12DefaultConfig } from './presets';

export interface Card12ParameterPanelProps {
  config: AssetConfig;
  onChange: (updated: AssetConfig) => void;
}

const THEME_LIST: Card12OccasionTheme[] = ['christmas', 'birthday', 'valentine', 'flirt'];

export const Card12ParameterPanel: React.FC<Card12ParameterPanelProps> = ({
  config,
  onChange,
}) => {
  const c12 = config.card12 || card12DefaultConfig.card12!;
  const currentMode: Card12BackgroundMode = c12.backgroundMode || 'dark';

  const updateCard12 = <K extends keyof NonNullable<AssetConfig['card12']>>(
    key: K,
    val: NonNullable<AssetConfig['card12']>[K]
  ) => {
    const updated: AssetConfig = {
      ...config,
      card12: {
        ...c12,
        [key]: val,
      },
    };
    if (key === 'textColor' && typeof val === 'string') {
      updated.appearance = {
        ...updated.appearance,
        color: val,
      };
    }
    onChange(updated);
  };

  const handleSelectMode = (mode: Card12BackgroundMode) => {
    const theme = CARD12_THEMES[c12.occasionTheme] || CARD12_THEMES.valentine;
    const palette = theme[mode];
    onChange({
      ...config,
      appearance: {
        ...config.appearance,
        color: palette.textColor,
      },
      card12: {
        ...c12,
        backgroundMode: mode,
        textColor: palette.textColor,
        secondaryColor: palette.secondaryColor,
        glowColor: palette.glowColor,
        glowIntensity: mode === 'dark' ? 0.45 : 0.2,
      },
    });
  };

  const handleSelectTheme = (themeId: Card12OccasionTheme) => {
    const theme = CARD12_THEMES[themeId];
    const palette = theme[currentMode];
    const currentName = c12.text?.trim() || theme.defaultRecipientName;
    onChange({
      ...config,
      appearance: {
        ...config.appearance,
        color: palette.textColor,
      },
      card12: {
        ...c12,
        occasionTheme: themeId,
        backgroundMode: currentMode,
        headline: c12.headline?.trim() ? c12.headline : theme.defaultHeadline,
        subheadline: theme.defaultSubheadline,
        text: currentName,
        phrases: [currentName],
        textColor: palette.textColor,
        secondaryColor: palette.secondaryColor,
        glowColor: palette.glowColor,
      },
    });
  };

  const updateRecipientName = (val: string) => {
    const clean = val.trim().length > 0 ? val : 'Minh Anh';
    onChange({
      ...config,
      card12: {
        ...c12,
        text: val,
        phrases: [clean],
      },
    });
  };

  return (
    <div className="card12-parameter-panel" role="form" aria-label="Bảng điều khiển Card 12">
      <div
        style={{
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '12px',
          padding: '12px 14px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '13px',
          color: '#E5E7EB',
          lineHeight: '1.45',
        }}
      >
        <Hand size={22} style={{ color: c12.textColor, flexShrink: 0 }} />
        <span>
          <strong>Thiệp kết thúc 3D:</strong> Kéo xoay 360° trực tiếp trên khung hình. Trái tim hiển thị tên người nhận, bên dưới trang trí dòng chữ kết thúc.
        </span>
      </div>

      {/* SECTION 1: CHẾ ĐỘ NỀN & DỊP LỄ HỘI */}
      <section className="param-section">
        <h4 className="section-title">
          <Sparkles size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: c12.textColor }} />
          1. Chế Độ Nền & Dịp Lễ Hội
        </h4>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
          <button
            type="button"
            onClick={() => handleSelectMode('dark')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '9px 10px',
              borderRadius: '10px',
              border: currentMode === 'dark' ? '1.5px solid #C4B5FD' : '1px solid rgba(255,255,255,0.14)',
              background: currentMode === 'dark'
                ? 'linear-gradient(135deg, #0D0B1D 0%, #1F1638 100%)'
                : 'rgba(255,255,255,0.03)',
              color: '#F3F4F6',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Moon size={14} /> Tối · Dải Ngân Hà
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('light')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '9px 10px',
              borderRadius: '10px',
              border: currentMode === 'light' ? '1.5px solid #F472B6' : '1px solid rgba(255,255,255,0.14)',
              background: currentMode === 'light'
                ? 'linear-gradient(135deg, #FCE7F3 0%, #FFF1E6 100%)'
                : 'rgba(255,255,255,0.03)',
              color: currentMode === 'light' ? '#4A182B' : '#F3F4F6',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Sun size={14} /> Sáng · Cute Pastel
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
          {THEME_LIST.map((themeId) => {
            const theme = CARD12_THEMES[themeId];
            const modePalette = theme[currentMode];
            const isActive = c12.occasionTheme === themeId;
            const isLightActive = isActive && currentMode === 'light';
            return (
              <button
                key={themeId}
                type="button"
                onClick={() => handleSelectTheme(themeId)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: isActive ? `1.5px solid ${modePalette.textColor}` : '1px solid rgba(255,255,255,0.14)',
                  background: isActive ? modePalette.accentGradient : 'rgba(255,255,255,0.03)',
                  color: isLightActive ? modePalette.headlineColor : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '2px' }}>
                  {theme.emoji} {theme.label.split(' (')[0]}
                </div>
                <div style={{ fontSize: '11px', opacity: 0.78, lineHeight: 1.3 }}>
                  {themeId === 'christmas' && 'Bông tuyết & kẹo gậy'}
                  {themeId === 'birthday' && 'Kẹo mút & cupcake nhỏ'}
                  {themeId === 'valentine' && 'Kẹo mút tim & thư tình'}
                  {themeId === 'flirt' && 'Mây nhỏ & kẹo mút tim'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="param-row">
          <div className="param-label-group">
            <label htmlFor="c12-bg-accent" className="param-label">Độ dịu / chiều sâu nền</label>
            <span className="param-value-tag">{c12.backgroundAccentIntensity.toFixed(2)}x</span>
          </div>
          <input
            id="c12-bg-accent"
            type="range"
            min="0.2"
            max="1.5"
            step="0.05"
            value={c12.backgroundAccentIntensity}
            onChange={(e) => updateCard12('backgroundAccentIntensity', parseFloat(e.target.value))}
          />
        </div>

        <div className="param-row">
          <div className="param-label-group">
            <label htmlFor="c12-particle-density" className="param-label">Mật độ hạt nền (Tuyết/Cánh hoa/Sao)</label>
            <span className="param-value-tag">{c12.particleDensity.toFixed(2)}x</span>
          </div>
          <input
            id="c12-particle-density"
            type="range"
            min="0.2"
            max="1.5"
            step="0.1"
            value={c12.particleDensity}
            onChange={(e) => updateCard12('particleDensity', parseFloat(e.target.value))}
          />
        </div>
      </section>

      {/* SECTION 2: TÊN NGƯỜI NHẬN & LỜI KẾT THÚC */}
      <section className="param-section">
        <h4 className="section-title">
          <Type size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: c12.textColor }} />
          2. Tên Trên Trái Tim & Chữ Kết Thúc
        </h4>

        <div className="param-row">
          <label htmlFor="c12-heart-text" className="param-label">
            Tên người nhận (chạy đều quanh trái tim)
          </label>
          <input
            id="c12-heart-text"
            type="text"
            value={c12.text}
            onChange={(e) => updateRecipientName(e.target.value)}
            placeholder="Ví dụ: Minh Anh, Thảo Vy, Anh Dũng..."
            style={{
              width: '100%',
              padding: '8px 10px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.18)',
              background: 'rgba(0,0,0,0.35)',
              color: '#fff',
              fontSize: '13px',
            }}
          />
        </div>

        <div className="param-row">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
            <input
              type="checkbox"
              checked={c12.showCenterpiece}
              onChange={(e) => updateCard12('showCenterpiece', e.target.checked)}
            />
            Hiện chữ "Thanks for watching" bên dưới trái tim
          </label>
        </div>

        {c12.showCenterpiece && (
          <>
            <div className="param-row">
              <label htmlFor="c12-headline" className="param-label">Chữ kết thúc (bên dưới)</label>
              <input
                id="c12-headline"
                type="text"
                value={c12.headline}
                onChange={(e) => updateCard12('headline', e.target.value)}
                placeholder="Thanks for watching"
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(0,0,0,0.35)',
                  color: '#fff',
                  fontSize: '13px',
                }}
              />
            </div>

            <div className="param-row">
              <label htmlFor="c12-subheadline" className="param-label">Lời nhắn nhỏ bên dưới</label>
              <input
                id="c12-subheadline"
                type="text"
                value={c12.subheadline}
                onChange={(e) => updateCard12('subheadline', e.target.value)}
                placeholder="Happy Valentine's Day..."
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(0,0,0,0.35)',
                  color: '#fff',
                  fontSize: '13px',
                }}
              />
            </div>
          </>
        )}

        <div className="param-row">
          <div className="param-label-group">
            <label htmlFor="c12-font-size" className="param-label">Cỡ chữ trái tim</label>
            <span className="param-value-tag">{c12.fontSize.toFixed(2)}x</span>
          </div>
          <input
            id="c12-font-size"
            type="range"
            min="0.5"
            max="1.6"
            step="0.05"
            value={c12.fontSize}
            onChange={(e) => updateCard12('fontSize', parseFloat(e.target.value))}
          />
        </div>
      </section>

      {/* SECTION 3: MÀU SẮC & ÁNH SÁNG DỊU */}
      <section className="param-section">
        <h4 className="section-title">
          <Palette size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: c12.textColor }} />
          3. Màu Sắc & Độ Dịu Ánh Sáng
        </h4>

        <div className="param-row" style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            <label htmlFor="c12-text-color" className="param-label">Màu chữ trái tim</label>
            <input
              id="c12-text-color"
              type="color"
              value={c12.textColor}
              onChange={(e) => updateCard12('textColor', e.target.value)}
              style={{ width: '100%', height: '34px', borderRadius: '6px', cursor: 'pointer' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="c12-glow-color" className="param-label">Màu quầng sáng nhẹ</label>
            <input
              id="c12-glow-color"
              type="color"
              value={c12.glowColor}
              onChange={(e) => updateCard12('glowColor', e.target.value)}
              style={{ width: '100%', height: '34px', borderRadius: '6px', cursor: 'pointer' }}
            />
          </div>
        </div>

        <div className="param-row">
          <div className="param-label-group">
            <label htmlFor="c12-glow-intensity" className="param-label">Độ tỏa sáng chữ (giảm về 0 để tắt hẳn)</label>
            <span className="param-value-tag">{c12.glowIntensity.toFixed(2)}</span>
          </div>
          <input
            id="c12-glow-intensity"
            type="range"
            min="0"
            max="1.5"
            step="0.05"
            value={c12.glowIntensity}
            onChange={(e) => updateCard12('glowIntensity', parseFloat(e.target.value))}
          />
        </div>
      </section>

      {/* SECTION 4: CHUYỂN ĐỘNG & KHÔNG GIAN 3D */}
      <section className="param-section">
        <h4 className="section-title">
          <Compass size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: c12.textColor }} />
          4. Không Gian 3D & Tốc Độ
        </h4>

        <div className="param-row">
          <div className="param-label-group">
            <label htmlFor="c12-speed" className="param-label">Tốc độ chữ chạy</label>
            <span className="param-value-tag">{c12.speed.toFixed(2)}x</span>
          </div>
          <input
            id="c12-speed"
            type="range"
            min="0.3"
            max="2.5"
            step="0.05"
            value={c12.speed}
            onChange={(e) => updateCard12('speed', parseFloat(e.target.value))}
          />
        </div>

        <div className="param-row">
          <div className="param-label-group">
            <label htmlFor="c12-heart-scale" className="param-label">Kích thước trái tim</label>
            <span className="param-value-tag">{c12.heartScale.toFixed(2)}x</span>
          </div>
          <input
            id="c12-heart-scale"
            type="range"
            min="0.5"
            max="1.4"
            step="0.02"
            value={c12.heartScale}
            onChange={(e) => updateCard12('heartScale', parseFloat(e.target.value))}
          />
        </div>

        <div className="param-row">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
            <input
              type="checkbox"
              checked={c12.autoRotate}
              onChange={(e) => updateCard12('autoRotate', e.target.checked)}
            />
            Tự động xoay 3D chậm rãi
          </label>
        </div>
      </section>
    </div>
  );
};

export default Card12ParameterPanel;
