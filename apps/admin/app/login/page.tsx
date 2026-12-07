'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Btn, C, Chip, Field, Input, LoadingDots, Panel, PatternBg, SiteLogo } from '@joey/ui';

export default function LoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/auth', { cache: 'no-store' })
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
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
            <form onSubmit={submit} style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {error && (
                <Alert tone="error" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}
              <Field label="Password" htmlFor="admin-password">
                <Input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Admin password"
                  autoComplete="current-password"
                  autoFocus
                />
              </Field>
              <Btn type="submit" fullWidth loading={submitting} disabled={!password} arrow>
                Sign in
              </Btn>
            </form>
          )}
        </Panel>
      </div>
    </main>
  );
}
