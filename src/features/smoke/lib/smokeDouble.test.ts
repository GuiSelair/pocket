import { afterEach, describe, expect, it, vi } from 'vitest';

import { smokeDouble } from './smokeDouble';

describe('smokeDouble', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects a non-integer before loading WASM', async () => {
    const instantiate = vi.spyOn(WebAssembly, 'instantiate');

    await expect(smokeDouble(1.5)).rejects.toThrow('Expected an integer.');
    expect(instantiate).not.toHaveBeenCalled();
  });

  it('doubles an integer with WASM and reuses the module', async () => {
    const instantiate = vi.spyOn(WebAssembly, 'instantiate');

    await expect(smokeDouble(21)).resolves.toBe(42);
    await expect(smokeDouble(-3)).resolves.toBe(-6);
    expect(instantiate).toHaveBeenCalledTimes(1);
  });
});
