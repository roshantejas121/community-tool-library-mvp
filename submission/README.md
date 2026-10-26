# Reviewable MVP source snapshot

This directory is an intentional, complete source snapshot added to the pull request so the implementation can be reviewed directly from the PR diff. The runnable application lives in the repository root under `server/` and `client/`; these files mirror the core implementation at the time of submission.

The backend implements:

- `GET /health`
- `GET /api/tools`
- `POST /api/tools`
- `PATCH /api/tools/:id/borrow`
- `PATCH /api/tools/:id/return`

The API validates required fields, persists local state through atomic JSON replacement, and enforces available-to-borrowed and borrowed-to-available transitions. The React client refreshes from the API after each mutation.
