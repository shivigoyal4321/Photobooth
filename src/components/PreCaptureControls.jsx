import React, { useRef } from 'react';
import { FILTERS, LAYOUTS, TIMER_OPTIONS } from '../utils/presets';

export default function PreCaptureControls({
  filterId,
  onSelectFilter,
  layout,
  onSelectLayout,
  timerSeconds,
  onSelectTimer,
  disabled
}) {
  const trackRef = useRef(null);

  const handleWheel = (e) => {
    const track = trackRef.current;
    if (!track) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      track.scrollLeft += e.deltaY;
    }
  };

  const handleFilterClick = (e, id) => {
    onSelectFilter(id);
    e.currentTarget.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest'
    });
  };

  return (
    <section className="controls-panel" aria-label="Photobooth capture settings">
      <div className="filter-section">
        <span className="control-label">Filter:</span>
        <div className="filter-carousel-dock">
          <div
            ref={trackRef}
            className="filter-carousel-track"
            onWheel={handleWheel}
            role="listbox"
            aria-label="Filter presets"
          >
            {FILTERS.map((f) => {
              const isActive = filterId === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  className={`filter-circle-item ${isActive ? 'active' : ''}`}
                  onClick={(e) => handleFilterClick(e, f.id)}
                  disabled={disabled}
                  title={f.description}
                >
                  <span className="filter-circle-thumb">
                    <img src={f.previewSrc} alt={f.label} draggable={false} />
                  </span>
                  <span className="filter-circle-label">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="control-row-split">
        <div className="control-group">
          <span className="control-label">Format:</span>
          {LAYOUTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pill-btn ${layout === item.id ? 'active' : ''}`}
              onClick={() => onSelectLayout(item.id)}
              disabled={disabled}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="control-group">
          <span className="control-label">Timer:</span>
          {TIMER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`pill-btn ${timerSeconds === opt.value ? 'active' : ''}`}
              onClick={() => onSelectTimer(opt.value)}
              disabled={disabled}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
