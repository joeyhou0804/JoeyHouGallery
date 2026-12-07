'use client';

import { useState } from 'react';
import { Alert, Btn, C, ConfirmModal, Field, Input, Select, PageHeader, Panel, PlusSvg } from '@joey/ui';
import type { PageBlock, SectionContent, SectionMeta } from '@joey/content';
import { apiFetch, CenteredLoader, DirtyBar, ImagePathField, LocalizedField, useContent, useDirty } from '../../_components';
import { BlockEditor, emptyBlock } from './_editors';

export default function SectionEditor({ meta }: { meta: SectionMeta }) {
  const slug = meta.slug;
  const state = useContent<SectionContent>(slug);

  if (state.status === 'loading') return <CenteredLoader label={`Loading ${meta.title.en}`} />;
  if (state.status === 'error') {
    return (
      <Panel>
        <Alert tone="error">{state.error}</Alert>
      </Panel>
    );
  }
  return <SectionForm meta={meta} initial={state.data} hasDb={state.hasDb} />;
}

function SectionForm({ meta, initial, hasDb }: { meta: SectionMeta; initial: SectionContent; hasDb: boolean }) {
  const slug = meta.slug;
  const { data, setData, dirty, reset, markSaved } = useDirty<SectionContent>(initial);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => Object.fromEntries(initial.blocks.map((b) => [b.id, true])));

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
  const addBlock = (type: PageBlock['type'], role: 'project' | 'subsection' = 'project') => {
    const block = emptyBlock(type);
    if (block.type === 'intro') block.role = role;
    setData({ ...data, blocks: [...data.blocks, block] });
    setCollapsed((c) => ({ ...c, [block.id]: false }));
  };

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
            Published — your changes are live on the gallery.
          </Alert>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Panel title="Page title">
          <p style={{ marginTop: 0, color: C.brown, lineHeight: 1.6 }}>Arrange sections below with the arrow controls. Add a main project for a striped introduction, then add colored subsections, images, or videos. Save to publish.</p>
          <a href={`https://www.joeyhou.gallery/${slug}`} target="_blank" rel="noreferrer">View public page ↗</a>
          <LocalizedField label="Title" value={data.title} onChange={(title) => setData({ ...data, title })} />
        </Panel>

        {data.meta && <Panel title="Category design">
          <div style={{ display: 'grid', gap: 16 }}>
            <Field label="Divider word"><Input value={data.meta.word} maxLength={12} onChange={(e) => setData({ ...data, meta: { ...data.meta!, word: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') } })} /></Field>
            <Field label="Palette"><Select value={data.meta.palette} onChange={(e) => setData({ ...data, meta: { ...data.meta!, palette: e.target.value as 'blue' | 'pink' | 'mint' } })}><option value="blue">Blue</option><option value="pink">Pink</option><option value="mint">Mint</option></Select></Field>
            <LocalizedField label="Homepage description" textarea value={data.meta.blurb} onChange={(blurb) => setData({ ...data, meta: { ...data.meta!, blurb } })} />
            <ImagePathField label="Character image" value={data.meta.character} onChange={(character) => setData({ ...data, meta: { ...data.meta!, character: character ?? '' } })} />
          </div>
        </Panel>}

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
              Add section:
            </span>
            <Btn variant="subtle" size="sm" icon={<PlusSvg size={13} />} onClick={() => addBlock('intro')}>
              Main project
            </Btn>
            <Btn variant="subtle" size="sm" icon={<PlusSvg size={13} />} onClick={() => addBlock('intro', 'subsection')}>
              Subsection
            </Btn>
            <Btn variant="subtle" size="sm" icon={<PlusSvg size={13} />} onClick={() => addBlock('gallery')}>
              Images / pages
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
