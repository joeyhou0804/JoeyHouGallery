import { sql } from "@vercel/postgres";
import * as fs from "fs";
import * as path from "path";
import { SEED_CONTENT } from "./seed";
import { reflowSectionParagraphs } from "./paragraphs";
import { SECTIONS, SECTION_SLUGS } from "./sections";
import type {
  ChromeContent,
  HomeContent,
  SectionContent,
  SectionMeta,
  SiteContent,
} from "./types";

export type ContentKey = string;

export const CONTENT_KEYS: ContentKey[] = ["home", "chrome", ...SECTION_SLUGS];

export type ContentMeta = { key: string; updatedAt: string };

type ContentRow = { key: string; data: unknown; updated_at: Date | string };

export function hasDb(): boolean {
  return Boolean(process.env.POSTGRES_URL);
}

/* --- local file-backed store (dev fallback when no POSTGRES_URL) ---------- */

const STORE_FILENAME = ".content-overrides.json";

let storeFile: string | null | undefined;

function storeFilePath(): string | null {
  if (process.env.NODE_ENV === "production") return null;
  if (storeFile !== undefined) return storeFile;
  try {
    // The apps live at apps/web and apps/admin — walk up from cwd until the
    // workspace root (pnpm-workspace.yaml) so both apps share one file.
    let dir = process.cwd();
    for (let i = 0; i < 6; i++) {
      if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
        storeFile = path.join(dir, STORE_FILENAME);
        return storeFile;
      }
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
    storeFile = null;
  } catch {
    storeFile = null;
  }
  return storeFile;
}

function readStore(): Record<string, { data: unknown; updatedAt: string }> {
  const file = storeFilePath();
  if (!file) return {};
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

function writeStore(
  store: Record<string, { data: unknown; updatedAt: string }>,
): void {
  const file = storeFilePath();
  if (!file) throw new Error("Cannot save content: no workspace root found");
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2));
  fs.renameSync(tmp, file);
}

export function hasStore(): boolean {
  return hasDb() || storeFilePath() !== null;
}

export function storeKind(): "postgres" | "file" | "none" {
  if (hasDb()) return "postgres";
  return storeFilePath() ? "file" : "none";
}

export function seedValueForKey(key: ContentKey): unknown {
  if (key === "home") return SEED_CONTENT.home;
  if (key === "chrome") return SEED_CONTENT.chrome;
  return SEED_CONTENT.sections[key];
}

let tableReady: Promise<void> | null = null;

function ensureTable(): Promise<void> {
  if (!tableReady) {
    tableReady = sql`
      CREATE TABLE IF NOT EXISTS jg_content (
        key text PRIMARY KEY,
        data jsonb NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `.then(() => undefined);
  }
  return tableReady;
}

function parseRowData(data: unknown): unknown {
  return typeof data === "string" ? JSON.parse(data) : data;
}

export async function getContent<T>(key: string): Promise<T | null> {
  if (hasDb()) {
    await ensureTable();
    const { rows } =
      await sql<ContentRow>`SELECT key, data, updated_at FROM jg_content WHERE key = ${key}`;
    const row = rows[0];
    if (!row) return null;
    return parseRowData(row.data) as T;
  }
  const store = readStore();
  const row = store[key];
  return row ? (row.data as T) : null;
}

