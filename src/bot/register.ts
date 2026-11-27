import { REST, Routes } from 'discord.js';
import { env } from '../config/env';
import { slashCommands } from './commands';

export async function registerDiscordCommands(): Promise<void> {
  const rest = new REST({ version: '10' }).setToken(env.DISCORD_BOT_TOKEN);
  const body = slashCommands.map((cmd) => cmd.toJSON());

  if (env.DISCORD_GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID), {
      body,
    });
    console.log(`✅ [Discord] 길드(${env.DISCORD_GUILD_ID}) 슬래시 커맨드 ${body.length}개 등록 완료`);
  } else {
    await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), {
      body,
    });
    console.log(`✅ [Discord] 글로벌 슬래시 커맨드 ${body.length}개 등록 완료 (반영에 최대 1시간 소요 가능)`);
  }
}

if (require.main === module) {
  registerDiscordCommands()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ 슬래시 커맨드 등록 실패:', err);
      process.exit(1);
    });
}