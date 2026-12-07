'use client';

/* Typography editor — adjusts the giant block-letter separator words
   (letter positions, boundary height, page-edge cuts, per-junction paint
   order) and saves them as `wordLayout` on the home/section content. */

import { useEffect, useState } from 'react';
import {
  Alert,
  Btn,
  C,
  collectionPalette,
  EDITORIAL_STRIPES,
  collectionStripes,
  Chip,
  PageHeader,
  Panel,
  computeDefaultLayout,
  normalizeWordLayout,
  lighten,
} from '@joey/ui';
import type { WordLayoutInput } from '@joey/ui';
import { SECTIONS } from '@joey/content';
import type { HomeContent, SectionContent, SectionMeta } from '@joey/content';
import { apiFetch, CenteredLoader, DirtyBar, useContent, useDirty } from '../_components';
import AdminShell from '../_shell';
import { TypographyCanvas } from './_canvas';

type Target = { key: string; label: string; word: string; secondary?: boolean; palette?: SectionMeta['palette'] };

const TARGETS: Target[] = [
  { key: 'home', label: 'Home', word: 'GALLERY' },
  { key: 'home', label: 'Home · lower divider', word: 'CREATE', secondary: true },
  ...SECTIONS.map((s) => ({ key: s.slug as string, label: s.title.en, word: s.word })),
];

export default function TypographyPage() {
  return (
    <AdminShell>
      <TypographyInner />
    </AdminShell>
  );
}

function TypographyInner() {
  const [targets, setTargets] = useState(TARGETS);
  useEffect(() => {
    apiFetch<{ categories: SectionMeta[] }>('/api/admin/content').then(({ categories }) => setTargets([...TARGETS.slice(0, 2), ...categories.map((s) => ({ key: s.slug, label: s.title.en, word: s.word, palette: s.palette }))])).catch(() => {});
  }, []);
  const [target, setTarget] = useState<Target>(TARGETS[0]!);
  return (
    <>
      <PageHeader
        kicker="Design"
        title="Separator"
        accent="typography"
        sub="The giant block-letter words crossed by each hero boundary — drag letters, cut lines and junctions, then save."
      />
      <Panel title="Choose a word" pad={14} style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {targets.map((t) => (
            <Btn
              key={`${t.key}-${t.word}`}
              variant={t.key === target.key && t.word === target.word ? 'primary' : 'subtle'}
              size="xs"
              onClick={() => setTarget(t)}
              aria-label={`Edit the ${t.word} separator (${t.label})`}
            >
              {t.label} · {t.word}
            </Btn>
          ))}
        </div>
      </Panel>
      <TypographyEditor key={`${target.key}-${target.word}`} target={target} />
    </>
  );
}

function TypographyEditor({ target }: { target: Target }) {
  const state = useContent<HomeContent | SectionContent>(target.key);
  if (state.status === 'loading')
    return <CenteredLoader label={`Loading ${target.label} content`} />;
  if (state.status === 'error') {
    return (
      <Panel>
        <Alert tone="error">{state.error}</Alert>
      </Panel>
    );
  }
  return <TypographyForm target={target} content={state.data} hasDb={state.hasDb} />;
}

function TypographyForm({
  target,
  content,
  hasDb,
}: {
  target: Target;
  content: HomeContent | SectionContent;
  hasDb: boolean;
}) {
  const defaults = computeDefaultLayout(target.word);
  const { data, setData, dirty, reset, markSaved } = useDirty<Required<WordLayoutInput>>(
    normalizeWordLayout(
      target.word,
      target.secondary ? (content as HomeContent).secondaryWordLayout : content.wordLayout,
    ),
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const edgeColor =
    target.key === 'home'
      ? target.secondary
        ? C.pinkDeep
        : C.pageBlue
      : collectionPalette(target.key, target.palette).bottom;

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await apiFetch<{ ok: true; updatedAt: string }>('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: target.key,
          data: { ...content, [target.secondary ? 'secondaryWordLayout' : 'wordLayout']: data },
        }),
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
      {!hasDb && (
        <div style={{ marginBottom: 18 }}>
          <Alert tone="info">
            No content store is available — saving is disabled until a local workspace or Postgres
            store is configured. You can still drag things around and preview the layout below.
          </Alert>
        </div>
      )}
      {savedFlash && !dirty && (
        <div style={{ marginBottom: 18 }}>
          <Alert tone="success" onClose={() => setSavedFlash(false)}>
            Saved — the site now serves this separator layout.
          </Alert>
        </div>
      )}

      <Panel
        title={`“${target.word}” — ${target.label} separator`}
        actions={
          <Btn
            variant="ghost"
            size="xs"
            onClick={() => setData(defaults)}
            aria-label="Restore computed default layout"
          >
            Restore defaults
          </Btn>
        }
      >
        <TypographyCanvas
          word={target.word}
          layout={data}
          onChange={setData}
          above={target.key === 'home' && target.secondary ? EDITORIAL_STRIPES : edgeColor}
          below={
            target.key === 'home'
              ? target.secondary
                ? C.pinkDeep
                : EDITORIAL_STRIPES
              : collectionStripes(target.key, target.palette)
          }
          face={lighten(edgeColor, 0.18)}
          edge={edgeColor}
        />
        <div
          style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}
        >
          <Chip tone="blue">Boundary {Math.round(data.boundaryFrac * 100)}%</Chip>
          <Chip tone="gray">Left cut {(data.clipLeft * 100).toFixed(1)}%</Chip>
          <Chip tone="gray">Right cut {(data.clipRight * 100).toFixed(1)}%</Chip>
          <span style={{ fontWeight: 600, fontSize: 12, color: C.gray }}>
            Drag letters sideways · drag the dashed cut lines (the frame's left/right edges) to
            re-frame the word · drag the boundary line up or down · click a junction arrow to flip
            which letter paints on top. Focused handles nudge with arrow keys (Shift = bigger
            steps).
          </span>
        </div>
      </Panel>

      <DirtyBar
        dirty={dirty}
        saving={saving}
        hasDb={hasDb}
        error={saveError}
        onSave={save}
        onReset={reset}
      />
    </>
  );
}
