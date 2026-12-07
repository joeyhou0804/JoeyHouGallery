'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Btn,
  C,
  Chip,
  Field,
  Input,
  LoadingDots,
  Panel,
  PatternBg,
  SiteLogo,
} from '@joey/ui';

export default function LoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [phone, setPhone] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/admin/api/admin/auth', { cache: 'no-store' })
      .then((res) => {
        if (res.ok) router.replace('/');
        else if (!cancelled) setChecking(false);
      })
      .catch(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const submit = async (e?: React.FormEvent, resend = false) => {
    e?.preventDefault();
    if (submitting) return;
    const sending = !sent || resend;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/admin/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sending ? { action: 'send' } : { code }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; phoneLast4?: string };
      if (res.ok && sending) {
        setSent(true);
        setCode('');
        setPhone(json.phoneLast4 ?? '');
        setCooldown(60);
        return;
      }
      if (res.ok) {
        router.replace('/');
        router.refresh();
        return;
      }
      setError(json.error ?? 'Sign-in failed');
    } catch {
      setError('Network error — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        overflow: 'hidden',
        background: C.offwhite,
      }}
    >
      <PatternBg id="login-pattern" variant="minimal" color={C.brown} opacity={0.05} />
      <div style={{ position: 'relative', width: '100%', maxWidth: 400 }}>
        <Panel pad={28}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <SiteLogo size="md" />
            <Chip tone="red">ADMIN</Chip>
          </div>
          {checking ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '28px 0 12px' }}>
              <LoadingDots label="Checking session" />
            </div>
          ) : (
            <form
              onSubmit={(e) => void submit(e)}
              style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              {error && (
                <Alert tone="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}
              <p style={{ margin: 0, lineHeight: 1.6, color: C.brown }}>
                {sent
                  ? `Enter the six-digit code sent to your phone${phone ? ` ending in ${phone}` : ''}.`
                  : 'Add projects, arrange sections, and publish your work. Sign in with a code sent to your phone.'}
              </p>
              {sent && (
                <Field label="Verification code" htmlFor="admin-code">
                  <Input
                    id="admin-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    placeholder="000000"
                    autoFocus
                    required
                  />
                </Field>
              )}
              <Btn
                type="submit"
                fullWidth
                loading={submitting}
                disabled={sent && code.length !== 6}
                arrow
              >
                {sent ? 'Enter gallery' : 'Send verification code'}
              </Btn>
              {sent && (
                <Btn
                  type="button"
                  variant="subtle"
                  disabled={submitting || cooldown > 0}
                  onClick={() => void submit(undefined, true)}
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Send another code'}
                </Btn>
              )}
              <a href="https://www.joeyhou.gallery" style={{ textAlign: 'center', color: C.brown }}>
                Back to the gallery
              </a>
            </form>
          )}
        </Panel>
      </div>
    </main>
  );
}
