import React, { useEffect, useRef, useState } from 'react';
import { FILTERS } from '../utils/presets';
import { captureFilteredFrame, formatKodakDate } from '../utils/filters';
import PreCaptureControls from './PreCaptureControls';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function LiveSvgFilterDefs() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs>
        {/* CPM35: luminous glow, compressed highlights, cyan shadows, rose-peach highlights */}
        <filter id="svg-filter-cpm35" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.03 0.27 0.56 0.80 0.94" />
            <feFuncG type="table" tableValues="0.06 0.28 0.55 0.77 0.90" />
            <feFuncB type="table" tableValues="0.08 0.29 0.53 0.72 0.84" />
          </feComponentTransfer>
          <feColorMatrix
            type="matrix"
            values="
              1.12 -0.05 -0.02 0 0.01
              -0.02 1.07 -0.02 0 0.01
              -0.05 -0.02 1.05 0 0.01
              0 0 0 1 0"
          />
        </filter>

        {/* Vintage: milky lifted blacks, lower contrast, warm amber & desaturated colors */}
        <filter id="svg-filter-vintage" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0.72" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="0.80" intercept="0.17" />
            <feFuncG type="linear" slope="0.78" intercept="0.14" />
            <feFuncB type="linear" slope="0.74" intercept="0.03" />
          </feComponentTransfer>
        </filter>

        {/* B/W: Red/Orange channel luminance + deep high-contrast silver-halide noir */}
        <filter id="svg-filter-bw" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="
              0.52 0.38 0.10 0 0
              0.52 0.38 0.10 0 0
              0.52 0.38 0.10 0 0
              0    0    0    1 0"
          />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.0 0.10 0.48 0.88 1.0" />
            <feFuncG type="table" tableValues="0.0 0.10 0.48 0.88 1.0" />
            <feFuncB type="table" tableValues="0.0 0.10 0.48 0.88 1.0" />
          </feComponentTransfer>
        </filter>

        {/* Mono: Yellow-green channel + rich selenium-silver cool single-hue tone */}
        <filter id="svg-filter-mono" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="
              0.34 0.54 0.12 0 0
              0.34 0.54 0.12 0 0
              0.34 0.54 0.12 0 0
              0    0    0    1 0"
          />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.01 0.18 0.48 0.79 0.96" />
            <feFuncG type="table" tableValues="0.02 0.21 0.51 0.82 0.97" />
            <feFuncB type="table" tableValues="0.05 0.28 0.59 0.88 1.00" />
          </feComponentTransfer>
        </filter>

        {/* Kodak with Date: Rich golden amber warmth + punchy film contrast */}
        <filter id="svg-filter-kodak" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="1.28" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.14" intercept="0.03" />
            <feFuncG type="linear" slope="1.08" intercept="0.01" />
            <feFuncB type="linear" slope="0.96" intercept="-0.05" />
          </feComponentTransfer>
        </filter>
      </defs>
    </svg>
  );
}

