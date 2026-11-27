export const COMPANY_RANKS = [
  { level: 1, name: "인턴" },
  { level: 2, name: "대리" },
  { level: 3, name: "주임" },
  { level: 4, name: "과장" },
  { level: 5, name: "차장" },
  { level: 6, name: "부장" },
  { level: 7, name: "이사" },
  { level: 8, name: "상무" },
  { level: 9, name: "전무" },
  { level: 10, name: "부사장" },
  { level: 11, name: "부회장" },
  { level: 12, name: "회장" },
] as const;

export type CompanyRankName = (typeof COMPANY_RANKS)[number]["name"];

export function findRankByName(input: string) {
  const cleaned = input.trim();
  return COMPANY_RANKS.find((r) => r.name === cleaned) ?? null;
}

export function findRankByLevel(level: number) {
  return COMPANY_RANKS.find((r) => r.level === level) ?? null;
}

/**
 * 예:
 * - "seoyun1122 (대표대행)" + "과장" -> "seoyun1122 (과장)"
 * - "[인턴] 홍길동" + "과장" -> "[과장] 홍길동"
 * - "홍길동" + "과장" -> "홍길동 (과장)"
 */
export function formatDiscordNickname(currentNickname: string, newRank: string): string {
  const allRankNames = COMPANY_RANKS.map((r) => r.name).join("|");
  const prefixRegex = new RegExp(`^\\[(?:${allRankNames}|대표대행|사원|계장|사장)\\]\\s*`);
  const suffixParenRegex = new RegExp(`\\s*\\((?:${allRankNames}|대표대행|사원|계장|사장)\\)$`);

  let baseName = currentNickname.trim();

  if (prefixRegex.test(baseName)) {
    baseName = baseName.replace(prefixRegex, "").replace(suffixParenRegex, "").trim();
    return `[${newRank}] ${baseName}`.slice(0, 32);
  }

  baseName = baseName.replace(suffixParenRegex, "").trim();
  return `${baseName} (${newRank})`.slice(0, 32);
}
