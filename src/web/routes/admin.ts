import { EmployeeRole, EmployeeStatus, Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { ALL_ALLOWED_POSITIONS, resolvePromotedRole } from '../../constants/ranks';
import { prisma } from '../../db/prisma';
import { generateAuthToken, generateEmployeeCode } from '../../utils/crypto';
import { buildCsv } from '../../utils/csv';
import { sendDiscordAuditLog } from '../../utils/discordLogger';
import { isValidHttpUrl, serializeAttendanceLog, serializeEmployee } from '../../utils/serializer';
import { formatKstDateTime, getKstMonthString, getMonthRange } from '../../utils/time';
import { requireAuth, requireRoles } from '../middleware/auth';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRoles(['ADMIN', 'EXECUTIVE', 'MANAGER']));

function resolveRangeFromQuery(query: Record<string, unknown>) {
  const monthParam = typeof query.month === 'string' && /^\d{4}-\d{2}$/.test(query.month) ? query.month : '';
  const selectedMonth = monthParam || getKstMonthString();
  const monthBounds = getMonthRange(selectedMonth);

  const startDate =
    typeof query.startDate === 'string' && query.startDate
      ? query.startDate
      : monthBounds.startDate;
  const endDate =
    typeof query.endDate === 'string' && query.endDate
      ? query.endDate
      : monthBounds.endDate;

  return { selectedMonth, startDate, endDate };
}

