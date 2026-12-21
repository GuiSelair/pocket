import { describe, expect, it } from 'vitest';

import { DEFAULT_TIMEOUT_MS } from '@/lib/worker/createWorkerClient';

import { IMAGE_TASK_TIMEOUT_MS } from './imageTasks';

describe('image task timeout', () => {
  it('gives image work more time than the default 5 second limit', () => {
    expect(DEFAULT_TIMEOUT_MS).toBe(5000);
    expect(IMAGE_TASK_TIMEOUT_MS).toBeGreaterThan(DEFAULT_TIMEOUT_MS);
    expect(IMAGE_TASK_TIMEOUT_MS).toBeGreaterThanOrEqual(60_000);
  });
});
