import React, { useState } from 'react';
import { FRAME_BACKGROUNDS, STICKERS } from '../utils/presets';
import { exportPhotoboothPng } from '../utils/exportCanvas';
import StripPreview from './StripPreview';

export default function CustomizeView({
  photos,
  layout,
  selectedBgId,
  onSelectBgId,
  stickers,
  onChangeStickers,
  caption,
  onChangeCaption,
  onRetake
}) {
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [mobileExport, setMobileExport] = useState(null);

  const activeBackground =
    FRAME_BACKGROUNDS.find((bg) => bg.id === selectedBgId) || FRAME_BACKGROUNDS[0];

  const selectedSticker = stickers.find((s) => s.uid === selectedStickerId) || null;

  const handleAddSticker = (preset) => {
    const uid = `${preset.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const offset = (stickers.length % 5) * 0.045;
    const newSticker = {
      uid,
      id: preset.id,
      label: preset.label,
      src: preset.src,
      xRatio: 0.25 + offset,
      yRatio: 0.22 + offset,
      sizeRatio: layout === 'polaroid' ? 0.2 : 0.24,
      rotation: (stickers.length % 2 === 0 ? -1 : 1) * 8
    };
    onChangeStickers((prev) => [...prev, newSticker]);
    setSelectedStickerId(uid);
  };

  const handleUpdateSticker = (uid, patch) => {
    onChangeStickers((prev) => prev.map((s) => (s.uid === uid ? { ...s, ...patch } : s)));
  };

  const handleRemoveSticker = (uid) => {
    onChangeStickers((prev) => prev.filter((s) => s.uid !== uid));
    if (selectedStickerId === uid) {
      setSelectedStickerId(null);
    }
  };

  const handleDownload = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const result = await exportPhotoboothPng({
        photos,
        layout,
        background: activeBackground,
        stickers,
        caption
      });
      if (result?.method === 'mobile-fallback') {
        setMobileExport(result);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleMobileShareRetry = async () => {
    if (!mobileExport?.blob || typeof File === 'undefined' || !navigator.share) return;
    try {
      const file = new File([mobileExport.blob], mobileExport.filename, { type: 'image/png' });
      await navigator.share({ files: [file], title: 'your photobooth' });
    } catch {
      // User cancelled or share unsupported; user can press & hold image below
    }
  };

  const handleRetakeClick = () => {
    setSelectedStickerId(null);
    onRetake();
  };

  return (
    <main className="customize-layout">
      <StripPreview
        photos={photos}
        layout={layout}
        background={activeBackground}
        caption={caption}
        stickers={stickers}
        selectedStickerId={selectedStickerId}
        onSelectSticker={setSelectedStickerId}
        onUpdateSticker={handleUpdateSticker}
        onRemoveSticker={handleRemoveSticker}
      />

      <section className="tools-panel" aria-label="Customize your photobooth print">
        <div>
          <h2 className="tool-section-title">Frame Background</h2>
          <div className="bg-swatch-grid">
            {FRAME_BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                className={`bg-swatch-btn ${selectedBgId === bg.id ? 'active' : ''}`}
                onClick={() => onSelectBgId(bg.id)}
              >
                <span className="bg-swatch-chip" style={bg.swatchStyle} />
                <span>{bg.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="tool-section-title">Y2K Stickers (Click to Add)</h2>
          <div className="sticker-palette">
            {STICKERS.map((st) => (
              <button
                key={st.id}
                type="button"
                className="sticker-palette-btn"
                onClick={() => handleAddSticker(st)}
                title={`Add ${st.label} sticker`}
              >
                <img src={st.src} alt={st.label} />
              </button>
            ))}
          </div>

          {selectedSticker && (
            <div className="selected-sticker-bar">
              <span>Selected: {selectedSticker.label}</span>
              <button
                type="button"
                className="pill-btn"
                onClick={() =>
                  handleUpdateSticker(selectedSticker.uid, {
                    sizeRatio: Math.max(0.11, selectedSticker.sizeRatio - 0.03)
                  })
                }
              >
                - Size
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() =>
                  handleUpdateSticker(selectedSticker.uid, {
                    sizeRatio: Math.min(0.45, selectedSticker.sizeRatio + 0.03)
                  })
                }
              >
                + Size
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() =>
                  handleUpdateSticker(selectedSticker.uid, {
                    rotation: selectedSticker.rotation - 12
                  })
                }
              >
                ↺ Rotate
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() =>
                  handleUpdateSticker(selectedSticker.uid, {
                    rotation: selectedSticker.rotation + 12
                  })
                }
              >
                ↻ Rotate
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => handleRemoveSticker(selectedSticker.uid)}
              >
                Remove
              </button>
            </div>
          )}
        </div>

        <div>
          <h2 className="tool-section-title">Bottom Caption (Optional)</h2>
          <input
            type="text"
            className="caption-input"
            maxLength={38}
            value={caption}
            onChange={(e) => onChangeCaption(e.target.value)}
            placeholder="write something cute..."
            aria-label="Bottom caption"
          />
        </div>

        <div className="final-actions">
          <button
            type="button"
            className="action-primary"
            onClick={handleDownload}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting PNG...' : 'Download PNG'}
          </button>
          <button
            type="button"
            className="action-secondary"
            onClick={handleRetakeClick}
            disabled={isExporting}
          >
            Retake
          </button>
        </div>
      </section>

      {mobileExport && (
        <div
          className="mobile-save-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileExport(null);
          }}
        >
          <div className="mobile-save-modal" role="dialog" aria-label="Save photo to phone">
            <div className="mobile-save-header">
              <h3>save your photo</h3>
              <button
                type="button"
                className="review-close-btn"
                onClick={() => setMobileExport(null)}
                aria-label="Close save preview"
              >
                ×
              </button>
            </div>
            <p className="mobile-save-tip">
              Press &amp; hold the image below to save to Photos, or tap Save / Share.
            </p>
            <img
              className="mobile-save-preview"
              src={mobileExport.dataUrl}
              alt="Your photobooth print"
            />
            <div className="final-actions">
              {typeof navigator !== 'undefined' && navigator.share && (
                <button
                  type="button"
                  className="action-primary"
                  onClick={handleMobileShareRetry}
                >
                  Save / Share to Photos
                </button>
              )}
              <a
                className="action-secondary mobile-save-link"
                href={mobileExport.blobUrl}
                download={mobileExport.filename}
              >
                Download File
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