export default function CameraView({
  filterId,
  onSelectFilter,
  layout,
  onSelectLayout,
  timerSeconds,
  onSelectTimer,
  mirrored,
  onToggleMirror,
  onCaptureComplete
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const cancelledRef = useRef(false);
  const cameraReqIdRef = useRef(0);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraStopped, setCameraStopped] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [shotIndex, setShotIndex] = useState(0);
  const [flashActive, setFlashActive] = useState(false);

  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const totalShots = layout === 'polaroid' ? 1 : 4;

  const stopCamera = () => {
    cameraReqIdRef.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
    setCameraError('');
    setCameraStopped(true);
  };

  const startCamera = async () => {
    const reqId = ++cameraReqIdRef.current;
    setCameraStopped(false);
    setCameraError('');
    setCameraReady(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is unavailable in this browser.');
      return;
    }

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 }
        },
        audio: false
      });

      if (cancelledRef.current || reqId !== cameraReqIdRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      if (reqId === cameraReqIdRef.current) {
        setCameraReady(true);
      }
    } catch (err) {
      if (reqId !== cameraReqIdRef.current) return;
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access and click Retry.'
          : 'Could not access your webcam. Make sure a camera is connected and click Retry.'
      );
    }
  };

  useEffect(() => {
    cancelledRef.current = false;
    startCamera();

    return () => {
      cancelledRef.current = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const triggerFlash = async () => {
    setFlashActive(true);
    await sleep(140);
    if (!cancelledRef.current) {
      setFlashActive(false);
    }
  };

  const handleStartCapture = async () => {
    if (!cameraReady || isCapturing || !videoRef.current) return;

    setIsCapturing(true);
    const captured = [];

    try {
      for (let i = 0; i < totalShots; i++) {
        if (cancelledRef.current) return;
        setShotIndex(i + 1);

        if (timerSeconds === 3) {
          for (let sec = 3; sec >= 1; sec--) {
            if (cancelledRef.current) return;
            setCountdown(sec);
            await sleep(1000);
          }
          setCountdown(null);
        } else if (i > 0) {
          await sleep(650);
        }

        if (cancelledRef.current) return;
        const dataUrl = captureFilteredFrame(
          videoRef.current,
          filterId,
          mirrored,
          layout === 'polaroid' ? '1:1' : '4:3'
        );
        captured.push(dataUrl);
        await triggerFlash();
      }

      if (!cancelledRef.current && captured.length === totalShots) {
        onCaptureComplete(captured);
      }
    } finally {
      if (!cancelledRef.current) {
        setIsCapturing(false);
        setCountdown(null);
        setShotIndex(0);
      }
    }
  };

  return (
    <main className="camera-stage">
      <LiveSvgFilterDefs />
      <div className="camera-left">
        <p className="pose-subtitle">strike a pose</p>

        <div className="viewfinder-card">
        <div className="viewfinder-box">
          <video
            ref={videoRef}
            className={`viewfinder-video ${mirrored ? 'mirrored' : ''}`}
            style={{ filter: activeFilter.cssFilter }}
            playsInline
            muted
          />

          <div className={`viewfinder-atmosphere atmosphere-${filterId}`} aria-hidden="true" />

          {filterId === 'kodak' && cameraReady && (
            <span className="kodak-live-stamp">{formatKodakDate()}</span>
          )}

          {isCapturing && totalShots > 1 && shotIndex > 0 && (
            <div className="shot-progress-pill">
              Shot {shotIndex} of {totalShots}
            </div>
          )}

          {countdown !== null && (
            <div className="countdown-badge" aria-live="polite">
              <div className="countdown-number">{countdown}</div>
            </div>
          )}

          <div className={`flash-overlay ${flashActive ? 'active' : ''}`} />

          {!cameraReady && (
            <div className="camera-fallback">
              <p>
                {cameraStopped
                  ? 'Camera is stopped.'
                  : cameraError || 'Starting your camera...'}
              </p>
              {cameraStopped ? (
                <button type="button" className="pill-btn" onClick={startCamera}>
                  Start Camera
                </button>
              ) : (
                cameraError && (
                  <button type="button" className="pill-btn" onClick={startCamera}>
                    Retry Camera
                  </button>
                )
              )}
            </div>
          )}
        </div>

        <div className="viewfinder-actions">
          <button
            type="button"
            className={`pill-btn ${cameraReady ? 'active' : ''}`}
            onClick={cameraStopped ? startCamera : stopCamera}
            disabled={isCapturing}
          >
            {cameraStopped ? 'Start Camera' : 'Stop Camera'}
          </button>

          <button
            type="button"
            className={`pill-btn ${mirrored ? 'active' : ''}`}
            onClick={onToggleMirror}
            disabled={isCapturing}
          >
            {mirrored ? 'Mirror: On' : 'Mirror: Off'}
          </button>

          <button
            type="button"
            className="shutter-btn"
            onClick={handleStartCapture}
            disabled={!cameraReady || isCapturing}
          >
            <span className="shutter-dot" aria-hidden="true" />
            {isCapturing
              ? totalShots > 1
                ? `Snapping ${shotIndex}/${totalShots}...`
                : 'Snapping...'
              : 'Capture'}
          </button>
        </div>
        </div>
      </div>

      <PreCaptureControls
        filterId={filterId}
        onSelectFilter={onSelectFilter}
        layout={layout}
        onSelectLayout={onSelectLayout}
        timerSeconds={timerSeconds}
        onSelectTimer={onSelectTimer}
        disabled={isCapturing}
      />
    </main>
  );
}
