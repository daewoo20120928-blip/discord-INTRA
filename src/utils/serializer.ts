import { AttendanceLog, Employee } from '@prisma/client';

export function serializeEmployee(emp: Employee) {
  return {
    id: emp.id,
    employeeCode: emp.employeeCode,
    discordId: emp.discordId,
    discordUsername: emp.discordUsername,
    avatarUrl: emp.avatarUrl,
    name: emp.name,
    position: emp.position,
    role: emp.role,
    status: emp.status,
    authToken: emp.authToken,
    lastLoginAt: emp.lastLoginAt,
    createdAt: emp.createdAt,
    updatedAt: emp.updatedAt,
  };
}

export function serializePublicEmployee(emp: Employee) {
  return {
    id: emp.id,
    employeeCode: emp.employeeCode,
    discordId: emp.discordId,
    discordUsername: emp.discordUsername,
    avatarUrl: emp.avatarUrl,
    name: emp.name,
    position: emp.position,
    role: emp.role,
    status: emp.status,
    lastLoginAt: emp.lastLoginAt,
    createdAt: emp.createdAt,
  };
}

export function serializeAttendanceLog(log: AttendanceLog & { employee?: Employee }) {
  return {
    id: log.id,
    employeeId: log.employeeId,
    workDate: log.workDate,
    clockInAt: log.clockInAt,
    clockOutAt: log.clockOutAt,
    status: log.status,
    streamUrl: log.streamUrl,
    revenue: Number(log.revenue),
    memo: log.memo,
    hasProofImage: Boolean(log.proofImage),
    createdAt: log.createdAt,
    updatedAt: log.updatedAt,
    ...(log.employee ? { employee: serializePublicEmployee(log.employee) } : {}),
  };
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidProofImageDataUrl(value: string): boolean {
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(value) && value.length <= 4_500_000;
}
