import { NextResponse } from 'next/server';
import {
  COOKIE,
  CHALLENGE,
  SESSION_MAX_AGE,
  checkOrigin,
  isAuthed,
  sendCode,
  verifyCode,
  revokeSession,
} from '../../../../lib/auth';

export const dynamic = 'force-dynamic';
const options = {
  httpOnly: true,
  sameSite: 'strict' as const,
  path: '/admin',
  secure: process.env.NODE_ENV === 'production',
};
function failure(error: unknown) {
  const status = error instanceof Error && 'status' in error ? Number(error.status) : 503;
  return NextResponse.json(
    {
      error:
        error instanceof Error && 'status' in error
          ? error.message
          : 'Sign-in is temporarily unavailable. Please try again.',
    },
    { status },
  );
}
export async function POST(req: Request) {
  try {
    checkOrigin(req);
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }
    if (body?.action === 'send') {
      const challenge = await sendCode();
      const res = NextResponse.json({ ok: true, phoneLast4: process.env.ADMIN_PHONE?.slice(-4) });
      res.cookies.set(CHALLENGE, challenge, { ...options, maxAge: 600 });
      return res;
    }
    const session = await verifyCode(body?.code);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, session, { ...options, maxAge: SESSION_MAX_AGE });
    res.cookies.set(CHALLENGE, '', { ...options, maxAge: 0 });
    return res;
  } catch (error) {
    return failure(error);
  }
}
export async function GET() {
  try {
    return (await isAuthed())
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  } catch (error) {
    return failure(error);
  }
}
export async function DELETE(req: Request) {
  try {
    checkOrigin(req);
    await revokeSession();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, '', { ...options, maxAge: 0 });
    res.cookies.set(CHALLENGE, '', { ...options, maxAge: 0 });
    return res;
  } catch (error) {
    return failure(error);
  }
}
