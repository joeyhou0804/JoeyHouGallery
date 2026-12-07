'use client';

/* Language context — the site's EN/中文 state. Locale is 'en' | 'zh',
   persisted to localStorage ('jg-lang'), mirrored onto <html lang>.
   `t` picks the active locale out of a Localized<T> from @joey/content. */

import * as React from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Locale, Localized } from '@joey/content';

const STORAGE_KEY = 'jg-lang';

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: <T>(loc: Localized<T>) => T;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children, initialLocale = 'en' }: { children: React.ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // Migrate the earlier browser-only preference once. Subsequent requests
  // render the selected language on the server, including the logo.
  useEffect(() => {
    if (!document.cookie.split('; ').some((entry) => entry.startsWith(`${STORAGE_KEY}=`))) {
      const stored = readStoredLocale();
      setLocaleState(stored);
      document.cookie = `${STORAGE_KEY}=${stored}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.cookie = `${STORAGE_KEY}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode etc. — locale just won't persist */
    }
  }, []);

  const t = useCallback(
    function t<T>(loc: Localized<T>): T {
      return loc[locale];
    },
    [locale],
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLocale(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLocale must be used inside <LanguageProvider>');
  return ctx;
}
