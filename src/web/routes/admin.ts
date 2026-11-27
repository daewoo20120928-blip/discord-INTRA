import { EmployeeRole, EmployeeStatus, Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { generateAuthToken, generateEmployeeCode } from '../../utils/crypto';
import { buildCsv } from '../../utils/csv';
import {
  isValidHttpUrl,
  serializeAttendanceLog,
  serializeEmployee,
} from '../../utils/serializer';
import { formatKstDateTime, getKstDateString, getKstMonthRange } from '../../utils/time';
import { requireAuth, requireRoles } from '../middleware/auth';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRoles(['ADMIN', 'EXECUTIVE', 'MANAGER']));

function buildAttendanceWhere(query: Record<string, unknown>): Prisma.AttendanceLogWhereInput {
  const startDate = typeof query.startDate === 'string' && query.startDate ? query.startDate : undefined;
  const endDate = typeof query.endDate === 'string' && query.endDate ? query.endDate : undefined;
  const status = typeof query.status === 'string' && query.status !== 'ALL' ? query.status : undefined;
  const search = typeof query.search === 'string' ? query.search.trim() : '';

  const where: Prisma.AttendanceLogWhereInput = {};

  if (startDate || endDate) {
    where.workDate = {
      ...(startDate ? { gte: startDate } : {}),
      ...(endDate ? { lte: endDate } : {}),
    };
  }

  if (status === 'CLOCKED_IN' || status === 'CLOCKED_OUT') {
    where.status = status;
  }

  if (search) {
    where.employee = {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { employeeCode: { contains: search, mode: 'insensitive' } },
        { discordUsername: { contains: search, mode: 'insensitive' } },
        { position: { contains: search, mode: 'insensitive' } },
      ],
    };
  }

  return where;
}

adminRouter.get('/dashboard', async (req, res) => {
  const defaultRange = getKstMonthRange();
  const startDate =
    typeof req.query.startDate === 'string' && req.query.startDate
      ? req.query.startDate
      : defaultRange.startDate;
  const endDate =
    typeof req.query.endDate === 'string' && req.query.endDate
      ? req.query.endDate
      : getKstDateString();

  const where = buildAttendanceWhere({ ...req.query, startDate, endDate });

  const [logs, currentlyWorkingCount, pendingEmployeesCount] = await Promise.all([
    prisma.attendanceLog.findMany({
      where,
      include: { employee: true },
      orderBy: [{ workDate: 'desc' }, { clockInAt: 'desc' }],
    }),
    prisma.attendanceLog.count({ where: { status: 'CLOCKED_IN' } }),
    prisma.employee.count({ where: { status: 'PENDING' } }),
  ]);

  let totalRevenue = 0;
  let completedCount = 0;

  const statsMap = new Map<
    string,
    {
      employeeId: string;
      employeeCode: string;
      name: string;
      position: string;
      role: EmployeeRole;
      attendanceCount: number;
      completedCount: number;
      totalWorkMinutes: number;
      totalRevenue: number;
    }
  >();

  for (const log of logs) {
    const rev = Number(log.revenue);
    totalRevenue += rev;
    if (log.status === 'CLOCKED_OUT') completedCount += 1;

    const workMinutes = log.clockOutAt
      ? Math.max(0, Math.round((log.clockOutAt.getTime() - log.clockInAt.getTime()) / 60000))
      : 0;

    const existing = statsMap.get(log.employeeId);
    if (existing) {
      existing.attendanceCount += 1;
      if (log.status === 'CLOCKED_OUT') existing.completedCount += 1;
      existing.totalWorkMinutes += workMinutes;
      existing.totalRevenue += rev;
    } else {
      statsMap.set(log.employeeId, {
        employeeId: log.employeeId,
        employeeCode: log.employee.employeeCode,
        name: log.employee.name,
        position: log.employee.position,
        role: log.employee.role,
        attendanceCount: 1,
        completedCount: log.status === 'CLOCKED_OUT' ? 1 : 0,
        totalWorkMinutes: workMinutes,
        totalRevenue: rev,
      });
    }
  }

  const employeeStats = Array.from(statsMap.values()).sort(
    (a, b) => b.totalRevenue - a.totalRevenue
  );

  res.json({
    range: { startDate, endDate },
    summary: {
      totalLogs: logs.length,
      completedCount,
      currentlyWorkingCount,
      pendingEmployeesCount,
      totalRevenue,
      averageRevenue: completedCount > 0 ? Math.round(totalRevenue / completedCount) : 0,
    },
    employeeStats,
    logs: logs.map((log) => serializeAttendanceLog(log)),
  });
});

