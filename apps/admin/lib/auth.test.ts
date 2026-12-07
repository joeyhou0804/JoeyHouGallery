import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ sql: vi.fn(), cookie: vi.fn(), fetch: vi.fn() }));
vi.mock('@vercel/postgres', () => ({ sql: mocks.sql }));
vi.mock('next/headers', () => ({ cookies: () => ({ get: mocks.cookie }) }));
import { checkOrigin, isAuthed, revokeSession, sendCode, verifyCode } from './auth';

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('POSTGRES_URL', 'configured');
  vi.stubEnv('ADMIN_PHONE', '+15555550123');
  vi.stubEnv('TWILIO_ACCOUNT_SID', 'test-account');
  vi.stubEnv('TWILIO_AUTH_TOKEN', 'test-secret');
  vi.stubEnv('TWILIO_VERIFY_SERVICE_SID', 'test-service');
  vi.stubGlobal('fetch', mocks.fetch);
  mocks.sql.mockResolvedValue({ rows: [{ id: 'challenge', hits: 1 }] });
});

describe('SMS administrator access', () => {
  it('rejects cross-origin requests', () => {
    expect(() =>
      checkOrigin(
        new Request('https://admin.example/api', { headers: { origin: 'https://other.example' } }),
      ),
    ).toThrow();
    expect(() =>
      checkOrigin(
        new Request('https://admin.example/api', { headers: { origin: 'https://admin.example' } }),
      ),
    ).not.toThrow();
  });
  it('does not accept a missing or expired session', async () => {
    expect(await isAuthed()).toBe(false);
    mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
    mocks.sql.mockResolvedValue({ rows: [] });
    expect(await isAuthed()).toBe(false);
  });
  it('checks the persisted session and protects mutations', async () => {
    mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
    expect(await isAuthed()).toBe(true);
    expect(
      await isAuthed(
        new Request('https://admin.example/api', {
          method: 'PUT',
          headers: { origin: 'https://other.example' },
        }),
      ),
    ).toBe(false);
  });
  it('sends only to the configured owner and returns an opaque challenge', async () => {
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => ({ status: 'pending' }) });
    expect(await sendCode()).toMatch(/^[a-f0-9]{64}$/);
    expect(mocks.fetch.mock.calls[0]?.[1].body.get('To')).toBe('+15555550123');
    expect(mocks.sql.mock.calls.some((c) => String(c[0]).includes('jg_rate_limits'))).toBe(true);
  });
  it('blocks sends when the persistent quota is exhausted', async () => {
    mocks.sql.mockResolvedValue({ rows: [] });
    await expect(sendCode()).rejects.toMatchObject({ status: 429 });
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it('requires a valid code and a browser challenge', async () => {
    await expect(verifyCode('abc')).rejects.toMatchObject({ status: 400 });
    await expect(verifyCode('123456')).rejects.toThrow('Request a new code');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it('rejects exhausted challenges before contacting Twilio', async () => {
    mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
    mocks.sql.mockResolvedValue({ rows: [] });
    await expect(verifyCode('123456')).rejects.toThrow('too many attempts');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it('does not create a session for an unapproved code', async () => {
    mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => ({ status: 'pending' }) });
    await expect(verifyCode('123456')).rejects.toThrow('invalid or expired');
    expect(mocks.sql.mock.calls.some((c) => String(c[0]).includes('INSERT INTO jg_sessions'))).toBe(
      false,
    );
  });
  it('consumes the challenge before creating a hashed session', async () => {
    mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => ({ status: 'approved' }) });
    const session = await verifyCode('123456');
    expect(session).toMatch(/^[a-f0-9]{64}$/);
    const insert = mocks.sql.mock.calls.find((c) =>
      String(c[0]).includes('INSERT INTO jg_sessions'),
    );
    expect(insert?.[1]).not.toBe(session);
  });
  it('rejects concurrent reuse after Twilio approves', async () => {
    mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
    mocks.sql
      .mockResolvedValueOnce({ rows: [{ id: 'challenge' }] })
      .mockResolvedValueOnce({ rows: [] });
    mocks.fetch.mockResolvedValue({ ok: true, json: async () => ({ status: 'approved' }) });
    await expect(verifyCode('123456')).rejects.toThrow('already used');
  });
  it('revokes the persisted session on sign out', async () => {
    mocks.cookie.mockReturnValue({ value: 'a'.repeat(64) });
    await revokeSession();
    expect(String(mocks.sql.mock.calls[0]?.[0])).toContain('DELETE FROM jg_sessions');
  });
});
