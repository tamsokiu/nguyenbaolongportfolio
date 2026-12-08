import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import {defineConfig, type Plugin, type ViteDevServer} from 'vite';

function vercelApiDevPlugin(): Plugin {
  const allowedRoutes = new Set(['auth', 'photos', 'upload', 'albums']);

  return {
    name: 'vercel-api-dev-bridge',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const urlPath = (req.url || '').split('?')[0];
        if (!urlPath.startsWith('/api/')) {
          return next();
        }

        const routeName = urlPath.replace(/^\/api\//, '').replace(/\/+$/, '');
        if (!allowedRoutes.has(routeName)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'API route not found' }));
          return;
        }

        try {
          const mod = await server.ssrLoadModule(`/api/${routeName}.ts`);
          const method = (req.method || 'GET').toUpperCase();
          const handler = mod[method] || mod.default;

          if (typeof handler !== 'function') {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: `Method ${method} not allowed` }));
            return;
          }

          const chunks: Buffer[] = [];
          if (method !== 'GET' && method !== 'HEAD') {
            await new Promise<void>((resolve, reject) => {
              req.on('data', (chunk: Buffer) => chunks.push(chunk));
              req.on('end', () => resolve());
              req.on('error', reject);
            });
          }

          const headers = new Headers();
          Object.entries(req.headers).forEach(([key, value]) => {
            if (typeof value === 'string') {
              headers.set(key, value);
            } else if (Array.isArray(value)) {
              headers.set(key, value.join(', '));
            }
          });

          const host = req.headers.host || 'localhost:3000';
          const fullUrl = `http://${host}${req.url || '/'}`;
          const bodyBuffer = chunks.length > 0 ? Buffer.concat(chunks) : undefined;

          const webRequest = new Request(fullUrl, {
            method,
            headers,
            body: bodyBuffer && method !== 'GET' && method !== 'HEAD' ? bodyBuffer : undefined
          });

          const webResponse: Response = await handler(webRequest);
          res.statusCode = webResponse.status;
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });

          const responseArrayBuffer = await webResponse.arrayBuffer();
          res.end(Buffer.from(responseArrayBuffer));
        } catch (err) {
          console.error('Dev API error:', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Internal server error' }));
        }
      });
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), vercelApiDevPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
