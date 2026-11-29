import { Message, PermissionFlagsBits } from "discord.js";
import { COMPANY_RANKS, findRankByName } from "../constants/ranks";
import { syncDiscordNickname } from "../services/discordRankSync";

// Prisma 클라이언트를 쓰는 경우 프로젝트의 prisma 인스턴스를 import 하세요.
// import { prisma } from "../db/prisma";

export async function handleRankShortcutMessage(message: Message, prisma: any) {
  if (message.author.bot || !message.guild) return;

  const targetUser = message.mentions.users.first();
  if (!targetUser) return;

  const content = message.content;

  // 직급 키워드 포함 여부 확인 (12단계 중 하나)
  const matchedRank = COMPANY_RANKS.find((r) => {
    const pattern = new RegExp(`(^|\\s|@\\S+\\s*)${r.name}(?:\\s|으로|로|직급|계급|$)`);
    return pattern.test(content);
  });

  if (!matchedRank) return;

  // 권한 체크: 관리자 권한 또는 관리자 역할/직급 보유자만 허용
  const isAdminMember =
    message.member?.permissions.has(PermissionFlagsBits.Administrator) ||
    message.member?.permissions.has(PermissionFlagsBits.ManageGuild);

  if (!isAdminMember) {
    await message.reply("❌ 직급 변경은 관리자만 실행할 수 있습니다.");
    return;
  }

  const rankObj = findRankByName(matchedRank.name);
  if (!rankObj) return;

  // "이유:..." 또는 "사유:..." 추출
  const reasonMatch = content.match(/(?:이유|사유)\s*[:：]\s*(.+)$/i);
  const reason = reasonMatch?.[1]?.trim() || "관리자 직급 변경";

  const guildId = process.env.DISCORD_GUILD_ID || message.guild.id;

  // 1. DB 직원 직급 업데이트 (테이블/컬럼명은 실제 스키마에 맞게 확인)
  const updatedEmployee = await prisma.employee.update({
    where: { discordId: targetUser.id },
    data: {
      rank: rankObj.name,
      rankLevel: rankObj.level,
    },
  });

  // 2. 디스코드 닉네임 동기화
  const syncResult = await syncDiscordNickname({
    client: message.client,
    guildId,
    discordUserId: targetUser.id,
    newRankName: rankObj.name,
    fallbackName: updatedEmployee.name,
  });

  if (!syncResult.ok) {
    await message.reply(
      `⚠️ DB 직급은 **${rankObj.name}**으로 변경됐지만 디스코드 닉네임 변경에 실패했습니다.\n사유: \`${syncResult.error}\`\n(봇 역할이 대상 유저 역할보다 위에 있는지, Manage Nicknames 권한이 있는지 확인해 주세요.)`
    );
    return;
  }

  await message.reply(
    `✅ **${targetUser.username}** 님의 직급이 **${rankObj.name}** (Lv.${rankObj.level})으로 변경되었습니다.\n` +
      `• 변경 닉네임: \`${syncResult.nickname}\`\n` +
      `• 사유: ${reason}`
  );
}
