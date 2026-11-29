import crypto from 'crypto';
import { Request, Response, Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env';
import { prisma } from '../../db/prisma';
import { signOAuthState, signSessionJwt, verifyOAuthState } from '../../utils/crypto';
import { sendDiscordAuditLog } from '../../utils/discordLogger';
import { serializePublicEmployee } from '../../utils/serializer';
import { requireAuth, SESSION_COOKIE_NAME } from '../middleware/auth';

export const authRouter = Router();

const OAUTH_STATE_COOKIE = 'discord_oauth_state';

function isSecureRequest(req: Request): boolean {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
}

authRouter.get('/discord', (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  const signedState = signOAuthState(state);

  res.cookie(OAUTH_STATE_COOKIE, signedState, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    redirect_uri: env.DISCORD_REDIRECT_URI,
    response_type: 'code',
    scope: 'identify',
    state,
    prompt: 'consent',
  });

  res.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
});

authRouter.get('/discord/callback', async (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const stateCookie = req.cookies?.[OAUTH_STATE_COOKIE];

  res.clearCookie(OAUTH_STATE_COOKIE);

  if (!code || !state || !stateCookie) {
    res.redirect('/?authError=OAUTH_FAILED');
    return;
  }

  const verifiedState = verifyOAuthState(stateCookie);
  if (!verifiedState || verifiedState !== state) {
    res.redirect('/?authError=INVALID_STATE');
    return;
  }

  try {
    const tokenRes = await fetch('https://discord.com/api/v10/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: env.DISCORD_REDIRECT_URI,
      }),
    });

    if (!tokenRes.ok) {
      console.error('Discord OAuth Token Exchange Failed:', await tokenRes.text());
      res.redirect('/?authError=OAUTH_FAILED');
      return;
    }

    const tokenData = (await tokenRes.json()) as { access_token: string };

    const userRes = await fetch('https://discord.com/api/v10/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      res.redirect('/?authError=OAUTH_FAILED');
      return;
    }

    const discordUser = (await userRes.json()) as {
      id: string;
      username: string;
      avatar: string | null;
    };

    const employee = await prisma.employee.findUnique({
      where: { discordId: discordUser.id },
    });

    if (!employee) {
      res.redirect('/?authError=NOT_REGISTERED');
      return;
    }

    if (employee.status === 'PENDING') {
      res.redirect('/?authError=PENDING_APPROVAL');
      return;
    }

    if (employee.status === 'INACTIVE') {
      res.redirect('/?authError=INACTIVE');
      return;
    }

    const avatarUrl = discordUser.avatar
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png?size=256`
      : employee.avatarUrl;

    const updated = await prisma.employee.update({
      where: { id: employee.id },
      data: {
        discordUsername: discordUser.username,
        avatarUrl,
        lastLoginAt: new Date(),
      },
    });

    const jwtToken = signSessionJwt({
      employeeId: updated.id,
      discordId: updated.discordId,
      role: updated.role,
    });

    // maxAge를 7일로 설정하여 브라우저를 닫아도 로그아웃되지 않도록 유지
    res.cookie(SESSION_COOKIE_NAME, jwtToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecureRequest(req),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    await sendDiscordAuditLog({
      source: '사내사이트',
      title: '직원 로그인 (디스코드 OAuth2)',
      color: 0x3182f6,
      fields: [
        { name: '직원', value: `${updated.name} (${updated.position})`, inline: true },
        { name: '사번', value: updated.employeeCode, inline: true },
      ],
    });

    res.redirect('/');
  } catch (error) {
    console.error('Discord OAuth Callback Error:', error);
    res.redirect('/?authError=OAUTH_FAILED');
  }
});

const tokenLoginSchema = z.object({
  authToken: z.string().trim().min(10, '유효한 인증 토큰을 입력해 주세요.'),
});

authRouter.post('/token-login', async (req, res) => {
  const parsed = tokenLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || '입력값이 올바르지 않습니다.' });
    return;
  }

  const employee = await prisma.employee.findUnique({
    where: { authToken: parsed.data.authToken },
  });

  if (!employee) {
    res.status(401).json({ error: '일치하는 직원 인증 토큰이 없습니다. 디스코드에서 /직원등록을 먼저 진행해 주세요.' });
    return;
  }

  if (employee.status === 'PENDING') {
    res.status(403).json({ error: '직원 등록 승인 대기 중입니다. 관리자 승인 후 로그인할 수 있습니다.' });
    return;
  }

  if (employee.status === 'INACTIVE') {
    res.status(403).json({ error: '비활성화된 계정입니다. 관리자에게 문의하세요.' });
    return;
  }

  const updated = await prisma.employee.update({
    where: { id: employee.id },
    data: { lastLoginAt: new Date() },
  });

  const jwtToken = signSessionJwt({
    employeeId: updated.id,
    discordId: updated.discordId,
    role: updated.role,
  });

  res.cookie(SESSION_COOKIE_NAME, jwtToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureRequest(req),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  await sendDiscordAuditLog({
    source: '사내사이트',
    title: '직원 로그인 (인증 토큰)',
    color: 0x3182f6,
    fields: [
      { name: '직원', value: `${updated.name} (${updated.position})`, inline: true },
      { name: '사번', value: updated.employeeCode, inline: true },
    ],
  });

  res.json({ employee: serializePublicEmployee(updated) });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ employee: serializePublicEmployee(req.employee!) });
});

authRouter.post('/logout', (req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME);
  res.json({ ok: true });
});