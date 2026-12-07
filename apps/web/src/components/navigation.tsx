'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { DrawLoader } from '@joey/ui';
import { useLocale } from '@/i18n';

const NavigationContext = React.createContext<((href: string) => void) | null>(null);

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { locale } = useLocale();
  const [pending, startTransition] = React.useTransition();
  const navigate = React.useCallback(
    (href: string) => {
      startTransition(() => router.push(href));
    },
    [router],
  );
  return (
    <NavigationContext.Provider value={navigate}>
      {children}
      {pending && (
        <div className="jg-navigation-loading" role="status">
          <DrawLoader icon="frame" size={28} />
          <span>{locale === 'zh' ? '正在打开作品集…' : 'Opening the collection…'}</span>
        </div>
      )}
    </NavigationContext.Provider>
  );
}

export function useSiteNavigation() {
  const navigate = React.useContext(NavigationContext);
  if (!navigate) throw new Error('Site navigation requires NavigationProvider');
  return navigate;
}

export function SiteLink({
  href,
  onClick,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const navigate = useSiteNavigation();
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          props.target ||
          props.download
        )
          return;
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}
