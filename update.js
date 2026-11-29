require('dotenv').config();
const fs = require('fs');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function genToken() {
  return crypto.randomBytes(24).toString('hex');
}

function genCode() {
  return 'EMP-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

async function main() {
  // 1. 기존 직원 확인 및 본인 최고관리자(ADMIN) 권한 보정
  const allEmployees = await prisma.employee.findMany({ orderBy: { createdAt: 'asc' } });
  console.log('\n📋 현재 등록된 직원 수:', allEmployees.length);
  for (const emp of allEmployees) {
    console.log(` - ${emp.name} (${emp.position}) | discordId=${emp.discordId} | role=${emp.role} | status=${emp.status}`);
  }

  const adminDiscordId = (process.env.INITIAL_ADMIN_DISCORD_ID || '').trim();
  if (adminDiscordId) {
    const me = await prisma.employee.findUnique({ where: { discordId: adminDiscordId } });
    if (me) {
      await prisma.employee.update({
        where: { id: me.id },
        data: { role: 'ADMIN', status: 'ACTIVE' },
      });
      console.log(`\n✅ 본인 계정(${me.name})을 최고관리자(ADMIN / ACTIVE)로 확정했습니다!`);
    }
  }

  // 만약 아직 ADMIN/EXECUTIVE가 1명도 없다면 첫 번째 등록 직원을 ADMIN으로 승격
  const highRankCount = await prisma.employee.count({
    where: { role: { in: ['ADMIN', 'EXECUTIVE'] }, status: 'ACTIVE' },
  });
  if (highRankCount === 0 && allEmployees.length > 0) {
    await prisma.employee.update({
      where: { id: allEmployees[0].id },
      data: { role: 'ADMIN', status: 'ACTIVE' },
    });
    console.log(`✅ 첫 번째 직원(${allEmployees[0].name})을 최고관리자(ADMIN)로 승격했습니다!`);
  }

  // 2. 개인용 계정 (닉네임: seoyun1122 / 직급: 대표대행) 생성 또는 토큰 발급
  const personalDiscordId = 'personal-seoyun1122';
  const existingPersonal = await prisma.employee.findUnique({
    where: { discordId: personalDiscordId },
  });

  let personalAccount;
  if (existingPersonal) {
    personalAccount = await prisma.employee.update({
      where: { id: existingPersonal.id },
      data: {
        name: 'seoyun1122',
        position: '대표대행',
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });
  } else {
    personalAccount = await prisma.employee.create({
      data: {
        employeeCode: genCode(),
        discordId: personalDiscordId,
        discordUsername: 'seoyun1122',
        name: 'seoyun1122',
        position: '대표대행',
        role: 'ADMIN',
        status: 'ACTIVE',
        authToken: genToken(),
      },
    });
  }

  console.log('\n==================================================');
  console.log('🪪 [개인용 대표대행 계정 생성 완료]');
  console.log(' - 닉네임   :', personalAccount.name);
  console.log(' - 직급     :', personalAccount.position);
  console.log(' - 권한     :', personalAccount.role, '(고위직 대시보드 사용 가능)');
  console.log(' - 사번     :', personalAccount.employeeCode);
  console.log(' - 인증토큰 :', personalAccount.authToken);
  console.log('==================================================\n');

  // 3. 백엔드 admin.ts 에 직원 완전 삭제(DELETE) API 추가
  const adminTsPath = 'src/web/routes/admin.ts';
  let adminTs = fs.readFileSync(adminTsPath, 'utf8');
  if (!adminTs.includes("adminRouter.delete('/employees/:id'")) {
    adminTs += `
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
`;
    fs.writeFileSync(adminTsPath, adminTs, 'utf8');
    console.log('✅ src/web/routes/admin.ts 에 직원 삭제 API 추가 완료');
  }

  // 4. 프론트엔드 app.js 에 퇴직처리 / 복직 / 삭제 / 토큰 복사 버튼 추가
  const appJsPath = 'public/app.js';
  let appJs = fs.readFileSync(appJsPath, 'utf8');

  const oldTokenTd = `<td class="px-4 py-3 font-mono text-[11px] text-slate-400">\${escapeHtml(emp.authToken.slice(0, 10))}...</td>
        <td class="px-4 py-3 text-center space-x-1 whitespace-nowrap">
          \${
            emp.status === 'PENDING'
              ? \`<button data-quick-approve="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold">승인</button>\`
              : ''
          }
          <button data-edit-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs">관리</button>
        </td>`;

  const newTokenTd = `<td class="px-4 py-3 font-mono text-[11px] text-slate-400">
          <span>\${escapeHtml(emp.authToken.slice(0, 10))}...</span>
          <button data-copy-token="\${escapeHtml(emp.authToken)}" class="ml-1.5 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-indigo-300">복사</button>
        </td>
        <td class="px-4 py-3 text-center space-x-1 whitespace-nowrap">
          \${
            emp.status === 'PENDING'
              ? \`<button data-quick-approve="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold">승인</button>\`
              : ''
          }
          \${
            emp.status === 'INACTIVE'
              ? \`<button data-quick-approve="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold">복직</button>\`
              : \`<button data-retire-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded bg-amber-700/80 hover:bg-amber-600 text-xs font-semibold">퇴직처리</button>\`
          }
          <button data-edit-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs">관리</button>
          <button data-del-emp="\${escapeHtml(emp.id)}" class="px-2.5 py-1 rounded bg-rose-900/60 hover:bg-rose-800 text-xs text-rose-200">삭제</button>
        </td>`;

  if (appJs.includes(oldTokenTd)) {
    appJs = appJs.replace(oldTokenTd, newTokenTd);
  }

  const oldListener = `    const approveId = e.target.dataset.quickApprove;
    const editEmpId = e.target.dataset.editEmp;`;

  const newListener = `    const approveId = e.target.dataset.quickApprove;
    const editEmpId = e.target.dataset.editEmp;
    const retireId = e.target.dataset.retireEmp;
    const delEmpId = e.target.dataset.delEmp;
    const copyToken = e.target.dataset.copyToken;

    if (copyToken) {
      await navigator.clipboard.writeText(copyToken);
      showToast('인증 토큰이 클립보드에 복사되었습니다!');
    }

    if (retireId) {
      if (!confirm('정말 퇴직 처리하시겠습니까? (로그인이 차단되며 기존 정산 기록은 보존됩니다)')) return;
      try {
        await apiFetch(\`/api/admin/employees/\${retireId}\`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'INACTIVE' }),
        });
        showToast('퇴직 처리가 완료되었습니다.');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    if (delEmpId) {
      if (!confirm('정말 이 직원을 완전히 삭제하시겠습니까? (출퇴근 기록도 함께 삭제됩니다)')) return;
      try {
        await apiFetch(\`/api/admin/employees/\${delEmpId}\`, { method: 'DELETE' });
        showToast('직원이 삭제되었습니다.');
        await loadAdminDashboard();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }`;

  if (appJs.includes(oldListener)) {
    appJs = appJs.replace(oldListener, newListener);
  }

  fs.writeFileSync(appJsPath, appJs, 'utf8');
  console.log('✅ public/app.js 에 퇴직처리 / 복직 / 삭제 / 토큰복사 버튼 추가 완료');
}

main()
  .catch((e) => {
    console.error('❌ 오류:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());