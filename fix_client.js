const fs = require('fs');

fs.writeFileSync('src/bot/commands.ts', `import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { POSITION_RANKS } from '../constants/ranks';

const positionChoices = [
  ...POSITION_RANKS.map((rank) => ({ name: rank, value: rank })),
  { name: '대표대행', value: '대표대행' },
];

export const slashCommands = [
  new SlashCommandBuilder()
    .setName('직원등록')
    .setDescription('인트라넷 연동 직원 등록을 신청합니다.')
    .addStringOption((opt) =>
      opt.setName('이름').setDescription('실명 또는 활동명').setRequired(true).setMaxLength(40)
    )
    .addStringOption((opt) =>
      opt.setName('직급').setDescription('직급 선택').setRequired(true).addChoices(...positionChoices)
    ),

  new SlashCommandBuilder()
    .setName('내정보')
    .setDescription('내 사번, 직급, 권한 및 인트라넷 인증 토큰을 확인합니다.'),

  new SlashCommandBuilder()
    .setName('토큰재발급')
    .setDescription('인트라넷 로그인용 개인 인증 토큰을 새로 발급합니다.'),

  new SlashCommandBuilder()
    .setName('출근')
    .setDescription('디스코드에서 바로 출근 체크를 기록합니다.'),

  new SlashCommandBuilder()
    .setName('퇴근')
    .setDescription('수익금을 입력하여 퇴근 처리합니다.')
    .addIntegerOption((opt) =>
      opt.setName('수익금').setDescription('당일 수익금 (원 단위 숫자)').setRequired(true).setMinValue(0)
    )
    .addStringOption((opt) =>
      opt.setName('메모').setDescription('퇴근 메모 (선택)').setRequired(false).setMaxLength(500)
    )
    .addStringOption((opt) =>
      opt.setName('링크').setDescription('캠/방송 방 URL (선택)').setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('승진')
    .setDescription('[고위직/대표 전용] 직원을 승진(직급 변경)시킵니다.')
    .addUserOption((opt) => opt.setName('유저').setDescription('승진시킬 디스코드 유저').setRequired(true))
    .addStringOption((opt) =>
      opt.setName('직급').setDescription('새 직급 선택').setRequired(true).addChoices(...positionChoices)
    )
    .addStringOption((opt) =>
      opt
        .setName('권한')
        .setDescription('시스템 권한 변경 (선택)')
        .setRequired(false)
        .addChoices(
          { name: '일반 직원 (STAFF)', value: 'STAFF' },
          { name: '매니저 (MANAGER)', value: 'MANAGER' },
          { name: '고위직/임원 (EXECUTIVE)', value: 'EXECUTIVE' },
          { name: '최고관리자/대표 (ADMIN)', value: 'ADMIN' }
        )
    ),

  new SlashCommandBuilder()
    .setName('직원승인')
    .setDescription('[고위직 전용] 직원의 가입 승인 및 상태를 변경합니다.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addUserOption((opt) => opt.setName('유저').setDescription('대상 디스코드 유저').setRequired(true))
    .addStringOption((opt) =>
      opt
        .setName('상태')
        .setDescription('계정 상태')
        .setRequired(true)
        .addChoices(
          { name: '승인/재직 (ACTIVE)', value: 'ACTIVE' },
          { name: '승인대기 (PENDING)', value: 'PENDING' },
          { name: '퇴직/비활성 (INACTIVE)', value: 'INACTIVE' }
        )
    )
    .addStringOption((opt) =>
      opt
        .setName('권한')
        .setDescription('시스템 권한 (선택)')
        .setRequired(false)
        .addChoices(
          { name: '일반 직원 (STAFF)', value: 'STAFF' },
          { name: '매니저 (MANAGER)', value: 'MANAGER' },
          { name: '고위직/임원 (EXECUTIVE)', value: 'EXECUTIVE' },
          { name: '최고관리자/대표 (ADMIN)', value: 'ADMIN' }
        )
    )
    .addStringOption((opt) =>
      opt.setName('직급').setDescription('변경할 직급 (선택)').setRequired(false).addChoices(...positionChoices)
    ),

  new SlashCommandBuilder()
    .setName('로그채널설정')
    .setDescription('[고위직 전용] 사내 사이트/디스코드 내부 로그가 올라올 채널을 현재 채널로 지정합니다.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
];
`, 'utf8');