adminRouter.get('/export.csv', async (req, res) => {
  const defaultRange = getKstMonthRange();
  const startDate =
    typeof req.query.startDate === 'string' && req.query.startDate
      ? req.query.startDate
      : defaultRange.startDate;
  const endDate =
    typeof req.query.endDate === 'string' && req.query.endDate
      ? req.query.endDate
      : getKstDateString();

  const where = buildAttendanceWhere({ ...req.query, startDate, endDate });
  const logs = await prisma.attendanceLog.findMany({
    where,
    include: { employee: true },
    orderBy: [{ workDate: 'desc' }, { clockInAt: 'desc' }],
  });

  const headers = [
    '근무일',
    '사번',
    '이름',
    '직급',
    '디스코드명',
    '상태',
    '출근시각(KST)',
    '퇴근시각(KST)',
    '캠/방송 링크',
    '수익금(원)',
    '메모',
  ];

  const rows = logs.map((log) => [
    log.workDate,
    log.employee.employeeCode,
    log.employee.name,
    log.employee.position,
    log.employee.discordUsername,
    log.status === 'CLOCKED_IN' ? '출근중' : '퇴근완료',
    formatKstDateTime(log.clockInAt),
    formatKstDateTime(log.clockOutAt),
    log.streamUrl ?? '',
    Number(log.revenue),
    log.memo ?? '',
  ]);

  const csvContent = buildCsv(headers, rows);
  const filename = `attendance_revenue_${startDate}_to_${endDate}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csvContent);
});

const updateLogSchema = z.object({
  status: z.enum(['CLOCKED_IN', 'CLOCKED_OUT']).optional(),
  streamUrl: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine((v) => !v || isValidHttpUrl(v), '올바른 URL 형식이 아닙니다.'),
  revenue: z.coerce.number().int().min(0).optional(),
  memo: z.string().trim().max(500).optional().nullable(),
});

adminRouter.patch('/attendance/:id', async (req, res) => {
  const parsed = updateLogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '잘못된 요청입니다.' });
    return;
  }

  const existing = await prisma.attendanceLog.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ error: '해당 출퇴근 기록을 찾을 수 없습니다.' });
    return;
  }

  const nextStatus = parsed.data.status ?? existing.status;
  const updated = await prisma.attendanceLog.update({
    where: { id: existing.id },
    data: {
      status: nextStatus,
      clockOutAt:
        nextStatus === 'CLOCKED_IN'
          ? null
          : existing.clockOutAt ?? new Date(),
      ...(parsed.data.streamUrl !== undefined ? { streamUrl: parsed.data.streamUrl || null } : {}),
      ...(parsed.data.revenue !== undefined ? { revenue: BigInt(parsed.data.revenue) } : {}),
      ...(parsed.data.memo !== undefined ? { memo: parsed.data.memo || null } : {}),
    },
    include: { employee: true },
  });

  res.json({ log: serializeAttendanceLog(updated) });
});

adminRouter.delete('/attendance/:id', async (req, res) => {
  await prisma.attendanceLog.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

adminRouter.get('/employees', async (_req, res) => {
  const employees = await prisma.employee.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
  });
  res.json({ employees: employees.map(serializeEmployee) });
});

const createEmployeeSchema = z.object({
  discordId: z.string().trim().min(5, '올바른 디스코드 ID를 입력해 주세요.'),
  discordUsername: z.string().trim().min(1).default('수동등록'),
  name: z.string().trim().min(1, '이름을 입력해 주세요.').max(40),
  position: z.string().trim().min(1, '직급을 입력해 주세요.').max(30),
  role: z.enum(['STAFF', 'MANAGER', 'EXECUTIVE', 'ADMIN']).default('STAFF'),
  status: z.enum(['PENDING', 'ACTIVE', 'INACTIVE']).default('ACTIVE'),
});

adminRouter.post('/employees', async (req, res) => {
  const parsed = createEmployeeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '입력값이 올바르지 않습니다.' });
    return;
  }

  const dup = await prisma.employee.findUnique({ where: { discordId: parsed.data.discordId } });
  if (dup) {
    res.status(409).json({ error: '이미 등록된 Discord ID입니다.' });
    return;
  }

  const created = await prisma.employee.create({
    data: {
      employeeCode: generateEmployeeCode(),
      discordId: parsed.data.discordId,
      discordUsername: parsed.data.discordUsername,
      name: parsed.data.name,
      position: parsed.data.position,
      role: parsed.data.role as EmployeeRole,
      status: parsed.data.status as EmployeeStatus,
      authToken: generateAuthToken(),
    },
  });

  res.status(201).json({ employee: serializeEmployee(created) });
});

const updateEmployeeSchema = z.object({
  name: z.string().trim().min(1).max(40).optional(),
  position: z.string().trim().min(1).max(30).optional(),
  role: z.enum(['STAFF', 'MANAGER', 'EXECUTIVE', 'ADMIN']).optional(),
  status: z.enum(['PENDING', 'ACTIVE', 'INACTIVE']).optional(),
  reissueToken: z.boolean().optional(),
});

adminRouter.patch('/employees/:id', async (req, res) => {
  const parsed = updateEmployeeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '잘못된 요청입니다.' });
    return;
  }

  const target = await prisma.employee.findUnique({ where: { id: req.params.id } });
  if (!target) {
    res.status(404).json({ error: '직원을 찾을 수 없습니다.' });
    return;
  }

  if (target.id === req.employee!.id && parsed.data.status && parsed.data.status !== 'ACTIVE') {
    res.status(400).json({ error: '현재 로그인한 본인 계정은 비활성화할 수 없습니다.' });
    return;
  }

  const updated = await prisma.employee.update({
    where: { id: target.id },
    data: {
      ...(parsed.data.name ? { name: parsed.data.name } : {}),
      ...(parsed.data.position ? { position: parsed.data.position } : {}),
      ...(parsed.data.role ? { role: parsed.data.role } : {}),
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.reissueToken ? { authToken: generateAuthToken() } : {}),
    },
  });

  res.json({ employee: serializeEmployee(updated) });
});
adminRouter.delete('/employees/:id', async (req, res) => {
  const target = await prisma.employee.findUnique({ where: { id: req.params.id } });
  if (!target) {
    res.status(404).json({ error: '직원을 찾을 수 없습니다.' });
    return;
  }
  if (target.id === req.employee!.id) {
    res.status(400).json({ error: '현재 로그인한 본인 계정은 삭제할 수 없습니다.' });
    return;
  }
  await prisma.employee.delete({ where: { id: target.id } });
  res.json({ ok: true });
});
