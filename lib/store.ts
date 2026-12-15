import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'vanilla' | 'noir' | 'violet';

type Language = 'en' | 'id' | 'zh' | 'de';

const LEGACY_THEME_MAP: Record<string, Theme> = {
  light: 'vanilla',
  dark: 'noir',
  yellow: 'vanilla',
  apple: 'noir',
};

interface LayoutState {
  language: Language;
  theme: Theme;
  mobileMenuOpen: boolean;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: Theme) => void;
  setMobileMenuOpen: (open: boolean) => void;
}

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      language: 'en',
      theme: 'vanilla',
      mobileMenuOpen: false,
      toggleLanguage: () =>
        set((state) => {
          const langs: Language[] = ['en', 'id', 'zh', 'de'];
          const currentIdx = langs.indexOf(state.language);
          return { language: langs[(currentIdx + 1) % langs.length] };
        }),
      setLanguage: (lang: Language) => set({ language: lang }),
      setTheme: (theme: Theme) => set({ theme }),
      setMobileMenuOpen: (open: boolean) => set({ mobileMenuOpen: open }),
    }),
    {
      name: 'felich-portfolio-layout',
      version: 3,
      partialize: (state) => ({
        language: state.language,
        theme: state.theme,
      }),
      migrate: (persistedState, version) => {
        const persisted = (persistedState ?? {}) as {
          language?: Language;
          theme?: string;
        };
        if (version < 2) {
          return {
            language: persisted.language ?? 'en',
            theme: (persisted.theme ? LEGACY_THEME_MAP[persisted.theme] : undefined) ?? 'vanilla',
          };
        }
        return {
          language: persisted.language ?? 'en',
          theme: ((persisted.theme === 'noir' || persisted.theme === 'vanilla' || persisted.theme === 'violet')
            ? persisted.theme
            : 'vanilla') as Theme,
        };
      },
    }
  )
);
