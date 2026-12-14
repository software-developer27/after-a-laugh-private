// Runs every tests/*.test.ts with Node's test runner (works with spaces in paths, on any OS).
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const testDir = join(root, 'tests');
const files = readdirSync(testDir).filter((f) => f.endsWith('.test.ts')).sort().map((f) => join(testDir, f));
const require = createRequire(import.meta.url);
const tsxLoader = require.resolve('tsx');
const { pathToFileURL } = await import('node:url');
const res = spawnSync(process.execPath, ['--import', pathToFileURL(tsxLoader).href, '--test', ...files], {
  stdio: 'inherit',
  cwd: root,
});
process.exit(res.status ?? 1);
