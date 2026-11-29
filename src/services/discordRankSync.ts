import { Client } from 'discord.js';
import { formatDiscordNickname } from '../constants/ranks';

export async function syncDiscordNickname(params: {
  client: Client;
  guildId: string;
  discordUserId: string;
  newRankName: string;
  fallbackName?: string;
}): Promise<{ ok: boolean; nickname?: string; error?: string }> {
  const { client, guildId, discordUserId, newRankName, fallbackName } = params;

  try {
    const guild = await client.guilds.fetch(guildId);
    const member = await guild.members.fetch(discordUserId);

    const currentName =
      member.nickname ??
      member.user.globalName ??
      member.user.username ??
      fallbackName ??
      '직원';

    const nextNickname = formatDiscordNickname(currentName, newRankName);
    await member.setNickname(nextNickname);

    return { ok: true, nickname: nextNickname };
  } catch (err: any) {
    return {
      ok: false,
      error: err?.message ?? String(err),
    };
  }
}
