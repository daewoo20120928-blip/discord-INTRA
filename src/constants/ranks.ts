import { EmployeeRole } from '@prisma/client';

export const POSITION_RANKS = [
  '인턴',
  '대리',
  '주임',
  '과장',
  '차장',
  '부장',
  '이사',
  '상무',
  '전무',
  '부사장',
  '회장',
] as const;

export const ALL_ALLOWED_POSITIONS = [...POSITION_RANKS, '대표대행'] as const;

const EXECUTIVE_POSITIONS = new Set(['이사', '상무', '전무', '부사장', '회장', '대표대행']);
const MANAGER_POSITIONS = new Set(['차장', '부장']);

export function resolvePromotedRole(newPosition: string, currentRole: EmployeeRole): EmployeeRole {
  if (currentRole === 'ADMIN') return 'ADMIN';
  if (EXECUTIVE_POSITIONS.has(newPosition)) return 'EXECUTIVE';
  if (MANAGER_POSITIONS.has(newPosition)) {
    return currentRole === 'EXECUTIVE' ? 'EXECUTIVE' : 'MANAGER';
  }
  return currentRole;
}
