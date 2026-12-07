'use client';

import { useState } from 'react';
import { Alert, Btn, Chip, Field, IconBtn, Input, PageHeader, Panel, PlusSvg, Select, TrashSvg } from '@joey/ui';
import { SECTIONS } from '@joey/content';
import type { ChromeContent, SectionSlug, SocialLink } from '@joey/content';
import { apiFetch, CenteredLoader, DirtyBar, ImagePathField, LocalizedField, useContent, useDirty } from '../_components';
import AdminShell from '../_shell';

const UI_KEYS: { key: keyof ChromeContent['ui']; label: string }[] = [
  { key: 'changeLanguage', label: '“Change language” label' },
  { key: 'switchLanguage', label: 'Language toggle label' },
  { key: 'switchToLight', label: 'Switch to light' },
  { key: 'switchToDark', label: 'Switch to dark' },
  { key: 'visitSite', label: 'Visit site' },
  { key: 'goToGitHub', label: 'Go to GitHub' },
  { key: 'defaultAlt', label: 'Default image alt' },
  { key: 'loading', label: 'Loading text' },
  { key: 'downloadVolumeCityU', label: 'Download Volume of CityU' },
];

const SOCIAL_IDS: SocialLink['id'][] = ['linkedin', 'facebook', 'instagram', 'github'];

export default function SettingsPage() {
  return (
    <AdminShell>
      <SettingsInner />
    </AdminShell>
  );
}

function SettingsInner() {
  const state = useContent<ChromeContent>('chrome');
  if (state.status === 'loading') return <CenteredLoader label="Loading settings" />;
  if (state.status === 'error') {
    return (
      <Panel>
        <Alert tone="error">{state.error}</Alert>
      </Panel>
    );
  }
  return <SettingsForm initial={state.data} hasDb={state.hasDb} />;
}

