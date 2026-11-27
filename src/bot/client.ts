import {
  ChatInputCommandInteraction,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  Message,
  MessageFlags,
  PermissionFlagsBits,
} from 'discord.js';
import { EmployeeRole, EmployeeStatus } from '@prisma/client';
import { env } from '../config/env';
import { COMPANY_RANKS, findRankByName } from '../constants/ranks';
import { prisma } from '../db/prisma';
import { syncDiscordNickname } from '../services/discordRankSync';
import { generateAuthToken, generateEmployeeCode } from '../utils/crypto';
import { isValidHttpUrl } from '../utils/serializer';
import { formatKstDateTime, getKstDateString } from '../utils/time';
import { registerDiscordCommands } from './register';

export const discordClient = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const ROLE_LABELS: Record<EmployeeRole, string> = {
  STAFF: '일반 직원',
  MANAGER: '매니저',
  EXECUTIVE: '고위직(임원)',
  ADMIN: '최고관리자',
};

const STATUS_LABELS: Record<EmployeeStatus, string> = {
  PENDING: '승인 대기',
  ACTIVE: '활성(재직)',
  INACTIVE: '비활성',
};

async function handleRegister(interaction: ChatInputCommandInteraction) {
  const name = interaction.options.getString('이름', true).trim();
  const position = interaction.options.getString('직급', true).trim();
  const discordId = interaction.user.id;
  const discordUsername = interaction.user.username;
  const avatarUrl = interaction.user.displayAvatarURL({ size: 256 });

  const existing = await prisma.employee.findUnique({ where: { discordId } });
  if (existing) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content:
        `이미 등록된 계정입니다.\n` +
        `- 사번: \`${existing.employeeCode}\`\n` +
        `- 이름/직급: **${existing.name}** (${existing.position})\n` +
        `- 상태: **${STATUS_LABELS[existing.status]}**\n` +
        `- 인증 토큰 확인: \`/내정보\` 명령어를 사용해 주세요.`,
    });
    return;
  }

  const activeAdminCount = await prisma.employee.count({
    where: { role: { in: ['ADMIN', 'EXECUTIVE'] }, status: 'ACTIVE' },
  });
  const isDiscordServerAdmin = Boolean(
    interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)
  );
  const isBootstrapAdmin =
    (env.INITIAL_ADMIN_DISCORD_ID && discordId === env.INITIAL_ADMIN_DISCORD_ID) ||
    (activeAdminCount === 0 && isDiscordServerAdmin);

  const role: EmployeeRole = isBootstrapAdmin ? 'ADMIN' : 'STAFF';
  const status: EmployeeStatus =
    isBootstrapAdmin || env.AUTO_APPROVE_REGISTRATION ? 'ACTIVE' : 'PENDING';

  const authToken = generateAuthToken();
  const employeeCode = generateEmployeeCode();

  const created = await prisma.employee.create({
    data: {
      employeeCode,
      discordId,
      discordUsername,
      avatarUrl,
      name,
      position,
      role,
      status,
      authToken,
    },
  });

  const embed = new EmbedBuilder()
    .setColor(status === 'ACTIVE' ? 0x10b981 : 0xf59e0b)
    .setTitle(status === 'ACTIVE' ? '✅ 직원 등록 완료' : '⏳ 직원 등록 신청 완료 (승인 대기)')
    .addFields(
      { name: '사번', value: `\`${created.employeeCode}\``, inline: true },
      { name: '이름 / 직급', value: `${created.name} (${created.position})`, inline: true },
      { name: '권한 / 상태', value: `${ROLE_LABELS[created.role]} / ${STATUS_LABELS[created.status]}`, inline: true },
      {
        name: '보안 인증 토큰 (타인 공유 금지)',
        value: `||\`${created.authToken}\`||`,
        inline: false,
      },
      {
        name: '인트라넷 접속 안내',
        value:
          status === 'ACTIVE'
            ? '웹 인트라넷에서 **"디스코드로 로그인"** 버튼 또는 위 토큰으로 로그인할 수 있습니다.'
            : '관리자가 `/직원승인` 또는 관리자 웹 대시보드에서 승인하면 인트라넷 로그인이 가능합니다.',
      }
    )
    .setTimestamp();

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

