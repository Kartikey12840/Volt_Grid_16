import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';

const rootDir = process.cwd();
const distHtmlPath = path.resolve(rootDir, 'dist', 'index.html');
const ssrOutDir = path.resolve(rootDir, 'dist-ssr');
const ssrBundlePath = path.resolve(ssrOutDir, 'entry-server.js');

if (!fs.existsSync(distHtmlPath)) {
  throw new Error('dist/index.html not found. Run vite build first.');
}

// Compile lightweight SSR entry without leaving artifacts behind
execSync('node ./node_modules/vite/bin/vite.js build --ssr src/entry-server.jsx --outDir dist-ssr --logLevel silent', {
  stdio: 'inherit'
});

try {
  const { render } = await import(pathToFileURL(ssrBundlePath).href);
  const appHtml = render();
  const template = fs.readFileSync(distHtmlPath, 'utf8');

  if (!template.includes('<div id="root"></div>')) {
    throw new Error('Expected empty <div id="root"></div> placeholder in dist/index.html');
  }

  const prerendered = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  fs.writeFileSync(distHtmlPath, prerendered, 'utf8');
  console.log(`Pre-rendered SSR HTML into dist/index.html (${appHtml.length} chars)`);
} finally {
  fs.rmSync(ssrOutDir, { recursive: true, force: true });
}
