import { AttachmentBuilder, EmbedBuilder } from 'discord.js';
import { discordClient } from '../bot/instance';
import { env } from '../config/env';
import { prisma } from '../db/prisma';

const LOG_CHANNEL_KEY = 'discord_log_channel_id';

export async function setDiscordLogChannelId(channelId: string): Promise<void> {
  await prisma.systemSetting.upsert({
    where: { key: LOG_CHANNEL_KEY },
    update: { value: channelId },
    create: { key: LOG_CHANNEL_KEY, value: channelId },
  });
}

export async function getDiscordLogChannelId(): Promise<string | null> {
  const row = await prisma.systemSetting.findUnique({ where: { key: LOG_CHANNEL_KEY } });
  if (row?.value) return row.value;
  return env.DISCORD_LOG_CHANNEL_ID?.trim() || null;
}

export interface AuditLogInput {
  source: '사내사이트' | '디스코드';
  title: string;
  description?: string;
  color?: number;
  fields?: Array<{ name: string; value: string; inline?: boolean }>;
  imageDataUrl?: string | null;
}

export async function sendDiscordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    if (!discordClient.isReady()) return;
    const channelId = await getDiscordLogChannelId();
    if (!channelId) return;

    const channel = await discordClient.channels.fetch(channelId);
    if (!channel || !channel.isTextBased() || !('send' in channel)) return;

    const embed = new EmbedBuilder()
      .setColor(input.color ?? 0x3182f6)
      .setTitle(`[${input.source}] ${input.title}`)
      .setTimestamp();

    if (input.description) embed.setDescription(input.description);
    if (input.fields && input.fields.length > 0) embed.addFields(input.fields);

    const files: AttachmentBuilder[] = [];
    if (input.imageDataUrl && input.imageDataUrl.startsWith('data:image/')) {
      const match = input.imageDataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
      if (match) {
        const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
        const buffer = Buffer.from(match[2], 'base64');
        const filename = `proof.${ext}`;
        files.push(new AttachmentBuilder(buffer, { name: filename }));
        embed.setImage(`attachment://${filename}`);
      }
    }

    await channel.send({ embeds: [embed], files });
  } catch (err) {
    console.warn('⚠️ 디스코드 내부 로그 전송 실패:', err);
  }
}