export async function getSiteContent(): Promise<SiteContent> {
  if (hasDb()) {
    await ensureTable();
    const { rows } =
      await sql<ContentRow>`SELECT key, data, updated_at FROM jg_content`;
    const byKey = new Map<string, unknown>(
      rows.map((r) => [r.key, parseRowData(r.data)]),
    );

    // Self-populate: insert seed data for any key that has no row yet
    const missing = CONTENT_KEYS.filter((k) => !byKey.has(k));
    await Promise.all(
      missing.map(
        (k) =>
          sql`
        INSERT INTO jg_content (key, data)
        VALUES (${k}, ${JSON.stringify(seedValueForKey(k))}::jsonb)
        ON CONFLICT (key) DO NOTHING
      `,
      ),
    );

    const sections = {} as Record<
      (typeof SECTION_SLUGS)[number],
      SectionContent
    >;
    for (const slug of SECTION_SLUGS) {
      sections[slug] = reflowSectionParagraphs(
        (byKey.get(slug) ?? SEED_CONTENT.sections[slug]) as SectionContent,
      );
    }

    const categories = mergeCustomSections(sections, Object.fromEntries(byKey));
    return {
      categories,
      home: (byKey.get("home") ?? SEED_CONTENT.home) as HomeContent,
      chrome: (byKey.get("chrome") ?? SEED_CONTENT.chrome) as ChromeContent,
      sections,
    };
  }

  const store = readStore();
  const sections = {} as Record<(typeof SECTION_SLUGS)[number], SectionContent>;
  for (const slug of SECTION_SLUGS) {
    sections[slug] = reflowSectionParagraphs(
      (store[slug]?.data ?? SEED_CONTENT.sections[slug]) as SectionContent,
    );
  }
  const categories = mergeCustomSections(sections, Object.fromEntries(Object.entries(store).map(([key, row]) => [key, row.data])));
  return {
    categories,
    home: (store.home?.data ?? SEED_CONTENT.home) as HomeContent,
    chrome: (store.chrome?.data ?? SEED_CONTENT.chrome) as ChromeContent,
    sections,
  };
}

export async function saveContent(key: string, data: unknown): Promise<void> {
  if (hasDb()) {
    await ensureTable();
    await sql`
    INSERT INTO jg_content (key, data)
    VALUES (${key}, ${JSON.stringify(data)}::jsonb)
    ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
  `;
    return;
  }
  if (!storeFilePath()) {
    throw new Error("Cannot save content: POSTGRES_URL is not set");
  }
  const store = readStore();
  store[key] = { data, updatedAt: new Date().toISOString() };
  writeStore(store);
}

export async function listContentMeta(): Promise<ContentMeta[]> {
  if (hasDb()) {
    await ensureTable();
    const { rows } =
      await sql<ContentRow>`SELECT key, updated_at FROM jg_content ORDER BY key`;
    return rows.map((r) => ({
      key: r.key,
      updatedAt: (r.updated_at instanceof Date
        ? r.updated_at
        : new Date(r.updated_at)
      ).toISOString(),
    }));
  }
  const store = readStore();
  return Object.entries(store)
    .map(([key, row]) => ({ key, updatedAt: row.updatedAt }))
    .sort((a, b) => a.key.localeCompare(b.key));
}

/** Custom categories are stored together with their content, so creation is atomic. */
function mergeCustomSections(sections: SiteContent['sections'], documents: Record<string, unknown>): SectionMeta[] {
  const categories: SectionMeta[] = SECTIONS.map((meta) => ({ ...meta, title: sections[meta.slug].title }));
  for (const [key, value] of Object.entries(documents).sort(([a], [b]) => a.localeCompare(b))) {
    if (CONTENT_KEYS.includes(key) || !value || typeof value !== 'object') continue;
    const section = value as SectionContent;
    if (!section.meta || section.slug !== key || section.meta.slug !== key || !Array.isArray(section.blocks)) continue;
    sections[key] = section;
    categories.push({ ...section.meta, title: section.title });
  }
  return categories;
}

export async function createCategory(section: SectionContent): Promise<boolean> {
  if (hasDb()) {
    await ensureTable();
    const { rows } = await sql`INSERT INTO jg_content(key,data) VALUES(${section.slug},${JSON.stringify(section)}::jsonb) ON CONFLICT(key) DO NOTHING RETURNING key`;
    return rows.length === 1;
  }
  const store = readStore();
  if (store[section.slug] || CONTENT_KEYS.includes(section.slug)) return false;
  store[section.slug] = { data: section, updatedAt: new Date().toISOString() };
  writeStore(store);
  return true;
}