async function handleMyInfo(interaction: ChatInputCommandInteraction) {
  const emp = await prisma.employee.findUnique({
    where: { discordId: interaction.user.id },
  });

  if (!emp) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '등록된 직원 정보가 없습니다. 먼저 `/직원등록` 명령어로 등록해 주세요.',
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle('🪪 내 직원 정보')
    .addFields(
      { name: '사번', value: `\`${emp.employeeCode}\``, inline: true },
      { name: '이름 / 직급', value: `${emp.name} (${emp.position})`, inline: true },
      { name: '권한 / 상태', value: `${ROLE_LABELS[emp.role]} / ${STATUS_LABELS[emp.status]}`, inline: true },
      { name: '개인 인증 토큰', value: `||\`${emp.authToken}\`||`, inline: false }
    )
    .setTimestamp();

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

async function handleReissueToken(interaction: ChatInputCommandInteraction) {
  const emp = await prisma.employee.findUnique({
    where: { discordId: interaction.user.id },
  });

  if (!emp) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '등록된 직원이 아닙니다. 먼저 `/직원등록`을 진행해 주세요.',
    });
    return;
  }

  const newToken = generateAuthToken();
  await prisma.employee.update({
    where: { id: emp.id },
    data: { authToken: newToken },
  });

  await interaction.reply({
    flags: MessageFlags.Ephemeral,
    content: `🔑 새 인트라넷 인증 토큰이 발급되었습니다:\n||\`${newToken}\`||\n(기존 토큰은 즉시 만료되었습니다.)`,
  });
}

async function handleClockIn(interaction: ChatInputCommandInteraction) {
  const emp = await prisma.employee.findUnique({
    where: { discordId: interaction.user.id },
  });

  if (!emp) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '미등록 사용자입니다. `/직원등록`을 먼저 진행해 주세요.',
    });
    return;
  }
  if (emp.status !== 'ACTIVE') {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: `현재 계정 상태가 **${STATUS_LABELS[emp.status]}**이므로 출근 체크를 할 수 없습니다.`,
    });
    return;
  }

  const openShift = await prisma.attendanceLog.findFirst({
    where: { employeeId: emp.id, clockOutAt: null },
  });
  if (openShift) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: `이미 출근 중입니다. (출근 시각: ${formatKstDateTime(openShift.clockInAt)})`,
    });
    return;
  }

  const workDate = getKstDateString();
  const todayDone = await prisma.attendanceLog.findUnique({
    where: { employeeId_workDate: { employeeId: emp.id, workDate } },
  });
  if (todayDone) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: `금일(${workDate}) 출퇴근 기록이 이미 존재하여 중복 출근이 불가합니다.`,
    });
    return;
  }

  const now = new Date();
  const log = await prisma.attendanceLog.create({
    data: {
      employeeId: emp.id,
      workDate,
      clockInAt: now,
      status: 'CLOCKED_IN',
    },
  });

  await interaction.reply({
    flags: MessageFlags.Ephemeral,
    content: `🟢 **출근 체크 완료!**\n- 근무일: ${log.workDate}\n- 출근 시각: ${formatKstDateTime(log.clockInAt)}\n- 퇴근 시 \`/퇴근\` 명령어 또는 인트라넷에서 링크와 수익금을 입력해 주세요.`,
  });
}

