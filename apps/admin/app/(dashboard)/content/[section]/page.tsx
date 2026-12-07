import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SECTION_BY_SLUG, SECTION_SLUGS } from '@joey/content';
import type { SectionSlug } from '@joey/content';
import SectionEditor from './_editor';
import AdminShell from '../../_shell';

// Rendered per-request so that invalid slugs 404 with a real 404 status
// (statically generated not-found responses are cached with a 200 status).
export const dynamic = 'force-dynamic';

export function generateMetadata({ params }: { params: { section: string } }): Metadata {
  const meta = SECTION_SLUGS.includes(params.section as SectionSlug)
    ? SECTION_BY_SLUG[params.section as SectionSlug]
    : undefined;
  return { title: meta ? `Edit ${meta.title.en} — Admin` : 'Not found' };
}

export default function SectionPage({ params }: { params: { section: string } }) {
  if (!SECTION_SLUGS.includes(params.section as SectionSlug)) {
    notFound();
  }
  return (
    <AdminShell>
      <SectionEditor slug={params.section as SectionSlug} />
    </AdminShell>
  );
}
