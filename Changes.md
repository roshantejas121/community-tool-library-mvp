# Changes

## Investigation summary

The supplied archive is a broad Project Engineering Track repository containing multiple milestone exercises, but it does not contain a runnable implementation named **Community Tool Library**, nor does it contain the assignment's expected `client` and `server` project at a single challenge path. The domain terms used in the brief, including tools, borrowers, and return state, are not present in the extracted source. To complete the requested challenge in a reproducible way, I created a focused MVP implementation in this submission repository that follows the assignment's stated product behavior rather than adding unrelated features.

The product was intentionally reduced to its core value: a resident can list a tool, another resident can view the listing, borrow it, and later mark it returned. The implementation avoids ratings, reviews, image uploads, badges, and category filters because those features do not contribute to validating the core borrowing loop.

## Issues addressed

| Area | Problem risk | Resolution |
| --- | --- | --- |
| Frontend state | A button can look successful while the server state is stale or unchanged. | Mutations are awaited, errors are surfaced, and the list is reloaded from the API after every successful create, borrow, or return action. |
| API contracts | Inconsistent payloads make it difficult for the UI to know whether an action succeeded. | Every successful mutation returns `{ tool }`; errors return a message and, where applicable, field-level errors. |
| Validation | Empty names or owners can create unusable listings. | The server validates and trims `name`, `description`, `owner`, and `borrower` values, returning HTTP 400 for invalid input. |
| Borrow/return behavior | Repeated actions can produce contradictory state. | The server enforces valid transitions and returns HTTP 409 when borrowing an already-borrowed tool or returning an available tool. |
| Persistence | In-memory-only state disappears between requests or restarts. | Local development uses an atomic JSON file store. A PostgreSQL-compatible Prisma schema is included for hosted deployment. |
| Observability | A deployment can appear live while the API is unavailable. | `/health` provides a small liveness endpoint, and the frontend presents loading, empty, success, and error states. |

## Implementation details

The Express API is in `server/index.js`. It owns the source of truth for tool status and uses atomic file replacement when saving local state, preventing a partially written file from becoming the active store. The route surface is deliberately small: `GET /api/tools`, `POST /api/tools`, `PATCH /api/tools/:id/borrow`, `PATCH /api/tools/:id/return`, and `GET /health`.

The React client is in `client/src/App.jsx`. It keeps form input local, but it does not permanently guess the result of a mutation. Instead, it sends the request, handles the response, and refreshes the collection from the backend. This prevents frontend/backend drift and makes the visible list reflect the persisted state.

The PostgreSQL model in `server/prisma/schema.prisma` represents the same MVP contract with a `Tool` model, a status enum, bounded text fields, timestamps, and an index on status. The local JSON adapter keeps the project runnable without requiring a user-specific database credential during review.

## Verification

The implementation was verified with the following checks:

| Check | Result |
| --- | --- |
| Backend automated tests | 3 passed: create/list, borrow/return persistence, and invalid-input rejection |
| Frontend production build | Passed with Vite; output generated in `client/dist/` |
| Live health check | `GET /health` returned `{"ok":true,"service":"community-tool-library"}` |
| Live create smoke test | `POST /api/tools` returned HTTP 201 with an available tool record |
| Duplicate borrow protection | Covered by automated test and returns HTTP 409 |
| Return transition | Covered by automated test and clears `borrowedBy` |

## Deployment notes

The repository is structured for deployment as two services. The frontend can be deployed from `client/` on Vercel or Netlify with `VITE_API_BASE` set to the public backend URL. The backend can be deployed from `server/` on Render or Railway with `PORT` and `DATABASE_URL` configured. A hosted PostgreSQL connection string is intentionally not committed to source control.

**Frontend Deployment Link:** Not published to a permanent hosting provider because no Vercel, Netlify, Render, Railway, or hosted PostgreSQL credentials were supplied. The client production build is verified and ready for deployment.

**Backend Deployment Link:** Not published to a permanent hosting provider for the same reason. The API is verified locally and includes a PostgreSQL-compatible Prisma schema for deployment.

**Public repository:** https://github.com/roshantejas121/community-tool-library-mvp

**Pull request:** https://github.com/roshantejas121/community-tool-library-mvp/pull/1

**Walkthrough video:** https://drive.google.com/file/d/1Km8Xzys0as_Qj-uHYBoYKb8LjJM1qTq4/view?usp=sharing

The public source repository and pull request are the primary review artifacts. The video walkthrough demonstrates the investigation, core MVP behavior, state-transition rules, and verification results above.
