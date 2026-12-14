import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StoredProfile {
  id: string;
  filename: string;
  xml: string;
  createdAt: number;
  expiresAt: number;
}

const PROFILE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_STORED_PROFILES = 60;
const profileStore = new Map<string, StoredProfile>();

function pruneExpiredProfiles() {
  const now = Date.now();
  for (const [id, entry] of profileStore.entries()) {
    if (entry.expiresAt <= now) {
      profileStore.delete(id);
    }
  }
  while (profileStore.size > MAX_STORED_PROFILES) {
    const oldestKey = profileStore.keys().next().value;
    if (!oldestKey) break;
    profileStore.delete(oldestKey);
  }
}

function sanitizeFilename(input: string): string {
  const base = input
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const safe = base || 'iphone-theme';
  return safe.endsWith('.mobileconfig') ? safe : `${safe}.mobileconfig`;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '25mb' }));

  // Store a generated iOS .mobileconfig temporarily so iOS Safari can download it with the native MIME type
  app.post('/api/profiles', (req, res) => {
    try {
      pruneExpiredProfiles();
      const { xml, filename } = req.body as { xml?: unknown; filename?: unknown };

      if (typeof xml !== 'string' || xml.trim().length < 50 || !xml.includes('<plist')) {
        return res.status(400).json({ error: 'Nội dung hồ sơ .mobileconfig không hợp lệ.' });
      }
      if (xml.length > 24 * 1024 * 1024) {
        return res.status(413).json({ error: 'Hồ sơ quá lớn (tối đa 24MB). Hãy giảm bớt số lượng biểu tượng.' });
      }

      const id = crypto.randomBytes(10).toString('hex');
      const safeFilename = sanitizeFilename(typeof filename === 'string' ? filename : 'iphone-theme.mobileconfig');
      const now = Date.now();

      profileStore.set(id, {
        id,
        filename: safeFilename,
        xml,
        createdAt: now,
        expiresAt: now + PROFILE_TTL_MS,
      });

      return res.json({
        id,
        filename: safeFilename,
        downloadPath: `/api/profiles/${id}.mobileconfig`,
        expiresAt: now + PROFILE_TTL_MS,
        sizeBytes: Buffer.byteLength(xml, 'utf8'),
      });
    } catch (err) {
      console.error('Failed to store mobileconfig profile:', err);
      return res.status(500).json({ error: 'Không thể tạo liên kết tải hồ sơ.' });
    }
  });

  // Serve the .mobileconfig with Apple's exact MIME type so iOS Safari prompts native profile installation
  app.get('/api/profiles/:idWithExt', (req, res) => {
    pruneExpiredProfiles();
    const rawParam = req.params.idWithExt || '';
    const id = rawParam.replace(/\.mobileconfig$/i, '');

    if (!/^[a-f0-9]{20}$/i.test(id)) {
      return res.status(400).send('Mã hồ sơ không hợp lệ.');
    }

    const entry = profileStore.get(id);
    if (!entry) {
      return res
        .status(404)
        .send('Hồ sơ đã hết hạn hoặc không tồn tại. Vui lòng tạo lại hồ sơ mới trong ThemeDock.');
    }

    res.setHeader('Content-Type', 'application/x-apple-aspen-config; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${entry.filename}"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.send(entry.xml);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(__dirname, 'dist'));

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ThemeDock server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
