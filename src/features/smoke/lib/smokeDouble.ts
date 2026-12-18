import { createWasmModuleLoader } from '@/lib/wasm/createWasmModuleLoader';

const loadDoubleWasm = createWasmModuleLoader(
  () => import('./doubleWasm'),
  (wasm) => wasm.init(),
);

export async function smokeDouble(value: number) {
  if (!Number.isInteger(value)) {
    throw new Error('Expected an integer.');
  }

  const wasm = await loadDoubleWasm();
  return wasm.double(value);
}
