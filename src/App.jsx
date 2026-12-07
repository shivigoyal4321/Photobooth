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
        © 2026 Copyright Reserved · Shivi Goyal
      </footer>
      <ReviewsDrawer />
    </div>
  );
}
