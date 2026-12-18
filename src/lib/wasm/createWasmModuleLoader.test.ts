import { describe, expect, it } from 'vitest';

import { createWasmModuleLoader } from './createWasmModuleLoader';

describe('createWasmModuleLoader', () => {
  it('initializes once and reuses the module', async () => {
    let imports = 0;
    let inits = 0;
    const load = createWasmModuleLoader(
      async () => {
        imports += 1;
        return { ready: false };
      },
      (module) => {
        inits += 1;
        module.ready = true;
      },
    );

    const first = await load();
    const second = await load();

    expect(second).toBe(first);
    expect(first.ready).toBe(true);
    expect(imports).toBe(1);
    expect(inits).toBe(1);
  });

  it('shares one in-flight load', async () => {
    let imports = 0;
    let release: (module: { id: number }) => void = () => {};
    const gate = new Promise<{ id: number }>((resolve) => {
      release = resolve;
    });
    const load = createWasmModuleLoader(() => {
      imports += 1;
      return gate;
    });

    const first = load();
    const second = load();
    expect(imports).toBe(1);
    release({ id: 1 });

    const [loadedFirst, loadedSecond] = await Promise.all([first, second]);
    expect(loadedSecond).toBe(loadedFirst);
  });

  it('retries after a failed import or initialization', async () => {
    let imports = 0;
    const load = createWasmModuleLoader(
      async () => {
        imports += 1;
        return { imports };
      },
      (module) => {
        if (module.imports === 1) throw new Error('init failed');
      },
    );

    await expect(load()).rejects.toThrow('init failed');
    await expect(load()).resolves.toEqual({ imports: 2 });
    await expect(load()).resolves.toEqual({ imports: 2 });
    expect(imports).toBe(2);
  });

  it('retries after a non-Error failure', async () => {
    let imports = 0;
    const load = createWasmModuleLoader(async () => {
      imports += 1;
      if (imports === 1) throw 'disk';
      return { ok: true };
    });

    await expect(load()).rejects.toBe('disk');
    await expect(load()).resolves.toEqual({ ok: true });
  });
});
