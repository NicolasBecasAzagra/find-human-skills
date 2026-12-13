// Dependency-free lint: every module parses and every manifest is valid JSON.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '.git' || entry.name === 'node_modules') return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });

const all = files('.');
for (const file of all.filter((path) => path.endsWith('.mjs'))) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}
for (const file of all.filter((path) => path.endsWith('.json'))) {
  JSON.parse(readFileSync(file, 'utf8'));
}
console.log(`lint ok: ${all.length} files`);
