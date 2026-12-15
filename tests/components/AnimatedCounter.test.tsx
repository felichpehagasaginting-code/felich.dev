import React from 'react';
import { render, screen } from '@/tests/test-utils';
import { describe, it, expect } from 'vitest';
import AnimatedCounter from '@/components/AnimatedCounter';

describe('AnimatedCounter', () => {
  it('renders initial state with prefix and suffix', () => {
    render(<AnimatedCounter end={100} prefix="$" suffix="k" />);
    expect(screen.getByText(/\$/)).toBeInTheDocument();
    expect(screen.getByText(/k/)).toBeInTheDocument();
  });
});
