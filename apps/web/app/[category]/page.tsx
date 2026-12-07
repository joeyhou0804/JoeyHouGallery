import { notFound } from 'next/navigation';
import { getSiteContent } from '@joey/content/server';
import { SectionPage } from '@/components/section-page';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: { category: string } }) {
  const content = await getSiteContent();
  const meta = content.categories?.find((s) => s.slug === params.category);
  return { title: meta ? `${meta.title.en} · Joey Hou Gallery` : 'Not found' };
}
export default async function CategoryPage({ params }: { params: { category: string } }) {
  const content = await getSiteContent();
  const meta = content.categories?.find((s) => s.slug === params.category);
  const section = content.sections[params.category];
  if (!meta || !section) notFound();
  return <SectionPage meta={meta} section={section} chrome={content.chrome} />;
}
