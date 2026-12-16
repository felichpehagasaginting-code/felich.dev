'use client';

import { useEffect, useRef } from 'react';
import { useLayoutStore } from '@/lib/store';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { useLenis } from '@/components/SmoothScroll';
import { useTranslation } from 'react-i18next';

import { AnimatePresence, motion } from 'framer-motion';
import Magnetic from '@/components/Magnetic';
import Logo from '@/components/Logo';
import { Clapperboard } from 'lucide-react';
import FelichAvatar from '@/components/FelichAvatar';
import DraggableSegmentedControl from '@/components/DraggableSegmentedControl';
import { NAV_LINKS, THEME_OPTIONS } from '@/lib/navigation';
import { introAudio } from '@/lib/introAudio';
import { safeViewTransition } from '@/lib/viewTransitions';

const langs = [
  { key: 'en' as const, label: 'US' },
  { key: 'id' as const, label: 'ID' },
  { key: 'zh' as const, label: 'ZH' },
  { key: 'de' as const, label: 'DE' },
];



export default function MobileNav() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { mobileMenuOpen, setMobileMenuOpen, theme, setTheme, language, setLanguage } = useLayoutStore();
  const menuRef = useRef<HTMLDivElement>(null);
  const { stopScroll, startScroll } = useLenis();

  useFocusTrap(menuRef, mobileMenuOpen, { autoFocusFirst: true });

  useEffect(() => {
    if (!mobileMenuOpen) return;
    stopScroll();
    if (menuRef.current) {
      menuRef.current.scrollTop = 0;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      startScroll();
    };
  }, [mobileMenuOpen, stopScroll, startScroll, setMobileMenuOpen]);

  return (
    <>
      <div className="fixed top-3 left-3 right-3 z-50 lg:hidden pointer-events-none">
        <div className="flex items-center justify-between px-5 py-3 bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-sm pointer-events-auto rounded-lg">
          <Link href="/" className="flex items-center gap-2 text-base font-display font-bold tracking-tight text-[var(--text-primary)]">
            <Logo className="w-5 h-5" />
            <span>Felich<span className="text-[var(--brand)]">.dev</span></span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-3 rounded-lg hover:bg-[var(--bg-muted)] transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[var(--scrim)] backdrop-blur-md z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
              data-lenis-prevent
            />
            <motion.div
              ref={menuRef}
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: '-100%', scale: 0.95 }}
              animate={{ x: 0, scale: 1 }}
              exit={{ x: '-100%', scale: 0.95 }}
              transition={{ type: 'spring', damping: 24, stiffness: 250 }}
              className="fixed left-3 top-3 bottom-3 w-[calc(100vw-1.5rem)] max-w-sm z-50 overflow-y-auto p-6 lg:hidden bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-xl custom-scrollbar rounded-lg"
              data-lenis-prevent
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Magnetic>
                    <div className="relative w-12 h-12 flex items-center justify-center">
                      <FelichAvatar size={48} showBadge={false} />
                    </div>
                  </Magnetic>
                  <div>
                    <h2 className="font-bold flex items-center gap-1 text-[var(--text-primary)]">
                      Felich
                      <svg className="w-3.5 h-3.5 text-[var(--brand)]" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </h2>
                  </div>

                </div>

                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-lg hover:bg-[var(--bg-muted)] transition-colors"
                  title="Close menu"
                  aria-label="Close menu"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex flex-col gap-3 mb-6 w-full">
                <DraggableSegmentedControl
                  options={langs}
                  value={language}
                  onChange={setLanguage}
                  ariaLabel="Language switcher"
                />

                <DraggableSegmentedControl
                  options={THEME_OPTIONS}
                  value={theme}
                  onChange={(next) => {
                    void safeViewTransition(() => setTheme(next));
                  }}
                  ariaLabel="Theme switcher"
                />
              </div>

              <hr className="border-[var(--border-default)] mb-4" />

              <nav className="space-y-1" aria-label="Primary navigation">
                {NAV_LINKS.map((link, i) => {
                  const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(`${link.href}/`));
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => {
                          introAudio.playTick(1.0);
                          setMobileMenuOpen(false);
                        }}
                        className={`flex items-center gap-3 px-4 py-4 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-[var(--brand-bg)] text-[var(--text-primary)] font-semibold border-l-[3px] border-[var(--brand)]'
                            : 'text-[var(--text-muted)] hover:bg-[var(--bg-muted)]'
                        }`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <span className="text-lg">{link.icon}</span>
                        <span>{t(link.key)}</span>
                        {isActive && (
                          <svg className="w-4 h-4 ml-auto text-[var(--brand)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}

                <div className="pt-4 border-t border-[var(--border-default)]">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('replay-intro'));
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--brand)] bg-[var(--bg-muted)]/50 border border-[var(--border-default)] hover:border-[var(--brand)] transition-all cursor-pointer"
                  >
                    <Clapperboard size={14} className="text-[var(--brand)]" />
                    <span>Replay Intro Animation</span>
                  </button>

                </div>
              </nav>
            </motion.div>
          </>
        )}

      </AnimatePresence>
    </>
  );
}
