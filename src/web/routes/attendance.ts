import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../db/prisma';
<<<<<<< HEAD
import { sendDiscordAuditLog } from '../../utils/discordLogger';
import {
  isValidHttpUrl,
  isValidProofImageDataUrl,
  serializeAttendanceLog,
} from '../../utils/serializer';
import { formatKstDateTime, getKstDateString, getKstMonthString, getMonthRange } from '../../utils/time';
import { requireAuth } from '../middleware/auth';

export const attendanceRouter = Router();
=======
import { isValidHttpUrl, serializeAttendanceLog } from '../../utils/serializer';
import { getKstDateString, getKstMonthRange } from '../../utils/time';
import { requireAuth } from '../middleware/auth';

export const attendanceRouter = Router();

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
attendanceRouter.use(requireAuth);

attendanceRouter.get('/my', async (req, res) => {
  const employee = req.employee!;
  const today = getKstDateString();
<<<<<<< HEAD
  const requestedMonth =
    typeof req.query.month === 'string' && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : getKstMonthString();
  const { startDate, endDate } = getMonthRange(requestedMonth);

  const [openShift, todayLog, monthLogs] = await Promise.all([
=======
  const { startDate, endDate } = getKstMonthRange();

  const [openShift, todayLog, recentLogs, monthLogs] = await Promise.all([
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
    prisma.attendanceLog.findFirst({
      where: { employeeId: employee.id, clockOutAt: null },
      orderBy: { clockInAt: 'desc' },
    }),
<<<<<<< HEAD
    prisma.attendanceLog.findFirst({
      where: { employeeId: employee.id, workDate: today },
      orderBy: { clockInAt: 'desc' },
    }),
    prisma.attendanceLog.findMany({
      where: { employeeId: employee.id, workDate: { gte: startDate, lte: endDate } },
      orderBy: { clockInAt: 'desc' },
=======
    prisma.attendanceLog.findUnique({
      where: { employeeId_workDate: { employeeId: employee.id, workDate: today } },
    }),
    prisma.attendanceLog.findMany({
      where: { employeeId: employee.id },
      orderBy: { clockInAt: 'desc' },
      take: 30,
    }),
    prisma.attendanceLog.findMany({
      where: {
        employeeId: employee.id,
        workDate: { gte: startDate, lte: endDate },
      },
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
    }),
  ]);

  const monthRevenue = monthLogs.reduce((acc, item) => acc + Number(item.revenue), 0);
  const activeOrToday = openShift ?? todayLog ?? null;

  res.json({
    todayDate: today,
<<<<<<< HEAD
    selectedMonth: requestedMonth,
    currentLog: activeOrToday ? serializeAttendanceLog(activeOrToday) : null,
    recentLogs: monthLogs.map((log) => serializeAttendanceLog(log)),
    monthlySummary: {
      daysCount: new Set(monthLogs.map((l) => l.workDate)).size,
=======
    currentLog: activeOrToday ? serializeAttendanceLog(activeOrToday) : null,
    recentLogs: recentLogs.map((log) => serializeAttendanceLog(log)),
    monthlySummary: {
      daysCount: monthLogs.length,
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
      totalRevenue: monthRevenue,
    },
  });
});

attendanceRouter.post('/clock-in', async (req, res) => {
  const employee = req.employee!;

  const openShift = await prisma.attendanceLog.findFirst({
    where: { employeeId: employee.id, clockOutAt: null },
  });
  if (openShift) {
    res.status(400).json({ error: '이미 출근 중입니다. 먼저 퇴근 처리를 완료해 주세요.' });
    return;
  }

  const workDate = getKstDateString();
<<<<<<< HEAD
  // 하루 1회 출근 제한(중복 체크) 코드 제거 완료

  const log = await prisma.attendanceLog.create({
    data: { employeeId: employee.id, workDate, clockInAt: new Date(), status: 'CLOCKED_IN' },
  });

  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '출근 체크',
    color: 0x059669,
    fields: [
      { name: '직원', value: `${employee.name} (${employee.position})`, inline: true },
      { name: '근무일', value: log.workDate, inline: true },
      { name: '출근 시각', value: formatKstDateTime(log.clockInAt), inline: true },
    ],
=======
  const existingToday = await prisma.attendanceLog.findUnique({
    where: { employeeId_workDate: { employeeId: employee.id, workDate } },
  });
  if (existingToday) {
    res.status(400).json({ error: `금일(${workDate})은 이미 출퇴근 기록이 존재합니다.` });
    return;
  }

  const log = await prisma.attendanceLog.create({
    data: {
      employeeId: employee.id,
      workDate,
      clockInAt: new Date(),
      status: 'CLOCKED_IN',
    },
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  });

  res.status(201).json({ log: serializeAttendanceLog(log) });
});

const clockOutSchema = z.object({
<<<<<<< HEAD
  streamUrl: z.string().trim().optional().nullable(),
=======
  streamUrl: z
    .string()
    .trim()
    .min(1, '캠/방송 링크(URL)를 입력해 주세요.')
    .refine(isValidHttpUrl, '올바른 URL(http:// 또는 https://)을 입력해 주세요.'),
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  revenue: z.coerce
    .number()
    .int('수익금은 정수 금액으로 입력해 주세요.')
    .min(0, '수익금은 0원 이상이어야 합니다.')
    .max(1_000_000_000_000, '입력 가능한 최대 금액을 초과했습니다.'),
<<<<<<< HEAD
  memo: z.string().trim().max(500).optional().default(''),
  proofImage: z
    .string()
    .optional()
    .nullable()
    .refine((v) => !v || isValidProofImageDataUrl(v), '올바른 이미지 파일(PNG/JPG/WEBP, 3MB 이하)을 첨부해 주세요.'),
=======
  memo: z.string().trim().max(500, '메모는 500자 이하로 입력해 주세요.').optional().default(''),
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
});

attendanceRouter.post('/clock-out', async (req, res) => {
  const parsed = clockOutSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '입력값이 올바르지 않습니다.' });
    return;
  }

<<<<<<< HEAD
  const cleanStreamUrl = parsed.data.streamUrl?.trim() || null;
  if (cleanStreamUrl && !isValidHttpUrl(cleanStreamUrl)) {
    res.status(400).json({ error: '올바른 URL(http:// 또는 https://)을 입력해 주세요.' });
    return;
  }

=======
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  const employee = req.employee!;
  const openShift = await prisma.attendanceLog.findFirst({
    where: { employeeId: employee.id, clockOutAt: null },
    orderBy: { clockInAt: 'desc' },
  });

  if (!openShift) {
    res.status(400).json({ error: '현재 출근 중인 기록이 없습니다.' });
    return;
  }

  const updated = await prisma.attendanceLog.update({
    where: { id: openShift.id },
    data: {
      clockOutAt: new Date(),
      status: 'CLOCKED_OUT',
<<<<<<< HEAD
      streamUrl: cleanStreamUrl,
      revenue: BigInt(parsed.data.revenue),
      memo: parsed.data.memo || null,
      proofImage: parsed.data.proofImage || null,
    },
  });

  const won = `${Number(updated.revenue).toLocaleString('ko-KR')}원`;
  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '퇴근 및 정산 완료',
    color: 0x3182f6,
    fields: [
      { name: '직원', value: `${employee.name} (${employee.position})`, inline: true },
      { name: '수익금', value: won, inline: true },
      { name: '퇴근 시각', value: formatKstDateTime(updated.clockOutAt), inline: true },
      ...(cleanStreamUrl ? [{ name: '방송 링크', value: cleanStreamUrl, inline: false }] : []),
      { name: '메모', value: parsed.data.memo || '-', inline: false },
    ],
    imageDataUrl: parsed.data.proofImage || null,
  });

  res.json({ log: serializeAttendanceLog(updated) });
});

attendanceRouter.get('/:id/proof', async (req, res) => {
  const log = await prisma.attendanceLog.findUnique({ where: { id: req.params.id } });
  if (!log) {
    res.status(404).json({ error: '기록을 찾을 수 없습니다.' });
    return;
  }
  const isHighRank = ['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(req.employee!.role);
  if (log.employeeId !== req.employee!.id && !isHighRank) {
    res.status(403).json({ error: '권한이 없습니다.' });
    return;
  }
  if (!log.proofImage) {
    res.status(404).json({ error: '첨부된 수익인증 사진이 없습니다.' });
    return;
  }
  res.json({ proofImage: log.proofImage });
=======
      streamUrl: parsed.data.streamUrl,
      revenue: BigInt(parsed.data.revenue),
      memo: parsed.data.memo || null,
    },
  });

  res.json({ log: serializeAttendanceLog(updated) });
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
});