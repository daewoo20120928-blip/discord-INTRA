const fs = require('fs');

// 1. prisma/schema.prisma 에 ApprovalRequest 테이블 추가
let schema = fs.readFileSync('prisma/schema.prisma', 'utf8');
if (!schema.includes('model ApprovalRequest')) {
  schema = schema.replace(
    /  attendanceLogs\s+AttendanceLog\[\]/,
    '  attendanceLogs     AttendanceLog[]\n  submittedApprovals ApprovalRequest[] @relation("ApprovalRequester")\n  reviewedApprovals  ApprovalRequest[] @relation("ApprovalApprover")'
  );
  schema += `

enum ApprovalStatus {
  PENDING
  APPROVED
  REJECTED
}

model ApprovalRequest {
  id            String         @id @default(cuid())
  requesterId   String
  requester     Employee       @relation("ApprovalRequester", fields: [requesterId], references: [id], onDelete: Cascade)
  approverId    String?
  approver      Employee?      @relation("ApprovalApprover", fields: [approverId], references: [id], onDelete: SetNull)
  category      String
  title         String
  amount        BigInt         @default(0)
  referenceUrl  String?
  content       String
  status        ApprovalStatus @default(PENDING)
  reviewComment String?
  reviewedAt    DateTime?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  @@index([status])
  @@index([requesterId])
}
`;
  fs.writeFileSync('prisma/schema.prisma', schema, 'utf8');
  console.log('✅ prisma/schema.prisma 업데이트 완료');
}

// 2. src/web/routes/approvals.ts 생성
const approvalsRouteCode = `import { ApprovalRequest, ApprovalStatus, Employee } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { isValidHttpUrl, serializePublicEmployee } from '../../utils/serializer';
import { requireAuth, requireRoles } from '../middleware/auth';

export const approvalsRouter = Router();

approvalsRouter.use(requireAuth);

function serializeApproval(
  item: ApprovalRequest & {
    requester?: Employee;
    approver?: Employee | null;
  }
) {
  return {
    id: item.id,
    requesterId: item.requesterId,
    approverId: item.approverId,
    category: item.category,
    title: item.title,
    amount: Number(item.amount),
    referenceUrl: item.referenceUrl,
    content: item.content,
    status: item.status,
    reviewComment: item.reviewComment,
    reviewedAt: item.reviewedAt,
    createdAt: item.createdAt,
    ...(item.requester ? { requester: serializePublicEmployee(item.requester) } : {}),
    ...(item.approver ? { approver: serializePublicEmployee(item.approver) } : { approver: null }),
  };
}

// 내 결재 요청 목록 조회
approvalsRouter.get('/my', async (req, res) => {
  const list = await prisma.approvalRequest.findMany({
    where: { requesterId: req.employee!.id },
    include: { approver: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ approvals: list.map(serializeApproval) });
});

// 새 결재 요청 등록 ("결재 바랍니다")
const createApprovalSchema = z.object({
  category: z.string().trim().min(1).max(30),
  title: z.string().trim().min(1, '결재 제목을 입력해 주세요.').max(100),
  amount: z.coerce.number().int().min(0).max(1_000_000_000_000).optional().default(0),
  referenceUrl: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => !v || isValidHttpUrl(v), '올바른 URL(http:// 또는 https://)을 입력해 주세요.'),
  content: z.string().trim().min(1, '결재 내용을 입력해 주세요.').max(2000),
});

approvalsRouter.post('/', async (req, res) => {
  const parsed = createApprovalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '입력값이 올바르지 않습니다.' });
    return;
  }

  const created = await prisma.approvalRequest.create({
    data: {
      requesterId: req.employee!.id,
      category: parsed.data.category,
      title: parsed.data.title,
      amount: BigInt(parsed.data.amount),
      referenceUrl: parsed.data.referenceUrl || null,
      content: parsed.data.content,
      status: 'PENDING',
    },
    include: { requester: true, approver: true },
  });

  res.status(201).json({ approval: serializeApproval(created) });
});

// [고위직 전용] 전체 결재함 조회
approvalsRouter.get('/admin', requireRoles(['ADMIN', 'EXECUTIVE', 'MANAGER']), async (req, res) => {
  const statusParam = typeof req.query.status === 'string' ? req.query.status : 'ALL';
  const where =
    statusParam === 'PENDING' || statusParam === 'APPROVED' || statusParam === 'REJECTED'
      ? { status: statusParam as ApprovalStatus }
      : {};

  const [list, pendingCount] = await Promise.all([
    prisma.approvalRequest.findMany({
      where,
      include: { requester: true, approver: true },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.approvalRequest.count({ where: { status: 'PENDING' } }),
  ]);

  res.json({
    pendingCount,
    approvals: list.map(serializeApproval),
  });
});

// [고위직 전용] 결재 승인 / 반려 처리
const decideSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewComment: z.string().trim().max(500).optional().default(''),
});

approvalsRouter.patch('/:id/decide', requireRoles(['ADMIN', 'EXECUTIVE', 'MANAGER']), async (req, res) => {
  const parsed = decideSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: '잘못된 결재 상태입니다.' });
    return;
  }

  const existing = await prisma.approvalRequest.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ error: '해당 결재 문서를 찾을 수 없습니다.' });
    return;
  }

  const updated = await prisma.approvalRequest.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status,
      reviewComment: parsed.data.reviewComment || null,
      approverId: req.employee!.id,
      reviewedAt: new Date(),
    },
    include: { requester: true, approver: true },
  });

  res.json({ approval: serializeApproval(updated) });
});

// 결재 취소/삭제 (본인의 대기 건 또는 고위직)
approvalsRouter.delete('/:id', async (req, res) => {
  const existing = await prisma.approvalRequest.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ error: '해당 결재 문서를 찾을 수 없습니다.' });
    return;
  }

  const isHighRank = ['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(req.employee!.role);
  const isOwnerPending = existing.requesterId === req.employee!.id && existing.status === 'PENDING';

  if (!isHighRank && !isOwnerPending) {
    res.status(403).json({ error: '대기 중인 본인 요청 또는 고위직만 삭제할 수 있습니다.' });
    return;
  }

  await prisma.approvalRequest.delete({ where: { id: existing.id } });
  res.json({ ok: true });
});
`;
fs.writeFileSync('src/web/routes/approvals.ts', approvalsRouteCode, 'utf8');
console.log('✅ src/web/routes/approvals.ts 생성 완료');