fs.writeFileSync('src/bot/client.ts', `import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  Events,
  MessageFlags,
  PermissionFlagsBits,
} from 'discord.js';
import { EmployeeRole, EmployeeStatus } from '@prisma/client';
import { env } from '../config/env';
import { resolvePromotedRole } from '../constants/ranks';
import { prisma } from '../db/prisma';
import { generateAuthToken, generateEmployeeCode } from '../utils/crypto';
import { sendDiscordAuditLog, setDiscordLogChannelId } from '../utils/discordLogger';
import { isValidHttpUrl } from '../utils/serializer';
import { formatKstDateTime, getKstDateString } from '../utils/time';
import { discordClient } from './instance';
import { registerDiscordCommands } from './register';

export { discordClient };

const ROLE_LABELS: Record<EmployeeRole, string> = {
  STAFF: '일반 직원',
  MANAGER: '매니저',
  EXECUTIVE: '고위직(임원)',
  ADMIN: '최고관리자/대표',
};

const STATUS_LABELS: Record<EmployeeStatus, string> = {
  PENDING: '승인 대기',
  ACTIVE: '재직(활성)',
  INACTIVE: '퇴직(비활성)',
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
      content: \`이미 등록된 계정입니다. (\${existing.name} / \${existing.position} / \${STATUS_LABELS[existing.status]})\\n\\\`/내정보\\\`로 확인해 주세요.\`,
    });
    return;
  }

  const activeAdminCount = await prisma.employee.count({
    where: { role: { in: ['ADMIN', 'EXECUTIVE'] }, status: 'ACTIVE' },
  });
  const isDiscordServerAdmin = Boolean(interaction.memberPermissions?.has(PermissionFlagsBits.Administrator));
  const isBootstrapAdmin =
    (env.INITIAL_ADMIN_DISCORD_ID && discordId === env.INITIAL_ADMIN_DISCORD_ID) ||
    (activeAdminCount === 0 && isDiscordServerAdmin);

  const role: EmployeeRole = isBootstrapAdmin ? 'ADMIN' : 'STAFF';
  const status: EmployeeStatus = isBootstrapAdmin || env.AUTO_APPROVE_REGISTRATION ? 'ACTIVE' : 'PENDING';

  const created = await prisma.employee.create({
    data: {
      employeeCode: generateEmployeeCode(),
      discordId,
      discordUsername,
      avatarUrl,
      name,
      position,
      role,
      status,
      authToken: generateAuthToken(),
    },
  });

  await sendDiscordAuditLog({
    source: '디스코드',
    title: '신규 직원 등록',
    color: 0x10b981,
    fields: [
      { name: '이름 / 직급', value: \`\${created.name} (\${created.position})\`, inline: true },
      { name: '사번', value: created.employeeCode, inline: true },
      { name: '상태', value: STATUS_LABELS[created.status], inline: true },
    ],
  });

  const embed = new EmbedBuilder()
    .setColor(status === 'ACTIVE' ? 0x10b981 : 0xf59e0b)
    .setTitle(status === 'ACTIVE' ? '✅ 직원 등록 완료' : '⏳ 직원 등록 신청 완료 (승인 대기)')
    .addFields(
      { name: '사번', value: \`\\\`\${created.employeeCode}\\\`\`, inline: true },
      { name: '이름 / 직급', value: \`\${created.name} (\${created.position})\`, inline: true },
      { name: '권한 / 상태', value: \`\${ROLE_LABELS[created.role]} / \${STATUS_LABELS[created.status]}\`, inline: true },
      { name: '보안 인증 토큰', value: \`||\\\`\${created.authToken}\\\`||\`, inline: false }
    )
    .setTimestamp();

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

async function handleMyInfo(interaction: ChatInputCommandInteraction) {
  const emp = await prisma.employee.findUnique({ where: { discordId: interaction.user.id } });
  if (!emp) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '미등록 사용자입니다. \`/직원등록\`을 먼저 진행해 주세요.' });
    return;
  }
  const embed = new EmbedBuilder()
    .setColor(0x3182f6)
    .setTitle('🪪 내 직원 정보')
    .addFields(
      { name: '사번', value: \`\\\`\${emp.employeeCode}\\\`\`, inline: true },
      { name: '이름 / 직급', value: \`\${emp.name} (\${emp.position})\`, inline: true },
      { name: '권한 / 상태', value: \`\${ROLE_LABELS[emp.role]} / \${STATUS_LABELS[emp.status]}\`, inline: true },
      { name: '개인 인증 토큰', value: \`||\\\`\${emp.authToken}\\\`||\`, inline: false }
    )
    .setTimestamp();
  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

async function handleReissueToken(interaction: ChatInputCommandInteraction) {
  const emp = await prisma.employee.findUnique({ where: { discordId: interaction.user.id } });
  if (!emp) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '등록된 직원이 아닙니다.' });
    return;
  }
  const newToken = generateAuthToken();
  await prisma.employee.update({ where: { id: emp.id }, data: { authToken: newToken } });
  await interaction.reply({ flags: MessageFlags.Ephemeral, content: \`🔑 새 인증 토큰:\\n||\\\`\${newToken}\\\`||\` });
}

async function handleClockIn(interaction: ChatInputCommandInteraction) {
  const emp = await prisma.employee.findUnique({ where: { discordId: interaction.user.id } });
  if (!emp || emp.status !== 'ACTIVE') {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '재직 중인 등록 직원만 출근할 수 있습니다.' });
    return;
  }
  const openShift = await prisma.attendanceLog.findFirst({ where: { employeeId: emp.id, clockOutAt: null } });
  if (openShift) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: \`이미 출근 중입니다. (출근: \${formatKstDateTime(openShift.clockInAt)})\` });
    return;
  }
  const workDate = getKstDateString();
  const log = await prisma.attendanceLog.create({
    data: { employeeId: emp.id, workDate, clockInAt: new Date(), status: 'CLOCKED_IN' },
  });

  await sendDiscordAuditLog({
    source: '디스코드',
    title: '출근 체크',
    color: 0x059669,
    fields: [
      { name: '직원', value: \`\${emp.name} (\${emp.position})\`, inline: true },
      { name: '근무일', value: log.workDate, inline: true },
      { name: '출근 시각', value: formatKstDateTime(log.clockInAt), inline: true },
    ],
  });

  await interaction.reply({ flags: MessageFlags.Ephemeral, content: \`🟢 **출근 체크 완료!** (\${formatKstDateTime(log.clockInAt)})\` });
}

async function handleClockOut(interaction: ChatInputCommandInteraction) {
  const revenue = interaction.options.getInteger('수익금', true);
  const memo = interaction.options.getString('메모')?.trim() || null;
  const streamUrl = interaction.options.getString('링크')?.trim() || null;

  if (streamUrl && !isValidHttpUrl(streamUrl)) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '❌ 올바른 URL(https:// 또는 http://)을 입력해 주세요.' });
    return;
  }
  const emp = await prisma.employee.findUnique({ where: { discordId: interaction.user.id } });
  if (!emp || emp.status !== 'ACTIVE') {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '재직 중인 등록 직원만 퇴근 처리가 가능합니다.' });
    return;
  }
  const openShift = await prisma.attendanceLog.findFirst({
    where: { employeeId: emp.id, clockOutAt: null },
    orderBy: { clockInAt: 'desc' },
  });
  if (!openShift) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '현재 출근 중인 기록이 없습니다.' });
    return;
  }

  const updated = await prisma.attendanceLog.update({
    where: { id: openShift.id },
    data: { clockOutAt: new Date(), status: 'CLOCKED_OUT', streamUrl, revenue: BigInt(revenue), memo },
  });

  const won = \`\${Number(updated.revenue).toLocaleString('ko-KR')}원\`;
  await sendDiscordAuditLog({
    source: '디스코드',
    title: '퇴근 및 정산 완료',
    color: 0x3182f6,
    fields: [
      { name: '직원', value: \`\${emp.name} (\${emp.position})\`, inline: true },
      { name: '수익금', value: won, inline: true },
      { name: '퇴근 시각', value: formatKstDateTime(updated.clockOutAt), inline: true },
      ...(streamUrl ? [{ name: '링크', value: streamUrl, inline: false }] : []),
      { name: '메모', value: memo || '-', inline: false },
    ],
  });

  await interaction.reply({ flags: MessageFlags.Ephemeral, content: \`🔵 **퇴근 완료!** (수익금: \${won})\` });
}

async function handlePromote(interaction: ChatInputCommandInteraction) {
  const caller = await prisma.employee.findUnique({ where: { discordId: interaction.user.id } });
  const isHighExecutive = caller && caller.status === 'ACTIVE' && (caller.role === 'ADMIN' || caller.role === 'EXECUTIVE');

  if (!isHighExecutive) {
    await interaction.reply({
      flags: MessageFlags.Ephemeral,
      content: '⛔ **/승진** 명령어는 **고위직(EXECUTIVE) 또는 대표(ADMIN)** 만 사용할 수 있습니다.',
    });
    return;
  }

  const targetUser = interaction.options.getUser('유저', true);
  const newPosition = interaction.options.getString('직급', true);
  const explicitRole = interaction.options.getString('권한') as EmployeeRole | null;

  if (explicitRole === 'ADMIN' && caller.role !== 'ADMIN') {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '⛔ 최고관리자(ADMIN) 권한 부여는 대표(ADMIN)만 가능합니다.' });
    return;
  }

  const targetEmp = await prisma.employee.findUnique({ where: { discordId: targetUser.id } });
  if (!targetEmp) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: \`<@\${targetUser.id}> 님은 아직 직원 등록을 하지 않았습니다.\` });
    return;
  }

  const prevPosition = targetEmp.position;
  const nextRole = explicitRole ?? resolvePromotedRole(newPosition, targetEmp.role);

  const updated = await prisma.employee.update({
    where: { id: targetEmp.id },
    data: { position: newPosition, role: nextRole },
  });

  await sendDiscordAuditLog({
    source: '디스코드',
    title: '직원 승진 발령',
    color: 0xf59e0b,
    fields: [
      { name: '대상', value: updated.name, inline: true },
      { name: '직급 변경', value: \`\${prevPosition} → **\${updated.position}**\`, inline: true },
      { name: '발령자', value: \`\${caller.name} (\${caller.position})\`, inline: true },
    ],
  });

  await interaction.reply({
    content: \`🎉 **승진 발령 완료!**\\n- 대상: <@\${updated.discordId}> (**\${updated.name}**) \\n- 직급: \${prevPosition} → **\${updated.position}** (\${ROLE_LABELS[updated.role]})\`,
  });
}

async function handleApproveEmployee(interaction: ChatInputCommandInteraction) {
  const caller = await prisma.employee.findUnique({ where: { discordId: interaction.user.id } });
  const isDiscordAdmin = Boolean(
    interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
      interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)
  );
  const isHighRank = caller && caller.status === 'ACTIVE' && (caller.role === 'ADMIN' || caller.role === 'EXECUTIVE');

  if (!isDiscordAdmin && !isHighRank) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '⛔ 고위직(ADMIN/EXECUTIVE) 또는 서버 관리자만 사용할 수 있습니다.' });
    return;
  }

  const targetUser = interaction.options.getUser('유저', true);
  const nextStatus = interaction.options.getString('상태', true) as EmployeeStatus;
  const nextRole = interaction.options.getString('권한') as EmployeeRole | null;
  const nextPosition = interaction.options.getString('직급');

  const targetEmp = await prisma.employee.findUnique({ where: { discordId: targetUser.id } });
  if (!targetEmp) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: \`<@\${targetUser.id}> 님은 아직 \\\`/직원등록\\\`을 하지 않았습니다.\` });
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

  await sendDiscordAuditLog({
    source: '디스코드',
    title: '직원 상태 변경',
    color: 0x6366f1,
    fields: [
      { name: '대상', value: \`\${updated.name} (\${updated.position})\`, inline: true },
      { name: '상태', value: STATUS_LABELS[updated.status], inline: true },
      { name: '권한', value: ROLE_LABELS[updated.role], inline: true },
    ],
  });

  await interaction.reply({
    flags: MessageFlags.Ephemeral,
    content: \`✅ **직원 상태 변경 완료** (\${updated.name} / \${updated.position} / \${STATUS_LABELS[updated.status]})\`,
  });
}

async function handleSetLogChannel(interaction: ChatInputCommandInteraction) {
  const caller = await prisma.employee.findUnique({ where: { discordId: interaction.user.id } });
  const isDiscordAdmin = Boolean(
    interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
      interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)
  );
  const isHighRank = caller && caller.status === 'ACTIVE' && (caller.role === 'ADMIN' || caller.role === 'EXECUTIVE');

  if (!isDiscordAdmin && !isHighRank) {
    await interaction.reply({ flags: MessageFlags.Ephemeral, content: '⛔ 고위직 또는 서버 관리자만 로그 채널을 설정할 수 있습니다.' });
    return;
  }

  await setDiscordLogChannelId(interaction.channelId);
  await interaction.reply({
    content: \`📢 이 채널(<#\${interaction.channelId}>)을 **사내 사이트 · 디스코드 통합 로그 채널**로 지정했습니다!\\n이제 출근, 퇴근(수익인증 사진), 승진, 결재, 로그인 내역이 이곳에 실시간으로 기록됩니다.\`,
  });
}

export async function startDiscordBot(): Promise<void> {
  discordClient.once(Events.ClientReady, async (readyClient) => {
    console.log(\`🤖 [Discord Bot] 로그인 완료: \${readyClient.user.tag}\`);
    try {
      await registerDiscordCommands();
    } catch (err) {
      console.error('⚠️ 슬래시 커맨드 등록 실패:', err);
    }
  });

  discordClient.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    try {
      switch (interaction.commandName) {
        case '직원등록': await handleRegister(interaction); break;
        case '내정보': await handleMyInfo(interaction); break;
        case '토큰재발급': await handleReissueToken(interaction); break;
        case '출근': await handleClockIn(interaction); break;
        case '퇴근': await handleClockOut(interaction); break;
        case '승진': await handlePromote(interaction); break;
        case '직원승인': await handleApproveEmployee(interaction); break;
        case '로그채널설정': await handleSetLogChannel(interaction); break;
        default: await interaction.reply({ flags: MessageFlags.Ephemeral, content: '알 수 없는 명령어입니다.' });
      }
    } catch (error) {
      console.error(\`❌ 커맨드(\${interaction.commandName}) 오류:\`, error);
      const msg = '명령어 처리 중 오류가 발생했습니다.';
      if (interaction.replied || interaction.deferred) await interaction.followUp({ content: msg, flags: MessageFlags.Ephemeral });
      else await interaction.reply({ content: msg, flags: MessageFlags.Ephemeral });
    }
  });

  await discordClient.login(env.DISCORD_BOT_TOKEN);
}
`, 'utf8');

console.log('✅ client.ts / commands.ts 복구 완료!');