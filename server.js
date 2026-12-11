const path = require('path');
// UPDATED: .env is in the project root beside this server.js.
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('express-async-errors'); // lets async route handlers forward errors to the error handler
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const { connect, mongoose } = require('./database/connection');
const { ensureDefaults } = require('./database/bootstrap');

const { JWT_SECRET, MONGODB_URI, PORT = 3000, NODE_ENV } = process.env;
if (!JWT_SECRET || JWT_SECRET.length < 24 || JWT_SECRET.startsWith('change-me')) {
  if (NODE_ENV === 'production') {
    console.error('FATAL: set a strong JWT_SECRET in your environment.');
    process.exit(1);
  }
  console.warn('WARNING: using a weak JWT_SECRET. Set a long random value before deploying.');
}
if (!MONGODB_URI) {
  console.error('FATAL: MONGODB_URI is not set (copy .env.example to .env).');
  process.exit(1);
}

// UPDATED: frontend is a sibling folder of this root-level server.js.
const FRONTEND_DIR = path.join(__dirname, 'frontend');
// Keep uploads in backend/uploads, matching the existing Docker directory.
const UPLOADS_DIR = path.join(__dirname, 'backend', 'uploads');
const app = express();
app.set('trust proxy', 1); // correct client IPs / secure cookies behind Nginx, Render, Railway, etc.

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      // The design uses the Tailwind Play CDN, which injects styles at runtime.
      scriptSrc: ["'self'", 'https://cdn.tailwindcss.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      mediaSrc: ["'self'", 'https:', 'blob:'],
      frameSrc: ["'self'", 'https://www.youtube.com', 'https://www.youtube-nocookie.com', 'https://player.vimeo.com', 'https://www.facebook.com', 'https://web.facebook.com'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Health check (used by Docker / Render / Railway / load balancers)
app.get('/healthz', (req, res) => {
  const up = mongoose.connection.readyState === 1;
  res.status(up ? 200 : 503).json({ status: up ? 'ok' : 'db-unavailable' });
});

// API
app.use('/api', require('./backend/routes/public'));
app.use('/api/admin/auth', require('./backend/routes/auth'));
app.use('/api/admin', require('./backend/routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Static files
app.use('/uploads', express.static(UPLOADS_DIR, {
  maxAge: '7d',
  setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
}));
app.use('/admin', express.static(path.join(FRONTEND_DIR, 'admin')));
// /careers/ and /downloads/ (trailing slash) -> /careers and /downloads
app.use((req, res, next) => (req.path === '/careers/' || req.path === '/downloads/' ? res.redirect(301, req.path.slice(0, -1)) : next()));
// extensions: ['html'] lets /careers and /downloads open careers.html and downloads.html
app.use(express.static(FRONTEND_DIR, { extensions: ['html'] }));

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(', ') });
  if (err.code === 11000) return res.status(409).json({ error: 'That email address is already in use.' });
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  console.error(err);
  res.status(500).json({ error: NODE_ENV === 'production' ? 'Server error' : err.message });
});

connect(MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    await ensureDefaults();
    app.listen(PORT, () => {
      console.log(`Website  → http://localhost:${PORT}`);
      console.log(`Admin    → http://localhost:${PORT}/admin/`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
