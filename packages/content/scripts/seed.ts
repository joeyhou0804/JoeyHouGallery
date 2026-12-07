import { readFileSync } from 'node:fs';
import path from 'node:path';
import { CONTENT_KEYS, listContentMeta, saveContent, seedValueForKey } from '../src/server';

function loadPostgresUrl(): string | null {
  if (process.env.POSTGRES_URL) return process.env.POSTGRES_URL;

  const repoRoot = path.resolve(__dirname, '..', '..', '..');
  for (const rel of ['apps/web/.env.local', 'apps/admin/.env.local']) {
    let text: string;
    try {
      text = readFileSync(path.join(repoRoot, rel), 'utf8');
    } catch {
      continue;
    }
    for (const line of text.split('\n')) {
      const match = line.match(/^\s*POSTGRES_URL\s*=\s*(.+?)\s*$/);
      const value = match?.[1];
      if (value) {
        console.log(`Loaded POSTGRES_URL from ${rel}`);
        return value.replace(/^["']|["']$/g, '');
      }
    }
  }
  return null;
}

async function main() {
  const url = loadPostgresUrl();
  if (!url) {
    console.error('POSTGRES_URL not found in process.env, apps/web/.env.local, or apps/admin/.env.local');
    process.exit(1);
  }
  process.env.POSTGRES_URL = url;

  console.log(`Seeding ${CONTENT_KEYS.length} content keys into jg_content...`);
  for (const key of CONTENT_KEYS) {
    await saveContent(key, seedValueForKey(key));
    console.log(`  ✓ ${key}`);
  }

  const meta = await listContentMeta();
  console.log(`Done — jg_content now has ${meta.length} rows:`);
  for (const m of meta) {
    console.log(`  ${m.key} (updated ${m.updatedAt})`);
  }
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
