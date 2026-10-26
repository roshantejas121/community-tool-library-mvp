# Community Tool Library MVP

Community Tool Library is a focused neighborhood-sharing application for the essential workflow: **add a tool, view the library, borrow a tool, and mark it returned**. The implementation deliberately keeps ratings, reviews, uploads, badges, and filtering out of the MVP so that the core value proposition remains reliable and easy to explain.

## Review artifacts

- **Public repository:** https://github.com/roshantejas121/community-tool-library-mvp
- **Pull request:** https://github.com/roshantejas121/community-tool-library-mvp/pull/1
- **Walkthrough video:** https://drive.google.com/file/d/1Km8Xzys0as_Qj-uHYBoYKb8LjJM1qTq4/view?usp=sharing
- **Video file included in this PR:** [`walkthrough.mp4`](./walkthrough.mp4)
- **Implementation review snapshot:** [`submission/`](./submission/)
- **Reasoning and change log:** [`Changes.md`](./Changes.md)

The Drive video is shared as “Anyone with the link can view.” No permanent hosting provider was connected for this sandbox submission, so the local API and production build are the reproducible deployment evidence.

## Project structure

| Directory | Responsibility |
| --- | --- |
| `server/` | Express API, validation, persistent local store, tests, and PostgreSQL-compatible Prisma schema |
| `client/` | React/Vite interface for listing, browsing, borrowing, and returning tools |
| `submission/` | Complete source snapshot added to the PR diff for direct evaluator review |
| `Changes.md` | Investigation notes, implementation reasoning, verification results, and deployment status |

## Run locally

Use Node.js 18 or newer. Start the API in one terminal:

```bash
cd server
npm install
npm start
```

Start the React client in another terminal:

```bash
cd client
npm install
npm run dev
```

The client expects the API at `http://localhost:4000` by default. Set `VITE_API_BASE` when the API is hosted elsewhere. The zero-configuration development store is `server/data/tools.json`; it is created on first use and is ignored by Git. For a PostgreSQL deployment, use `server/prisma/schema.prisma` and set `DATABASE_URL` from `.env.example`.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Liveness check |
| `GET` | `/api/tools` | List all tools |
| `POST` | `/api/tools` | Create a tool with `name`, `description`, and `owner` |
| `PATCH` | `/api/tools/:id/borrow` | Borrow an available tool with `borrower` |
| `PATCH` | `/api/tools/:id/return` | Mark a borrowed tool as available |

The API validates user input, rejects duplicate borrow/return transitions with a conflict response, and refreshes the UI from server state after mutations rather than assuming that a button click succeeded.

## Verification evidence

Run the backend tests:

```bash
cd server
npm test
```

Build the frontend:

```bash
cd client
npm install
npm run build
```

The verified test suite covers create/list, persisted borrow/return transitions, duplicate-borrow protection, and invalid input. The production build completes with Vite.

## License

This educational submission is provided for review and demonstration purposes.
