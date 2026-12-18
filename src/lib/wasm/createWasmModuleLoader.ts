/**
 * Loads a WASM-backed module once inside the worker and reuses it.
 * A failed import or initialization is forgotten so the next call can retry.
 */
export function createWasmModuleLoader<Module>(
  importModule: () => Promise<Module>,
  initialize?: (module: Module) => Promise<unknown> | unknown,
): () => Promise<Module> {
  let loading: Promise<Module> | null = null;

  return function loadWasmModule() {
    loading ??= new Promise<Module>((resolve, reject) => {
      try {
        resolve(importModule());
      } catch (error) {
        reject(error);
      }
    })
      .then(async (module) => {
        await initialize?.(module);
        return module;
      })
      .catch((error: unknown) => {
        loading = null;
        throw error;
      });

    return loading;
  };
}
