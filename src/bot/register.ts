<<<<<<< HEAD
import { REST, Routes } from 'discord.js';
import { env } from '../config/env';
import { slashCommands } from './commands';

export async function registerDiscordCommands(): Promise<void> {
  const rest = new REST({ version: '10' }).setToken(env.DISCORD_BOT_TOKEN);
  const body = slashCommands.map((cmd) => cmd.toJSON());

  if (env.DISCORD_GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_GUILD_ID), { body });
    console.log(`✅ [Discord] 길드(${env.DISCORD_GUILD_ID}) 슬래시 커맨드 ${body.length}개 등록 완료`);
  } else {
    await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), { body });
    console.log(`✅ [Discord] 글로벌 슬래시 커맨드 ${body.length}개 등록 완료`);
=======
import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import { env } from '../config/env';
import { slashCommands } from './commands';

const promoteCommand = new SlashCommandBuilder()
  .setName('승진')
  .setDescription('대상 유저의 디스코드 이름(직급 표기)만 변경합니다.')
  .addUserOption((opt) =>
    opt.setName('유저').setDescription('대상 유저').setRequired(true)
  )
  .addStringOption((opt) =>
    opt
      .setName('직급')
      .setDescription('지정할 직급 (비우면 한 단계 승진)')
      .setRequired(false)
  );

export async function registerDiscordCommands(): Promise<void> {
  const rest = new REST({ version: '10' }).setToken(env.DISCORD_BOT_TOKEN);

  const hasPromoteAlready = slashCommands.some((cmd) => cmd.name === '승진');
  const mergedCommands = hasPromoteAlready
    ? slashCommands
    : [...slashCommands, promoteCommand];

  const body = mergedCommands.map((cmd) => cmd.toJSON());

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
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  }
}

if (require.main === module) {
<<<<<<< HEAD
  registerDiscordCommands().then(() => process.exit(0)).catch((err) => {
    console.error('❌ 커맨드 등록 실패:', err);
    process.exit(1);
  });
=======
  registerDiscordCommands()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ 슬래시 커맨드 등록 실패:', err);
      process.exit(1);
    });
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
}
