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
const dataDir = path.join(__dirname, 'data');
const reviewsFile = path.join(dataDir, 'reviews.json');

function readReviews() {
  try {
    if (!fs.existsSync(reviewsFile)) return [];
    const raw = fs.readFileSync(reviewsFile, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeReviews(reviews) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(reviewsFile, JSON.stringify(reviews, null, 2), 'utf8');
}

app.use(express.json({ limit: '64kb' }));

// Serve custom page background, strip textures, and Y2K sticker PNGs
app.use('/assets', express.static(publicAssetsDir));

// Health endpoint for verification
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'y2k-photobooth' });
});

// Reviews endpoints
app.get('/api/reviews', (_req, res) => {
  res.json({ reviews: readReviews() });
});

app.post('/api/reviews', (req, res) => {
  const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!rawName || !rawMessage) {
    res.status(400).json({ error: 'Please enter both your name and a review.' });
    return;
  }

  const name = rawName.slice(0, 40);
  const message = rawMessage.slice(0, 240);

  const newReview = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    message,
    createdAt: new Date().toISOString()
  };

  const existing = readReviews();
  const updated = [newReview, ...existing].slice(0, 200);
  writeReviews(updated);

  res.status(201).json({ review: newReview, reviews: updated });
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
