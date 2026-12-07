import type { Metadata } from 'next';
import { SECTION_BY_SLUG } from '@joey/content';
import { getSiteContent } from '@joey/content/server';
import { SectionPage } from '@/components/section-page';

// Content comes from the content store (Postgres or local file) and is
// editable from the admin — always render fresh.
export const dynamic = 'force-dynamic';

const meta = SECTION_BY_SLUG.handbooks;

export const metadata: Metadata = {
  title: `${meta.title.en} · Joey Hou Gallery`,
  description: meta.blurb.en,
};

export default async function HandbooksPage() {
  const content = await getSiteContent();
  return <SectionPage meta={meta} section={content.sections.handbooks} chrome={content.chrome} />;
}
