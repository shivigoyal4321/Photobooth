export function formatKodakDate(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `'${yy} ${mm} ${dd}`;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Soft S-curve helper
function contrastCurve(n, amount) {
  // n in [0, 1], amount > 1 increases contrast, < 1 lowers contrast
  return 0.5 + (n - 0.5) * amount;
}

function applyPixelFilter(imageData, filterId) {
  const d = imageData.data;
  const len = d.length;

  for (let i = 0; i < len; i += 4) {
    let r = d[i] / 255;
    let g = d[i + 1] / 255;
    let b = d[i + 2] / 255;

    if (filterId === 'cpm35') {
      // 1. CPM35 (Soft 90s 35mm film):
      // Exposure boost (+0.3 EV luminous glow), pulled highlights (-50),
      // cool green-cyan shadows & warm rose-peach highlights, medium film grain.
      r = Math.pow(r, 0.88) * 1.07;
      g = Math.pow(g, 0.89) * 1.05;
      b = Math.pow(b, 0.91) * 1.01;

      // Soften / pull down harsh highlights while lifting shadows gently
      const compress = (v) => (v > 0.72 ? 0.72 + (v - 0.72) * 0.52 : v * 0.96 + 0.045);
      r = compress(r);
      g = compress(g);
      b = compress(b);

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const shadowW = 1 - smoothstep(0.08, 0.55, lum);
      const highW = smoothstep(0.45, 0.92, lum);

      // Split tone: cool green-cyan shadows + warm rose-peach highlights
      r += highW * 0.085 - shadowW * 0.035;
      g += highW * 0.02 + shadowW * 0.042;
      b += shadowW * 0.055 - highW * 0.05;

      // Film saturation & subtle organic grain
      const lum2 = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum2 + (r - lum2) * 1.16;
      g = lum2 + (g - lum2) * 1.1;
      b = lum2 + (b - lum2) * 1.04;

      const grain = (Math.random() - 0.5) * 0.055;
      r += grain;
      g += grain;
      b += grain;
    } else if (filterId === 'vintage') {
      // 2. General Vintage Aesthetic:
      // Lower contrast (-20), milky lifted black point, strong amber warmth (+25),
      // subtle green-yellow digicam tint, desaturated reds/blues (-18%), visible grain.
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // Desaturate modern colors first
      r = lum + (r - lum) * 0.76;
      g = lum + (g - lum) * 0.76;
      b = lum + (b - lum) * 0.76;

      // Lower contrast & lift black point noticeably (milky fade)
      r = contrastCurve(r, 0.76) * 0.88 + 0.11;
      g = contrastCurve(g, 0.76) * 0.88 + 0.1;
      b = contrastCurve(b, 0.76) * 0.86 + 0.08;

      // Golden amber warmth + subtle yellow-green digicam tint
      r += 0.085;
      g += 0.052;
      b -= 0.075;

      const grain = (Math.random() - 0.5) * 0.075;
      r += grain;
      g += grain;
      b += grain;
    } else if (filterId === 'bw') {
      // 3A. Dramatic High-Contrast Black & White (Noir / Silver-Halide):
      // Pure grayscale, Red/Orange channel filter (brightens skin, deepens blues),
      // slightly pulled exposure (-0.25 EV), high contrast (+45), medium-high grain.
      let lum = 0.52 * r + 0.38 * g + 0.1 * b;
      lum = Math.pow(Math.max(0, lum), 1.08);
      // Strong S-curve contrast for deep blacks & crisp whites
      lum = smoothstep(0.08, 0.92, lum) * 0.35 + contrastCurve(lum, 1.48) * 0.65;
      const grain = (Math.random() - 0.5) * 0.085;
      lum += grain;
      r = lum;
      g = lum;
      b = lum;
    } else if (filterId === 'mono') {
      // 3B. Classic Toned Monochrome (Silvertone / Cool-Selenium Archival Print):
      // Yellow-green channel weighting for smooth midtone transitions,
      // moderate-rich contrast, distinct cool silver-selenium single-hue tint, fine grain.
      let lum = 0.34 * r + 0.54 * g + 0.12 * b;
      lum = contrastCurve(lum, 1.22) + 0.02;
      const midW = Math.sin(Math.max(0, Math.min(1, lum)) * Math.PI);
      const grain = (Math.random() - 0.5) * 0.04;
      lum += grain;

      // Cool archival silver-selenium single-hue toning
      r = lum - midW * 0.045;
      g = lum - midW * 0.01;
      b = lum + midW * 0.065;
    } else if (filterId === 'kodak') {
      // 4. Kodak Gold 200 + Retro Date:
      // Punchy golden warmth, rich reds/yellows, gently lifted warm shadows, fine grain.
      r = Math.pow(r, 0.93) * 1.07 + 0.03;
      g = Math.pow(g, 0.96) * 1.03 + 0.015;
      b = Math.pow(b, 1.06) * 0.92;

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum + (r - lum) * 1.32;
      g = lum + (g - lum) * 1.22;
      b = lum + (b - lum) * 0.98;

      r = contrastCurve(r, 1.14);
      g = contrastCurve(g, 1.12);
      b = contrastCurve(b, 1.08);

      const grain = (Math.random() - 0.5) * 0.045;
      r += grain;
      g += grain;
      b += grain;
    }

    d[i] = clampByte(Math.round(r * 255));
    d[i + 1] = clampByte(Math.round(g * 255));
    d[i + 2] = clampByte(Math.round(b * 255));
  }
}

function drawSoftVignette(ctx, w, h, strength, tintColor = '0, 0, 0') {
  const grad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    Math.min(w, h) * 0.26,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.72
  );
  grad.addColorStop(0, `rgba(${tintColor}, 0)`);
  grad.addColorStop(1, `rgba(${tintColor}, ${strength})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawKodakDateStamp(ctx, w, h) {
  const dateText = formatKodakDate();
  const fontSize = Math.round(h * 0.072);
  ctx.save();
  ctx.font = `700 ${fontSize}px "VT323", "Courier New", monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  const padX = Math.round(w * 0.045);
  const padY = Math.round(h * 0.04);

  ctx.shadowColor = 'rgba(255, 78, 12, 0.92)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#FF5E14';
  ctx.fillText(dateText, w - padX, h - padY);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#FFA447';
  ctx.fillText(dateText, w - padX, h - padY);
  ctx.restore();
}

/**
 * Captures a frame from the live <video> element (1:1 square for Polaroid,
 * 4:3 for photo strip), applies mirror flip, bakes the selected analog
 * filter, and optionally stamps the Kodak date.
 */
export function captureFilteredFrame(
  videoEl,
  filterId,
  mirrored = true,
  aspectRatio = '4:3'
) {
  const vw = videoEl.videoWidth || 640;
  const vh = videoEl.videoHeight || 480;

  const isSquare = aspectRatio === '1:1';
  const targetRatio = isSquare ? 1 : 4 / 3;
  const srcRatio = vw / vh;
  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;

  if (srcRatio > targetRatio) {
    sw = vh * targetRatio;
    sx = (vw - sw) / 2;
  } else if (srcRatio < targetRatio) {
    sh = vw / targetRatio;
    sy = (vh - sh) / 2;
  }

  const outW = isSquare ? 900 : 960;
  const outH = isSquare ? 900 : 720;
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  ctx.save();
  if (mirrored) {
    ctx.translate(outW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, outW, outH);
  ctx.restore();

  const imageData = ctx.getImageData(0, 0, outW, outH);
  applyPixelFilter(imageData, filterId);
  ctx.putImageData(imageData, 0, 0);

  if (filterId === 'cpm35') {
    // Subtle luminous warm halation wash + gentle edge vignette
    ctx.fillStyle = 'rgba(255, 224, 204, 0.07)';
    ctx.fillRect(0, 0, outW, outH);
    drawSoftVignette(ctx, outW, outH, 0.22, '26, 36, 34');
  } else if (filterId === 'vintage') {
    drawSoftVignette(ctx, outW, outH, 0.36, '44, 28, 12');
  } else if (filterId === 'bw') {
    drawSoftVignette(ctx, outW, outH, 0.28, '0, 0, 0');
  } else if (filterId === 'mono') {
    drawSoftVignette(ctx, outW, outH, 0.34, '12, 18, 26');
  } else if (filterId === 'kodak') {
    drawSoftVignette(ctx, outW, outH, 0.2, '46, 26, 8');
    drawKodakDateStamp(ctx, outW, outH);
  }

  return canvas.toDataURL('image/png');
}
