import { describe, expect, it } from 'vitest';

import { getMessages } from '@/i18n';

import {
  formatCompressionChange,
  formatFileSize,
  reductionPercent,
} from './formatFileSize';

const copy = getMessages().home.compress;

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

describe('formatCompressionChange', () => {
  it('shows a KB reduction when a 2,3 MB file still rounds to the same size', () => {
    const original = Math.round(2.3 * 1024 * 1024);
    const result = Math.round(original * 0.99);

    expect(formatFileSize(original)).toBe('2,3 MB');
    expect(formatFileSize(result)).toBe('2,3 MB');
    expect(formatCompressionChange(original, result, copy)).toBe(
      `1% menor (-${formatFileSize(original - result)})`,
    );
    expect(formatFileSize(original - result)).toMatch(/KB$/);
  });

  it('shows an MB reduction next to the percentage', () => {
    const original = 5 * 1024 * 1024;
    const result = Math.round(original * 0.58);

    expect(formatCompressionChange(original, result, copy)).toBe(
      `42% menor (-${formatFileSize(original - result)})`,
    );
    expect(formatFileSize(original - result)).toMatch(/MB$/);
  });

  it('formats a reduction smaller than 1 KB in bytes', () => {
    expect(formatCompressionChange(10_000, 9_600, copy)).toBe(
      '4% menor (-400 B)',
    );
  });

  it('keeps a sub-percent reduction coherent with the byte delta', () => {
    expect(formatCompressionChange(100_000, 99_600, copy)).toBe(
      'menos de 1% menor (-400 B)',
    );
  });

  it('describes an unchanged size without a redundant delta', () => {
    expect(formatCompressionChange(2_000, 2_000, copy)).toBe('mesmo tamanho');
  });

  it('shows the increase percentage and positive delta when the result is larger', () => {
    expect(formatCompressionChange(2_000, 2_500, copy)).toBe(
      '25% maior (+500 B)',
    );
  });
});
