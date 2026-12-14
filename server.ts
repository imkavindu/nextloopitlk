import fs from 'node:fs';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import { handleContactSubmission } from './server/lib/contactHandler.js';
import { handleChatRequest } from './server/lib/chatHandler.js';
import { handleAuthHttp } from './server/lib/authHttp.js';
import { handleAdminRequest } from './server/lib/adminRouter.js';
import { handleMediaMultipartUpload } from './server/lib/admin/mediaHandler.js';
import { handlePublicRequest } from './server/lib/publicRouter.js';
import { renderSsrPage } from './server/lib/ssr.js';
import { getClientIp } from './server/lib/security.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');

// Baseline security headers for Express runtime
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.path.startsWith('/admin') || req.path.startsWith('/api')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
});

// Mount Better Auth and binary multipart uploads BEFORE express.json()
app.all('/api/auth/*', async (req, res) => {
  await handleAuthHttp(req, res);
});

app.post('/api/admin/media/upload', async (req, res) => {
  const clientIp = getClientIp(req.headers, req.ip || 'unknown');
  const result = await handleMediaMultipartUpload(req, clientIp);
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  res.status(result.status).json(result.body);
});

app.use(express.json({ limit: '512kb' }));

// Minimal health check — never expose environment variable metadata
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Contact form endpoint (shared with Vercel /api/contact.ts)
app.post('/api/contact', async (req, res) => {
  const clientIp = getClientIp(req.headers, req.ip || 'unknown');
  const result = await handleContactSubmission(req.body, clientIp);
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  res.status(result.status).json(result.body);
});

// AI Assistant endpoint (shared with Vercel /api/chat.ts)
app.post('/api/chat', async (req, res) => {
  const clientIp = getClientIp(req.headers, req.ip || 'unknown');
  const result = await handleChatRequest(req.body, clientIp);
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  res.status(result.status).json(result.body);
});

// Public CMS Content API + Dynamic Sitemap & RSS (shared with Vercel /api/public/[...route].ts)
app.get(['/sitemap.xml', '/rss.xml', '/api/public/*'], async (req, res) => {
  const subPath = req.path.startsWith('/api/public')
    ? req.path.slice('/api/public'.length) || '/'
    : req.path;

  const result = await handlePublicRequest({
    method: req.method,
    subPath,
    query: req.query as Record<string, string | string[] | undefined>,
    headers: req.headers,
  });

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  if (result.rawBody !== undefined) {
    return res.status(result.status).send(result.rawBody);
  }
  return res.status(result.status).json(result.body ?? {});
});

// Staff Admin API (shared with Vercel /api/admin/[...route].ts)
app.all('/api/admin/*', async (req, res) => {
  const subPath = req.path.slice('/api/admin'.length) || '/';
  const clientIp = getClientIp(req.headers, req.ip || 'unknown');
  const result = await handleAdminRequest({
    method: req.method,
    subPath,
    query: req.query as Record<string, string | string[] | undefined>,
    headers: req.headers,
    body: req.body,
    clientIp,
  });
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  res.status(result.status).json(result.body);
});

async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production' && !process.env.VERCEL;

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      if (req.path === '/admin' || req.path.startsWith('/admin/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
        res.setHeader('Cache-Control', 'no-store');
        const rawHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(transformed);
      }
      try {
        const rawHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const result = await renderSsrPage({
          pathname: req.path,
          query: req.query as Record<string, string | string[] | undefined>,
          headers: req.headers,
          templateHtml: transformed,
        });
        for (const [k, v] of Object.entries(result.headers)) {
          res.setHeader(k, v);
        }
        if (result.status >= 300 && result.status < 400 && result.headers.Location) {
          return res.status(result.status).end();
        }
        return res.status(result.status).send(result.html || '');
      } catch (err) {
        return next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      if (req.path === '/admin' || req.path.startsWith('/admin/')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
        res.setHeader('Cache-Control', 'no-store');
        const appHtml = fs.existsSync(path.join(distPath, 'app.html'))
          ? path.join(distPath, 'app.html')
          : path.join(distPath, 'index.html');
        return res.sendFile(appHtml);
      }
      try {
        const result = await renderSsrPage({
          pathname: req.path,
          query: req.query as Record<string, string | string[] | undefined>,
          headers: req.headers,
        });
        for (const [k, v] of Object.entries(result.headers)) {
          res.setHeader(k, v);
        }
        if (result.status >= 300 && result.status < 400 && result.headers.Location) {
          return res.status(result.status).end();
        }
        return res.status(result.status).send(result.html || '');
      } catch (err) {
        return next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    console.log(`Environment: ${isDev ? 'development' : 'production'}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});

export default app;
