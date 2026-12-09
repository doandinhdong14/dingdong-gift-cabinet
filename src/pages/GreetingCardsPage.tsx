import React from 'react';
import { Package, Sparkles, ArrowRight, Layers, CheckCircle2, Terminal } from 'lucide-react';
import { getGreetingCards } from '../card-host/catalog';

export interface GreetingCardsPageProps {
  onSelectCard: (id: string) => void;
}

export const GreetingCardsPage: React.FC<GreetingCardsPageProps> = ({ onSelectCard }) => {
  const cards = getGreetingCards();

  return (
    <div className="greeting-cards-page">
      <div className="greeting-cards-hero">
        <div className="greeting-hero-left">
          <div className="greeting-hero-badge">
            <Package size={14} /> 1-FOLDER PORTABLE ARCHITECTURE
          </div>
          <h2>Kho Thiệp Hoàn Chỉnh (Ghép nhiều Card)</h2>
          <p>
            Mỗi Thiệp là một trải nghiệm đa màn hoàn chỉnh được đóng gói <strong>100% trong 1 folder duy nhất</strong> (<code>src/greeting-cards/&lt;id&gt;/</code>). Ảnh, tiêu đề, lời chúc và màu sắc chỉ cần <strong>chèn &amp; chỉnh 1 lần</strong> là đồng bộ cho tất cả các Card bên trong, sẵn sàng copy nguyên folder sang bất kỳ dự án React nào.
          </p>
        </div>

        <div className="greeting-hero-cli">
          <div className="cli-title">
            <Terminal size={14} /> Lệnh Vibecode &amp; Mang đi
          </div>
          <code>npm run cards:create -- --id my-card --cards 13,15,25</code>
          <code>npm run cards:export -- --id christmas-trio-01 --out ../other-app/src/christmas-trio-01</code>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="empty-gallery-state">
          <Sparkles size={40} />
          <h3>Chưa có Thiệp nào trong src/greeting-cards/</h3>
          <p>Dùng lệnh <code>npm run cards:create</code> để tạo một Thiệp mới.</p>
        </div>
      ) : (
        <div className="greeting-cards-grid">
          {cards.map((entry) => {
            const { manifest } = entry;
            return (
              <article key={entry.id} className="greeting-card-tile">
                <div className="greeting-tile-thumb" onClick={() => onSelectCard(entry.id)}>
                  <img
                    src={manifest.thumbnail}
                    alt={manifest.name}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (manifest.fallback && target.src !== manifest.fallback) {
                        target.src = manifest.fallback;
                      }
                    }}
                  />
                  <span className="greeting-portable-pill">
                    <CheckCircle2 size={12} /> 1-Folder Portable
                  </span>
                </div>

                <div className="greeting-tile-body">
                  <div className="greeting-source-badges">
                    <Layers size={13} />
                    {manifest.sourceCards.map((c) => (
                      <span key={c} className="source-card-chip">
                        Card {c}
                      </span>
                    ))}
                  </div>

                  <h3>{manifest.name}</h3>
                  <p>{manifest.description}</p>

                  <div className="greeting-tile-footer">
                    <span className="greeting-folder-code">src/greeting-cards/{entry.folderName}/</span>
                    <button
                      type="button"
                      className="btn-primary-action"
                      onClick={() => onSelectCard(entry.id)}
                    >
                      <span>Mở Xưởng &amp; Đóng gói</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GreetingCardsPage;
