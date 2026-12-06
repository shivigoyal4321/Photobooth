import React from 'react';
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
  return (
    <section className="controls-panel" aria-label="Photobooth capture settings">
      <div className="control-row">
        <span className="control-label">Filter:</span>
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`pill-btn ${filterId === f.id ? 'active' : ''}`}
            onClick={() => onSelectFilter(f.id)}
            disabled={disabled}
            title={f.description}
          >
            {f.label}
          </button>
        ))}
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
