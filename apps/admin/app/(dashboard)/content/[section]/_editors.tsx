'use client';

/* Per-type editors for section PageBlocks (intro / gallery / videos). */

import { C, ChevronSvg, Chip, Field, IconBtn, Input, Panel, Select, TrashSvg } from '@joey/ui';
import type { GalleryBlock, GalleryItem, GalleryLayout, Hue, IntroBlock, Localized, PageBlock, VideosBlock } from '@joey/content';
import { ImagePathField, ImagesField, LinksField, LocalizedField, ParagraphsField } from '../../_components';

const HUES: Hue[] = ['red', 'yellow', 'blue', 'green'];
const LAYOUTS: GalleryLayout[] = ['default', 'centered-single', 'centered-stacked', 'carousel'];

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function emptyBlock(type: PageBlock['type']): PageBlock {
  if (type === 'intro') return { type: 'intro', id: uid('intro'), title: { en: '', zh: '' } };
  if (type === 'gallery') return { type: 'gallery', id: uid('gallery'), images: [] };
  return { type: 'videos', id: uid('videos'), title: { en: '', zh: '' }, items: [] };
}

const TYPE_TONES = { intro: 'blue', gallery: 'green', videos: 'red' } as const;
const TYPE_LABELS = { intro: 'Text section', gallery: 'Images / pages', videos: 'Videos' } as const;

