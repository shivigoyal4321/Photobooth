import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import CameraView from './components/CameraView';
import CustomizeView from './components/CustomizeView';
import ReviewsDrawer from './components/ReviewsDrawer';
import { FRAME_BACKGROUNDS } from './utils/presets';
import { loadSession, saveSession } from './utils/storage';

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const [filterId, setFilterId] = useState('cpm35');
  const [layout, setLayout] = useState('strip');
  const [timerSeconds, setTimerSeconds] = useState(3);
  const [mirrored, setMirrored] = useState(true);
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [selectedBgId, setSelectedBgId] = useState(FRAME_BACKGROUNDS[0].id);
  const [stickers, setStickers] = useState([]);
  const [caption, setCaption] = useState('');

  useEffect(() => {
    let active = true;
    loadSession().then((saved) => {
      if (!active) return;
      if (saved) {
        if (typeof saved.filterId === 'string') setFilterId(saved.filterId);
        if (saved.layout === 'polaroid' || saved.layout === 'strip') setLayout(saved.layout);
        if (saved.timerSeconds === 0 || saved.timerSeconds === 3) {
          setTimerSeconds(saved.timerSeconds);
        }
        if (typeof saved.mirrored === 'boolean') setMirrored(saved.mirrored);
        if (Array.isArray(saved.capturedPhotos)) setCapturedPhotos(saved.capturedPhotos);
        if (typeof saved.selectedBgId === 'string') setSelectedBgId(saved.selectedBgId);
        if (Array.isArray(saved.stickers)) setStickers(saved.stickers);
        if (typeof saved.caption === 'string') setCaption(saved.caption);
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSession({
      filterId,
      layout,
      timerSeconds,
      mirrored,
      capturedPhotos,
      selectedBgId,
      stickers,
      caption
    });
  }, [
    hydrated,
    filterId,
    layout,
    timerSeconds,
    mirrored,
    capturedPhotos,
    selectedBgId,
    stickers,
    caption
  ]);

  const handleCaptureComplete = (photos) => {
    setCapturedPhotos(photos);
  };

  const handleRetake = () => {
    setCapturedPhotos([]);
    setStickers([]);
    setCaption('');
  };

  const isCustomizing = capturedPhotos.length > 0;

  return (
    <div className="app-shell">
      <Header />
      {!hydrated ? null : isCustomizing ? (
        <CustomizeView
          photos={capturedPhotos}
          layout={layout}
          selectedBgId={selectedBgId}
          onSelectBgId={setSelectedBgId}
          stickers={stickers}
          onChangeStickers={setStickers}
          caption={caption}
          onChangeCaption={setCaption}
          onRetake={handleRetake}
        />
      ) : (
        <CameraView
          filterId={filterId}
          onSelectFilter={setFilterId}
          layout={layout}
          onSelectLayout={setLayout}
          timerSeconds={timerSeconds}
          onSelectTimer={setTimerSeconds}
          mirrored={mirrored}
          onToggleMirror={() => setMirrored((m) => !m)}
          onCaptureComplete={handleCaptureComplete}
        />
      )}
      <footer className="site-footer">
        <span>© 2026 Copyright Reserved</span>
        <span aria-hidden="true">·</span>
        <a
          className="footer-github-link"
          href="https://github.com/shivigoyal4321"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 0.297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
          <span>shivigoyal4321</span>
        </a>
      </footer>
      <ReviewsDrawer />
    </div>
  );
}