function buildAttendanceWhere(query: Record<string, unknown>): Prisma.AttendanceLogWhereInput {
  const { startDate, endDate } = resolveRangeFromQuery(query);
  const status = typeof query.status === 'string' && query.status !== 'ALL' ? query.status : undefined;
  const search = typeof query.search === 'string' ? query.search.trim() : '';

  const where: Prisma.AttendanceLogWhereInput = {
    workDate: { gte: startDate, lte: endDate },
  };

  if (status === 'CLOCKED_IN' || status === 'CLOCKED_OUT') where.status = status;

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
  const { selectedMonth, startDate, endDate } = resolveRangeFromQuery(req.query);
  const where = buildAttendanceWhere({ ...req.query, month: selectedMonth, startDate, endDate });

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

  const employeeStats = Array.from(statsMap.values()).sort((a, b) => b.totalRevenue - a.totalRevenue);

  res.json({
    selectedMonth,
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
  const { selectedMonth, startDate, endDate } = resolveRangeFromQuery(req.query);
  const where = buildAttendanceWhere({ ...req.query, month: selectedMonth, startDate, endDate });
  const logs = await prisma.attendanceLog.findMany({
    where,
    include: { employee: true },
    orderBy: [{ workDate: 'desc' }, { clockInAt: 'desc' }],
  });

  const headers = ['근무일', '사번', '이름', '직급', '디스코드명', '상태', '출근시각(KST)', '퇴근시각(KST)', '방송링크', '수익금(원)', '수익인증사진', '메모'];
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
    log.proofImage ? '첨부됨' : '없음',
    log.memo ?? '',
  ]);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="attendance_${startDate}_to_${endDate}.csv"`);
  res.send(buildCsv(headers, rows));
});

const updateLogSchema = z.object({
  status: z.enum(['CLOCKED_IN', 'CLOCKED_OUT']).optional(),
  streamUrl: z.string().trim().optional().nullable().refine((v) => !v || isValidHttpUrl(v), '올바른 URL 형식이 아닙니다.'),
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
    res.status(404).json({ error: '출퇴근 기록을 찾을 수 없습니다.' });
    return;
  }

  const nextStatus = parsed.data.status ?? existing.status;
  const updated = await prisma.attendanceLog.update({
    where: { id: existing.id },
    data: {
      status: nextStatus,
      clockOutAt: nextStatus === 'CLOCKED_IN' ? null : existing.clockOutAt ?? new Date(),
      ...(parsed.data.streamUrl !== undefined ? { streamUrl: parsed.data.streamUrl || null } : {}),
      ...(parsed.data.revenue !== undefined ? { revenue: BigInt(parsed.data.revenue) } : {}),
      ...(parsed.data.memo !== undefined ? { memo: parsed.data.memo || null } : {}),
    },
    include: { employee: true },
  });

  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '출퇴근/수익금 기록 수정',
    color: 0x6366f1,
    fields: [
      { name: '대상 직원', value: `${updated.employee.name} (${updated.workDate})`, inline: true },
      { name: '수정 수익금', value: `${Number(updated.revenue).toLocaleString('ko-KR')}원`, inline: true },
      { name: '처리자', value: req.employee!.name, inline: true },
    ],
  });

  res.json({ log: serializeAttendanceLog(updated) });
});

adminRouter.delete('/attendance/:id', async (req, res) => {
  const deleted = await prisma.attendanceLog.delete({ where: { id: req.params.id }, include: { employee: true } });
  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '출퇴근 기록 삭제',
    color: 0xe11d48,
    fields: [
      { name: '대상 직원', value: `${deleted.employee.name} (${deleted.workDate})`, inline: true },
      { name: '삭제자', value: req.employee!.name, inline: true },
    ],
  });
  res.json({ ok: true });
});

adminRouter.get('/employees', async (_req, res) => {
  const employees = await prisma.employee.findMany({ orderBy: [{ status: 'asc' }, { createdAt: 'desc' }] });
  res.json({ employees: employees.map(serializeEmployee) });
});

const createEmployeeSchema = z.object({
  discordId: z.string().trim().min(3, '디스코드 ID 또는 식별자를 입력해 주세요.'),
  discordUsername: z.string().trim().min(1).default('수동등록'),
  name: z.string().trim().min(1).max(40),
  position: z.string().trim().min(1).max(30),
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

  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '직원 수동 등록',
    color: 0x10b981,
    fields: [
      { name: '직원', value: `${created.name} (${created.position})`, inline: true },
      { name: '등록자', value: req.employee!.name, inline: true },
    ],
  });

  res.status(201).json({ employee: serializeEmployee(created) });
});

// [고위직/대표 전용] 사내 인트라넷 승진 처리
const promoteSchema = z.object({
  position: z.string().trim().refine((v) => (ALL_ALLOWED_POSITIONS as readonly string[]).includes(v), '허용된 직급을 선택해 주세요.'),
  role: z.enum(['STAFF', 'MANAGER', 'EXECUTIVE', 'ADMIN']).optional(),
});

adminRouter.patch('/employees/:id/promote', requireRoles(['ADMIN', 'EXECUTIVE']), async (req, res) => {
  const parsed = promoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '입력값이 올바르지 않습니다.' });
    return;
  }

  if (parsed.data.role === 'ADMIN' && req.employee!.role !== 'ADMIN') {
    res.status(403).json({ error: '최고관리자(ADMIN) 권한 부여는 대표(ADMIN)만 가능합니다.' });
    return;
  }

const target = await prisma.employee.findUnique({ where: { id: String(req.params.id) } });  if (!target) {
    res.status(404).json({ error: '직원을 찾을 수 없습니다.' });
    return;
  }

  const prevPosition = target.position;
  const nextRole = (parsed.data.role as EmployeeRole | undefined) ?? resolvePromotedRole(parsed.data.position, target.role);

  const updated = await prisma.employee.update({
    where: { id: target.id },
    data: { position: parsed.data.position, role: nextRole },
  });

  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '직원 승진 발령',
    color: 0xf59e0b,
    fields: [
      { name: '대상', value: updated.name, inline: true },
      { name: '직급 변경', value: `${prevPosition} → **${updated.position}**`, inline: true },
      { name: '발령자', value: `${req.employee!.name} (${req.employee!.position})`, inline: true },
    ],
  });

  res.json({ employee: serializeEmployee(updated) });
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

const target = await prisma.employee.findUnique({ where: { id: String(req.params.id) } });  if (!target) {
    res.status(404).json({ error: '직원을 찾을 수 없습니다.' });
    return;
  }
  if (target.id === req.employee!.id && parsed.data.status && parsed.data.status !== 'ACTIVE') {
    res.status(400).json({ error: '현재 로그인한 본인 계정은 퇴직/비활성화할 수 없습니다.' });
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

  await sendDiscordAuditLog({
    source: '사내사이트',
    title: parsed.data.status === 'INACTIVE' ? '직원 퇴직 처리' : '직원 정보 수정',
    color: parsed.data.status === 'INACTIVE' ? 0xd97706 : 0x3182f6,
    fields: [
      { name: '대상', value: `${updated.name} (${updated.position})`, inline: true },
      { name: '상태', value: updated.status, inline: true },
      { name: '처리자', value: req.employee!.name, inline: true },
    ],
  });

  res.json({ employee: serializeEmployee(updated) });
});

adminRouter.delete('/employees/:id', async (req, res) => {
const target = await prisma.employee.findUnique({ where: { id: String(req.params.id) } });  if (!target) {
    res.status(404).json({ error: '직원을 찾을 수 없습니다.' });
    return;
  }
  if (target.id === req.employee!.id) {
    res.status(400).json({ error: '현재 로그인한 본인 계정은 삭제할 수 없습니다.' });
    return;
  }
  await prisma.employee.delete({ where: { id: target.id } });

  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '직원 계정 삭제',
    color: 0xe11d48,
    fields: [
      { name: '삭제된 직원', value: `${target.name} (${target.position})`, inline: true },
      { name: '처리자', value: req.employee!.name, inline: true },
    ],
  });

  res.json({ ok: true });
});
