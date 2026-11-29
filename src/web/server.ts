import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import path from 'path';
import { discordClient } from '../bot/instance';
import { env } from '../config/env';
import { prisma } from '../db/prisma';
import { adminRouter } from './routes/admin';
import { approvalsRouter } from './routes/approvals';
import { attendanceRouter } from './routes/attendance';
import { authRouter } from './routes/auth';

export function createWebApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '6mb' }));
  app.use(cookieParser());

  app.get('/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        ok: true,
        db: 'connected',
        bot: env.RUN_MODE === 'web' ? 'disabled' : discordClient.isReady() ? 'ready' : 'connecting',
        uptimeSec: Math.round(process.uptime()),
      });
    } catch {
      res.status(503).json({ ok: false, error: 'DB 연결 실패' });
    }
  });

  app.use('/auth', authRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/attendance', attendanceRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/approvals', approvalsRouter);

  const publicDir = path.join(process.cwd(), 'public');
  app.use(express.static(publicDir));

  app.get('*', (_req, res) => {
    res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('❌ Express 처리 오류:', err);
    res.status(500).json({ error: '서버 내부 오류가 발생했습니다.' });
  });

  return app;
}
