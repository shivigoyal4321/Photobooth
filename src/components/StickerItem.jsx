import React, { useRef } from 'react';

export default function StickerItem({
  sticker,
  frameRef,
  isSelected,
  onSelect,
  onChange,
  onRemove
}) {
  const nodeRef = useRef(null);

  const handleDragStart = (e) => {
    if (e.target.dataset.handle === 'transform') return;
    e.preventDefault();
    e.stopPropagation();
    onSelect(sticker.uid);

    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = sticker.xRatio;
    const origY = sticker.yRatio;

    const handleMove = (moveEvent) => {
      const dx = (moveEvent.clientX - startX) / rect.width;
      const dy = (moveEvent.clientY - startY) / rect.height;
      onChange(sticker.uid, {
        xRatio: Math.max(0.06, Math.min(0.94, origX + dx)),
        yRatio: Math.max(0.04, Math.min(0.96, origY + dy))
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleTransformStart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();

    const centerX = rect.left + sticker.xRatio * rect.width;
    const centerY = rect.top + sticker.yRatio * rect.height;
    const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
    const startDist = Math.max(18, Math.hypot(e.clientX - centerX, e.clientY - centerY));
    const origRotation = sticker.rotation;
    const origSize = sticker.sizeRatio;

    const handleMove = (moveEvent) => {
      const curAngle = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
      const curDist = Math.max(18, Math.hypot(moveEvent.clientX - centerX, moveEvent.clientY - centerY));
      const deltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
      const scaleFactor = curDist / startDist;

      onChange(sticker.uid, {
        rotation: Math.round(origRotation + deltaDeg),
        sizeRatio: Math.max(0.11, Math.min(0.45, origSize * scaleFactor))
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  return (
    <div
      ref={nodeRef}
      className={`sticker-node ${isSelected ? 'selected' : ''}`}
      style={{
        left: `${sticker.xRatio * 100}%`,
        top: `${sticker.yRatio * 100}%`,
        width: `${sticker.sizeRatio * 100}%`,
        transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`
      }}
      onPointerDown={handleDragStart}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onRemove(sticker.uid);
      }}
      title="Drag to move, drag corner to resize/rotate, double-click to remove"
    >
      <img src={sticker.src} alt={sticker.label} draggable={false} />
      {isSelected && (
        <div
          className="sticker-handle"
          data-handle="transform"
          onPointerDown={handleTransformStart}
          title="Drag to resize & rotate"
        >
          ↻
        </div>
      )}
    </div>
  );
}
