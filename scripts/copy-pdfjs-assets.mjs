import { cp, mkdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const source = path.dirname(require.resolve('pdfjs-dist/package.json'));
const target = path.join(import.meta.dirname, '..', 'public', 'pdfjs');

await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });

for (const folder of ['cmaps', 'iccs', 'standard_fonts', 'wasm']) {
  await cp(path.join(source, folder), path.join(target, folder), {
    recursive: true,
  });
}
