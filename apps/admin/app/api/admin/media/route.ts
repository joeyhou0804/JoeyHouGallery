import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAuthed } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

const PREFIX = 'jgallery';

type CloudinaryResource = {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  created_at: string;
};

type CloudinaryListResponse = {
  resources?: CloudinaryResource[];
  next_cursor?: string;
  error?: { message?: string };
};

function cloudinaryEnv() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

function notConfigured() {
  return NextResponse.json(
    { error: 'Cloudinary is not configured (CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET).' },
    { status: 503 },
  );
}

export async function GET(req: Request) {
  if (!await isAuthed(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const env = cloudinaryEnv();
  if (!env) return notConfigured();

  const { searchParams } = new URL(req.url);
  const params = new URLSearchParams({ prefix: PREFIX, max_results: '60' });
  const cursor = searchParams.get('next_cursor');
  if (cursor) params.set('next_cursor', cursor);

  const auth = Buffer.from(`${env.apiKey}:${env.apiSecret}`).toString('base64');
  const res = await fetch(`https://api.cloudinary.com/v1_1/${env.cloudName}/resources/image/upload?${params}`, {
    headers: { Authorization: `Basic ${auth}` },
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => ({}))) as CloudinaryListResponse;
  if (!res.ok) {
    return NextResponse.json({ error: json.error?.message ?? 'Cloudinary list failed' }, { status: 502 });
  }
  return NextResponse.json({
    resources: (json.resources ?? []).map((r) => ({
      url: r.secure_url,
      publicId: r.public_id,
      width: r.width,
      height: r.height,
      createdAt: r.created_at,
    })),
    nextCursor: json.next_cursor ?? null,
  });
}

export async function DELETE(req: Request) {
  if (!await isAuthed(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const env = cloudinaryEnv();
  if (!env) return notConfigured();

  let body: { publicId?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const publicId = body.publicId;
  if (typeof publicId !== 'string' || !publicId.startsWith('jgallery/')) {
    return NextResponse.json({ error: 'Missing publicId' }, { status: 400 });
  }

  // Signed destroy: sha1 of alphabetically-sorted params + API secret.
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash('sha1')
    .update(`public_id=${publicId}&timestamp=${timestamp}${env.apiSecret}`)
    .digest('hex');

  const form = new FormData();
  form.append('public_id', publicId);
  form.append('timestamp', String(timestamp));
  form.append('api_key', env.apiKey);
  form.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${env.cloudName}/image/destroy`, {
    method: 'POST',
    body: form,
  });
  const json = (await res.json().catch(() => ({}))) as { result?: string; error?: { message?: string } };
  if (!res.ok) {
    return NextResponse.json({ error: json.error?.message ?? 'Cloudinary delete failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, result: json.result ?? 'unknown' });
}
