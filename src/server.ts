import { createProxyMiddleware } from 'http-proxy-middleware';
import createProxyConfig from '../proxy/config.js';
import { environment } from './environments/environment';
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, { type Router } from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine({ allowedHosts: ['localhost', '127.0.0.1'] });

// The built Node server does not run Angular CLI's dev proxy.
function createApiRouter() {
  const router = express.Router();
  for (const [pattern, options] of Object.entries(createProxyConfig(environment.name))) {
    const route = new RegExp(pattern);
    router.use(
      createProxyMiddleware({
        ...options,
        pathFilter: (path) => route.test(path),
      }),
    );
  }
  return router;
}

// Angular imports this entry point during route extraction without a running API.
let apiRouter: Router | undefined;
app.use((req, res, next) => {
  apiRouter ??= createApiRouter();
  apiRouter(req, res, next);
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  apiRouter = createApiRouter();
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
