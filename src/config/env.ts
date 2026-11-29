import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  RUN_MODE: z.enum(['all', 'web', 'bot']).default('all'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL이 설정되지 않았습니다.'),
  SESSION_SECRET: z.string().min(16, 'SESSION_SECRET은 최소 16자 이상이어야 합니다.'),
  DISCORD_BOT_TOKEN: z.string().min(1, 'DISCORD_BOT_TOKEN이 설정되지 않았습니다.'),
  DISCORD_CLIENT_ID: z.string().min(1, 'DISCORD_CLIENT_ID가 설정되지 않았습니다.'),
  DISCORD_CLIENT_SECRET: z.string().min(1, 'DISCORD_CLIENT_SECRET이 설정되지 않았습니다.'),
  DISCORD_REDIRECT_URI: z.string().url('DISCORD_REDIRECT_URI는 올바른 URL이어야 합니다.'),
  DISCORD_GUILD_ID: z.string().optional().default(''),
<<<<<<< HEAD
  DISCORD_LOG_CHANNEL_ID: z.string().optional().default(''),
=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  INITIAL_ADMIN_DISCORD_ID: z.string().optional().default(''),
  AUTO_APPROVE_REGISTRATION: z
    .string()
    .optional()
    .default('false')
    .transform((v) => v.toLowerCase() === 'true'),
});

const parsed = envSchema.safeParse(process.env);
<<<<<<< HEAD
if (!parsed.success) {
  console.error('❌ 환경변수 오류:', parsed.error.issues);
  process.exit(1);
}
export const env = parsed.data;
=======

if (!parsed.success) {
  console.error('❌ 환경변수 설정 오류:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
