import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'jg_admin';
const TOKEN_SUBJECT = 'joey-gallery-admin';
export const SESSION_MAX_AGE = 60 * 60 * 24; // 24h

export function adminPasswordSet(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function expectedToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac('sha256', password).update(TOKEN_SUBJECT).digest('hex');
}

/** Returns the session token when `password` matches ADMIN_PASSWORD, else null. */
export function tokenForPassword(password: string): string | null {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured || password !== configured) return null;
  return expectedToken();
}

/** Server-side session check for every /api/admin/* route. */
export function isAuthed(): boolean {
  const expected = expectedToken();
  if (!expected) return false;
  const token = cookies().get(COOKIE)?.value;
  if (!token || token.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(token, 'utf8'), Buffer.from(expected, 'utf8'));
}
