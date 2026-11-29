import { Server } from 'http';
import { discordClient, startDiscordBot } from './bot/client';
import { env } from './config/env';
import { prisma } from './db/prisma';
import { createWebApp } from './web/server';

async function bootstrap() {
  console.log(`🚀 시스템 시작 (RUN_MODE=${env.RUN_MODE}, NODE_ENV=${env.NODE_ENV})`);
<<<<<<< HEAD
=======

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  await prisma.$connect();
  console.log('✅ PostgreSQL 데이터베이스 연결 완료');

  let server: Server | null = null;
<<<<<<< HEAD
=======

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  if (env.RUN_MODE === 'all' || env.RUN_MODE === 'web') {
    const app = createWebApp();
    server = app.listen(env.PORT, '0.0.0.0', () => {
      console.log(`🌐 인트라넷 웹 서버 실행 중: http://0.0.0.0:${env.PORT}`);
    });
  }
<<<<<<< HEAD
=======

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  if (env.RUN_MODE === 'all' || env.RUN_MODE === 'bot') {
    await startDiscordBot();
  }

  const shutdown = async (signal: string) => {
    console.log(`\n🛑 ${signal} 수신 - 안전 종료 중...`);
<<<<<<< HEAD
    if (server) await new Promise<void>((resolve) => server!.close(() => resolve()));
    if (discordClient.isReady()) await discordClient.destroy();
    await prisma.$disconnect();
    process.exit(0);
  };
=======
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
    }
    if (discordClient.isReady()) {
      await discordClient.destroy();
    }
    await prisma.$disconnect();
    process.exit(0);
  };

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('❌ 치명적 시작 오류:', err);
  process.exit(1);
<<<<<<< HEAD
});
=======
});
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
