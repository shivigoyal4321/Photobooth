# Photobooth

An aesthetic Y2K and GenZ web photobooth built with React, HTML5 Canvas, CSS3, and Node.js. Capture single Polaroids or four photo strips directly from your webcam with live analog film previews, customizable frame textures, draggable stickers, custom caption typography, and high resolution PNG export. try- https://photobooth-coral-omega.vercel.app/

## Tech Stack

1. Frontend: React 18 (pure JavaScript), Vite, HTML5, and standard CSS3 without TypeScript, Tailwind, or external UI component libraries.
2. Camera and Live Previews: Browser MediaDevices API (`getUserMedia`) combined with inline SVG color matrices and CSS atmosphere overlays for real time analog film previews.
3. Image Baking and Export: Offscreen HTML5 `<canvas>` pixel manipulation to bake analog film grades, retro LED date stamps, tiled frame textures, rotated and scaled PNG stickers, and custom captions into a downloadable PNG file.
4. Client Storage: Browser IndexedDB persistence so captured photos, placed stickers, selected frame backgrounds, captions, and camera settings stay intact across page reloads until Retake is clicked.
5. Backend: Lightweight Node.js and Express server serving the production React bundle and static assets (page background, frame textures, sticker PNGs, cursor graphic, and custom `.otf` font).

## Features

1. Compact webcam viewfinder with Start Camera, Stop Camera, Mirror toggle, flash effect, and Capture button.
2. Five analog film filters: CPM35, Vintage, B/W, Mono, and Kodak with automatic retro digital date stamping.
3. Single Polaroid and four photo strip capture layouts with an Off or 3s countdown timer.
4. Post capture editor with multiple frame backgrounds (classic cream, classic white, polka dots, pastel stripes, monochrome diagonal stripes, blue denim, olive canvas, and star borders).
5. Interactive Y2K transparent cutout stickers supporting drag, resize, rotate, and double click removal, paired with an editable caption rendered in the PumpkinHunter font.
6. Responsive layout for desktop and mobile browsers, plus a custom pink arrow cursor across the site.

## Run Locally

```powershell
git clone https://github.com/shivigoyal4321/Photobooth.git
cd Photobooth
npm install
npm run build
npm start
```

Open `http://localhost:3000` in your browser and allow camera permission when prompted.

#photobooth #y2k #genz #react #javascript #nodejs #express #html5canvas #webcam #vintagefilter #kodak #cpm35 #polaroid #photostrip #webdev #frontend #opensource
