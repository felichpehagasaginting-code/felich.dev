'use client';

import { motion, useAnimation, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface RevealProps {
  children: React.ReactNode;
  width?: 'fit-content' | '100%' | 'auto';
  delay?: number;
  overflow?: 'hidden' | 'visible';
}

export default function Reveal({
  children,
  width = 'fit-content',
  delay = 0.25,
  overflow = 'hidden',
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const mainControls = useAnimation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || isInView) {
      void mainControls.start('visible');
    }
  }, [isInView, mainControls, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <div ref={ref} style={{ position: 'relative', width, overflow }}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative', width, overflow }}>
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 24 },
          visible: { opacity: 1, y: 0 },
        }}
        initial="hidden"
        animate={mainControls}
        transition={{ duration: 0.45, delay }}
      >
        {children}
      </motion.div>
      <motion.div
        variants={{
          hidden: { scaleX: 1 },
          visible: { scaleX: 0 },
        }}
        initial="hidden"
        animate={mainControls}
        transition={{ duration: 0.45, ease: 'easeIn' }}
        style={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: 0,
          right: 0,
          transformOrigin: 'right center',
          background: 'var(--brand)',
          zIndex: 20,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
