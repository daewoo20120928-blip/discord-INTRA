<<<<<<< HEAD
import { ApprovalRequest, ApprovalStatus, Employee } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { sendDiscordAuditLog } from '../../utils/discordLogger';
=======
﻿import { ApprovalRequest, ApprovalStatus, Employee } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../db/prisma';
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
import { isValidHttpUrl, serializePublicEmployee } from '../../utils/serializer';
import { requireAuth, requireRoles } from '../middleware/auth';

export const approvalsRouter = Router();
<<<<<<< HEAD
approvalsRouter.use(requireAuth);

function serializeApproval(
  item: ApprovalRequest & { requester?: Employee; approver?: Employee | null }
=======

approvalsRouter.use(requireAuth);

function serializeApproval(
  item: ApprovalRequest & {
    requester?: Employee;
    approver?: Employee | null;
  }
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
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

<<<<<<< HEAD
=======
// 내 결재 요청 목록 조회
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
approvalsRouter.get('/my', async (req, res) => {
  const list = await prisma.approvalRequest.findMany({
    where: { requesterId: req.employee!.id },
    include: { approver: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ approvals: list.map(serializeApproval) });
});

<<<<<<< HEAD
=======
// 새 결재 요청 등록 ("결재 바랍니다")
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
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

<<<<<<< HEAD
  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '새 결재 요청 ("결재 바랍니다")',
    color: 0xf59e0b,
    fields: [
      { name: '기안자', value: `${req.employee!.name} (${req.employee!.position})`, inline: true },
      { name: '구분', value: created.category, inline: true },
      { name: '금액', value: `${Number(created.amount).toLocaleString('ko-KR')}원`, inline: true },
      { name: '제목', value: created.title, inline: false },
    ],
  });

  res.status(201).json({ approval: serializeApproval(created) });
});

=======
  res.status(201).json({ approval: serializeApproval(created) });
});

// [고위직 전용] 전체 결재함 조회
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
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

<<<<<<< HEAD
  res.json({ pendingCount, approvals: list.map(serializeApproval) });
});

=======
  res.json({
    pendingCount,
    approvals: list.map(serializeApproval),
  });
});

// [고위직 전용] 결재 승인 / 반려 처리
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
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

<<<<<<< HEAD
const existing = await prisma.approvalRequest.findUnique({ where: { id: String(req.params.id) } });  if (!existing) {
=======
  const existing = await prisma.approvalRequest.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) {
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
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

<<<<<<< HEAD
  await sendDiscordAuditLog({
    source: '사내사이트',
    title: parsed.data.status === 'APPROVED' ? '전자결재 승인' : '전자결재 반려',
    color: parsed.data.status === 'APPROVED' ? 0x059669 : 0xe11d48,
    fields: [
      { name: '문서 제목', value: updated.title, inline: false },
      { name: '기안자', value: updated.requester.name, inline: true },
      { name: '결재자', value: `${req.employee!.name} (${req.employee!.position})`, inline: true },
      { name: '의견', value: parsed.data.reviewComment || '-', inline: false },
    ],
  });

  res.json({ approval: serializeApproval(updated) });
});

approvalsRouter.delete('/:id', async (req, res) => {
  const existing = await prisma.approvalRequest.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ error: '결재 문서를 찾을 수 없습니다.' });
    return;
  }
  const isHighRank = ['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(req.employee!.role);
  const isOwnerPending = existing.requesterId === req.employee!.id && existing.status === 'PENDING';
=======
  res.json({ approval: serializeApproval(updated) });
});

// 결재 취소/삭제 (본인의 대기 건 또는 고위직)
approvalsRouter.delete('/:id', async (req, res) => {
  const existing = await prisma.approvalRequest.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) {
    res.status(404).json({ error: '해당 결재 문서를 찾을 수 없습니다.' });
    return;
  }

  const isHighRank = ['ADMIN', 'EXECUTIVE', 'MANAGER'].includes(req.employee!.role);
  const isOwnerPending = existing.requesterId === req.employee!.id && existing.status === 'PENDING';

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  if (!isHighRank && !isOwnerPending) {
    res.status(403).json({ error: '대기 중인 본인 요청 또는 고위직만 삭제할 수 있습니다.' });
    return;
  }
<<<<<<< HEAD
  await prisma.approvalRequest.delete({ where: { id: existing.id } });
  res.json({ ok: true });
});
=======

  await prisma.approvalRequest.delete({ where: { id: existing.id } });
  res.json({ ok: true });
});
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
