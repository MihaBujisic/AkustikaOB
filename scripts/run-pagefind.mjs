import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const candidates = ['dist/client', 'dist'];
const targetDir = candidates.find((dir) => existsSync(resolve(dir, 'index.html')));

if (!targetDir) {
  console.error('[pagefind] Could not locate built index.html in dist/client or dist.');
  process.exit(1);
}

console.log(`[pagefind] Indexing static output in "${targetDir}"...`);

if (process.platform === 'win32') {
  const bin = resolve('node_modules/.bin/pagefind.cmd');
  execFileSync('cmd.exe', ['/c', bin, '--site', targetDir, '--output-subdir', 'pagefind'], {
    stdio: 'inherit',
  });
} else {
  const bin = resolve('node_modules/.bin/pagefind');
  execFileSync(bin, ['--site', targetDir, '--output-subdir', 'pagefind'], {
    stdio: 'inherit',
  });
}

console.log(`[pagefind] Search index written to "${targetDir}/pagefind".`);
