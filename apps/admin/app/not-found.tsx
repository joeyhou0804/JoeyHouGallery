import Link from 'next/link';
import { C, SiteLogo } from '@joey/ui';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        padding: 24,
        textAlign: 'center',
        fontFamily: 'var(--jg-font-body), system-ui, sans-serif',
      }}
    >
      <SiteLogo size="sm" />
      <h1
        style={{
          margin: 0,
          fontFamily: 'var(--jg-font-display), var(--jg-font-body), sans-serif',
          fontWeight: 700,
          fontSize: 'clamp(3rem, 10vw, 5rem)',
          color: C.red,
          transform: 'rotate(-2deg)',
          lineHeight: 1,
        }}
      >
        404
      </h1>
      <p style={{ margin: 0, fontWeight: 600, fontSize: 15, color: C.gray }}>
        This page fell off the gallery wall.
      </p>
      <Link
        href="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          borderRadius: 999,
          fontFamily: 'var(--jg-font-display), var(--jg-font-body), sans-serif',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          fontSize: 14,
          textDecoration: 'none',
          background: C.red,
          color: '#FFFFFF',
          border: `3px solid ${C.brown}`,
          boxShadow: `0 5px 0 ${C.brown}`,
          padding: '11px 24px',
        }}
      >
        Back to dashboard
      </Link>
    </main>
  );
}
