import { describe, expect, it } from 'vitest';

import { smokeDoubleTask } from '@/features/smoke/smokeTasks';

describe('worker pipeline', () => {
  it('rejects an invalid smoke payload from the worker', async () => {
    await expect(smokeDoubleTask(1.5)).rejects.toThrow('Expected an integer.');
  });

  it('runs the smoke task through the worker', async () => {
    await expect(smokeDoubleTask(21)).resolves.toBe(42);
  });
});
