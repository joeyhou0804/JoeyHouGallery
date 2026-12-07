'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Btn, Field, Input, Panel, Select } from '@joey/ui';
import { SECTIONS, type SectionMeta } from '@joey/content';
import { apiFetch, ImagePathField, LocalizedField } from './_components';

export function NewCategory() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    slug: '',
    title: { en: '', zh: '' },
    blurb: { en: '', zh: '' },
    word: '',
    palette: 'blue',
    character: '/titles/character_art.png',
  });
  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await apiFetch<{ slug: string }>('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      router.push(`/content/${result.slug}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create category.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div style={{ marginBottom: 24 }}>
      <Btn arrow onClick={() => setOpen(!open)}>
        {open ? 'Close category form' : 'Add a new category'}
      </Btn>
      {open && (
        <Panel title="New top-level category" style={{ marginTop: 16 }}>
          <form onSubmit={create} style={{ display: 'grid', gap: 18 }}>
            <p style={{ margin: 0 }}>
              This adds a page, a navigation entry, and a homepage card. After creating it, add your
              projects and media.
            </p>
            <LocalizedField
              label="Category name"
              value={data.title}
              onChange={(title) => setData({ ...data, title })}
            />
            <div className="adm-two-col">
              <Field label="Page URL" hint="For example: photography">
                <Input
                  required
                  value={data.slug}
                  onChange={(e) =>
                    setData({
                      ...data,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                    })
                  }
                  placeholder="photography"
                />
              </Field>
              <Field label="Large divider word" hint="3–12 English letters">
                <Input
                  required
                  maxLength={12}
                  value={data.word}
                  onChange={(e) =>
                    setData({ ...data, word: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })
                  }
                  placeholder="PHOTOS"
                />
              </Field>
            </div>
            <LocalizedField
              label="Homepage description"
              textarea
              value={data.blurb}
              onChange={(blurb) => setData({ ...data, blurb })}
            />
            <div className="adm-two-col">
              <Field label="Palette">
                <Select
                  value={data.palette}
                  onChange={(e) => setData({ ...data, palette: e.target.value })}
                >
                  <option value="blue">Blue</option>
                  <option value="pink">Pink</option>
                  <option value="mint">Mint</option>
                </Select>
              </Field>
              <Field label="Existing character">
                <Select
                  value={data.character}
                  onChange={(e) => setData({ ...data, character: e.target.value })}
                >
                  {SECTIONS.map((s: SectionMeta) => (
                    <option key={s.slug} value={s.character}>
                      {s.title.en}
                    </option>
                  ))}
                  <option value="">Choose or upload below</option>
                </Select>
              </Field>
            </div>
            <ImagePathField
              label="Character image"
              value={data.character}
              onChange={(character) => setData({ ...data, character: character ?? '' })}
            />
            {error && <Alert tone="error">{error}</Alert>}
            <div>
              <Btn
                type="submit"
                loading={busy}
                disabled={!data.slug || !data.word || !data.title.en.trim()}
                arrow
              >
                Create category
              </Btn>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
