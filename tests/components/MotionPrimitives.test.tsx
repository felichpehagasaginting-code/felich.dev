import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

// Bypass the global framer-motion mock in test-utils only if needed, or test actual exported primitives
vi.unmock('framer-motion');

describe('Motion primitives', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  });

  it('TiltCard renders children and valid radial-gradient glare (no [object Object])', async () => {
    const { default: TiltCard } = await import('@/components/TiltCard');
    const { container } = render(
      <TiltCard>
        <span>Project Content</span>
      </TiltCard>
    );

    expect(screen.getByText('Project Content')).toBeInTheDocument();
    const html = container.innerHTML;
    expect(html).not.toContain('[object Object]');
  });

  it('Magnetic renders children cleanly', async () => {
    const { default: Magnetic } = await import('@/components/Magnetic');
    render(
      <Magnetic>
        <button type="button">CTA</button>
      </Magnetic>
    );
    expect(screen.getByRole('button', { name: 'CTA' })).toBeInTheDocument();
  });

  it('PageTransition and Reveal render children cleanly', async () => {
    const { default: PageTransition } = await import('@/components/PageTransition');
    const { default: Reveal } = await import('@/components/Reveal');
    render(
      <PageTransition>
        <Reveal>
          <h1>Heading</h1>
        </Reveal>
      </PageTransition>
    );
    expect(screen.getByRole('heading', { name: 'Heading' })).toBeInTheDocument();
  });
});
