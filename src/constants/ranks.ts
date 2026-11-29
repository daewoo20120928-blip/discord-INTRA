<<<<<<< HEAD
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
=======
export const COMPANY_RANKS = [
  { level: 1, name: '인턴' },
  { level: 2, name: '대리' },
  { level: 3, name: '주임' },
  { level: 4, name: '과장' },
  { level: 5, name: '차장' },
  { level: 6, name: '부장' },
  { level: 7, name: '이사' },
  { level: 8, name: '상무' },
  { level: 9, name: '전무' },
  { level: 10, name: '부사장' },
  { level: 11, name: '부회장' },
  { level: 12, name: '회장' },
] as const;

export type CompanyRankName = (typeof COMPANY_RANKS)[number]['name'];

export function findRankByName(input: string) {
  const cleaned = input.trim();
  return COMPANY_RANKS.find((r) => r.name === cleaned) ?? null;
}

export function findRankByLevel(level: number) {
  return COMPANY_RANKS.find((r) => r.level === level) ?? null;
}

export function formatDiscordNickname(currentNickname: string, newRank: string): string {
  const allRankNames = COMPANY_RANKS.map((r) => r.name).join('|');
  const prefixRegex = new RegExp(`^\\[(?:${allRankNames}|대표대행|사원|계장|사장)\\]\\s*`);
  const suffixParenRegex = new RegExp(`\\s*\\((?:${allRankNames}|대표대행|사원|계장|사장)\\)$`);

  const trimmed = currentNickname.trim();

  if (prefixRegex.test(trimmed)) {
    const baseName = trimmed.replace(prefixRegex, '').replace(suffixParenRegex, '').trim() || '직원';
    return `[${newRank}] ${baseName}`.slice(0, 32);
  }

  const baseName = trimmed.replace(suffixParenRegex, '').trim() || '직원';
  return `${baseName} (${newRank})`.slice(0, 32);
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
}
