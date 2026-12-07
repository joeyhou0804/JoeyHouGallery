'use client';

/* Shared admin editor widgets: fetch helpers, content loading, dirty tracking,
   bilingual field wrappers, list editors, and the ImagePicker drawer. */

import { useEffect, useState } from 'react';
import {
  Alert,
  Btn,
  C,
  ChevronSvg,
  Chip,
  Drawer,
  Field,
  IconBtn,
  Input,
  LoadingDots,
  PlusSvg,
  Textarea,
  TrashSvg,
  UploadSvg,
} from '@joey/ui';
import type { ContentLink, Localized } from '@joey/content';

/* ---------- fetch helper ---------- */

export async function apiFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/admin${input}`, init);
  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // no JSON body
  }
  if (!res.ok) {
    const msg =
      typeof json === 'object' && json !== null && 'error' in json
        ? String((json as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return json as T;
}

/* ---------- content loading ---------- */

export type ContentState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ready'; data: T; updatedAt: string | null; hasDb: boolean };

export function useContent<T>(key: string): ContentState<T> {
  const [state, setState] = useState<ContentState<T>>({ status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    apiFetch<{ hasDb: boolean; data: T; updatedAt: string | null }>(`/api/admin/content?key=${encodeURIComponent(key)}`)
      .then((r) => {
        if (!cancelled) setState({ status: 'ready', data: r.data, updatedAt: r.updatedAt, hasDb: r.hasDb });
      })
      .catch((e) => {
        if (!cancelled) setState({ status: 'error', error: e instanceof Error ? e.message : String(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [key]);
  return state;
}

export function CenteredLoader({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '72px 0' }}>
      <LoadingDots label={label} size={10} />
    </div>
  );
}

/* ---------- dirty tracking + save bar ---------- */

export function useDirty<T>(initial: T) {
  const [data, setData] = useState<T>(initial);
  const [snapshot, setSnapshot] = useState(() => JSON.stringify(initial));
  const dirty = JSON.stringify(data) !== snapshot;
  const reset = () => setData(JSON.parse(snapshot) as T);
  const markSaved = (value: T) => setSnapshot(JSON.stringify(value));
  return { data, setData, dirty, reset, markSaved };
}

export function DirtyBar({
  dirty,
  saving,
  hasDb,
  error,
  onSave,
  onReset,
}: {
  dirty: boolean;
  saving: boolean;
  hasDb: boolean;
  error?: string | null;
  onSave: () => void;
  onReset: () => void;
}) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  return (
    <div style={{ position: 'sticky', bottom: 14, marginTop: 28, zIndex: 900 }}>
      <div
        style={{
          background: '#FFFFFF',
          border: `3px solid ${C.brown}`,
          borderRadius: 18,
          boxShadow: '0 10px 26px rgba(67,47,47,0.20)',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        {dirty ? <Chip tone="yellow">Unsaved changes</Chip> : <Chip tone="green">All changes saved</Chip>}
        {!hasDb && <Chip tone="gray">No database — saving disabled</Chip>}
        {error && (
          <span role="alert" style={{ fontWeight: 700, fontSize: 12.5, color: C.red }}>
            {error}
          </span>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <Btn variant="ghost" size="sm" disabled={!dirty || saving} onClick={onReset}>
            Reset
          </Btn>
          <Btn variant="primary" size="sm" loading={saving} disabled={!dirty || !hasDb} onClick={onSave}>
            Save
          </Btn>
        </div>
      </div>
    </div>
  );
}

/* ---------- tiny locale tag ---------- */

export function LocaleTag({ children }: { children: string }) {
  return (
    <span
      style={{
        display: 'block',
        marginBottom: 4,
        fontFamily: 'var(--jg-font-display), var(--jg-font-body), sans-serif',
        fontWeight: 700,
        fontSize: 10.5,
        letterSpacing: '0.08em',
        color: C.gray,
        textTransform: 'uppercase',
      }}
    >
      {children}
    </span>
  );
}

/* ---------- bilingual text field ---------- */

export function LocalizedField({
  label,
  value,
  onChange,
  textarea,
  placeholder,
}: {
  label: string;
  value: Localized;
  onChange: (v: Localized) => void;
  textarea?: boolean;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      <div className="adm-two-col">
        <div>
          <LocaleTag>EN</LocaleTag>
          {textarea ? (
            <Textarea value={value.en} placeholder={placeholder} onChange={(e) => onChange({ ...value, en: e.target.value })} />
          ) : (
            <Input value={value.en} placeholder={placeholder} onChange={(e) => onChange({ ...value, en: e.target.value })} />
          )}
        </div>
        <div>
          <LocaleTag>中文</LocaleTag>
          {textarea ? (
            <Textarea value={value.zh} placeholder={placeholder} onChange={(e) => onChange({ ...value, zh: e.target.value })} />
          ) : (
            <Input value={value.zh} placeholder={placeholder} onChange={(e) => onChange({ ...value, zh: e.target.value })} />
          )}
        </div>
      </div>
    </Field>
  );
}

/* ---------- string list (paragraphs, hero lines) ---------- */

export function StringList({
  value,
  onChange,
  textarea,
  addLabel = 'Add',
}: {
  value: string[];
  onChange: (v: string[]) => void;
  textarea?: boolean;
  addLabel?: string;
}) {
  const set = (i: number, v: string) => onChange(value.map((item, j) => (j === i ? v : item)));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {value.map((item, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, alignItems: textarea ? 'flex-start' : 'center' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {textarea ? (
              <Textarea rows={2} value={item} onChange={(e) => set(i, e.target.value)} />
            ) : (
              <Input value={item} onChange={(e) => set(i, e.target.value)} />
            )}
          </div>
          <IconBtn label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            <TrashSvg size={15} />
          </IconBtn>
        </div>
      ))}
      <div>
        <Btn variant="subtle" size="xs" icon={<PlusSvg size={12} />} onClick={() => onChange([...value, ''])}>
          {addLabel}
        </Btn>
      </div>
    </div>
  );
}

/** Localized array-of-paragraphs editor; emits undefined when both sides are empty. */
export function ParagraphsField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Localized<string[]> | undefined;
  onChange: (v: Localized<string[]> | undefined) => void;
}) {
  const current = value ?? { en: [], zh: [] };
  const emit = (next: Localized<string[]>) => {
    const en = next.en.filter((p) => p.trim() !== '');
    const zh = next.zh.filter((p) => p.trim() !== '');
    onChange(en.length === 0 && zh.length === 0 ? undefined : { en: next.en, zh: next.zh });
  };
  return (
    <Field label={label}>
      <div className="adm-two-col">
        <div>
          <LocaleTag>EN</LocaleTag>
          <StringList textarea value={current.en} addLabel="Add paragraph" onChange={(en) => emit({ ...current, en })} />
        </div>
        <div>
          <LocaleTag>中文</LocaleTag>
          <StringList textarea value={current.zh} addLabel="添加段落" onChange={(zh) => emit({ ...current, zh })} />
        </div>
      </div>
    </Field>
  );
}

/* ---------- links editor ---------- */

export function LinksField({
  value,
  onChange,
}: {
  value: ContentLink[] | undefined;
  onChange: (v: ContentLink[] | undefined) => void;
}) {
  const links = value ?? [];
  const emit = (next: ContentLink[]) => onChange(next.length ? next : undefined);
  const set = (i: number, patch: Partial<ContentLink>) => emit(links.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <Field label="Links">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {links.map((link, i) => (
          <div
            key={i}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              padding: 10,
              border: `2px solid ${C.brown}`,
              borderRadius: 14,
              background: C.offwhite,
            }}
          >
            <div>
              <LocaleTag>Label EN</LocaleTag>
              <Input value={link.label.en} onChange={(e) => set(i, { label: { ...link.label, en: e.target.value } })} />
            </div>
            <div>
              <LocaleTag>标签 中文</LocaleTag>
              <Input value={link.label.zh} onChange={(e) => set(i, { label: { ...link.label, zh: e.target.value } })} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Input value={link.href} placeholder="https://…" onChange={(e) => set(i, { href: e.target.value })} />
              </div>
              <IconBtn label="Remove link" onClick={() => emit(links.filter((_, j) => j !== i))}>
                <TrashSvg size={15} />
              </IconBtn>
            </div>
          </div>
        ))}
        <div>
          <Btn
            variant="subtle"
            size="xs"
            icon={<PlusSvg size={12} />}
            onClick={() => emit([...links, { label: { en: '', zh: '' }, href: '' }])}
          >
            Add link
          </Btn>
        </div>
      </div>
    </Field>
  );
}

/* ---------- media library types + picker ---------- */

export type MediaItem = {
  url: string;
  publicId: string;
  width: number;
  height: number;
  createdAt: string;
};

export function ImagePicker({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}) {
  const [tab, setTab] = useState<'library' | 'upload'>('library');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (next?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      const r = await apiFetch<{ resources: MediaItem[]; nextCursor: string | null }>(
        `/api/admin/media${next ? `?next_cursor=${encodeURIComponent(next)}` : ''}`,
      );
      setItems((prev) => (next ? [...prev, ...r.resources] : r.resources));
      setCursor(r.nextCursor);
      setLoaded(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && !loaded && !loading) load();
  }, [open]);

  const upload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await apiFetch<{ url: string; publicId: string; width: number; height: number }>('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      setItems((prev) => [
        { url: r.url, publicId: r.publicId, width: r.width, height: r.height, createdAt: new Date().toISOString() },
        ...prev,
      ]);
      onSelect(r.url);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Drawer open={open} onClose={onClose} title="Choose an image" width={560}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <Btn variant={tab === 'library' ? 'primary' : 'subtle'} size="xs" onClick={() => setTab('library')}>
          Library
        </Btn>
        <Btn variant={tab === 'upload' ? 'primary' : 'subtle'} size="xs" icon={<UploadSvg size={12} />} onClick={() => setTab('upload')}>
          Upload
        </Btn>
      </div>

      {error && (
        <div style={{ marginBottom: 14 }}>
          <Alert tone="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </div>
      )}

      {tab === 'upload' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label className="adm-add-tile" style={{ aspectRatio: 'auto', padding: '44px 20px', cursor: uploading ? 'wait' : 'pointer' }}>
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) upload(file);
              }}
            />
            {uploading ? (
              <LoadingDots label="Uploading" />
            ) : (
              <>
                <UploadSvg size={26} />
                <span>Pick an image to upload (max 10 MB)</span>
              </>
            )}
          </label>
        </div>
      )}

      {tab === 'library' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!loaded && loading ? (
            <CenteredLoader label="Loading media library" />
          ) : items.length === 0 ? (
            <p style={{ margin: 0, fontWeight: 600, fontSize: 13.5, color: C.gray }}>
              No images yet — upload one from the Upload tab.
            </p>
          ) : (
            <div className="adm-thumb-grid">
              {items.map((item) => (
                <button
                  key={item.publicId}
                  type="button"
                  className="adm-thumb"
                  style={{ cursor: 'pointer', padding: 0 }}
                  title={item.publicId}
                  onClick={() => {
                    onSelect(item.url);
                    onClose();
                  }}
                >
                    <img src={item.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
          {loading && loaded && <LoadingDots label="Loading more" />}
          {cursor && !loading && (
            <div>
              <Btn variant="subtle" size="sm" onClick={() => load(cursor)}>
                Load more
              </Btn>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

/* ---------- image list editor (thumbnails + reorder + remove + add) ---------- */

export function ImagesField({
  label = 'Images',
  value,
  onChange,
}: {
  label?: string;
  value: string[] | undefined;
  onChange: (v: string[] | undefined) => void;
}) {
  const images = value ?? [];
  const [pickerOpen, setPickerOpen] = useState(false);
  const emit = (next: string[]) => onChange(next.length ? next : undefined);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    const a = images[i];
    const b = images[j];
    if (a === undefined || b === undefined) return;
    const next = [...images];
    next[i] = b;
    next[j] = a;
    emit(next);
  };
  return (
    <Field label={label}>
      <div className="adm-thumb-grid">
        {images.map((url, i) => (
          <div key={`${url}-${i}`} className="adm-thumb">
            <img src={url.startsWith('/') ? `https://www.joeyhou.gallery${url}` : url} alt="" loading="lazy" />
            <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 5 }}>
              <IconBtn label="Move earlier" size={26} disabled={i === 0} onClick={() => move(i, -1)}>
                <ChevronSvg dir="left" size={13} />
              </IconBtn>
              <IconBtn label="Move later" size={26} disabled={i === images.length - 1} onClick={() => move(i, 1)}>
                <ChevronSvg dir="right" size={13} />
              </IconBtn>
              <IconBtn label="Remove image" size={26} danger onClick={() => emit(images.filter((_, j) => j !== i))}>
                <TrashSvg size={13} />
              </IconBtn>
            </div>
          </div>
        ))}
        <button type="button" className="adm-add-tile" onClick={() => setPickerOpen(true)}>
          <PlusSvg size={22} />
          <span>Add image</span>
        </button>
      </div>
      <ImagePicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={(url) => emit([...images, url])} />
    </Field>
  );
}

/* ---------- single image path field (Input + library picker) ---------- */

export function ImagePathField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {value ? (
          <span className="adm-thumb" style={{ width: 46, height: 46, flex: 'none', aspectRatio: 'auto' }}>
            <img src={value.startsWith('/') ? `https://www.joeyhou.gallery${value}` : value} alt="" />
          </span>
        ) : null}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Input value={value ?? ''} placeholder="/path/image.png or https://…" onChange={(e) => onChange(e.target.value || undefined)} />
        </div>
        <Btn variant="subtle" size="xs" icon={<UploadSvg size={13} />} onClick={() => setOpen(true)}>
          Library
        </Btn>
      </div>
      <ImagePicker open={open} onClose={() => setOpen(false)} onSelect={(url) => onChange(url)} />
    </Field>
  );
}