function AccentField({ value, onChange }: { value: Hue | undefined; onChange: (v: Hue | undefined) => void }) {
  return (
    <Field label="Accent color">
      <Select value={value ?? ''} onChange={(e) => onChange((e.target.value || undefined) as Hue | undefined)}>
        <option value="">None</option>
        {HUES.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </Select>
    </Field>
  );
}

function TimeField({ value, onChange }: { value: string | undefined; onChange: (v: string | undefined) => void }) {
  return (
    <Field label="Time capsule" hint="Shown as a small year capsule, e.g. 2022.04 or 2014-2017">
      <Input value={value ?? ''} placeholder="2022.04" onChange={(e) => onChange(e.target.value || undefined)} />
    </Field>
  );
}

/** Localized field where the whole value is optional — emits undefined when both sides are blank. */
function OptionalLocalizedField({
  label,
  value,
  onChange,
  textarea,
}: {
  label: string;
  value: Localized | undefined;
  onChange: (v: Localized | undefined) => void;
  textarea?: boolean;
}) {
  return (
    <LocalizedField
      label={label}
      value={value ?? { en: '', zh: '' }}
      textarea={textarea}
      onChange={(v) => onChange(v.en.trim() === '' && v.zh.trim() === '' ? undefined : v)}
    />
  );
}

/* ---------- intro block ---------- */

function IntroEditor({ block, onChange }: { block: IntroBlock; onChange: (b: IntroBlock) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Field label="Section level" hint="Main projects start on stripes. Subsections continue the project on a colored background.">
        <Select value={block.role ?? (block.id.startsWith('admission-pedia-') ? 'subsection' : 'project')} onChange={(e) => onChange({ ...block, role: e.target.value as 'project' | 'subsection' })}>
          <option value="project">Main project</option>
          <option value="subsection">Subsection</option>
        </Select>
      </Field>
      <LocalizedField label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <div className="adm-two-col">
        <TimeField value={block.time} onChange={(time) => onChange({ ...block, time })} />
        <AccentField value={block.accent} onChange={(accent) => onChange({ ...block, accent })} />
      </div>
      <ParagraphsField label="Body paragraphs" value={block.body} onChange={(body) => onChange({ ...block, body })} />
      <LinksField value={block.links} onChange={(links) => onChange({ ...block, links })} />
      <ImagesField value={block.images} onChange={(images) => onChange({ ...block, images })} />
      <ImagePathField
        label="Background image (optional)"
        value={block.backgroundImage}
        onChange={(backgroundImage) => onChange({ ...block, backgroundImage })}
      />
    </div>
  );
}

/* ---------- gallery block ---------- */

function GalleryEditor({ block, onChange }: { block: GalleryBlock; onChange: (b: GalleryBlock) => void }) {
  const setImages = (urls: string[] | undefined) => {
    const images = urls ?? [];
    let captions = block.captions?.slice(0, images.length);
    if (captions && captions.length === 0) captions = undefined;
    onChange({ ...block, images, captions });
  };
  const setCaption = (i: number, locale: 'en' | 'zh', v: string) => {
    const next = block.images.map((_, j) => block.captions?.[j] ?? { en: '', zh: '' });
    const base = next[i] ?? { en: '', zh: '' };
    next[i] = { ...base, [locale]: v };
    const anySet = next.some((c) => c.en.trim() !== '' || c.zh.trim() !== '');
    onChange({ ...block, captions: anySet ? next : undefined });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <OptionalLocalizedField label="Title (optional)" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <div className="adm-two-col">
        <Field label="Layout">
          <Select
            value={block.layout ?? 'default'}
            onChange={(e) => {
              const v = e.target.value as GalleryLayout | 'default';
              onChange({ ...block, layout: v === 'default' ? undefined : v });
            }}
          >
            {LAYOUTS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <TimeField value={block.time} onChange={(time) => onChange({ ...block, time })} />
      </div>
      <div className="adm-two-col">
        <AccentField value={block.accent} onChange={(accent) => onChange({ ...block, accent })} />
        <ImagePathField
          label="Background image (optional)"
          value={block.backgroundImage}
          onChange={(backgroundImage) => onChange({ ...block, backgroundImage })}
        />
      </div>
      <ParagraphsField label="Body paragraphs" value={block.body} onChange={(body) => onChange({ ...block, body })} />
      <ImagesField value={block.images} onChange={setImages} />
      {block.images.length > 0 && (
        <Field label="Captions" hint="Captions follow image order — re-check them after reordering images.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {block.images.map((url, i) => (
              <div key={`${url}-${i}`} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span className="adm-thumb" style={{ width: 52, height: 40, flex: 'none', aspectRatio: 'auto' }}>
                  <img src={url} alt="" loading="lazy" />
                </span>
                <div className="adm-two-col" style={{ flex: 1, minWidth: 0 }}>
                  <Input
                    value={block.captions?.[i]?.en ?? ''}
                    placeholder={`Caption ${i + 1} (EN)`}
                    onChange={(e) => setCaption(i, 'en', e.target.value)}
                  />
                  <Input
                    value={block.captions?.[i]?.zh ?? ''}
                    placeholder={`说明 ${i + 1}（中文）`}
                    onChange={(e) => setCaption(i, 'zh', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </Field>
      )}
    </div>
  );
}

/* ---------- videos block ---------- */

function VideoItemEditor({
  item,
  onChange,
  onRemove,
}: {
  item: GalleryItem;
  onChange: (v: GalleryItem) => void;
  onRemove: () => void;
}) {
  const videoId = item.videoId ?? '';
  return (
    <div
      style={{
        border: `2px solid ${C.brown}`,
        borderRadius: 14,
        background: C.offwhite,
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Chip tone="gray">{item.id}</Chip>
        <IconBtn label="Remove video" danger onClick={onRemove}>
          <TrashSvg size={15} />
        </IconBtn>
      </div>
      <LocalizedField label="Title" value={item.title} onChange={(title) => onChange({ ...item, title })} />
      <div className="adm-two-col">
        <Field label="YouTube video ID">
          <Input value={videoId} placeholder="e.g. Xz08rpOaU0M" onChange={(e) => onChange({ ...item, videoId: e.target.value || undefined })} />
        </Field>
        <Field label="Year">
          <Input value={item.year ?? ''} placeholder="2021" onChange={(e) => onChange({ ...item, year: e.target.value || undefined })} />
        </Field>
      </div>
      {videoId && (
        <div>
          {/* YouTube's own thumbnail endpoint — fine with a plain img */}
          <img
            src={`https://i.ytimg.com/vi/${videoId}/default.jpg`}
            alt="YouTube thumbnail preview"
            style={{ border: `2.5px solid ${C.brown}`, borderRadius: 10, display: 'block' }}
          />
        </div>
      )}
      <OptionalLocalizedField
        label="Description (optional)"
        value={item.description}
        onChange={(description) => onChange({ ...item, description })}
      />
      <OptionalLocalizedField label="Body (optional)" value={item.body} textarea onChange={(body) => onChange({ ...item, body })} />
    </div>
  );
}

function VideosEditor({ block, onChange }: { block: VideosBlock; onChange: (b: VideosBlock) => void }) {
  const items = block.items;
  const setItem = (i: number, item: GalleryItem) => onChange({ ...block, items: items.map((x, j) => (j === i ? item : x)) });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <LocalizedField label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <Field label="Videos">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map((item, i) => (
            <VideoItemEditor key={item.id} item={item} onChange={(v) => setItem(i, v)} onRemove={() => onChange({ ...block, items: items.filter((_, j) => j !== i) })} />
          ))}
          <div>
            <button
              type="button"
              className="adm-add-tile"
              style={{ aspectRatio: 'auto', padding: '14px', width: '100%' }}
              onClick={() =>
                onChange({
                  ...block,
                  items: [...items, { id: uid('video'), title: { en: '', zh: '' } }],
                })
              }
            >
              + Add video
            </button>
          </div>
        </div>
      </Field>
    </div>
  );
}

/* ---------- block wrapper (panel + reorder + delete + collapse) ---------- */

export function BlockEditor({
  block,
  index,
  total,
  collapsed,
  onToggle,
  onChange,
  onMove,
  onDelete,
}: {
  block: PageBlock;
  index: number;
  total: number;
  collapsed: boolean;
  onToggle: () => void;
  onChange: (b: PageBlock) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const titleText = 'title' in block && block.title ? block.title.en || block.title.zh : '';
  return (
    <Panel
      pad={16}
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <Chip tone={TYPE_TONES[block.type]}>{TYPE_LABELS[block.type]}</Chip>
          <span style={{ fontWeight: 600, fontSize: 13, color: C.gray, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {titleText || block.id}
          </span>
        </span>
      }
      actions={
        <>
          <IconBtn label="Move block up" size={30} disabled={index === 0} onClick={() => onMove(-1)}>
            <ChevronSvg dir="up" size={14} />
          </IconBtn>
          <IconBtn label="Move block down" size={30} disabled={index === total - 1} onClick={() => onMove(1)}>
            <ChevronSvg dir="down" size={14} />
          </IconBtn>
          <IconBtn label={collapsed ? 'Expand block' : 'Collapse block'} size={30} onClick={onToggle}>
            <ChevronSvg dir={collapsed ? 'right' : 'down'} size={14} />
          </IconBtn>
          <IconBtn label="Delete block" size={30} danger onClick={onDelete}>
            <TrashSvg size={14} />
          </IconBtn>
        </>
      }
    >
      {collapsed ? null : block.type === 'intro' ? (
        <IntroEditor block={block} onChange={onChange} />
      ) : block.type === 'gallery' ? (
        <GalleryEditor block={block} onChange={onChange} />
      ) : (
        <VideosEditor block={block} onChange={onChange} />
      )}
    </Panel>
  );
}
