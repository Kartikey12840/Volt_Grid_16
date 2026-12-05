import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function loadEnvLocalIntoProcess() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

function localApiMiddlewarePlugin() {
  return {
    name: 'voltgrid-local-api',
    configureServer(server) {
      loadEnvLocalIntoProcess();
      server.middlewares.use('/api', async (req, res, next) => {
        try {
          const urlObj = new URL(req.url || '/', 'http://localhost');
          const routeName = urlObj.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
          const handlerPath = path.resolve(process.cwd(), 'api', `${routeName}.js`);
          if (!routeName || !fs.existsSync(handlerPath)) {
            return next();
          }
          req.query = Object.fromEntries(urlObj.searchParams.entries());
          const mod = await import(`${pathToFileURL(handlerPath).href}?t=${Date.now()}`);
          if (typeof mod.default !== 'function') {
            res.statusCode = 404;
            return res.end('Not found');
          }
          await mod.default(req, res);
        } catch (err) {
          console.error('Local API error:', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message || 'Internal dev API error' }));
          }
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), localApiMiddlewarePlugin()],
  server: {
    port: 3000,
    open: false,
    watch: {
      ignored: [/\.(pdf|pptx|docx|xlsx|png|jpg|jpeg|mp4)$/i, /Canva_/i]
    }
  }
});