// 3. src/web/server.ts 에 라우트 등록
let serverTs = fs.readFileSync('src/web/server.ts', 'utf8');
if (!serverTs.includes('approvalsRouter')) {
  serverTs = serverTs.replace(
    "import { authRouter } from './routes/auth';",
    "import { authRouter } from './routes/auth';\nimport { approvalsRouter } from './routes/approvals';"
  );
  serverTs = serverTs.replace(
    "app.use('/api/admin', adminRouter);",
    "app.use('/api/admin', adminRouter);\n  app.use('/api/approvals', approvalsRouter);"
  );
  fs.writeFileSync('src/web/server.ts', serverTs, 'utf8');
  console.log('✅ src/web/server.ts 라우트 연결 완료');
}

// 4. public/index.html 에 결재 요청 카드 + 고위직 결재함 + 모달 추가
let indexHtml = fs.readFileSync('public/index.html', 'utf8');
if (!indexHtml.includes('id="my-approvals-tbody"')) {
  const myApprovalCard = `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 class="font-semibold">전자결재 올리기 ("결재 바랍니다")</h3>
              <p class="text-xs text-slate-400 mt-0.5">고위직(관리자)에게 지출/정산/업무 결재를 요청합니다.</p>
            </div>
            <button id="open-approval-modal-btn" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">
              + 결재 올리기
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="bg-slate-950/70 text-slate-400 text-xs">
                <tr>
                  <th class="px-4 py-3">요청일시</th>
                  <th class="px-4 py-3">구분</th>
                  <th class="px-4 py-3">제목 / 내용</th>
                  <th class="px-4 py-3 text-right">요청 금액</th>
                  <th class="px-4 py-3">상태</th>
                  <th class="px-4 py-3">결재자 / 의견</th>
                  <th class="px-4 py-3 text-center">취소</th>
                </tr>
              </thead>
              <tbody id="my-approvals-tbody" class="divide-y divide-slate-800"></tbody>
            </table>
          </div>
        </div>
      </section>`;

  indexHtml = indexHtml.replace(/<\/section>\s*<section id="tab-admin"/, myApprovalCard + '\n\n      <section id="tab-admin"');

  const adminApprovalCard = `
        <div class="bg-slate-900 border border-indigo-500/30 rounded-2xl overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-indigo-950/20">
            <div class="flex items-center gap-2.5">
              <h3 class="font-semibold text-indigo-300">✍️ 고위직 전용 전자결재함</h3>
              <span id="admin-approval-pending-badge" class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300">대기 0건</span>
            </div>
            <select id="admin-approval-filter" class="rounded-xl bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs">
              <option value="ALL">전체 보기</option>
              <option value="PENDING">결재 대기만</option>
              <option value="APPROVED">승인 완료</option>
              <option value="REJECTED">반려됨</option>
            </select>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead class="bg-slate-950/70 text-slate-400 text-xs">
                <tr>
                  <th class="px-4 py-3">요청일시</th>
                  <th class="px-4 py-3">기안자</th>
                  <th class="px-4 py-3">구분</th>
                  <th class="px-4 py-3">제목 / 내용 / 첨부링크</th>
                  <th class="px-4 py-3 text-right">요청 금액</th>
                  <th class="px-4 py-3">결재 상태</th>
                  <th class="px-4 py-3 text-center">고위직 결재</th>
                </tr>
              </thead>
              <tbody id="admin-approvals-tbody" class="divide-y divide-slate-800"></tbody>
            </table>
          </div>
        </div>
`;

  indexHtml = indexHtml.replace(
    /<div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">\s*<div class="px-6 py-4 border-b border-slate-800 flex items-center justify-between">\s*<h3 class="font-semibold">전체 직원 목록/,
    adminApprovalCard + '\n        <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">\n          <div class="px-6 py-4 border-b border-slate-800 flex items-center justify-between">\n            <h3 class="font-semibold">전체 직원 목록'
  );

  const approvalModals = `
  <div id="approval-create-modal" class="fixed inset-0 z-40 hidden bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-bold">전자결재 요청 ("결재 바랍니다")</h3>
        <button id="close-approval-create-modal" class="text-slate-400 hover:text-white text-xl">&times;</button>
      </div>
      <form id="approval-create-form" class="space-y-3.5">
        <div>
          <label class="block text-xs text-slate-400 mb-1">결재 구분 *</label>
          <select id="ap-category" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm">
            <option value="지출/정산 결재">지출/정산 결재</option>
            <option value="업무 보고/품의">업무 보고/품의</option>
            <option value="휴가/조퇴 신청">휴가/조퇴 신청</option>
            <option value="기타 품의">기타 품의</option>
          </select>
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">제목 *</label>
          <input id="ap-title" type="text" required maxlength="100" placeholder="예: 11월 방송 정산금 결제 바랍니다" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">요청 금액 (원, 금액 없을 시 0)</label>
          <input id="ap-amount" type="number" min="0" value="0" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">참고 링크 (선택, URL)</label>
          <input id="ap-url" type="url" placeholder="https://..." class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-xs text-slate-400 mb-1">상세 내용 *</label>
          <textarea id="ap-content" rows="4" required maxlength="2000" placeholder="사유 및 세부 내역을 적고 '결재 바랍니다'를 제출해 주세요." class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="cancel-approval-create-btn" class="px-4 py-2 rounded-xl bg-slate-800 text-sm">취소</button>
          <button type="submit" class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold">결재 올리기</button>
        </div>
      </form>
    </div>
  </div>

  <div id="approval-decide-modal" class="fixed inset-0 z-40 hidden bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-4">
      <h3 class="text-lg font-bold">고위직 결재 처리</h3>
      <div id="decide-summary" class="rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-xs text-slate-300 space-y-1"></div>
      <input type="hidden" id="decide-approval-id" />
      <div>
        <label class="block text-xs text-slate-400 mb-1">결재 의견 (선택)</label>
        <textarea id="decide-comment" rows="3" maxlength="500" placeholder="승인 또는 반려 사유를 입력하세요." class="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"></textarea>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" id="close-decide-modal" class="px-4 py-2 rounded-xl bg-slate-800 text-sm">취소</button>
        <button type="button" id="reject-approval-btn" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold">반려</button>
        <button type="button" id="approve-approval-btn" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold">결재 승인</button>
      </div>
    </div>
  </div>
`;

  indexHtml = indexHtml.replace('<script src="/app.js"></script>', approvalModals + '\n  <script src="/app.js"></script>');
  fs.writeFileSync('public/index.html', indexHtml, 'utf8');
  console.log('✅ public/index.html 전자결재 UI 추가 완료');
}

