'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useLenis } from '@/components/SmoothScroll';
import { Z_INDEX } from '@/lib/z-index';

export default function BackToTop() {
  const { lenis } = useLenis();
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const circumference = 2 * Math.PI * 18;

  useEffect(() => {
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const y = window.scrollY;
      setVisible(y > 400);
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? Math.min(y / totalHeight, 1) : 0;
      if (progressCircleRef.current) {
        progressCircleRef.current.style.strokeDashoffset = String(
          circumference - progress * circumference
        );
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [circumference]);

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5, y: 20 }}
          transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 20 }}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.15 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          onClick={scrollToTop}
          className={`fixed bottom-40 right-6 md:bottom-6 md:right-24 ${Z_INDEX.fab} w-12 h-12 rounded-full bg-[var(--bg-surface)] shadow-xl border border-[var(--border-default)] flex items-center justify-center group`}
          aria-label="Back to top"
        >
          {/* SVG Progress Ring */}
          <svg className="absolute inset-0 w-12 h-12 -rotate-90" viewBox="0 0 44 44">
            {/* Background ring */}
            <circle
              cx="22" cy="22" r="18"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              className="text-[var(--border-default)]"
            />
            {/* Progress ring */}
            <circle
              ref={progressCircleRef}
              cx="22" cy="22" r="18"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
              className="text-[var(--brand)] transition-[stroke-dashoffset] duration-100 ease-out"
            />
          </svg>

          {/* Arrow icon */}
          <svg className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--brand)] transition-colors relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18"/>
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
