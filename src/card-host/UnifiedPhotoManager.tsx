import React, { useState, useRef } from 'react';
import { ImagePlus, Trash2, ArrowLeft, ArrowRight, Link as LinkIcon, Sparkles } from 'lucide-react';

export interface UnifiedPhotoManagerProps {
  photos: string[];
  onChange: (nextPhotos: string[]) => void;
  photoCardsLabel?: string;
}

function readFileAsCompressedDataUrl(file: File, maxDim = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) {
        reject(new Error('File ảnh rỗng.'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const targetW = Math.max(1, Math.round((img.width || maxDim) * scale));
          const targetH = Math.max(1, Math.round((img.height || maxDim) * scale));

          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const compressed = canvas.toDataURL('image/jpeg', 0.86);
          resolve(compressed);
        } catch {
          resolve(rawUrl);
        }
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const UnifiedPhotoManager: React.FC<UnifiedPhotoManagerProps> = ({
  photos,
  onChange,
  photoCardsLabel = 'Card 25',
}) => {
  const [urlInput, setUrlInput] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const results: string[] = [];
    for (const file of files.slice(0, 12 - photos.length)) {
      try {
        const dataUrl = await readFileAsCompressedDataUrl(file);
        results.push(dataUrl);
      } catch {
        // Skip unreadable image
      }
    }

    if (results.length > 0) {
      const next = [...photos, ...results].slice(0, 12);
      onChange(next);
      setStatusMsg(`Đã đồng bộ ${results.length} ảnh mới cho ${photoCardsLabel}!`);
    }
    e.target.value = '';
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (photos.length >= 12) {
      setStatusMsg('Tối đa 12 ảnh cho mỗi thiệp.');
      return;
    }
    onChange([...photos, trimmed]);
    setUrlInput('');
    setStatusMsg(`Đã thêm URL ảnh và đồng bộ cho ${photoCardsLabel}!`);
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    onChange(next);
  };

  const handleRemove = (index: number) => {
    onChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="unified-photo-manager">
      <div className="unified-photo-header">
        <div>
          <h4 className="unified-photo-title">
            <Sparkles size={14} className="text-primary" /> Ảnh kỷ niệm chung ({photos.length}/12)
          </h4>
          <p className="unified-photo-sub">
            Chèn ảnh 1 lần tại đây — đồng bộ cho các Card có hỗ trợ ảnh trong thiệp (<strong>{photoCardsLabel}</strong>).
          </p>
        </div>
        <div className="unified-photo-actions">
          <button
            type="button"
            className="btn-upload-photo"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus size={14} /> Chọn ảnh (1 hoặc nhiều)
          </button>
          {photos.length > 0 && (
            <button
              type="button"
              className="btn-clear-photos"
              onClick={() => {
                onChange([]);
                setStatusMsg('Đã xóa ảnh tùy chỉnh — đang dùng tranh minh họa mặc định.');
              }}
            >
              <Trash2 size={13} /> Xóa hết
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={handleFilesSelected}
        />
      </div>

      <div className="unified-url-row">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Hoặc dán URL ảnh (https://... hoặc /images/...)"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddUrl();
            }
          }}
        />
        <button type="button" onClick={handleAddUrl}>
          <LinkIcon size={13} /> Thêm
        </button>
      </div>

      {statusMsg && <p className="unified-photo-feedback">{statusMsg}</p>}

      {photos.length === 0 ? (
        <div className="unified-photo-empty">
          Chưa chèn ảnh riêng — <strong>{photoCardsLabel}</strong> đang dùng bộ ảnh minh họa mặc định.
        </div>
      ) : (
        <div className="unified-photo-grid">
          {photos.map((src, idx) => (
            <div key={`${idx}-${src.slice(0, 24)}`} className="unified-photo-tile">
              <img src={src} alt={`Ảnh đồng bộ ${idx + 1}`} />
              <div className="unified-photo-tile-bar">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  title="Chuyển sang trái"
                >
                  <ArrowLeft size={11} />
                </button>
                <span>#{idx + 1}</span>
                <button
                  type="button"
                  disabled={idx === photos.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  title="Chuyển sang phải"
                >
                  <ArrowRight size={11} />
                </button>
              </div>
              <button
                type="button"
                className="unified-photo-remove"
                onClick={() => handleRemove(idx)}
                aria-label={`Xóa ảnh ${idx + 1}`}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
