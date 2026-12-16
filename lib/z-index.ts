/**
 * Standardized z-index utility classes across overlays so floating controls,
 * drawers, modals, command palette, and intro preloader never collide.
 * Uses full static class strings so Tailwind JIT compiles every utility.
 */
export const Z_INDEX = {
  badge: 'z-[30]',
  fab: 'z-[40]',
  chat: 'z-[45]',
  fabExpanded: 'z-[48]',
  navOverlay: 'z-[49]',
  nav: 'z-[50]',
  modal: 'z-[60]',
  palette: 'z-[70]',
  intro: 'z-[80]',
} as const;
