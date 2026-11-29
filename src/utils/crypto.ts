import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function generateAuthToken(): string {
  return crypto.randomBytes(24).toString('hex');
}

export function generateEmployeeCode(): string {
<<<<<<< HEAD
  return 'EMP-' + crypto.randomBytes(3).toString('hex').toUpperCase();
=======
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `EMP-${suffix}`;
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
}

export interface SessionPayload {
  employeeId: string;
  discordId: string;
  role: string;
}

export function signSessionJwt(payload: SessionPayload): string {
<<<<<<< HEAD
  return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: '1d' });
=======
  return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: '7d' });
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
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
<<<<<<< HEAD
    return (jwt.verify(token, env.SESSION_SECRET) as { state: string }).state;
  } catch {
    return null;
  }
}
=======
    const decoded = jwt.verify(token, env.SESSION_SECRET) as { state: string };
    return decoded.state;
  } catch {
    return null;
  }
}
>>>>>>> 6f1a398b6fceb6162e4c5a20b153ed70c3259b9b
