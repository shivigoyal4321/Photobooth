import React, { useRef } from 'react';
import StickerItem from './StickerItem';

export default function StripPreview({
  photos,
  layout,
  background,
  caption,
  stickers,
  selectedStickerId,
  onSelectSticker,
  onUpdateSticker,
  onRemoveSticker
}) {
  const frameRef = useRef(null);

  const frameStyle = {
    backgroundColor: background.color || '#FAF5EA',
    ...(background.type === 'texture' && background.textureUrl
      ? {
          backgroundImage: `url(${background.textureUrl})`,
          backgroundRepeat: 'repeat',
          backgroundSize: '88px 88px'
        }
      : {})
  };

  return (
    <div className="strip-column">
      <div
        ref={frameRef}
        className={`photo-frame ${layout}`}
        style={frameStyle}
        onPointerDown={(e) => {
          if (e.target === frameRef.current) {
            onSelectSticker(null);
          }
        }}
      >
        <div className="frame-photos-list">
          {photos.map((src, idx) => (
            <div className="frame-photo-slot" key={idx}>
              <img src={src} alt={`Captured pose ${idx + 1}`} draggable={false} />
            </div>
          ))}
        </div>

        <div className="frame-caption-area" style={{ color: background.textColor }}>
          {caption.trim() ? (
            <span
              className={`frame-caption-text ${background.captionPill ? 'pill-bg' : ''}`}
            >
              {caption}
            </span>
          ) : (
            <span className="frame-caption-placeholder">your photobooth</span>
          )}
        </div>

        {stickers.map((st) => (
          <StickerItem
            key={st.uid}
            sticker={st}
            frameRef={frameRef}
            isSelected={selectedStickerId === st.uid}
            onSelect={onSelectSticker}
            onChange={onUpdateSticker}
            onRemove={onRemoveSticker}
          />
        ))}
      </div>

      <p className="strip-hint">
        Drag stickers to move · Corner handle to resize/rotate · Double-click to remove
      </p>
    </div>
  );
}
