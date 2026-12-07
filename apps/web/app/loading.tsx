'use client';

import { usePathname } from 'next/navigation';
import { SectionLoading, type DrawLoaderIcon } from '@joey/ui';
import { useLocale } from '@/i18n';

const icons: Record<string, DrawLoaderIcon> = {
  arts: 'palette',
  apps: 'controller',
  websites: 'browser',
  handbooks: 'book',
  posters: 'poster',
  videos: 'film',
  reports: 'report',
};

export default function Loading() {
  const pathname = usePathname();
  const { locale } = useLocale();
  return (
    <div className="jg-route-loading">
      <SectionLoading
        icon={icons[pathname.split('/')[1] ?? ''] ?? 'frame'}
        label={locale === 'zh' ? '正在打开作品集…' : 'Opening the collection…'}
      />
    </div>
  );
}
