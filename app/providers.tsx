'use client';

import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { I18nextProvider } from 'react-i18next';
import i18n, { loadLanguage, type SupportedLanguage } from './i18n';
import { useLayoutStore } from '@/lib/store';

export function Providers({ children }: { children: React.ReactNode }) {
  const { language } = useLayoutStore();

  useEffect(() => {
    loadLanguage(language as SupportedLanguage);
    document.documentElement.lang = language;
  }, [language]);

  return (
    <MotionConfig reducedMotion="user">
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </MotionConfig>
  );
}
