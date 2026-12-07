import { notFound } from 'next/navigation';
import { getSiteContent } from '@joey/content/server';
import SectionEditor from './_editor';
import AdminShell from '../../_shell';
export const dynamic = 'force-dynamic';
export default async function SectionPage({ params }: { params: { section: string } }) {
  const site = await getSiteContent();
  const meta = site.categories?.find((s) => s.slug === params.section);
  if (!meta) notFound();
  return <AdminShell><SectionEditor meta={meta} /></AdminShell>;
}
