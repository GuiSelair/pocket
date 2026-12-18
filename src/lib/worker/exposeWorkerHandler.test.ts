import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TaskDispatcher } from './createTaskDispatcher';
import { exposeWorkerHandler } from './exposeWorkerHandler';

describe('exposeWorkerHandler', () => {
  afterEach(() => {
    self.onmessage = null;
    vi.restoreAllMocks();
  });

  it('posts the dispatcher response back to the worker', async () => {
    const posted: unknown[] = [];
    vi.spyOn(self, 'postMessage').mockImplementation((data) => {
      posted.push(data);
    });

    const dispatch: TaskDispatcher = async (request) => ({
      id: request.id,
      ok: true,
      result: request.payload,
    });
    exposeWorkerHandler(dispatch);

    self.onmessage?.(
      new MessageEvent('message', {
        data: { id: 4, task: 'echo', payload: 'hi' },
      }),
    );

    await vi.waitFor(() =>
      expect(posted).toEqual([{ id: 4, ok: true, result: 'hi' }]),
    );
  });
});
