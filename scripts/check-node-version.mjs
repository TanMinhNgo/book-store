// Prints the running Node.js version and fails if it differs from the version pinned in .nvmrc.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pinned = readFileSync(join(root, '.nvmrc'), 'utf8').trim().replace(/^v/, '');
const expected = `v${pinned}`;
const actual = process.version;

console.log(`node --version: ${actual}`);
console.log(`.nvmrc expects: ${expected}`);

if (actual !== expected) {
  console.error(`Node.js version mismatch: expected ${expected}, got ${actual}.`);
  process.exit(1);
}

console.log('Node.js version OK.');
