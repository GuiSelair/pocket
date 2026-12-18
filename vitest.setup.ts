import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.mock('@/tasks/createTaskWorker', async () => {
  const { createInMemoryWorker } = await import('@/test/createInMemoryWorker');
  return { createTaskWorker: createInMemoryWorker };
});

afterEach(cleanup);
