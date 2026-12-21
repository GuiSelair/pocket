import { describe, expect, it } from 'vitest';

import { formatFileSize, reductionPercent } from './formatFileSize';

describe('formatFileSize', () => {
  it('shows sizes in KB or MB', () => {
    expect(formatFileSize(850)).toBe('850 B');
    expect(formatFileSize(2048)).toBe('2 KB');
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1,5 MB');
  });

  it('calculates the reduction percentage', () => {
    expect(reductionPercent(1000, 400)).toBe(60);
    expect(reductionPercent(1000, 1200)).toBe(-20);
  });
});
