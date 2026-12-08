function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawImageCover(ctx, img, dx, dy, dw, dh) {
  const srcRatio = img.width / img.height;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (srcRatio > dstRatio) {
    sw = img.height * dstRatio;
    sx = (img.width - sw) / 2;
  } else if (srcRatio < dstRatio) {
    sh = img.width / dstRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Composites the final Polaroid or 4-photo strip (selected Gen-Z background,
 * filtered photos with baked date stamp, caption, and Y2K stickers) onto a
 * high-resolution HTML5 <canvas> and triggers a PNG download.
 */
export async function exportPhotoboothPng({
  photos,
  layout,
  background,
  stickers,
  caption
}) {
  const isPolaroid = layout === 'polaroid';
  // Polaroid matches exact 21.0 x 25.2 cm template (18.6 x 18.6 cm square photo, 1.2 cm top/side borders, 5.4 cm bottom border)
  const width = isPolaroid ? 1050 : 760;
  const padX = isPolaroid ? 60 : 52;
  const padTop = isPolaroid ? 60 : 52;
  const gap = isPolaroid ? 0 : 28;
  const bottomArea = isPolaroid ? 270 : 170;

  const photoW = width - padX * 2; // 930px for Polaroid
  const photoH = isPolaroid ? photoW : Math.round(photoW * 0.75); // 1:1 square for Polaroid, 4:3 for strip
  const count = isPolaroid ? 1 : photos.length;
  const height = padTop + count * photoH + Math.max(0, count - 1) * gap + bottomArea; // 1260px for Polaroid

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. Background (solid or tiled texture)
  ctx.fillStyle = background.color || '#FAF5EA';
  ctx.fillRect(0, 0, width, height);

  if (background.type === 'texture' && background.textureUrl) {
    const texImg = await loadImage(background.textureUrl);
    // Scale pattern slightly so it looks crisp at high resolution
    const tileCanvas = document.createElement('canvas');
    const tileSize = 220;
    tileCanvas.width = tileSize;
    tileCanvas.height = tileSize;
    const tCtx = tileCanvas.getContext('2d');
    tCtx.drawImage(texImg, 0, 0, tileSize, tileSize);
    const pattern = ctx.createPattern(tileCanvas, 'repeat');
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
    }
  }

  // Subtle outer border for polish
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  // 2. Photos
  const loadedPhotos = await Promise.all(photos.map((src) => loadImage(src)));
  loadedPhotos.forEach((img, index) => {
    const y = padTop + index * (photoH + gap);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.14)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRectPath(ctx, padX - 4, y - 4, photoW + 8, photoH + 8, 12);
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, padX, y, photoW, photoH, isPolaroid ? 4 : 8);
    ctx.clip();
    drawImageCover(ctx, img, padX, y, photoW, photoH);
    ctx.restore();
  });

  // 3. Caption & mini signature in bottom margin
  const cleanCaption = (caption || '').trim();
  const bottomStart = padTop + count * photoH + Math.max(0, count - 1) * gap;
  const captionCenterY = bottomStart + bottomArea * 0.48;

  if (cleanCaption) {
    const fontSize = isPolaroid ? 56 : 42;
    try {
      if (document.fonts && document.fonts.load) {
        await document.fonts.load(`${fontSize}px "PumpkinHunter"`);
        await document.fonts.ready;
      }
    } catch {
      // Fall back gracefully if font API is unavailable
    }

    ctx.save();
    ctx.font = `${fontSize}px "PumpkinHunter", "Caveat", cursive`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (background.captionPill) {
      const metrics = ctx.measureText(cleanCaption);
      const pillW = Math.min(width - padX * 1.4, metrics.width + 64);
      const pillH = fontSize + 24;
      ctx.fillStyle = 'rgba(255, 253, 248, 0.9)';
      drawRoundedRectPath(
        ctx,
        width / 2 - pillW / 2,
        captionCenterY - pillH / 2,
        pillW,
        pillH,
        pillH / 2
      );
      ctx.fill();
    }

    ctx.fillStyle = background.textColor || '#1E1B18';
    ctx.fillText(cleanCaption, width / 2, captionCenterY, width - padX * 2);
    ctx.restore();
  } else {
    // Subtle Y2K photobooth stamp if caption left blank
    ctx.save();
    ctx.font = `600 ${isPolaroid ? 24 : 20}px "Fredoka", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = background.textColor || '#1E1B18';
    ctx.globalAlpha = 0.55;
    ctx.fillText('your photobooth', width / 2, captionCenterY);
    ctx.restore();
  }

  // 4. Stickers (normalized coordinates relative to frame width/height)
  for (const st of stickers) {
    try {
      const sImg = await loadImage(st.src);
      const drawW = st.sizeRatio * width;
      const drawH = drawW * (sImg.height / sImg.width || 1);
      const cx = st.xRatio * width;
      const cy = st.yRatio * height;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((st.rotation * Math.PI) / 180);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(sImg, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } catch {
      // Ignore failed sticker image load without blocking export
    }
  }

  // 5. Export PNG reliably across desktop and mobile browsers
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const filename = `your-photobooth-${stamp}.png`;

  const blob = await new Promise((resolve) => {
    if (canvas.toBlob) {
      canvas.toBlob((b) => resolve(b), 'image/png');
    } else {
      resolve(null);
    }
  });

  const dataUrl = canvas.toDataURL('image/png');
  const blobUrl = blob ? URL.createObjectURL(blob) : dataUrl;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

  // On phones (iOS Safari / Android Chrome), try native Share sheet first so user can "Save Image" to Photos
  if (isMobile && blob && typeof File !== 'undefined' && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'your photobooth'
        });
        return { method: 'share', blob, blobUrl, dataUrl, filename };
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { method: 'cancelled', blob, blobUrl, dataUrl, filename };
      }
      // Fall through to mobile save sheet / download fallback
    }
  }

  // Trigger standard file download (works on desktop & Android Chrome)
  const link = document.createElement('a');
  link.download = filename;
  link.href = blobUrl;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (!isMobile && blob) {
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  }

  return {
    method: isMobile ? 'mobile-fallback' : 'download',
    blob,
    blobUrl,
    dataUrl,
    filename
  };
}
