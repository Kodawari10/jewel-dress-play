// Copy the playable static game into dist/. Relative paths only, no bundler.
import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const files = ['index.html', 'sw.js', 'manifest.webmanifest'];
const dirs = ['icons', 'fonts'];

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const f of files) cpSync(join(root, f), join(dist, f));
for (const d of dirs) cpSync(join(root, d), join(dist, d), { recursive: true });

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(relative(dist, p).split('\\').join('/'));
  }
  return out;
}
const written = walk(dist);
const banned = written.filter(f => /^(tests|screenshots|node_modules|contracts)(\/|$)/.test(f) || f.includes('..') || f.startsWith('/'));
if (!written.includes('index.html') || !written.includes('sw.js') || !written.includes('manifest.webmanifest')) {
  console.error('build:play missing a runtime file');
  process.exit(1);
}
if (banned.length) {
  console.error('build:play included a file it should not', banned);
  process.exit(1);
}
console.log('build:play wrote ' + written.length + ' files to dist/');
