import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import type { Db } from './db.js';
import { createRepo } from './repo.js';
import { publicRouter } from './routes/public.js';
import { adminRouter, authRouter } from './routes/admin.js';
import { requireCsrfHeader } from './auth.js';

export function createApp(db: Db) {
  const repo = createRepo(db);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  // CORS solo para los orígenes configurados (en producción lo normal es servir front y API en el mismo dominio).
  app.use('/api', (req, res, next) => {
    const origin = req.get('Origin');
    if (origin && config.corsOrigins.includes(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Credentials', 'true');
      res.set('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
      res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
      res.set('Vary', 'Origin');
      if (req.method === 'OPTIONS') return void res.status(204).end();
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', requireCsrfHeader);

  app.get('/api/health', (_req, res) => void res.json({ ok: true }));
  app.use('/api/auth', authRouter());
  app.use('/api/admin', adminRouter(repo));
  app.use('/api', publicRouter(repo));
  app.use('/api', (_req, res) => void res.status(404).json({ error: 'No encontrado' }));

  // Si se indica STATIC_DIR, sirve también el build del front (SPA).
  if (config.staticDir && existsSync(config.staticDir)) {
    const dir = path.resolve(config.staticDir);
    app.use(express.static(dir, { index: false, maxAge: '1h' }));
    app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(dir, 'index.html')));
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  });

  return app;
}