// 5. public/app.js 에 전자결재 로직 추가
let appJs = fs.readFileSync('public/app.js', 'utf8');
if (!appJs.includes('loadMyApprovals')) {
  appJs = appJs.replace(
    'state.currentLog = data.currentLog;',
    'state.currentLog = data.currentLog;\n  loadMyApprovals().catch((err) => showToast(err.message, "error"));'
  );
  appJs = appJs.replace(
    'state.adminEmployees = empData.employees;',
    'state.adminEmployees = empData.employees;\n  loadAdminApprovals().catch((err) => showToast(err.message, "error"));'
  );
  appJs = appJs.replace(
    'bindEvents();',
    'bindEvents();\n  bindApprovalEvents();'
  );

  appJs += `

const APPROVAL_BADGES = {
  PENDING: '<span class="px-2 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-300">결재대기</span>',
  APPROVED: '<span class="px-2 py-0.5 rounded-full text-xs bg-emerald-500/20 text-emerald-300">승인완료</span>',
  REJECTED: '<span class="px-2 py-0.5 rounded-full text-xs bg-rose-500/20 text-rose-300">반려됨</span>',
};

let adminApprovalsCache = [];

async function loadMyApprovals() {
  const data = await apiFetch('/api/approvals/my');
  const tbody = document.getElementById('my-approvals-tbody');
  if (!tbody) return;
  if (data.approvals.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-6 text-center text-slate-500">올린 결재 문서가 없습니다.</td></tr>';
    return;
  }
  tbody.innerHTML = data.approvals.map((ap) => {
    const link = safeHref(ap.referenceUrl);
    const approverText = ap.approver
      ? \`\${escapeHtml(ap.approver.name)} (\${escapeHtml(ap.reviewComment || '의견 없음')})\`
      : '-';
    return \`
      <tr class="hover:bg-slate-800/40">
        <td class="px-4 py-3 text-xs text-slate-300">\${escapeHtml(formatKstTime(ap.createdAt))}</td>
        <td class="px-4 py-3 text-xs">\${escapeHtml(ap.category)}</td>
        <td class="px-4 py-3">
          <div class="font-medium">\${escapeHtml(ap.title)}</div>
          <div class="text-xs text-slate-400 whitespace-pre-wrap">\${escapeHtml(ap.content)}</div>
          \${link ? \`<a href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-indigo-400 underline">첨부 링크 ↗</a>\` : ''}
        </td>
        <td class="px-4 py-3 text-right font-semibold text-emerald-400">\${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
        <td class="px-4 py-3">\${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
        <td class="px-4 py-3 text-xs text-slate-300">\${approverText}</td>
        <td class="px-4 py-3 text-center">
          \${ap.status === 'PENDING' ? \`<button data-cancel-ap="\${escapeHtml(ap.id)}" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs">취소</button>\` : '-'}
        </td>
      </tr>
    \`;
  }).join('');
}

async function loadAdminApprovals() {
  const filterEl = document.getElementById('admin-approval-filter');
  const status = filterEl ? filterEl.value : 'ALL';
  const data = await apiFetch('/api/approvals/admin?status=' + encodeURIComponent(status));
  adminApprovalsCache = data.approvals;

  const badge = document.getElementById('admin-approval-pending-badge');
  if (badge) badge.textContent = \`대기 \${data.pendingCount}건\`;

  const tbody = document.getElementById('admin-approvals-tbody');
  if (!tbody) return;
  if (data.approvals.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-6 text-center text-slate-500">접수된 결재 문서가 없습니다.</td></tr>';
    return;
  }
  tbody.innerHTML = data.approvals.map((ap) => {
    const link = safeHref(ap.referenceUrl);
    const reqName = ap.requester ? \`\${ap.requester.name} (\${ap.requester.position})\` : '-';
    return \`
      <tr class="hover:bg-slate-800/40">
        <td class="px-4 py-3 text-xs text-slate-300">\${escapeHtml(formatKstTime(ap.createdAt))}</td>
        <td class="px-4 py-3 font-medium">\${escapeHtml(reqName)}</td>
        <td class="px-4 py-3 text-xs">\${escapeHtml(ap.category)}</td>
        <td class="px-4 py-3">
          <div class="font-medium">\${escapeHtml(ap.title)}</div>
          <div class="text-xs text-slate-400 whitespace-pre-wrap">\${escapeHtml(ap.content)}</div>
          \${link ? \`<a href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-indigo-400 underline">첨부 링크 ↗</a>\` : ''}
          \${ap.reviewComment ? \`<div class="text-xs text-indigo-300 mt-1">💬 결재의견: \${escapeHtml(ap.reviewComment)}</div>\` : ''}
        </td>
        <td class="px-4 py-3 text-right font-semibold text-emerald-400">\${ap.amount > 0 ? escapeHtml(formatWon(ap.amount)) : '-'}</td>
        <td class="px-4 py-3">\${APPROVAL_BADGES[ap.status] || escapeHtml(ap.status)}</td>
        <td class="px-4 py-3 text-center space-x-1 whitespace-nowrap">
          <button data-decide-ap="\${escapeHtml(ap.id)}" class="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold">결재하기</button>
          <button data-del-ap="\${escapeHtml(ap.id)}" class="px-2 py-1 rounded bg-rose-900/60 hover:bg-rose-800 text-xs text-rose-200">삭제</button>
        </td>
      </tr>
    \`;
  }).join('');
}

function bindApprovalEvents() {
  const closeCreate = () => document.getElementById('approval-create-modal').classList.add('hidden');
  document.getElementById('open-approval-modal-btn')?.addEventListener('click', () => {
    document.getElementById('approval-create-form').reset();
    document.getElementById('approval-create-modal').classList.remove('hidden');
  });
  document.getElementById('close-approval-create-modal')?.addEventListener('click', closeCreate);
  document.getElementById('cancel-approval-create-btn')?.addEventListener('click', closeCreate);

  document.getElementById('approval-create-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/approvals', {
        method: 'POST',
        body: JSON.stringify({
          category: document.getElementById('ap-category').value,
          title: document.getElementById('ap-title').value.trim(),
          amount: Number(document.getElementById('ap-amount').value || 0),
          referenceUrl: document.getElementById('ap-url').value.trim(),
          content: document.getElementById('ap-content').value.trim(),
        }),
      });
      closeCreate();
      showToast('결재 요청이 고위직에게 전달되었습니다!');
      await loadMyApprovals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('my-approvals-tbody')?.addEventListener('click', async (e) => {
    const cancelId = e.target.dataset.cancelAp;
    if (!cancelId) return;
    if (!confirm('대기 중인 결재 요청을 취소하시겠습니까?')) return;
    try {
      await apiFetch('/api/approvals/' + cancelId, { method: 'DELETE' });
      showToast('결재 요청이 취소되었습니다.');
      await loadMyApprovals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('admin-approval-filter')?.addEventListener('change', () => {
    loadAdminApprovals().catch((err) => showToast(err.message, 'error'));
  });

  document.getElementById('admin-approvals-tbody')?.addEventListener('click', async (e) => {
    const decideId = e.target.dataset.decideAp;
    const delId = e.target.dataset.delAp;

    if (decideId) {
      const item = adminApprovalsCache.find((x) => x.id === decideId);
      if (!item) return;
      document.getElementById('decide-approval-id').value = item.id;
      document.getElementById('decide-comment').value = item.reviewComment || '';
      document.getElementById('decide-summary').innerHTML =
        '<div><strong>제목:</strong> ' + escapeHtml(item.title) + '</div>' +
        '<div><strong>금액:</strong> ' + escapeHtml(formatWon(item.amount)) + '</div>' +
        '<div><strong>내용:</strong> ' + escapeHtml(item.content) + '</div>';
      document.getElementById('approval-decide-modal').classList.remove('hidden');
    }

    if (delId) {
      if (!confirm('이 결재 문서를 삭제하시겠습니까?')) return;
      try {
        await apiFetch('/api/approvals/' + delId, { method: 'DELETE' });
        showToast('결재 문서가 삭제되었습니다.');
        await loadAdminApprovals();
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  });

  document.getElementById('close-decide-modal')?.addEventListener('click', () => {
    document.getElementById('approval-decide-modal').classList.add('hidden');
  });

  const submitDecision = async (status) => {
    const id = document.getElementById('decide-approval-id').value;
    const reviewComment = document.getElementById('decide-comment').value.trim();
    try {
      await apiFetch('/api/approvals/' + id + '/decide', {
        method: 'PATCH',
        body: JSON.stringify({ status, reviewComment }),
      });
      document.getElementById('approval-decide-modal').classList.add('hidden');
      showToast(status === 'APPROVED' ? '결재가 승인되었습니다.' : '결재가 반려되었습니다.');
      await loadAdminApprovals();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  document.getElementById('approve-approval-btn')?.addEventListener('click', () => submitDecision('APPROVED'));
  document.getElementById('reject-approval-btn')?.addEventListener('click', () => submitDecision('REJECTED'));
}
`;
  fs.writeFileSync('public/app.js', appJs, 'utf8');
  console.log('✅ public/app.js 전자결재 로직 추가 완료');
}