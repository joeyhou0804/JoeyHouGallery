import { getSiteContent } from '@joey/content/server';
import { HomePage } from '@/home/home-page';
import { HomePrototype } from '@/home/home-prototype';

// Content comes from the content store (Postgres or local file) and is
// editable from the admin — always render fresh.
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: { variant?: string } }) {
  const content = await getSiteContent();
  if (
    process.env.NODE_ENV !== 'production' &&
    ['A', 'B', 'C'].includes(searchParams.variant ?? '')
  ) {
    return <HomePrototype content={content} variant={searchParams.variant as 'A' | 'B' | 'C'} />;
  }
  return <HomePage content={content} />;
}
