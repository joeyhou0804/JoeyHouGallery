'use client';

import { useState } from 'react';
import { Alert, Btn, C, ConfirmModal, PageHeader, Panel, PlusSvg } from '@joey/ui';
import { SECTION_BY_SLUG } from '@joey/content';
import type { PageBlock, SectionContent, SectionSlug } from '@joey/content';
import { apiFetch, CenteredLoader, DirtyBar, LocalizedField, useContent, useDirty } from '../../_components';
import { BlockEditor, emptyBlock } from './_editors';

export default function SectionEditor({ slug }: { slug: SectionSlug }) {
  const state = useContent<SectionContent>(slug);
  const meta = SECTION_BY_SLUG[slug];

  if (state.status === 'loading') return <CenteredLoader label={`Loading ${meta.title.en}`} />;
  if (state.status === 'error') {
    return (
      <Panel>
        <Alert tone="error">{state.error}</Alert>
      </Panel>
    );
  }
  return <SectionForm slug={slug} initial={state.data} hasDb={state.hasDb} />;
}

function SectionForm({ slug, initial, hasDb }: { slug: SectionSlug; initial: SectionContent; hasDb: boolean }) {
  const meta = SECTION_BY_SLUG[slug];
  const { data, setData, dirty, reset, markSaved } = useDirty<SectionContent>(initial);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const setBlock = (i: number, b: PageBlock) => setData({ ...data, blocks: data.blocks.map((x, j) => (j === i ? b : x)) });
  const moveBlock = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    const a = data.blocks[i];
    const b = data.blocks[j];
    if (!a || !b) return;
    const blocks = [...data.blocks];
    blocks[i] = b;
    blocks[j] = a;
    setData({ ...data, blocks });
  };
  const addBlock = (type: PageBlock['type']) => setData({ ...data, blocks: [...data.blocks, emptyBlock(type)] });

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await apiFetch<{ ok: true; updatedAt: string }>('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: slug, data }),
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
      <PageHeader
        kicker="Content"
        title={meta.title.en}
        accent={meta.title.zh}
        sub={`${data.blocks.length} block${data.blocks.length === 1 ? '' : 's'} · ${meta.path}`}
      />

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
        <Panel title="Section title">
          <LocalizedField label="Title" value={data.title} onChange={(title) => setData({ ...data, title })} />
        </Panel>

        {data.blocks.map((block, i) => (
          <BlockEditor
            key={block.id}
            block={block}
            index={i}
            total={data.blocks.length}
            collapsed={collapsed[block.id] ?? false}
            onToggle={() => setCollapsed((c) => ({ ...c, [block.id]: !c[block.id] }))}
            onChange={(b) => setBlock(i, b)}
            onMove={(dir) => moveBlock(i, dir)}
            onDelete={() => setDeleteIndex(i)}
          />
        ))}

        <Panel>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                fontFamily: 'var(--jg-font-display), var(--jg-font-body), sans-serif',
                fontWeight: 700,
                fontSize: 13,
                color: C.brown,
                marginRight: 4,
              }}
            >
              Add block:
            </span>
            <Btn variant="subtle" size="sm" icon={<PlusSvg size={13} />} onClick={() => addBlock('intro')}>
              Intro
            </Btn>
            <Btn variant="subtle" size="sm" icon={<PlusSvg size={13} />} onClick={() => addBlock('gallery')}>
              Gallery
            </Btn>
            <Btn variant="subtle" size="sm" icon={<PlusSvg size={13} />} onClick={() => addBlock('videos')}>
              Videos
            </Btn>
          </div>
        </Panel>
      </div>

      <DirtyBar dirty={dirty} saving={saving} hasDb={hasDb} error={saveError} onSave={save} onReset={reset} />

      <ConfirmModal
        open={deleteIndex !== null}
        onClose={() => setDeleteIndex(null)}
        onConfirm={() => {
          if (deleteIndex !== null) {
            setData({ ...data, blocks: data.blocks.filter((_, j) => j !== deleteIndex) });
          }
          setDeleteIndex(null);
        }}
        title="Delete this block?"
        message={
          deleteIndex !== null
            ? `This removes the ${data.blocks[deleteIndex]?.type} block “${
                (() => {
                  const b = data.blocks[deleteIndex];
                  return b && 'title' in b && b.title ? b.title.en || b.title.zh : b?.id;
                })()
              }”. Save to make it permanent.`
            : ''
        }
      />
    </>
  );
}
