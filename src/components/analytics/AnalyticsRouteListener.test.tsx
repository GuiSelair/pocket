import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { trackPageView } from '@/lib/analytics';

import { AnalyticsRouteListener } from './AnalyticsRouteListener';

let pathname = '/';

vi.mock('next/navigation', () => ({
  usePathname: () => pathname,
}));

vi.mock('@/lib/analytics', () => ({ trackPageView: vi.fn() }));

describe('AnalyticsRouteListener', () => {
  beforeEach(() => {
    vi.mocked(trackPageView).mockClear();
  });

  it('sends one page view per route', () => {
    pathname = '/';
    const view = render(<AnalyticsRouteListener />);
    view.rerender(<AnalyticsRouteListener />);

    pathname = '/edit-image';
    view.rerender(<AnalyticsRouteListener />);

    expect(vi.mocked(trackPageView).mock.calls).toEqual([
      ['/'],
      ['/edit-image'],
    ]);
  });
});
