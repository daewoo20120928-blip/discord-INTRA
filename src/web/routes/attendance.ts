import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { isValidHttpUrl, serializeAttendanceLog } from '../../utils/serializer';
import { getKstDateString, getKstMonthRange } from '../../utils/time';
import { requireAuth } from '../middleware/auth';

export const attendanceRouter = Router();

attendanceRouter.use(requireAuth);

attendanceRouter.get('/my', async (req, res) => {
  const employee = req.employee!;
  const today = getKstDateString();
  const { startDate, endDate } = getKstMonthRange();

  const [openShift, todayLog, recentLogs, monthLogs] = await Promise.all([
    prisma.attendanceLog.findFirst({
      where: { employeeId: employee.id, clockOutAt: null },
      orderBy: { clockInAt: 'desc' },
    }),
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
    }),
  ]);

  const monthRevenue = monthLogs.reduce((acc, item) => acc + Number(item.revenue), 0);
  const activeOrToday = openShift ?? todayLog ?? null;

  res.json({
    todayDate: today,
    currentLog: activeOrToday ? serializeAttendanceLog(activeOrToday) : null,
    recentLogs: recentLogs.map((log) => serializeAttendanceLog(log)),
    monthlySummary: {
      daysCount: monthLogs.length,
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
  });

  res.status(201).json({ log: serializeAttendanceLog(log) });
});

const clockOutSchema = z.object({
  streamUrl: z
    .string()
    .trim()
    .min(1, '캠/방송 링크(URL)를 입력해 주세요.')
    .refine(isValidHttpUrl, '올바른 URL(http:// 또는 https://)을 입력해 주세요.'),
  revenue: z.coerce
    .number()
    .int('수익금은 정수 금액으로 입력해 주세요.')
    .min(0, '수익금은 0원 이상이어야 합니다.')
    .max(1_000_000_000_000, '입력 가능한 최대 금액을 초과했습니다.'),
  memo: z.string().trim().max(500, '메모는 500자 이하로 입력해 주세요.').optional().default(''),
});

attendanceRouter.post('/clock-out', async (req, res) => {
  const parsed = clockOutSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '입력값이 올바르지 않습니다.' });
    return;
  }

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
      streamUrl: parsed.data.streamUrl,
      revenue: BigInt(parsed.data.revenue),
      memo: parsed.data.memo || null,
    },
  });

  res.json({ log: serializeAttendanceLog(updated) });
});