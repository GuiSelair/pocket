import { describe, expect, it, vi } from 'vitest';

import './tasks.worker';

describe('tasks.worker', () => {
  it('runs smokeDouble through the worker entry', async () => {
    const posted: unknown[] = [];
    vi.spyOn(self, 'postMessage').mockImplementation((data) => {
      posted.push(data);
    });

    self.onmessage?.(
      new MessageEvent('message', {
        data: { id: 1, task: 'smokeDouble', payload: 21 },
      }),
    );

    await vi.waitFor(() =>
      expect(posted).toEqual([{ id: 1, ok: true, result: 42 }]),
    );
  });
});