function SettingsForm({ initial, hasDb }: { initial: ChromeContent; hasDb: boolean }) {
  const { data, setData, dirty, reset, markSaved } = useDirty<ChromeContent>(initial);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [newSocial, setNewSocial] = useState<SocialLink['id']>('linkedin');

  const setMeta = (patch: Partial<ChromeContent['metadata']>) => setData({ ...data, metadata: { ...data.metadata, ...patch } });
  const setFooter = (patch: Partial<ChromeContent['footer']>) => setData({ ...data, footer: { ...data.footer, ...patch } });
  const setSocial = (i: number, href: string) =>
    setFooter({ socials: data.footer.socials.map((s, j) => (j === i ? { ...s, href } : s)) });
  const unusedSocials = SOCIAL_IDS.filter((id) => !data.footer.socials.some((s) => s.id === id));

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await apiFetch<{ ok: true; updatedAt: string }>('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'chrome', data }),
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
      <PageHeader kicker="Settings" title="Site chrome" accent="站点设置" sub="Nav labels, footer, SEO metadata and UI strings." />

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
        <Panel title="Site">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <LocalizedField label="Site title" value={data.siteTitle} onChange={(siteTitle) => setData({ ...data, siteTitle })} />
            <LocalizedField
              label="Site description"
              textarea
              value={data.siteDescription}
              onChange={(siteDescription) => setData({ ...data, siteDescription })}
            />
          </div>
        </Panel>

        <Panel title="SEO metadata" >
          <div className="adm-two-col">
            <Field label="Meta title">
              <Input value={data.metadata.title} onChange={(e) => setMeta({ title: e.target.value })} />
            </Field>
            <Field label="Site name">
              <Input value={data.metadata.siteName} onChange={(e) => setMeta({ siteName: e.target.value })} />
            </Field>
            <Field label="Description">
              <Input value={data.metadata.description} onChange={(e) => setMeta({ description: e.target.value })} />
            </Field>
            <Field label="Keywords">
              <Input value={data.metadata.keywords} onChange={(e) => setMeta({ keywords: e.target.value })} />
            </Field>
            <Field label="Canonical URL">
              <Input value={data.metadata.url} onChange={(e) => setMeta({ url: e.target.value })} />
            </Field>
            <Field label="Twitter handle">
              <Input value={data.metadata.twitterHandle} onChange={(e) => setMeta({ twitterHandle: e.target.value })} />
            </Field>
          </div>
        </Panel>

        <Panel title="Navigation labels">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <LocalizedField label="Home" value={data.nav.home} onChange={(home) => setData({ ...data, nav: { ...data.nav, home } })} />
            {SECTIONS.map((s) => (
              <LocalizedField
                key={s.slug}
                label={`Nav — ${s.title.en}`}
                value={data.nav.sections[s.slug]}
                onChange={(v) =>
                  setData({
                    ...data,
                    nav: { ...data.nav, sections: { ...data.nav.sections, [s.slug]: v } as Record<SectionSlug, typeof v> },
                  })
                }
              />
            ))}
          </div>
        </Panel>

        <Panel title="UI strings">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {UI_KEYS.map(({ key, label }) => (
              <LocalizedField
                key={key}
                label={label}
                value={data.ui[key]}
                onChange={(v) => setData({ ...data, ui: { ...data.ui, [key]: v } })}
              />
            ))}
          </div>
        </Panel>

        <Panel title="Footer">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <LocalizedField label="Made by" value={data.footer.madeBy} onChange={(madeBy) => setFooter({ madeBy })} />
            <ImagePathField
              label="Footer logo (EN)"
              value={data.footer.logo.en}
              onChange={(en) => setFooter({ logo: { ...data.footer.logo, en: en ?? '' } })}
            />
            <ImagePathField
              label="Footer logo (中文)"
              value={data.footer.logo.zh}
              onChange={(zh) => setFooter({ logo: { ...data.footer.logo, zh: zh ?? '' } })}
            />
            <Field label="Social links">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.footer.socials.map((social, i) => (
                  <div key={social.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Chip tone="blue">{social.id}</Chip>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Input value={social.href} placeholder="https://…" onChange={(e) => setSocial(i, e.target.value)} />
                    </div>
                    <IconBtn label={`Remove ${social.id}`} onClick={() => setFooter({ socials: data.footer.socials.filter((_, j) => j !== i) })}>
                      <TrashSvg size={15} />
                    </IconBtn>
                  </div>
                ))}
                {unusedSocials.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 160 }}>
                      <Select value={newSocial} onChange={(e) => setNewSocial(e.target.value as SocialLink['id'])}>
                        {unusedSocials.map((id) => (
                          <option key={id} value={id}>
                            {id}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <Btn
                      variant="subtle"
                      size="xs"
                      icon={<PlusSvg size={12} />}
                      onClick={() => setFooter({ socials: [...data.footer.socials, { id: newSocial, href: '' }] })}
                    >
                      Add social
                    </Btn>
                  </div>
                )}
              </div>
            </Field>
          </div>
        </Panel>

        <Panel title="Language">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="adm-two-col">
              <Field label="Language name (en)">
                <Input value={data.languageNames.en} onChange={(e) => setData({ ...data, languageNames: { ...data.languageNames, en: e.target.value } })} />
              </Field>
              <Field label="语言名称 (zh)">
                <Input value={data.languageNames.zh} onChange={(e) => setData({ ...data, languageNames: { ...data.languageNames, zh: e.target.value } })} />
              </Field>
            </div>
            <ImagePathField
              label="Language toggle button (EN)"
              value={data.languageButton.en}
              onChange={(en) => setData({ ...data, languageButton: { ...data.languageButton, en: en ?? '' } })}
            />
            <ImagePathField
              label="Language toggle button (中文)"
              value={data.languageButton.zh}
              onChange={(zh) => setData({ ...data, languageButton: { ...data.languageButton, zh: zh ?? '' } })}
            />
          </div>
        </Panel>
      </div>

      <DirtyBar dirty={dirty} saving={saving} hasDb={hasDb} error={saveError} onSave={save} onReset={reset} />
    </>
  );
}
