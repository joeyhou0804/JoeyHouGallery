import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { sql } from '@vercel/postgres';

export const COOKIE = 'jg_admin';
export const CHALLENGE = 'jg_challenge';
export const SESSION_MAX_AGE = 60 * 60 * 24;
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const token = () => randomBytes(32).toString('hex');
const validToken = (value: string) => /^[a-f0-9]{64}$/.test(value);
export const authError = (message: string, status = 401) =>
  Object.assign(new Error(message), { status });

let initialization: Promise<void> | undefined;
async function ready() {
  if (!process.env.POSTGRES_URL) throw authError('Admin storage is not configured.', 503);
  return (initialization ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS jg_sessions (token_hash text PRIMARY KEY, expires_at timestamptz NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS jg_challenges (id text PRIMARY KEY, expires_at timestamptz NOT NULL, attempts integer NOT NULL DEFAULT 0, consumed boolean NOT NULL DEFAULT false)`;
    await sql`CREATE TABLE IF NOT EXISTS jg_rate_limits (key text PRIMARY KEY, hits integer NOT NULL, resets_at timestamptz NOT NULL)`;
  })().catch((error) => {
    initialization = undefined;
    throw error;
  }));
}

function sameOrigin(req: Request) {
  return [
    new URL(req.url).origin,
    'https://www.joeyhou.gallery',
    'https://joeyhou.gallery',
    ...(process.env.NODE_ENV !== 'production'
      ? ['http://localhost:3003', 'http://127.0.0.1:3003']
      : []),
  ].includes(req.headers.get('origin') ?? '');
}
export function checkOrigin(req: Request) {
  if (!sameOrigin(req)) throw authError('This request must come from the Gallery admin.', 403);
}

export async function isAuthed(req?: Request): Promise<boolean> {
  if (req && !['GET', 'HEAD'].includes(req.method) && !sameOrigin(req)) return false;
  const value = cookies().get(COOKIE)?.value ?? '';
  if (!validToken(value)) return false;
  await ready();
  const { rows } =
    await sql`SELECT 1 FROM jg_sessions WHERE token_hash=${hash(value)} AND expires_at>now()`;
  return rows.length === 1;
}

async function limit(key: string, max: number, seconds: number) {
  await ready();
  const { rows } = await sql`INSERT INTO jg_rate_limits(key,hits,resets_at)
    VALUES(${key},1,now()+${seconds}*interval '1 second')
    ON CONFLICT(key) DO UPDATE SET
      hits=CASE WHEN jg_rate_limits.resets_at<=now() THEN 1 ELSE jg_rate_limits.hits+1 END,
      resets_at=CASE WHEN jg_rate_limits.resets_at<=now() THEN now()+${seconds}*interval '1 second' ELSE jg_rate_limits.resets_at END
    WHERE jg_rate_limits.resets_at<=now() OR jg_rate_limits.hits<${max} RETURNING hits`;
  if (!rows.length) throw authError('Please wait before requesting another code.', 429);
}

async function twilio(path: string, fields: Record<string, string>) {
  const {
    TWILIO_ACCOUNT_SID: sid,
    TWILIO_AUTH_TOKEN: secret,
    TWILIO_VERIFY_SERVICE_SID: service,
  } = process.env;
  if (!sid || !secret || !service || !process.env.ADMIN_PHONE)
    throw authError('SMS verification is not configured.', 503);
  const response = await fetch(`https://verify.twilio.com/v2/Services/${service}/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(fields),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw authError(
      path === 'VerificationCheck'
        ? 'That code is invalid or expired.'
        : 'Could not send a code. Try again shortly.',
      path === 'VerificationCheck' ? 401 : 503,
    );
  return (await response.json()) as { status: string };
}

export async function sendCode() {
  await limit('sms:minute', 1, 60);
  await limit('sms:hour', 5, 3600);
  await limit('sms:day', 10, 86400);
  const result = await twilio('Verifications', { To: process.env.ADMIN_PHONE!, Channel: 'sms' });
  if (result.status !== 'pending') throw authError('SMS verification could not start.', 503);
  const id = token();
  await sql`INSERT INTO jg_challenges(id,expires_at) VALUES(${hash(id)},now()+interval '10 minutes')`;
  return id;
}

export async function verifyCode(code: unknown) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code))
    throw authError('Enter the six-digit code.', 400);
  const id = cookies().get(CHALLENGE)?.value ?? '';
  if (!validToken(id)) throw authError('Request a new code first.');
  await ready();
  const { rows } =
    await sql`UPDATE jg_challenges SET attempts=attempts+1 WHERE id=${hash(id)} AND expires_at>now() AND consumed=false AND attempts<5 RETURNING id`;
  if (!rows.length)
    throw authError('Request a new code. This one expired or has too many attempts.');
  const result = await twilio('VerificationCheck', { To: process.env.ADMIN_PHONE!, Code: code });
  if (result.status !== 'approved') throw authError('That code is invalid or expired.');
  const claim =
    await sql`UPDATE jg_challenges SET consumed=true WHERE id=${hash(id)} AND consumed=false RETURNING id`;
  if (!claim.rows.length) throw authError('Code already used. Request a new code.');
  const session = token();
  await sql`INSERT INTO jg_sessions(token_hash,expires_at) VALUES(${hash(session)},now()+interval '24 hours')`;
  return session;
}

export async function revokeSession() {
  const value = cookies().get(COOKIE)?.value ?? '';
  if (!validToken(value)) return;
  await ready();
  await sql`DELETE FROM jg_sessions WHERE token_hash=${hash(value)}`;
}
