# Premium Ecommerce · Webapp

Angular 21 storefront for Premium Ecommerce. The home route shows a searchable catalog from the NestJS API. Start the backend on localhost:3000 before opening the storefront.

## Run locally

Use Node.js 24 and npm 11.17.0, the npm version pinned in [package.json](package.json). Run these commands from the directory containing this README so npm uses the webapp lockfile.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). The heading should read **Hello, webapp**. Changes to the source trigger a rebuild. If the port is busy, run `npm start -- --port 4300`.

HttpClient uses the local backend by default. An unavailable API displays a separate error.

## Test and preview the production build

```sh
npm test -- --watch=false
npm run build
npm run serve:ssr:webapp
```

The test command runs Vitest once. The production build generates browser assets in `dist/webapp/browser/` and a Node server in `dist/webapp/server/`. Open [localhost:4000](http://localhost:4000/) after starting the compiled server. Set `PORT` to change its listening port. Rebuild after source changes before previewing again.

For interactive testing use `npm test`. To rebuild development output without starting a web server, use `npm run watch`.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [app.ts](src/app/app.ts) and [app.html](src/app/app.html) | Storefront shell |
| [app.scss](src/app/app.scss) and [styles.scss](src/styles.scss) | Component and global styles |
| [app.routes.ts](src/app/app.routes.ts) | Lazy-loaded collection route |
| [app.routes.server.ts](src/app/app.routes.server.ts) | Rendering strategy for each route |
| [app.config.ts](src/app/app.config.ts) | Router, hydration and event replay |
| [server.ts](src/server.ts) | Express server for the compiled app |
| [app.spec.ts](src/app/app.spec.ts) | HTTP, search, empty and error state tests |

## Rendering and deployment

Angular renders the collection on each server request. Other routes default to client rendering. The Node server allows localhost and 127.0.0.1 for local previews. Configure trusted deployment hosts before release. When adding dynamic product URLs, choose request-time rendering or supply the route parameters during prerendering. Keep browser-only code out of the server render path.

The Dockerfile and Nginx configuration are empty placeholders. Use the Node preview command above to verify the built app.

## Storefront roadmap

The [Figma Make mockup](https://www.figma.com/make/CMctBoQ9wAxxGw43nRlGFL/Premium-Ecommerce-Website) covers home, product detail, cart, checkout and profile. The preview uses PrimeNG 21 with Aura, PrimeIcons, SCSS and locally bundled fonts. Fabric graphics and USD formatting are provisional. Prices come from the API.

The Catalog service calls GET /api/v1/products. Override API_BASE in the application providers for a different API origin. Search currently filters the returned collection locally. Color and size selection and guest checkout are pending. When the API is ready, connect through NestJS using separate DEV and QA endpoints. Keep database credentials and other secrets out of browser code.
