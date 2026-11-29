const fs = require('fs');

// 1. prisma/schema.prisma 에서 하루 1회 제한(unique) 해제 -> 다중 출퇴근 허용
let schema = fs.readFileSync('prisma/schema.prisma', 'utf8');
schema = schema.replace('@@unique([employeeId, workDate])', '@@index([employeeId, workDate])');
fs.writeFileSync('prisma/schema.prisma', schema, 'utf8');
console.log('Updated: prisma/schema.prisma');

// 2. src/bot/client.ts 에서 금일 중복 출근 차단 해제
let clientTs = fs.readFileSync('src/bot/client.ts', 'utf8');
clientTs = clientTs.replace(
  /const todayDone = await prisma\.attendanceLog\.findUnique\(\{[^}]+\{[^}]+\{[^}]+\}\s*\}\s*\}\);\s*if \(todayDone\) \{[\s\S]*?\}/,
  ''
);
fs.writeFileSync('src/bot/client.ts', clientTs, 'utf8');
console.log('Updated: src/bot/client.ts');

// 3. src/web/routes/attendance.ts 업데이트 (다중 출근 허용 + 고유 출근일수 집계)
let attTs = fs.readFileSync('src/web/routes/attendance.ts', 'utf8');
attTs = attTs.replace(
  /prisma\.attendanceLog\.findUnique\(\{\s*where:\s*\{\s*employeeId_workDate:\s*\{\s*employeeId:\s*employee\.id,\s*workDate:\s*today\s*\}\s*\},\s*\}\)/,
  `prisma.attendanceLog.findFirst({
      where: { employeeId: employee.id, workDate: today },
      orderBy: { clockInAt: 'desc' },
    })`
);
attTs = attTs.replace(
  /const existingToday = await prisma\.attendanceLog\.findUnique\(\{[^}]+\{[^}]+\{[^}]+\}\s*\}\s*\}\);\s*if \(existingToday\) \{[\s\S]*?\}/,
  ''
);
attTs = attTs.replace(
  'daysCount: monthLogs.length,',
  'daysCount: new Set(monthLogs.map((l) => l.workDate)).size,'
);
fs.writeFileSync('src/web/routes/attendance.ts', attTs, 'utf8');
console.log('Updated: src/web/routes/attendance.ts');

// 4. public/app.js: 퇴근 완료 후에도 "다시 출근하기" 버튼 표시
let appJs = fs.readFileSync('public/app.js', 'utf8');
const targetElseBlock = /\} else \{\s*const link = safeHref\(data\.currentLog\.streamUrl\);[\s\S]*?actionArea\.innerHTML = `[\s\S]*?`;\s*\}/;
appJs = appJs.replace(
  targetElseBlock,
  `} else {
    badge.className = 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8F3FF] text-[#1B64DA]';
    badge.textContent = \`직전 퇴근 완료 · \${data.currentLog.workDate}\`;
    actionArea.innerHTML = \`
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1 text-sm text-[#4E5968]">
          <p>직전 근무 정산 <strong class="text-[#3182F6] ml-1">\${escapeHtml(formatWon(data.currentLog.revenue))}</strong></p>
          <p class="text-xs text-[#8B95A1]">퇴근 시각: \${escapeHtml(formatKstTime(data.currentLog.clockOutAt))}</p>
        </div>
        <button id="clock-in-btn" class="px-6 py-3.5 rounded-2xl bg-[#3182F6] hover:bg-[#1B64DA] text-white text-sm font-semibold shadow-sm transition shrink-0">
          다시 출근하기
        </button>
      </div>
    \`;
    document.getElementById('clock-in-btn').addEventListener('click', handleClockIn);
  }`
);
fs.writeFileSync('public/app.js', appJs, 'utf8');
console.log('Updated: public/app.js');

console.log('DONE!');