'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export default function EngineeringGrid() {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });
  const glowBackground = useMotionTemplate`radial-gradient(600px circle at ${springX}px ${springY}px, var(--brand-bg), transparent 40%)`;

  const [showGlow, setShowGlow] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      setShowGlow(!prefersReducedMotion && window.innerWidth >= 1024 && !('ontouchstart' in window));
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => {
      window.removeEventListener('resize', checkDevice);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!showGlow) return;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [showGlow, mouseX, mouseY]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden opacity-25">
      {/* Base Grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, currentColor 1.5px, transparent 1.5px),
            linear-gradient(to bottom, currentColor 1.5px, transparent 1.5px)
          `,
          backgroundSize: 'clamp(20px, 5vw, 40px) clamp(20px, 5vw, 40px)',
          color: 'var(--border-default)',
        }}
      />

      {/* Radial Gradient Glow following mouse */}
      {showGlow && (
        <motion.div
          className="absolute inset-0 z-10"
          style={{ background: glowBackground }}
        />
      )}

      {/* Subtle Dot Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: 'radial-gradient(currentColor 0.5px, transparent 0.5px)',
          backgroundSize: '10px 10px',
          color: 'var(--border-default)',
        }}
      />
    </div>
  );
}
