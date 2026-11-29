import { Employee, EmployeeRole } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { prisma } from '../../db/prisma';
import { verifySessionJwt } from '../../utils/crypto';

declare global {
  namespace Express {
    interface Request {
      employee?: Employee;
    }
  }
}

export const SESSION_COOKIE_NAME = 'intranet_session';

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: '로그인이 필요합니다.' });
    return;
  }

  const payload = verifySessionJwt(token);
  if (!payload) {
    res.clearCookie(SESSION_COOKIE_NAME);
    res.status(401).json({ error: '세션이 만료되었거나 유효하지 않습니다.' });
    return;
  }

<<<<<<< HEAD
  const employee = await prisma.employee.findUnique({ where: { id: payload.employeeId } });
=======
  const employee = await prisma.employee.findUnique({
    where: { id: payload.employeeId },
  });

>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
  if (!employee) {
    res.clearCookie(SESSION_COOKIE_NAME);
    res.status(401).json({ error: '등록된 직원 정보를 찾을 수 없습니다.' });
    return;
  }

  if (employee.status !== 'ACTIVE') {
    res.clearCookie(SESSION_COOKIE_NAME);
<<<<<<< HEAD
    res.status(403).json({ error: '승인 대기 중이거나 퇴직/비활성화된 계정입니다.' });
=======
    res.status(403).json({ error: '승인 대기 중이거나 비활성화된 계정입니다.' });
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
    return;
  }

  req.employee = employee;
  next();
}

export function requireRoles(roles: EmployeeRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.employee) {
      res.status(401).json({ error: '로그인이 필요합니다.' });
      return;
    }
    if (!roles.includes(req.employee.role)) {
      res.status(403).json({ error: '고위직/관리자 권한이 필요합니다.' });
      return;
    }
    next();
  };
<<<<<<< HEAD
}
=======
}
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
