import { NextResponse } from 'next/server';
import { CONTENT_KEYS, getContent, hasStore, listContentMeta, saveContent, seedValueForKey } from '@joey/content/server';
import type { ContentKey } from '@joey/content/server';
import { isAuthed } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

function isContentKey(key: string): key is ContentKey {
  return (CONTENT_KEYS as string[]).includes(key);
}

/** Light per-key shape check — full validation lives in the editors. */
function validateShape(key: ContentKey, data: unknown): string | null {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return 'data must be an object';
  }
  const d = data as Record<string, unknown>;
  if (key === 'home') {
    if (typeof d.hero !== 'object' || d.hero === null) return 'home content must have a hero object';
  } else if (key === 'chrome') {
    if (typeof d.nav !== 'object' || d.nav === null || typeof d.footer !== 'object' || d.footer === null) {
      return 'chrome content must have nav and footer objects';
    }
  } else if (!Array.isArray(d.blocks)) {
    return 'section content must have a blocks array';
  }
  return null;
}

export async function GET(req: Request) {
  if (!isAuthed()) return unauthorized();
  const { searchParams } = new URL(req.url);
  const key = searchParams.get('key');
  const db = hasStore();

  if (key !== null) {
    if (!isContentKey(key)) {
      return NextResponse.json({ error: `Unknown content key: ${key}` }, { status: 400 });
    }
    const stored = db ? await getContent(key) : null;
    const data = stored ?? seedValueForKey(key);
    const meta = db ? (await listContentMeta()).find((m) => m.key === key) : undefined;
    return NextResponse.json({ hasDb: db, key, data, updatedAt: meta?.updatedAt ?? null });
  }

  const metas = db ? await listContentMeta() : [];
  const entries = await Promise.all(
    CONTENT_KEYS.map(async (k) => [k, db ? ((await getContent(k)) ?? seedValueForKey(k)) : seedValueForKey(k)] as const),
  );
  return NextResponse.json({
    hasDb: db,
    content: Object.fromEntries(entries),
    meta: Object.fromEntries(metas.map((m) => [m.key, m.updatedAt])),
  });
}

export async function PUT(req: Request) {
  if (!isAuthed()) return unauthorized();
  if (!hasStore()) {
    return NextResponse.json({ error: 'POSTGRES_URL not configured and no local file store found' }, { status: 503 });
  }
  let body: { key?: unknown; data?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const { key, data } = body;
  if (typeof key !== 'string' || !isContentKey(key)) {
    return NextResponse.json({ error: 'Unknown content key' }, { status: 400 });
  }
  const shapeError = validateShape(key, data);
  if (shapeError) {
    return NextResponse.json({ error: shapeError }, { status: 400 });
  }
  await saveContent(key, data);
  const meta = (await listContentMeta()).find((m) => m.key === key);
  return NextResponse.json({ ok: true, updatedAt: meta?.updatedAt ?? new Date().toISOString() });
}
