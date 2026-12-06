import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const publicAssetsDir = path.join(__dirname, 'public', 'assets');
const distDir = path.join(__dirname, 'dist');

// Serve custom page background, strip textures, and Y2K sticker PNGs
app.use('/assets', express.static(publicAssetsDir));

// Health endpoint for verification
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'y2k-photobooth' });
});

// Serve built React app in production
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.get('*', (_req, res) => {
    res
      .status(200)
      .send(
        'Photobooth server is running. Run "npm run build" first to serve the React app from Express, or run "npm run dev" for Vite dev mode.'
      );
  });
}

app.listen(PORT, () => {
  console.log(`Photobooth server listening at http://localhost:${PORT}`);
});
