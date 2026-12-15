# Lucky 9
Betting-free Lucky 9 card game against an AI. React, Vite, installable PWA. Data stays in localStorage.

## Run
    npm install
    npm run dev
    npm test
    npm run build

## Deploy
Cloudflare Workers Builds: build `npm run build`, deploy `npx wrangler deploy`, variable NODE_VERSION=22.

## Protection
Blocking right-click, selection, zoom and dev tool keys is only a deterrent. It cannot prevent inspection.
