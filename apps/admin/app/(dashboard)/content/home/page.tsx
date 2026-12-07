'use client';

import { useState } from 'react';
import { Alert, Field, PageHeader, Panel } from '@joey/ui';
import type { HomeContent } from '@joey/content';
import {
  apiFetch,
  CenteredLoader,
  DirtyBar,
  ImagePathField,
  LocaleTag,
  LocalizedField,
  StringList,
  useContent,
  useDirty,
} from '../../_components';
import AdminShell from '../../_shell';

export default function HomeEditorPage() {
  return (
    <AdminShell>
      <HomeEditorInner />
    </AdminShell>
  );
}

function HomeEditorInner() {
  const state = useContent<HomeContent>('home');
  if (state.status === 'loading') return <CenteredLoader label="Loading home content" />;
  if (state.status === 'error') {
    return (
      <Panel>
        <Alert tone="error">{state.error}</Alert>
      </Panel>
    );
  }
  return <HomeForm initial={state.data} hasDb={state.hasDb} />;
}

function HomeForm({ initial, hasDb }: { initial: HomeContent; hasDb: boolean }) {
  const { data, setData, dirty, reset, markSaved } = useDirty<HomeContent>(initial);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  const setHero = (patch: Partial<HomeContent['hero']>) => setData({ ...data, hero: { ...data.hero, ...patch } });
  const setLoading = (patch: Partial<HomeContent['loading']>) => setData({ ...data, loading: { ...data.loading, ...patch } });

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await apiFetch<{ ok: true; updatedAt: string }>('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'home', data }),
      });
      markSaved(data);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 4000);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader kicker="Content" title="Home" accent="首页" sub="Hero, loading screen and logo for the landing page." />

      {!hasDb && (
        <div style={{ marginBottom: 18 }}>
          <Alert tone="info">Running on bundled seed content — saving is disabled until POSTGRES_URL is configured.</Alert>
        </div>
      )}
      {savedFlash && !dirty && (
        <div style={{ marginBottom: 18 }}>
          <Alert tone="success" onClose={() => setSavedFlash(false)}>
            Saved — the site now serves this version.
          </Alert>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Panel title="Hero">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <LocalizedField label="“This is” line" value={data.hero.thisIs} onChange={(thisIs) => setHero({ thisIs })} />
            <LocalizedField label="Title" value={data.hero.title} onChange={(title) => setHero({ title })} />
            <Field label="Hero title lines" hint="One input per rendered headline line.">
              <div className="adm-two-col">
                <div>
                  <LocaleTag>EN</LocaleTag>
                  <StringList
                    value={data.hero.titleLines.en}
                    addLabel="Add line"
                    onChange={(en) => setHero({ titleLines: { ...data.hero.titleLines, en } })}
                  />
                </div>
                <div>
                  <LocaleTag>中文</LocaleTag>
                  <StringList
                    value={data.hero.titleLines.zh}
                    addLabel="添加一行"
                    onChange={(zh) => setHero({ titleLines: { ...data.hero.titleLines, zh } })}
                  />
                </div>
              </div>
            </Field>
            <LocalizedField label="Subtitle" textarea value={data.hero.subtitle} onChange={(subtitle) => setHero({ subtitle })} />
          </div>
        </Panel>

        <Panel title="Page title & loading screen">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <LocalizedField label="Page title" value={data.pageTitle} onChange={(pageTitle) => setData({ ...data, pageTitle })} />
            <LocalizedField label="Loading title" value={data.loading.title} onChange={(title) => setLoading({ title })} />
            <LocalizedField label="Loading subtitle" value={data.loading.subtitle} onChange={(subtitle) => setLoading({ subtitle })} />
          </div>
        </Panel>

        <Panel title="Logo & background">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <ImagePathField label="Logo (EN)" value={data.logo.en} onChange={(en) => setData({ ...data, logo: { ...data.logo, en: en ?? '' } })} />
            <ImagePathField label="Logo (中文)" value={data.logo.zh} onChange={(zh) => setData({ ...data, logo: { ...data.logo, zh: zh ?? '' } })} />
            <ImagePathField
              label="Background image"
              value={data.backgroundImage}
              onChange={(v) => setData({ ...data, backgroundImage: v ?? '' })}
            />
          </div>
        </Panel>
      </div>

      <DirtyBar dirty={dirty} saving={saving} hasDb={hasDb} error={saveError} onSave={save} onReset={reset} />
    </>
  );
}
