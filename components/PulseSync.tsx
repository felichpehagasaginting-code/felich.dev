'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export default function PulseSync() {
  const prefersReducedMotion = useReducedMotion();
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const interval = setInterval(() => {
      setPulse(true);
      timeoutId = setTimeout(() => setPulse(false), 2000);
    }, 10000);

    return () => {
      clearInterval(interval);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {pulse && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.15, scale: 1.2 }}
          exit={{ opacity: 0, scale: 1.5 }}
          className="fixed inset-0 pointer-events-none z-[100] border-4 border-primary/20 rounded-none"
        />
      )}
    </AnimatePresence>
  );
}
