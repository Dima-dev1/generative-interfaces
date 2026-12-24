import { mkdirSync, writeFileSync } from 'node:fs';
import { serialize, simulate } from './simulate.ts';

const folder = new URL('../src/data/generated/', import.meta.url);
mkdirSync(folder, { recursive: true });
for (const [file, text] of Object.entries(serialize(simulate()))) {
  writeFileSync(new URL(file, folder), text);
}
