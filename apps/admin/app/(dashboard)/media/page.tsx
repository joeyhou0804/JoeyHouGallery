'use client';

import { useEffect, useRef, useState } from 'react';
import { Alert, Btn, C, CheckSvg, Chip, ConfirmModal, IconBtn, LoadingDots, PageHeader, Panel, TrashSvg, UploadSvg } from '@joey/ui';
import { apiFetch, CenteredLoader } from '../_components';
import type { MediaItem } from '../_components';
import AdminShell from '../_shell';

export default function MediaPage() {
  return (
    <AdminShell>
      <MediaInner />
    </AdminShell>
  );
}

function MediaInner() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = async (next?: string | null) => {
    if (next) setLoadingMore(true);
    setError(null);
    try {
      const r = await apiFetch<{ resources: MediaItem[]; nextCursor: string | null }>(
        `/api/admin/media${next ? `?next_cursor=${encodeURIComponent(next)}` : ''}`,
      );
      setItems((prev) => (next ? [...prev, ...r.resources] : r.resources));
      setCursor(r.nextCursor);
      setStatus('ready');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus((s) => (s === 'loading' ? 'error' : s));
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const uploadFiles = async (files: File[]) => {
    setUploading({ done: 0, total: files.length });
    setError(null);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;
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
      } catch (e) {
        setError(`“${file.name}”: ${e instanceof Error ? e.message : String(e)}`);
      }
      setUploading({ done: i + 1, total: files.length });
    }
    setUploading(null);
  };

  const copyUrl = async (item: MediaItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(item.publicId);
      setTimeout(() => setCopied((c) => (c === item.publicId ? null : c)), 2000);
    } catch {
      setError('Could not copy to clipboard.');
    }
  };

  const doDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await apiFetch<{ ok: true }>('/api/admin/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publicId: pendingDelete.publicId }),
      });
      setItems((prev) => prev.filter((x) => x.publicId !== pendingDelete.publicId));
      setPendingDelete(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        kicker="Library"
        title="Media"
        sub="Images uploaded to the jgallery Cloudinary folder."
        actions={
          <>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                if (files.length) uploadFiles(files);
              }}
            />
            <Btn
              variant="primary"
              size="sm"
              icon={<UploadSvg size={14} />}
              loading={uploading !== null}
              onClick={() => fileInput.current?.click()}
            >
              {uploading ? `Uploading ${uploading.done}/${uploading.total}` : 'Upload images'}
            </Btn>
          </>
        }
      />

      {error && (
        <div style={{ marginBottom: 18 }}>
          <Alert tone="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </div>
      )}

      {status === 'loading' ? (
        <CenteredLoader label="Loading media library" />
      ) : status === 'error' ? (
        <Panel>
          <Alert tone="error">Could not load the media library. Check the Cloudinary keys in .env.local.</Alert>
          <div style={{ marginTop: 12 }}>
            <Btn variant="ghost" size="sm" onClick={() => load()}>
              Retry
            </Btn>
          </div>
        </Panel>
      ) : items.length === 0 ? (
        <Panel>
          <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: C.gray }}>
            No images yet — use the Upload button to add the first one.
          </p>
        </Panel>
      ) : (
        <>
          <div className="adm-thumb-grid">
            {items.map((item) => (
              <div key={item.publicId} className="adm-thumb" style={{ aspectRatio: '1 / 1' }}>
                <img src={item.url} alt={item.publicId} loading="lazy" />
                <div style={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 5 }}>
                  <IconBtn label="Copy URL" size={28} onClick={() => copyUrl(item)}>
                    <CheckSvg size={14} />
                  </IconBtn>
                  <IconBtn label="Delete image" size={28} danger onClick={() => setPendingDelete(item)}>
                    <TrashSvg size={14} />
                  </IconBtn>
                </div>
                {copied === item.publicId && (
                  <span style={{ position: 'absolute', left: 6, top: 6 }}>
                    <Chip tone="green">Copied</Chip>
                  </span>
                )}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: '4px 8px',
                    background: 'rgba(255,255,255,0.88)',
                    borderTop: `2px solid ${C.brown}`,
                    fontWeight: 600,
                    fontSize: 10,
                    color: C.gray,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.publicId.replace(/^jgallery\//, '')}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
            {loadingMore && <LoadingDots label="Loading more" />}
            {cursor && !loadingMore && (
              <Btn variant="subtle" size="sm" onClick={() => load(cursor)}>
                Load more
              </Btn>
            )}
          </div>
        </>
      )}

      <ConfirmModal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={doDelete}
        loading={deleting}
        title="Delete this image?"
        message="This permanently removes it from Cloudinary. Pages already using its URL will break."
      />
    </>
  );
}