async function handleClockOut(interaction: ChatInputCommandInteraction) {
  const streamUrl = interaction.options.getString('링크', true).trim();
  const revenue = interaction.options.getInteger('수익금', true);
  const memo = interaction.options.getString('메모')?.trim() || null;

  if (!isValidHttpUrl(streamUrl)) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '❌ 올바른 URL 형식이 아닙니다. `https://` 또는 `http://`로 시작하는 링크를 입력해 주세요.',
    });
    return;
  }

  const emp = await prisma.employee.findUnique({
    where: { discordId: interaction.user.id },
  });
  if (!emp || emp.status !== 'ACTIVE') {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '활성 상태의 등록 직원만 퇴근 처리가 가능합니다.',
    });
    return;
  }

  const openShift = await prisma.attendanceLog.findFirst({
    where: { employeeId: emp.id, clockOutAt: null },
    orderBy: { clockInAt: 'desc' },
  });
  if (!openShift) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '현재 출근 중인 기록이 없습니다. 먼저 `/출근`을 해주세요.',
    });
    return;
  }

  const now = new Date();
  const updated = await prisma.attendanceLog.update({
    where: { id: openShift.id },
    data: {
      clockOutAt: now,
      status: 'CLOCKED_OUT',
      streamUrl,
      revenue: BigInt(revenue),
      memo,
    },
  });

  const formattedRevenue = Number(updated.revenue).toLocaleString('ko-KR');

  const embed = new EmbedBuilder()
    .setColor(0x3b82f6)
    .setTitle('🔵 퇴근 및 정산 등록 완료')
    .addFields(
      { name: '근무일', value: updated.workDate, inline: true },
      { name: '수익금', value: `${formattedRevenue}원`, inline: true },
      { name: '퇴근 시각', value: formatKstDateTime(updated.clockOutAt), inline: true },
      { name: '방송/캠 링크', value: streamUrl, inline: false },
      { name: '메모', value: memo || '-', inline: false }
    )
    .setTimestamp();

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

async function handleApproveEmployee(interaction: ChatInputCommandInteraction) {
  const caller = await prisma.employee.findUnique({
    where: { discordId: interaction.user.id },
  });
  const isDiscordAdmin = Boolean(
    interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
      interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)
  );
  const isHighRank =
    caller && caller.status === 'ACTIVE' && (caller.role === 'ADMIN' || caller.role === 'EXECUTIVE');

  if (!isDiscordAdmin && !isHighRank) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '⛔ 이 명령어는 서버 관리자 또는 고위직(ADMIN/EXECUTIVE)만 사용할 수 있습니다.',
    });
    return;
  }

  const targetUser = interaction.options.getUser('유저', true);
  const nextStatus = interaction.options.getString('상태', true) as EmployeeStatus;
  const nextRole = interaction.options.getString('권한') as EmployeeRole | null;
  const nextPosition = interaction.options.getString('직급')?.trim() || null;

  const targetEmp = await prisma.employee.findUnique({
    where: { discordId: targetUser.id },
  });
  if (!targetEmp) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: `<@${targetUser.id}> 님은 아직 \`/직원등록\`을 진행하지 않았습니다.`,
    });
    return;
  }

  const updated = await prisma.employee.update({
    where: { id: targetEmp.id },
    data: {
      status: nextStatus,
      ...(nextRole ? { role: nextRole } : {}),
      ...(nextPosition ? { position: nextPosition } : {}),
    },
  });

  let nicknameNote = '';
  if (nextPosition) {
    const guildId = env.DISCORD_GUILD_ID || interaction.guildId;
    if (guildId) {
      const sync = await syncDiscordNickname({
        client: interaction.client,
        guildId,
        discordUserId: targetUser.id,
        newRankName: nextPosition,
        fallbackName: updated.name,
      });
      nicknameNote = sync.ok
        ? `\n- 디스코드 닉네임: \`${sync.nickname}\``
        : `\n- ⚠️ 닉네임 변경 실패: \`${sync.error}\``;
    }
  }

  await interaction.reply({
    flags: MessageFlags.Ephemeral,
    content:
      `✅ **직원 상태 업데이트 완료**\n` +
      `- 대상: <@${updated.discordId}> (**${updated.name}** / ${updated.position})\n` +
      `- 상태: **${STATUS_LABELS[updated.status]}**\n` +
      `- 권한: **${ROLE_LABELS[updated.role]}**` +
      nicknameNote,
  });
}

