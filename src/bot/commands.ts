import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';

export const slashCommands = [
  new SlashCommandBuilder()
    .setName('직원등록')
    .setDescription('인트라넷 연동 직원 등록을 신청합니다.')
    .addStringOption((opt) =>
      opt.setName('이름').setDescription('실명 또는 활동명 (예: 홍길동)').setRequired(true).setMaxLength(40)
    )
    .addStringOption((opt) =>
      opt.setName('직급').setDescription('직급 입력 (예: 사원, 스트리머, 팀장, 실장)').setRequired(true).setMaxLength(30)
    ),

  new SlashCommandBuilder()
    .setName('내정보')
    .setDescription('내 등록 상태, 사번, 권한 및 인트라넷 인증 토큰을 확인합니다.'),

  new SlashCommandBuilder()
    .setName('토큰재발급')
    .setDescription('인트라넷 보조 로그인용 개인 인증 토큰을 새로 발급합니다.'),

  new SlashCommandBuilder()
    .setName('출근')
    .setDescription('디스코드에서 바로 출근 체크를 기록합니다.'),

  new SlashCommandBuilder()
    .setName('퇴근')
    .setDescription('방송/캠 링크와 수익금을 입력하여 퇴근 처리합니다.')
    .addStringOption((opt) =>
      opt.setName('링크').setDescription('캠/방송 방 URL (https://...)').setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt.setName('수익금').setDescription('당일 수익금 (원 단위 숫자, 예: 350000)').setRequired(true).setMinValue(0)
    )
    .addStringOption((opt) =>
      opt.setName('메모').setDescription('퇴근 메모 또는 특이사항 (선택)').setRequired(false).setMaxLength(500)
    ),

  new SlashCommandBuilder()
    .setName('직원승인')
    .setDescription('[관리자 전용] 직원의 가입 승인 및 직급/권한/상태를 변경합니다.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addUserOption((opt) =>
      opt.setName('유저').setDescription('대상 디스코드 유저').setRequired(true)
    )
    .addStringOption((opt) =>
      opt
        .setName('상태')
        .setDescription('계정 상태')
        .setRequired(true)
        .addChoices(
          { name: '승인 (ACTIVE)', value: 'ACTIVE' },
          { name: '승인대기 (PENDING)', value: 'PENDING' },
          { name: '비활성화 (INACTIVE)', value: 'INACTIVE' }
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
          { name: '임원/고위직 (EXECUTIVE)', value: 'EXECUTIVE' },
          { name: '최고관리자 (ADMIN)', value: 'ADMIN' }
        )
    )
    .addStringOption((opt) =>
      opt.setName('직급').setDescription('변경할 직급 (선택)').setRequired(false).setMaxLength(30)
    ),
];