import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAuthed } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 10 * 1024 * 1024;
const FOLDER = 'jgallery';

type CloudinaryUploadResponse = {
  secure_url?: string;
  public_id?: string;
  width?: number;
  height?: number;
  error?: { message?: string };
};

export async function POST(req: Request) {
  if (!await isAuthed(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: 'Cloudinary is not configured (CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET).' },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart form data' }, { status: 400 });
  }
  const file = form.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing file field' }, { status: 400 });
  }
  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'Only image uploads are allowed' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File too large (max 10 MB)' }, { status: 400 });
  }

  // Signed upload: sha1 of alphabetically-sorted params + API secret.
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash('sha1').update(`folder=${FOLDER}&timestamp=${timestamp}${apiSecret}`).digest('hex');

  const body = new FormData();
  body.append('file', file);
  body.append('folder', FOLDER);
  body.append('timestamp', String(timestamp));
  body.append('api_key', apiKey);
  body.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body,
  });
  const json = (await res.json().catch(() => ({}))) as CloudinaryUploadResponse;
  if (!res.ok || !json.secure_url || !json.public_id) {
    return NextResponse.json({ error: json.error?.message ?? 'Cloudinary upload failed' }, { status: 502 });
  }
  return NextResponse.json({
    url: json.secure_url,
    publicId: json.public_id,
    width: json.width ?? 0,
    height: json.height ?? 0,
  });
}