async function handleShortRankMessage(message: Message) {
  if (message.author.bot || !message.guild) return;

  const targetUser = message.mentions.users.first();
  if (!targetUser) return;

  const content = message.content || '';
  const matchedRank = COMPANY_RANKS.find((r) => content.includes(r.name));
  if (!matchedRank) return;

  const rankInfo = findRankByName(matchedRank.name);
  if (!rankInfo) return;

  const reasonMatch = content.match(/(?:이유|사유)\s*[:：]\s*(.+)$/i);
  const reason = reasonMatch?.[1]?.trim() || '직급 변경';

  let dbUpdatedName: string | null = null;
  try {
    const targetEmp = await prisma.employee.findUnique({
      where: { discordId: targetUser.id },
    });
    if (targetEmp) {
      const updated = await prisma.employee.update({
        where: { id: targetEmp.id },
        data: { position: rankInfo.name },
      });
      dbUpdatedName = updated.name;
    }
  } catch (dbErr) {
    console.error('⚠️ DB 직급 동기화 중 오류 (닉네임 변경은 계속 진행):', dbErr);
  }

  const guildId = env.DISCORD_GUILD_ID || message.guild.id;
  const syncResult = await syncDiscordNickname({
    client: message.client,
    guildId,
    discordUserId: targetUser.id,
    newRankName: rankInfo.name,
    fallbackName: dbUpdatedName ?? targetUser.username,
  });

  if (!syncResult.ok) {
    await message.reply(
      `❌ **${targetUser.username}** 님의 디스코드 닉네임 변경에 실패했습니다.\n` +
        `- 목표 직급: **${rankInfo.name}**\n` +
        `- 오류: \`${syncResult.error}\``
    );
    return;
  }

  await message.reply(
    `✅ **${dbUpdatedName ?? targetUser.username}** 님 → **${rankInfo.name}** (Lv.${rankInfo.level}) 반영 완료\n` +
      `- 변경된 닉네임: \`${syncResult.nickname}\`\n` +
      `- 이유: ${reason}`
  );
}

export async function startDiscordBot(): Promise<void> {
  discordClient.once(Events.ClientReady, async (readyClient) => {
    console.log(`🤖 [Discord Bot] 로그인 완료: ${readyClient.user.tag}`);
    try {
      await registerDiscordCommands();
    } catch (err) {
      console.error('⚠️ 슬래시 커맨드 자동 동기화 실패 (봇 동작은 유지됩니다):', err);
    }
  });

  discordClient.on(Events.MessageCreate, async (message) => {
    try {
      await handleShortRankMessage(message);
    } catch (err) {
      console.error('❌ 짧은 문장 직급 명령 처리 중 오류:', err);
    }
  });

  discordClient.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    try {
      switch (interaction.commandName) {
        case '직원등록':
          await handleRegister(interaction);
          break;
        case '내정보':
          await handleMyInfo(interaction);
          break;
        case '토큰재발급':
          await handleReissueToken(interaction);
          break;
        case '출근':
          await handleClockIn(interaction);
          break;
        case '퇴근':
          await handleClockOut(interaction);
          break;
        case '직원승인':
          await handleApproveEmployee(interaction);
          break;
        default:
          await interaction.reply({
            flags: MessageFlags.Ephemeral,
            content: '알 수 없는 명령어입니다.',
          });
      }
    } catch (error) {
      console.error(`❌ 커맨드(${interaction.commandName}) 처리 중 오류:`, error);
      const msg = '명령어 처리 중 서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: msg, flags: MessageFlags.Ephemeral });
      } else {
        await interaction.reply({ content: msg, flags: MessageFlags.Ephemeral });
      }
    }
  });

  await discordClient.login(env.DISCORD_BOT_TOKEN);
}
