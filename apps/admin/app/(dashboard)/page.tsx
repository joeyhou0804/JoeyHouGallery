'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Btn, C, Card, Chip, HomeSvg, PageHeader, Panel, PencilSvg } from '@joey/ui';
import { SECTIONS } from '@joey/content';
import { NewCategory } from './_new-category';
import type { SectionContent, SectionMeta } from '@joey/content';
import { apiFetch, CenteredLoader } from './_components';
import AdminShell from './_shell';
import { SectionIconChip } from './_shell';

type AllContentResponse = {
  hasDb: boolean;
  categories?: SectionMeta[];
  content: Record<string, unknown>;
  meta: Record<string, string>;
};

function countSectionMedia(sec: SectionContent | undefined): { blocks: number; media: number } {
  if (!sec) return { blocks: 0, media: 0 };
  let media = 0;
  for (const b of sec.blocks) {
    if (b.type === 'gallery') media += b.images.length;
    else if (b.type === 'intro') media += b.images?.length ?? 0;
    else media += b.items.length;
  }
  return { blocks: sec.blocks.length, media };
}

function formatUpdated(iso: string | undefined): string {
  if (!iso) return 'Not saved yet — showing seed content';
  const d = new Date(iso);
  return `Updated ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

function DashCard({
  icon,
  title,
  subtitle,
  stats,
  updated,
  onEdit,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  stats: string;
  updated: string;
  onEdit: () => void;
}) {
  return (
    <Card hoverable style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {icon}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--jg-font-display), var(--jg-font-body), sans-serif', fontWeight: 700, fontSize: 16, color: C.brown }}>
            {title}
          </div>
          <div style={{ fontWeight: 600, fontSize: 12, color: C.gray }}>{subtitle}</div>
        </div>
      </div>
      <div style={{ fontWeight: 600, fontSize: 12.5, color: C.brown }}>{stats}</div>
      <div style={{ fontWeight: 600, fontSize: 11.5, color: C.gray }}>{updated}</div>
      <div style={{ marginTop: 'auto' }}>
        <Btn variant="primary" size="xs" arrow onClick={onEdit}>
          Edit
        </Btn>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  return (
    <AdminShell>
      <DashboardInner />
    </AdminShell>
  );
}

function DashboardInner() {
  const router = useRouter();
  const [state, setState] = useState<{ status: 'loading' } | { status: 'error'; error: string } | { status: 'ready'; data: AllContentResponse }>({
    status: 'loading',
  });

  useEffect(() => {
    let cancelled = false;
    apiFetch<AllContentResponse>('/api/admin/content')
      .then((data) => {
        if (!cancelled) setState({ status: 'ready', data });
      })
      .catch((e) => {
        if (!cancelled) setState({ status: 'error', error: e instanceof Error ? e.message : String(e) });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageHeader kicker="Joey Hou Gallery" title="Dashboard" sub="Everything on the site, editable from here." />

      {state.status === 'loading' && <CenteredLoader label="Loading content overview" />}

      {state.status === 'error' && (
        <Panel>
          <Alert tone="error">{state.error}</Alert>
        </Panel>
      )}

      {state.status === 'ready' && (
        <>
          {!state.data.hasDb && (
            <div style={{ marginBottom: 20 }}>
              <Alert tone="info">
                Running on bundled seed content — saving is disabled until POSTGRES_URL is configured.
              </Alert>
            </div>
          )}
          <NewCategory />
          <div className="adm-dash-grid">
            <DashCard
              icon={
                <span
                  aria-hidden="true"
                  style={{
                    width: 40,
                    height: 40,
                    flex: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 12,
                    background: C.pageBlue,
                    border: `2.5px solid ${C.brown}`,
                    color: '#FFFFFF',
                  }}
                >
                  <HomeSvg size={22} />
                </span>
              }
              title="Home"
              subtitle="首页"
              stats="Hero, loading screen & logo"
              updated={formatUpdated(state.data.meta['home'])}
              onEdit={() => router.push('/content/home')}
            />
            {(state.data.categories ?? SECTIONS).map((s) => {
              const sec = state.data.content[s.slug] as SectionContent | undefined;
              const counts = countSectionMedia(sec);
              return (
                <DashCard
                  key={s.slug}
                  icon={<SectionIconChip slug={s.slug} />}
                  title={s.title.en}
                  subtitle={s.title.zh}
                  stats={`${counts.blocks} blocks · ${counts.media} media items`}
                  updated={formatUpdated(state.data.meta[s.slug])}
                  onEdit={() => router.push(`/content/${s.slug}`)}
                />
              );
            })}
            <DashCard
              icon={
                <span
                  aria-hidden="true"
                  style={{
                    width: 40,
                    height: 40,
                    flex: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 12,
                    background: C.brown,
                    border: `2.5px solid ${C.brown}`,
                    color: '#FFFFFF',
                  }}
                >
                  <PencilSvg size={22} />
                </span>
              }
              title="Settings"
              subtitle="站点设置"
              stats="Site chrome: nav, footer, SEO"
              updated={formatUpdated(state.data.meta['chrome'])}
              onEdit={() => router.push('/settings')}
            />
          </div>
          <div style={{ marginTop: 22, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip tone="gray">Media library</Chip>
            <Btn variant="ghost" size="sm" onClick={() => router.push('/media')}>
              Upload & manage images
            </Btn>
          </div>
        </>
      )}
    </>
  );
}
