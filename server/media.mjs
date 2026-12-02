import express from 'express';
import ImageKit from '@imagekit/nodejs';
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const ADMIN_UID = 'paQi4R2liKhkGCch2RbDNCDSXuA3';
const ENDPOINT = 'https://ik.imagekit.io/5billionstars/';
const safeUrl = value => typeof value === 'string' && value.startsWith(ENDPOINT);

export function createMediaApp(config = process.env, dependencies = {}) {
  const app = express();
  app.disable('x-powered-by');
  const origins = new Set((config.MEDIA_ALLOWED_ORIGINS || 'http://localhost:4200').split(',').map(v => v.trim()).filter(Boolean));
  let client = dependencies.client;
  const getClient = () => client ??= new ImageKit({ privateKey: config.IMAGEKIT_PRIVATE_KEY, timeout: 15000, maxRetries: 1 });
  const verify = dependencies.verifyToken || (async token => {
    const firebaseApp = getApps().find(a => a.name === 'media-server') || initializeApp({ credential: applicationDefault(), projectId: 'billionstars-5077e' }, 'media-server');
    return getAuth(firebaseApp).verifyIdToken(token, true);
  });
  const limits = new Map();
  app.use('/api/media', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.vary('Origin');
    const origin = req.get('Origin');
    if (origin && !origins.has(origin)) return res.status(403).json({ error: 'Website origin is not allowed.' });
    if (origin) res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
  app.use('/api/media', async (req, res, next) => {
    const token = /^Bearer (\S+)$/.exec(req.get('Authorization') || '')?.[1];
    if (!token) return res.status(401).json({ error: 'Please sign in to upload media.' });
    let identity;
    try { identity = await verify(token); } catch { return res.status(401).json({ error: 'Your login expired. Please sign in again.' }); }
    if (identity.uid !== ADMIN_UID) return res.status(403).json({ error: 'Admin access is required.' });
    if (!config.IMAGEKIT_PRIVATE_KEY || !config.IMAGEKIT_PUBLIC_KEY) return res.status(503).json({ error: 'ImageKit uploads are not configured on the server.' });
    const now = Date.now();
    for (const [key, entry] of limits) if (entry.until <= now) limits.delete(key);
    const key = `${identity.uid}:${req.path === '/auth' ? 'auth' : 'library'}`;
    const limit = limits.get(key) || { count: 0, until: now + 60000 };
    limits.set(key, limit);
    if (++limit.count > (req.path === '/auth' ? 20 : 120)) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((limit.until - now) / 1000))));
      return res.status(429).json({ error: 'Too many requests. Try again in a minute.' });
    }
    next();
  });
  app.get('/api/media/auth', (req, res, next) => {
    try {
      const { token, expire, signature } = getClient().helper.getAuthenticationParameters(randomUUID(), Math.floor(Date.now() / 1000) + 300);
      res.json({ token, expire, signature, publicKey: config.IMAGEKIT_PUBLIC_KEY });
    } catch (error) { next(error); }
  });
  app.get('/api/media', async (req, res, next) => {
    const page = Number(req.query.page ?? 1), type = req.query.type ?? 'all';
    if (!Number.isSafeInteger(page) || page < 1 || page > 1000 || !['all', 'image', 'video'].includes(type)) return res.status(400).json({ error: 'Invalid media filter or page.' });
    try {
      const limit = 24;
      const files = await getClient().assets.list({ skip: (page - 1) * limit, limit, sort: 'DESC_CREATED', type: 'file', ...(type !== 'all' ? { fileType: type === 'video' ? 'non-image' : 'image' } : {}) });
      const mediaKind = file => file.fileType === 'image' ? 'image' : file.mime?.startsWith('video/') || /\.(mp4|webm)(?:$|\?)/i.test(file.url || '') ? 'video' : null;
      const items = files.filter(file => mediaKind(file) && safeUrl(file.url) && file.fileId && !file.isPrivateFile && file.isPublished !== false && (type === 'all' || mediaKind(file) === type)).map(file => ({
        fileId: file.fileId, name: file.name, url: file.url, thumbnailUrl: safeUrl(file.thumbnail) ? file.thumbnail : mediaKind(file) === 'video' ? `${file.url}/ik-thumbnail.jpg` : file.url,
        kind: mediaKind(file), size: file.size, width: file.width ?? null, height: file.height ?? null
      }));
      res.json({ items, page, hasMore: files.length === limit });
    } catch (error) { next(error); }
  });
  app.use('/api/media', (req, res) => res.status(404).json({ error: 'Media endpoint not found.' }));
  app.use((error, req, res, next) => {
    // Provider errors can include request details. Never return keys or full errors.
    res.status(502).json({ error: 'ImageKit is unavailable. Please try again.' });
  });
  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.MEDIA_PORT || 3000);
  createMediaApp().listen(port, () => console.log(`Media server listening on port ${port}`));
}
