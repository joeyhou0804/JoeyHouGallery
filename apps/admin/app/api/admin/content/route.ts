import { NextResponse } from 'next/server';
import {
  getSiteContent,
  createCategory,
  getContent,
  hasStore,
  listContentMeta,
  saveContent,
  seedValueForKey,
} from '@joey/content/server';
import type { SectionContent, SectionMeta } from '@joey/content';
import { validateCategory } from '../../../../lib/content-validation';
import { validateContent } from '../../../../lib/content-validation';
import { isAuthed } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

async function contentKeys() {
  const site = await getSiteContent();
  return ['home', 'chrome', ...Object.keys(site.sections)];
}

export async function GET(req: Request) {
  if (!(await isAuthed(req))) return unauthorized();
  const { searchParams } = new URL(req.url);
  const key = searchParams.get('key');
  const db = hasStore();

  if (key !== null) {
    if (!(await contentKeys()).includes(key)) {
      return NextResponse.json({ error: `Unknown content key: ${key}` }, { status: 400 });
    }
    const stored = db ? await getContent(key) : null;
    const data = stored ?? seedValueForKey(key);
    const meta = db ? (await listContentMeta()).find((m) => m.key === key) : undefined;
    return NextResponse.json({ hasDb: db, key, data, updatedAt: meta?.updatedAt ?? null });
  }

  const metas = db ? await listContentMeta() : [];
  const entries = await Promise.all(
    (await contentKeys()).map(
      async (k) =>
        [k, db ? ((await getContent(k)) ?? seedValueForKey(k)) : seedValueForKey(k)] as const,
    ),
  );
  return NextResponse.json({
    hasDb: db,
    categories: (await getSiteContent()).categories,
    content: Object.fromEntries(entries),
    meta: Object.fromEntries(metas.map((m) => [m.key, m.updatedAt])),
  });
}

export async function PUT(req: Request) {
  if (!(await isAuthed(req))) return unauthorized();
  if (!hasStore()) {
    return NextResponse.json(
      { error: 'POSTGRES_URL not configured and no local file store found' },
      { status: 503 },
    );
  }
  let body: { key?: unknown; data?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const { key, data } = body;
  if (typeof key !== 'string' || !(await contentKeys()).includes(key)) {
    return NextResponse.json({ error: 'Unknown content key' }, { status: 400 });
  }
  const shapeError = validateContent(key, data);
  if (shapeError) {
    return NextResponse.json({ error: shapeError }, { status: 400 });
  }
  await saveContent(key, data);
  const meta = (await listContentMeta()).find((m) => m.key === key);
  return NextResponse.json({ ok: true, updatedAt: meta?.updatedAt ?? new Date().toISOString() });
}

export async function POST(req: Request) {
  if (!(await isAuthed(req))) return unauthorized();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const error = validateCategory(body);
  if (error) return NextResponse.json({ error }, { status: 400 });
  const input = body as SectionMeta;
  if ((await contentKeys()).includes(input.slug))
    return NextResponse.json({ error: 'That URL is already in use.' }, { status: 409 });
  const meta: SectionMeta = {
    slug: input.slug,
    path: `/${input.slug}`,
    title: input.title,
    word: input.word,
    palette: input.palette,
    character: input.character,
    blurb: input.blurb,
    hue: input.palette === 'pink' ? 'red' : input.palette === 'mint' ? 'green' : 'blue',
    buttonIndex: 0,
    buttonImage: { en: '', zh: '' },
  };
  const section: SectionContent = { slug: meta.slug, title: meta.title, meta, blocks: [] };
  if (!(await createCategory(section)))
    return NextResponse.json({ error: 'That URL is already in use.' }, { status: 409 });
  return NextResponse.json({ ok: true, slug: meta.slug }, { status: 201 });
}
