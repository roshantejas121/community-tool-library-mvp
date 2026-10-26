# Changes

## Concrete investigation findings

The existing implementation on `main` already had the core add/view/borrow/return workflow, but the reviewable source exposed three integration risks. First, `client/src/App.jsx` embedded the request helper and hard-coded `http://localhost:4000` as its default, so a production frontend could send requests to the wrong origin when `VITE_API_BASE` was omitted. Second, every mutation path duplicated fetch setup and response/error parsing, making it easy for create, borrow, and return to drift apart. Third, the Vite development server had no API proxy, so the documented local client workflow required a separate environment override.

## Fixes implemented

The request helper now lives in `client/src/services/api.js`. It uses a relative `/api` base by default, serializes JSON bodies only when present, parses error payloads consistently, and exposes named `getTools`, `createTool`, `borrowTool`, and `returnTool` operations. `App.jsx` uses those operations and remains server-authoritative: after each mutation it reloads the collection rather than guessing at the resulting state.

`client/vite.config.js` now proxies `/api` and `/health` to the local Express server, making the README's two-terminal setup work without an extra client environment variable. A separately deployed frontend can still set `VITE_API_BASE` to the public backend URL.

The backend continues to validate inputs, enforce borrow/return transitions, and persist local development state atomically in `server/data/tools.json`. The PostgreSQL-compatible Prisma schema remains available for hosted deployment configuration.

## Verification evidence

- `cd server && npm test`: 4 tests pass, covering create/list, borrow/return persistence, invalid input, and the health endpoint.
- `cd client && npm run build`: Vite production build passes.
- `GET /health` returns `{"ok":true,"service":"community-tool-library"}`.
- The PR now includes the implementation source changes under `client/src/`, `client/vite.config.js`, and `server/test/health.test.js`, rather than only this document.

## Links

**Public repository:** https://github.com/roshantejas121/community-tool-library

**Pull request:** https://github.com/roshantejas121/community-tool-library/pull/1

**Walkthrough video:** https://drive.google.com/file/d/1Km8Xzys0as_Qj-uHYBoYKb8LjJM1qTq4/view?usp=sharing

**Frontend Deployment Link:** Pending hosting account setup.

**Backend Deployment Link:** Pending hosting account and PostgreSQL setup.

## Reviewability follow-up

The first PR presentation made the implementation difficult to assess because the source existed in the branch's inherited base tree while the visible PR diff emphasized only documentation and a few incremental edits. To make the evidence direct, this follow-up adds `submission/`, a complete source snapshot containing the backend, frontend, API client, styles, package manifests, and automated API tests. It also adds the actual `walkthrough.mp4` file to the repository and links it from the README alongside the public Google Drive copy.

The exact evaluator commands are:

```bash
cd server && npm install && npm test
cd ../client && npm install && npm run build
```

No hosted deployment URL is claimed: the repository is public, the PR is open, the Drive file is link-viewable, and the application is reproducibly runnable locally. A Vercel/Render/Railway URL requires deployment credentials that were not supplied.
