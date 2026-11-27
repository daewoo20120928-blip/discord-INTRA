import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function generateAuthToken(): string {
  return crypto.randomBytes(24).toString('hex');
}

export function generateEmployeeCode(): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `EMP-${suffix}`;
}

export interface SessionPayload {
  employeeId: string;
  discordId: string;
  role: string;
}

export function signSessionJwt(payload: SessionPayload): string {
  return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: '7d' });
}

export function verifySessionJwt(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, env.SESSION_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

export function signOAuthState(state: string): string {
  return jwt.sign({ state }, env.SESSION_SECRET, { expiresIn: '10m' });
}

export function verifyOAuthState(token: string): string | null {
  try {
    const decoded = jwt.verify(token, env.SESSION_SECRET) as { state: string };
    return decoded.state;
  } catch {
    return null;
  }
}